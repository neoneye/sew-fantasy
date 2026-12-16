# Dress-up slots Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The figure wears a look of up to three garments (Top, Bottom, Over; a whole garment fills Top and Bottom), one of which is the chosen garment that Cloth, Customize, the Lab, Sew and Export work on.

**Architecture:** `garment` and its state (`S.garment`, `S.fit`, `S.fabric`, `S.over`, `S.thread`, `S.labLook`) stay the chosen garment, with all of today's machinery. Pure look logic (slots, putting on, taking off, choosing) lives in shared code and is unit-tested. The other garments of the look are drawn by running today's drawing code (`buildPieces`, `movePieces`, `showStitches`) with the page's garment globals swapped to theirs, into a group of their own, always worn.

**Tech Stack:** plain JavaScript part files joined by `assemble.mjs`; Three.js; tests in `parts/shared-12-tests.js` run by `node test.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-16-dress-up-slots-design.md` (read it first; this plan argues from it).

## Global Constraints

- Edit `parts/`, never a joined page. Render with `node assemble.mjs <out.html>`. No part may contain `{{` or `{%`. A new part file is added to `index.html`.
- The page works as a static site; nothing new needs the server.
- `node test.mjs` (full run, about 20 min) passes at the end; tests never call the real OpenRouter.
- Never `//` comment before code on the same line; use `/* */`. Comments in the project's style: plain prose saying why.
- Verify in the browser, Chromium and Firefox; no overlapping text or labels; exported images from a clean canvas, subject centred.
- A look of one garment does no more work than now, and looks and behaves exactly as now (the anti-goal).
- Old links (`&g=`) and old local storage keep working: they load as a look of one garment.
- Commit and push as each task is done (owner's standing rule); commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **A look of one garment** (every old link, every still render without `&with`): pixel-for-pixel as before, no extra drafting. Pinned in Task 5 (still render compared before/after) and Task 3 (cache test).
2. **Switching the chosen garment back and forth** keeps each garment's fit, cloth and per-piece cloths. Pinned in Task 2 (`look: choosing keeps each record`).
3. **Stepping through a mixed group with the arrow keys** (The 1980s) does not lose the trousers when a dress comes up and goes. Pinned in Task 2 (`look: put aside and brought back`).
4. **Posing a figure that wears a coat in a side slot** does not redraft both garments from scratch every step. Pinned in Task 3 (`build caches hold several garments`).
5. **Export pictures with a look on** show only the chosen garment, unpushed. Pinned in Task 6 (verification still render).

---

### Task 1: The slot of every garment

**Files:**
- Modify: `parts/shared-09c-categories.js` (add `SF.slotOf` after `SF.PRODUCTS`)
- Modify: `parts/shared-09a-garments.js` (an optional `slot:` on a garment entry; none needed unless the check below finds a misfit)
- Test: `parts/shared-12-tests.js` (next to the test `categories: every garment is in a product group…`)

**Interfaces:**
- Produces: `SF.slotOf(id: string) → 'whole' | 'top' | 'bottom' | 'over'`; `SF.SLOTS = ['bottom', 'top', 'over']` (inside out; `whole` is drawn where `bottom` is).

- [ ] **Step 1: Write the failing test** `look: every garment has a slot`:
  - every id in `SF.GARMENTS` gives one of the four slots;
  - `linensuit`, `shellsuit`, `scrubs`, `camouniform`, `floralsundress`, `redtankswimsuit`, `whitesuittee` → `whole`;
  - `frenchknickers`, `bloomers`, `fishnets`, `chinoshorts`, `minttrousers`, `tutu` → `bottom`;
  - `greytee`, `stripedshirt`, `camisole`, `mohairsweater` → `top`;
  - `bomber`, `trenchcoat`, `lilacblazer`, `peachblazer` → `over`.
- [ ] **Step 2: Run** `node test.mjs --garments=greytee` and see it fail (`SF.slotOf is not a function`).
- [ ] **Step 3: Implement `SF.slotOf`** by the rule and refinements in the spec ("Slots and what goes in them"), a `slot:` on the garment winning over the rule. Compute once into a map on first call.
- [ ] **Step 4: List each slot's garments** (a one-off `node -e` over `SF.GARMENTS`, as in the spec's count) and read them; give `slot:` by hand to any clear misfit (expect few: hoodies and waistcoats as `over` are fine). Re-run the test.
- [ ] **Step 5: Run** `node test.mjs --garments=greytee` → the new test and the categories test pass.
- [ ] **Step 6: Commit and push.**

