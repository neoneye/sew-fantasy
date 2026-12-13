// -------- the face: blush, contour and highlighter; face details; facial hair
// One painted layer over the front of the head, cut from the head's own surface (as the lipstick is) and stood off it by a
// hair, drawn by a shader from the sculpt's coordinates (x across, y up, z forward, in half-heights of the head). Each
// thing on it is a shape worked out from where the face's features are (the eyes, the mouth, the nose, as the Head
// sliders set them), so it stays sharp close up and moves with them. Three cards fill it: the cheeks (blush, contour,
// highlighter), details (freckles, a beauty mark, glitter, painted shapes, a bindi) and facial hair (stubble, moustaches,
// a goatee, a beard), all painted, as a mannequin's would be. The colours change without rebuilding anything.

// Cheeks. blush: [how strong, where: 0 on the apples of the cheeks, 1 draped up to the temples, 2 sunburnt across the nose
// and cheeks]; contour: how strong the shading under the cheekbones, along the jaw, at the temples and down the sides of the
// nose is; hi: how strong the highlighter is (on the cheekbones, the bridge of the nose, the brow bone, the cupid's bow, the
// chin); shine: how glossy it is; glitter: a share of flakes in it. c: the colour the Colour row changes, which is the
// blush's, or the contour's (role 'contour') or the highlighter's (role 'hi'); bc, cc, hc: the others' own.
const CHEEKS = {
  none: { name: 'None' },
  rose: { name: 'Soft rose blush', c: '#d9737f', blush: [0.5, 0] },
  peach: { name: 'Peach blush', c: '#f09a7a', blush: [0.5, 0] },
  sunburnt: { name: 'Sunburnt, across the nose', c: '#d4604c', blush: [0.5, 2] },
  draped: { name: '80s draped blush, up to the temples', c: '#c23a6c', blush: [0.65, 1] },
  contour: { name: 'Sharp contour', c: '#6b4636', role: 'contour', contour: 0.6 },
  sculpted: { name: 'Soft contour and highlight', c: '#7a5646', role: 'contour', contour: 0.35, hi: 0.45, hc: '#fff3e4', blush: [0.22, 0], bc: '#d98a86', shine: 0.5 },
  glass: { name: 'Glassy highlighter', c: '#ffe0bd', role: 'hi', hi: 0.85, shine: 1, glitter: 0.2 },
  full: { name: 'Blush, contour and highlighter', c: '#d26a78', blush: [0.42, 1], contour: 0.4, cc: '#6b4636', hi: 0.55, hc: '#fff1de', shine: 0.7 },
};
// Details. kind: 1 freckles, 2 a beauty mark, 3 glitter on the cheekbones, 4 a painted tear, 5 painted stars, 6 a painted
// heart, 7 cat whiskers, 8 a bindi, 9 rhinestones under the eyes, 10 a jewelled bindi (9 and 10 are small stones, not paint);
// metal: how metallic the paint is.
const FACE_DETAILS = {
  none: { name: 'None' },
  freckles: { name: 'Freckles', c: '#9c5a3c', kind: 1 },
  beautymark: { name: 'Beauty mark above the lip', c: '#2b1b15', kind: 2 },
  glitter: { name: 'Glitter on the cheekbones', c: '#efe2ff', kind: 3 },
  tear: { name: 'Painted Pierrot tear', c: '#1b2c74', kind: 4 },
  stars: { name: 'Painted gold stars by the eye', c: '#d8b040', kind: 5, metal: 0.8 },
  heart: { name: 'Painted heart on the cheek', c: '#d11f3e', kind: 6 },
  whiskers: { name: 'Cat whiskers and nose', c: '#141214', kind: 7 },
  bindi: { name: 'Red bindi', c: '#b3102c', kind: 8 },
  gems: { name: 'Rhinestones under the eyes', c: '#e8f0ff', kind: 9 },
  jewelbindi: { name: 'Jewelled bindi', c: '#c8102e', kind: 10 },
};
// Facial hair, painted. stubble: a shadow of short hairs over the beard's area; mo: the moustache (1 a pencil line, 2 full,
// 3 a handlebar with its tips curled up); chin: a goatee (with the moustache, joined round the mouth); beard: the whole
// beard, up the cheeks to the sideburns and under the jaw; hair: how much it is drawn as strokes of hair (0: painted solid).
const BEARDS = {
  none: { name: 'None' },
  stubble: { name: 'Stubble', c: '#2e231d', stubble: 1 },
  pencil: { name: 'Pencil moustache', c: '#1e1612', mo: 1, hair: 0.3 },
  moustache: { name: 'Full moustache', c: '#3a2a20', mo: 2, hair: 1 },
  handlebar: { name: 'Handlebar moustache', c: '#2a1d16', mo: 3, hair: 0.8 },
  goatee: { name: 'Goatee and moustache', c: '#3a2a20', mo: 2, chin: 1, hair: 1 },
  beard: { name: 'Short full beard', c: '#3a2a20', mo: 2, beard: 1, hair: 1 },
  graphic: { name: 'Graphic painted beard', c: '#111012', mo: 2, beard: 1, hair: 0 },
};

