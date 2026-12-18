// -------- Finished → Picture: a generated picture of somebody in the outfit. Only there when the page is served by the
// Flask server in server/, which marks the page; everything else works without it.
// In this order they are sent and numbered. The view as on the screen comes first: when it is sent, it is the picture the
// model is to make, from that angle and in that pose, and a model follows picture 1 most.
const PIC_VIEWS = [['screen', 'As on the screen', null], ['front', 'Front', 0], ['quarter', 'Turned a little', -0.45], ['side', 'Side', -PI / 2], ['back', 'Back', PI], ['head', 'Head, from four sides', null], ['upper', 'Upper part, without the body', null], ['lower', 'Lower part, without the body', null]];
const PIC_SCENES = {
  'Studio photo': 'An unretouched photograph in a photo studio, in front of the backdrop seen behind the mannequin in the pictures, with its colour and texture, in soft light. Full figure.',
  'Street': 'A photograph on a city street on a bright overcast day, the background a little out of focus. Full figure.',
  'Runway': 'A photograph of a fashion show: the person walks down the runway towards the camera, the audience in the dark on both sides.',
  'Beach': 'A photograph on a beach late in the afternoon, the low sun from the side and the sea behind. Full figure.',
  'Night': 'A photograph at night under neon signs, wet asphalt reflecting the colours. Full figure.',
  'Oil painting': 'An oil painting in the manner of a formal 19th century portrait, full length, in a dim interior.',
  'Dream': 'A surreal dream: the person floats above an endless chequered plain, and huge spools of thread drift in a pink sky.',
};
const OLD_STUDIO = ['A fashion photograph in a photo studio with a plain light grey background and soft light. Full figure.',   // kept from before: the backdrop was not asked for,
  'A fashion photograph in a photo studio, in front of the backdrop seen behind the mannequin in the pictures, with its colour and texture, in soft light. Full figure.'];   // and "a fashion photograph" called up a slim fashion model
// Who the model is asked to show: as the mannequin (Woman or Man in Model), chosen here, or left to the model.
const PIC_PEOPLE = [['auto', 'Auto'], ['woman', 'Woman'], ['man', 'Man'], ['other', 'Other'], ['', 'Leave out']];
const picPerson = () => PIC.person === 'auto' ? (SF.FORMS[S.form].sex === 'Man' ? 'man' : 'woman') : PIC.person;
const PIC = { person: 'auto', views: new Set(['front', 'quarter', 'head', 'upper', 'lower']), shots: {}, shotKey: '', made: [], on: -1, busy: 0, timer: 0, status: null };

