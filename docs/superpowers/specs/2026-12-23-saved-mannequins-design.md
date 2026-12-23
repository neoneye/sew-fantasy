# Saved mannequins and examples

Decisions are the owner's unless marked *my call*, which means proposed by the agent and open to correction.

## Intent

The owner wants visitors to add, edit, delete, export and import their own mannequins, each a whole composition: the
figure, its pose and everything it wears. The home page lists examples, such as "Sarah Connor in Terminator 1".

Why: the examples and the saved mannequins are **starting points**, to open and change. They are not a gallery.

## Goals

- Save the mannequin on the page under a name, open it again later, change it and save it again, rename, duplicate and
  delete it.
- Export one mannequin, or all, to a file, and import such a file in another browser.
- The home page shows Your mannequins and Examples. One click puts one on the page, without a reload.
- Nothing a visitor tries overwrites a saved mannequin until they press Save.

## Non-goals

- Accounts, a server, sync between browsers, or a gallery of what visitors made.
- A link that holds a whole mannequin. The file is the way to share one.
- Undo history, folders, tags or search.

## Anti-goals (a failure even if it works)

- A saved mannequin is lost or changed without the visitor asking for it.
- Old links (`?g=…`, `&with=…` and the rest) or the mannequin already kept in a visitor's browser stop working.
- The page starts slower, or draws while nothing changes.
- A damaged or hostile file breaks the page or runs code in it.

## Constraints

- A static site, joined from `parts/`, that also opens from disk with `node assemble.mjs`. So the examples are in the
  page itself, not fetched. No part may contain `{{` or `{%`.
- `?still` ignores storage, as now.
- Checked in Chromium and Firefox, with no overlapping text. The documentation describes the feature.

## Approaches considered

1. **Save when you say so** (picked by the owner). Opening puts a copy on the page; Save updates the saved one, Save as
   new makes another. An example can only be saved as new. Suits a page for moving sliders and pressing Randomize. The
   page must show unsaved changes and ask before replacing them.
2. **Every change saved at once.** Nothing to forget, but one press of Randomize replaces a mannequin somebody liked; it
   needs an undo history, and trying examples fills the list with copies.
3. **Files only.** Smallest, but no adding, editing or deleting on the page.

## How it works today

- `saveSettings` (`parts/ui-02-scene.js`) writes the page's one mannequin to local storage, `sew-fantasy:measure:v1`.
- It is read back only at the start, in pieces: most of it in `ui-02-scene.js`, the backdrop further down that file, the
  skin in `ui-03-figure.js`, the garments through `restoreLook` and `startLook`.
- Ids are checked against their tables in `initUI`, where the functions that light the chosen buttons are local, so
  nothing can yet repaint every control after a change from outside.
- The camera is kept per view in `camMem` while the page is open, and not stored. Nor is `S.mode` (full figure or
  dress form).
- `busy` and `rebuildAsync` already do long work behind the progress box, for the start and for Randomize.

## The design

### What a mannequin holds

- The form and every measurement, shape and pose slider; head turn and nod; full figure or dress form.
- Skin, hair, face, makeup, nails, jewellery, headwear, glasses, shoes, gloves, belt, socks and scarf, with colours.
- The look: every garment worn with its fit, cloth, cloths of single pieces and thread, and which one is chosen.
- The backdrop.
- The view of the figure: the angle it is seen from, the height aimed at, the distance and the figure's rotation. *My
  call*, so an example opens framed as it was left. The distance is kept relative to the one at which the whole figure
  fits the window, so a view saved on a wide screen does not cut the figure off on a phone.

Not held, since they are the visitor's own way of working: the Lab's sliders, handles, animated pose, turntable, X-ray,
"show the garment", and the page they are on.

### The page's copy

- There is one working mannequin, kept across a reload as today, plus which saved one or example it came from.
- It has **unsaved changes** when what it holds differs from what it was opened or last saved as. Turning the camera
  alone does not count, but Save stores the current view (*my call*). The view of a mannequin that came from a list is
  kept across a reload too, or saving after one would replace its framing with the usual one.
- A mannequin that never came from a list counts as changed if it differs from the one a first visit starts with. A
  visitor's present mannequin is therefore asked about, not lost.
