"""Asks an image model at OpenRouter, through LlamaIndex, for a picture of somebody wearing what the mannequin wears."""
import base64
import json
import os
import re
import time
import urllib.request

API_BASE = "https://openrouter.ai/api/v1"
DEFAULT_MODEL = "google/gemini-nano-banana-2.1"
# Used when the list at OpenRouter cannot be fetched.
KNOWN = [DEFAULT_MODEL, "google/gemini-3.1-flash-image", "google/gemini-3-pro-image", "google/gemini-2.5-flash-image",
         "openai/gpt-5.4-image-2", "openai/gpt-5-image"]
ASPECTS = ["3:4", "2:3", "9:16", "1:1", "4:3", "16:9"]
VIEWS = {"front": "the front", "quarter": "the front, turned a little", "side": "the side", "back": "the back",
         "screen": "the angle chosen on the screen"}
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


# ---- the models: those that take pictures and answer with text and pictures in a chat, which is what LlamaIndex speaks.
# (The image-only models are behind another interface at OpenRouter.)
_models = {"at": 0.0, "list": None}


def models():
    """[{id, name}], the default first. Fetched from OpenRouter at most once an hour."""
    default = os.environ.get("OPENROUTER_MODEL") or DEFAULT_MODEL
    if _models["list"] is None or time.time() - _models["at"] > 3600:
        try:
            with urllib.request.urlopen(api_base() + "/models", timeout=10) as r:
                data = json.load(r)["data"]
            found = []
            for m in data:
                a = m.get("architecture") or {}
                if "image" in a.get("input_modalities", []) and {"image", "text"} <= set(a.get("output_modalities", [])) \
                        and not m["id"].startswith("openrouter/"):
                    found.append({"id": m["id"], "name": m.get("name") or m["id"]})
            if not found:
                raise ValueError("no image models listed")
            _models.update(at=time.time(), list=found)
        except (OSError, ValueError, KeyError, TypeError):
            # try again in a minute
            _models.update(at=time.time() - 3540, list=_models["list"] or [{"id": k, "name": k} for k in KNOWN])
    return sorted(_models["list"], key=lambda m: m["id"] != default)


# ---- what the model is told
def build_prompt(views, outfit, scene, aspect):
    sides = "; ".join(f"picture {i + 1} from {VIEWS[v]}" for i, v in enumerate(views))
    one = len(views) == 1
    return f"""{'The attached picture shows a mannequin' if one else 'The attached pictures show one and the same mannequin'} wearing an outfit ({sides}).
Make one picture, with the aspect ratio {aspect}, of a person wearing exactly this outfit.

Keep from the mannequin: the proportions of the body, the pose{'' if one else ' (as in picture 1)'}, the hair if it has any, the shoes or bare feet, and the outfit down to the details: the cut, the lengths, the openings, the straps, the seams, the colours, the prints and what the cloth is made of.
Do not keep: the mannequin's own material and its plain face, the joints of its limbs, and the disc it stands on. Give the person natural skin, a natural face and natural hands.
The person is an adult and is invented: do not make the face resemble any real person.
Do not add clothes, jewellery, bags, text or logos that are not shown, with one exception: where the outfit leaves the breasts or the lower body bare, as jeans without a top do, add a plain top or plain underwear in white.

The outfit: {outfit or 'as shown'}

The scene: {scene or 'a plain studio, photographed in soft light'}"""


# ---- the call
def _field(obj, name):
    return obj.get(name) if isinstance(obj, dict) else getattr(obj, name, None)


def generate(images, prompt, model, aspect):
    """images: [(mime type, bytes)]. Returns {mime, data, text, cost, seconds}; raises PictureError."""
    key = api_key()
    if not key:
        raise PictureError("There is no OpenRouter key. Copy .env.example to .env, put your key in it and start the server again.", 503)
    import openai
    from llama_index.core.llms import ChatMessage, ImageBlock, MessageRole, TextBlock
    from llama_index.llms.openrouter import OpenRouter

    llm = OpenRouter(
        model=model, api_key=key, api_base=api_base(),
        max_tokens=16384,   # the default of 256 would cut the picture off
        context_window=32768, temperature=1.0, timeout=300,
        max_retries=0,   # a second try would be a second picture to pay for
        additional_kwargs={"extra_body": {"modalities": ["image", "text"], "image_config": {"aspect_ratio": aspect}, "usage": {"include": True}}},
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

    # LlamaIndex turns the answer into text only; the pictures are in OpenRouter's own answer, which it hands on as raw
    choices = _field(answer.raw, "choices") or []
    message = _field(choices[0], "message") if choices else None
    text = (_field(message, "content") or "") if message is not None else ""
    for im in (_field(message, "images") or []) if message is not None else []:
        try:
            mime, data = decode_data_url(_field(_field(im, "image_url"), "url"), limit=40_000_000)
        except (ValueError, TypeError, AttributeError):
            continue
        return {"mime": mime, "data": data, "text": text.strip(), "cost": _field(_field(answer.raw, "usage"), "cost"), "seconds": round(seconds, 1)}
    raise PictureError("The model answered without a picture" + (f": {text.strip()[:400]}" if text.strip() else "."), 502)


def _error_text(e):
    body = e.body if isinstance(e.body, dict) else {}
    err = body.get("error", body)
    return str(err.get("message") if isinstance(err, dict) and err.get("message") else e.message)[:400]