### Task 2: The look, as data

**Files:**
- Create: `parts/shared-09e-look.js` (after `shared-09d-lab.js` in `index.html`)
- Test: `parts/shared-12-tests.js`

**Interfaces:**
- Consumes: `SF.slotOf`, `SF.defaultFit`, `SF.GARMENTS`.
- Produces (all pure: they return a new look, never change the one given):
  - A **record**: `{ garment, fit, fabric, over, thread, lab }`, the same fields `restoreLook` reads today. `SF.lookRecord(id) → record` gives one at the garment's design defaults (fabric from `G.cloth/print/colour`, `over: {}`, `thread: G.thread`, `lab: null`).
  - A **look**: `{ slots: { whole?, top?, bottom?, over? : record }, aside: { top?, bottom?, whole? : record }, chosen: slot }`.
  - `SF.lookOf(record) → look` (a look of one garment, chosen).
  - `SF.lookPut(look, record) → look`: puts it in `SF.slotOf(record.garment)` and makes it chosen. A whole garment moves `top` and `bottom` to `aside`; a top or bottom moves `whole` to `aside` and brings back the other one from `aside` if the slot is empty. A garment already in its slot is replaced (the replaced one is not put aside). `over` is untouched by whole/top/bottom.
  - `SF.lookOff(look, slot) → look`: takes it off; if it was chosen, chooses another (order: `whole`, `top`, `bottom`, `over`); taking off the last garment returns the look unchanged. Taking off a `whole` brings back `aside.top`/`aside.bottom`.
  - `SF.lookChoose(look, slot) → look`.
  - `SF.lookWorn(look) → [slot, record][]`, inside out (`bottom` or `whole`, then `top`, then `over`).
  - `SF.lookValid(raw) → look | null`: a look read from storage or a link, each record checked as `restoreLook` checks (unknown garments dropped, values in range), or null.

- [ ] **Step 1: Write the failing tests:**
  - `look: put, take off and choose` — `lookPut(lookOf(rec('greytee')), rec('chinoshorts'))` has `top` and `bottom`, chosen `bottom`; putting `bomber` adds `over` and keeps both; `lookWorn` gives `bottom, top, over` in that order; `lookOff(…, 'over')` chooses another slot.
  - `look: put aside and brought back` — from greytee + chinoshorts, put `floralsundress`: slots only `whole` (+ any `over`), `aside` holds both; then put `greytee` again: `whole` gone to `aside`, `bottom` back to chinoshorts.
  - `look: choosing keeps each record` — a record with a changed `fit.length` and `fabric.colour` comes back unchanged after `lookChoose` away and back.
  - `look: the last garment stays` — `lookOff` of a one-garment look returns it unchanged.
  - `look: a damaged look is refused` — `lookValid` drops an unknown garment, a fit out of range, a colour that is not `#rrggbb`, and gives null for a non-object.
- [ ] **Step 2: Run** `node test.mjs --garments=greytee` → these fail.
- [ ] **Step 3: Implement** the functions above in `parts/shared-09e-look.js`; move the record checks out of `restoreLook` (`parts/ui-07-controls.js`) into `SF.lookValid`'s record check, so both use one.
- [ ] **Step 4: Run** → pass.
- [ ] **Step 5: Commit and push.**

### Task 3: Build caches that hold several garments

**Files:**
- Modify: `parts/shared-09a-garments.js:1119-1160` (`premade`, `flatsKept`)
- Test: `parts/shared-12-tests.js`

**Interfaces:**
- Produces: unchanged signatures (`SF.premade`, `SF.premadeKey`, `SF.restFlats`, `SF.buildGarment`). Change: `premade` becomes a map by key (`SF.premadeKey(key?)` with a key answers whether that one is waiting; without one, as now, the last one handed over), `flatsKept` a map by rest key holding the last 4.