- **Links** (*my call*): a link that names a garment, figure or anything else a mannequin holds is laid over the
  working one without asking, as today. The result no longer counts as the saved mannequin it came from, so Save cannot
  write a link's garment over it. A link that only names a page changes nothing. Opening a mannequin takes the
  link's settings out of the address, so a reload brings back the opened one.

### Name and Save, in the header (*my call*)

- Beside the page buttons, on every page: the name, a mark when there are unsaved changes, **Save** and **Save as new**.
- Opened from Your mannequins: Save updates it. From an example, or from nothing: only Save as new, which asks for a
  name, filled in with a suggestion. On a narrow window the name is shortened first, and nothing overlaps.

### Home

- The Start card stays first. Under it come **Your mannequins** and **Examples**, then the present text.
- Each entry has a small picture and its name. A click opens it and stays on Home, so several can be looked at in turn;
  Start, or any page button, goes on to change it (*my call*).
- Entries of your own have a menu: Rename, Duplicate, Export, Delete. Your mannequins also has **Import** and
  **Export all**. With none saved, a line says how to save one, and that they are kept in this browser only.
- Newest saved first. Names need not be unique.
- Delete asks first, naming the mannequin. The one on the page stays there, as an unsaved one.
- Opening with unsaved changes asks: Save, Don't save, or Cancel.
- All of it works from the keyboard.

### Storage

- A list of its own in local storage, `sew-fantasy:mannequins:v1`: id, name, time saved, picture and data.
- The list is read again before each change, so two tabs do not overwrite each other's additions. If the mannequin being
  saved was changed or deleted in another tab meanwhile, Save says so and offers Save as new (*my call*). The working
  mannequin is shared by the tabs, as today.
- If the browser refuses (storage full or blocked), a message says it was not saved and offers Export instead. What was
  saved before stays as it was.
- The picture is the whole figure on its backdrop, a JPEG about 240 × 320, drawn when saving.

### The file

- JSON, named after the mannequin: `format: "sew-fantasy-mannequin"`, `version: 1` and a list `mannequins`, each with
  name, picture and data. One and all use the same format.
- Import adds to the list and never replaces an entry. It does not open anything.
- Every value is checked: numbers in range, colours as six hex digits, ids that exist. A bad value falls back to its
  usual one.
- Renamed garments are found through `MERGED`, for every garment worn, with their fit and cloths. Today the start does
  this for the chosen garment's id only, and `SF.recordValid` drops the others, so this is new work.
- A garment that does not exist is left out, and the message names it (`SF.lookValid` now drops it
  silently). A mannequin with no garment left, a file that is not one of these, or a newer version is refused with a
  plain message.
- Names are shown as text, never as HTML, and are cut to 80 characters. A picture is kept only if it is a JPEG data
  address of a reasonable size.

### One way in

Start, open and import read a mannequin through the same function, and every control can be repainted from the state.
Otherwise the three would drift apart. The present storage entry stays readable.

### Examples

- Kept in a part file of their own, in the same form as an exported mannequin. A small script in `tools/` adds an
  exported file to it, so the owner makes an example on the page, exports it and hands over the file.
- Examples may carry the name of a character or film; garments still may not (*my call*). `AGENTS.md` says so.
- The first release has four examples put together by the agent from existing garments, with plain names. "Sarah Connor
  in Terminator 1" is added from the owner's own export, since its exact settings exist only in the owner's browser.

## Checks

- In `node test.mjs`: a mannequin's garments survive export and import unchanged; damaged, hostile and newer files are
  handled as above; every example's garments, hair and measurements exist and are in range.
- Shoes, headwear, skins, backdrops and the like have their tables in `parts/ui-*.js`, which Node does not run. They stay
  there (*my call*), and the examples' use of them is checked in the browser.
- In the browser, Chromium and Firefox: save, change, save again, open another with unsaved changes, rename, duplicate,
  delete, export, clear storage, import; every control shows the opened mannequin's values; an opened mannequin's
  garments, pose and colours match the one saved; old links still work; a narrow window.

## Left to the builder

The split into part files, the look of the cards, menus and questions within the page's present style, the wording of
messages, and how the shared reading function is arranged.
