# Knees, ankles and the thigh forwards (step 2 of more joints) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Standing, the figure's legs get a thigh forwards/backwards swing, a knee bend and an ankle bend; trousers, boots and
shoes follow, skirts stay outside the bent legs, the figure stands on its lowest point (a crouch comes down onto its feet), a
"Knee bent" preset, and handles for the knee, ankle and toe.

**Architecture:** `poseLeg(sgn, P)` in `shared-01-body.js` becomes a chain built by a new `makeLegs(pose)` (like `makeArms`):
ankle, knee and thigh turns about pivots on the *resting* leg, each spread over a few centimetres by the point's resting height,
then the existing sideways swing (stance). Everything already worn through `poseLeg` follows by itself (approach A). The foot
gets a rigid frame from the same chain; shoes and bare feet are built at rest and mapped into the pose. The figure's drop is
worked out from the posed feet.

**Tech Stack:** Plain JS part files joined by Jekyll (`node assemble.mjs out.html`), Three.js, tests run by `node test.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-05-more-joints-and-sitting-design.md` (step 2 of "Decided"; sections "Legs",
"Handles", "Tests").

## Global Constraints

- Edit the part files under `parts/`; no part may contain `{{` or `{%`; a new part file must be added to `index.html`.
- The page works as a static site, with no server.
- A pose never changes a cut piece. At the default of every new key, every garment is drafted and worn exactly as before (bit
  for bit), at rest and in every old pose (stance, arms).