- [ ] **Step 1: Write the failing test** `build caches hold several garments`: on a posed figure (arms forward), build `greytee`, then `chinoshorts`, then `greytee` again; `SF.restFlats('greytee', body, {})` is still found after the shorts were built; and the two `greytee` builds have the same piece positions.
- [ ] **Step 2: Run** → fails (the shorts' rest build replaced the tee's).
- [ ] **Step 3: Implement** the two maps; keep `kept` (the Lab's single hold) as it is.
- [ ] **Step 4: Run** `node test.mjs --garments=greytee,chinoshorts,trenchcoat` → the new test and the existing premade/restFlats test (around line 634) pass.
- [ ] **Step 5: Commit and push.**

### Task 4: The look in the page's state, storage and link

**Files:**
- Modify: `parts/ui-02-scene.js` (state, `saveSettings`, loading storage, link parsing)
- Modify: `parts/ui-07-controls.js` (`setGarment`, `pickGarment`, `restoreLook`)

**Interfaces:**
- Consumes: Task 2's functions.
- Produces:
  - `S.look` (a look; its chosen record is kept equal to the live `S.garment/fit/fabric/over/thread/labLook`).
  - `lookSync()` — writes the live chosen state into `S.look.slots[S.look.chosen]`; called before anything reads `S.look` (save, switching, drawing the others).
  - `chooseSlot(slot)` — `lookSync()`, `S.look = SF.lookChoose(…)`, loads that record into the live state (as `setGarment` + `restoreLook` do), `needGarment = needBody = true`; resets `S.op`, `S.opT`, `S.sel`, `S.playing` as `setGarment` does.
  - `takeOff(slot)` — `lookSync()`, `SF.lookOff`, then `chooseSlot(S.look.chosen)`.
  - `needLook = true` — a flag that the other garments must be built again (Task 5 reads it).
  - `setGarment(id)` keeps its signature; it now does `lookSync()`, `S.look = SF.lookPut(S.look, SF.lookRecord(id))`, then what it does today. Every present caller (categories, arrow keys, Lab, start) goes through it.
  - Storage: a new key `look: S.look` beside today's keys; today's keys keep meaning the chosen garment. On load: `SF.lookValid(o.look)` if present and its chosen garment equals the loaded `S.garment`; else `SF.lookOf(record of S.garment with SAVED_LOOK)`.
  - Link: `&with=id,id` — each known id is put (`SF.lookPut`) after `&g`'s garment, then `&g`'s slot is chosen again. A still render ignores storage as now.

- [ ] **Step 1:** Implement the above. In a browser console on the assembled page: `S.look` after load is a one-garment look; `setGarment('chinoshorts')` while wearing `greytee` gives both; reload keeps both; `?g=greytee&with=chinoshorts,bomber` gives three, chosen `top`.
- [ ] **Step 2:** Old storage: put today's stored JSON (without `look`) in local storage, reload: one-garment look of the stored garment, its saved fit restored.
- [ ] **Step 3:** `node test.mjs --garments=greytee` passes (shared code untouched here but the assemble must still parse).
- [ ] **Step 4: Commit and push.**

### Task 5: Drawing the other garments of the look

**Files:**
- Create: `parts/ui-06b-look.js` (after `ui-06-pieces.js` in `index.html`)
- Modify: `parts/ui-02-scene.js:345` (`cloth` from `const` to `let`, so it can be swapped)
- Modify: `parts/ui-06-pieces.js` (`rebuildSteps`: build the look after the chosen garment; `retexture`: chosen only, unchanged)
- Modify: `parts/ui-08-loop.js` (each frame: the side garments' `movePieces`/`showStitches` under the swap, and their visibility)

**Interfaces:**
- Consumes: `S.look`, `lookSync`, `needLook`, `SF.lookWorn`, `SF.buildGarment`, `draftAhead`, `buildPieces`, `movePieces`, `showStitches`.
- Produces:
  - `sideGarments: { slot, rec, key, garment, marker, objs, trimObjs, opLines, group }[]` — the worn garments of the look other than the chosen one.
  - `asGarment(side, fn)` — sets every module-level variable that `buildPieces`, `buildDecor`, `buildStitches`, `movePieces`, `showStitches`, `fabOf` and `targets` read or write (`garment`, `marker`, `objs`, `trimObjs`, `opLines`, `cloth`, the contents of `lineMats`, `S.garment`, `S.fit`, `S.fabric`, `S.over`, `S.thread`, and `S.op`/`S.opT`/`S.stage` as these read them) to the side's, runs `fn`, and puts all of them back in a `finally`. Find the full list by reading those functions; anything they write that is not swapped is a bug.
  - `buildLook()` — for each worn slot but the chosen one: if its key (`SF.garmentKey(id, body, fit)`) changed or `needLook`, `SF.buildGarment` it (by the workers first if slow, as `rebuildAsync` does for the chosen one), then `asGarment(side, () => { buildTable-free buildPieces(); all objs and trims set worn (tf = tw = f = w = 1); movePieces(0); showStitches(); })`. A side whose key is unchanged is not rebuilt.
  - `lookShown()` → boolean: the side garments are shown on stages 1–4, 7, 9, 10 (as `S.dress` allows on stage 1), hidden on 5, 6, 8 and while `bare()` runs.
  - With one garment worn `sideGarments` is empty and nothing of this runs.

- [ ] **Step 1: Before changing anything**, render stills of a one-garment look for comparison: `URLS="still&bare&stage=finished&g=greytee&form=w|still&bare&stage=finished&g=trenchcoat&form=m&az=-25|still&bare&stage=pose&g=straightlegjeans&form=w" node shots.mjs th before urls` (scratchpad tools; assemble first).
- [ ] **Step 2: Implement** `asGarment`, `buildLook`, `lookShown`, the hook in `rebuildSteps` (after the chosen garment's `buildPieces`, before `uiGarment`), and the per-frame hook. `buildPieces` needs a way to skip `tableXZ`/`tray` placement for a side (its table positions are never shown): pass a flag, or let it place them anywhere; a side's `marker` is `SF.makeMarker(side.garment.pieces)` so `tableXZ` works unchanged.
- [ ] **Step 3: Verify one garment is unchanged:** the same three stills again into `after`; compare with `before` (`compare -metric AE` per pair → 0, or visually identical in a sheet).
- [ ] **Step 4: Verify a look:** stills of `g=greytee&with=chinoshorts`, `g=chinoshorts&with=greytee,bomber`, `g=floralsundress&with=trenchcoat` on `w`, `m` and `wadlow`, front and `az=160`. Each garment drawn with its own cloth, buttons, zips, stitching; sides hidden on `stage=cloth&tab=customize`, `stage=finished&tab=sew`, `tab=export`. (They will still pass through each other: Task 6.)
- [ ] **Step 5:** Posing with a side coat: on the Pose page, drag an arm with `g=greytee&with=trenchcoat`; the drag stays smooth (the side follows when let go, as the chosen slow garment does).
- [ ] **Step 6: Commit and push.**

### Task 6: Layering, and everything that lies on the garment

**Files:**
- Modify: `parts/ui-06b-look.js` (layering)
- Modify: `parts/ui-04i-wear.js:19` (`wearEnv`: the pieces of every shown garment of the look)
- Modify: `parts/ui-05-materials-skeleton.js:298,353-367,420` (legs, sleeves, hood: from the garment that has them)
- Modify: `parts/ui-06-pieces.js` (`headUp`, `tuckIn`: run for each garment of the look)
- Modify: `parts/ui-09b-document.js` (`bare()` hides the look; `galKey` includes nothing of the sides)
- Modify: `parts/ui-09c-picture.js` (`outfitText`, `garmentWords`: the whole look)

**Interfaces:**
- Consumes: `sideGarments`, `asGarment`, `lookShown`, `SF.lookWorn`.
- Produces:
  - `layerLook()` — before any garment's `buildPieces` (chosen or side), for each worn garment from the second inside on: moves its worn positions (`p.pos`, and each trim's `t.pos`) out so they clear the garments inside it by `LAYER_GAP = 0.3` cm. Torso: a radius per height and bearing of the garments inside (as `wearEnv` builds it, with the arms left out). Sleeves (pieces whose points lie within an arm's reach of its axis, as `wearEnv`'s `byArm`): a radius per arm length and bearing about `body.armFrame(sgn, t)`. Only where a point lies inside; the rest stays where it is. The flat pieces never change. Runs only when `lookShown()`; the chosen garment as drawn for Sew, Customize and Export is its own, unpushed.
  - `lookLegs()` → the `legs` of the garment covering the legs (bottom or whole, chosen or not, shown), else null; used wherever `garment.legs` is read in the figure.
  - `lookPieces()` → all pieces of the shown garments (for `wearEnv`, `hooded`, the sleeve lookups).

- [ ] **Step 1: Implement** `layerLook` and verify by eye, front, back and side (`az=0, 90, 180`) and close up at the waist (`zoom=0.5&ty=105`), on `w`, `m`, `wadlow`, `wl`:
  - `g=greytee&with=chinoshorts` (top over shorts at the waist),
  - `g=stripedshirt&with=straightlegjeans,bomber` (three layers, sleeves in sleeves),
  - `g=mohairsweater&with=pleatedtennisskirt,trenchcoat`,
  - `g=floralsundress&with=wooljacket`.
  No cloth of an inner garment shows through an outer one; a loose outer garment is not visibly moved.
- [ ] **Step 2:** Raise the arms (Pose → T-pose) with `stripedshirt` + `bomber`: no shirt sleeve through the jacket sleeve, no bare shoulder.
- [ ] **Step 3: Implement** `lookLegs`, `lookPieces` and use them in `wearEnv`, `buildFigure` (legs, socks, stirrups, sleeve, hood) and `tuckIn`/`headUp`. Verify: boots under `straightlegjeans` worn as a side slot with a chosen top (`&shoe=` a boot id); a belt and a scarf over a top + trousers; a hood up on a side `fleecehoodie`.
- [ ] **Step 4:** `bare()` (Task already in `parts/ui-09b-document.js`) also hides `sideGarments` and makes the chosen garment unpushed: Export with `g=greytee&with=chinoshorts`: the top alone, no bump at the waist, centred.
- [ ] **Step 5:** `outfitText` names every garment of the look (check the text on the Picture page is built; it needs the server only to send, not to show).
- [ ] **Step 6: Commit and push.**

### Task 7: The slot bar

**Files:**
- Create: `parts/ui-07d-look.js` (after `ui-07c-handles.js` in `index.html`)
- Modify: `parts/body.html` (the bar's element), `parts/style.css`

**Interfaces:**
- Consumes: `S.look`, `chooseSlot`, `takeOff`, `SF.lookWorn`, `pageTitle`.
- Produces: `paintLook()` — draws the bar; called from `uiGarment()` and after every change of `S.look`.

- [ ] **Step 1: Implement** the bar: one button per worn slot, "Top · Mint-striped T-shirt" (slot name, then the garment's name, cut with an ellipsis to the bar's width, full name in `title`), the chosen one lit as the page's other chosen buttons are (`.on`), a × (`aria-label="Take off …"`) on each except when only one is worn. On every page with the 3D view, including Customize, Sew and Export; hidden in `&still` and `bare` renders. Place it where it overlaps no panel text and no view label at 1200×800 and 800×600 (check the Sew page's machine view and step labels, the Export document, the hint line at the bottom).
- [ ] **Step 2:** Clicking a slot on Sew restarts the steps at the first for the new garment; on Export the document is made again for it (`showDoc`).
- [ ] **Step 3: Verify** in the Browser pane (Chromium) and with `ffbidi.mjs` (Firefox), at both sizes, on Studio, Pose, Cloth, Customize, Sew, Export, Finished: no overlap, the lit slot follows clicks, × takes off and the look updates, keyboard focus reaches the buttons.
- [ ] **Step 4: Commit and push.**

### Task 8: Docs, the full test run, and the last checks

**Files:**
- Modify: `~/git/sew-fantasy-docs/docs/guide/` (a page or section "Wearing a look": slots, which garments go where, choosing, put aside, the link's `&with`), `docs/develop/index.md` (the new parts)
- Modify: `README.md` only if it lists features (keep it short)

- [ ] **Step 1:** Write the docs; `.venv/bin/zensical build --strict` → "No issues found".
- [ ] **Step 2:** `node test.mjs` (full) → all pass. Paste the last line.
- [ ] **Step 3:** The Review Focus list above, each by hand once more in the Browser pane.
- [ ] **Step 4:** Commit and push both repos; run `gh workflow run pages.yml -R neoneye/sew-fantasy` if the docs push came after the build; watch it; check the live page with `?g=greytee&with=chinoshorts,bomber`.
