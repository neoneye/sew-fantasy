## Working on the page
- The page is kept as part files under `parts/`, joined by Jekyll (see README, "Working on the page"). Read and edit the parts, not a joined page; render with `node assemble.mjs <out.html>`. No part may contain `{{` or `{%`. A new part file must be added to `index.html`.
- The page must keep working as a static site, with no server. What needs the Flask server in `server/` (Finished → Picture) is shown only when the page is served by it (`SERVER` in `parts/ui-02-scene.js`).
- `server/test_app.py` tests the server against a pretend OpenRouter; tests must never call the real one, since it costs money.
- Before committing, verify in the browser. Check for overlapping text, labels or legends, and missing margins. Check both Chromium and Firefox layout where possible.
- Exported images (Save image/PNG) must render from a clean canvas without UI-panel offsets. Check that the subject is centred.
- Tests: `node test.mjs` (about 3 minutes); `--garments=a,b` tries only those garments.