- Old links and saved settings load unchanged: every new key defaults to the resting pose (0).
- With only the old keys posed, shoes, feet and the figure's height above the plate are drawn exactly as now (the old code path).
- A posed build stays at about 0.1 to 0.3 s (the rest-piece reuse of 2026-12-05).
- Exported images render from a clean canvas: no handles in them.
- Verify in the browser before each commit (overlaps, margins; Chromium, and Firefox where possible).
- Commit and push to main as soon as a task is done (the owner's rule); end commit messages with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Commit messages in plain language, as the log's.
- Quick tests: `node test.mjs --garments=straightlegjeans,crossdress,trenchcoat,hoodie`. The full run (about 13 minutes) runs in
  the background before the last commit.
- Drafting comparison: `/private/tmp/claude-501/s/021308420781/scratchpad/prof/mk.sh <page.html> <out.cjs>`, then
  `node out.cjs --dump f.json` (at rest) or `--dumpPosed f.json` (old pose: stance and arms), `node prof/cmp.js a.json b.json`.
  Make the baselines from HEAD before Task 1 (`base2.json`, `base2P.json`).

## Review Focus

- A bent knee at the back: the calf and the back of the thigh meet; the leg (and trousers on it) must not fold through itself
  into a spike or a hole at 90° to 140°. (Task 1 test: the back of the knee keeps a gap; Task 2 trousers test.)
- Stance with a bent knee: the foot stays flat under the stance (as now) but turns with the knee and ankle; boots must not
  part from the leg at the top of the foot. (Task 4 browser check, both shoes and boots.)
- A garment hem below the ankle (floor-length trousers, long skirts) with the ankle bent: hem points below the ankle turn with
  the foot and must not jump. (Task 2 test on the longest trousers.)
- Animated presets, Randomize and old links with the new keys missing: no NaN on either side (the bug found in step 1's
  review). (Task 3 test: a body from a pose without the new keys equals one with them at 0.)
- Grabbing a leg that is already bent: the point taken hold of is where it is drawn, not on the straight leg. (Task 5 check.)

---

### Task 1: The leg chain in the body

**Files:**
- Modify: `parts/shared-01-body.js` (stance block about lines 309-325; `SF.POSE`, `SF.POSE_SIDE`; the body's return)
- Test: `parts/shared-12-tests.js`

**Interfaces:**
- Produces (on the body):
  - `SF.POSE` keys after `stance`, in this order: `thigh` ('Thigh forwards', −30..90, step 1, def 0, °),
    `knee` ('Knee bend', 0..140, step 1, def 0, °), `ankle` ('Ankle, toes pointed', −30..50, step 1, def 0, °). Left/right labels
    in `POSE_SIDE` as for the other keys. They fall into the "Legs" group by themselves.
  - `makeLegs(pose)` → `{ poseLeg(sgn, P), poseLow(sgn, P), legRot(sgn, yRest), footFrame(sgn), legSwing(sgn), legPosed(sgn) }`;
    the body keeps `poseLeg`, `legSwing` and adds `poseLow`, `legRot`, `footFrame`, `legPosed`, and `poseLegs: makeLegs` (for the
    grab solver, as `poseArms`).
  - `footFrame(sgn)` → `null` when that side's thigh, knee and ankle are all 0; else `{ A0, A, R }`: the resting ankle centre
    `[sgn·S.cx, y.ankle, S.cz]` (S = `legSect(y.ankle)`), the posed one (`poseLeg(sgn, A0)`), and the 3×3 rotation (row-major
    array of 9) of thigh·knee·ankle, *without* the stance swing (the foot stays flat under a stance, as now).
  - `poseLow(sgn, P)`: as `poseLeg`, except that below the ankle (resting height under `y.ankle − 3`, blended over
    `y.ankle − 3 .. y.ankle`) the stance swing acts as the ankle's translation instead of a turn. For shoes and feet only.
  - `legRot(sgn, yRest)`: the rotation `poseLeg` applies at that resting height (the crotch fade ignored), for turning normals.
  - `hipDrop`: how far the figure comes down = −min over both sides of the posed y of the bare foot's sole samples (heel
    `A0 + [0, −y.ankle, −0.25 L]` and toe `A0 + [0, −y.ankle, 0.72 L]`, L the foot length as in `footParts`), mapped by
    `poseLow`, and never below 0.
- The chain, for a point P at resting height h (signs: positive thigh brings the knee forwards, +z, and up; positive knee takes
  the ankle backwards, −z, and up; positive ankle points the toes down):
  1. ankle: turn about the x axis through the resting ankle centre by `ankle · (1 − smooth(y.ankle − 1.5, y.ankle + 1.5, h))`;
  2. knee: about the x axis through the resting knee centre (`legSect(y.knee)`) by `knee · (1 − smooth(y.knee − 4, y.knee + 4, h))`;
  3. thigh: about the x axis through `[sgn·pivX, yPiv, legSect(y.crotch).cz]` by `thigh` times the stance's own fade
     (`(1 − smooth(y.crotch, y.crotch + CAPH, h)) · near`);
  4. the existing stance swing, unchanged.
  When a side's thigh, knee and ankle are 0, steps 1 to 3 are skipped (not computed as turns by 0), so old poses stay bit-exact.

- [ ] **Step 1: Write the failing tests** in `shared-12-tests.js`:

```js
SewTests.add('pose: the thigh swings the knee forwards, the knee takes the shin back, the ankle points the toes', () => {
  const F = SF.FORMS.w, a = SF.makeBody(F), y = a.y, c = yy => { const S = a.legSect(yy); return [S.cx, yy, S.cz]; };
  const t = SF.makeBody({ ...F, thigh: 90 }), k = SF.makeBody({ ...F, knee: 90 }), n = SF.makeBody({ ...F, ankle: 40 });
  const K1 = t.poseLeg(1, c(y.knee)); assert(K1[2] > c(y.knee)[2] + 0.8 * (a.yPiv - y.knee) && K1[1] > a.yPiv - 8, 'thigh 90: the knee comes forwards to hip height');
  const A1 = k.poseLeg(1, c(y.ankle)); assert(A1[2] < c(y.ankle)[2] - 0.8 * (y.knee - y.ankle) && Math.abs(A1[1] - y.knee) < 6, 'knee 90: the shin points backwards');
  const toe = [c(y.ankle)[0], 1, c(y.ankle)[2] + 15], T1 = n.poseLeg(1, toe); assert(T1[1] < toe[1] - 4 || T1[2] < toe[2] - 2, 'ankle 40: the toes go down');
  for (const b of [t, k, n]) for (const yy of [y.crotch + a.CAPH + 1, y.waist, y.bust]) { const P = [3, yy, 5]; assertNear(b.poseLeg(1, P)[1], yy, 1e-9, 'nothing above the hip moves'); }
  const M = SF.makeBody({ ...F, thigh: 30, knee: 60, ankle: 20 }); for (const yy of [y.knee - 10, y.knee, y.ankle - 2]) { const S = a.legSect(yy), L = M.poseLeg(1, [S.cx + 1, yy, S.cz]), R = M.poseLeg(-1, [-S.cx - 1, yy, S.cz]); assertNear(L[0], -R[0], 1e-9, 'mirrored x'); assertNear(L[1], R[1], 1e-9, 'mirrored y'); assertNear(L[2], R[2], 1e-9, 'mirrored z'); }
  const B = SF.makeBody({ ...F, knee: 140 }), back = yy => { const S = a.legSect(yy); return B.poseLeg(1, [S.cx, yy, S.cz - S.rz]); };
  const gap = Math.hypot(...back(y.knee + 8).map((v, i) => v - back(y.knee - 8)[i])); assert(gap > 2, `knee 140: the back of the knee keeps a gap (${gap.toFixed(1)} cm)`);
  assert(SF.makeBody({ ...F, stance: 40 }).footFrame(1) === null && k.footFrame(1).R.length === 9, 'a foot frame only for the new joints');
}, true);
```

  and extend `'pose: moving the arms and feet never changes a cut piece'` and `'pose: a garment on a posed figure, cut from the
  pieces kept at rest…'` with `thigh: 20, knee: 50, ankle: 15` (and `kneeR: 20` in the second).

- [ ] **Step 2: Run** `node test.mjs --garments=straightlegjeans`. Expected: the new test fails (`footFrame is not a function` or
  the knee does not move).
- [ ] **Step 3: Implement** the keys and `makeLegs` as in Interfaces. Keep the stance code as it is, moved inside `makeLegs`.
- [ ] **Step 4: Run** the quick tests. Expected: all pass. Then the drafting comparison: `--dump` and `--dumpPosed` against
  `base2.json` / `base2P.json`. Expected: 0 differences.
- [ ] **Step 5: Commit and push** ("Pose: the legs bend at the hip, the knee and the ankle…"); the sliders show at once.

### Task 2: Garments follow the bent legs

**Files:**
- Modify: `parts/shared-02-shell-pieces.js` (`legPush`, line 91), any other `legSwing` test for "legs posed" (grep it)
- Test: `parts/shared-12-tests.js`

**Interfaces:**
- Consumes: `body.legPosed(sgn)` (Task 1).
- Produces: `legPush` is active when either leg is posed in any way (`legPosed`), not only swung out.

- [ ] **Step 1: Write the failing tests:**
  - `'pose: with a knee bent, trouser legs stay outside the leg'`: body `{ ...SF.FORMS.w, thigh: 30, knee: 90, ankle: 10 }`; for
    every piece of a garment with an `inseam` segment, every point whose distance to the posed leg axis polyline (`poseLeg` of
    `legSect` centres from `y.ankle − 3` to `y.crotch`, every 1 cm) is d: `d ≥ min(rx, rz) − 0.3` of the leg at the nearest
    axis point's resting height, for 99 % of points; also no hem point jumps (neighbouring hem points under 3 cm apart).
  - `'pose: with a knee bent and the thigh forwards, a skirt, dress or coat goes round the legs'`: the existing feet-apart test
    body-parametrised (factor its body into a helper) and run with `{ ...SF.FORMS.w, thigh: 25, knee: 45, ankle: 20 }`
    (one side, R keys at 0) as well as `stance: 60`.
- [ ] **Step 2: Run** `node test.mjs --garments=straightlegjeans,crossdress,trenchcoat`. Expected: the skirt test fails for the
  dress and coat (legPush is off with the feet together).
- [ ] **Step 3: Implement**: `legPush` returns null only when `!legPosed(1) && !legPosed(-1)`. A raised thigh is cut at a slant
  by the existing level cutting, so nothing else should be needed; if the hull test still fails at the knee, widen `legPush`'s
  margin there (a ruling, with the value).
- [ ] **Step 4: Run** the quick tests; expected: pass. Time a posed build of `trenchcoat` with knee 45 in node (rest reuse on):
  expected ≤ 0.3 s, as in the stance case.
- [ ] **Step 5: Check in the browser**: jeans, a pencil skirt and a trench coat with one knee bent (slider), and both legs.
  Then the seat (spec: "the seat filling out behind as the thigh comes up, to be tuned by eye"): jeans and leggings with the
  thigh at 45 and 90, from the side and behind, on the women's, men's and a child's figure. If the seat sinks in or the crotch
  tears, tune the thigh's fade (the width of `near` and its `smooth` band) and record the values as a ruling; the Task 1 tests
  and the drafting comparison must still pass. Commit and push.

### Task 3: The "Knee bent" preset and the figure's drop

**Files:**
- Modify: `parts/shared-01-body.js` (`SF.POSES`)
- Test: `parts/shared-12-tests.js`

**Interfaces:**
- Consumes: `hipDrop`, `poseLow`, `footFrame` (Task 1).
- Produces: `SF.POSES['Knee bent']`: the figure's left leg relaxed and bent, its foot on the floor in front, heel up; the right
  leg straight and bearing the weight. It has its own R keys (so it poses the sides separately, like Arms folded).

- [ ] **Step 1: Write the failing tests:**
  - `'pose: knee bent rests that foot on its toes in front, and the figure stands on the other'`: with the preset, the left toe
    sample's posed y (after `hipDrop`) is within 1.5 cm of the floor, the left heel sample at least 3 cm above it, the left toe
    in front of the right one (z), and `hipDrop` equal to what the straight right leg gives (≈ 0).
  - `'pose: a crouch comes down onto its feet'`: `{ thigh: 60, knee: 90, ankle: -30 }` on both sides (the foot's tilt is
    thigh − knee − ankle = 0, so it is flat): `hipDrop > 15`, and both heel samples within 1 cm of the lowest sample.
  - `'pose: a pose without the new keys is the same as one with them at rest'`: `SF.makeBody(F)` and
    `SF.makeBody({ ...F, thigh: 0, knee: 0, ankle: 0, thighR: undefined })` give identical `poseLeg` for 50 points, and no NaN
    for `{ ...F, kneeR: 40 }` (left keys missing).
- [ ] **Step 2: Run**; expected: fail (no preset).
- [ ] **Step 3: Implement**: find the preset by a small search script in the scratchpad (as `fold.cjs` did): thigh 10..35,
  knee 25..60, ankle 10..40 on the left, stance 0..8, the toe on the floor and the knee clear of the other leg. Record the values
  as a ruling.
- [ ] **Step 4: Run** the quick tests; expected: pass. Commit and push.

### Task 4: Shoes, feet and the floor follow

**Files:**
- Modify: `parts/ui-04-shoes.js` (`footParts`, line 164 on), `parts/ui-05-materials-skeleton.js` (lines 267-305: `lift`,
  `footAt`; the leg bones at 176 and 225 if they place the foot by `up`)

**Interfaces:**
- Consumes: `footFrame(sgn)`, `poseLow(sgn, P)`, `legRot(sgn, yRest)` (Task 1).
- Produces: `footParts(b, sgn, …)` unchanged in signature and return shape (`parts, worn, tuck, lift, footX, balls, at`).

- [ ] **Step 1: Write the check first** (UI code is not loaded by the node tests): a scripted browser check in the scratchpad
  that, for the bare foot, heels and knee boots, with `knee: 60, ankle: 20` on the left, reads every foot/shoe vertex and
  asserts (a) the lowest vertex of the figure is within 0.3 cm of the plate's top, (b) no boot vertex lies inside the posed leg
  (distance to the axis < 0.8 · radius) between the ankle and the boot top. Run it; expected: fails (the foot does not turn).
- [ ] **Step 2: Implement**: when `b.footFrame(sgn)` is null, `footParts` runs exactly as now. Otherwise it builds with a resting
  view of the body (`{ ...b, poseLeg: (s, P) => P, leg: (s, u, yy) => b.lower(s, u, yy) }`, ankle at rest, `up = 0`), then maps
  every returned position (all parts' vertices, `at`, `balls`, `worn` points) through `b.poseLow(sgn, P)` and every normal by
  `legRot(sgn, restHeight)`. `lift` becomes the resting lift minus (lowest posed vertex y − lowest resting vertex y), so the
  figure stands on its lowest point; the skeleton and robot feet take the mapped `at`.
- [ ] **Step 3: Run** the check; expected: pass. Also with stance 60 plus knee 60 (the foot flat under the stance, turned by the
  knee), Knee bent, the crouch, and only stance 60 (old path: compare a screenshot with HEAD's, pixel-identical).
- [ ] **Step 4: Look** in Chromium at bare feet, heels, knee boots, over-the-knee boots, rain boots and the cap-toe shoes on a bent
  knee and on Knee bent; x-ray and robot. Commit and push.

### Task 5: Grab and handles for the legs

**Files:**
- Modify: `parts/ui-07b-grab.js` (`grabWhat` leg pick, line 42; `grabLeg`, line 92), `parts/ui-07c-handles.js`

**Interfaces:**
- Consumes: `body.poseLegs(P)` (Task 1), the handle `drag` objects of step 1.
- Produces: `grabLeg(g, X)` solves the keys in `g.keys` (default by where the leg is held) by coordinate descent, as `grabArm`:
  the point held is a *resting* point Q0, posed by `body.poseLegs(trial).poseLeg(sgn, Q0)`.
  - held on the thigh (resting height above `y.knee + 4`): `stance`, `thigh`;
  - on the shin or the ankle: `stance`, `thigh`, `knee`;
  - on the foot (below `y.ankle − 3`): `ankle`.
  Handles: knee `{ kind: 'leg', keys: ['stance', 'thigh'] }`, ankle `{ kind: 'leg', keys: ['stance', 'thigh', 'knee'] }`, and a
  new toe handle (the foot's toe sample, mapped by `poseLow`) `{ kind: 'leg', keys: ['ankle'] }`; bones ankle → toe.

- [ ] **Step 1: Check first**: in the browser, drag the ankle handle forwards and up; expected before the change: only the
  stance moves (the foot swings out).
- [ ] **Step 2: Implement** as in Interfaces. The leg pick finds the resting point under the pointer on the posed leg (as
  step 1's arm pick follows the bent hand), so a bent leg is held where it is drawn.
- [ ] **Step 3: Check**: knee handle brings the knee forwards, ankle handle bends the knee and lifts the foot, toe handle points
  the toes; dragging the shin of a bent leg moves it from where it is; both sides, separately and together; handles absent from
  Save image. Commit and push.

### Task 6: Docs, full tests, wrap-up

**Files:**
- Modify: `~/git/sew-fantasy-docs/docs/guide/pose.md`

- [ ] **Step 1:** Full `node test.mjs` in the background; expected: all pass.
- [ ] **Step 2:** `pose.md`: the three leg sliders, Knee bent, the crouch (the figure comes down onto its feet), the knee, ankle and
  toe handles, and how the leg is taken hold of. Pictures at rest are unchanged: no re-render.
- [ ] **Step 3:** Commit and push the docs; `gh workflow run pages.yml --repo neoneye/sew-fantasy`.
- [ ] **Step 4:** Screenshots for the owner: Knee bent in jeans, Knee bent in a dress, a crouch in boots, the leg handles.