// The choices on this page are kept in the browser: the views, the person, the scene, the model and the shape.
const PIC_KEY = 'sew-fantasy:picture:v1';
function picStored() { try { const o = JSON.parse(localStorage.getItem(PIC_KEY) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function picKeep() {
  const o = picStored(); o.views = [...PIC.views]; o.person = PIC.person; o.scene = $('picScene').value;
  if ($('picModel').value) o.model = $('picModel').value; if ($('picAspect').value) o.aspect = $('picAspect').value;   // not while the server has yet to list them
  try { localStorage.setItem(PIC_KEY, JSON.stringify(o)); } catch (e) { /* no storage */ }
}

// What the figure wears, in words, for what a picture leaves open: which cloth it is, and the shoes.
// A colour in words as well as its code: image models read "#3f6b4f" as little more than a string, "dark green" they follow.
function colourWords(hex, isHair) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;   // as the colour is written, not in linear light
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), h = d === 0 ? 0 : (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  if (isHair && s < 0.25) return l < 0.12 ? 'black' : l < 0.3 ? 'very dark brown' : l < 0.6 ? 'grey' : l < 0.82 ? 'silver grey' : 'white';
  if (isHair && h >= 12 && h < 55 && s >= 0.2 && !(s > 0.8 && l > 0.4)) return l < 0.14 ? 'very dark brown' : l < 0.3 ? 'dark brown' : l < 0.4 || (l < 0.45 && h < 28) ? (h < 25 && s > 0.45 ? 'auburn' : 'brown') : h >= 28 ? (l < 0.52 ? 'dark blonde' : l < 0.8 ? 'golden blonde' : 'pale blonde') : l < 0.6 ? (h < 28 && s > 0.5 ? 'copper red' : 'light brown') : 'strawberry blonde';   /* a very bright colour is dyed: said as it is */
  if (isHair && (h < 12 || h >= 345) && s >= 0.35 && l < 0.5) return l < 0.25 ? 'deep red-brown' : 'red';
  if (l < 0.1) return 'black';
  if (l > 0.93 && s < 0.5) return 'white';
  if (s < 0.12 || (l > 0.85 && s < 0.2)) return l > 0.82 ? 'off-white' : l > 0.65 ? 'light grey' : l > 0.4 ? 'grey' : l > 0.2 ? 'dark grey' : 'charcoal';
  let n = h < 12 || h >= 345 ? 'red' : h < 40 ? 'orange' : h < 64 ? 'yellow' : h < 85 ? 'yellow-green' : h < 160 ? 'green' : h < 190 ? 'teal' : h < 205 ? 'turquoise' : h < 250 ? 'blue' : h < 285 ? 'purple' : h < 320 ? 'magenta' : 'pink';
  if (l > 0.88 && h >= 20 && h < 65) n = 'ivory';
  else if (n === 'orange' && l < 0.45) n = h < 24 && s >= 0.5 && l >= 0.3 ? 'rust' : 'brown';
  else if (n === 'orange' && s < 0.55 && l < 0.66) n = 'camel';
  else if (n === 'orange' && s < 0.45 && l >= 0.6) n = 'beige';
  else if (n === 'orange' && l > 0.6) n = h < 17 ? 'salmon pink' : 'peach';
  else if (n === 'yellow' && l < 0.4) n = 'olive';
  else if (n === 'yellow' && l < 0.6 && s < 0.7) n = 'mustard yellow';
  else if (n === 'teal' && l > 0.5) n = 'turquoise';
  else if (n === 'yellow' && s < 0.45 && l > 0.6) n = 'cream';
  else if (n === 'red' && l > 0.68) n = 'pink';
  else if (n === 'red' && l < 0.3) n = 'burgundy';
  else if (n === 'blue' && l < 0.25) n = 'navy blue';
  else if (n === 'purple' && l > 0.7) n = 'lilac';
  const tone = ['ivory', 'camel', 'peach', 'salmon pink', 'beige', 'cream', 'lilac', 'burgundy', 'navy blue', 'brown', 'olive', 'mustard yellow', 'turquoise'].includes(n) ? '' : l > 0.8 ? 'pale ' : l > 0.64 ? 'light ' : l < 0.22 ? 'very dark ' : l < 0.34 ? 'dark ' : '';
  return (s < 0.18 && !['ivory', 'camel', 'beige', 'cream', 'brown', 'olive'].includes(n) ? 'greyish ' : '') + tone + n;
}
const colourOf = (hex, isHair) => `${colourWords(hex, isHair)} (${hex})`;
// The garment's name says the cloth and the colour it was designed in ("Peach satin bridesmaid dress"). Once its main cloth
// is another, those words are left out of it: a model told "peach satin" makes it peach satin whatever the views show.
const NAME_WORDS = new Set(('black white ivory cream ecru off-white beige camel tan khaki brown chocolate rust red scarlet crimson burgundy wine maroon cherry ' +
  'pink rose blush coral peach salmon orange apricot mustard yellow gold golden lemon olive lime green emerald mint sage teal turquoise aqua cyan sky blue ' +
  'navy cobalt royal indigo mid-blue light-blue dark-blue lavender lilac violet purple plum mauve magenta fuchsia grey gray charcoal silver stone sand nude ' +
  'bronze copper pastel neon multicoloured multicolour rainbow light dark pale bright deep blonde blond auburn ginger brunette two-tone').split(' '));
const withoutWords = (name, drop) => name.split(/(\s+|,)/).filter(w => !drop.has(w.toLowerCase())).join('').replace(/\s+/g, ' ').replace(/\s+,/g, ',').replace(/^[\s,-]+|[\s,-]+$/g, '').replace(/,\s*,/g, ',');
function hairColour() {
  const H = S.hair, one = colourOf(H.c1, true), two = colourOf(H.c2, true);
  return H.mix === 'streaks' ? `${one} with streaks of ${two}` : H.mix === 'tips' ? `${one}, ${two} at the tips` : H.mix === 'split' ? `half ${one} and half ${two}, parted down the middle` : one;
}
function garmentWords() {
  const G = SF.GARMENTS[S.garment], main = fabOf(garment.pieces.reduce((a, p) => (a.n[fabKey(fabOf(p.id))] = (a.n[fabKey(fabOf(p.id))] || 0) + 1) > a.best[1] ? { n: a.n, best: [p.id, a.n[fabKey(fabOf(p.id))]] } : a, { n: {}, best: [null, 0] }).best[0]);
  if (!main || (main.cloth === G.cloth && main.print === G.print && main.colour.toLowerCase() === G.colour.toLowerCase())) return G.name;
  const drop = new Set(NAME_WORDS); for (const t of [SF.CLOTHS[G.cloth], SF.PRINTS[G.print]]) if (t) for (const w of t.name.toLowerCase().split(/[\s,()]+/)) if (w.length > 3) drop.add(w);
  const out = withoutWords(G.name, drop);
  return out ? out[0].toUpperCase() + out.slice(1) + ' (made in other cloth and colours than its design: as below and as in the pictures)' : 'The garment in the pictures';
}
// Whether the garment is cut alike on both sides, and where it is not, how: a one-legged catsuit has its left leg to the
// ankle and its right one to the top of the thigh, which a model made into two long legs. Pieces in pairs, "…, left" and
// "…, right", are compared: a piece on one side only, a leg by where it ends and a sleeve by its area (the same however the
// figure is posed). Left and right are the wearer's.
function pieceArea(p) {
  const W = p.nu + 1, P = p.pos, at = k => [P[3 * k], P[3 * k + 1], P[3 * k + 2]]; let a = 0;
  const tri = (A, B, C) => { const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]]; return 0.5 * Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); };
  for (let j = 0; j < p.nv; j++) for (let i = 0; i < p.nu; i++) { const k = j * W + i, A = at(k), B = at(k + 1), C = at(k + W), D = at(k + W + 1); a += tri(A, B, D) + tri(A, D, C); }
  return a;
}
function sidesText() {
  const byName = new Map(); for (const p of garment.pieces) { const m = /^(.*?),? (left|right)$/i.exec(p.name || ''); if (!m || p.spec.ribbon) continue; const k = m[1].replace(/^.*:\s*/, '').toLowerCase(); if (!byName.has(k)) byName.set(k, {}); byName.get(k)[m[2].toLowerCase()] = p; }
  if (!byName.size) return '';
  const y = body.y, low = p => { let v = Infinity; for (let k = 1; k < p.pos.length; k += 3) v = Math.min(v, p.pos[k]); return v; };
  const end = v => v <= y.ankle + 5 ? 'down to the ankle' : v <= y.calf + 3 ? 'to the calf' : v <= y.knee + 4 ? 'to the knee' : v <= body.yMidThigh + 4 ? 'to mid-thigh' : 'only to the top of the thigh';
  const odd = [];
  for (const [k, { left: L, right: R }] of byName) {
    if (!L || !R) { odd.push(`the ${k} is only on the wearer's ${L ? 'left' : 'right'}`); continue; }
    // only the lengths a model gets wrong: of a leg, by where it ends, and of a sleeve, by its area (pieces cut off the side
    // seams, as a flounce's, differ in size and are still alike on both sides)
    if (/\bleg\b/.test(k) && Math.abs(low(L) - low(R)) > 6) odd.push(`the wearer's left leg ${end(low(L))}, the right ${end(low(R))}`);
    else if (/\bsleeve\b/.test(k) && !/\brib\b|\bband\b|\bcuff\b/.test(k)) { const aL = pieceArea(L), aR = pieceArea(R); if (Math.max(aL, aR) > 1.5 * Math.min(aL, aR)) odd.push(`the sleeve on the wearer's ${aL < aR ? 'left' : 'right'} is much shorter than the other`); }
  }
  const said = [...new Set(odd)];
  return said.length ? `Not cut alike on both sides: ${said.join('; ')} (the wearer's left is on the right in a picture from the front).` : 'Cut alike on both sides.';
}
// The chosen garment, or under asGarment another garment of the look: its name, how its sides differ, its cloths.
function garmentText() {
  const groups = new Map(); for (const p of garment.pieces) if (p.spec.kind !== 'zip') { const f = fabOf(p.id), k = fabKey(f); if (!groups.has(k)) groups.set(k, { f, n: [] }); groups.get(k).n.push(p.name); }
  const all = [...groups.values()].sort((a, b) => b.n.length - a.n.length);
  const cloth = ({ f, n }) => { const C = SF.CLOTHS[f.cloth], P = SF.PRINTS[f.print], names = [...new Set(n.map(x => (n.includes(x.replace(/(left|right)$/, m => m === 'left' ? 'right' : 'left')) ? x.replace(/,? (left|right)$/, '') : x.replace(/,? (left|right)$/, " on the wearer's $1")).replace(/, /g, ' ').toLowerCase()))];   /* a side is said only where the other side is in another cloth */ return `${(C ? C.name : f.cloth).toLowerCase()}, ${P ? P.name.toLowerCase() : f.print}, colour ${colourOf(f.colour)}${all.length > 1 ? ` (${names.slice(0, 5).join(', ')}${names.length > 5 ? ' and more' : ''})` : ''}`; };
  const sides = sidesText();
  return `${garmentWords()}.${sides ? ' ' + sides : ''} Cloth: ${all.slice(0, 8).map(cloth).join('; ')}.`;
}
// What the figure wears: with a look of several garments, each of them from the inside out, by its place in the look.
const SLOT_WORDS = { whole: 'Worn', bottom: 'Below', top: 'Above', over: 'Over them' };
function outfitText() {
  const worn = S.look && lookShown() ? SF.lookWorn(S.look) : [];
  const clothes = worn.length > 1 ? worn.map(([slot, rec]) => { const x = sideGarments.find(y => y.slot === slot && y.garment && y.garment.id === rec.garment);
    const t = slot === S.look.chosen ? garmentText() : x ? asGarment(x, x.rec, garmentText) : SF.GARMENTS[rec.garment].name + '.'; return `${SLOT_WORDS[slot]}: ${t}`; }).join(' ') : garmentText();
  const hair = SF.HAIR_STYLES[S.hair.style], shoe = SHOES[S.shoe], hat = HEADWEAR[S.hat], gl = GLASSES[S.glasses], lp = LIPSTICKS[S.lips], hidesMouth = hat && S.hat !== 'none' && hat.cover;   /* the face covers all hide the mouth */
  return `${clothes} Shoes: ${shoe && S.shoe !== 'none' ? shoe.name.toLowerCase() : 'none, barefoot'}.${hat && S.hat !== 'none' ? ` On the head: ${hat.name.toLowerCase()}.` : ''}${gl && S.glasses !== 'none' && !(hat && hat.noGlasses) ? ` Glasses: ${gl.name.toLowerCase()}.` : ''}${lp && lp.c && !hidesMouth ? ` Lipstick: ${lp.name.replace(/ lipstick/i, '').toLowerCase()}${S.lipC && S.lipC.toLowerCase() !== lp.c ? `, shade ${colourOf(S.lipC)}` : ''}.` : ''}${[[EYES, 'eyes', 'eyeC', 'Eyes', 'iris'], [EYEBROWS, 'brows', 'browC', 'Eyebrows', 'colour'], [EYESHADOWS, 'shadow', 'shadowC', 'Eyeshadow', 'colour'], [EYELINERS, 'liner', 'linerC', 'Eyeliner', 'colour'], [CHEEKS, 'cheeks', 'cheekC', 'Blush and contour', 'colour'], [FACE_DETAILS, 'details', 'detailC', 'On the face', 'colour'], [BEARDS, 'beard', 'beardC', 'Facial hair (painted)', 'colour'], [EARRINGS, 'earrings', 'earringC', 'Earrings', 'colour'], [PIERCINGS, 'piercings', 'piercingC', 'Piercings', 'colour'], [NECKLACES, 'necklace', 'necklaceC', 'Necklace', 'colour'], [NAVELS, 'navel', 'navelC', 'In the navel', 'colour'], [SCARVES, 'scarf', 'scarfC', 'Round the neck', 'colour'], [GLOVES, 'gloves', 'gloveC', 'Gloves', 'colour'], [BELTS, 'belt', 'beltC', 'Belt', 'colour'], [SOCKS, 'socks', 'sockC', 'Socks', 'colour'], [BRACELETS, 'bracelet', 'braceletC', 'On the wrist', 'colour']].map(([T, k, c, label, cl]) => T[S[k]] && S[k] !== 'none' && !(hat && S.hat === 'helmet') ? ` ${label}: ${T[S[k]].name.toLowerCase()}${S[c] ? `, ${cl} ${colourOf(S[c])}` : ''}.` : '').join('')}${NAILS[S.nails] && S.nails !== 'none' ? ` Nails: ${NAILS[S.nails].name.toLowerCase()}${S.nailC ? `, colour ${colourOf(S.nailC)}` : ''}, ${(NAIL_SHAPES[S.nailShape] || NAIL_SHAPES.oval).name.toLowerCase()}, ${S.nailLen} mm past the fingertip.` : ''}${TOENAILS[S.toeNails] && S.toeNails !== 'none' && !(SHOES[S.shoe] && SHOES[S.shoe].kind === 'boot') ? ` Toenails: ${TOENAILS[S.toeNails].name.toLowerCase()}${S.toeNailC ? `, colour ${colourOf(S.toeNailC)}` : ''}, ${(NAIL_SHAPES[S.toeNailShape] || NAIL_SHAPES.square).name.toLowerCase()}, ${S.toeNailLen} mm past the toe.` : ''} Hair: ${hair && S.hair.style !== 'none' ? `${withoutWords(hair.name, NAME_WORDS).toLowerCase() || 'as shown'}, ${hairColour()}` : 'none shown; choose hair that suits the outfit'}.`;
}

