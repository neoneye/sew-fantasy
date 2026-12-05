# More joints, handles and sitting: design

2026-12-05. The figure on the Pose page gets the joints it lacks, handles to pose it by, and can sit.

## Why

The owner can now take hold of an arm, a leg or the head and drag it, but the figure only has three settings per arm (out,
forwards, elbow bend), one per leg (foot out) and two for the head. Poses people actually hold are out of reach: arms folded
across the chest, hands resting on the knees with the palms up, a bent knee, a foot on its toes, and sitting, up to the
lotus pose (cross-legged, each foot on the other thigh, hands on the knees). The owner also wants a visible wireframe with
handles at the joints, which makes it clearer in 3D what can be taken hold of and where it turns.

Success: the owner can pose the figure in the lotus pose (from a preset, then adjusted by hand), with arms crossed, or
standing with one knee bent, and a garment is worn convincingly in each: trousers bend at the knee and the seat, a skirt or
coat lies over the lap and on the floor, shoes stay on the feet.

## Goals

- New joints, each with a slider on the Pose page and on both sides (left and right separately, or mirrored, as now):
  - upper-arm twist (turn the arm about its own length; with a bent elbow this swings the forearm across the body or out);
  - forearm turn (palm down to palm up, the turn between the forearm's two bones);
  - wrist bend (palm-wards and back-wards) and wrist sideways;
  - finger curl (open hand to fist), plus a thumb-and-finger "ring" for the zen hand;
  - hip: thigh forwards/backwards, thigh turned out/in (the existing "foot out" stays as the sideways swing);
  - knee bend;
  - ankle bend (toes up/down).
- Sitting on the floor: when the hips bend, the figure comes down so it rests on its seat on the plate it stands on.
- Presets beside the existing ones: at least "Arms folded", "Hands on knees", "Knee bent", "Cross-legged", "Lotus".
- A wireframe over the figure on the Pose page: the bones as lines and a handle at each joint (shoulder, elbow, wrist,
  hand, hip, knee, ankle, head). Dragging a handle poses that joint's chain, like dragging the body now. It can be turned off.
- Garments follow every new joint:
  - sleeves and trouser legs, which are worn on the limb, follow by themselves (approach A below);
  - skirts, dresses and coats are carried by the thighs and lie on the floor instead of going through it;
  - shoes and boots turn with the foot. (There are no gloves in the app, so nothing worn on the hand has to follow the
    fingers.)
- A pose never changes a cut piece: patterns stay drafted at rest (as now), and posed builds stay fast (the reuse of rest
  pieces from 2026-12-05 keeps a posed build at about 0.1 to 0.3 s).

## Non-goals

- No chair, stool or other seat: sitting is on the floor (the plate). A seat can come later.
- No cloth simulation: drape over the lap is worked out directly, not simulated. A simulation could be added later on top.
- No legs or arms resting exactly on each other: presets are tuned so limbs don't pass through each other, but a hand-made
  pose can make them meet or overlap. No collision between body parts.
- No spine or neck bending beyond the existing head turn and nod; the torso stays upright.
- No posing on the other pages; the pose is only set on the Pose page, as now.

## Anti-goals

- Patterns that change with the pose, or a docs picture that changes at rest.
- A pose that breaks sharing: old links and saved settings keep loading as they did (the new joints default to rest).
- Sitting made by a separate, drawing-only system that the fitting checks (boots under a skirt, tucking in, the grab
  solver, the tests) don't know about.

## Constraints

- The page is a static site, built from part files under `parts/` (CLAUDE.md). Shared drafting code is in `shared-*`,
  drawing in `ui-*`. Tests in `shared-12-tests.js`; the full run is about 12 minutes.
- The body is analytic: `SF.makeBody(M)` gives functions (`torso`, `leg`, `lower`, `legSect`, `armPoint`, `armFrame`, ...),
  and a pose is a set of keys in `M` (`SF.POSE`, with `…R` keys for the right side). Everything worn is computed in shared
  code from these functions.
- The legs are posed today by `body.poseLeg(sgn, P)`, a point map (a swing out about the hip pivot, faded out near the
  crotch). Trouser legs, swimwear, `legPush` for skirts, shoes and boots (`ui-04-shoes.js`), the leg bones and the grab
  solver all go through it. Shoes assume the foot stays flat under the ankle and only move it.
- The arms are posed by `makeArms(pose)` in `shared-01-body.js`: a frame per arm (S, d, u, w, d2) and a bend at the elbow
  spread over ±4 cm. Hands (`handPlace`, `HAND_FINGERS` in `ui-03-figure.js`) hang off `armFrame(sgn, armLen)`; finger
  curls are fixed constants there.

## Approaches

Chosen by the owner on 2026-12-05: **A**.

- **A. Bend the analytic figure (chosen).** Extend the existing point maps: each point of a leg is carried through hip,
  knee and ankle turns, each spread over a few centimetres round its joint, as the elbow and the stance are now. Everything
  that already goes through `poseLeg` / `armFrame` follows. Skirts and coats get a lap-and-floor map of their own.
  Patterns stay drafted at rest, and fitting checks and tests see the pose. Risk: at a deep hip bend the seat and the crotch
  are squeezed and need hand tuning.
- B. Skeletal skinning of the drawn meshes (bones and weights in Three.js). General and quick to start, but only the drawing
  would know the pose, so the fitting checks, grab and tests would work on a standing figure; elbows and knees pinch thin.
- C. Cloth simulation when sitting. Natural drape, but seconds per pose and not repeatable; better as a later addition to A.

## Decided

- Approach A.
- Order, each shipped (committed, pushed, documented) on its own:
  1. **Arms and hands, and the handles**: upper-arm twist, wrist, fingers; the wireframe with handles for the joints that
     exist then; presets "Arms folded" and "Hands on knees" (standing: hands on the thighs).
  2. **Knees, ankles and the thigh forwards, standing**: knee bend, ankle bend and the thigh forwards/backwards (moved here
     from step 3, *builder's call*: without it a bent knee can only lift the shin back, a flamingo pose; with it the
     relaxed "Knee bent" keeps that foot on the floor in front, its heel up). Trousers, boots and shoes follow; skirts stay
     outside the bent legs. The figure always stands on its lowest point, so with both knees bent it comes down onto its
     feet (a crouch), never through the plate.
  3. **Sitting**: the thigh turned out/in, the figure coming down onto its seat, skirts and coats over the lap and on the
     floor; presets "Cross-legged" and "Lotus".
- Sitting is on the floor only.

## Design

### Arms

- `armTwist` (degrees, about −90 to +90, default 0): turns `u` and `w` about the upper arm's direction `d` before the elbow
  bend is applied, so the elbow bends in a turned plane. Positive turns the forearm in across the body. Sleeves are worn on
  `armFrame`, so they twist with the arm; the pattern is unchanged.
- `forearmTurn` (degrees, about −90 palm down to +90 palm up, default 0, *builder's call*): turns the hand's frame about
  the forearm, spread along the forearm from the elbow to the wrist, so a sleeve twists gently along it rather than at the
  cuff. Without it a forearm laid forwards onto the knee keeps its palm facing in, and the zen hand (palm up) can't be
  reached: `armTwist` would swing the forearm off the knee, and the wrist can't roll.
- `wrist` (palm-wards bend, about −60 to +70) and `wristSide` (about −20 to +30): a turn of the hand's frame about the wrist,
  spread over the last couple of centimetres of the forearm so the cuff of a tight sleeve follows. `armFrame(sgn, t)` beyond
  `armLen` (and a new hand frame) carries it; `handPlace` uses it.
- `fingers` (curl 0 to 100 %) and `fingerRing` (0/1, or a 0 to 100 % blend): scale the curls in `HAND_FINGERS` from a flat hand
  to a fist; the ring brings the thumb tip and the index tip together. The hand mesh and the x-ray hand bones are both
  drawn from `fingerJoints`, so they follow. The hand's mesh is cached today; it becomes keyed by the curl.

### Legs

- `poseLeg(sgn, P)` becomes a chain: hip (the existing sideways swing, plus `thigh` forwards/backwards and `thighTurn`
  out/in about the thigh), then `knee` (bend, 0 to about 150) about an axis across the knee, then `ankle` (about −40 to +50)
  about an axis across the ankle. Each turn is spread over a few centimetres round its joint, by the point's height on the
  resting leg (as the elbow is spread by `t`). The existing fade towards the crotch stays and is extended to the forwards
  swing, with the seat filling out behind as the thigh comes up (to be tuned by eye).
- Shoes and boots get the foot's full frame (position and rotation) from the chain instead of only the ankle's lift.
- `legPush` (skirts outside the legs) slices the posed legs at each height; it keeps working for a bent knee standing. For
  sitting it is replaced by the lap map below.

### Sitting

- The floor is known in shared code (*builder's call*): the body gives its lowest point in the pose (`body.floor`,
  replacing `hipDrop`), from the bare body: the soles of the feet standing, the seat or the shins sitting. The lap map and
  the tests keep cloth above it. The drawing raises the figure as now: by the shoe's sole and heel when the feet are the
  lowest point; sitting, the drawing also checks the shoes' lowest point and raises the figure if a sole would go into the
  plate. Shoe heights don't move into shared code.
- Skirts, dresses, coats (every piece that today gets `legPush`): each point is carried by the thigh on its side, weighted
  by how far down the thigh it hangs and how far to that side it is, then pushed out of the posed legs, then kept above the
  floor, where it spreads out instead of going through. Between the thighs the cloth spans across (as `legPush` spans
  between the legs today). This is a map from rest to worn, cheap enough for a posed build of 0.3 s at most.
- Trousers are worn on the legs and follow the chain; the crotch seam and seat follow the hip fade.

### Handles

- On the Pose page, a wireframe over the figure: lines along the bones (shoulder to elbow to wrist to hand, hip to knee to
  ankle to toe, neck to head) and a small sphere at each joint, drawn on top, in a quiet colour that stays readable over
  any garment. A switch beside "Left and right separately" shows or hides it (on by default on the Pose page).
- Hovering a handle highlights it and its chain; dragging it solves the pose for that chain, as `ui-07b-grab.js` does now
  (the elbow handle moves the upper arm and twist, the wrist handle the whole arm, the hand handle the wrist, the knee handle
  the thigh, the ankle handle thigh and knee, the toe handle the ankle). Dragging the body itself still works.

### Pose keys, settings and links

- New keys go into `SF.POSE` (with `…R` keys), so they are saved, shared in links, randomised and animated like the others;
  their defaults are the resting pose, so old links and settings load unchanged. `poseRest` treats them as pose keys, so
  pieces are still cut at rest.

### Tests

- The existing pose tests take the new keys: moving any joint never changes a cut piece; a posed build reuses the rest
  pieces and matches a fresh one.
- New: with the knees bent, trouser legs stay outside the legs; sitting, no garment point is below the plate and skirts stay
  outside the thighs; the hand's fingertips meet the thumb in the ring; with the forearm turned palm up, the palm faces up.

### Docs

- `docs/guide/pose.md` describes the new sliders, presets and the handles, after each step. Pictures at rest don't change.

## Left to the builder

- Exact ranges and defaults of each new slider, and the widths over which each turn is spread.
- How the seat fills out as the thigh comes up, tuned by eye on several figures (women's, men's, children's, stylised).
- The exact weights of the lap map, and how cloth on the floor spreads.
- The handle colour, size and hover look, checked in Chromium and Firefox.
- Preset values, tuned so limbs don't pass through each other on the default figures.
