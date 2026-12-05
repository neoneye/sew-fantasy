// -------- handles on the Pose page
// Over the figure, its bones as thin lines and a handle at each joint, drawn on top of everything so they show through
// the garment. Dragging a handle poses the part of the limb it stands for, by the same means as taking hold of the
// figure itself (ui-07b-grab.js): the elbow swings the upper arm, the wrist moves the whole arm (twist and elbow too),
// the knuckles bend the wrist, the knee swings the thigh (out and forwards), the ankle bends the knee too, the toe points
// the foot, the handle above the head turns and nods it. The
// shoulders, the hips and the neck are drawn but not dragged: they are where a limb turns. The handles are drawn only
// on the Pose page, and only by render(), so no saved or exported picture shows them.
const handlesG = new THREE.Group(); handlesG.visible = false; turnG.add(handlesG);
const handles = { list: [], hot: null, key: null };
const handlesShown = () => S.stage === 2 && !S.home && S.mode !== 'stand' && !poseAnim && S.handles !== false && !STILL && !!body && !!body.poseArms;
const HANDLE_DOT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.beginPath(); x.arc(32, 32, 25, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 7; x.strokeStyle = 'rgba(0, 0, 0, 0.6)'; x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const handleMats = {
  dot: new THREE.PointsMaterial({ map: HANDLE_DOT, vertexColors: true, sizeAttenuation: false, transparent: true, alphaTest: 0.2, depthTest: false, depthWrite: false }),
  line: new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, depthTest: false, depthWrite: false }),
};
// The joints in the figure's own frame: where each is, which limb it belongs to, and what dragging it does (null: not dragged).
function handleJoints() {
  const b = body, y = b.y, A = b.poseArms(poseNow()), kh = b.handLen / 19.15, J = [], bones = [], R = PI / 180;
  const add = (id, chain, P, drag) => { J.push({ id, chain, P, drag: drag && { ...drag, P, hid: id } }); return J.length - 1; };
  const neck = add('neck', 'head', [0, y.chin - 1.5, 0.3], null);
  const top = new THREE.Vector3(0, b.M.height - y.chin + 3, 0.5).applyEuler(new THREE.Euler(-(S.headNod || 0) * R, (S.headTurn || 0) * R, 0, 'YXZ'));
  bones.push([neck, add('head', 'head', [top.x, y.chin - 1.5 + top.y, 0.3 + top.z], { kind: 'head' })]);
  const hips = add('hips', 'body', [0, b.yPiv, b.legSect(y.crotch).cz], null); bones.push([hips, neck]);
  for (const sgn of [1, -1]) {
    const arm = 'arm' + sgn, h = A.hand(sgn), sh = add('shoulder' + sgn, arm, A.frame(sgn, 0).c, null);
    const el = add('elbow' + sgn, arm, A.frame(sgn, b.armLen / 2).c, { kind: 'arm', sgn, t: b.armLen / 2, off: [0, 0, 0], keys: ['armOut', 'armFwd'] });
    const wr = add('wrist' + sgn, arm, h.c, { kind: 'arm', sgn, t: b.armLen, off: [0, 0, 0], keys: ['armOut', 'armFwd', 'armTwist', 'elbow'] });
    const kn = add('knuckles' + sgn, arm, h.c.map((v, i) => v + h.y[i] * 9.5 * kh), { kind: 'hand', sgn, loc: [0, 9.5 * kh, 0] });
    bones.push([neck, sh], [sh, el], [el, wr], [wr, kn]);
    const leg = 'leg' + sgn, rest = yy => { const S2 = b.legSect(yy); return [sgn * S2.cx, yy, S2.cz]; }, SA = b.legSect(y.ankle), L = b.M.footLen || 0.152 * b.M.height;
    // the ball of the foot, inside it, as the foot is drawn (in a heeled shoe it is lower than a bare foot's)
    const toeP = figFeet[sgn] ? figFeet[sgn](0.42 * L, 0, 2) : b.poseLow(sgn, [sgn * (SA.cx + Math.sin(0.13) * 0.67 * L), 2, SA.cz + Math.cos(0.13) * 0.67 * L]);
    const hp = add('hip' + sgn, leg, b.poseLeg(sgn, [sgn * b.pivX, b.yPiv, b.legSect(y.crotch).cz]), null);
    const ke = add('knee' + sgn, leg, b.poseLeg(sgn, rest(y.knee)), { kind: 'leg', sgn, Q0: rest(y.knee), keys: ['stance', 'thighFwd'] });
    const an = add('ankle' + sgn, leg, b.poseLeg(sgn, rest(y.ankle)), { kind: 'leg', sgn, Q0: rest(y.ankle), keys: ['stance', 'thighFwd', 'kneeBend'] });
    const to = add('toe' + sgn, leg, toeP, { kind: 'leg', sgn, Q0: legRestPoint(sgn, toeP), keys: ['ankleBend'] });
    bones.push([hips, hp], [hp, ke], [ke, an], [an, to]);
  }
  return { J, bones };
}
// Lines and dots for the pose as it is, made again only when the pose or the handle under the pointer has changed.
function updateHandles() {
  const key = [S.headTurn, S.headNod, handles.hot, S.shoe].join('|');
  if (handles.key === key && handles.body === body) return;
  handles.key = key; handles.body = body;
  for (const o of handlesG.children) o.geometry.dispose(); handlesG.clear();
  const { J, bones } = handleJoints(), hotChain = (J.find(j => j.id === handles.hot) || {}).chain;
  const col = (j, line) => new THREE.Color(j.chain === hotChain ? (line || j.id === handles.hot ? '#ffd27a' : '#f0b44c') : j.drag ? '#bfe6ff' : line ? '#8fb8d8' : '#6f8fa8');
  const lp = [], lc = []; for (const [a, c] of bones) { lp.push(...J[a].P, ...J[c].P); const k = J[a].chain === hotChain && J[c].chain === hotChain ? col(J[c], true) : new THREE.Color('#8fb8d8'); lc.push(k.r, k.g, k.b, k.r, k.g, k.b); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
  const lines = new THREE.LineSegments(lg, handleMats.line); lines.renderOrder = 998; lines.frustumCulled = false;
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(J.flatMap(j => j.P), 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(J.flatMap(j => col(j).toArray()), 3));
  const dots = new THREE.Points(pg, handleMats.dot); dots.renderOrder = 999; dots.frustumCulled = false;
  handleMats.dot.size = 10 * renderer.getPixelRatio();
  handlesG.add(lines, dots); handles.list = J;
}
// The handle under the pointer (within a few pixels of it, the nearest to the camera of those), as something to drag.
function handleAt(e) {
  if (!handlesShown()) return null;
  if (handles.body !== body) updateHandles();
  const r = canvas.getBoundingClientRect(), V = new THREE.Vector3(); let best = null;
  for (const j of handles.list) {
    if (!j.drag) continue;
    V.set(...j.P); turnG.localToWorld(V); const depth = V.distanceTo(camera.position); V.project(camera);
    const d = Math.hypot(r.left + (V.x + 1) / 2 * r.width - e.clientX, r.top + (1 - V.y) / 2 * r.height - e.clientY);
    if (d < 10 && (!best || depth < best.depth)) best = { depth, j };
  }
  return best && { ...best.j.drag };
}