// The figure's body in numbers and words, so that the picture keeps its size and build: image models tend to slim a full
// figure into a fashion model's (and to trim or add muscle), and the views alone do not stop them. The build follows the
// waist as a share of the height; the shape compares bust, waist and hips.
const TAU_ = 2 * PI;
function bodyBuild() {
  const M = body.M, man = SF.FORMS[S.form].sex === 'Man', h = M.height, r = M.waist / h;
  const muscled = M.chest - M.waist >= (man ? 32 : 40) || M.upperArm >= Math.max(man ? 42 : 36, body.armBaseG + 4);   /* an upper arm well over what goes with the chest */
  const build = muscled && r < 0.52 ? "a bodybuilder's build, broad and very muscular" : (r >= 0.59 ? 'plus-size, with a full, heavy figure' : r >= 0.52 ? 'full-figured, heavier than average' : r >= 0.44 ? 'of average build' : r >= 0.38 ? 'slim' : 'very slim') + (muscled ? ', and very muscular' : '');
  const tall = h >= 200 ? 'very tall' : h >= (man ? 188 : 178) ? 'tall' : h <= (man ? 166 : 157) ? 'petite' : '';
  // the clothing size the figure would buy: image models know what a size 54 looks like better than a girth in cm. A woman's
  // by EN 13402 (size 38 for bust 88 and hips 96, a size more for each 4 cm up to 46 and each 6 cm above), the larger of the
  // two; a man's jacket is half the chest, and in the US the chest in inches
  const eu = (g, base) => { const d = g - base; return d <= 16 ? 38 + d / 2 : 46 + (d - 16) / 3; };
  const size = man ? `about EU size ${2 * Math.round(M.chest / 4)} (US jacket ${Math.round(M.chest / 2.54)})` : (n => `about EU size ${n} (US ${n - 30}${n - 30 >= 14 ? 'W' : ''})`)(Math.max(32, 2 * Math.round(Math.max(eu(M.chest, 88), eu(M.hip, 96)) / 2)));
  return { M, man, h, r, muscled, build, tall, size };
}
// The build in a few words, for the first line of the prompt: "a woman, plus-size, about EU size 54 (US 24W)".
const buildText = () => {
  const { man, r, muscled, tall, size } = bodyBuild();
  const word = muscled && r < 0.52 ? "very muscular, with a bodybuilder's build" : (r >= 0.59 ? 'plus-size' : r >= 0.52 ? 'full-figured and heavier-set' : r >= 0.44 ? 'of average build' : r >= 0.38 ? 'slim' : 'very slim') + (muscled ? ' and very muscular' : '');
  return [tall, word, size].filter(Boolean).join(', ');
};
// The colour of the skin in words, when the mannequin's finish is a flesh tone: "deep brown skin". Without it a model gave a
// deep brown mannequin fair skin every time; with these words in the first line the skin came out brown every time (three
// pictures each, Seedream 5.0 Flash). Nothing for ivory, white, grey, black or metal: no skin is meant by those.
const skinText = () => {
  const K = S.skin; if (K.metal > 30) return '';
  const [r, g, b] = SF.hexRgb(K.c).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (d < 0.02 || mx !== r) return ''; const sat = d / (1 - Math.abs(2 * l - 1)), hue = 60 * (((g - b) / d + 6) % 6);
  if (sat < 0.3 || hue < 5 || hue > 45) return '';   // matt ivory is at 0.21, the palest flesh tone at 0.58
  return (l >= 0.74 ? 'fair' : l >= 0.52 ? 'tan' : l >= 0.32 ? 'brown' : l >= 0.15 ? 'deep brown' : 'very dark brown') + ' skin';
};
function figureText() {
  const { M, man, h, r, muscled, build, tall } = bodyBuild(), cm = v => `${Math.round(v)} cm`;
  const hourglass = Math.abs(M.chest - M.hip) <= 6 && Math.min(M.chest, M.hip) - M.waist >= 24;
  const shape = hourglass ? 'an hourglass shape: a narrow waist, with bust and hips of about the same girth' : M.hip - M.chest >= 8 ? 'fuller at the hips than at the bust' : M.waist >= Math.min(M.chest, M.hip) - 6 ? 'carrying weight round the middle, with little or no waist' : M.chest - M.hip >= 8 ? 'broader at the chest than at the hips' : '';
  const neck = M.neckG || 2 * PI * body.neckR, thigh = body.legGirth(body.yMidThigh);
  const girths = [[man ? 'chest' : 'bust', M.chest], ['waist', M.waist], ['hips', M.hip], ['thigh', thigh], ['upper arm', M.upperArmG || Math.abs(M.upperArm - body.armBaseG) >= 1 ? M.upperArm : 0], ['neck', neck]].filter(g => g[1] > 0);
  // What the models slim most, said for this body: the neck, the jaw and the chin; the waist; the space between the thighs
  // (measured at mid-thigh, where on every figure they nearly touch: models open a gap there)
  let gap = Infinity; for (let i = 0; i < 48; i++) gap = Math.min(gap, Math.abs(body.leg(1, TAU_ * i / 48, body.yMidThigh)[0])); gap *= 2;
  const full = r >= 0.52 && !muscled, inCurve = Math.min(M.chest, M.hip) - M.waist;
  const traits = [
    muscled && neck >= (man ? 44 : 38) ? 'a thick, muscular neck' : full ? `a full, soft neck${r >= 0.59 ? ` about as wide as the face (${Math.round(neck)} cm round), running down from the jaw with no narrowing; a round, full face with soft cheeks; a soft, rounded jawline and a double chin, a soft fold of flesh under the chin` : ', a soft, rounded jawline and a full chin'}` : neck >= (man ? 43 : 39) ? 'a full neck' : '',
    !full || hourglass ? '' : inCurve < 12 ? 'a straight, thick middle with no waist curving in' : man ? 'a thick middle' : inCurve < 24 ? 'a thick waist that curves in only a little, not a carved hourglass' : '',
    full && M.hip / h >= 0.7 ? 'wide, heavy hips' : '',
    full ? 'full, heavy upper arms' : '',
    gap < 6 && full && thigh >= (man ? 62 : 60) ? `full, heavy thighs (${Math.round(thigh)} cm round) whose insides touch and press together from the crotch down to above the knee: no space at all between them, and full outer hips and seat` :
    gap < 6 ? `${thigh >= (man ? 62 : 60) ? 'full ' : ''}thighs that nearly touch at mid-thigh (about ${Math.max(1, Math.round(gap))} cm apart there), with no wider gap between them` : `thighs about ${Math.round(gap)} cm apart at mid-thigh`,
  ].filter(Boolean);
  return `${cm(h)} tall${tall ? ` (${tall} for a ${man ? 'man' : 'woman'})` : ''}; ${build}${shape ? '; ' + shape : ''}. ${traits.length ? traits.join('; ').replace(/^./, c => c.toUpperCase()) + '. ' : ''}Girths: ${girths.map(([k, v]) => `${k} ${cm(v)}`).join(', ')}. Shoulders ${cm(M.shoulder)} across, inside leg ${cm(M.inseam)}.`;
}

