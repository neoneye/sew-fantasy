# Saved mannequins Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Save, open, change, rename, duplicate, delete, export and import whole mannequins, and list examples on Home.

**Architecture:** The file format and garment checks are shared code, tested in Node. The page reads a mannequin through
one set of functions for the start, a saved entry and an import. A saved mannequin is a copy: `S.from` says where the
page's mannequin came from and what it was, and a canonical comparison tells whether it has unsaved changes.

**Tech Stack:** the page's plain JavaScript and Three.js, no new libraries.

**Spec:** `docs/superpowers/specs/2026-12-23-saved-mannequins-design.md`

## Global Constraints

- Static site; no part may contain `{{` or `{%`; new parts go in `index.html` and the documentation's table.
- Local storage: `sew-fantasy:mannequins:v1` for the list; `sew-fantasy:measure:v1` stays readable.
- File: `format: "sew-fantasy-mannequin"`, `version: 1`, `mannequins: [{ name, picture, data }]`. Names cut to 80.
- Names are only ever set as text. Nothing is drawn while nothing changes. `?still` ignores storage.

## Review Focus

- An id such as `constructor` or `__proto__` in a file must not count as a garment or a shoe.
- A damaged list in storage must not be overwritten by the next save.
- A space or a digit typed in the name field must not press Randomize or change page.
- A renamed garment keeps its fit and cloth, chosen or not.
- Opening from Customize's or Sew's leftovers: saving there still takes the picture and view of the whole figure.

### Task 1: Format and checks (shared)

**Files:** create `parts/shared-09f-mannequins.js`, `parts/shared-09g-examples.js`; modify `parts/shared-09e-look.js`,
`parts/shared-12-tests.js`, `index.html`.

**Produces:** `SF.recordValid(raw, merged = {})`; `SF.lookValid(raw, { merged, missing } = {})`, where `missing` is an
array that unknown ids are pushed to; `SF.mannequinName(v) → string`; `SF.mannequinPicture(v) → string` (empty unless a
JPEG data address of at most 200 000 characters); `SF.mannequinFile(list) → string`; `SF.mannequinRead(text) → list`,
which throws an Error with a message for the visitor; `SF.EXAMPLES = [{ id, name, picture, data }]`.

- [ ] Tests first: a look round-trips through `mannequinFile`/`mannequinRead`; a renamed garment that is not chosen
  keeps its fit; unknown ids and `constructor` are reported in `missing`; not JSON, another format, version 2 and an
  empty list each throw; a name with markup is kept as text and cut; an SVG picture is dropped; every example is valid.
- [ ] Implement, and run these tests alone.

### Task 2: One way in, and opening without a reload

**Files:** modify `parts/ui-02-scene.js`, `ui-03-figure.js`, `ui-07-controls.js`, `ui-07d-look.js`, `ui-10-start.js`;
create `parts/ui-07e-mannequins.js`.

**Produces:** `savedFigure(o)`, `savedHair(h)`, `savedBackdrop(b)`, `savedSkin(k)`, each null or a checked value;
`mannequinNow() → data`; `cleanMannequin(raw) → { data, missing }`; `repaints`, a list of functions that light the
controls from the state; `figureView()` / `showView(v)`; `openMannequin(data, from)`; `S.from = { kind, id, saved, name,
base }` or null; `unsaved() → boolean`; `linkHolds(key) → boolean`.

- [ ] The start uses the same readers. A held link parameter drops `S.from`. The view is kept with `S.from`.
- [ ] Check in the browser: open A, open B, open A gives the same data as A, and the controls show it.

### Task 3: Header, Home, storage, import and export

**Files:** modify `parts/body.html`, `parts/style.css`, `parts/ui-07e-mannequins.js`.

- [ ] Header `#mq`: name, mark, Save, Save as new. Dialog `#ask` for names and questions; its keys stay in it.
- [ ] Home: the two lists, the row of actions under an entry, Import, Export all, a status line.
- [ ] Storage full or damaged: nothing lost, Export offered.

### Task 4: Examples

**Files:** create `tools/example.mjs`; modify `parts/shared-09g-examples.js`, `AGENTS.md`.

- [ ] `node tools/example.mjs <exported.json>` adds or replaces each mannequin in the part by its id.
- [ ] Four examples with plain names, looked at in the browser.

### Task 5: Check and publish

- [ ] `node test.mjs`; the spec's browser checks in Chromium and Firefox; a fresh reviewer; the documentation; push both.
