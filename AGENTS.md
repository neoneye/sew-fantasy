# Sew Fantasy: instructions for coding agents

A static web page with a mannequin, over 300 garments and a lot of sliders. Every
garment is a real sewing pattern: its pieces are drafted on the body, unrolled flat
and sewn step by step. "The owner" is the person who runs the project.

It is first of all a place to move sliders and explore. It is not a shop, a game or a
source of game assets.

- Working on the page, with a table of what each part file holds:
  [documentation, "Working on the page"](https://neoneye.github.io/sew-fantasy/documentation/develop/)
- The documentation is the repository `neoneye/sew-fantasy-docs`, usually checked out
  beside this one. This repository's `.github/workflows/pages.yml` publishes both.

## The page

- It is kept as part files under `parts/`, joined by Jekyll. Read and edit the parts,
  not a joined page. `node assemble.mjs <out.html>` writes a page that opens from
  disk; write it outside the repository.
- No part may contain `{{` or `{%`.
- A new part file must be added to `index.html`, and to the table in the documentation.
- `parts/shared-*.js` holds the body, drafting, garments and tests, and also runs in
  Node. `parts/ui-*.js` holds what is drawn on the screen.
- The page must keep working as a static site, with no server. What needs the Flask
  server in `server/` (Finished → Picture) is shown only when the page is served by it
  (`SERVER` in `parts/ui-02-scene.js`).
- Many lines hold several statements. Never put a `//` comment before more code on the
  same line, since it comments out the rest; use `/* */`. If added code never runs,
  look for this first.

## Testing

- `node test.mjs` runs everything and takes about 20 minutes on 8 threads. Each test is
  told on stderr as it finishes. Run it in the background, and only when shared logic
  changed: body, drafting, garments or audit.
- `node test.mjs --garments=a,b` tries the tests that walk garments on those only, in
  about a minute for one.
- Changes in `parts/ui-*.js` need a look in the browser, not the full run.
- `server/test_app.py` tests the server against a pretend OpenRouter. Tests must never
  call the real one, since it costs money.
- To show that a refactor changes no shapes, compare the pieces' `pos` and `flat`
  arrays before and after.

### Looking at the result

- Before committing, verify in the browser. Check for overlapping text, labels or
  legends, and missing margins. Check both Chromium and Firefox layout where possible.
- Exported images (Save image/PNG) must render from a clean canvas without UI-panel
  offsets. Check that the subject is centred.
- Address parameters set up a view: `?still&bare&stage=finished&g=<garment id>`. The
  stages are `studio`, `model`, `pose`, `accessories`, `cloth` and `finished`.
- The page draws only while something changes. After changing state from the console,
  call `__sf.wake()`.
- Reload with a changed address after an edit, since the browser may keep the old page.
- Take headless screenshots with the real graphics card (plain `--headless=new`).
  Software WebGL draws false shadows.
- A browser tab in the background pauses animation, so bring it to the front.

## Garments

- `SF.audit` checks a garment's seams and `SF.coverage` its edges. No garment may be on
  hold, and every edge needs a use (join, hem, closure and so on), on all the figures
  the tests try. An edge that is caught in a later seam is named in `caught`.
- A part that a note mentions, such as a lining, must be a piece or be listed in the
  operation's `parts`.
- Things that cross the shoulder, such as straps, are ribbons of their own. A body
  panel carried over the shoulder pinches to a point.
- Use `body.armLen` for the arm's geometry, not the tape measure `M.arm`.
- Don't call `body.girth` inside a chart function, since it is very slow. After adding
  garments, time how long each takes to build.
- Give a garment a precise id and name, such as `floralsundress`, not `dress`: they
  become addresses and page titles. Name it plainly, with no brand or film, and leave
  brands and logos in reference pictures out.
- To rename a garment, change its key in `SF.GARMENTS` and everywhere it is named,
  including the words in `SF.PRODUCTS`, and add the old id to `MERGED` in
  `parts/ui-02-scene.js`.
- The examples on Home are whole mannequins. The owner makes one on the page and exports it;
  `node tools/example.mjs <file.json>` puts it in `parts/shared-09g-examples.js`. An example
  may carry the name of a character or film; a garment may not.
- To match a reference picture, look at it closely, then compare the render with it
  side by side.

After adding or renaming garments or cloths, run these in `sew-fantasy-docs`, and commit
what they write there:

```bash
node tools/tables.mjs
```

```bash
node tools/render.mjs
```

```bash
node tools/pages.mjs
```

`render.mjs` draws only what is new or changed, and it does not notice changed stitch
rows or changes in `parts/ui-*.js`. Force those with
`node tools/render.mjs --all --no-loops --only=<ids>`.

## What the owner wants

- The figure is a shop mannequin with mannequin finishes, not realistic skin.
- It doesn't turn by itself. The turntable is something to switch on.
- The page must be light on the graphics card. Don't draw every frame while nothing
  changes, and compute costly textures once per setting.
- Shoes are worn, never cut or sewn, unless asked for.
- No compatibility code unless asked for. Named stages in links and renamed garments in
  `MERGED` are the exceptions.
- Shop searches in the documentation carry no affiliate or tracking parameters.
- When handed a review of the page, check each finding against the code and fix the
  ones that hold.

## Writing

Keep the README short. Describe features and garments in `sew-fantasy-docs`. Specs and
plans go in `docs/superpowers/specs/` and `docs/superpowers/plans/`.

## Commits

Finished changes are committed to `main` and pushed without asking. A push publishes the
site.

This repository is public. Before pushing, read what is about to be published, both
diffs and messages (`git log -p origin/main..HEAD`), and look for private data and keys.
