// -------- makeup: lipstick
// Lipstick is a thin layer laid on the head's own lips. It is cut from the head's surface (the part round the mouth),
// stood off it by a hair, and drawn with a shader that works out the lips' outline from the same sculpt coordinates the
// head was shaped in (x across, y up, in half-heights of the head; the Head sliders for the mouth move it with them). So
// the edge is crisp, or as soft as the look wants, at any distance, and the colour can change across the lips: darker
// towards the edge (an ombré), darker at the corners, or another colour in the middle of the lower lip. The finish is the
// material's: matte, satin, a wet gloss under a clear coat, metallic, or glitter, which is a scatter of flakes that each
// face their own way and so catch the light one by one. Fine upright lines across the lips show in the satin and matte
// finishes and are filled in by a gloss.
//
// Each lipstick: its name; the colour (c), and optionally an edge colour (edge: [colour, width of the band in
// half-heights, 0..1 how strong]), corners drawn darker (corner, in cornerC or else a darker tint of the colour), a colour
// on the middle of the lower lip (centre: [colour or 'light' for a paler tint of the colour, how strong]), glitter flakes
// (glitter: [colour, share of the cells that hold one, cell size, 'centre' for the middle of the lower lip only, how
// metallic]), how soft the outline is (soft, in half-heights), how much the skin shows through (sheer), and the finish
// (rough, metal, coat = clear coat, env = how much it mirrors the studio, lines = the lip lines).
const LIPSTICKS = {
  none: { name: 'None' },
  redmatte: { name: 'Classic red matte lipstick', c: '#b3121c', rough: 0.62, lines: 0.5, env: 0.25 },
  cherrygloss: { name: 'Glossy cherry red', c: '#a50d1d', corner: 0.25, rough: 0.3, coat: 1, env: 1.1, lines: 0.15 },
  nudegloss: { name: 'Sheer nude-pink gloss', c: '#c98177', sheer: 0.3, soft: 0.006, rough: 0.28, coat: 1, env: 1.2, lines: 0.12 },
  orangegloss: { name: 'Orange gloss', c: '#ea6a1f', rough: 0.3, coat: 1, env: 1.1, lines: 0.2 },
  berryombre: { name: 'Berry gloss, darker at the corners', c: '#b3247c', corner: 0.8, centre: ['light', 0.45], rough: 0.3, coat: 1, env: 1.1, lines: 0.15 },
  glittercentre: { name: 'Red lipstick with a pale glitter centre', c: '#c4182a', centre: ['#f2c6d2', 0.75], glitter: ['#fff2f6', 0.45, 0.003, 'centre', 0.25], rough: 0.4, coat: 0.6, env: 0.9, lines: 0.2 },
  purpleglitter: { name: 'Purple metallic glitter', c: '#76689c', metal: 0.55, rough: 0.35, glitter: ['#d8ceff', 0.35, 0.0032, '', 0.65], env: 1.2, lines: 0.1 },
  gothombre: { name: 'Red to black goth ombré', c: '#8e0b18', edge: ['#0b0508', 0.034, 1], soft: 0.007, rough: 0.34, coat: 0.45, env: 0.8, lines: 0.75 },
  blackvinyl: { name: 'Black vinyl gloss', c: '#0d0b0d', rough: 0.2, coat: 1, env: 1.4, lines: 0.05 },
  liquidgold: { name: 'Liquid gold metallic', c: '#d6ab4e', metal: 1, rough: 0.22, env: 1.5, lines: 0.15 },
};
const LIP_SHADER_HEAD = `
uniform vec3 lpC1, lpEdgeC, lpCornerC, lpCentreC, lpFlakeC;
uniform vec4 lpM;      // mouth width, mouth height, lip fullness, soft edge
uniform vec4 lpEdge;   // edge band width, its strength, corner darkening, centre strength
uniform vec4 lpGlit;   // flake share, flake size, flakes only in the centre (1), lip lines
uniform vec4 lpFin;    // (unused), (unused), sheer, the flakes' metalness
varying vec2 vLxy;
float lpH(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }   // hashes without sin, which repeats in stripes for large arguments
float lpH2(vec2 c) { vec3 p = fract(vec3(c.xyx) * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float lpMl(float x) { return -0.545 * lpM.y - 0.25 * x * x; }
float lpCor() { return 0.205 * lpM.x; }
float lpTop(float x) { float u = min(abs(x) / lpCor(), 1.0); return lpMl(x) + lpM.z * 0.074 * (1.0 - u * u) * (1.0 + 0.5 * u * u) * (1.0 - 0.26 * exp(-u * u / 0.018)); }   // the cupid's bow: a dip in the middle
float lpBot(float x) { float u = min(abs(x) / lpCor(), 1.0); return lpMl(x) - lpM.z * 0.096 * (1.0 - pow(u, 2.2)) * (1.0 + 0.4 * u * u); }   // both meet the corner at an angle, as lips do
// how far inside the outline (in half-heights of the head; negative outside)
float lpDist(vec2 p) {
  float e = 0.002, sT = clamp((lpTop(p.x + e) - lpTop(p.x - e)) / (2.0 * e), -4.0, 4.0), sB = clamp((lpBot(p.x + e) - lpBot(p.x - e)) / (2.0 * e), -4.0, 4.0);   // the slope, held in at the corners where it runs away
  float dT = (lpTop(p.x) - p.y) / sqrt(1.0 + sT * sT), dB = (p.y - lpBot(p.x)) / sqrt(1.0 + sB * sB);
  float c = lpCor(); if (abs(p.x) >= c) return -length(vec2(abs(p.x) - c, p.y - lpMl(c)));   // past a corner: the distance to the corner itself, so a soft edge spreads round it and not out along a line
  return min(min(dT, dB), c - abs(p.x));
}
`;
const LIP_SHADER_COLOUR = `
  vec2 lp = vLxy; float lpD = lpDist(lp), lpW = max(fwidth(lpD), 1e-5), lpMid = lpMl(lp.x), lpU = abs(lp.x) / lpCor();
  float lpA = smoothstep(-lpW - lpM.w, lpW * 0.5 + 0.3 * lpM.w, lpD);
  vec3 lpCol = lpC1;
  if (lpEdge.x > 0.0) lpCol = mix(lpEdgeC, lpCol, mix(1.0, smoothstep(0.0, lpEdge.x, lpD + 0.006), lpEdge.y));   // the ombré: dark at the outline, the colour inside
  lpCol = mix(lpCol, lpCornerC, lpEdge.z * smoothstep(0.35, 1.0, lpU));                                          // corners
  float lpLow = lp.y < lpMid ? clamp((lpMid - lp.y) / max(1e-4, lpMid - lpBot(lp.x)), 0.0, 1.0) : 0.0;
  float lpCen = lp.y < lpMid ? exp(-pow(lp.x / (0.42 * lpCor()), 2.0)) * exp(-pow((lpLow - 0.42) / 0.32, 2.0)) : 0.0;
  lpCol = mix(lpCol, lpCentreC, lpEdge.w * lpCen);                                                                // a patch of another colour on the lower lip
  lpCol *= 1.0 - 0.45 * exp(-pow((lp.y - lpMid) / 0.007, 2.0)) * (1.0 - smoothstep(0.85, 1.0, lpU));             // the line between the lips
  // glitter: a flake in some cells of a fine grid, each set at its own angle
  vec2 lpG = lp / max(lpGlit.y, 1e-4), lpCell = floor(lpG); float lpR = lpH2(lpCell + 500.0);
  vec2 lpJ = vec2(lpH(lpR * 371.0), lpH(lpR * 563.0)) - 0.5; float lpRd = length(fract(lpG) - 0.5 - 0.45 * lpJ), lpRr = 0.2 + 0.14 * lpH(lpR * 89.0), lpRw = max(fwidth(lpRd), 1e-4);   // a round flake somewhere in its cell
  float lpFl = lpGlit.x > 0.0 && lpR < lpGlit.x ? 1.0 - smoothstep(lpRr - lpRw, lpRr + lpRw, lpRd) : 0.0; if (lpGlit.z > 0.5) lpFl *= smoothstep(0.25, 0.6, lpCen);
  lpCol = mix(lpCol, lpFlakeC * (0.55 + 0.45 * lpH(lpR * 917.0)), lpFl);
  diffuseColor.rgb = lpCol; diffuseColor.a *= lpA * (1.0 - lpFin.z * (1.0 - lpFl));
  lpFl = step(0.5, lpFl);
`;
const LIP_SHADER_NORMAL = `
  {
    // the surface's own directions of x and y (from the screen-space change of position and sculpt coordinates)
    vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vLxy), s1 = dFdy(vLxy);
    vec3 q1p = cross(q1, normal), q0p = cross(normal, q0), T = q1p * s0.x + q0p * s1.x, B = q1p * s0.y + q0p * s1.y;
    float det = max(dot(T, T), dot(B, B)), sc = det == 0.0 ? 0.0 : inversesqrt(det); T *= sc; B *= sc;
    vec2 tilt = vec2(0.0);
    // lip lines: fine upright creases, a little wavy and uneven, fading at the outline, the corners and the line between the lips
    float ph = (lp.x * (1.0 + 3.0 * abs(lp.y - lpMid))) / 0.0075, cell = floor(ph), h1 = lpH(cell + 3.0), h2 = lpH(cell + 71.0);   // they fan out a little from the line between the lips
    float fr = fract(ph) - 0.5 - 0.3 * (h1 - 0.5) - 0.25 * (h2 - 0.5) * (lp.y - lpMid) / 0.05;   // each at its own place and slant
    float crease = exp(-pow(fr / (0.1 + 0.08 * h2), 2.0)) * (0.35 + 0.65 * h1) * (0.45 + 0.55 * sin(lp.y * 140.0 + h1 * 6.28) * sin(lp.y * 140.0 + h1 * 6.28));   /* and broken along its length */
    tilt.x += lpGlit.w * 0.5 * crease * sign(fr) * smoothstep(0.0, 0.02, lpD) * (1.0 - smoothstep(0.7, 1.0, lpU)) * smoothstep(0.004, 0.016, abs(lp.y - lpMid));
    if (lpFl > 0.0) tilt += (vec2(lpH(lpR * 1301.0), lpH(lpR * 2903.0)) - 0.5) * 1.5;   // each flake at its own angle, so only a few catch the light at once
    normal = normalize(T * tilt.x + B * tilt.y + normal);
  }
`;
let _lipMats = {};
function lipMat(id) {
  const it = LIPSTICKS[id]; if (_lipMats[id]) return _lipMats[id];
  const col = v => new THREE.Color(v || '#000000');
  const u = {
    lpC1: { value: col(it.c) }, lpEdgeC: { value: col(it.edge && it.edge[0]) }, lpCornerC: { value: col(it.cornerC) }, lpCentreC: { value: col(it.centre && it.centre[0] !== 'light' && it.centre[0]) }, lpFlakeC: { value: col(it.glitter && it.glitter[0]) },
    lpM: { value: new THREE.Vector4(1, 1, 1, it.soft || 0) }, lpEdge: { value: new THREE.Vector4(it.edge ? it.edge[1] : 0, it.edge ? it.edge[2] : 0, it.corner || 0, it.centre ? it.centre[1] : 0) },
    lpGlit: { value: new THREE.Vector4(it.glitter ? it.glitter[1] : 0, it.glitter ? it.glitter[2] : 0.004, it.glitter && it.glitter[3] === 'centre' ? 1 : 0, it.lines || 0) },
    lpFin: { value: new THREE.Vector4(it.rough ?? 0.4, it.metal || 0, it.sheer || 0, it.glitter ? it.glitter[4] ?? 0.6 : 0) },
  };
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: it.rough ?? 0.4, metalness: it.metal || 0, clearcoat: it.coat || 0, clearcoatRoughness: 0.06, envMap: metalEnv(), envMapIntensity: it.env ?? 0.8,
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  m.userData.shared = true; m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec2 lxy;\nvarying vec2 vLxy;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLxy = lxy;');
    sh.fragmentShader = LIP_SHADER_HEAD + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + LIP_SHADER_COLOUR)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  if (lpFl > 0.0) roughnessFactor = 0.18;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  if (lpFl > 0.0) metalnessFactor = lpFin.w;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + LIP_SHADER_NORMAL);
  };
  m.customProgramCacheKey = () => 'lipstick';
  return (_lipMats[id] = m);
}
// The colour of a lipstick, or another shade of it; the tints that come from the colour (darker corners, a paler middle) follow it.
function lipShade(id, shade) {
  const it = LIPSTICKS[id]; if (!it || !it.c) return; const u = lipMat(id).userData.u, c = new THREE.Color(shade || it.c), hsl = {}; c.getHSL(hsl);
  u.lpC1.value.copy(c);
  if (!it.cornerC) u.lpCornerC.value.setHSL(hsl.h, hsl.s, hsl.l * 0.4);
  if (it.centre && it.centre[0] === 'light') u.lpCentreC.value.setHSL(hsl.h, hsl.s * 0.8, Math.min(0.85, hsl.l + 0.35));
}
// The lipstick's mesh: the head's triangles round the mouth (its front only), the head's positions stood off along the
// normals by a hair, and the sculpt's (x, y) for the shader. o: { hr, hy, hq (the Head sliders), shade (a colour that
// replaces the lipstick's own, or none) }. Placed and scaled as the head is.
function buildLipstick(id, o) {
  const it = LIPSTICKS[id]; if (!it || !it.c || !HEAD_BASE || !HEAD_GEO) return null;
  const { hq } = o, P = HEAD_GEO.attributes.position, N = HEAD_GEO.attributes.normal, I = HEAD_GEO.index.array;
  const ml = -0.545 * hq.hMouthY, xr = 0.24 * hq.hMouthW + 0.03;
  const near = k => { const B = HEAD_BASE[k]; return B && B[2] > 0.2 && Math.abs(B[0]) < xr && B[1] < ml + 0.15 && B[1] > ml - 0.19; };
  const map = new Map(), pos = [], nor = [], lxy = [], idx = [], off = 0.0012;
  const take = k => { let n = map.get(k); if (n !== undefined) return n; n = map.size; map.set(k, n);
    const nx = N.getX(k), ny = N.getY(k), nz = N.getZ(k); pos.push(P.getX(k) + off * nx, P.getY(k) + off * ny, P.getZ(k) + off * nz); nor.push(nx, ny, nz); lxy.push(HEAD_BASE[k][0], HEAD_BASE[k][1]); return n; };
  for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (near(a) && near(b) && near(c)) idx.push(take(a), take(b), take(c)); }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('lxy', new THREE.Float32BufferAttribute(lxy, 2)); g.setIndex(idx);
  const m = lipMat(id), u = m.userData.u;
  u.lpM.value.set(hq.hMouthW, hq.hMouthY, 0.75 + 0.25 * hq.hLips, it.soft || 0);
  lipShade(id, o.shade);
  const mesh = new THREE.Mesh(g, m); mesh.position.set(0, o.hy, 0.5); mesh.scale.setScalar(o.hr); mesh.renderOrder = 1;
  return mesh;
}
