// -------- taking hold of the figure on the Pose page
// An arm, a leg or the head can be taken hold of with the pointer and moved. Nothing new is posed by it: the drag only
// sets the pose sliders (arm out, arm forwards, arm twist, elbow, foot out, head turn and nod), to the values that bring the point
// taken hold of nearest to the pointer, so every pose made by hand can also be made, saved and shared with the sliders.
// An arm taken by the upper arm swings from the shoulder; taken by the forearm or the wrist, it bends at the elbow and
// twists too, so the forearm can come in across the body or go out to the side. Taken by the hand, it bends the wrist.
// With "Left and right separately" off, the other side follows, as it does with the sliders. Anywhere else (the torso,
// the floor) a drag turns the view as before.
const grab = { on: null, hoverAt: 0 };
const grabShown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
// the pointer's ray, in the figure's own frame (the figure is raised on its heels and may be turned)
function grabRay(e) {
  const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
  return ray;
}
const grabLocal = v => turnG.worldToLocal(v.clone()).toArray();
// what is under the pointer: an arm (which side, how far down it), a leg, the head, or nothing to take hold of
function grabWhat(e) {
  if (S.stage !== 2 || S.home || S.mode === 'stand' || !body || !body.poseArms || poseAnim) return null;
  { const h = handleAt(e); if (h) return h; }   // a handle first: it is drawn on top of everything
  const ray = grabRay(e), hit = ray.intersectObject(turnG, true).find(h => h.object.isMesh && grabShown(h.object));
  const A = body.poseArms(poseNow()), reach = body.armLen + 0.8 * body.handLen, L = body.armLen;
  // the arm's middle line, on past the wrist along the hand as it is bent
  const at = (sgn, t) => { if (t <= L) return A.frame(sgn, t).c; const h = A.hand(sgn); return h.c.map((v, i) => v + h.y[i] * (t - L)); };
  // A hand or a wrist is a small thing to hit, and between the fingers there is nothing: near enough an arm on the screen
  // (within a few pixels of it) takes hold of it, by its middle line, unless the pointer is on something nearer the camera.
  { const r = canvas.getBoundingClientRect(), V = new THREE.Vector3(); let near = null;
    for (const sgn of [1, -1]) for (let t = 7; t <= reach; t += 1) { const c = at(sgn, t); V.set(...c); turnG.localToWorld(V); const depth = V.distanceTo(camera.position); V.project(camera);
      const d = Math.hypot(r.left + (V.x + 1) / 2 * r.width - e.clientX, r.top + (1 - V.y) / 2 * r.height - e.clientY); if (d < 9 && (!near || d < near.d)) near = { d, sgn, t, c, depth }; }
    if (near && (!hit || hit.distance > near.depth - 12)) return grabOn(A, near.sgn, near.t, near.c); }
  if (!hit) return null;
  const P = grabLocal(hit.point), y = body.y;
  let best = null;
  for (const sgn of [1, -1]) for (let t = 7; t <= reach; t += 0.5) {
    const c = at(sgn, t), d = Math.hypot(P[0] - c[0], P[1] - c[1], P[2] - c[2]), r = body.armR(Math.min(t, body.armLen)) * (t > body.armLen ? 1.6 : 1.15) + 2.5;   // a sleeve or the hand's width round the arm's middle line
    if (d < r && (!best || d / r < best.q)) best = { sgn, t, q: d / r };
  }
  if (best) return grabOn(A, best.sgn, best.t, P);
  if (P[1] > y.chin - 3 && Math.abs(P[0]) < 16) return { kind: 'head', P };
  if (P[1] < y.crotch - 4 && P[1] > 0.4 - turnG.position.y) {   // a leg or a shoe, but not the plate the figure stands on
    const sgn = P[0] >= 0 ? 1 : -1, yy = clamp(P[1], y.ankle, y.crotch - 4), S2 = body.legSect(yy), C = body.poseLeg(sgn, [sgn * S2.cx, yy, S2.cz]);
    if (Math.hypot(P[0] - C[0], P[2] - C[2]) < Math.max(S2.rx, S2.rz) + (P[1] < y.ankle + 2 ? 24 : 9)) return { kind: 'leg', sgn, P };
  }
  return null;
}
// What taking hold of an arm at t (from the shoulder) and the point P on it moves: the arm, or, from the middle of the
// palm on, the hand, which bends at the wrist. A point on the hand is kept in the hand's own frame (palm, fingers, thumb), so it turns with it.
function grabOn(A, sgn, t, P) {
  if (t <= body.armLen + 0.4 * body.handLen) { const c = A.frame(sgn, t).c;   /* the heel of the hand still pulls the whole arm, as a hand is usually taken hold of */ return { kind: 'arm', sgn, t, off: [0, 1, 2].map(i => P[i] - c[i]), P }; }
  const h = A.hand(sgn), d = [0, 1, 2].map(i => P[i] - h.c[i]), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  return { kind: 'hand', sgn, P, loc: [dot(d, h.x), dot(d, h.y), dot(d, h.z)] };
}
// the wrist bends that bring the point of the hand taken hold of nearest to X, changing them as little as will do
function grabHand(g, X) {
  const pose = poseNow(), lim = Object.fromEntries(SF.POSE.map(d => [d.key, d])), keys = ['wrist', 'wristSide'].map(k => [k, grabKey(k, g.sgn)]);
  const err = p => { const h = body.poseArms(p).hand(g.sgn), Q = [0, 1, 2].map(i => h.c[i] + h.x[i] * g.loc[0] + h.y[i] * g.loc[1] + h.z[i] * g.loc[2]); let e = grabSeen(Q.map((v, i) => v - X[i]), g.n); for (const [, K] of keys) e += 0.02 * (p[K] - pose[K]) ** 2; return e; };
  let cur = { ...pose }, e0 = err(cur);
  for (let step = 8; step >= 0.25; step /= 2) for (let it = 0; it < 12; it++) { let moved = false;
    for (const [k, K] of keys) for (const s of [1, -1]) { const q = { ...cur }; q[K] = clamp(cur[K] + s * step, lim[k].min, lim[k].max); if (q[K] === cur[K]) continue; const e = err(q); if (e < e0) { cur = q; e0 = e; moved = true; } }
    if (!moved) break; }
  return Object.fromEntries(keys.map(([, K]) => [K, Math.round(cur[K])]));
}
// where the pointer is now, on the plane through the point taken hold of that faces the camera
function grabTarget(e, P) {
  const ray = grabRay(e).ray, o = new THREE.Vector3(...P), w = turnG.localToWorld(o.clone()), n = camera.getWorldDirection(new THREE.Vector3());
  const den = ray.direction.dot(n); if (Math.abs(den) < 1e-6) return null;
  const t = w.clone().sub(ray.origin).dot(n) / den; if (t <= 0) return null;
  return grabLocal(ray.origin.clone().addScaledVector(ray.direction, t));
}
// how far apart two points look: along the line of sight a distance counts for little, as the pointer cannot show it
const grabSeen = (d, n) => { const a = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; return d[0] * d[0] + d[1] * d[1] + d[2] * d[2] - 0.9 * a * a; };
const grabKey = (k, sgn) => sgn < 0 && poseAsym() ? k + 'R' : k;   // with the sides together, the left side's key moves both
// the arm settings that bring the point taken hold of nearest to X, starting from the pose as it is and changing it as
// little as will do: a few rounds of nudging one setting at a time, in smaller and smaller steps
function grabArm(g, X) {
  const pose = poseNow(), lim = Object.fromEntries(SF.POSE.map(d => [d.key, d])), keys = (g.keys || ['armOut', 'armFwd', ...(g.t > body.armLen / 2 + 2 ? ['armTwist', 'elbow'] : [])]).map(k => [k, grabKey(k, g.sgn)]), wt = { armTwist: 0.05 };
  const err = p => { const c = body.poseArms(p).frame(g.sgn, g.t).c; let e = grabSeen([0, 1, 2].map(i => c[i] + g.off[i] - X[i]), g.n); for (const [k, K] of keys) e += (wt[k] || 0.02) * (p[K] - pose[K]) ** 2;   /* changing as little as will do: with the arm out sideways, arms forwards hardly moves the hand and would drift */ return e; };
  const descend = start => { let cur = start, e0 = err(cur);
    for (let step = 8; step >= 0.25; step /= 2) for (let it = 0; it < 10; it++) { let moved = false;
      for (const [k, K] of keys) for (const s of [1, -1]) { const q = { ...cur }; q[K] = clamp(cur[K] + s * step, lim[k].min, lim[k].max); if (q[K] === cur[K]) continue; const e = err(q); if (e < e0) { cur = q; e0 = e; moved = true; } }
      if (!moved) break; }
    return [cur, e0]; };
  // from the pose as it is, and with the forearm taken hold of also from a few elbow bends and twists: from a straight
  // arm, a hand drawn in to the chest was got nearest by lowering the arm, never by bending the elbow, and an untwisted
  // arm bends its forearm only forwards, never in across the body
  const K = Object.fromEntries(keys), E = K.elbow, T = K.armTwist, starts = [{ ...pose }];
  if (E) for (const v of [40, 80, 110]) for (const t of T ? [pose[T], -30, 60] : [null]) starts.push({ ...pose, [E]: v, ...(T ? { [T]: t } : {}) });
  let best = null; for (const st of starts) { const r = descend(st); if (!best || r[1] < best[1]) best = r; }
  return Object.fromEntries(keys.map(([, K]) => [K, Math.round(best[0][K] * 2) / 2]));
}
// a leg swings out from the hip (see poseLeg): the foot-out setting that brings the point taken hold of nearest to X
function grabLeg(g, X) {
  const b = body, sgn = g.sgn, K = grabKey('stance', sgn), legLen = b.yPiv - b.y.ankle, ang = v => Math.asin(clamp(v / 100 * b.M.inseam / 2 / legLen, 0, 0.8));
  const a0 = b.legSwing(sgn), px = sgn * b.pivX, dx = g.P[0] - px, dy = g.P[1] - b.yPiv, c0 = Math.cos(a0), s0 = sgn * Math.sin(a0), rx = dx * c0 + dy * s0, ry = dy * c0 - dx * s0;   // the point as it was with the leg straight down
  const d = SF.POSE.find(q => q.key === 'stance'); let bv = 0, be = Infinity;
  for (let v = d.min; v <= d.max; v += 0.5) { const a = ang(v), c = Math.cos(a), s = sgn * Math.sin(a), e = grabSeen([px + rx * c - ry * s - X[0], b.yPiv + ry * c + rx * s - X[1], g.P[2] - X[2]], g.n); if (e < be) { be = e; bv = v; } }
  return { [K]: bv };
}
// The head turns and nods about the top of the neck (as the figure draws it: turned about the upright, nodded about the
// head's own crosswise line), so that the point taken hold of follows the pointer. That point is taken as if it were
// further out, at least 35 cm from the pivot, so a small move of the pointer does not throw the head round: a point on
// the face is close to the pivot, and followed exactly, a drag the width of a finger turned the head halfway round.
function grabHead(g, X) {
  const H = [0, body.y.chin - 1.5, 0.3], R = PI / 180;
  const rot = (v, turn, nod) => { const a = -nod * R, y1 = v[1] * Math.cos(a) - v[2] * Math.sin(a), z1 = v[1] * Math.sin(a) + v[2] * Math.cos(a), b = turn * R; return [v[0] * Math.cos(b) + z1 * Math.sin(b), y1, -v[0] * Math.sin(b) + z1 * Math.cos(b)]; };
  const unrot = (v, turn, nod) => { const b = -turn * R, x0 = v[0] * Math.cos(b) + v[2] * Math.sin(b), z0 = -v[0] * Math.sin(b) + v[2] * Math.cos(b), a = nod * R; return [x0, v[1] * Math.cos(a) - z0 * Math.sin(a), v[1] * Math.sin(a) + z0 * Math.cos(a)]; };
  const d = g.P.map((v, i) => v - H[i]), k = Math.max(1, 35 / (Math.hypot(...d) || 1)), V = unrot(d.map(v => v * k), g.turn0, g.nod0), want = d.map((v, i) => v * k + X[i] - g.P[i]);
  const err = (t, n) => grabSeen(rot(V, t, n).map((v, i) => v - want[i]), g.n);
  let t = S.headTurn || 0, n = S.headNod || 0, e0 = err(t, n);
  for (let step = 8; step >= 0.25; step /= 2) for (let it = 0; it < 12; it++) { let moved = false;
    for (const [dt, dn] of [[step, 0], [-step, 0], [0, step], [0, -step]]) { const t2 = clamp(t + dt, -70, 70), n2 = clamp(n + dn, -25, 25), e = err(t2, n2); if (e < e0) { t = t2; n = n2; e0 = e; moved = true; } }
    if (!moved) break; }
  return { headTurn: Math.round(t), headNod: Math.round(n) };
}
// Down: on the figure's arm, leg or head, the grab takes the pointer and the view stays still. Caught before the
// orbit controls see it (they listen on the canvas itself; this listens on its pane, on the way down).
$('vpane').addEventListener('pointerdown', e => {
  if (e.target !== canvas || e.button !== 0) return;
  const g = grabWhat(e); if (!g) return;
  e.stopPropagation(); e.preventDefault(); canvas.setPointerCapture(e.pointerId);
  const c0 = grabLocal(camera.position), c1 = grabLocal(camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3())));   // the line of sight, in the figure's frame
  grab.on = { ...g, light: false, id: e.pointerId, turn0: S.headTurn || 0, nod0: S.headNod || 0, n: [0, 1, 2].map(i => c1[i] - c0[i]) }; canvas.style.cursor = 'grabbing'; handles.hot = g.hid || null; wake(300);
}, true);
canvas.addEventListener('pointermove', e => {
  const g = grab.on;
  if (!g) {   // over something that can be taken hold of: say so with the cursor (looked up now and then, not on every move)
    if (e.buttons || performance.now() - grab.hoverAt < 70) return; grab.hoverAt = performance.now();
    const on = S.stage === 2 ? grabWhat(e) : null, hot = on && on.hid || null; canvas.style.cursor = on ? 'grab' : '';
    if (hot !== handles.hot) { handles.hot = hot; wake(300); } return;
  }
  if (e.pointerId !== g.id) return;
  const X = grabTarget(e, g.P); if (!X) return;
  setPose(g.kind === 'arm' ? grabArm(g, X) : g.kind === 'hand' ? grabHand(g, X) : g.kind === 'leg' ? grabLeg(g, X) : grabHead(g, X));
});
const grabEnd = e => { const g = grab.on; if (!g || e.pointerId !== g.id) return; grab.on = null; canvas.style.cursor = 'grab'; handles.hot = null; wake(300); if (g.light) { cloth.visible = S.stage > 1 || S.dress; needBody = true; }   /* the garment, left out while dragging, drafted for the new pose */ saveSettings(); uiMeasures(); };
canvas.addEventListener('pointerup', grabEnd); canvas.addEventListener('pointercancel', grabEnd);
