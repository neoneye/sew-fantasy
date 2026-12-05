# Arms, hands and handles (step 1 of more joints) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The figure's arms get an upper-arm twist, a forearm turn, a wrist and fingers; the Pose page gets a wireframe of
handles to drag; two new presets, "Arms folded" and "Hands on knees".

**Architecture:** New pose keys in `SF.POSE` (so sliders, links, settings, Randomize, Animated, `poseRest` and the cut-at-rest
rule all pick them up). The arm frame in `makeArms` (`shared-01-body.js`) gets the twist and turn and a hand frame; the hand's
finger table moves to a new shared part so fingers can be tested; the drawn hand is rebuilt per curl (cached) and bent at the
wrist by moving its vertices. Handles are a new UI part on top of the existing grab code.

**Tech Stack:** Plain JS part files joined by Jekyll (`node assemble.mjs out.html`), Three.js, tests run by `node test.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-05-more-joints-and-sitting-design.md` (step 1 of "Decided").

## Global Constraints

- Edit the part files under `parts/`; no part may contain `{{` or `{%`; a new part file must be added to `index.html`.
- The page works as a static site, with no server.
- A pose never changes a cut piece; at the default of every new key, every garment is drafted exactly as before (bit for bit).
- Old links and saved settings load unchanged: every new key defaults to the resting pose.
- Exported images (Save image/PNG, the document export, swatches) render from a clean canvas: no handles in them.
- Verify in the browser before each commit (overlaps, margins; Chromium, and Firefox where possible).
- Commit and push as soon as a task is done (the owner's standing rule); end commit messages with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Commit messages in plain language, as the log's.
- Quick tests: `node test.mjs --garments=trenchcoat,straightlegjeans,crossdress` (a subset, a minute or two). The full run (about
  13 minutes) runs in the background before the last commit, because `shared-01-body.js` changes shared logic.
- Drafting comparison: the scratchpad tool `/private/tmp/claude-501/s/021308420781/scratchpad/prof/mk.sh <page.html> <out.cjs>`
  with `--dump <file>` dumps pos/flat of every garment at rest, `cmp.js` compares two dumps. `page.html` there is a page from
  before this work; rebuild a baseline from `git stash` / HEAD if it is gone.

## Review Focus

- With "Left and right separately" off, the right arm mirrors the left: a positive twist turns *both* forearms in across the body,
  a positive forearm turn turns both palms up. (Task 1 test.)
- Old pose (no new keys) gives the very same figure and garments: the frame at the new keys' defaults must equal today's exactly,
  not within rounding. (Task 1 dump comparison.)
- A twisted straight arm (elbow 0): the sleeve head must stay on the armhole; the twist is zero at the shoulder joint. (Task 1 test.)
- Handles must not appear in a saved image, on other stages, in Stand mode, on the home page, or while a pose animates. (Task 5 check.)
- Dragging the finger slider back and forth must not pile up hand meshes in memory: the hand cache is bounded. (Task 3 test/check.)

---

### Task 1: Arm twist, forearm turn and the hand frame in the body

**Files:**
- Modify: `parts/shared-01-body.js` (`SF.POSE`, `SF.POSE_SIDE`, `makeArms`, the body's return)
- Test: `parts/shared-12-tests.js`

**Interfaces:**
- Produces: pose keys `armTwist` (−60 to 90, def 0, °), `forearmTurn` (−90 to 90, def 0, °), `wrist` (−60 to 70, def 0, °),
  `wristSide` (−25 to 30, def 0, °), `fingers` (0 to 100, def 20, %), `fingerRing` (0 to 100, def 0, %), each with its `…R`
  key and two labels in `SF.POSE_SIDE`. Order in `SF.POSE`: armOut, armFwd, armTwist, elbow, forearmTurn, wrist, wristSide,
  fingers, fingerRing, stance.
  Labels (left / right; the mirrored slider uses the `SF.POSE` label): "Arm twist, forearm in across the body",
  "Forearm turn, palm up", "Wrist bend, towards the palm", "Wrist bend, towards the thumb", "Fingers curled",
  "Thumb and finger together".
- Produces: `body.armFrame(sgn, t)` / `poseArms(p).frame(sgn, t)` now return `{ A, c, d, u, w }`: `u` is the turned outward
  axis (was only `A.u`); `point` uses `F.u`. `A.u`, `A.w` stay the untwisted axes at the shoulder (garments in `shared-06`,
  `shared-08m`, `shared-08q` read them at the shoulder).
- Produces: `body.handFrame(sgn, bent = true)` and `poseArms(p).hand(sgn, bent = true)` → `{ c, x, y, z }`: `c` the wrist
  (`frame(sgn, armLen).c`), `y` along the fingers, `x` the palm's normal (the side the palm faces; at rest `−u`, towards the
  body), `z` the thumb's side in the world (`sgn * (x × y)`). `bent = false` gives the forearm's own frame, before the wrist bend.
  Also `body.pose(key, sgn)`: the value of a pose key for that side, in its unit (R key if set, else the left one, else def).

- [ ] **Step 1: Write the failing tests** in `shared-12-tests.js`, after 'pose: moving the arms and feet never changes a cut piece':

```js
SewTests.add('pose: the arm twists and the forearm turns, alike on both sides, and nothing moves at the shoulder', () => {
  const F = SF.FORMS.w, mk = o => SF.makeBody({ ...F, armOut: 10, armFwd: 0, elbow: 90, ...o });
  const a = mk({}), b = mk({ armTwist: 60 }), c = mk({ armTwist: -45 });
  for (const s of [1, -1]) {
    assert(s * b.armFrame(s, b.armLen).c[0] < s * a.armFrame(s, a.armLen).c[0] - 10, 'a positive twist brings the hand in across the body');
    assert(s * c.armFrame(s, c.armLen).c[0] > s * a.armFrame(s, a.armLen).c[0] + 10, 'a negative twist takes it out');
    for (const k of [0, 1, 2]) { assertNear(b.armFrame(s, 0).u[k], a.armFrame(s, 0).u[k], 1e-12, 'no twist at the shoulder joint'); assertNear(b.armFrame(s, 0).c[k], a.armFrame(s, 0).c[k], 1e-12); }
    const up = mk({ forearmTurn: 90 }).handFrame(s), down = mk({ forearmTurn: -90 }).handFrame(s);
    assert(up.x[1] > 0.8 && down.x[1] < -0.8, 'palm up / palm down with the forearm forwards');
  }
  const r = SF.makeBody({ ...F }); for (const s of [1, -1]) { const h = r.handFrame(s), u = r.armFrame(s, r.armLen).u; for (const k of [0, 1, 2]) assertNear(h.x[k], -u[k], 1e-12, 'at rest the palm faces the body'); }
  const w = SF.makeBody({ ...F, wrist: 60 }), h0 = r.handFrame(1), h1 = w.handFrame(1), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  assertNear(Math.acos(dot(h0.y, h1.y)), Math.PI / 3, 1e-6, 'the wrist bends by its angle'); assert(dot(h1.y, h0.x) > 0.8, 'towards the palm');
});
```

and extend the body in 'pose: moving the arms and feet never changes a cut piece' and in 'pose: a garment on a posed figure, cut
from the pieces kept at rest, …' with `armTwist: 40, forearmTurn: 60, wrist: 30, fingers: 70` (and `armTwistR: -20` in the latter).

- [ ] **Step 2: Run them to see them fail**

Run: `node test.mjs --garments=trenchcoat,straightlegjeans,crossdress`
Expected: FAIL in the new test (`handFrame` is not a function / frame has no `u`).

- [ ] **Step 3: Implement in `shared-01-body.js`**

In `arm(sgn)`: keep `u`, `w` (call them the shoulder axes); `τ = armTwist`, the elbow's plane is turned by it:
`wT = w cos τ − u sin τ`, `uT = u cos τ + w sin τ` (positive brings `w`, and so the bent forearm, towards the body on both sides,
since `u` points away from the body on both), and `d2 = d cos be + wT sin be`. In `frame(sgn, t)`: the twist at `t` is
`τ · smooth(2, tE − 4, t)` (none at the joint, all of it before the elbow's bend starts); the forearm turn `φ = forearmTurn` is
applied about the bent direction `d(t)` as `φ · smooth(tE + 2, armLen − armCuff, t)` (finished where the drawn hand's cuff
begins, so arm and hand meet without a step), its sign chosen so the Step 1 test passes. `hand(sgn, bent)`: the forearm frame at
`armLen` (`y = d`, `x = −u`), then the wrist: `ω = wrist` turns `y` towards `x`, then `σ = wristSide` turns it towards `z`.
At a zero angle, skip the rotation altogether so the default pose is bit-identical.

- [ ] **Step 4: Run the tests to see them pass**

Run: `node test.mjs --garments=trenchcoat,straightlegjeans,crossdress`
Expected: all pass.

- [ ] **Step 5: Check the resting drafts are unchanged**

Run: `node assemble.mjs $SP/page-t1.html && $SP/prof/mk.sh $SP/page-t1.html $SP/t1.cjs && node $SP/t1.cjs --dump $SP/t1.json && node $SP/prof/cmp.js $SP/old.json $SP/t1.json`
(`SP=/private/tmp/claude-501/s/021308420781/scratchpad`). Expected: 262 garments, largest difference 0.

- [ ] **Step 6: Commit and push** (`parts/shared-01-body.js parts/shared-12-tests.js`).

### Task 2: Pose sliders and presets

**Files:**
- Modify: `parts/shared-01-body.js` (`SF.POSES`), `parts/ui-07-controls.js` (slider headings), `parts/ui-07b-grab.js` (arm solver)

**Interfaces:**
- Consumes: the keys and `frame` from Task 1.
- Produces: presets `'Arms folded'` and `'Hands on knees'` in `SF.POSES`; `grabArm(g, X)` honours `g.keys` (a list of base keys)
  when given, else: upper arm → armOut, armFwd; forearm or hand → armOut, armFwd, armTwist, elbow.

- [ ] **Step 1: Write the failing test** in `shared-12-tests.js`:

```js
SewTests.add('pose: arms folded keeps the forearms apart, hands on knees rests the hands on the thighs', () => {
  const F = SF.FORMS.w, seg = (b, s) => [b.armFrame(s, b.armLen / 2 + 4).c, b.armFrame(s, b.armLen).c];
  const f = SF.makeBody({ ...F, ...SF.POSES['Arms folded'] }), A = seg(f, 1), B = seg(f, -1);
  let near = Infinity; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const p = A[0].map((v, k) => v + (A[1][k] - v) * i / 20), q = B[0].map((v, k) => v + (B[1][k] - v) * j / 20); near = Math.min(near, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); }
  assert(near > f.armR(f.armLen * 0.7) * 2, 'the forearms do not pass through each other');
  for (const s of [1, -1]) assert(s * seg(f, s)[1][0] < 0, 'each hand reaches across the middle, to the other arm');
  const h = SF.makeBody({ ...F, ...SF.POSES['Hands on knees'] });
  for (const s of [1, -1]) { const c = h.handFrame(s).c, L = h.legSect(c[1]); assert(c[1] > h.y.knee && c[1] < h.y.crotch, 'the hand is beside the thigh'); assert(c[2] > L.cz, 'in front of it'); }
});
```

- [ ] **Step 2: Run it to see it fail** (`node test.mjs --garments=crossdress`): FAIL, no such presets.
- [ ] **Step 3: Add the presets** to `SF.POSES` (values tuned by eye in the browser: arms folded is asymmetric, one forearm a
  little higher and in front, so it uses `…R` keys; hands on knees: arms forwards a little, elbows bent, palms down, fingers
  relaxed). In `ui-07-controls.js`, the pose sliders get three small headings, "Arms", "Hands", "Legs", before armOut, wrist and
  stance. In `grabArm`, add `armTwist` for a forearm or hand drag, with the change-as-little weight 0.05 for it, and start the
  descent also from twists of −30 and +60 (with each elbow start), so a hand drawn across the chest twists the arm in.
- [ ] **Step 4: Run the tests to see them pass**; in the browser, drag a forearm across the chest (it must fold in) and out to the
  side with the elbow bent; try both presets with and without "Left and right separately"; check the panel for overlapping
  labels.
- [ ] **Step 5: Commit and push.**

### Task 3: The hand: fingers, ring and wrist

**Files:**
- Create: `parts/shared-01c-hand.js` (add it to `index.html` after `shared-01b-shoulder.js`)
- Modify: `parts/ui-03-figure.js` (`HAND_FINGERS`, `fingerDir`, `fingerJoints` move out; `handPlace`, `handBones`,
  `smoothHandBase`, `smoothHand`), `parts/ui-05-materials-skeleton.js` (the three calls of `handPlace`)
- Test: `parts/shared-12-tests.js`

**Interfaces:**
- Produces: `SF.HAND_FINGERS` (moved verbatim), `SF.handFingers(curl, ring)` → the five finger specs in the same format, with
  bends (and for the ring, the index finger's and thumb's splay, lean and bends) for that curl (0 to 100 %) and ring (0 to 100 %);
  at `(20, 0)` it returns `SF.HAND_FINGERS` itself. `SF.fingerDir(lean, lens, bends)`, `SF.fingerJoints(spec)` → the joints of
  one finger (base and the far end of each bone) in the hand's frame.
- Produces: `handPlace(b, sgn)` places by `b.handFrame(sgn, false)` and also returns `bend(o)`, which bends an object's
  geometry (or turns a group) at the wrist by the side's `wrist` and `wristSide`.
- Produces: `smoothHand(secOf, ky, curl, ring)`; the base mesh is cached per curl rounded to 5 % and ring to 10 %, at most 8
  entries (least recently used dropped).

- [ ] **Step 1: Write the failing test:**

```js
SewTests.add('hand: fingers curl from flat to a fist, and the ring brings thumb and index together', () => {
  const tip = (specs, n) => { const J = SF.fingerJoints(specs[n]); return J[J.length - 1]; }, d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  assert(SF.handFingers(20, 0) === SF.HAND_FINGERS, 'the resting hand is the table itself');
  const flat = SF.handFingers(0, 0), fist = SF.handFingers(100, 0);
  for (let n = 0; n < 4; n++) { const sp = flat[n], L = sp[3].reduce((a, b) => a + b, 0); assert(tip(flat, n)[1] > sp[0][1] + 0.95 * L, 'a flat finger reaches straight out'); assert(tip(fist, n)[1] < sp[0][1], 'a curled one comes back past its knuckle'); }
  const ring = SF.handFingers(20, 100); assert(d(tip(ring, 0), tip(ring, 4)) < 1, 'thumb tip on index tip');
});
```

- [ ] **Step 2: Run it to see it fail** (`SF.handFingers` is not a function).
- [ ] **Step 3: Implement.** Move the table and the two functions into `shared-01c-hand.js` (as `SF.*`), make `ui-03-figure.js` use
  them. `handFingers`: below the default curl the bends shrink to 0 in proportion; above it they go linearly to a fist
  (fingers about [80, 100, 60]°, thumb about [20, 40, 35]°, tuned by eye); the ring blends the index and thumb towards values
  (found once by a small search in a scratch script, then written in as constants) that put their tips together.
  Wrist bend on the drawn hand: vertices with `y > −1.5` (hand frame, the wrist at the origin) turn about the origin, weighted
  by `smooth(−1.5, 1, y)`, normals likewise; the bones of the x-ray and robot hands go in a group turned by the full angle. The
  turn is the one `handFrame` gives, expressed in the hand's local axes (`bend` takes it from `handFrame(sgn)` against
  `handFrame(sgn, false)`). `ui-05` passes the side's `fingers` and `fingerRing` (via `b.pose`) to `smoothHand` and the bones.
- [ ] **Step 4: Run the tests**; in the browser, move the fingers, ring, wrist and wrist-sideways sliders on both hands; with the
  x-ray and robot looks too; check there is no step where the arm meets the hand at a forearm turn of ±90 and a wrist of ±60;
  drag the fingers slider end to end and back twice and confirm (in the console) that the cache holds at most 8 meshes and a
  first build of a new curl takes under 150 ms.
- [ ] **Step 5: Commit and push.**

### Task 4: Hand and wrist in the grab solver

**Files:**
- Modify: `parts/ui-07b-grab.js`

**Interfaces:**
- Consumes: `poseArms(p).hand(sgn)` (Task 1).
- Produces: `grabWhat` returns `{ kind: 'hand', sgn, P, off }` for a hit on the hand beyond the wrist (more than 2 cm past
  `armLen` along the hand's `y`), and `grabHand(g, X)` → `{ wrist(R), wristSide(R) }`, the values bringing that point nearest
  to `X` (coordinate descent like `grabArm`, weight 0.02). The arm pick by screen distance follows the bent hand
  (`hand(sgn).c + y · s`) beyond the wrist instead of the straight line.

- [ ] **Step 1:** In the browser, bend the wrist with the slider, then drag the fingers: today the whole arm moves.
- [ ] **Step 2:** Implement; drag the fingers up and down (the wrist bends, the arm stays), and the forearm (the arm moves).
- [ ] **Step 3: Commit and push.**

### Task 5: The handle wireframe

**Files:**
- Create: `parts/ui-07c-handles.js` (add it to `index.html` after `ui-07b-grab.js`)
- Modify: `parts/ui-06-pieces.js` (rebuild the handles after `buildFigure`), `parts/ui-07-controls.js` (a "Handles" button in
  the pose button row, saved as `S.handles`, on by default; hint text), `parts/ui-07b-grab.js` (handles picked first),
  `parts/ui-08-loop.js`, `parts/ui-09b-document.js`, `parts/ui-09e-swatch.js` (hidden while an image is taken)

**Interfaces:**
- Consumes: `poseArms(p).frame`, `.hand`, `body.poseLeg`, `body.legSect`, `body.pivX`, `body.yPiv`, the head pivot
  `[0, y.chin − 1.5, 0.3]` and its turn/nod.
- Produces: `buildHandles()` (fills `handlesG`, a group in `turnG`); `handleAt(e)` → `null` or a grab
  `{ kind: 'arm', sgn, t, off: [0, 0, 0], P, keys }` / `{ kind: 'hand', … }` / `{ kind: 'leg', sgn, P }` / `{ kind: 'head', P }`
  for the handle within 10 px of the pointer (nearest to the camera first).
  Joints and what dragging them moves: shoulder (drawn, not dragged); elbow → armOut, armFwd; wrist → armOut, armFwd, armTwist,
  elbow; knuckles (hand frame, 9.5 cm × hand scale along `y`) → wrist, wristSide; hip (drawn); knee and ankle → foot out; neck
  (drawn); head (top of the head) → turn, nod. Bones as lines: shoulders across, each arm to its knuckles, hips across, each leg
  to its ankle, the spine from the middle of the hips to the neck, the neck to the head.

- [ ] **Step 1:** Implement: lines and spheres with `depthTest: false`, `renderOrder` above everything, one quiet colour, 0.9 cm
  spheres scaled with the camera distance so they look the same size; shown only when `S.stage === 2`, not home, not Stand, not
  while a pose animates, and `S.handles`. Hover over a handle: it and its chain brighten, cursor `grab`. `grabWhat` asks
  `handleAt` first.
- [ ] **Step 2:** In the browser, Chromium and Firefox: drag each handle on both sides, with "Left and right separately" on and
  off; over a dark and a light garment (the lines stay readable); turn the view round; Save image from the Pose page and confirm
  the picture has no handles; go to another stage and back.
- [ ] **Step 3: Commit and push.**

### Task 6: Docs, full test run, wrap-up

**Files:**
- Modify: `~/git/sew-fantasy-docs/docs/guide/pose.md`

- [ ] **Step 1:** Run the full `node test.mjs` in the background; expected: all pass.
- [ ] **Step 2:** In `pose.md`: the new sliders (arm twist, forearm turn, wrist, fingers, ring), the presets, the handles and what
  each drags. Docs pictures are at rest and unchanged: no re-render.
- [ ] **Step 3:** Commit and push the docs, then `gh workflow run pages.yml --repo neoneye/sew-fantasy`.
- [ ] **Step 4:** Screenshots for the owner: arms folded, hands on knees, the zen hand (elbows bent, forearm turned palm up,
  ring), and the handles.
