# Garment pages: design

2026-12-03. A page in the documentation for every garment in Sew Fantasy.

## Why

Search engines see the app as one page, so the 252 garments, which exist only as `?g=` links, can't be found by a search
for a particular garment ("black cherry off-shoulder dress", "silver ladder-back catsuit"). A page per garment gives
each one an address of its own that search can match. For the visitor who lands there, the page shows the garment, shows
how its cloth looks when light moves over it, says what the cloth is (with Wikipedia), estimates what the cloth to sew it
costs, and offers searches in shops to find something like it. From there they go on to the app.

The project is non-commercial: the owner turned down affiliate and "buy" links.

## Goals

- One page per garment in `SF.GARMENTS`, generated, so a new garment gets its page by running the tools.
- On each page:
  - a picture of the garment worn on the mannequin;
  - a short looping video of each fabric the garment is made of, light moving across it;
  - the cost of the cloth to sew it, in USD and EUR;
  - Wikipedia links for its cloth, fibre, print and kind of garment;
  - "Find it": search links, with the query filled in, for the garment and for its cloth;
  - facts taken from the app (pieces, steps, machines, cloth amounts), and a link that opens it in the app.
- Each page has its own description and link-preview picture, so search results and shared links show that garment.

## Non-goals

- No retail price of a ready-made garment.
- No cost of zips, buttons, thread or other notions: cloth only.
- No other figures or sizes: amounts are for the standard woman, size M, and the page says so.
- No live 3D in the documentation.
- Only the garments as designed: no Randomize or Lab variants.

## Anti-goals (would make it a failure even if it works)

- Any link that earns money or tracks the visitor: no affiliate tags, no `utm_` or other tracking parameters.
- Facts on a garment page that disagree with the app. Today the hand-written paragraphs do (the cherry dress's says
  chiffon; the app makes it in viscose crepe).
- Pictures or loops that don't look like the app, such as software-rendered shadow artefacts.
- Garment pages that load the app's 2 MB of code.

## Constraints

- The site is static: GitHub Pages, built by `.github/workflows/pages.yml` in `neoneye/sew-fantasy`. The documentation
  is `neoneye/sew-fantasy-docs`, built with Zensical (`zensical build --strict`) and published below the page at
  `/sew-fantasy/documentation/`.
- Rendering happens on the owner's Mac, in Chrome with the real graphics card (`--headless=new`, not SwiftShader), and
  the results are committed to `sew-fantasy-docs`. The site build does not render.
- No new npm dependencies; neither repository has any. Node 22 has `WebSocket` built in, enough to drive Chrome over the
  DevTools protocol.
- `ffmpeg` is installed (Homebrew).
- Rules of `sew-fantasy` (its `CLAUDE.md`): the page is kept as part files under `parts/`, none may contain `{{` or
  `{%`, a new part must be added to `index.html`; exported images render from a clean canvas without UI-panel offsets,
  with the subject centred; check layout in Chrome and Firefox.
- The documentation repository grows by the media. Budget: about 40–80 MB in total, and re-renders only for what has
  changed.

## Approaches

1. **Render on the Mac and commit the media to the docs repository** (chosen by the owner). The pictures match the app,
   the site build stays fast. The repository grows by the media, and later by re-renders of changed garments.
2. Render in GitHub's build on every deploy. A small repository and pictures that are never stale, but GitHub's machines
   have no graphics card: software WebGL is slow (half an hour or more), draws false shadow artefacts, and a bad render
   would go live unseen. Rejected.
3. Media in the app repository instead. The same weight in a less fitting place. Dropped.

## Decided by the owner

- A page per garment, with a picture of it worn on the mannequin.
- The fabric as a looping video (not a still picture, not live 3D).
- The cost is the cost of the cloth to sew it, not of a ready-made garment.
- No buy links. Links to find it are shop searches with the query filled in.
- Rendering on the Mac, results committed.

## Proposed in the conversation and not objected to

- "Find it" has two rows: the garment, and its cloth. Shops: Amazon, Etsy, eBay, Google Shopping.
- Wikipedia: one link each for the cloth, for its fibre where well known, for the print where Wikipedia has a page, and
  for the kind of garment. A mapping written once by hand and checked, not guessed from names.
