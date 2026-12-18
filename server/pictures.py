"""Asks an image model at OpenRouter, through LlamaIndex, for a picture of somebody wearing what the mannequin wears."""
import base64
import json
import os
import re
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

API_BASE = "https://openrouter.ai/api/v1"
ASPECTS = ["3:4", "2:3", "9:16", "1:1", "4:3", "16:9"]
# The models offered first, the cheapest on top: what one picture costs in dollars (out) and what each view sent with it
# costs (view). Prices and shapes are looked up at OpenRouter; these stand in when it cannot be reached.
CHEAP = [
    {"id": "black-forest-labs/flux-3-image-klein", "name": "Flux 3 Image Klein", "price": {"out": 0.009, "view": 0}, "aspects": ASPECTS},
    {"id": "bytedance-seed/seedream-5-0-flash", "name": "Seedream 5.0 Flash", "price": {"out": 0.018, "view": 0}, "aspects": ASPECTS},
    {"id": "qwen/qwen-image-2.1-turbo", "name": "Qwen Image 2.1 Turbo", "price": {"out": 0.0184, "view": 0}, "aspects": ASPECTS},
    {"id": "krea/k3-edit", "name": "Krea K3 Edit", "price": {"out": 0.03, "view": 0.02}, "aspects": ["2:3", "9:16", "1:1", "4:3", "16:9"]},
]
VIEWS = {"front": "the front", "quarter": "the front, turned a little", "side": "the side", "back": "the back",
         "screen": "the angle chosen on the screen", "head": "the head alone, from four sides",
         "upper": "the upper part of the outfit alone, without the body, from the front and the back",
         "lower": "the lower part of the outfit alone, without the body, from the front and the back"}
SHEETS = ("head", "upper", "lower")   # not views of the whole figure
KINDS = {"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp"}


class PictureError(Exception):
    """Something to tell the person at the page. status: the HTTP status to answer with."""

    def __init__(self, message, status=502):
        super().__init__(message)
        self.status = status


def api_base():
    return os.environ.get("OPENROUTER_API_BASE") or API_BASE


def api_key():
    return (os.environ.get("OPENROUTER_API_KEY") or "").strip()


