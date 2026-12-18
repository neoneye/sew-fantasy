"""Sew Fantasy on your own machine: serves the page, and asks OpenRouter for pictures.

    python server/app.py        then open http://127.0.0.1:5050

It listens on this machine only, and it takes requests only from its own page, since every picture costs money.
"""
import json
import os
import re
import secrets
import time
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, Response, jsonify, request, send_from_directory

import pictures

ROOT = Path(__file__).resolve().parent.parent
MAX_VIEWS = 8


def assemble():
    """The finished page: index.html joined with the parts, the way Jekyll and assemble.mjs do it, and marked as served from here."""
    src = (ROOT / "index.html").read_text(encoding="utf-8")
    src = re.sub(r"\A---\n.*?\n---\n", "", src, flags=re.S)
    page = re.sub(r"\{% include_relative (\S+) -%\}\n", lambda m: (ROOT / m[1]).read_text(encoding="utf-8"), src)
    return page.replace('<meta charset="utf-8">\n', '<meta charset="utf-8">\n<meta name="sew-server" content="1">\n', 1)


def create_app(folder=None):
    app = Flask(__name__, static_folder=None)
    app.config["MAX_CONTENT_LENGTH"] = 48_000_000
    folder = Path(folder or ROOT / "server" / "pictures")
    name_ok = re.compile(r"[0-9]{8}-[0-9]{6}-[0-9a-f]{6}\.(png|jpg|webp)").fullmatch

    @app.before_request
    def only_this_page():
        # A page on the web can make a browser call this address. The name check stops one that has pointed its own name
        # at this machine; the origin check stops the rest from spending money here.
        host = re.sub(r":\d+$", "", request.host)
        if host not in ("127.0.0.1", "localhost"):
            return jsonify(error="Only for this machine."), 403
        if request.method not in ("GET", "HEAD") and request.headers.get("Origin") != f"http://{request.host}":
            return jsonify(error="Only for the page served from here."), 403

    @app.errorhandler(413)
    def too_large(_):
        return jsonify(error="The pictures of the mannequin are too large together."), 413

    @app.get("/")
    @app.get("/index.html")
    def page():
        return Response(assemble(), mimetype="text/html", headers={"Cache-Control": "no-store"})

    @app.get("/<any('screenshot1.jpg', 'favicon.svg', 'apple-touch-icon.png', 'og-image.jpg'):name>")
    def beside_page(name):
        """The files the page names beside itself: its icons and pictures."""
        return send_from_directory(ROOT, name)

    @app.get("/api/status")
    def status():
        return jsonify(key=bool(pictures.api_key()), models=pictures.models(), views=list(pictures.VIEWS), max_views=MAX_VIEWS)   # views: so a page newer than this server can tell

    @app.get("/api/pictures")
    def earlier():
        """What has been made, the latest first."""
        out = []
        for p in sorted(folder.glob("*.json"), reverse=True)[:60] if folder.is_dir() else []:
            try:
                d = json.loads(p.read_text(encoding="utf-8"))
            except (OSError, ValueError):
                continue
            if isinstance(d, dict) and name_ok(str(d.get("file", ""))) and (folder / d["file"]).is_file():
                out.append(d)
        return jsonify(out)

    @app.get("/pictures/<name>")
    def picture(name):
        if not name_ok(name):
            return jsonify(error="No such picture."), 404
        return send_from_directory(folder.resolve(), name, max_age=86400)

    @app.post("/api/pictures")
    def make():
        q = request.get_json(silent=True)
        if not isinstance(q, dict):
            return jsonify(error="The request is not JSON."), 400
        views, model, aspect, person = q.get("views"), q.get("model"), q.get("aspect"), q.get("person") or ""
        texts = {k: q.get(k) or "" for k in ("title", "outfit", "scene", "figure", "build")}
        if not isinstance(views, list) or not all(isinstance(v, dict) for v in views):
            return jsonify(error="The views of the mannequin are not given as they should be."), 400
        if not 1 <= len(views) <= MAX_VIEWS:
            return jsonify(error=f"Between 1 and {MAX_VIEWS} views of the mannequin are needed; {len(views)} were sent."), 400
        unknown = [str(v.get("view")) for v in views if v.get("view") not in pictures.VIEWS]
        if unknown:
            return jsonify(error=f"This server does not know the view {', '.join(unknown)}: it is older than the page. Stop server/app.py and start it again."), 400
        if not all(isinstance(t, str) and len(t) <= 4000 for t in texts.values()):
            return jsonify(error="The text is too long."), 400
        if not isinstance(person, str) or person not in pictures.PEOPLE:
            return jsonify(error="Unknown person: woman, man, other or nothing."), 400
        skin = q.get("skin") or ""
        if not isinstance(skin, str) or not re.fullmatch(r"[a-z ]{0,40}", skin):
            return jsonify(error="The colour of the skin is not given as it should be."), 400
        known = next((m for m in pictures.models() if m["id"] == model), None)
        if not known:
            return jsonify(error="Unknown model."), 400
        if aspect not in known["aspects"]:
            return jsonify(error="This model does not make pictures of that shape."), 400
        try:
            images = [pictures.decode_data_url(v.get("image")) for v in views]
        except (ValueError, TypeError) as e:
            return jsonify(error=f"A view of the mannequin could not be read: {e}."), 400
        prompt = pictures.build_prompt([v["view"] for v in views], texts["outfit"].strip(), texts["scene"].strip(), aspect, person, texts["figure"].strip(), " ".join(texts["build"].split())[:200], q.get("frame") == "screen", skin)
        try:
            r = pictures.generate(images, prompt, model, aspect, known["kind"])
        except pictures.PictureError as e:
            return jsonify(error=str(e)), e.status
        # kept on disk: it has been paid for
        folder.mkdir(parents=True, exist_ok=True)
        stem = time.strftime("%Y%m%d-%H%M%S-") + secrets.token_hex(3)
        note = {"file": f"{stem}.{pictures.KINDS[r['mime']]}", "made": time.strftime("%Y-%m-%d %H:%M"), "title": texts["title"], "scene": texts["scene"], "person": person,
                "model": model, "aspect": aspect, "cost": r["cost"], "seconds": r["seconds"], "text": r["text"], "prompt": prompt}
        (folder / note["file"]).write_bytes(r["data"])
        (folder / f"{stem}.json").write_text(json.dumps(note, ensure_ascii=False, indent=1), encoding="utf-8")
        return jsonify(note)

    return app


if __name__ == "__main__":
    load_dotenv(ROOT / ".env")
    port = int(os.environ.get("PORT") or 5050)
    if os.environ.get("WERKZEUG_RUN_MAIN") != "true":   # once, not again in the process the reloader starts
        print(f"Sew Fantasy: http://127.0.0.1:{port}" + ("" if pictures.api_key() else "   (no OPENROUTER_API_KEY in .env, so no pictures yet)"))
    # The page is joined anew for every request, but the server's own code is read once: with the reloader it starts again by
    # itself when that changes (after a git pull), and a newer page never meets an older server.
    create_app().run(host="127.0.0.1", port=port, threaded=True, use_reloader=True, reloader_type="stat")