- Cost: each cloth gets one estimated price per metre at 150 cm width, a typical shop price, dated (for example "December
  2026"). The page multiplies it by the cloth amounts the sewing instructions already compute, for the standard woman,
  size M, and says so. A garment of several cloths lists each and the total. EUR is converted at one fixed rate shown
  beside the prices.
- The loop: a square of cloth hanging in soft folds, a light sliding slowly across and back so it loops without a seam,
  about 3 seconds; a muted video that plays inline by itself, with a still frame as its poster, which is also what search
  engines see.

## My calls (the owner should check these)

- **One loop per fabric as worn, not per cloth.** In the conversation I said "108 loops, one per cloth, in its designed
  colour". But a garment's fabric is a cloth *with* its print and colour: the cherry dress is black viscose crepe printed
  with dark cherries, and a generic crepe swatch beside the picture would not look like the dress. So there is one loop
  per distinct fabric (cloth + print + colour) used by any garment as designed, shared where garments use the same one.
  That is more loops, an estimated 300–400, about 30–80 MB in all instead of about 25 MB.
- **Where the pages are:** `docs/garment/<id>.md`, so the address is `/sew-fantasy/documentation/garment/<id>/` (the
  garment id, as in `?g=`). They are not listed one by one in the navigation; they are reached from the garment list,
  the group pages and search.
- **The group pages** (Dresses, Tops…): each garment's hand-written paragraph moves to that garment's page, under "How
  it is made", without its opening sentence that names the cloth and print (the generated facts say that, correctly).
  The group page keeps its overview text and gets a list of its garments, each with a small picture and a link to its
  page. Paragraphs that describe several garments together stay on the group page.
- **The garment list** (`garments/index.md`, written by `tools/tables.mjs`) links each name to its page; the page
  links on to the app.
- **The search query** is the garment's name by default ("Black cherry off-shoulder dress"). A small hand-written table
  gives a better query where the name searches badly (names with "three colours", a person's name, or invented words).
  The cloth query is its cloth, print and colour in plain words ("black viscose crepe fabric cherry print").
- **Amazon** is amazon.com.
- **Wikipedia links are checked** against Wikipedia's API by a separate script when the mapping changes: each title
  must exist and not be a disambiguation page. The page generator itself needs no network.

## Calls made while building it (the owner was away; check these)

- **The group pages keep their hand-written paragraphs.** Moving them to the garment pages, as planned above, would mean
  editing about 250 paragraphs by hand and losing the ones that describe several garments together. Instead every
  "Open it" link on a group page gets an "Its page" link beside it. The garment page's facts come only from the app, so
  they can't disagree with it; the paragraphs on the group pages still can, as before.
- **The picture** is the app's clean export at 900 × 1200 on the slate backdrop, in the default pose and hair.
- **The swatch** hangs on a mid grey (`#4c515b`), so black cloth and white cloth both stand out. Fur cloths show their
  base cloth without the fur shell; open (lace, net) and sheer cloths show through as on the figure.
- **EUR** is converted at 0.86 per USD, prices dated December 2026. Shops: amazon.com, Etsy, eBay, Google Shopping.
- **The loops** are 512 × 512, 72 frames at 24 a second, H.264 in limited-range BT.709 (what players expect; ffmpeg
  makes full range from JPEG frames otherwise, which some players show washed out), about 60–200 KB each.
- **Zensical** rewrites `<source src>` in a page's HTML as a path from the Markdown file, but not `poster`; the generator
  writes each accordingly.

## What a garment page shows

```
Black cherry off-shoulder dress                            (title, h1)
[picture: the dress on the mannequin, studio backdrop]     Open it in Sew Fantasy →
A dress in black viscose crepe printed with dark cherries.  14 pieces, 8 steps, 4 kinds of machine.

The cloth
  [loop]  Viscose crepe, dark cherries, scattered · woven, about 130 g/m², no stretch
          Matt, pebbly, drapey cloth from high-twist yarns.   Wikipedia: Crêpe (textile) · Viscose
          About 3.2 m at 150 cm wide, about USD 38 / EUR 35 (December 2026, 1 USD = 0.92 EUR)
  [loop]  (second cloth, if any) …
  Total: about USD 41 / EUR 38 of cloth for the standard woman, size M

Find it
  The dress   Amazon · Etsy · eBay · Google Shopping
  The cloth   Amazon · Etsy · eBay · Google Shopping

How it is made      (the hand-written paragraph, where there is one)
The pieces and steps (names of the pieces; the machines used)
Wikipedia: Off-the-shoulder · Dress
In: Dresses (group page links)
```

Numbers above are made up for the sketch. Each page's front matter has a `description:` built from the same facts, and an
image for its link preview (the garment picture), which `overrides/main.html` uses in place of the site-wide one.

## How it is built

**In the app (`sew-fantasy`):** a hidden swatch mode for the render script, in a new part file added to `index.html`.
With `?swatch` and the fabric in the address (cloth, print, colour, the same parameters links already use), the page
shows only a square of that fabric hanging in soft folds, lit for the shine, on a plain background, from a clean canvas;
and it exposes a function that draws the frame at a given time of the loop and returns it as an image. It reuses the
app's own cloth materials and textures. It is not a page a visitor sees and has no button.

**In the docs (`sew-fantasy-docs/tools/`):**

1. **Render script** (Node, Chrome over the DevTools protocol, `ffmpeg`). Serves the assembled page locally, then:
   - for each garment: opens it on the Finished page as a still (`?still&stage=finished&g=<id>` with a fixed backdrop
     and pose), saves the garment picture from the app's clean export, and saves the app's own report of it
     (`__sf.docModel()`: pieces, steps, machines, and per cloth the amount to buy, its width, or the skin area for
     leather);
   - for each distinct fabric found in those reports: draws the loop's frames in swatch mode and encodes them with
     `ffmpeg` to MP4 (H.264, muted) plus a poster JPEG;
   - keeps a manifest with a fingerprint of each garment and fabric, and renders only what is new or changed. A
     `--all` option renders everything again.
2. **Page writer** (no Chrome, no network), run like `tools/tables.mjs` (which it may extend): reads the saved reports,
   the manifest and three hand-written data files, and writes `docs/garment/<id>.md` for every garment, the group
   pages' garment lists and the garment list. Data files:
   - **prices**: per cloth, USD per metre at 150 cm width (leather: per square metre of skin), the date, and the EUR
     rate;
   - **Wikipedia**: articles for cloths, fibres, prints and kinds of garment;
   - **search**: better queries for garments whose names search badly.
3. **Wikipedia check**: confirms every article in the mapping exists and is not a disambiguation page.

**Cost rules.** The report gives, per cloth, either a length to buy (cm of a given width), a remnant (small pieces), or
an area of skin (leather). A length costs length × the price per metre, scaled by width / 150. A remnant costs its area
at the same price per square metre. A skin costs its area × the price per square metre of skin. Round to whole dollars
or euros and say "about".

**Media sizes.** Garment picture: JPEG, portrait, about 900 × 1200, about 100 KB. Loop: 512 × 512, about 3 s at 24
frames a second, about 100–200 KB, MP4 only (H.264 plays in Chrome, Firefox and Safari); `autoplay muted loop
playsinline`, with the poster.

## Done when

- Every garment has a page, and the docs build with `--strict`.
- A sample of pages looks right in Chrome and Firefox, on desktop and phone widths: the picture centred and clean, the
  loops playing, no overlapping text.
- No garment page disagrees with the app about its cloth, print or colour.
- Running the render script again changes nothing; changing one garment re-renders only that garment (and a new fabric
  only its loop).
- No link has tracking or affiliate parameters.

## Left to the builder

The exact page layout and styling within Zensical; file and folder names under `tools/` and for the media; the
fingerprint (for example a hash of the garment's built pieces and its fabrics); the camera, light and fold shape of the
swatch; the encoding settings within the sizes above; how the swatch mode is wired into the app's start-up.