// The views that are sent: the whole figure, never the dress form on its stand or the x-ray. They are lit softly, as with a
// reflector in front and a light floor: the screen's light from above leaves the underside of the nose and the hollow
// under the lower lip dark, which an image model takes for a moustache and a beard.
// The head from four sides on one sheet, 2 × 2: the front, its left side, the back and its right side. It is taken without
// the garment and without a hat, so that the hair can be seen: under a hood it is tucked away, and the views of the whole
// figure then say nothing of it. For that the figure is built again for a moment as if nothing were worn.
const HEAD_SIDES = [0, -PI / 2, PI, PI / 2];
function headSheet(lamp, N = 512) {
  const C = document.createElement('canvas'); C.width = C.height = 2 * N; const g = C.getContext('2d');
  const g0 = garment, hat = S.hat, shown = cloth.visible, rot = turnG.rotation.y;
  try {
    garment = null; S.hat = 'none'; lookHidden++; showLook(); buildFigure(); cloth.visible = false;   // nor the rest of the look
    const head = figure.children.find(o => o.userData.head); turnG.rotation.y = 0; turnG.updateMatrixWorld();
    // sized by the head itself (its first part, the head with its ears), and up to the top of the hair: of what is on the head
    // (a mullet's cap reaches the shoulders, so that is no measure) and of the loose locks hanging from it, but not far above it
    const hb = new THREE.Box3().setFromObject(head.children[0]), hh = hb.max.y - hb.min.y, L = figure.children.find(o => o.userData.locks);
    const hair = Math.max(new THREE.Box3().setFromObject(head).max.y, L ? new THREE.Box3().setFromObject(L).max.y : -Infinity);
    const top = Math.min(Math.max(hb.max.y, hair), hb.max.y + 0.8 * hh) + 4, span = 2.3 * hh, y = top - span / 2;
    const d = span / 2 / Math.tan(camera.fov * PI / 360) * 1.04;
    lamp.position.set(0, y + 0.4 * span, d * 1.6); lamp.target.position.set(0, y, 0); lamp.target.updateMatrixWorld();
    HEAD_SIDES.forEach((a, i) => exportURL(N, N, 'image/png', a, { y, d, draw: cv => g.drawImage(cv, (i % 2) * N, Math.floor(i / 2) * N, N, N) }));
    return C.toDataURL('image/jpeg', 0.9);
  } finally { garment = g0; S.hat = hat; turnG.rotation.y = rot; lookHidden--; buildFigure(); showLook(); cloth.visible = shown; }   // the figure as it was: what the garment changes in it is in buildFigure (the pieces themselves were not touched)
}
// A view of the whole figure cut close round it, with a margin of 4 % and its backdrop: what the model is to look at is the
// figure, not the studio round it. Drawn large, as the figure fills only part of the frame, once on nothing to find where
// the figure is, and once in the studio, from which that part is taken.
function tightShot(rot, W = 1200, H = 1600) {
  let box = null, out = '';
  exportURL(W, H, 'image/png', rot, { clear: true, draw: cv => { box = alphaBox(cv).box; } });
  exportURL(W, H, 'image/jpeg', rot, { draw: cv => {
    const b = box || { x0: 0, y0: 0, x1: W - 1, y1: H - 1 }, m = Math.round(0.04 * Math.max(b.x1 - b.x0, b.y1 - b.y0));
    const x0 = Math.max(0, b.x0 - m), y0 = Math.max(0, b.y0 - m), w = Math.min(W, b.x1 + m + 1) - x0, h = Math.min(H, b.y1 + m + 1) - y0, c = document.createElement('canvas');
    c.width = w; c.height = h; c.getContext('2d').drawImage(cv, x0, y0, w, h, 0, 0, w, h); out = c.toDataURL('image/jpeg', 0.9);
  } });
  return out;
}
// The outfit alone, without the body, on nothing (a PNG that is transparent round it): its upper part or its lower part,
// from the front and from the back side by side. With nobody in it the cut and the cloth of each piece are seen whole,
// where on the figure the arms, the hair and the pose hide some of them. Cut at the height of the waist as it is drawn,
// a little below it for the upper part and a little above for the lower, but what is on the arms, the sleeves, cuffs and
// gloves, belongs to the upper part whole, however low the arms hang: which piece is seen where is drawn once more, each
// piece in one flat colour, red on the arms and green elsewhere. null when the outfit has nothing in that part but the
// band where the two meet: jeans have no upper part.
const CLOTH_GAP = 0.04, ID_ARM = new THREE.MeshBasicMaterial({ color: '#ff0000' }), ID_REST = new THREE.MeshBasicMaterial({ color: '#00ff00' });
// Which pieces are on the arms: those named a sleeve or a glove, and those most of which lie nearest the skin of an arm or a
// hand (each piece's points go with the skin they lie nearest). Measured from the cloth to its own skin, not to a line along the arm: arms folded
// over the chest lie as close to the bodice as to the sleeves, and a sleeve is still nearer its own arm. The skin is the
// figure as it is drawn, posed; a part of it is an arm's when most of its points are about as far from the arm's line as the
// arm is thick, past the shoulder, or near the hand.
function armPieces() {
  const L = body.armLen, hand = typeof body.handLen === 'number' ? body.handLen : 18;
  const arms = [1, -1].map(sgn => {
    const line = Array.from({ length: 20 }, (_, k) => { const t = L * (0.12 + 0.88 * k / 19); return [body.armFrame(sgn, t).c, 1.25 * body.armR(t) + 1.5]; });
    const w = body.armFrame(sgn, L).c, e = body.armFrame(sgn, L - 6).c, n = Math.hypot(w[0] - e[0], w[1] - e[1], w[2] - e[2]) || 1;
    for (let k = 1; k <= 6; k++) line.push([[0, 1, 2].map(i => w[i] + (w[i] - e[i]) / n * hand * k / 6), 6]);   // the hand, on along the forearm's way, however its fingers curl
    return line;
  });
  const onArm = (x, y, z) => arms.some(line => line.some(([c, r]) => (x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 < r * r));
  const toLocal = new THREE.Matrix4().copy(turnG.matrixWorld).invert(), v = new THREE.Vector3(), C = 3, cells = new Map(), cell = (a, b, c) => `${a},${b},${c}`;
  figure.updateMatrixWorld(true);
  figure.traverse(o => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    for (let q = o; q && q !== figure; q = q.parent) if (q.userData.floor || q.userData.bone || q.userData.head || q.userData.locks || q.visible === false) return;
    // a part of the skin is an arm's (the arm, its join to the shoulder, the hand) when most of it is: point by point, the chest
    // under a folded forearm would be too
    const P = o.geometry.attributes.position, step = Math.max(1, Math.floor(P.count / 3000)), m = new THREE.Matrix4().multiplyMatrices(toLocal, o.matrixWorld), pts = [];
    for (let k = 0; k < P.count; k += step) { v.fromBufferAttribute(P, k).applyMatrix4(m); pts.push([v.x, v.y, v.z]); }
    const isArm = pts.filter(q => onArm(...q)).length > 0.5 * pts.length;
    for (const q of pts) { const id = cell(Math.floor(q[0] / C), Math.floor(q[1] / C), Math.floor(q[2] / C)); if (!cells.has(id)) cells.set(id, []); cells.get(id).push([...q, isArm]); }
  });
  // the skin nearest a point: looked for in shells of cells round it, until one is found no farther than the shells searched
  const nearest = (x, y, z) => {
    const cx = Math.floor(x / C), cy = Math.floor(y / C), cz = Math.floor(z / C); let best = null, bd = Infinity;
    for (let R = 0; R <= 8; R++) {
      for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let c = -R; c <= R; c++) {
        if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) !== R) continue;
        const list = cells.get(cell(cx + a, cy + b, cz + c)); if (list) for (const q of list) { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2; if (d < bd) { bd = d; best = q; } }
      }
      if (best && Math.sqrt(bd) <= R * C) return best;
    }
    return best;
  };
  const out = new Set();
  for (const p of garment.pieces) {
    // by its name too: a loose sleeve bent down to the knees lies nearer the legs. A zip only by its name: one down the side
    // seam lies nearest the arm hanging beside it
    const nm = (p.name || '').toLowerCase(); if (/\b(sleeve|glove|mitten)s?\b/.test(nm) && !/chest/.test(nm)) { out.add(p.id); continue; }
    if (p.spec.kind === 'zip' && !/\b(arm|forearm)\b/.test(nm)) continue;
    const P = p.pos, n = P.length / 3, step = Math.max(1, Math.floor(n / 300)); let arm = 0, all = 0;
    for (let k = 0; k < n; k += step) { const q = nearest(P[3 * k], P[3 * k + 1], P[3 * k + 2]); if (!q) continue; all++; if (q[3]) arm++; }
    if (all && arm > 0.5 * all) out.add(p.id);
  }
  return out;
}
function clothSheet(part, W = 1200, H = 1600) {
  const got = [], arm = armPieces(), shown = figure.visible;
  try {
    figure.visible = false;
    for (const rot of [0, PI]) {
      let F = null, r = 0;
      exportURL(W, H, 'image/png', rot, { clear: true, draw: cv => { F = alphaBox(cv).c; r = Math.round((1 - new THREE.Vector3(0, body.y.waist, 0).project(camera).y) / 2 * H); } });
      const swapped = [];
      // what goes with a piece (a sleeve's lining, added after it) takes its colour; a stitch line is left out, and goes with
      // the piece round it below
      let last = null;
      for (const o of cloth.children) {
        if (o.userData.piece && o.isMesh) { last = arm.has(o.userData.piece) ? ID_ARM : ID_REST; swapped.push([o, o.material, o.visible]); o.material = last; }
        else if (o.isLineSegments2 || o.type === 'LineSegments2' || !last) { if (o.visible) { swapped.push([o, null, true]); o.visible = false; } }
        else o.traverse(m => { if (m.isMesh) { swapped.push([m, m.material, m.visible]); m.material = last; } });
      }
      let I = null;
      try { exportURL(W, H, 'image/png', rot, { clear: true, draw: cv => { I = alphaBox(cv).c; } }); }
      finally { for (const [o, m, v] of swapped) { if (m) o.material = m; o.visible = v; } }
      const o = Math.round(0.03 * H), g = F.getContext('2d'), img = g.getImageData(0, 0, W, H), d = img.data, id = I.getContext('2d').getImageData(0, 0, W, H).data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = 4 * (y * W + x); if (!d[i + 3]) continue;
        // what is not a piece (a stitch line, a button) goes with the piece it lies on, the nearest one drawn round it
        let j = i; if (!id[i + 3]) for (let q = 1; q <= 8 && !id[j + 3]; q++) for (let dy = -q; dy <= q && !id[j + 3]; dy++) for (let dx = -q; dx <= q; dx++) { const yy = y + dy, xx = x + dx; if (yy < 0 || yy >= H || xx < 0 || xx >= W) continue; const k = 4 * (yy * W + xx); if (id[k + 3]) { j = k; break; } }
        const onA = id[j + 3] > 0 && id[j] > id[j + 1], keep = part === 'upper' ? onA || y <= r + o : !onA && y >= r - o;
        if (!keep) d[i + 3] = 0;
      }
      g.putImageData(img, 0, 0);
      const { box } = alphaBox(F); if (box && box.y1 - box.y0 > 3 * o) got.push({ c: F, box });
    }
  } finally { figure.visible = shown; }
  if (got.length < 2) return null;
  const y0 = Math.min(...got.map(g => g.box.y0)), y1 = Math.max(...got.map(g => g.box.y1)), ws = got.map(g => g.box.x1 - g.box.x0 + 1);
  const m = Math.round(CLOTH_GAP * Math.max(y1 - y0, ...ws)), C = document.createElement('canvas'); C.width = ws[0] + ws[1] + 3 * m; C.height = y1 - y0 + 1 + 2 * m;
  const g = C.getContext('2d'); let x = m;
  got.forEach(({ c, box }, i) => { g.drawImage(c, box.x0, y0, ws[i], y1 - y0 + 1, x, m, ws[i], y1 - y0 + 1); x += ws[i] + m; });
  const k = Math.min(1, 1400 / Math.max(C.width, C.height)); if (k === 1) return C.toDataURL('image/png');
  const D = document.createElement('canvas'); D.width = Math.round(C.width * k); D.height = Math.round(C.height * k); D.getContext('2d').drawImage(C, 0, 0, D.width, D.height); return D.toDataURL('image/png');
}
function picShot(id, W = 768, H = 1024) {
  const keep = [S.mode, S.xray], swap = S.mode === 'stand' || S.xray, ground = hemi.groundColor.clone(), h = body.M.height;
  const lamp = PIC.lamp;
  if (id === 'screen') lamp.position.copy(camera.position).y -= 0.15 * h; else lamp.position.set(0, 0.5 * h, 2.4 * h);   // the views turn the figure in front of a camera that stays put
  lamp.target.position.set(0, 0.62 * h, 0); lamp.target.updateMatrixWorld();
  try {
    hemi.groundColor.set('#a8a096'); lamp.intensity = 0.9;
    if (swap) { S.mode = 'figure'; S.xray = false; needBody = true; }
    settle(); if (swap) render();
    if (id === 'screen') setGround(camera, true);   /* as the Finished view shows it, in the studio: the Picture tab itself draws the scene with no backdrop, and what was drawn last decided which one came out */
    return id === 'head' ? headSheet(lamp) : id === 'upper' || id === 'lower' ? clothSheet(id) : id === 'screen' ? viewURL('image/jpeg', 1600) : tightShot(PIC_VIEWS.find(v => v[0] === id)[2]);
  } finally { hemi.groundColor.copy(ground); lamp.intensity = 0; if (swap) { [S.mode, S.xray] = keep; needBody = true; settle(); } }
}
function picShots() {
  const key = galKey() + JSON.stringify([S.hair, S.headTurn, S.headNod, S.skin, S.backdrop, S.hat, S.glasses, S.earrings, S.lips, S.lipC, S.eyes, S.brows, camera.position.toArray(), controls.target.toArray()]);
  if (PIC.shotKey !== key) PIC.shots = {}; PIC.shotKey = key;
  for (const [id] of PIC_VIEWS) if (PIC.views.has(id) && !(id in PIC.shots)) PIC.shots[id] = picShot(id);   // null: nothing to show (no upper part)
}

