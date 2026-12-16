# Dress-up: a top, a bottom and something over them

## Intent

The owner wants to dress the figure in a whole look (a top with trousers, a jacket over them) and see it. Sewing and
exporting stay per garment: the owner picks which garment of the look to sew or export, and the Export pictures show
that one alone on the bare figure (as since commit 66c4464).

Why: to see the whole look. Not to sew sets together.

## Goals

- The figure can wear up to three garments at once, in fixed slots: **Top**, **Bottom** and **Over** (a jacket or coat).
  A **whole** garment (dress, jumpsuit, swimsuit, bodysuit, two-piece set and the like) fills Top and Bottom.
- One garment of the look is the **chosen** one. Cloth, Customize, the Lab, Sew and Export act on it exactly as they act
  on the single garment today.
- Every view that shows the figure dressed (Studio, Model, Pose, Accessories, Cloth → Categories, Finished, Picture)
  shows the whole look.
- Garments of the look do not pass through each other: Top lies over Bottom, Over lies over both.
- The look is kept across a reload, and can be put in a link.

## Non-goals

- Free layering (a vest over a shirt, a slip under a dress, tucked in or not). Slots were chosen over free layers.
- Sewing or exporting several garments as one job, a combined pattern, or one document for the look.
- A cutting table or sewing animation for the garments that are not chosen.

## Anti-goals (a failure even if it works)

- A single garment, as people use the page today, gets slower, looks different or behaves differently.
- Old links (`&g=…`) and what is in people's local storage stop working or lose their garment.
- Sew, Export, the pattern PDF/DXF or the audit start to include garments that are not chosen.
- The page needs a server for any of it.

## Constraints

- The page is the part files under `parts/`, joined by `node assemble.mjs`; no part may contain `{{` or `{%`; new parts
  go in `index.html`. It must work as a static site.
- `node test.mjs` must pass (the full run: this is shared logic). Tests never call the real OpenRouter.
- Verified in Chromium and Firefox; no overlapping text; exported images from a clean canvas, subject centred.
- Docs in `~/git/sew-fantasy-docs` describe the feature.

## Approaches considered

1. **Chosen garment as today; the other slots worn beside it** (picked). `garment` stays the chosen garment and keeps
   all of today's machinery. The other slots' garments are built with `SF.buildGarment` on the same body, each with its
   own fit, cloth and thread remembered, and drawn worn only, in a group of their own. Least risk to what works; a slow
   garment in a side slot adds its drafting time when the figure or pose changes.
2. **Merge the look into one combined garment** (as `suitovertee` in `parts/shared-08zp-miami.js` does by hand).
   Drawing for free, but the table, the steps, the pattern and the audit would all see every garment and need filtering
   back to the chosen one everywhere. Rejected: many special cases, and the anti-goal on Sew/Export.
3. **Hold a list of garments everywhere.** Cleanest in the long run, but about 150 places across the page change for
   this one feature. Rejected: risk to everything that works.

## The design, as decided

### Slots and what goes in them

- Each garment gets a slot from its product groups (`SF.PRODUCTS` in `parts/shared-09c-categories.js`):
  - **whole**, if it is in any of: Swimsuits, Monokinis, Bikinis, Bodysuits, Rompers and unitards, Catsuits and
    jumpsuits, Dresses, Two-piece sets;
  - else **over**, if it is in Jackets or Coats;
  - else **top**, if it is in Tops, Shirts or Lingerie and corsets;
  - else **bottom**, if it is in Skirts, Shorts, Trousers, Leggings, Tights and stockings;
  - a garment in none of these: whole (it is worn alone, as today).
  With these refinements, found by running the rule over the catalogue (2026-12-16: 173 whole, 59 over, 73 top,
  76 bottom):
  - a garment in a bottom group and in Jackets, Coats, Tops or Shirts is a set: whole (the linen suit, the shell suit,
    scrubs, the camouflage uniform);
  - Lingerie and corsets counts as top only for a garment in no bottom group; one that is (knickers, bloomers,
    drawers, pantalettes, a petticoat, stockings, a mesh brief) is bottom.
  The rule is a function in shared code (`SF.slotOf(id)`), with a test that every garment gets a slot. A garment
  can be given its slot by hand in the catalogue (`slot:` in `SF.GARMENTS`) where the rule is wrong; the builder checks
  the result by listing each slot's garments and fixes the obvious misfits this way.
