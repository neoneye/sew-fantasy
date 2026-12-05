// -------- the hand's fingers
// The hand's fingers, thumb last: where each starts in the hand's frame (wrist at the origin, fingers along +y, the palm
// facing +x, the thumb towards +z), its splay, its lean, the lengths of its three bones, its thickness at
// each joint and how far each joint is curled. A positive splay leans a finger towards the thumb, a negative one
// towards the little finger. The hand is drawn from this in the page, and so are the bones the x-ray shows inside it; the pose curls the fingers.
SF.HAND_FINGERS =
  [[[0.05, 8.9, 2.9], 5, 0, [4.0, 2.4, 1.8], [0.94, 0.8, 0.7, 0.55], [10, 16, 9]], [[0, 9.2, 0.98], 1, 0, [4.4, 2.7, 1.95], [0.96, 0.83, 0.72, 0.56], [12, 18, 10]], [[0, 8.9, -0.95], -3, 0, [4.1, 2.5, 1.9], [0.92, 0.78, 0.68, 0.53], [15, 22, 12]], [[0.1, 8.1, -2.75], -8, 0, [3.3, 1.9, 1.6], [0.82, 0.68, 0.6, 0.46], [18, 26, 14]], [[0.55, 2.2, 1.7], 43, 10, [4.6, 3.1, 2.4], [1.35, 1.05, 0.95, 0.62], [0, 12, 16]]];
// The bend at t cm along a finger: the curl of each joint is spread over some of the length on both sides.
SF.fingerDir = (lean, lens, bends) => t => { let a = lean, j = 0; for (let i = 0; i < lens.length; i++) { a += bends[i] * smooth(j - 0.9, j + 0.9, t); j += lens[i]; } return a; };
// The joints of one finger (a row of the table): its base and the far end of each bone, in the hand's frame.
SF.fingerJoints = spec => {
  const D = Math.PI / 180, [base, yaw0, lean0, lens, , bends0] = spec, yaw = yaw0 * D, lean = lean0 * D, bends = bends0.map(v => v * D), step = (p, a, L) => [p[0] + Math.sin(a) * L, p[1] + Math.cos(a) * Math.cos(yaw) * L, p[2] + Math.cos(a) * Math.sin(yaw) * L], dir = SF.fingerDir(lean, lens, bends), out = [base]; let p = base, t = 0;
  lens.forEach(L => { for (let k = 0; k < 12; k++) p = step(p, dir(t + L / 12 * (k + 0.5)), L / 12); t += L; out.push(p); });
  return out;
};
// The fingers for a pose: curl runs from a flat hand (0 %) through the resting hand (20 %, the table itself) to a fist
// (100 %); ring (0 to 100 %) brings the tips of the thumb and the index finger together, as in a hand held in meditation.
{
  const REST = 20, FIST = [[80, 100, 60], [82, 102, 60], [85, 104, 60], [88, 106, 62], [20, 40, 35]], RING = { index: [56, 47.5, 24], thumb: [10, 26, [10, 0.5, 21.5]] }   /* found by a search for the tips meeting, near the resting hand */;
  const lerp1 = (a, b, k) => a + (b - a) * k;
  SF.handFingers = (curl = REST, ring = 0) => {
    if (curl === REST && !ring) return SF.HAND_FINGERS;
    const out = SF.HAND_FINGERS.map((f, n) => { const b = f[5], k = curl <= REST ? curl / REST : (curl - REST) / (100 - REST);
      return [f[0], f[1], f[2], f[3], f[4], b.map((v, i) => curl <= REST ? v * k : lerp1(v, FIST[n][i], k))]; });
    if (ring) { const k = Math.min(1, ring / 100), I = out[0], T = out[4];
      out[0] = [I[0], I[1], I[2], I[3], I[4], I[5].map((v, i) => lerp1(v, RING.index[i], k))];
      out[4] = [T[0], lerp1(T[1], RING.thumb[0], k), lerp1(T[2], RING.thumb[1], k), T[3], T[4], T[5].map((v, i) => lerp1(v, RING.thumb[2][i], k))]; }
    return out;
  };
}