function initPicture() {
  if (!SERVER) return;
  $('picTab').hidden = false;
  const o = picStored();
  if (Array.isArray(o.views)) PIC.views = new Set(o.views.filter(v => PIC_VIEWS.some(w => w[0] === v)));
  if (PIC_PEOPLE.some(p => p[0] === o.person)) PIC.person = o.person;
  PIC.lamp = new THREE.DirectionalLight('#fff4e2', 0); scene.add(PIC.lamp, PIC.lamp.target);   // always there, dark but for the views, so no shader is rebuilt for them
  for (const [id, name] of PIC_VIEWS) { const l = document.createElement('label'), c = document.createElement('input'); l.className = 'ck'; c.type = 'checkbox'; c.checked = PIC.views.has(id); c.onchange = () => { if (c.checked) PIC.views.add(id); else PIC.views.delete(id); showPicture(); }; l.append(c, name); $('picViews').append(l); }
  for (const [name, text] of Object.entries(PIC_SCENES)) { const b = document.createElement('button'); b.textContent = name; b.onclick = () => { $('picScene').value = text; picPaint(); }; $('picScenes').append(b); }
  for (const [id, name] of PIC_PEOPLE) { const b = document.createElement('button'); b.textContent = name; b.dataset.p = id; b.onclick = () => { PIC.person = id; picPaint(); }; $('picPeople').append(b); }
  $('picScene').value = typeof o.scene === 'string' && o.scene.length <= 4000 && !OLD_STUDIO.includes(o.scene) ? o.scene : PIC_SCENES['Studio photo']; $('picScene').oninput = picPaint;
  $('picGo').onclick = picGo;
  $('picSave').onclick = () => { const m = PIC.made[PIC.on]; if (!m) return; const a = document.createElement('a'); a.href = 'pictures/' + m.file; a.download = `sew-fantasy-${m.file}`; document.body.appendChild(a); a.click(); a.remove(); };
  picLoad();
}
const picModel = () => PIC.status && PIC.status.models.find(m => m.id === $('picModel').value);
async function picLoad() {
  try {
    const st = await (await fetch('api/status')).json(); PIC.status = st;
    const fill = (el, list) => { el.innerHTML = ''; for (const [v, t] of list) { const o = document.createElement('option'); o.value = v; o.textContent = t; el.append(o); } };
    const M = $('picModel'); M.innerHTML = '';
    for (const [kind, label] of [['images', 'Fixed price for each picture'], ['chat', 'Paid by the token']]) { const g = document.createElement('optgroup'); g.label = label; for (const m of st.models.filter(q => q.kind === kind)) { const o = document.createElement('option'); o.value = m.id; o.textContent = m.name; g.append(o); } if (g.children.length) M.append(g); }
    const o = picStored(); M.value = st.models.some(m => m.id === o.model) ? o.model : st.models.length ? st.models[0].id : '';
    $('picAspect').onchange = picKeep;
    M.onchange = () => { const a = $('picAspect').value || o.aspect, m = picModel(); fill($('picAspect'), m ? [['screen', 'As on the screen'], ...m.aspects.map(x => [x, x])] : []); if (m && (a === 'screen' || m.aspects.includes(a))) $('picAspect').value = a; else if (m) $('picAspect').value = m.aspects[0]; picPaint(); };
    M.onchange();
    PIC.made = await (await fetch('api/pictures')).json(); if (PIC.on < 0 && PIC.made.length) PIC.on = 0;
  } catch (e) { PIC.status = null; picSay('The server does not answer. Is server/app.py still running?', true); }
  picPaint();
}
function picSay(text, bad) { $('picSay').textContent = text; $('picSay').className = bad ? 'bad' : ''; }
function showPicture() {
  if (!garment || !SERVER) return;
  try { picShots(); } catch (e) { console.warn(e); picSay('The views of the figure could not be drawn.', true); }
  $('picOutfit').textContent = outfitText(); $('picFigure').textContent = `${[buildText(), skinText() && 'with ' + skinText()].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase())}. ${figureText()}`;
  picPaint();
  if (!PIC.warm) { PIC.warm = true; setTimeout(() => { PIC.shotKey = ''; if (S.stage === 10) showPicture(); }, 900); }   // once more, in case the page was still starting up
}
// The shape "as on the screen": of the shapes the model makes, the one nearest the 3D view's, which is the shape of the
// view as on the screen; with it, the picture is also framed as that view is, when it is sent.
function picScreenAspect(list) {
  const v = renderer.getSize(new THREE.Vector2()), r = Math.log(v.x / v.y), d = a => { const [w, h] = a.split(':').map(Number); return Math.abs(Math.log(w / h) - r); };
  return list.length ? list.reduce((b, a) => d(a) < d(b) ? a : b) : '';
}
function picAspect() { const v = $('picAspect').value, m = picModel(); return v === 'screen' ? picScreenAspect(m ? m.aspects : []) : v; }
function picPaint() {
  const ids = PIC_VIEWS.filter(v => PIC.views.has(v[0])), sent = ids.filter(v => PIC.shots[v[0]] !== null); picKeep();
  $('picSent').innerHTML = ''; for (const [id, name] of ids) if (id in PIC.shots) { const f = document.createElement('figure'), im = new Image(), c = document.createElement('figcaption'); if (PIC.shots[id]) { im.src = PIC.shots[id]; im.alt = name; c.textContent = name; if (id === 'upper' || id === 'lower') im.className = 'bare'; f.append(im, c); } else { c.textContent = `${name}: the outfit has none, not sent`; c.className = 'none'; f.append(c); } $('picSent').append(f); }
  for (const b of $('picPeople').children) b.className = b.dataset.p === PIC.person ? 'on' : '';
  const who = picPerson(); $('picPersonNote').textContent = PIC.person === 'auto' ? `As the mannequin: the picture shows a ${who}.` : who === 'other' ? 'The picture shows a person who is neither a man nor a woman.' : who ? `The picture shows a ${who}.` : 'The model is not told, and decides by itself.';
  for (const b of $('picScenes').children) b.className = PIC_SCENES[b.textContent] === $('picScene').value ? 'on' : '';
  const so = $('picAspect').querySelector('option[value="screen"]'); if (so) so.textContent = `As on the screen, ${picScreenAspect(picModel() ? picModel().aspects : [])}`;
  const ready = PIC.status && PIC.status.key && sent.length && !PIC.busy; $('picGo').disabled = !ready;
  $('picGo').textContent = PIC.busy ? 'Waiting for the picture…' : 'Generate picture';
  const pm = picModel(), cents = pm && pm.price ? 100 * (pm.price.out + pm.price.view * sent.length) : 0;
  $('picCost').textContent = !pm ? '' : pm.price ? `About ${cents < 10 ? cents.toFixed(1) : Math.round(cents)} US cents for the picture${pm.price.view ? `, of which ${(100 * pm.price.view).toFixed(0)} for each view sent` : ''}.` : pm.kind === 'chat' ? 'The price depends on the answer: about 4 to 13 US cents, sometimes more.' : 'See openrouter.ai for this model\u2019s price.';
  // The page is joined anew for each request, the server's code is read when it starts: a server started before a change
  // to the views does not know a new one. An older server says nothing of its views: it knew these five.
  const knows = PIC.status && (PIC.status.views || ['front', 'quarter', 'side', 'back', 'screen']), stale = knows && ids.filter(v => !knows.includes(v[0])).map(v => v[1]);
  if (stale && stale.length) { $('picGo').disabled = true; picSay(`The server is older than this page and does not know the view ${stale.join(', ')}. Stop server/app.py and start it again, then reload the page.`, true); }
  else if (PIC.status && !PIC.status.key) picSay('There is no OpenRouter key yet. Copy .env.example to .env, put your key in it and start the server again.', true);
  else if (PIC.status && !sent.length) picSay('Choose at least one view.', true);
  else if (/^(Choose at least|The server is older)/.test($('picSay').textContent)) picSay('');
  const m = PIC.made[PIC.on]; $('picSave').hidden = !m; $('picNone').hidden = !!m; $('picBig').hidden = !m;
  if (m) { const src = 'pictures/' + m.file; if ($('picBig').getAttribute('src') !== src) $('picBig').src = src; }
  $('picBig').alt = m ? `Generated picture: ${m.title}` : '';
  $('picCap').textContent = m ? [m.title, m.model, m.made, `${m.seconds} s`, typeof m.cost === 'number' ? `$${m.cost.toFixed(3)}` : ''].filter(Boolean).join(' · ') : '';
  $('picPrompt').textContent = m ? m.prompt : ''; $('picPromptBox').hidden = !m;
  const strip = $('picStrip'); strip.innerHTML = '';
  if (PIC.made.length > 1) PIC.made.forEach((q, i) => { const b = document.createElement('button'), im = new Image(); im.src = 'pictures/' + q.file; im.loading = 'lazy'; im.alt = q.title; b.title = `${q.title}, ${q.made}`; b.className = i === PIC.on ? 'on' : ''; b.onclick = () => { PIC.on = i; picPaint(); $('pic').scrollTop = 0; }; b.append(im); strip.append(b); });
}
async function picGo() {
  if (PIC.busy) return;
  picShots(); const ids = PIC_VIEWS.filter(v => PIC.views.has(v[0]) && PIC.shots[v[0]]).map(v => v[0]), t0 = performance.now();
  const ask = { views: ids.map(view => ({ view, image: PIC.shots[view] })), title: SF.GARMENTS[S.garment].name, outfit: outfitText(), figure: figureText(), build: buildText(), skin: skinText(), scene: $('picScene').value, person: picPerson(), model: $('picModel').value, aspect: picAspect(), frame: $('picAspect').value === 'screen' ? 'screen' : '' };
  PIC.busy = 1; picPaint(); const tell = () => picSay(`The model is at work: ${Math.round((performance.now() - t0) / 1000)} s`); tell(); PIC.timer = setInterval(tell, 1000);
  try {
    const r = await fetch('api/pictures', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ask) }), d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || `The server answered with an error (${r.status}).`);
    PIC.made.unshift(d); PIC.on = 0; picSay('');
  } catch (e) { picSay(e instanceof TypeError ? 'The server does not answer. Is server/app.py still running?' : e.message, true); }
  finally { clearInterval(PIC.timer); PIC.busy = 0; picPaint(); }
}