- Picking a garment (Cloth → Categories, the arrow keys, Randomize's pick, a link) puts it in its slot and makes it
  the chosen one. A whole garment empties Top and Bottom; a top or bottom empties a whole one. Over is kept with either.
- A garment pushed out of its slot by a pick is remembered, not lost (*my call*): browsing a mixed group with the
  arrow keys, or Randomize, would otherwise wipe the look as soon as a dress comes up. Picking a dress puts the top and
  bottom aside; picking a top or bottom again (or taking the dress off) brings back the one put aside for the other
  slot. Only one garment is remembered per slot, and it is kept in local storage with the look.
- A garment that is not chosen keeps its fit, cloth, cloths per piece (`over`), thread and Lab note; making it chosen
  again brings them back. That record is the same as what `restoreLook` already restores.

### The slot bar

- A small bar, on the pages that show the dressed figure and on Customize, Sew and Export too (the owner asked to
  choose there what to sew or export), with one button per filled slot ("Top: Mint-striped T-shirt",
  "Bottom: …", "Over: …"), the chosen one lit, and a × on each to take it off. Clicking a slot makes it the chosen one.
  Taking off the chosen one makes another filled slot chosen; the last garment cannot be taken off (the page always has
  a chosen garment, as now).
- Switching the chosen garment on Customize, Sew or Export does what picking a garment does now there: the sewing step
  goes back to the first, the document and its pictures are made again for the new one.
- Where exactly it sits is the builder's call; it must not overlap the panel's text or the view's labels.

### Drawing the other slots

- A garment that is not chosen looks exactly as it does when chosen (*my call*: the point is to see the look): its
  cloth with its relief, its trims (buttons, zips, rings, knots), fur, the sleeve liners and armhole patches that keep
  skin from showing at a posed shoulder, and its stitching as the Finished view draws it. So the code that draws a
  worn garment (today in `buildPieces`, reading the globals `garment`, `S.fabric`, `S.over`) is made to draw any garment
  of the look from its own record; the chosen garment keeps the table, floating and sewing placements as well.
- They are built after the chosen garment, on the same body, and drawn worn only, in their own group, with
  their own cloth materials and textures (each with its own fabric, not `S.fabric`/`S.over`).
- Shown wherever the figure is shown dressed (stages Studio, Model, Pose, Accessories, Cloth → Categories and
  Cloth → Lab, Finished, Picture). On Lab, so a Randomize result is judged with the rest of the look (*my call*). Hidden on Customize (stage 5), Sew (stage 6) and Export (stage 8), and in the Export pictures (`bare()`).
  On the dress form (stand mode) they are shown as on the figure.
- Not a part of: the cutting table, the marker, the sewing steps, the machine view, the document, the pattern, the
  self-audit, the order, Save image of a piece.

### Layering

- Order from inside out: Bottom, Top, Over (a whole garment is inside an Over).
- Each garment of the look is pushed out where it would lie inside one beneath it, so it clears it by a small gap
  (about 0.3 cm, the step `spec.layer` already uses). Only the worn positions move, never the flat pieces; the chosen
  garment's pattern is unchanged by what is worn with it.
- How: the outside of the garments beneath, as a radius about the body's upright axis per height and bearing (as
  `wearEnv` in `parts/ui-04i-wear.js` does for belts and scarves), for the torso; and the same about each arm's axis for
  sleeves. The builder may choose another way if it gives the same result.
- This applies to the chosen garment too when it is the outer one (chosen top over a bottom: the top is pushed out).

### Everything else on the figure

- Accessories that lie on the garment (`wearEnv`: belt, scarf) lie on the whole look.
- What depends on the legs of the garment (boots and socks under trouser legs, stirrups: `garment.legs`) uses the
  garment that covers the legs: the Bottom or whole garment, chosen or not.
- A hood worn up (`headUp`), and headwear under a hood, work for any garment of the look.
- The Picture page (server only) describes the whole look in its text (`outfitText`).

### Keeping the look

- Local storage keeps the look: each filled slot with its garment and its look record, and which slot is chosen.
  The present keys stay as they are and keep meaning the chosen garment, so storage written before this change loads as
  a look of one garment.
- A link: `&g=` stays the chosen garment, as now. The others go in `&with=id,id` (each at its design defaults). An old
  link has no `&with` and gives one garment. A still render (`&still`) with `&with` draws the look; without it, as now.

### Speed

- A look of one garment does no more work than now.
- A side slot is drafted again only when what it depends on changes (the body or the pose, or its own record), not
  when the chosen garment's fit or cloth changes. Its cloth change only retextures it.
- A slow side garment (a coat) may be drafted by the workers (`draftAhead`) as the chosen garment is; while it is being
  drafted the previous drawing stays, or it is left off, as `later()` does for the chosen garment.

## Left to the builder

- The caches that hold one garment today (`kept`, `premade`, `flatsKept`, the texture cache) are made to work for
  the garments of a look, so that switching the chosen garment or drawing three does not draft everything again.

- Names and layout of the code (a new part file for the look, e.g. `parts/ui-06b-look.js`, is expected).
- Where the slot bar sits and how it looks, within the page's style.
- The exact layering method and gap, judged by eye on the four standard figures and Wadlow, front, back and side.
- Which pages' tests to add: at least the slot of every garment; a still render of a look in the browser checks.
- The docs page for the feature (the guide), and the tables if the slots appear there.
