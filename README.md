# Sew Fantasy

A mannequin, 200 garments and a lot of sliders. Set the figure's measurements, pose it, give it hair and shoes, pick a
garment or let Randomize pick one, and change the cloth, print and fit of every piece. Each garment is a real pattern:
the pieces are unrolled from the body, laid out on a cutting table, checked against each other and sewn step by step on
the machines a factory would use. Instructions for sewing it can be exported.

**[Open Sew Fantasy](https://neoneye.github.io/sew-fantasy/)** ·
**[Documentation](https://neoneye.github.io/sew-fantasy/documentation/)**

![Sew Fantasy](screenshot1.jpg)

It began as the experiment *sewing-factory* in [vibe-coding-lab](https://github.com/neoneye/vibe-coding-lab); the
commits from there are kept.

## Running it

The page is a static site: nothing to install to use it. To run it from the code, with generated pictures of somebody in
the outfit if you put an [OpenRouter](https://openrouter.ai) key in `.env`:

```bash
python3 -m venv .venv
.venv/bin/pip install -r server/requirements.txt
.venv/bin/python server/app.py
```

Then open http://127.0.0.1:5050 . The server is for your own machine only; see
[Generated pictures](https://neoneye.github.io/sew-fantasy/documentation/guide/pictures/).

## Working on it

The page is kept as part files under `parts/`, joined when the site is built, so `index.html` cannot be opened straight
from disk. See [Working on the page](https://neoneye.github.io/sew-fantasy/documentation/develop/).

```bash
node test.mjs
```

The documentation is in [neoneye/sew-fantasy-docs](https://github.com/neoneye/sew-fantasy-docs).

## License

MIT, see [LICENSE](LICENSE).