const FP_GLSL = `
uniform vec4 fpL1, fpL2;   // the eye's middle (x, y), the line of the mouth, the mouth's width | the nose's tip, its width, the head's width, -
uniform vec3 fbC, fcC, fhC, fdC, fzC;   // blush, contour, highlighter, detail and facial hair colours
uniform vec4 fbA, fhA, fdA, fzA, fzB;   // blush: strength, where, contour strength, - | highlighter: strength, shine, glitter, - | detail: kind, metal, -, - | hair: stubble, moustache, chin, beard | strokes, -, -, -
varying vec3 vFp;
float fpH(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }
float fpH2(vec2 c) { vec3 p = fract(vec3(c.xyx) * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float fpSeg(vec2 p, vec2 a, vec2 b, out float t) { vec2 pa = p - a, ba = b - a; t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * t); }
float fpG(vec2 p, vec2 c, vec2 r) { vec2 d = (p - c) / r; return exp(-dot(d, d)); }
float fpStar(vec2 p, float r, float rf) {
  const vec2 k1 = vec2(0.809016994375, -0.587785252292), k2 = vec2(-0.809016994375, -0.587785252292);
  p.x = abs(p.x); p -= 2.0 * max(dot(k1, p), 0.0) * k1; p -= 2.0 * max(dot(k2, p), 0.0) * k2; p.x = abs(p.x); p.y -= r;
  vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0.0, 1.0); float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}
float fpHeart(vec2 p) { p.x = abs(p.x); if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.35355339;
  return sqrt(min(dot(p - vec2(0.0, 1.0), p - vec2(0.0, 1.0)), dot(p - 0.5 * max(p.x + p.y, 0.0), p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y); }
vec4 fpOver(vec4 acc, vec3 c, float a) { a = clamp(a, 0.0, 1.0); return vec4(acc.rgb * (1.0 - a) + c * a, acc.a * (1.0 - a) + a); }   // premultiplied
float fpFl = 0.0, fpFr = 0.0, fpHi = 0.0, fpMet = 0.0;
`;
const FP_COLOUR = `
  {
    float x = vFp.x, y = vFp.y, z = vFp.z, ax = abs(x), hw = fpL2.z, aw = ax / hw, ex = fpL1.x, ey = fpL1.y, ml = fpL1.z, mw = fpL1.w, nt = fpL2.x, aa = max(fwidth(y), 1e-5);
    vec2 p = vec2(aw, y), pe = vec2(ax, y);
    float front = smoothstep(-0.05, 0.15, z), t;
    vec4 acc = vec4(0.0);
    // contour: the hollow under the cheekbone (from the ear towards the corner of the mouth), the temples, the jaw, the sides of the nose
    if (fbA.z > 0.0) {
      float d = fpSeg(p, vec2(0.82, -0.12), vec2(0.4, -0.36), t), m = exp(-pow(d / 0.085, 2.0)) * (1.0 - smoothstep(0.5, 1.0, t));
      m = max(m, 0.8 * fpG(p, vec2(0.84, 0.36), vec2(0.13, 0.12)));
      m = max(m, 0.85 * smoothstep(0.45, 0.75, aw) * fpG(vec2(0.0, y), vec2(0.0, -0.82), vec2(1.0, 0.16)));
      m = max(m, 0.75 * smoothstep(0.25, 0.0, z) * smoothstep(-0.7, -0.95, y) * (1.0 - smoothstep(-0.2, -0.45, z)));
      float nx = 0.1 * fpL2.y; m = max(m, 0.35 * exp(-pow((ax - nx) / 0.03, 2.0)) * smoothstep(nt + 0.04, nt + 0.14, y) * (1.0 - smoothstep(0.12, 0.22, y)));
      acc = fpOver(acc, fcC, fbA.z * m * front * 0.7);
    }
    // blush
    if (fbA.x > 0.0) {
      float m = fbA.y < 0.5 ? fpG(p, vec2(0.4, -0.22), vec2(0.15, 0.11)) : 0.0;
      if (fbA.y > 0.5 && fbA.y < 1.5) { vec2 q = p - vec2(0.55, -0.1), dd = vec2(0.81 * q.x + 0.59 * q.y, -0.59 * q.x + 0.81 * q.y); m = exp(-pow(dd.x / 0.24, 2.0) - pow(dd.y / 0.085, 2.0)); }
      if (fbA.y > 1.5) m = max(fpG(p, vec2(0.38, -0.18), vec2(0.18, 0.12)), 0.75 * exp(-pow((y + 0.14) / 0.075, 2.0)) * (1.0 - smoothstep(0.3, 0.5, aw)));
      acc = fpOver(acc, fbC, fbA.x * m * front);
    }
    // highlighter: on the cheekbones, the bridge of the nose, the brow bone, the cupid's bow, the chin and the inner corners of the eyes
    if (fhA.x > 0.0) {
      float d = fpSeg(p, vec2(0.36, -0.1), vec2(0.72, 0.02), t), m = exp(-pow(d / 0.04, 2.0)) * smoothstep(0.0, 0.2, t) * (1.0 - smoothstep(0.85, 1.0, t));
      m = max(m, exp(-pow(x / 0.022, 2.0)) * smoothstep(nt + 0.08, nt + 0.16, y) * (1.0 - smoothstep(0.1, 0.18, y)));
      m = max(m, 0.8 * fpG(pe, vec2(ex + 0.1, ey + 0.115), vec2(0.08, 0.022)));
      m = max(m, 0.8 * fpG(pe, vec2(0.0, ml + 0.095), vec2(0.045, 0.016)));
      m = max(m, 0.6 * fpG(pe, vec2(0.0, -0.86), vec2(0.05, 0.04)));
      m = max(m, 0.6 * fpG(pe, vec2(ex - 0.125, ey + 0.005), vec2(0.016, 0.014)));
      fpHi = fhA.x * m * front;
      if (fhA.z > 0.0) { vec2 g = vec2(x, y) / 0.005, c = floor(g); float r = fpH2(c + 19.0); if (r < fhA.z * m && length(fract(g) - 0.5) < 0.3) { fpFl = 1.0; fpFr = r; } }
      acc = fpOver(acc, fpFl > 0.5 ? vec3(1.0) : fhC, fpHi * 0.7 + fpFl);
    }
    // details
    float k = fdA.x;
    if (k > 0.5) {
      float m = 0.0;
      if (k < 1.5) {   // freckles: dots of different sizes and tones over the nose and cheeks
        float reg = fpG(p, vec2(0.0, -0.16), vec2(0.62, 0.17)) * smoothstep(nt - 0.02, nt + 0.06, y) * front;
        vec2 g = vec2(x, y) / 0.021, c = floor(g), o = vec2(fpH2(c + 3.0), fpH2(c + 41.0)) * 0.7 + 0.15; float r = fpH2(c + 7.0);
        if (r < 0.6 * reg) { float rad = 0.1 + 0.15 * fpH(r * 53.0), dd = length(g - c - o); m = (1.0 - smoothstep(rad - 0.06, rad + 0.06, dd)) * (0.45 + 0.4 * fpH(r * 97.0)); }
      } else if (k < 2.5) { m = 1.0 - smoothstep(0.009, 0.013, length(pe - vec2(0.2 * mw, ml + 0.135)) * (x > 0.0 ? 1.0 : 99.0)); }
      else if (k < 3.5) {   // glitter flakes along the cheekbones
        float d = fpSeg(p, vec2(0.4, -0.12), vec2(0.82, 0.04), t), reg = exp(-pow(d / 0.06, 2.0)) * smoothstep(0.0, 0.15, t);
        vec2 g = vec2(x, y) / 0.0045, c = floor(g); float r = fpH2(c + 5.0);
        if (r < 0.55 * reg && length(fract(g) - 0.5) < 0.33) { fpFl = 1.0; fpFr = r; m = 1.0; }
      } else if (k < 4.5) {   // a tear under one eye, its round end down
        vec2 q = vec2(x - ex, y - ey); float dc = length(q - vec2(0.0, -0.17)) - 0.024, d = min(dc, max(max(abs(q.x) - 0.024 * clamp((-0.075 - q.y) / 0.095, 0.0, 1.0), q.y + 0.075), -0.17 - q.y));
        m = 1.0 - smoothstep(-aa, aa, d);
      } else if (k < 5.5) {
        vec2 q = vec2(x, y);
        float d = min(min(fpStar(q - vec2(ex + 0.2, ey + 0.03), 0.05, 0.45), fpStar(q - vec2(ex + 0.25, ey - 0.09), 0.032, 0.45)), fpStar(q - vec2(ex + 0.16, ey - 0.15), 0.02, 0.45));
        m = 1.0 - smoothstep(-aa, aa, d); fpMet = fdA.y * m;
      } else if (k < 6.5) { float s = 0.07; m = 1.0 - smoothstep(-aa, aa, fpHeart((vec2(x, y) - vec2(0.46 * hw, -0.27)) / s) * s); }
      else if (k < 7.5) {   // three whiskers on each cheek, fanning out from beside the nose, and the tip of the nose painted
        float d = 1.0;
        for (int i = 0; i < 3; i++) { float a = -0.22 + 0.2 * float(i), u = ax - 0.16; vec2 q = vec2(u, y - (nt - 0.05) - u * tan(a) - 0.25 * u * u * sign(a)); d = min(d, abs(q.y) - 0.0045 * (1.0 - smoothstep(0.0, 0.34, u)) - 0.001); d = u < 0.0 || u > 0.34 ? max(d, 1.0) : d; }
        m = max(1.0 - smoothstep(-aa, aa, d), 1.0 - smoothstep(0.045, 0.05, length(vec2(x, (y - nt - 0.015) * 1.3))));
      } else if (k < 8.5) { m = 1.0 - smoothstep(0.026 - aa, 0.026 + aa, length(vec2(x, y - ey - 0.17))); }
      acc = fpOver(acc, fdC * (k < 1.5 ? 0.85 + 0.3 * fpH2(floor(vec2(x, y) / 0.021) + 9.0) : 1.0), m);
    }
    // facial hair
    if (fzA.x + fzA.y + fzA.z + fzA.w > 0.0) {
      float sb = 0.24 * mw, lipTop = ml + 0.045, m = 0.0, dir = 0.0;
      // the moustache
      if (fzA.y > 0.5) {
        // full: over the upper lip's edge, thickest in the middle and narrowing to rounded ends just past the corners of the mouth
        float u = ax / (sb + 0.02), yb = lipTop - 0.012 - 0.05 * u * u, th = min(nt - 0.07, ml + 0.16) - lipTop + 0.012, yt = yb + th * sqrt(max(0.0, 1.0 - pow(u, 2.5))) - 0.04 * u;
        float mo = fzA.y < 1.5 ? (1.0 - smoothstep(0.006, 0.008 + aa, abs(y - (ml + 0.078 - 0.12 * ax)))) * step(0.016, ax) * (1.0 - smoothstep(0.75 * sb, 0.8 * sb, ax))
          : smoothstep(yb - 0.006, yb + 0.006, y) * (1.0 - smoothstep(yt - 0.006, yt + 0.006, y)) * step(u, 1.0);
        if (fzA.y > 2.5) { float u = (ax - sb) / 0.11, yc = lipTop - 0.06 + 0.13 * u * u, w = 0.024 * (1.0 - u) + 0.004; mo = max(mo, (1.0 - smoothstep(w - aa, w + aa, abs(y - yc))) * step(0.0, u) * step(u, 1.0)); }
        m = max(m, mo); dir = sign(x) * 0.7;
      }
      // the goatee: the chin and a band down each side of the mouth to it
      if (fzA.z > 0.5) {
        float ch = (1.0 - smoothstep(0.9, 1.0, length(vec2(x / (0.2 * mw + 0.05), (y + 0.86) / 0.21)))) * (1.0 - smoothstep(ml - 0.095, ml - 0.075, y)) * smoothstep(0.3, 0.4, z) * smoothstep(-1.02, -0.97, y);
        float side = (1.0 - smoothstep(0.03, 0.04, abs(ax - mix(sb - 0.01, 0.62 * sb, smoothstep(lipTop - 0.05, -0.8, y))))) * smoothstep(-0.86, -0.8, y) * (1.0 - smoothstep(lipTop - 0.02, lipTop + 0.0, y));
        m = max(m, max(ch, side));
      }
      // the beard: below a line from the sideburns down the cheeks to the moustache, under the jaw and a little way down the neck
      float yc = mix(lipTop + 0.02, 0.06, smoothstep(0.3, 0.88, aw)) - 0.08 * fpG(vec2(aw, 0.0), vec2(0.6, 0.0), vec2(0.15, 1.0));
      float bd = (1.0 - smoothstep(yc - 0.02, yc + 0.02, y)) * smoothstep(-0.3, -0.12, z + 0.25 * smoothstep(-0.4, -0.95, y)) * smoothstep(-0.3, 0.0, z + 0.55);
      float lips = 1.0 - smoothstep(0.85, 1.0, length(vec2(x / (0.21 * mw + 0.02), (y - ml + 0.012) / 0.085)));
      bd *= 1.0 - lips;   // not on the lips
      if (fzA.w > 0.5) m = max(m, bd * (fzA.y > 0.5 ? 1.0 : step(y, lipTop)));
      float st = fzA.x > 0.5 ? bd : 0.0;
      // the hairs: short strokes, lying down the face (outwards and down on the moustache), and under the jaw back down the neck
      float dn = y - max(0.0, 0.3 - z) * smoothstep(-0.7, -0.95, y), ang = -1.5708 + (y > lipTop - 0.01 && y < ml + 0.2 && ax < sb ? dir * 0.9 : 0.15 * sign(x) * smoothstep(0.2, 0.6, aw));
      // across: round the head, so the hairs keep their spacing on the sides of the face
      vec2 hd = vec2(cos(ang), sin(ang)), q = vec2(atan(x, z + 0.35) * 0.8, dn); float al = dot(q, hd), ac = dot(q, vec2(-hd.y, hd.x)), sp = 0.0034;
      float row = floor(ac / sp), f = fract(ac / sp) - 0.5 - 0.35 * (fpH(row + 5.0) - 0.5), g = fract(al / 0.022 + fpH(row * 7.1));
      float hair = exp(-pow(f / 0.22, 2.0)) * smoothstep(0.0, 0.1, g) * (1.0 - smoothstep(0.5 + 0.35 * fpH(row * 3.3), 0.92, g));
      hair = mix(hair, 0.45, smoothstep(0.15, 0.5, fwidth(ac) / sp));
      float a = m * mix(1.0, 0.25 + 0.9 * hair, fzB.x);
      if (st > 0.0) { vec2 gs = q / 0.0032, cs = floor(gs); float dot1 = (1.0 - smoothstep(0.12, 0.25, length(fract(gs) - 0.5 - 0.3 * (vec2(fpH2(cs), fpH2(cs + 3.0)) - 0.5)))) * step(fpH2(cs + 11.0), 0.7);
        float sa = mix(dot1, 0.3, smoothstep(0.3, 0.9, fwidth(gs.x))); a = max(a, st * (0.22 + 0.5 * sa)); }
      acc = fpOver(acc, fzC * mix(1.0, 0.8 + 0.4 * hair, fzB.x), a);
    }
    diffuseColor.rgb = acc.a > 0.0 ? acc.rgb / acc.a : vec3(0.0); diffuseColor.a *= acc.a;
  }
`;
let FP_MAT = null;
function fpMat() {
  if (FP_MAT) return FP_MAT;
  const V = () => new THREE.Vector4(), C = () => new THREE.Color();
  const u = { fpL1: { value: V() }, fpL2: { value: V() }, fbC: { value: C() }, fcC: { value: C() }, fhC: { value: C() }, fdC: { value: C() }, fzC: { value: C() }, fbA: { value: V() }, fhA: { value: V() }, fdA: { value: V() }, fzA: { value: V() }, fzB: { value: V() } };
  const m = new THREE.MeshPhysicalMaterial({ roughness: 0.65, envMap: metalEnv(), envMapIntensity: 0.8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.userData.shared = true; m.userData.u = u;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec3 fp;\nvarying vec3 vFp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFp = fp;');
    sh.fragmentShader = FP_GLSL + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + FP_COLOUR)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = fpFl > 0.5 ? 0.2 : mix(0.65, mix(0.5, 0.18, fhA.y), clamp(fpHi * 1.6, 0.0, 1.0));')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = fpFl > 0.5 ? 0.0 : max(fpMet, 0.25 * fhA.y * clamp(fpHi * 1.6, 0.0, 1.0));')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if (fpFl > 0.5) { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vFp.xy), s1 = dFdy(vFp.xy); vec3 q1p = cross(q1, normal), q0p = cross(normal, q0), T = q1p * s0.x + q0p * s1.x, B = q1p * s0.y + q0p * s1.y; float det = max(dot(T, T), dot(B, B)), sc = det == 0.0 ? 0.0 : inversesqrt(det);
    normal = normalize(T * sc * (fpH(fpFr * 1301.0) - 0.5) * 1.6 + B * sc * (fpH(fpFr * 2903.0) - 0.5) * 1.6 + normal); }`);
  };
  m.customProgramCacheKey = () => 'facepaint';
  return (FP_MAT = m);
}
// the layer's settings from the chosen cheeks, details and facial hair and their colours (nothing is rebuilt)
function faceApply() {
  const u = fpMat().userData.u, ck = CHEEKS[S.cheeks] || CHEEKS.none, dt = FACE_DETAILS[S.details] || FACE_DETAILS.none, bd = BEARDS[S.beard] || BEARDS.none;
  const own = (role, fixed) => (ck.role || 'blush') === role ? S.cheekC || ck.c : fixed;
  u.fbC.value.set(own('blush', ck.bc) || '#000000'); u.fcC.value.set(own('contour', ck.cc) || '#000000'); u.fhC.value.set(own('hi', ck.hc) || '#ffffff');
  u.fbA.value.set(ck.blush ? ck.blush[0] : 0, ck.blush ? ck.blush[1] : 0, ck.contour || 0, 0); u.fhA.value.set(ck.hi || 0, ck.shine || 0, ck.glitter || 0, 0);
  u.fdC.value.set(S.detailC || dt.c || '#000000'); u.fdA.value.set(dt.kind && dt.kind < 9 ? dt.kind : 0, dt.metal || 0, 0, 0);
  u.fzC.value.set(S.beardC || bd.c || '#000000'); u.fzA.value.set(bd.stubble || 0, bd.mo || 0, bd.chin || 0, bd.beard || 0); u.fzB.value.set(bd.hair || 0, 0, 0, 0);
  for (const m of faceGemMats()) m.color.set(S.detailC || dt.c || '#ffffff');
}
// The painted layer: the head's triangles over the front and sides of the face, the head's positions stood off along the
// normals by a hair, and the sculpt's (x, y, z) for the shader. Then the stones, for the details that are stones. Placed
// and scaled as the head is; null when there is nothing on the face. o: { hr, hy, hq, cover (a face cover is worn) }.
function buildFace(o) {
  const ck = CHEEKS[S.cheeks] || CHEEKS.none, dt = FACE_DETAILS[S.details] || FACE_DETAILS.none, bd = BEARDS[S.beard] || BEARDS.none;
  if ((!ck.c && !dt.c && !bd.c) || !HEAD_BASE || !HEAD_GEO) return null;
  const { hq } = o, G = new THREE.Group(); G.position.set(0, o.hy, 0.5); G.scale.setScalar(o.hr);
  const r = eyeRig(hq, EYES.none), u = fpMat().userData.u;
  u.fpL1.value.set(r.ex, r.ey, -0.545 * hq.hMouthY, hq.hMouthW); u.fpL2.value.set(0.2 - 0.5 * hq.hNoseL, hq.hNoseW, hq.hW, 0);
  if (ck.c || (dt.c && dt.kind < 9) || bd.c) {
    const P = HEAD_GEO.attributes.position, N = HEAD_GEO.attributes.normal, I = HEAD_GEO.index.array, off = 0.0009;
    const near = k => { const B = HEAD_BASE[k]; return B && B[2] > -0.5 && B[1] < 0.62; };
    const map = new Map(), pos = [], nor = [], fp = [], idx = [];
    const take = k => { let n = map.get(k); if (n !== undefined) return n; n = map.size; map.set(k, n);
      const nx = N.getX(k), ny = N.getY(k), nz = N.getZ(k); pos.push(P.getX(k) + off * nx, P.getY(k) + off * ny, P.getZ(k) + off * nz); nor.push(nx, ny, nz); fp.push(...HEAD_BASE[k]); return n; };
    for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (near(a) && near(b) && near(c)) idx.push(take(a), take(b), take(c)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('fp', new THREE.Float32BufferAttribute(fp, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, fpMat()); m.renderOrder = 0.5; G.add(m);
  }
  // stones glued on: a curve of them under each eye, or one in a gold setting between the brows (left off under a face cover)
  if (dt.kind >= 9 && !o.cover) {
    const face = eyeFace(), at = (x, y) => { const z = face(x, y), e = 0.004, gx = (face(x + e, y) - face(x - e, y)) / (2 * e), gy = (face(x, y + e) - face(x, y - e)) / (2 * e); return [[x, y, z], new THREE.Vector3(-gx, -gy, 1).normalize()]; };
    const [mGem, mGold] = faceGemMats();
    if (dt.kind === 9) for (const sx of [1, -1]) for (let i = 0; i < 7; i++) {
      const s = -0.05 + 0.03 * i, rr = (i === 3 ? 0.013 : 0.009 - 0.0008 * Math.abs(i - 3)), [p, n] = at(sx * (r.ex + s), r.ey - 0.1 - 0.012 * Math.cos((s - 0.04) * 9) + 0.06 * Math.max(0, s - 0.08));
      G.add(gemMesh(mGem, rr, p, n, 0.6));
    }
    if (dt.kind === 10) { const [p, n] = at(0, r.ey + 0.17); G.add(gemMesh(mGem, 0.022, p, n, 0.7)); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.004, 8, 28), mGold); ring.position.set(...p).addScaledVector(n, 0.003); ring.lookAt(ring.position.clone().add(n)); G.add(ring); }
  }
  faceApply();
  return G;
}
// A cut stone: a low crown of facets on a pointed base, its table facing along n, sat on the surface at p (radius rr, in
// half-heights of the head); h: how tall its crown is for its width.
function gemMesh(mat, rr, p, n, h) {
  const g = new THREE.CylinderGeometry(rr * 0.55, rr, rr * h * 0.5, 8, 1).toNonIndexed(); g.translate(0, rr * h * 0.25, 0);
  const base = new THREE.ConeGeometry(rr, rr * h * 0.6, 8, 1, true).toNonIndexed(); base.rotateX(PI); base.translate(0, -rr * h * 0.3 + 0.0001, 0);
  const geo = mergeGeos([g, base]); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.position.set(...p).addScaledVector(n, rr * h * 0.15); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); return m;
}
function mergeGeos(gs) {
  const pos = []; for (const g of gs) { pos.push(...g.attributes.position.array); g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return out;
}
let _gemMats = null;
function faceGemMats() {
  if (_gemMats) return _gemMats;
  const gem = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.02, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 0.6, iridescenceIOR: 1.8, envMap: metalEnv(), envMapIntensity: 2.2, flatShading: true });
  const gold = new THREE.MeshPhysicalMaterial({ color: '#d9b45a', roughness: 0.22, metalness: 1, envMap: metalEnv(), envMapIntensity: 1.3 });
  gem.userData.shared = gold.userData.shared = true;
  return (_gemMats = [gem, gold]);
}

// -------- nostrils
// The two openings under the nose, on every head: the sculpt has a shallow hollow there (nostril() in headMesh), too coarse
// for an edge, so the openings are a dark layer cut from the head's own surface round them and drawn per pixel from the
// sculpt's coordinates, as the lipstick is: dark and dull in the middle, softening to nothing at the rim.
let NOSTRIL_MAT = null;
function nostrilMat() {
  if (NOSTRIL_MAT) return NOSTRIL_MAT;
  const u = { nsL: { value: new THREE.Vector2() } };
  const m = new THREE.MeshStandardMaterial({ color: '#140c0b', roughness: 0.95, envMapIntensity: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.userData.shared = true; m.userData.u = u;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec3 fp;\nvarying vec3 vFp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFp = fp;');
    sh.fragmentShader = 'varying vec3 vFp;\nuniform vec2 nsL;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float w = nsL.y, px = (abs(vFp.x) - 0.052 * w) / w, py = vFp.y - (nsL.x - 0.078), a = 0.62;
    float u = px * sin(a) - py * cos(a), v = px * cos(a) + py * sin(a), e = length(vec2(u / 0.042, v / (0.025 * (1.0 + 0.3 * tanh(u / 0.02)))));
    float k = 1.0 - smoothstep(0.42, 0.78, e);
    diffuseColor.rgb *= mix(1.6, 0.6, k);
    diffuseColor.a = k * 0.96; }`); };
  m.customProgramCacheKey = () => 'nostrils';
  return (NOSTRIL_MAT = m);
}
function buildNostrils(o) {
  if (!HEAD_BASE || !HEAD_GEO) return null;
  const { hq } = o, tip = 0.2 - 0.5 * hq.hNoseL, P = HEAD_GEO.attributes.position, N = HEAD_GEO.attributes.normal, I = HEAD_GEO.index.array, off = 0.0007;
  const near = k => { const B = HEAD_BASE[k]; return B && B[2] > 0.2 && Math.abs(B[0]) < 0.18 * hq.hNoseW && B[1] > tip - 0.2 && B[1] < tip + 0.06; };
  const map = new Map(), pos = [], nor = [], fp = [], idx = [];
  const take = k => { let n = map.get(k); if (n !== undefined) return n; n = map.size; map.set(k, n);
    const nx = N.getX(k), ny = N.getY(k), nz = N.getZ(k); pos.push(P.getX(k) + off * nx, P.getY(k) + off * ny, P.getZ(k) + off * nz); nor.push(nx, ny, nz); fp.push(...HEAD_BASE[k]); return n; };
  for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (near(a) && near(b) && near(c)) idx.push(take(a), take(b), take(c)); }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('fp', new THREE.Float32BufferAttribute(fp, 3)); g.setIndex(idx);
  nostrilMat().userData.u.nsL.value.set(tip, hq.hNoseW);
  const G = new THREE.Group(); G.position.set(0, o.hy, 0.5); G.scale.setScalar(o.hr); const m = new THREE.Mesh(g, nostrilMat()); m.renderOrder = 0.4; G.add(m);
  G.userData.xrayHide = true;
  return G;
}