def decode_data_url(url, limit=8_000_000):
    """data:image/…;base64,… → (mime type, bytes). Only PNG, JPEG and WebP, and only if the bytes are what they say."""
    m = re.fullmatch(r"data:(image/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\s]+)", url or "")
    if not m:
        raise ValueError("not a PNG, JPEG or WebP data URL")
    raw = base64.b64decode(m[2])
    if len(raw) > limit:
        raise ValueError("the picture is too large")
    magic = {"image/png": raw[:8] == b"\x89PNG\r\n\x1a\n", "image/jpeg": raw[:3] == b"\xff\xd8\xff",
             "image/webp": raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"}
    if not magic[m[1]]:
        raise ValueError("the bytes are not " + m[1])
    return m[1], raw


# ---- the models, of two kinds. "images": they only make pictures, behind OpenRouter's image interface. "chat": they take
# part in a chat and can put pictures in their answer; they are paid by the token, and most cost more.
_models = {"at": 0.0, "list": None}


def _get(path):
    try:
        with urllib.request.urlopen(api_base() + path, timeout=10) as r:
            return json.load(r)["data"] if not path.endswith("/endpoints") else json.load(r)["endpoints"]
    except urllib.error.HTTPError as e:   # an OSError, as the callers expect; it holds the answer open until it is closed
        e.close()
        raise


def _price(model):
    """The dearest endpoint's price for one picture of 1K, and for each view sent; None if it is paid in another way."""
    found = []
    for e in _get(f"/images/models/{model}/endpoints"):
        out, view = {}, {}
        for p in e["pricing"]:
            if p["unit"] == "image" and p["billable"] in ("output_image", "input_image"):
                (out if p["billable"] == "output_image" else view)[p.get("variant") or ""] = float(p["cost_usd"])
        pick = lambda d: d.get("1k", d.get(""))
        if pick(out) is not None:
            found.append({"out": pick(out), "view": pick(view) or 0})
    return max(found, key=lambda p: p["out"] + p["view"]) if found else None


def _look_up():
    images = {m["id"]: m for m in _get("/images/models") if "input_references" in m.get("supported_parameters", {})}
    extra = os.environ.get("OPENROUTER_MODEL")
    cheap = [m for m in CHEAP if m["id"] in images]
    if extra in images and extra not in [m["id"] for m in cheap] and "text" not in images[extra]["architecture"]["output_modalities"]:
        cheap.append({"id": extra, "name": images[extra].get("name") or extra, "price": None, "aspects": ASPECTS})
    with ThreadPoolExecutor(8) as pool:
        prices = list(pool.map(lambda m: _try(_price, m["id"], m["price"]), cheap))
    out = []
    for m, price in zip(cheap, prices):
        shapes = (images[m["id"]]["supported_parameters"].get("aspect_ratio") or {}).get("values")
        aspects = [a for a in ASPECTS if a in shapes] if shapes else []
        out.append({**m, "kind": "images", "price": price, "aspects": aspects or m["aspects"]})
    for m in _get("/models"):
        a = m.get("architecture") or {}
        if "image" in a.get("input_modalities", []) and {"image", "text"} <= set(a.get("output_modalities", [])) and not m["id"].startswith("openrouter/"):
            out.append({"id": m["id"], "name": m.get("name") or m["id"], "kind": "chat", "price": None, "aspects": ASPECTS})
    if not out:
        raise ValueError("no image models listed")
    return out


def _try(f, arg, otherwise):
    try:
        return f(arg)
    except (OSError, ValueError, KeyError, TypeError):
        return otherwise


def models():
    """[{id, name, kind, price, aspects}], the one to start with first. Looked up at OpenRouter at most once an hour."""
    if _models["list"] is None or time.time() - _models["at"] > 3600:
        try:
            _models.update(at=time.time(), list=_look_up())
        except (OSError, ValueError, KeyError, TypeError):
            # try again in a minute
            _models.update(at=time.time() - 3540, list=_models["list"] or [{**m, "kind": "images"} for m in CHEAP])
    start = os.environ.get("OPENROUTER_MODEL")
    return sorted(_models["list"], key=lambda m: m["id"] != start)


# ---- what the model is told
# Who is shown; "" leaves it to the model.
PEOPLE = {"woman": "a woman", "man": "a man", "other": "a non-binary person, neither a man nor a woman", "": "a person"}


def build_prompt(views, outfit, scene, aspect, person="", figure="", build="", framed=False, skin=""):
    sides = "; ".join(f"picture {i + 1}: {VIEWS[v]}" if v in SHEETS else f"picture {i + 1} from {VIEWS[v]}" for i, v in enumerate(views))
    one = len(views) == 1
    whole = [i + 1 for i, v in enumerate(views) if v not in SHEETS]   # the pictures of the whole figure; the sheets are not
    bare = [(i + 1, v) for i, v in enumerate(views) if v in ("upper", "lower")]   # the outfit without the body
    head = next((i + 1 for i, v in enumerate(views) if v == "head"), 0)
    # which picture is the camera's: the view as on the screen if it is sent, else the front, the turned one, the side, the back;
    # its pose is the one to keep. A model shown the front and the back did not know which to make, and put the back's cloth
    # on the front, and fell back to a standard standing pose.
    order = ["screen", "front", "quarter", "side", "back"]
    cam = next((views.index(v) + 1 for v in order if v in views), 0)
    pose = f" (as in picture {cam})" if cam and (len(whole) > 1 or head) else ""
    cam_note = f"""
Unless the scene says otherwise, show the person as picture {cam} shows the mannequin: from {VIEWS[views[cam - 1]]}. Its pose is the pose to make: the same angles of the arms, the same bend at the elbows and the wrists, the hands and fingers as they are, the head turned and tilted as it is, and the legs standing as wide apart; not a standard standing pose.
""" if cam else ""
    # an outfit cut otherwise on one side than the other (a one-legged catsuit), which models make alike on both sides
    odd_note = """
The outfit is not cut alike on both sides, as said with it and as the pictures show: keep it so, each side as it is, the left and the right of the wearer as in the pictures. Do not make it symmetric.
""" if "Not cut alike on both sides" in outfit else ""
    sides_note = f"""
Each picture shows the outfit from its own side, and its pieces are not all of one cloth: the front of the outfit is as the pictures from the front show it, its back as the picture from the back shows it. Put each cloth only where the pictures show it: never the cloth of the back on the front, nor the other way round, and do not mix the two.
""" if len(whole) > 1 or bare else ""
    # the outfit alone: a model may make an empty garment of it, or a picture on nothing
    bare_note = "".join(f"""
Picture {i} shows the {v} part of the outfit alone, without the body, on a transparent background: the front on the left and the back on the right. From it take the cut, the lengths and the cloth of each piece of that part, its front and its back, exactly as shown. It is not a picture to make: do not show an empty garment, nor two of it, nor a transparent or empty background; in the picture to make the outfit is worn by the person{f', in the pose of picture {cam}' if cam else ''}, in the scene.
""" for i, v in bare)
    head_note = f"""
Picture {head} is only there to show the head: four views of the head alone on one sheet, the front at the top left, its left side at the top right, the back at the bottom left and its right side at the bottom right, taken without the clothes and without a hat or hood. From it take the hairstyle (its cut, length, parting and colour, and where the hair lies: swept back or up off the face and the shoulders, or falling forward over them, as the sheet shows it), the face's makeup and what is worn in the ears; do not make a picture of four heads, and do not leave out the clothes because of it. In the picture to make, the outfit and any hat or hood are worn as {'the other pictures show' if whole or bare else 'the text says'}, over this hair: a hood worn up covers it, with only what would show at its opening.
""" if head else ""
    # framed: the picture's shape is the screen's, and it is framed as the view as on the screen is, if that is sent
    shot = views.index("screen") + 1 if framed and "screen" in views else 0
    # else the whole figure, said first: said later, Seedream still cut the boots off at the bottom edge; and a model copied
    # the crop of a view as on the screen sent first, which showed the figure down to the thighs
    full = "" if shot or re.search(r"close-?up|portrait|head and shoulders|half[- ]length|upper body|waist up", scene or "", re.I) else "full length, from head to toe, "
    frame = f"""Frame the picture as picture {shot} frames the mannequin: from as near or as far, with as much of the figure in it and cut off where it is cut off, and the figure where it stands in that picture. This goes before what the scene says of how much of the figure to show.""" if shot else f"""Unless the scene asks for a closer view, show the whole figure in the frame, from the top of the head down to the soles of the shoes, with a little of the floor below them: nothing cut off at the edges{f', even where picture {views.index("screen") + 1} shows less of the mannequin' if "screen" in views else ''}."""
    # the build and the colour of the skin, in the line that says who to show: a model shown a deep brown mannequin made the
    # person fair every time, since it is told to leave out the mannequin's own material, and brown every time once told so here
    said = ", ".join(t for t in (build, f"with {skin}" if skin else "") if t)
    who = f", {said}," if said else ""
    prompt = f"""Make one picture, with the aspect ratio {aspect}, {full}of {PEOPLE[person]}{who} wearing exactly the outfit of the mannequin in the attached {'picture' if one else 'pictures'} ({sides}{'' if one else '; all show the same mannequin'}).

{f'''
The body, measured: {figure}
''' if figure else ''}
The scene: {scene or 'a plain studio, photographed in soft light'}
{frame}

The outfit: {outfit or 'as shown'}
{cam_note}{sides_note}{bare_note}{odd_note}{head_note}
Keep the body exactly as the mannequin's: the same size and weight, not slimmer and not heavier. The same width at the waist, the hips, the thighs and the upper arms; the same belly, bust and bottom; the same fullness of the face, the jaw, the chin and the neck; the same height and length of the legs. Image models tend to turn every body into a slender, toned fashion model's: do not do that here, and do not retouch or idealise the body or the face. Do not narrow the waist or carve it into an hourglass curve, do not slim the limbs or tone the thighs, do not open a gap between the thighs where the mannequin's nearly touch, do not slim the neck, sharpen the jaw or take away a full or double chin, do not lengthen the legs, and do not add or take away muscle. Show this body as a real person of this size and shape looks, and the clothes on it fitted as on the mannequin, no tighter and no looser.
Keep from the mannequin also: the pose{pose}, the hairstyle if it has one (its cut, length and colour), the shoes or bare feet, and the outfit down to the details: the cut, the lengths, the openings, the straps, the seams, the colours, the prints and what the cloth is made of.
The colours and prints in the pictures are the true ones: each cloth is to come out in the colour and with the print it has there and as named above, not in another colour or a lighter or darker one, and not in a colour a garment of this kind usually has. Each piece keeps its own cloth: where the pictures show pieces in different colours, so does the picture.
Do not keep how the pictures are drawn: they are rough 3D renderings. Leave out the mannequin's own material and its plain face, the joints of its limbs, the disc it stands on, and its hair of flat painted ribbons.
The dark shading on the mannequin's face is only its shape in the light: it is not a moustache or a beard.
Make everything look real and finely detailed, in the manner of the scene: natural skin, a natural face and natural hands, real hair with fine strands that moves and catches the light, and cloth with its real texture, folds and shading. Show one person, once.
The person is an adult and is invented: do not make the face resemble any real person.
Do not add clothes, jewellery, bags, text or logos that are not shown, with one exception: where the outfit leaves the breasts or the lower body bare, as jeans without a top do, add a plain top or plain underwear in white.
Last, before the picture is done, look at the body once more beside the mannequin: the neck as wide and the chin as soft and full, the hips, the thighs and the upper arms as full, and the thighs as close together, with no more space between them than the mannequin's have. Wherever the person looks slimmer than the mannequin, make that part as the mannequin's."""
    return re.sub(r"\n{3,}", "\n\n", prompt)   # no empty line twice, where a part is left out


# ---- the call
def _field(obj, name):
    return obj.get(name) if isinstance(obj, dict) else getattr(obj, name, None)


def _image_llm():
    """LlamaIndex's OpenRouter speaks chat only. This one does the same for the models behind the image interface: a chat
    message with text and pictures goes in, and the answer is a message with a picture in it."""
    from llama_index.core.base.llms.types import ChatResponse
    from llama_index.core.llms import ChatMessage, ImageBlock, MessageRole, TextBlock
    from llama_index.llms.openrouter import OpenRouter

    class OpenRouterImages(OpenRouter):
        def _chat(self, messages, **kwargs):
            blocks = [b for m in messages for b in m.blocks]
            refs = [f"data:{b.image_mimetype};base64,{b.resolve_image(as_base64=True).read().decode()}" for b in blocks if isinstance(b, ImageBlock)]
            body = {"model": self.model, "prompt": "\n".join(b.text for b in blocks if isinstance(b, TextBlock)),
                    "input_references": [{"type": "image_url", "image_url": {"url": u}} for u in refs], **self.additional_kwargs.get("extra_body", {})}
            raw = self._get_client().post("/images", cast_to=object, body=body)
            pics = []
            for d in raw.get("data") or []:
                try:
                    mime, data = decode_data_url(f"data:{d.get('media_type') or 'image/png'};base64,{d['b64_json']}", limit=40_000_000)
                    pics.append(ImageBlock(image=data, image_mimetype=mime))
                except (ValueError, TypeError, KeyError):
                    continue
            return ChatResponse(message=ChatMessage(role=MessageRole.ASSISTANT, blocks=pics), raw=raw)

    return OpenRouterImages


def generate(images, prompt, model, aspect, kind="chat"):
    """images: [(mime type, bytes)]. Returns {mime, data, text, cost, seconds}; raises PictureError."""
    key = api_key()
    if not key:
        raise PictureError("There is no OpenRouter key. Copy .env.example to .env, put your key in it and start the server again.", 503)
    import openai
    from llama_index.core.llms import ChatMessage, ImageBlock, MessageRole, TextBlock
    from llama_index.llms.openrouter import OpenRouter

    chat = {"modalities": ["image", "text"], "image_config": {"aspect_ratio": aspect}, "usage": {"include": True}}
    llm = (OpenRouter if kind == "chat" else _image_llm())(
        model=model, api_key=key, api_base=api_base(),
        max_tokens=16384,   # the default of 256 would cut the picture off
        context_window=32768, temperature=1.0, timeout=300,
        max_retries=0,   # a second try would be a second picture to pay for
        # 1K is the size the price shown is for; larger ones cost more
        additional_kwargs={"extra_body": chat if kind == "chat" else {"aspect_ratio": aspect, "resolution": "1K"}},
    )
    blocks = [TextBlock(text=prompt), *(ImageBlock(image=raw, image_mimetype=mime) for mime, raw in images)]
    t0 = time.time()
    try:
        answer = llm.chat([ChatMessage(role=MessageRole.USER, blocks=blocks)])
    except openai.AuthenticationError:
        raise PictureError("OpenRouter did not accept the key in .env.", 502)
    except openai.APITimeoutError:
        raise PictureError("OpenRouter did not answer within five minutes.", 504)
    except openai.APIConnectionError:
        raise PictureError("OpenRouter could not be reached.", 502)
    except openai.APIStatusError as e:
        if e.status_code == 402:
            raise PictureError("The OpenRouter account has too little credit for this.", 502)
        raise PictureError(f"OpenRouter answered with an error ({e.status_code}): {_error_text(e)}", 502)
    except openai.OpenAIError as e:
        raise PictureError(f"The call to OpenRouter failed ({type(e).__name__}).", 502)
    seconds = time.time() - t0

    cost = _field(_field(answer.raw, "usage"), "cost")
    if kind != "chat":
        for b in answer.message.blocks:
            return {"mime": b.image_mimetype, "data": b.resolve_image().read(), "text": "", "cost": cost, "seconds": round(seconds, 1)}
        raise PictureError("The model answered without a picture.", 502)
    # LlamaIndex turns the answer into text only; the pictures are in OpenRouter's own answer, which it hands on as raw
    choices = _field(answer.raw, "choices") or []
    message = _field(choices[0], "message") if choices else None
    text = (_field(message, "content") or "") if message is not None else ""
    for im in (_field(message, "images") or []) if message is not None else []:
        try:
            mime, data = decode_data_url(_field(_field(im, "image_url"), "url"), limit=40_000_000)
        except (ValueError, TypeError, AttributeError):
            continue
        return {"mime": mime, "data": data, "text": text.strip(), "cost": cost, "seconds": round(seconds, 1)}
    raise PictureError("The model answered without a picture" + (f": {text.strip()[:400]}" if text.strip() else "."), 502)


def _error_text(e):
    body = e.body if isinstance(e.body, dict) else {}
    err = body.get("error", body)
    return str(err.get("message") if isinstance(err, dict) and err.get("message") else e.message)[:400]
