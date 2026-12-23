// ============================================================ test harness
const SewTests = {
  cases: [],
  // test.mjs runs the suite in several processes at once. Each is one share, { k, n }: the k-th of n. A test that walks many
  // garments is added with split = true; every share runs it on its own garments, chosen by mine(). The other tests are dealt
  // out, one share each. only: a list of garments, to try just those.
  share: { k: 0, n: 1 }, only: null,
  mine(i) { return i % this.share.n === this.share.k; },
  garments() { return Object.keys(SF.GARMENTS).filter(id => !this.only || this.only.includes(id)); },
  add(name, fn, split = false) { this.cases.push([name, fn, split]); },
  // runs this share's tests; returns [name, split, error or null, milliseconds] for each, and hands each to done as it is had
  results(done = null) {
    return this.cases.map(([name, fn, split], i) => { if (!split && !this.mine(i)) return null; const t = Date.now(); let err = null; try { fn(); } catch (e) { err = e.message || String(e); } const r = [name, split, err, Date.now() - t]; if (done) done(r); return r; }).filter(Boolean);
  },
  // how many tests this share runs
  count() {
    return this.cases.filter(([, , split], i) => split || this.mine(i)).length;
  },
  run() {
    let pass = 0, fail = 0;
    for (const [name, , err] of this.results()) {
      if (err === null) { pass++; console.log('ok   ' + name); }
      else { fail++; console.log('FAIL ' + name + ': ' + err); }
    }
    console.log(`${pass} passed, ${fail} failed`);
    return fail === 0;
  },
};
function assert(c, m) { if (!c) throw new Error(m || 'assertion failed'); }
function assertNear(a, b, eps, m) { if (!(Math.abs(a - b) <= eps)) throw new Error(`${m || 'not near'}: ${a} vs ${b} (eps ${eps})`); }
const SF = {};
// ============================================================ part 1: maths and the measured body
// Units are centimetres. y is up, z is the figure's front, +x is the wearer's left.
(() => {
  const PI = Math.PI, TAU = 2 * PI;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  Object.assign(SF, { lerp, clamp, smooth, PI, TAU });

  // Monotone cubic (Fritsch–Carlson) through (xs, ys); xs ascending. No overshoot between keys.
  SF.pchip = function (xs, ys) {
    const n = xs.length, h = [], d = [], m = new Array(n);
    for (let i = 0; i < n - 1; i++) { h.push(xs[i + 1] - xs[i]); d.push((ys[i + 1] - ys[i]) / h[i]); }
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) m[i] = 0;
      else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
    }
    return x => {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      let i = 0; while (x > xs[i + 1]) i++;
      const t = (x - xs[i]) / h[i], t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1];
    };
  };

  // -------- measurements
  SF.MEASURES = [
    { key: 'height', label: 'Height', min: 150, max: 275, step: 1 },
    { key: 'chest', label: 'Chest / bust', min: 74, max: 160, step: 1 },
    { key: 'waist', label: 'Waist', min: 52, max: 150, step: 1 },
    { key: 'hip', label: 'Hip', min: 80, max: 165, step: 1 },
    { key: 'shoulder', label: 'Shoulder width', min: 32, max: 70, step: 0.5 },
    { key: 'inseam', label: 'Inside leg', min: 64, max: 150, step: 1 },
    { key: 'arm', label: 'Arm length', min: 50, max: 95, step: 0.5 },
    { key: 'upperArm', label: 'Upper arm, round the biceps', min: 18, max: 64, step: 0.5 },
  ];
  // Shape of the bust; the bust girth itself is the "Chest / bust" measurement above.
  SF.BUST = [
    { key: 'bust', label: 'Projection', min: 0, max: 9, step: 0.1, def: 3.6 },
    { key: 'bustDist', label: 'Bust point to bust point', min: 13, max: 26, step: 0.5, def: 17 },
    { key: 'bustHeight', label: 'Bust height (raise or lower)', min: -4, max: 4, step: 0.5, def: 0 },
    { key: 'bustSpread', label: 'Width of each breast', min: 60, max: 150, step: 1, def: 100, unit: '%' },
    { key: 'bustLow', label: 'Fullness below the bust point', min: 3, max: 10, step: 0.5, def: 5 },
    { key: 'bustHigh', label: 'Fullness above the bust point', min: 3, max: 11, step: 0.5, def: 6.5 },
    { key: 'underRatio', label: 'Rib cage just under the bust, as a share of the bust girth', min: 72, max: 95, step: 1, def: 85, unit: '%' },
  ];
  // Seat and legs. The leg girths are shares of the figure's standard proportion, so they scale with the hips.
  SF.LEGS = [
    { key: 'seat', label: 'Buttocks: projection', min: 0, max: 7, step: 0.1, def: 2.6 },
    { key: 'seatApart', label: 'Buttocks: fullest points apart, as a share of the hip width', min: 25, max: 65, step: 1, def: 45, unit: '%' },
    { key: 'seatHeight', label: 'Buttocks: height (raise or lower)', min: -4, max: 4, step: 0.5, def: 0 },
    { key: 'seatSpread', label: 'Buttocks: width of each cheek', min: 60, max: 150, step: 1, def: 100, unit: '%' },
    { key: 'seatHigh', label: 'Buttocks: fullness above', min: 4, max: 14, step: 0.5, def: 9 },
    { key: 'seatLow', label: 'Buttocks: fullness below', min: 4, max: 12, step: 0.5, def: 7 },
    { key: 'seatCleft', label: 'Buttocks: depth of the cleft', min: 0, max: 3, step: 0.1, def: 1.2 },
    { key: 'pouch', label: 'Front of the crotch: fullness', min: 0, max: 3, step: 0.1, def: 0, keep: true },   // keep: Randomize leaves it as the figure has it (a man's, or none)
    { key: 'gap', label: 'Gap between the thighs, as a share of the hip width', min: 0, max: 24, step: 1, def: 8, unit: '%' },
    { key: 'thigh', label: 'Thigh', min: 70, max: 150, step: 1, def: 100, unit: '%' },
    { key: 'thighIn', label: 'Thigh: fat on the inside', min: 0, max: 6, step: 0.5, def: 0 },
    { key: 'knee', label: 'Knee', min: 70, max: 150, step: 1, def: 100, unit: '%' },
    { key: 'calf', label: 'Calf', min: 70, max: 150, step: 1, def: 100, unit: '%' },
    { key: 'ankle', label: 'Ankle', min: 70, max: 150, step: 1, def: 100, unit: '%' },
  ];
  // Muscle and fat: where the flesh is, between the places the tape goes round. Two people with the same chest, waist and hips
  // can look quite different; none of these changes those three girths.
  SF.SHAPE = [
    { key: 'muscle', label: 'Muscle', min: 0, max: 100, step: 1, def: 12, unit: '%' },
    { key: 'belly', label: 'Belly, flat to round', min: 0, max: 100, step: 1, def: 0, unit: '%' },
    { key: 'soft', label: 'Softness: folds at the flanks and the back', min: 0, max: 100, step: 1, def: 0, unit: '%' },
  ];
  // More places to put a tape, in cm. A figure without them has what goes with its other measurements (SF.tapeOf); one that is
  // given sets that girth outright. How to measure it is in `how`.
  SF.TAPE = [
    { key: 'neckG', label: 'Neck', min: 26, max: 60, step: 0.5, how: 'Round the neck, where a shirt collar sits' },
    { key: 'backLen', label: 'Back, nape to waist', min: 30, max: 62, step: 0.5, how: 'From the bone at the base of the neck straight down to the waist' },
    { key: 'forearmG', label: 'Forearm', min: 17, max: 56, step: 0.5, how: 'Round the thickest part, just below the elbow' },
    { key: 'wristG', label: 'Wrist', min: 11, max: 30, step: 0.5, how: 'Round the wrist, at the bone' },
    { key: 'thighG', label: 'Thigh, halfway', min: 32, max: 100, step: 0.5, how: 'Round the leg, halfway between crotch and knee' },
    { key: 'kneeG', label: 'Knee', min: 26, max: 70, step: 0.5, how: 'Round the middle of the kneecap, leg straight' },
    { key: 'calfG', label: 'Calf', min: 22, max: 66, step: 0.5, how: 'Round the thickest part' },
    { key: 'ankleG', label: 'Ankle', min: 15, max: 42, step: 0.5, how: 'Round the thinnest part, above the bone' },
  ];
  // What a figure measures at those places now
  SF.tapeOf = b => ({ neckG: TAU * b.neckR, backLen: b.y.neck - b.y.waist, forearmG: TAU * b.armR(0.62 * b.armLen), wristG: TAU * b.armR(b.armLen), thighG: b.legGirth(b.yMidThigh), kneeG: b.legGirth(b.y.knee), calfG: b.legGirth(b.y.calf), ankleG: b.legGirth(b.y.ankle) });
  // The head. All but the ear angle are shares of the mannequin's own sculpt: 100 % is the head as drawn.
  const hd = (key, label, min, max) => ({ key, label, min, max, step: 1, def: 100, unit: '%' });
  SF.HEAD = [
    hd('head', 'Head size', 85, 150),
    hd('hW', 'Skull width', 85, 120), hd('hD', 'Skull depth', 85, 120), hd('hCrown', 'Crown fullness', 0, 200), hd('hNape', 'Skull base height', 0, 150),
    hd('hJaw', 'Jaw narrowing', 0, 200), hd('hChinF', 'Chin forward', 0, 200), hd('hChin', 'Chin size', 0, 250),
    hd('hBrow', 'Brow ridge', 0, 300), hd('hSock', 'Eye socket depth', 0, 160), hd('hEyeD', 'Eye spacing', 75, 130), hd('hCheek', 'Cheekbones', 0, 400),
    hd('hNoseL', 'Nose length', 60, 130), hd('hNoseP', 'Nose projection', 30, 170), hd('hNoseW', 'Nose width', 60, 180),
    hd('hMouthY', 'Mouth, lower on the face', 85, 115), hd('hMouthW', 'Mouth width', 60, 160), hd('hLips', 'Lip fullness', 0, 250),
    hd('hEar', 'Ear size', 50, 160), { key: 'hEarA', label: 'Ear angle from the head', min: 0, max: 60, step: 1, def: 29, unit: '°' },
    hd('hNeck', 'Blend into the neck', 0, 150),
  ];
  // Hair, worn like the shoes: it is not cut or sewn here. A style is a starting point; its sliders and colours can be changed.
  SF.HAIR_STYLES = {
    none: { name: 'Hairless' },
    twotone: { name: 'Two-tone long', len: 38, curl: 3, vol: 25, c1: '#8a6746', c2: '#ead6a8', mix: 'split' },
    curls: { name: 'Black curls', len: 24, curl: 82, vol: 75, c1: '#1a1512', c2: '#40342c', mix: 'one' },
    waves: { name: 'Brown waves', len: 46, curl: 36, vol: 40, c1: '#4b2a17', c2: '#6f4124', mix: 'streaks' },
    slick: { name: 'Blonde slicked-back bun', cut: 'slick', len: 42, curl: 0, vol: 12, c1: '#d0a856', c2: '#f0dc9c', mix: 'streaks' },
    shag80s: { name: 'Feathered 1980s layers', cut: 'shag', len: 28, curl: 34, vol: 70, c1: '#a27c4c', c2: '#cdab72', mix: 'streaks' },
    // men's short cuts, one from each decade's best-known looks
    ivy60s: { name: 'Side-parted 1960s', cut: 'ivy', len: 20, curl: 8, vol: 35, c1: '#3b2517', c2: '#5c3b24', mix: 'one' },
    mop60s: { name: 'Mod 1960s mop-top', cut: 'moptop', len: 30, curl: 10, vol: 45, c1: '#5a3a22', c2: '#7a5434', mix: 'one' },
    afro70s: { name: 'Rounded 1970s afro', cut: 'afro', len: 20, curl: 70, vol: 55, c1: '#231913', c2: '#3a2a1e', mix: 'one' },
    flattop80s: { name: 'Flat-top 1980s', cut: 'flattop', len: 22, curl: 0, vol: 40, c1: '#2a1c14', c2: '#4a3424', mix: 'one' },
    mullet80s: { name: 'Mullet 1980s', cut: 'mullet', len: 34, curl: 30, vol: 50, c1: '#9c7748', c2: '#c9a46c', mix: 'streaks' },
    slick80s: { name: 'Slicked-back 1980s', cut: 'slickback', len: 24, curl: 15, vol: 40, c1: '#24170f', c2: '#3c2818', mix: 'one' },
    // 1850 to 1920: women's hair long but pinned up, then bobbed; men's short, parted and oiled
    bandeaux1850s: { name: 'Centre-parted 1850s, low chignon', cut: 'bandeaux', len: 45, curl: 10, vol: 40, c1: '#3a2416', c2: '#5a3a24', mix: 'one' },
    ringlets1860s: { name: 'Ringlets 1860s', cut: 'ringlets', len: 40, curl: 55, vol: 50, c1: '#6a3a1e', c2: '#8a5230', mix: 'streaks' },
    frizz1880s: { name: 'Curled fringe, high knot 1880s', cut: 'frizz', len: 40, curl: 65, vol: 50, c1: '#2c1c12', c2: '#4a3020', mix: 'one' },
    gibson1890s: { name: 'Gibson girl pompadour 1890s', cut: 'gibson', len: 40, curl: 25, vol: 60, c1: '#8a6236', c2: '#b08850', mix: 'streaks' },
    marcel1910s: { name: 'Marcel waves, low bun 1910s', cut: 'marcel', len: 45, curl: 60, vol: 35, c1: '#1e1510', c2: '#38281c', mix: 'one' },
    earphones1920: { name: 'Coils over the ears, about 1920', cut: 'earphones', len: 40, curl: 0, vol: 40, c1: '#5a3420', c2: '#7a4a2c', mix: 'one' },
    bob1920: { name: 'Bobbed 1920', cut: 'bob', len: 20, curl: 50, vol: 40, c1: '#14100c', c2: '#2c2219', mix: 'one' },
    oiled1860s: { name: "Men's oiled side parting 1860s", cut: 'oiled', len: 30, curl: 40, vol: 50, c1: '#3a2618', c2: '#5a3c26', mix: 'one' },
    centre1900s: { name: "Men's centre parting 1900s", cut: 'centrepart', len: 22, curl: 0, vol: 25, c1: '#5c4030', c2: '#7a5a42', mix: 'one' },
    undercut1910s: { name: 'Undercut 1910s', cut: 'undercut', len: 30, curl: 10, vol: 30, c1: '#2a1c12', c2: '#46301e', mix: 'one' },
    // 1920 to 1950: women's cropped and bobbed, then waved and set, then rolled; men's parted and oiled, then cropped and quiffed
    eton1920s: { name: 'Eton crop with kiss curls 1920s', cut: 'eton', len: 20, curl: 50, vol: 30, c1: '#16100c', c2: '#2c2018', mix: 'one' },
    dutch1920s: { name: 'Dutch bob with a fringe 1920s', cut: 'dutch', len: 25, curl: 0, vol: 35, c1: '#0e0b09', c2: '#241c16', mix: 'one' },
    set1930s: { name: 'Waved set with pin curls 1930s', cut: 'set30s', len: 30, curl: 60, vol: 35, c1: '#7a5030', c2: '#9c6c42', mix: 'streaks' },
    siren1930s: { name: 'Platinum waves to the shoulders 1930s', cut: 'siren', len: 30, curl: 55, vol: 40, c1: '#e8dcbc', c2: '#f6eed6', mix: 'streaks' },
    victory1940s: { name: 'Victory rolls 1940s', cut: 'victory', len: 25, curl: 50, vol: 55, c1: '#5a2e1a', c2: '#7a4428', mix: 'one' },
    pageboy1940s: { name: 'Pageboy, ends turned under 1940s', cut: 'pageboy', len: 25, curl: 50, vol: 40, c1: '#b07a3c', c2: '#cc9a5a', mix: 'streaks' },
    patent1920s: { name: "Men's patent-leather parting 1920s", cut: 'patent', len: 22, curl: 0, vol: 20, c1: '#120e0b', c2: '#2a2018', mix: 'one' },
    wave1930s: { name: "Men's side parting with a wave 1930s", cut: 'wave30s', len: 28, curl: 50, vol: 30, c1: '#3a2618', c2: '#5a3c26', mix: 'one' },
    crew1940s: { name: 'Crew cut 1940s', cut: 'crew', len: 18, curl: 0, vol: 20, c1: '#6a4a2c', c2: '#8a6a44', mix: 'one' },
    ducktail1940s: { name: 'Quiff and ducktail, late 1940s', cut: 'ducktail', len: 30, curl: 50, vol: 55, c1: '#1c140e', c2: '#34261a', mix: 'one' },
    // 1950 to 1980: women's curled short, tied up and teased high, then cut short again and grown long and straight; men's quiffed, cropped, and grown over the ears
    poodle1950s: { name: 'Poodle cut 1950s', cut: 'poodle', len: 12, curl: 70, vol: 35, c1: '#7a4c2e', c2: '#9a6a44', mix: 'one' },
    ponytail1950s: { name: 'High ponytail with a fringe 1950s', cut: 'ponytail', len: 35, curl: 50, vol: 40, c1: '#d0ac6c', c2: '#ead29c', mix: 'streaks' },
    beehive1960s: { name: 'Beehive 1960s', cut: 'beehive', len: 55, curl: 20, vol: 45, c1: '#24160e', c2: '#40291a', mix: 'one' },
    flip1960s: { name: 'Bouffant with a flip 1960s', cut: 'flip', len: 25, curl: 55, vol: 45, c1: '#9a4424', c2: '#bc6638', mix: 'streaks' },
    pixie1960s: { name: 'Pixie crop 1960s', cut: 'pixie', len: 25, curl: 20, vol: 25, c1: '#d6bc86', c2: '#ecdcac', mix: 'streaks' },
    straight1970s: { name: 'Long and straight, centre parting 1970s', cut: 'straight70s', len: 60, curl: 0, vol: 30, c1: '#5a3a22', c2: '#7a5434', mix: 'streaks' },
    wedge1970s: { name: 'Wedge cut 1970s', cut: 'wedge', len: 30, curl: 30, vol: 45, c1: '#3e2416', c2: '#5c3a24', mix: 'one' },
    pompadour1950s: { name: "Men's pompadour 1950s", cut: 'pompadour', len: 30, curl: 40, vol: 60, c1: '#0e0a08', c2: '#2a1e16', mix: 'one' },
    caesar1950s: { name: "Men's Caesar cut 1950s", cut: 'caesar', len: 20, curl: 0, vol: 25, c1: '#4a3020', c2: '#6a4a32', mix: 'one' },
    collar1970s: { name: "Men's collar-length, centre parting 1970s", cut: 'collar70s', len: 35, curl: 40, vol: 40, c1: '#6a4426', c2: '#8a6038', mix: 'one' },
    // punk and goth: shaved, spiked and dyed; backcombed, crimped or long and black
    mohawk1980s: { name: 'Mohawk, punk 1980s', cut: 'mohawk', len: 45, curl: 60, vol: 35, c1: '#1c1410', c2: '#d4143a', mix: 'tips' },
    liberty1980s: { name: 'Liberty spikes, punk 1980s', cut: 'liberty', len: 40, curl: 40, vol: 40, c1: '#1c1410', c2: '#3ec94a', mix: 'tips' },
    spiky1977: { name: 'Spiky crop, punk 1977', cut: 'spiky', len: 25, curl: 50, vol: 30, c1: '#e6d8a8', c2: '#f6eed0', mix: 'one' },
    chelsea1970s: { name: 'Chelsea cut, punk late 1970s', cut: 'chelsea', len: 30, curl: 0, vol: 20, c1: '#a83c1c', c2: '#c85a2a', mix: 'one' },
    deathhawk1980s: { name: 'Deathhawk, goth 1980s', cut: 'deathhawk', len: 40, curl: 60, vol: 45, c1: '#0b0909', c2: '#1e1818', mix: 'one' },
    birdsnest1980s: { name: "Backcombed bird's nest, goth 1980s", cut: 'birdsnest', len: 40, curl: 60, vol: 50, c1: '#0b0909', c2: '#1e1818', mix: 'one' },
    gothfringe1980s: { name: 'Long and black, blunt fringe, goth', cut: 'gothfringe', len: 55, curl: 0, vol: 30, c1: '#0b0a0c', c2: '#3a1f4a', mix: 'streaks' },
    crimped1980s: { name: 'Crimped, goth 1980s', cut: 'crimped', len: 50, curl: 60, vol: 45, c1: '#16101a', c2: '#6a1a3a', mix: 'streaks' },
    spacebuns1990s: { name: 'Two buns, cybergoth 1990s', cut: 'spacebuns', len: 30, curl: 0, vol: 40, c1: '#151018', c2: '#ff3cac', mix: 'streaks' },
    bunches1990s: { name: 'Bunches, riot grrrl 1990s', cut: 'bunches', len: 30, curl: 40, vol: 35, c1: '#e0c890', c2: '#ff6aa8', mix: 'tips' },
  };
  // How the hair is worn. Loose: it hangs from the scalp. Slick: combed flat back from the hairline, with a parting in front, and
  // twisted into a knot low on the back of the head; then Length sets the size of the knot and Volume how far the hair stands off the scalp.
  // Feathered: layered, with the crown standing up, the sides swept back from the face and a short fringe; Length is the length at the back.
  // The short cuts give the sliders their own meaning. Side parting: Length is the length on top, Volume how full the sides
  // are and how far the front is lifted. Mop-top: Length is how far down the sides and back it comes, Volume how full it is.
  // Afro: Volume is how far it stands off the head, Length how far down it comes behind. Flat-top: Length is how high the top
  // stands, Volume how far out its sides come. Mullet: Length is the long hair behind, Volume the spiky top. Slicked straight
  // back: Length is the length on top, Volume the roll in front. Curl adds a wave, waves behind, or a lumpier outline.
  // The pinned-up cuts of 1850 to 1920 (bandeaux, ringlets, curled fringe, Gibson, Marcel waves, coils over the ears): Length
  // is the size of the bun, the coils or the ringlets, Volume how full the hair round the face is, Curl its waves, frizz or
  // coils. Bob: Length is how far down it comes, Curl the finger waves. The men's cuts of then are as the short cuts.
  // Those of 1920 to 1950 likewise: Length the size of the pin curls or kiss curls, or how far down a bob, a pageboy or waves come;
  // Volume the rolls on top or the quiff; Curl the waves or the roll the ends are turned under in. Those of 1950 to 1980 say
  // what their sliders do where they are drawn (ui-03d-hair-1950.js), as do the punk and goth cuts (ui-03e-hair-punk.js).
  SF.HAIR_CUTS = { loose: 'Loose', shag: 'Feathered layers', slick: 'Slicked back into a bun', ivy: 'Side parting, short back and sides', moptop: 'Mop-top', afro: 'Afro', flattop: 'Flat-top', mullet: 'Mullet', slickback: 'Slicked straight back',
    bandeaux: 'Parted, over the ears, low chignon', ringlets: 'Ringlets', frizz: 'Curled fringe, high knot', gibson: 'Pompadour and topknot', marcel: 'Marcel waves, low bun', earphones: 'Coils over the ears', bob: 'Bob', oiled: 'Oiled side parting', centrepart: 'Centre parting, flat', undercut: 'Undercut',
    eton: 'Eton crop, kiss curls', dutch: 'Dutch bob', set30s: 'Waved set, pin curls', siren: 'Waves to the shoulders', victory: 'Victory rolls', pageboy: 'Pageboy', patent: 'Patent-leather parting', wave30s: 'Side parting with a wave', crew: 'Crew cut', ducktail: 'Quiff and ducktail',
    poodle: 'Poodle cut', ponytail: 'Ponytail', beehive: 'Beehive', flip: 'Bouffant, ends flipped', pixie: 'Pixie crop', straight70s: 'Long and straight', wedge: 'Wedge', pompadour: 'Pompadour', caesar: 'Caesar cut', collar70s: 'Collar-length, centre parting',
    mohawk: 'Mohawk', liberty: 'Liberty spikes', spiky: 'Spiky crop', chelsea: 'Chelsea cut', deathhawk: 'Deathhawk', birdsnest: "Bird's nest", gothfringe: 'Long, blunt fringe', crimped: 'Crimped', spacebuns: 'Two buns', bunches: 'Bunches' };
  SF.HAIR = [
    { key: 'len', label: 'Length', min: 3, max: 75, step: 1, def: 38 },
    { key: 'curl', label: 'Curl', min: 0, max: 100, step: 1, def: 0, unit: '%' },
    { key: 'vol', label: 'Volume', min: 0, max: 100, step: 1, def: 30, unit: '%' },
  ];
  SF.HAIR_MIX = { one: 'One colour', split: 'Split at the parting', tips: 'Tips', streaks: 'Streaks' };
  // Pose of the full figure. It moves the worn garment but never the cut pieces.
  SF.POSE = [
    { key: 'armOut', label: 'Arms out from the body', min: 3, max: 88, step: 1, def: 17, unit: '°' },
    { key: 'armFwd', label: 'Arms forwards', min: -25, max: 70, step: 1, def: 3, unit: '°' },
    { key: 'armTwist', label: 'Arm twist, forearm in across the body', min: -60, max: 90, step: 1, def: 0, unit: '°' },
    { key: 'elbow', label: 'Elbow bend', min: 0, max: 110, step: 1, def: 0, unit: '°' },
    { key: 'forearmTurn', label: 'Forearm turn, palm up', min: -90, max: 90, step: 1, def: 0, unit: '°' },
    { key: 'wrist', label: 'Wrist bend, towards the palm', min: -60, max: 70, step: 1, def: 0, unit: '°' },
    { key: 'wristSide', label: 'Wrist bend, towards the thumb', min: -25, max: 30, step: 1, def: 0, unit: '°' },
    { key: 'fingers', label: 'Fingers curled', min: 0, max: 100, step: 10, def: 20, unit: '%' },
    { key: 'fingerRing', label: 'Thumb and finger together', min: 0, max: 100, step: 10, def: 0, unit: '%' },
    { key: 'stance', label: 'Feet apart, as a share of the inside leg', min: 0, max: 120, step: 1, def: 0, unit: '%' },
    { key: 'thighFwd', label: 'Thigh forwards', min: -30, max: 90, step: 1, def: 0, unit: '°' },
    { key: 'kneeBend', label: 'Knee bend', min: 0, max: 140, step: 1, def: 0, unit: '°' },
    { key: 'ankleBend', label: 'Ankle, toes pointed', min: -30, max: 50, step: 1, def: 0, unit: '°' },
  ];
  // The right side can be posed on its own: the same settings with an R on the key. A right-side value that is
  // not set follows the left one, which is how a symmetric pose is stored.
  SF.POSE_SIDE = { thighFwd: ['Left thigh forwards', 'Right thigh forwards'], kneeBend: ['Left knee bend', 'Right knee bend'], ankleBend: ['Left ankle, toes pointed', 'Right ankle, toes pointed'], armOut: ['Left arm out from the body', 'Right arm out from the body'], armFwd: ['Left arm forwards', 'Right arm forwards'], elbow: ['Left elbow bend', 'Right elbow bend'], armTwist: ['Left arm twist, forearm in', 'Right arm twist, forearm in'], forearmTurn: ['Left forearm turn, palm up', 'Right forearm turn, palm up'], wrist: ['Left wrist bend, towards the palm', 'Right wrist bend, towards the palm'], wristSide: ['Left wrist bend, towards the thumb', 'Right wrist bend, towards the thumb'], fingers: ['Left fingers curled', 'Right fingers curled'], fingerRing: ['Left thumb and finger together', 'Right thumb and finger together'], stance: ['Left foot out, as a share of the inside leg', 'Right foot out, as a share of the inside leg'] };
  SF.POSE_R = SF.POSE.map(d => ({ ...d, key: d.key + 'R', label: SF.POSE_SIDE[d.key][1] }));
  SF.POSES = { Relaxed: { armOut: 17, armFwd: 3, elbow: 0, stance: 0 }, 'Arms down': { armOut: 5, armFwd: 3, elbow: 0, stance: 0 }, 'T-pose': { armOut: 86, armFwd: 0, elbow: 0, stance: 25 }, 'Arms forward': { armOut: 12, armFwd: 55, elbow: 25, stance: 12 }, 'Elbows bent': { armOut: 22, armFwd: 0, elbow: 85, stance: 20 },
    // the forearms across the chest, the left one a little higher and further out in front, so they pass each other, and
    // each hand bent round the other arm
    'Arms folded': { armOut: 3, armFwd: 50, armTwist: 90, elbow: 91, wrist: 45, fingers: 50, armOutR: 3, armFwdR: 30, armTwistR: 84, elbowR: 85, stance: 8, stanceR: 8 },
    // standing, the hands rest on the front of the thighs, palms on them
    'Hands on knees': { armOut: 3, armFwd: 4, elbow: 10, forearmTurn: -90, wrist: -1, fingers: 30, stance: 10 },
    // standing on the right leg, the left knee bent forwards and its foot resting on the toes a little in front, heel up
    'Knee bent': { armOut: 17, armFwd: 3, elbow: 0, stance: 4, thighFwd: 28, kneeBend: 33, ankleBend: 10, thighFwdR: 0, kneeBendR: 0, ankleBendR: 0 } };
  // A leg as a standing figure holds it, for Randomize (rand: () => [0, 1)). The thigh and the knee are drawn together, so
  // the foot stays under the hip: the knee bends about twice as far as the thigh comes forwards (thigh and shin are about
  // as long), and the ankle keeps the foot nearly flat, the toes pointed a little at most. With both legs alike the hips
  // come down a few centimetres at most.
  SF.standingLegs = rand => { const r = (a, b) => a + (b - a) * rand(), thighFwd = Math.round(r(-4, 16)), kneeBend = Math.round(Math.max(0, Math.min(45, 2 * thighFwd + r(-4, 8))));
    return { thighFwd, kneeBend, ankleBend: Math.round(Math.max(-30, Math.min(50, thighFwd - kneeBend + r(-3, 12)))) }; };
  // Presets. Bust/chest, waist and hip girths of the four figures are rows of the EN 13402-3
  // body-dimension tables (women: drop −16 cm; men: drop −12 cm, which has no hip column, so the men's hip is ours),
  // heights are EN 13402 design heights, and arm lengths are straight, shoulder point to wrist (the standard's, for men 65 and 67, are taped over a bent elbow). Shoulder width, inside
  // leg and the shape sliders are this page's own proportions.
  const shape = (o = {}) => ({ bust: 0, bustDist: 18, bustHeight: 0, bustSpread: 100, bustLow: 5, bustHigh: 6.5, underRatio: 92, seat: 2, seatApart: 45, seatHeight: 0, seatSpread: 100, seatHigh: 9, seatLow: 7, seatCleft: 1.2, pouch: 0, gap: 8, thigh: 100, thighIn: 0, knee: 100, calf: 100, ankle: 100, head: 100, muscle: 12, belly: 0, soft: 0, ...o });
  SF.FORMS = {
    w: { name: 'Woman M', sex: 'Woman', size: 'Medium', std: 'EN 13402: bust 92', height: 168, chest: 92, waist: 76, hip: 100, shoulder: 38.5, inseam: 78, arm: 58, ...shape({ bust: 3.6, bustDist: 17.5, underRatio: 85, seat: 2.6, belly: 8, soft: 8 }) },
    m: { name: 'Man M', sex: 'Man', size: 'Medium', std: 'EN 13402: chest 100', height: 176, chest: 100, waist: 88, hip: 102, shoulder: 45, inseam: 81, arm: 62, ...shape({ bustDist: 20, underRatio: 95, seat: 2, seatHeight: 1, pouch: 1, seatSpread: 90, seatLow: 6.5, seatCleft: 1, muscle: 40, belly: 6 }) },
    wl: { name: 'Woman 3XL', sex: 'Woman', size: 'Large', std: 'EN 13402: bust 140', height: 168, chest: 140, waist: 124, hip: 142, shoulder: 43, inseam: 76, arm: 59, ...shape({ bust: 5.5, bustDist: 22, bustSpread: 125, bustLow: 7.5, underRatio: 90, seat: 3.6, seatLow: 7.5, muscle: 5, belly: 55, soft: 75 }) },
    // Figures after well-known people, from published measurements (in cm). `std` says where each set comes from and how much of it is
    // published; what is not published is filled in from the standard figure of that height and marked as such there and in the documentation.
    arnold: { name: 'Arnold Schwarzenegger', sex: 'Man', size: 'Arnold Schwarzenegger', person: true, std: 'competition-era measurements: height 188, chest 145, waist 86, upper arm 56, thigh 72, calf 51; the rest as supplied', height: 188, chest: 145, waist: 86, hip: 102, shoulder: 60, inseam: 87, arm: 66,
      ...shape({ bustDist: 26, underRatio: 80, seat: 2.2, pouch: 1, head: 102, muscle: 100 }), backLen: 47, waistKnee: 58, kneeAnkle: 46, neckG: 50, upperArmG: 56, forearmG: 45, wristG: 19, thighG: 72, kneeG: 43, calfG: 51, ankleG: 25, kChest: 0.6, kWaist: 0.8, kHip: 0.75 },
    dabe: { name: 'Jeff Dabe', sex: 'Man', size: 'Jeff Dabe', person: true, std: 'published: height 175, forearm 49 round; hands and the rest of the figure are estimates', height: 175, chest: 106, waist: 94, hip: 103, shoulder: 46.5, inseam: 80, arm: 61.5,
      ...shape({ bustDist: 20, underRatio: 95, seat: 1.8, pouch: 1, muscle: 60, belly: 15 }), upperArmG: 40, forearmG: 49, wristG: 27, handK: 1.62 },
    wadlow: { name: 'Robert Wadlow', sex: 'Man', size: 'Robert Wadlow', person: true, std: 'the tallest man ever measured: height 272, feet 47 long, arm span 288 (arm length worked out from it), hands 32 long; girths, inside leg and shoulders are estimates scaled from a standard figure', height: 272, chest: 150, waist: 132, hip: 153, shoulder: 67, inseam: 145, arm: 94.5,
      ...shape({ bustDist: 26, underRatio: 95, seat: 1.8, pouch: 1, head: 85, muscle: 20 }), footLen: 47, handK: 1.1 },
    monroe: { name: 'Marilyn Monroe', sex: 'Woman', size: 'Marilyn Monroe', person: true, std: 'dressmaker\u2019s figures as commonly quoted (unverified): height 166, bust 89, waist 56, hips 89; the rest are estimates', height: 166, chest: 89, waist: 56, hip: 89, shoulder: 37, inseam: 76, arm: 57,
      ...shape({ bust: 4.6, bustDist: 17.5, underRatio: 85, seat: 3 }) },
    currin: { name: 'Maci Currin', sex: 'Woman', size: 'Maci Currin', person: true, std: 'as supplied: height 208, legs 135 and 134 long, measured to the hip; the inside leg here is 116, the longest this figure allows for the height, and girths, shoulders and arm are estimates', height: 208, chest: 94, waist: 74, hip: 102, shoulder: 43, inseam: 116, arm: 70,
      ...shape({ bust: 3, bustDist: 18, underRatio: 86, seat: 2.4, head: 88 }) },
    campbell: { name: 'Naomi Campbell', sex: 'Woman', size: 'Naomi Campbell', person: true, std: 'agency card: height 178, bust 86, waist 64, hips 91; the rest are estimates', height: 178, chest: 86, waist: 64, hip: 91, shoulder: 39, inseam: 86, arm: 61,
      ...shape({ bust: 2.8, bustDist: 17, underRatio: 86, seat: 2.4, thigh: 94, calf: 94 }) },
    ml: { name: 'Man 3XL', sex: 'Man', size: 'Large', std: 'EN 13402: chest 138', height: 184, chest: 138, waist: 126, hip: 134, shoulder: 52, inseam: 82, arm: 64.5, ...shape({ bustDist: 24, underRatio: 96, seat: 2.4, pouch: 1.1, muscle: 15, belly: 55, soft: 50 }) },
  };
  // The upper arm a figure has when nothing else is said: its given girth, or the girth its arm is drawn with at the biceps (0.27 of the
  // way from the shoulder joint to the wrist) from the chest alone. Rounded to the slider's step; makeBody scales the arm from this, so
  // a figure at its own value is drawn as before.
  const ARM_G = SF.pchip([0, 0.5, 1], [0.052, 0.043, 0.031])(0.27) * TAU;
  SF.upperArmOf = M => Math.round((M.upperArmG || M.chest * ARM_G) * 2) / 2;
  for (const f of Object.values(SF.FORMS)) f.upperArm = SF.upperArmOf(f);
  // Stylised long-legged figures kept for the tests only (not offered in the page).
  SF.EXTREMES = {
    ag: { name: 'Anime girl', std: 'stylised', height: 160, chest: 84, waist: 56, hip: 86, shoulder: 34, inseam: 86, arm: 56, ...shape({ bust: 4.6, bustDist: 16, bustHeight: 1.5, bustSpread: 90, underRatio: 80, seat: 3, thigh: 92, knee: 88, calf: 86, ankle: 82, head: 128 }) },
    ab: { name: 'Anime boy', std: 'stylised', height: 178, chest: 92, waist: 70, hip: 90, shoulder: 47, inseam: 96, arm: 64, ...shape({ underRatio: 90, seat: 1.6, pouch: 0.8, thigh: 92, knee: 88, calf: 88, ankle: 84, head: 118 }) },
  };

  const E = 0.9;            // superellipse exponent of the torso sections (1 = ellipse, lower = boxier)
  const CAP = 0;            // the torso ends at the crotch line
  const CAPH = 6;           // height over which the underside of the pelvis rounds in to the crotch point

  // Perimeter of a closed contour fn(θ) → [x, z].
  function perimeter(fn, n = 96) {
    let L = 0, p = fn(-PI);
    for (let i = 1; i <= n; i++) { const q = fn(-PI + TAU * i / n); L += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; }
    return L;
  }
  SF.perimeter = perimeter;

  SF.makeBody = function (M0) {
    const M = { ...M0 };
    const H = M.height;
    /* On a very tall figure the pelvis rounds in over a greater height, as everything else on it is larger. Up to 190 cm it is the standard 6 cm. */
    const big = Math.max(1, H / 190), CAPH = 6 * big;
    // Both sets of presets use the smooth hip. Preserve the transition on custom female forms.
    const male = M.sex === 'Man', maleDrop = 5.6;
    const pelvicFit = male ? 1 : M.sex === 'Woman' ? 1 - smooth(0, 0.6, M.pouch ?? 0) : 0;
    M.inseam = clamp(M.inseam, 0.41 * H, 0.56 * H);
    const y = {};
    y.crotch = M.inseam; y.neck = 0.86 * H;
    const span = y.neck - y.crotch;
    y.hip = y.crotch + 0.11 * span; y.waist = y.crotch + 0.39 * span; y.bust = y.crotch + 0.6 * span + clamp(M.bustHeight || 0, -4, 4);
    y.under = y.crotch + 0.6 * span - 0.105 * span + Math.min(0, M.bustHeight || 0); y.armpit = y.crotch + 0.7 * span;
    y.shoulder = y.neck - 4.6 * (M.shoulder / 40);
    y.knee = 0.285 * H; y.calf = 0.2 * H; y.ankle = 0.05 * H;
    // A figure taken from a person's own tape measurements may give these directly, where the standard figures derive
    // them from the height: backLen (nape to waist), waistKnee, kneeAnkle, and below the girths and depths of the same kind.
    if (M.backLen) y.waist = clamp(y.neck - M.backLen, y.hip + 6, y.under - 3);
    if (M.waistKnee) y.knee = clamp(y.waist - M.waistKnee, 0.2 * H, y.crotch - 12);
    if (M.kneeAnkle) y.ankle = clamp(y.knee - M.kneeAnkle, 0.03 * H, 0.09 * H);
    if (M.waistKnee || M.kneeAnkle) y.calf = lerp(y.ankle, y.knee, 0.64);
    y.chin = 0.875 * H; y.top = H;
    const neckR = M.neckG ? M.neckG / TAU : (34 + 0.22 * (M.chest - 88)) / TAU * 1.08;
    const bust = M.bust || 0;
    // angle of the bust point round the torso, from the distance between the two points
    const bustTh = Math.asin(clamp((M.bustDist ?? 17) / 2 / (M.chest * 0.159), 0.2, 0.95));
    const bw = 0.36 * (M.bustSpread ?? 100) / 100, bHi = M.bustHigh ?? 6.5, bLo = M.bustLow ?? 5;
    const wrapTh = th => th - TAU * Math.round(th / TAU);   // any angle to (−π, π], so both breasts exist whichever way round the angle is counted
    const bump = (th, yy) => bust <= 0 ? 0 : bust * Math.exp(-Math.pow((Math.abs(wrapTh(th)) - bustTh) / bw, 2)) * Math.exp(-Math.pow((yy - y.bust) / (yy > y.bust ? bHi : bLo), 2));
    // Buttocks: two cheeks on the back at hip level, with the cleft between them. Like the bust, they redistribute
    // the hip girth rather than add to it.
    // Each cheek is fullest a little above the crotch line and runs down on to the back of the thigh, where the
    // legs carry it (legBack); the cleft is the gap between the two legs continued up the back.
    // Above the fullest point the cheek runs out gently into the small of the back; below it, it rounds under and has gone by
    // seatLow lower down, where it meets the back of the thigh: the fold under the buttock. However lifted, a full cheek takes
    // at least 1.1 times its projection to round under, and to run out above, so it is never steeper than about 55° below or
    // 40° above: steeper, it was a shelf, or a dome set on the back. Nor does it end above the crotch line, however high it
    // sits: ended there, raised cheeks sat on a flat band above the thigh.
    const seatP = M.seat ?? 0, seatY = lerp(y.crotch, y.hip, 0.55) + clamp(M.seatHeight ?? 0, -4, 4), seatLow = Math.max(M.seatLow ?? 7, 1.1 * seatP, seatY - y.crotch + 1), seatHigh = Math.max(M.seatHigh ?? 9, 1.1 * seatP);
    const seatTh = Math.asin(Math.pow(clamp((M.seatApart ?? 45) / 100, 0.1, 0.9), 1 / E)), seatW = 0.36 * (M.seatSpread ?? 100) / 100;   // the fullest point of each cheek, round from centre back
    // The fold is an arc, lowest under the middle of the cheek: towards the cleft the cheek rounds under sooner, so the two
    // turn away from each other in a curve, and towards the hip it runs out upwards. With one height all the way round, the
    // two folds were a straight level line that met the cleft at a right angle.
    // d: the angle from centre back. foldUp: 0 under the middle of the cheek to 1 at the cleft.
    const foldUp = d => d < seatTh ? 1 - smooth(0, 1.05 * seatTh, d) : 0.3 * smooth(seatTh, seatTh + 0.9, d);
    const seatV = (yy, d = seatTh) => { if (yy > seatY) return Math.exp(-Math.pow((yy - seatY) / seatHigh, 2)); const u = (seatY - yy) / (seatLow * (1 - 0.38 * foldUp(d))); return u >= 1 ? 0 : (1 - u * u) * (1 - u * u); };
    // the cleft: a narrow groove down the centre back between the cheeks, as deep as asked where the cheeks are fullest (once they stand out 1.5 cm)
    const seatC = (M.seatCleft ?? 1.2) * smooth(0, 1.5, M.seat ?? 0);   // no cheeks, no cleft: it comes in with them
    const seat = (th, yy) => { if (seatP <= 0) return 0; const d = PI - Math.abs(wrapTh(th));
      return (seatP * Math.exp(-Math.pow((d - seatTh) / seatW, 2)) - seatC * Math.exp(-Math.pow(d / 0.13, 2))) * seatV(yy, d); };
    // On the thigh the cheek fades towards the outside as it does on the hip, by how far out the thigh's point lies: spread
    // round the back of the thigh alone (a sine), it stayed half as full at the outer back as at the middle, and a large
    // seat stood out there under the hip's own, in a dent at the side.
    // A share of the hip's half-width, eased to stay below 1: round from centre back the outline turns the corner at the
    // hip's edge with no slope (an asin there), and a thigh or a point reaching past it turned a corner with it.
    const softR = r => r <= 0.97 ? r : 0.97 + 0.03 * (1 - Math.exp(-(r - 0.97) / 0.03));
    const legBack = (psi, yy) => { const sn = -Math.sin(TAU * psi); if (seatP <= 0 || sn <= 0) return 0;
      const S = legSect(Math.min(yy, y.crotch)), d = Math.asin(Math.pow(softR(Math.max(0, (S.cx - S.rx * Math.cos(TAU * psi)) / outSect(yy).a)), 1 / E));
      return seatP * 0.95 * Math.pow(sn, 1.3) * Math.exp(-Math.pow(Math.max(0, d - seatTh) / seatW, 2)) * seatV(yy, d); };
    // -------- muscle and fat: what makes the torso a body and not a tube. form(th, yy) is how far the skin stands out there, over
    // the plain section. The girths at the bust, waist and hips are solved with it (solve), so it moves flesh about between
    // them and never changes what the tape says. Cloth is drafted over it like the bust and the seat (contour). None of it
    // reaches down to where the legs begin.
    // muscle, belly and soft are 0 to 100: how trained the figure is, how far the belly stands out, and how much the skin
    // folds over where the body bends (the flanks over the hip bones, the back under the shoulder blades).
    const mus = clamp(M.muscle ?? (male ? 35 : 12), 0, 100) / 100, bel = clamp(M.belly ?? 0, 0, 100) / 100, sof = clamp(M.soft ?? 0, 0, 100) / 100;
    const G2 = (v, c, w) => { const u = (v - c) / w; return Math.exp(-u * u); }, yForm = y.crotch + CAPH, wh = y.waist - y.hip, wu = y.under - y.waist, sz = M.chest / 92;
    const bellyY = y.hip + 0.5 * wh, bellyP = bel * Math.min(0.055 * M.waist, 6) * (1 - 0.6 * smooth(130, 150, M.waist)) /* a waist near the top of the range has most of the belly in it already */, bellyV = yy => { if (yy >= bellyY) return Math.exp(-Math.pow((yy - bellyY) / (0.5 * wh + 0.62 * wu), 2.2)); return smooth(yForm, bellyY, yy); };
    const formAt = (th, yy) => {
      const a = Math.abs(wrapTh(th)), g = smooth(yForm, yForm + 3, yy); let f = bellyP > 0 ? bellyP * Math.exp(-Math.pow(a / 0.98, 2.6)) * bellyV(yy) : 0;
      if (sof > 0) {
        f += g * sof * sz * (1.7 * G2(a, 1.85, 0.75) * G2(yy, y.hip + 0.6 * wh, 0.26 * wh)   // the flank, over the hip bone
          + 1.25 * smooth(2.5, 6.5, wu) * G2(a, 2.1, 0.6) * G2(yy, y.waist + 0.62 * wu, 0.3 * wu)   // the roll under the shoulder blade, less of it where the waist lies close under the bust
          + 0.8 * G2(a, 1.55, 0.35) * G2(yy, y.armpit - 0.02 * H, 0.026 * H));                   // and the one in front of the armpit
      }
      if (mus > 0) {
        if (male) f += (0.5 + 1.9 * mus) * sz * G2(a, 0.52, 0.4) * smooth(y.bust - 0.022 * H, y.bust + 0.006 * H, yy) * (1 - smooth(y.armpit - 0.01 * H, y.shoulder - 0.012 * H, yy));   // the chest, with its edge below
        f += 1.7 * mus * sz * G2(a, 1.95, 0.5) * Math.exp(-Math.pow((yy - y.armpit + 0.03 * H) / (yy > y.armpit - 0.03 * H ? 0.05 * H : 0.075 * H), 2));   // the broad muscle of the back, narrowing to the waist
        f += 0.9 * mus * sz * G2(a, 2.4, 0.3) * G2(yy, y.armpit + 0.01 * H, 0.045 * H);   // over the shoulder blade
      }
      return f * (1 - smooth(y.shoulder - 5, y.shoulder - 0.5, yy));   // none at the shoulder point, which is as wide as asked
    };
    // What is only a hollow in the skin: cloth spans it, so it is on the figure alone (contour's lens) and never lets the skin
    // through. The furrow of the spine, the line down the belly, the edge of the ribs, and the hollows above and below the collarbones.
    const lean = clamp(1 - 0.8 * sof - 0.8 * bel - clamp((M.waist / H - 0.52) / 0.16, 0, 1), 0, 1);
    const hollow = (th, yy) => {
      if (yy <= y.hip + 1) return 0; const a = Math.abs(wrapTh(th)), d = PI - a, up = smooth(y.hip + 1, y.waist - 1, yy);
      let f = (0.55 + 0.75 * mus) * lerp(0.65, 1, lean) * G2(d, 0, 0.15) * up * (1 - smooth(y.shoulder - 6, y.shoulder + 1, yy));
      f += (0.16 + 0.5 * mus) * lean * G2(a, 0, 0.1) * up * (1 - smooth(y.under - 3, y.under + 3, yy));
      f += (0.12 + 0.35 * mus) * lean * G2(a, 0, 0.12) * smooth(y.under, y.bust, yy) * (1 - smooth(y.armpit + 2, y.shoulder - 1, yy));   // down the breastbone
      { const rib = y.under - 1 - 9 * Math.pow(clamp(a / 1.15, 0, 1), 1.6); f += 0.4 * lean * G2(yy, rib - 1.5, 1.8) * smooth(0.08, 0.3, a) * (1 - smooth(0.9, 1.35, a)); }   // under the arch of the ribs
      if (mus > 0.4) for (const k of [0.15, 0.5, 0.85]) f += 0.5 * smooth(0.4, 0.9, mus) * lean * G2(yy, y.waist + (k * 1.25 - 0.4) * wu, 0.9) * (1 - smooth(0.3, 0.42, a));   // between the bellies of the stomach muscle
      const bone = y.shoulder + 1.1 - 2.6 * (1 - smooth(0.15, 1.2, a)), thin = lerp(0.55, 1, lean);   // the collarbone: from the pit of the neck out and up to the shoulder
      f += thin * (0.75 * G2(yy, bone + 2.1, 1.25) + 0.4 * G2(yy, bone - 2.4, 1.7)) * smooth(0.1, 0.35, a) * (1 - smooth(1.05, 1.4, a));
      return f;
    };
    // Round the shoulders the section is an ellipse, not the torso's boxy one, so the top of the torso is a dome:
    // round from the side as well as from the front.
    const lensE = yy => E + 0.2 * smooth(y.shoulder - 11, y.shoulder + 1.5, yy);   // a plain ellipse: more than this thins the shoulder to a blade   // back to a round section at the neck, gradually
    const contour = (a, df, db, yy, capK = 1, lens = false) => th => {
      const s = Math.sin(th), c = Math.cos(th);
      const f = yy > yForm ? formAt(th, yy) - (lens ? hollow(th, yy) : 0) : 0;
      return [a * spow(s, E) + s * f, (c >= 0 ? df + bump(th, yy) : db + seat(th, yy) * capK) * spow(c, lens && yy > y.shoulder - 11 ? lensE(yy) : E) + c * f];   // the figure only: garments keep the fuller envelope, so they clear the top of the arm
    };
    // Solve the half-width a so that the tape girth equals G for depth ratio k and front share f.
    const solve = (G, k, f, yy) => {
      let lo = 4, hi = 45;
      for (let i = 0; i < 26; i++) {
        const a = (lo + hi) / 2;
        if (perimeter(contour(a, 2 * a * k * f, 2 * a * k * (1 - f), yy)) < G) lo = a; else hi = a;
      }
      const a = (lo + hi) / 2;
      return [a, 2 * a * k * f, 2 * a * k * (1 - f)];
    };
    const kc = M.chest / 92;
    const keys = [
      [y.crotch, ...solve(M.hip * 0.955, 0.66, 0.46, y.crotch)],
      [y.hip, ...solve(M.hip, M.kHip || 0.67, 0.45, y.hip)],
      [y.waist, ...solve(M.waist, M.kWaist || 0.76, 0.575, y.waist)],
      [y.under, ...solve(M.chest * clamp(M.underRatio ?? 85, 60, 100) / 100, 0.74, 0.535, y.under)],   // a share of the bust girth, so it can never bulge out past the bust
      [y.bust, ...solve(M.chest, M.kChest || 0.72, 0.505, y.bust)],
      [y.armpit, ...solve(M.chest * (bust > 0 ? 0.93 : 0.97), 0.68, 0.465, y.armpit)],
      [y.shoulder, M.shoulder / 2 - 1, 6.1 * kc, 7.3 * kc],   // enough depth at the collarbones and shoulder blades for the top to be round, not a ridge
      [y.neck, neckR, neckR * 0.95, neckR * 1.05],
    ];
    const ys = keys.map(k => k[0]);
    const fa = SF.pchip(ys, keys.map(k => k[1])), fdf = SF.pchip(ys, keys.map(k => k[2])), fdb = SF.pchip(ys, keys.map(k => k[3]));
    // Section at height yy. Over the last few centimetres the depth closes to a keel at the crotch line:
    // the underside of the pelvis, which the crotch seam and the swimsuit gusset pass over.
    // The same height is asked for again and again, so the last few are kept; nobody may change what it returns.
    const SECT = [0, 1, 2, 3].map(() => ({ q: NaN, S: null })), sect = (yy, full, soft) => { const c = SECT[(full ? 1 : 0) + (soft ? 2 : 0)]; if (c.q !== yy) { c.S = Object.freeze(sectAt(yy, full, soft)); c.q = yy; } return c.S; };
    const sectAt = (yy, full, soft) => {
      const yc = Math.max(yy, y.crotch), S = { a: fa(yc), df: fdf(yc), db: fdb(yc) };
      // the shoulder tip is rounded over, not a corner: the width leaves the shoulder point gently before sloping to the neck
      if (yc > y.shoulder) { const u = clamp((yc - y.shoulder) / (y.neck - y.shoulder), 0, 1), sh = keys[6][1]; S.a = neckR + (sh - neckR) * Math.pow(1 - u, 0.8); }   // a straight slope from the shoulder tip up to the neck, which rises steeply out of it (a slow start here made a flat table round the neck)
      // soft = the figure as modelled: the corner at the shoulder point is taken off, because the top of the arm fills it.
      // Garments keep the unsoftened envelope, so they still clear the shoulder.
      if (soft && yy > y.shoulder - 9) {   // a soft minimum of the body's width below the shoulder and the slope above it: the corner between them is rounded over, with no ledge at the shoulder line
        const sh = keys[6][1], line = neckR + (sh - neckR) * Math.pow(Math.max(0, 1 - (yc - y.shoulder) / (y.neck - y.shoulder)), 0.8), below = yc > y.shoulder ? sh : S.a, k = 1.3;
        S.a = Math.min(S.a, -k * Math.log(Math.exp(-below / k) + Math.exp(-line / k)));
        S.a -= 1.7 * Math.exp(-Math.pow((yc - y.shoulder) / 3.2, 2));   // and the shoulder point itself is taken in a little, evenly above and below, because the top of the arm fills it
      }
      if (full || yy >= y.crotch + CAPH) return S;
      const s = clamp((y.crotch + CAPH - yy) / CAPH, 0, 1), k = Math.sqrt(Math.max(0, 1 - s * s));
      return { a: S.a * (1 - 0.12 * s), df: S.df * k, db: S.db * k, k };   // k also closes the cheeks in to the keel
    };
    // full = without the rounded underside (the envelope that trousers hang from)
    const torso = (th, yy, full, soft) => {
      const S = sect(yy, full, soft), p = contour(S.a, S.df, S.db, yy, S.k ?? 1, soft)(th);
      return [p[0], yy, p[1]];
    };
    const girth = yy => { const S = sect(yy); return perimeter(contour(S.a, S.df, S.db, yy, S.k ?? 1)); };

    // -------- legs: centre cx, radii rx (across) and rz (front-back), centre cz
    // The two thighs do not fill the hips from side to side: between them is the crotch, a bridge `2 gapH` wide,
    // and below it the inner thighs stay apart (or just touch, at gap 0). The inner edge of each leg is drawn
    // directly, so a thicker leg grows outwards and the two can never run into each other.
    const c0 = keys[0], gapH = clamp(M.gap ?? 8, 0, 24) / 100 * c0[1], pivX = c0[1] / 2;
    const legTop = { rx: (c0[1] - gapH) / 2, rz: (c0[2] + c0[3]) / 2 * 0.86, cz: (c0[2] - c0[3]) / 2 };
    const circ = (f, pct) => f * M.hip / TAU * (pct ?? 100) / 100;
    const ymid = lerp(y.knee, y.crotch, 0.55);
    const yShin = lerp(y.ankle, y.calf, 0.45), yBelow = lerp(y.calf, y.knee, 0.68), lys = [0, y.ankle, yShin, y.calf, yBelow, y.knee, ymid, y.crotch];   // the calf swells out of a slim shin and is gone just below the knee
    /* a leg girth given in cm (thighG, kneeG, calfG, ankleG) sets that section's size outright; its shape stays the figure's own */
    const legK = (fx, fz, pct, G) => { const rx = circ(fx, pct), rz = circ(fz, pct), k = G ? G / (TAU * Math.sqrt((rx * rx + rz * rz) / 2)) : 1; return [rx * k, rz * k]; };
    const lA = legK(0.23, 0.23, M.ankle, M.ankleG), lA2 = legK(0.225, 0.225, M.ankle, M.ankleG), lC = legK(0.375, 0.385, M.calf, M.calfG), lK = legK(0.36, 0.375, M.knee, M.kneeG), lS = [0, 1].map(i => lerp(lA2[i], lC[i], 0.4)), lB = [0, 1].map(i => lerp(lC[i], lK[i], 0.75) * 0.97), lT = legK(0.48, 0.6, M.thigh, M.thighG);
    const frx = SF.pchip(lys, [lA[0], lA2[0], lS[0], lC[0], lB[0], lK[0], lT[0], legTop.rx]);
    const frz = SF.pchip(lys, [lA[1], lA2[1], lS[1], lC[1], lB[1], lK[1], lT[1], legTop.rz]);
    const fxi = SF.pchip(lys, [0.19 * c0[1], 0.19 * c0[1], 0.15 * c0[1], 0.085 * c0[1], 0.09 * c0[1], 0.085 * c0[1], Math.max(0.3, 0.8 * gapH), gapH]);
    const fcz = SF.pchip(lys, [0, 0, -0.35, -1.15, -0.5, 0.35, 0.9, 0].map(v => v * M.height / 170));   // seen from the side a leg is not a post: the thigh bows forwards and the calf sits behind the shin
    let legGirth = yy => PI * (frx(yy) + frz(yy));   // with fat on the inside, made larger below
    let legQ = NaN, legS = null;
    const legSect = yy => { if (yy !== legQ) { legS = Object.freeze(legSectAt(yy)); legQ = yy; } return legS; };   // kept, like sect
    const legSectAt = yy => {
      const yc = Math.min(yy, y.crotch), t = clamp(yc / y.crotch, 0, 1);
      const rx = frx(yc);
      return { cx: fxi(yc) + rx, rx, rz: frz(yc), cz: lerp(-1, legTop.cz, t) + fcz(yc) };
    };
    // Stance: each leg swings out from the hip as a rigid limb, so it keeps its length and the hips come down.
    // `stance` is the extra distance between the feet as a share of the inside-leg length.
    // Before the stance, each leg can bend: the thigh forwards at the hip, the knee and the ankle. Each is a turn about the
    // x axis through that joint on the resting leg, spread over a few centimetres round it by the point's resting height
    // (as the elbow is), taken from the foot upwards, so the pivots stay where they are at rest.
    const yPiv = y.crotch + 8, legLen = yPiv - y.ankle;
    const stOf = v => Math.asin(clamp((v ?? 0) / 100 * M.inseam / 2 / legLen, 0, 0.8));
    const SK = legSect(y.knee), SA = legSect(y.ankle), hipZ = legSect(y.crotch).cz, footL = M.footLen || 0.152 * M.height;
    const turnX = (P, py, pz, a) => { if (!a) return P; const dy = P[1] - py, dz = P[2] - pz, c = Math.cos(a), sn = Math.sin(a); return [P[0], py + dy * c - dz * sn, pz + dy * sn + dz * c]; };
    // Near the crotch point the swing fades out, so the two legs stay joined there and the inner thigh (and the
    // cloth over it) spans from the crotch out to the leg, instead of the legs tearing apart at the top.
    // The fade is short and starts steeply: a long, gentle one left the inner thighs hanging as a pouch between the legs.
    // A man's two sides meet lower in front, under his fullness (man.meet below the crotch line), and the fullness itself
    // stays where it is: the legs swing and bend round it, as on a real man. man is filled in once the fullness is known.
    // On him the distance is from the join and from the fullness's outline (inside it, none), and behind his front (more
    // than ZH in front of the middle of the thighs) also from that depth, as one distance: so the swing comes in about as
    // gently behind him as round the crotch. Fading by depth alone, a raised thigh's inner side, which runs back from
    // under the fullness, went from held to swung within 3 cm and tore; the outline's edge is soft for the same reason.
    const man = { k: 0, meet: 0, E: null, cz: 0 }, ZH = 5.9;
    const hipNear = P => { const x = P[0]; let d = Math.hypot(x, Math.min(0, P[1] - y.crotch));   // distance from the centre line above the crotch, and from the crotch bridge below it
      if (male) {
        // Keep the wider front stationary while the leg turns. Let the back of
        // the thigh start moving higher, with a gradual transition through depth.
        const front = man.k * smooth(-5, 5, P[2] - man.cz);
        const side = smooth(3 * front, pivX * 1.35, Math.abs(x));
        const down = smooth(2.2, 11, (y.crotch - P[1] - maleDrop * front) / big);
        return lerp(side, 1, down);
      }
      if (man.k > 0) { const E = man.E, dy = P[1] - E.cy, rx = lerp(E.rxDn, E.rxUp, smooth(-E.dn, E.up, dy)), r2 = (x / rx) ** 2 + (dy / (dy > 0 ? E.up : E.dn)) ** 2,
          dH = Math.hypot(x * (1 - smooth(-0.8, 0.5, 1 - r2)), Math.min(0, P[1] - y.crotch + man.meet)), dZ = Math.max(0, man.cz + ZH - P[2]);
        d = lerp(d, Math.min(d, Math.hypot(dH, dZ)), man.k); }
      const nd = clamp((d - gapH * 0.6) / 9, 0, 1), swing = 1 - (1 - nd) * (1 - nd);
      if (!pelvicFit) return swing;
      // Anchor the shared strip even below the inseam, then let the inner thigh follow the leg.
      const side = smooth(0, pivX * 1.2, Math.abs(x)), down = smooth(2.2, 9, (y.crotch - P[1]) / big);
      return lerp(swing, lerp(side, 1, down), pelvicFit);
    };
    // Ease the sideways turn into the upper thigh over a longer distance than the forwards bend.
    // Turning the full eight-centimetre lever at the inseam put a ledge below the hip in a wide stance.
    const stanceWeight = q => {
      const w = 1 - smooth(y.crotch, y.crotch + CAPH, q);
      if (!pelvicFit) return w;
      const h = (q - y.crotch) / big;
      return lerp(w, (1 - smooth(-4, 6, h)) * (1 - 0.32 * smooth(-24, 0, h)), pelvicFit);
    };
    const makeLegs = Q => {
      const pv = (k, sgn) => (sgn < 0 && Q[k + 'R'] !== undefined ? Q[k + 'R'] : Q[k]) ?? 0, R = PI / 180;
      const stL = stOf(Q.stance), stR = stOf(Q.stanceR ?? Q.stance);   // each leg has its own swing
      // the bend of one leg: thigh, knee and ankle as turns (positive: the thigh forwards, the shin back, the toes down)
      const bendOf = sgn => { const th = -pv('thighFwd', sgn) * R, kn = pv('kneeBend', sgn) * R, an = pv('ankleBend', sgn) * R; return th || kn || an ? { th, kn, an } : null; };
      const bends = { 1: bendOf(1), '-1': bendOf(-1) };
      const chain = (sgn, P, B) => {
        const h = P[1];
        let Q2 = turnX(P, y.ankle, SA.cz, B.an * (1 - smooth(y.ankle - 1.5, y.ankle + 1.5, h)));
        Q2 = turnX(Q2, y.knee, SK.cz, B.kn * (1 - smooth(y.knee - 4, y.knee + 4, h)));
        return turnX(Q2, yPiv, hipZ, B.th * (1 - smooth(y.crotch, y.crotch + CAPH, h)) * hipNear(P));
      };
      const poseLeg = (sgn, P) => {
        const stA = sgn < 0 ? stR : stL, B = bends[sgn]; if (!stA && !B) return P;
        const C = B ? chain(sgn, P, B) : P; if (!stA) return C;
        // the swing is weighed by where the point is on the resting leg, and turns it where the bend has put it
        const a = stA * stanceWeight(P[1]) * hipNear(P), c = Math.cos(a), sn = sgn * Math.sin(a), dx = C[0] - sgn * pivX, dy = C[1] - yPiv;
        // Outside the hip joint a rigid turn would lift the top of the thigh into the hip and pile it up there as a
        // ledge. The lift fades in down the thigh instead, so the fold is spread over the upper thigh.
        const outer = sgn * (P[0] - sgn * pivX) > 0 ? smooth(y.crotch - 14, y.crotch + 2, P[1]) : 0;
        const lift = pelvicFit ? lerp(outer, smooth(-22, -1, (P[1] - y.crotch) / big), pelvicFit) : outer;
        return [sgn * pivX + dx * c - dy * sn, yPiv + dy * c + dx * sn * (1 - lift), C[2]];
      };
      const A0 = sgn => [sgn * SA.cx, y.ankle, SA.cz];
      // For shoes and feet: below the ankle the stance moves the foot along with the ankle but does not tilt it, so the
      // foot stays flat on the floor under a swung-out leg (as it always has); the bend turns it.
      const poseLow = (sgn, P) => {
        if (P[1] >= y.ankle) return poseLeg(sgn, P);
        const B = bends[sgn], full = poseLeg(sgn, P), a0 = A0(sgn), ta = poseLeg(sgn, a0), ca = B ? chain(sgn, a0, B) : a0, cp = B ? chain(sgn, P, B) : P;
        const flat = [cp[0] + ta[0] - ca[0], cp[1] + ta[1] - ca[1], cp[2] + ta[2] - ca[2]], w = smooth(y.ankle - 3, y.ankle, P[1]);
        return [lerp(flat[0], full[0], w), lerp(flat[1], full[1], w), lerp(flat[2], full[2], w)];
      };
      const rotX = a => { const c = Math.cos(a), sn = Math.sin(a); return [1, 0, 0, 0, c, -sn, 0, sn, c]; };
      // the turn poseLeg gives the leg at a resting height (the fade at the crotch left out), for turning normals
      const legRot = (sgn, h) => {
        const B = bends[sgn], stA = (sgn < 0 ? stR : stL) * stanceWeight(h);
        const ax = B ? B.an * (1 - smooth(y.ankle - 1.5, y.ankle + 1.5, h)) + B.kn * (1 - smooth(y.knee - 4, y.knee + 4, h)) + B.th * (1 - smooth(y.crotch, y.crotch + CAPH, h)) : 0;
        const X = rotX(ax), c = Math.cos(stA), sn = sgn * Math.sin(stA), Z = [c, -sn, 0, sn, c, 0, 0, 0, 1];
        return [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => { const r = Math.floor(k / 3), q = k % 3; return Z[r * 3] * X[q] + Z[r * 3 + 1] * X[3 + q] + Z[r * 3 + 2] * X[6 + q]; });
      };
      // the foot's own frame: where the ankle is taken, and the turn of the bend (not of the stance); null without a bend
      const footFrame = sgn => { const B = bends[sgn]; if (!B) return null; const a0 = A0(sgn); return { A0: a0, A: poseLow(sgn, a0), R: rotX(B.th + B.kn + B.an) }; };
      // How far the whole figure comes down: it stands on the lowest point of the soles (heel and toe of a bare foot),
      // so with the feet apart it stands on the leg swung out least; a foot pointed below the floor raises it.
      const soleLow = sgn => { const a0 = A0(sgn); return Math.min(poseLow(sgn, [a0[0], 0, a0[2] - 0.25 * footL])[1], poseLow(sgn, [a0[0], 0, a0[2] + 0.72 * footL])[1]); };
      return { poseLeg, poseLow, legRot, footFrame, legSwing: sgn => (sgn < 0 ? stR : stL), legPosed: sgn => !!(sgn < 0 ? stR : stL) || !!bends[sgn], hipDrop: Math.min(soleLow(1), soleLow(-1)) };
    };
    const legs = makeLegs(M), { poseLeg, poseLow, legRot, footFrame, hipDrop } = legs;
    // psi: 0 = inside of the leg, 0.25 = front, 0.5 = outside, 0.75 = back
    // At the back, towards the crotch line, the thigh fills out to the hip's own outline (with its cheeks), so
    // buttock and thigh are one surface instead of the torso ending in a ledge above the legs. Back only: the
    // front keeps the plain thigh, which the crotch seam and gusset are fitted to. `e` is a garment's ease.
    // depth of the hip's back outline (cheeks included) at sideways position x
    // half: for cloth that stands further out at the side than the body, how far. The outline is then spread over that width, and
    // its ease (e) dies out towards the side, where the cloth turns the corner; or it ended in a flat step beside the side seam.
    // Below the crotch line the hip's section is held, but not all at once: it goes on changing as it did at the crotch line and
    // comes to rest over a few centimetres. Held at once, the outline turned a corner there, a line round the seat and thighs.
    const dSect = ['a', 'df', 'db'].map((k, i) => ([fa, fdf, fdb][i](y.crotch + 0.05) - [fa, fdf, fdb][i](y.crotch)) / 0.05), RD = 3;
    const outSect = yy => { if (yy >= y.crotch) return sect(yy, true); const F = sect(y.crotch, true), d = -RD * (1 - Math.exp((yy - y.crotch) / RD)); return { a: F.a + dSect[0] * d, df: F.df + dSect[1] * d, db: F.db + dSect[2] * d }; };
    const outline = (x, yy, half, e) => { const F = outSect(yy), ax = clamp(Math.abs(x) / Math.max(F.a, half), 0, 1), kx = Math.pow(Math.max(0, 1 - Math.pow(ax, 2 / E)), E / 2); return [F, kx, ax, half ? e * Math.min(1, 2.5 * kx) : e]; };
    const backOutline = (x, yy, half = 0, e = 0) => { const [F, kx, ax, ee] = outline(x, yy, half, e); return -(F.db + seat(PI - Math.asin(Math.pow(ax, 1 / E)), yy)) * kx - ee; };   // as the torso's own section, cheeks and all
    const frontOutline = (x, yy, half = 0, e = 0) => { const [F, kx, , ee] = outline(x, yy, half, e); return F.df * kx + ee; };
    // `sharp` is how quickly the filling-out starts beside the centre line: the body starts gently, cloth starts at
    // once, so the cloth's valley along the centre seam is always narrower than the body's and never lets it through.
    // How fully the thigh takes the outline, round from the side (or the centre line), t = |sin|: the body's eases in and out
    // (sharp 0), since where a plain ramp reached the outline it showed as a line down the thigh; cloth's starts at once.
    // Near the hip's edge the outline turns the corner, and its depth there changes endlessly fast with x: wherever the
    // thigh came that far out (or past it, on a hip narrower than the crotch line) the surface had a cusp. So the body reads
    // the outline at a softened x, the same up to 97 % of the hip's width and only nearing the edge beyond (cloth keeps x).
    const softX = (x, yy) => { const A = outSect(yy).a; return Math.sign(x) * A * softR(Math.abs(x) / A); };
    // The front of a man's crotch is full, as a shop mannequin's is: a rounded mound at the centre front (pouchE), its
    // fullest 3.5 cm under the crotch line, pouch centimetres in front of the front at the crotch line. It is half an ellipsoid,
    // tapered below on the male presets. Upwards it runs out on the lower belly by the top of the thighs (CAPH: the torso above is
    // untouched), and downwards it turns under a little below where his thighs stop meeting in front (the arch is lower
    // there on a man, below). The body comes forward to the mound only where the mound lies in front of it, with a
    // rounded crease of width k: narrow low down, wide up the belly so the top runs smoothly into it. (Added on top of the
    // body instead, its lower half faced the floor and showed dark, and it stood out as a shelf across the thighs; a soft
    // maximum that also swelled where the two were close made a second lump above it.) frontPouch is how far a point of
    // the ring at depth z comes forward (e: the cloth's ease over the body): all of it round the front, none round the
    // back, and over the strip under the crotch from none at its middle to all at its front. It eases in from nothing as
    // the slider leaves 0, so a little is a little. A woman has none (pouch 0).
    const pouchP = clamp(M.pouch ?? 0, 0, 3), pouchW = (male ? 0.32 : 0.24) * sect(y.crotch, true).a, pouchK = pouchP > 0 ? smooth(0, 0.6, pouchP) : 0;   // pouchK: how far it has come in, so that from nothing nothing jumps
    let pouchE = null, frontMeet = 0;   // { cy, top, rxDn, rxUp, up, dn, rz, k }, filled in below once the ring is known; how far under the crotch line a man's thighs meet in front
    const pouch = (x, yy, e = 0) => { if (!pouchE) return -Infinity; const E = pouchE, dy = yy - E.cy, rx = lerp(E.rxDn, E.rxUp, smooth(-E.dn, E.up, dy)), r2 = (x / rx) ** 2 + (dy / (dy > 0 ? E.up : E.dn)) ** 2;
      return E.top + e - E.rz * (r2 < 0.75 ? 1 - Math.sqrt(1 - r2) : r2 - 0.25); };   // a half ellipsoid to three quarters of the way out, then falling away at the slope it has there (an ellipsoid's edge drops straight down, and the blend took that up as a rim)
    const frontPouch = (x, yy, sn, z, e = 0) => { if (sn <= 0 || pouchP <= 0 || !pouchE) return 0; const d = pouch(x, yy, e) - z, k = pouchE.k(yy); return d <= 0 ? 0 : smooth(0, 0.6, sn) * pouchK * (d < k ? d * d / (2 * k) : d - k / 2); };
    // The fullness as far as it has come in: sunk behind the body while there is little of it (for cloth to keep outside)
    const pouchZ = (x, yy, e = 0) => pouchE ? pouch(Math.abs(x), yy, e) - (1 - pouchK) * pouchE.rz : -Infinity;
    // Under it a man's thighs meet lower at the front: round the front of the inside of each thigh they swell in to the
    // centre line apexDrop centimetres further down, so the arch between the legs is that much lower in front, behind the
    // fullness (behind and at the back it is as it was). Left where a woman's is, its top showed under the fullness as her
    // notch.
    const apexDrop = (male ? maleDrop : 7) * pouchK, dropAt = sn => sn > 0 && apexDrop > 0 ? apexDrop * smooth(0.1, 0.7, sn) : 0;
    const fill = (t, sharp) => sharp ? Math.min(1, t * sharp) : smooth(0, 0.75, t);
    // how fully the body's thigh takes the hip's back outline (sn < 0)
    const pullBack = (sn, yy) => smooth(y.crotch - 9, y.crotch + 1, yy) * fill(-sn, 0);
    const hipBack = (x0, z, sn, yy, e = 0, sharp = 0, half = 0) => {
      const x = sharp ? x0 : softX(x0, yy);
      if (sn >= 0) {   // the front, the same way: the thigh fills out to the belly's outline, so there is no ledge above the legs
        const w = smooth(y.crotch - 9, y.crotch + 1, yy) * fill(sn, sharp);
        return w <= 0 ? z : lerp(z, Math.max(z, frontOutline(x, yy, half, e)), w);
      }
      const w = smooth(y.crotch - 9, y.crotch + 1, yy) * fill(-sn, sharp); if (w <= 0) return z;
      // Take the hip outline itself, not whichever sticks out further: the thigh's own cheek is a little fuller than
      // the hip's, and where the leg ended under the torso that difference showed as a flat top on the buttock.
      return lerp(z, backOutline(x, yy, half, e), w);
    };
    // The lower body is one surface on each side, not a leg pushed into a torso. Up to the crotch line it is the
    // thigh (p: 0 = inside, 0.25 = front, 0.5 = outside, 0.75 = back); over the next CAPH centimetres the same ring
    // opens out into half of the hip section (p: 0 = centre front, 0.5 = side, 1 = centre back). Trousers are
    // drafted on the same construction, with ease.
    // Towards the crotch the inside of each thigh swells in to the centre line and flattens against it. So the gap
    // between the legs ends in an arch, and above it the two sides share a strip along the centre plane: the
    // crotch, which has length from front to back. Without that strip the legs met in a single point, with a pit
    // in front of it and behind it.
    const archH = 5 * big, inF = 0.35, pStar = Math.acos(1 - inF) / TAU;
    const shiftIn = q => {
      const t = clamp((q - (y.crotch - archH)) / archH, 0, 1), width = gapH + inF * legTop.rx;
      const shift = width * t * t * (3 - 2 * t);
      if (!pelvicFit) return shift;
      // Let the arch fade into the inner thigh without a line where the swelling starts.
      const h = Math.min(0, q - y.crotch) / (2.2 * big);
      return lerp(shift, width * Math.exp(-h * h), pelvicFit);
    };
    // Lower the same rounded arch at the front. Compressing the transition
    // vertically left a shelf across both inner thighs on the male presets.
    const archF = 0.4, shiftAt = (q, sn) => {
      if (male) return shiftIn(q + dropAt(sn));
      const w = sn > 0 && apexDrop > 0 ? smooth(0.1, 0.7, sn) * pouchK : 0; if (w <= 0) return shiftIn(q);
      const h = archH * lerp(1, archF, w), t = clamp((q - (y.crotch - apexDrop * w - h)) / h, 0, 1); return (gapH + inF * legTop.rx) * t * t * (3 - 2 * t); };
    // Fat on the inside of the thigh (thighIn, cm): Thigh widens the thigh outwards, its inner edge kept; this swells its
    // inside in towards the other thigh, as the inside of the crotch swells in above (shiftAt), fullest over the upper third
    // of the thigh and gone by the crotch line and the knee, so the crotch the seams are fitted to stays as it was. It is not
    // flattened against the centre plane, as the crotch is: the two thighs then go into each other a little where they
    // touch, and look pressed together standing; flattened, they showed a flat face on the inside once the feet were apart,
    // as the stance turns the legs after they are made. The cloth over it does the same, so a pattern gets the girth.
    const thIn = clamp(M.thighIn || 0, 0, 12), fatIn = q => { if (!thIn) return 0; const h = (y.crotch - q) / (y.crotch - y.knee); return h <= 0 || h >= 1 ? 0 : thIn * smooth(0, 0.18, h) * (1 - smooth(0.4, 1, h)); };
    const ringX = (S, cs, q, lo = 0, sn = 0) => { const w = smooth(0, 0.45, cs), d = S.cx - S.rx * cs - shiftAt(q, sn) * w + 0.5 - lo; return lo + (d <= 0 ? 0 : d * d / (d + 0.5)) - fatIn(q) * w; };
    // The thigh's girth with that fat: by as much as the ring round it, as the tape would go round it, is longer with it
    // than without.
    if (thIn) { const plain = legGirth, ring = (yy, fat) => { const S = legSect(yy); let L = 0, P = null;
        for (let i = 0; i <= 96; i++) { const th = TAU * i / 96, cs = Math.cos(th), sn = Math.sin(th), w = smooth(0, 0.45, cs), d = S.cx - S.rx * cs - shiftAt(yy, sn) * w + 0.5, Q = [(d <= 0 ? 0 : d * d / (d + 0.5)) - fat * w, S.cz + S.rz * sn];
          if (P) L += Math.hypot(Q[0] - P[0], Q[1] - P[1]); P = Q; }
        return L; };
      legGirth = yy => { const f = fatIn(Math.min(yy, y.crotch)); return f ? plain(yy) * ring(Math.min(yy, y.crotch), f) / ring(Math.min(yy, y.crotch), 0) : plain(yy); }; }
    // angle round the hip section for ring position p: at the crotch line the part of the ring lying on the centre
    // plane belongs to centre front and centre back; by the top of the transition the ring is spread evenly again
    const thOf = (p, q) => { const even = p * PI; return q >= y.crotch + CAPH ? even : lerp(PI * clamp((p - pStar) / (1 - 2 * pStar), 0, 1), even, smooth(y.crotch, y.crotch + CAPH, q)); };
    // How far the ring has opened into the hip section at fraction s of the transition. On the inside of the thigh
    // it turns the corner at once (the underside of the crotch is level); round the front, outside and back it
    // leaves the thigh smoothly, or the crotch line shows as a crease right round the leg.
    const blendB = (p, s) => lerp(s * s * (3 - 2 * s), 1 - Math.pow(1 - s, 2.4), smooth(-0.3, 0.7, Math.cos(TAU * p)));
    // Above the crotch line the part of the ring that lay on the centre plane has no depth of its own any more: it
    // starts from the front (or back) end of the crotch. Left where it was, it pulled a hollow into the lower belly
    // and into the cleft as the ring spread out again.
    const pEff = (p, q) => q <= y.crotch ? p : lerp(p, clamp(p, pStar, 1 - pStar), smooth(0, 0.6, q - y.crotch));
    // Above the crotch line the thigh's own ring, which the blend starts from, goes on growing as it did below (straight on;
    // the blend has handed over to the hip by CAPH). Held at once, the side of the thigh stood still there and then caught up
    // with the hip: a band round the outside of the thigh.
    // It keeps its own rate only as far as the hip itself still widens there; the rest eases off over RD (a large seat set
    // high can leave the hip narrower than the crotch line, and a thigh growing on into it stood out in a dent at the side).
    // A thigh that narrows as it comes up (a full one, wider below than at the crotch line) stops narrowing within about
    // 1.5 cm: narrowing on, it made a waist above the crotch line, a groove round the side, before the hip took over.
    const legUp = (() => { const A = legSect(y.crotch), Z = legSect(y.crotch - 0.05), k = ['cx', 'rx', 'rz', 'cz'], d = k.map(n => (A[n] - Z[n]) / 0.05); let q0 = NaN, S0 = null;
      const sl = d[0] + d[1], a = dSect[0];   // how fast the outside of the thigh, and the hip, widen going up
      // the share of the thigh's way kept: on a widening thigh, about as much as the hip keeps up with; on a narrowing one,
      // less the faster it narrows. The small `ke` makes it one smooth share for every thigh and hip, so sliders that turn
      // the thigh, the hip or both from widening to narrowing move the surface smoothly (a / sl jumped where both are flat).
      const ke = 0.02, keep = clamp((a + ke) / (ke + Math.abs(sl)), 0, 1), R = lerp(RD, 1.5, smooth(0, 0.2, -sl));
      return q => { if (q <= y.crotch) return legSect(q); if (q !== q0) { const t = q - y.crotch, te = keep * t + (1 - keep) * R * (1 - Math.exp(-t / R)); S0 = Object.freeze(Object.fromEntries(k.map((n, i) => [n, A[n] + d[i] * te]))); q0 = q; } return S0; }; })();
    // Evaluate the hip at the final x of each point, using the width of the same ring.
    // Taking the fuller of the two profiles left a diagonal ridge where they crossed.
    // Fade back to the original surface at the sides and underneath the arch.
    const blendFront = (x, z, S, sn, q, b = 0) => {
      const h = (q - y.crotch) / big;
      if (!pelvicFit || sn < 0 || h <= -11 || h >= 6) return z;
      const t = smooth(0, 6, h), F = outSect(q);
      const side = lerp(ringX(S, -1, Math.min(q, y.crotch)), F.a, t);
      const u = clamp(Math.abs(x) / side, 0, 1);
      const cz = S.cz * (1 - t);
      const hip = cz + (F.df - cz) * Math.pow(1 - u ** (2 / E), E / 2);
      const w = smooth(-11, 1.2, h) * smooth(0, 0.68, sn);
      const thigh = S.cz + S.rz * sn;
      const shape = lerp(lerp(thigh, hip, w), hip, b);
      return lerp(z, shape, pelvicFit * smooth(0, 0.35, sn));
    };
    // The hollow under each cheek, along the same arc as its fold (foldUp): up at the cleft, down under the middle of the cheek
    // and up again towards the side.
    const tuck = (x, q, sn) => {
      const h0 = (q - y.crotch) / big; if (!pelvicFit || sn >= 0 || h0 <= -19 || h0 >= 4.5) return 0;
      const u = Math.abs(x) / c0[1], h = h0 - 3.4 * (1 - smooth(0, 0.5, u)) - 2.4 * smooth(0.45, 0.95, u) + 0.9;
      return pelvicFit * smooth(0, -3.9, h) * smooth(-17, -3.9, h) * fill(-sn, 0) * smooth(0.03, 0.34, u) * (1 - smooth(0.35, 0.85, u)) * (1 - smooth(-2.5, 0.9, h0)) * 1.9 * big;   // gone just above the crotch line, where the back is the hip's own
    };
    const lower = (sgn, p, q) => {
      const qc = Math.min(q, y.crotch), S = legUp(q), pe = pEff(p, q), cs = Math.cos(TAU * pe), sn = Math.sin(TAU * pe);
      let lx = ringX(S, cs, qc, 0, sn);
      if (q > y.crotch) lx *= lerp(1, smooth(pStar, pStar + 0.07, Math.min(pe, 1 - pe)), smooth(0, 0.6, q - y.crotch));   // the two sides close on the centre plane, with no slit between them
      const L = [sgn * lx, q, hipBack(lx, S.cz + S.rz * sn - legBack(p, q), sn, q)];
      if (q <= y.crotch) L[2] += tuck(lx, q, sn);
      if (q <= y.crotch) {
        const front = blendFront(lx, L[2], S, sn, q);
        return [L[0], q, front + frontPouch(lx, q, sn, front)];
      }
      const T = torso(sgn * thOf(p, q), q, true), s = (q - y.crotch) / CAPH;
      if (s >= 1) return T;
      const b = blendB(p, s), X = lerp(L[0], T[0], b);
      // On the back both ends lie on the hip's outline (or nearly), and a straight line between them cut inside it: a crease
      // rising across each cheek from the cleft. What the line falls short of the outline is added back, which is nothing
      // at either end.
      // It is added as far as the thigh's end lies on the outline (less and less towards the side), and read at softened
      // x, as hipBack reads it.
      const z = lerp(L[2], T[2], b), out = x => backOutline(softX(x, q), q);
      if (sn < 0) return [X, q, z + pullBack(sn, q) * (out(X) - lerp(out(L[0]), out(T[0]), b)) + tuck(X, q, sn)];
      const front = blendFront(X, z, S, sn, q, b);
      return [X, q, front + frontPouch(X, q, sn, front)];
    };
    // the front end of the strip where the two sides lie together at height q (NaN: they do not meet there; above the
    // crotch line, where it was at the crotch line)
    const stripEnd = q0 => {
      const q = Math.min(q0, y.crotch), S = legUp(q), at = p => ringX(S, Math.cos(TAU * p), q, 0, Math.sin(TAU * p)); let hi = 0.25, lo = NaN;
      for (let p = 0.25; p >= 0; p -= 0.005) { if (at(p) <= 0) { lo = p; break; } hi = p; }
      if (lo !== lo) return NaN; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(m) <= 0) lo = m; else hi = m; } return lo;
    };
    if (pouchP > 0) {   // the mound, measured on the body without it (pouchE is still null): its top pouch before the front at the crotch line, its lower edge a little under where the two sides stop meeting in front
      const front = yy => lower(1, stripEnd(yy), yy)[2], cy = y.crotch - 3.5; let yb = y.crotch;
      while (yb > y.crotch - 3 * apexDrop && stripEnd(yb - 0.1) === stripEnd(yb - 0.1)) yb -= 0.1;
      frontMeet = y.crotch - yb;
      const top = front(y.crotch) + pouchP + 1 /* the crease, 2 cm wide there, takes half of that off */, up = y.crotch + CAPH - 0.5 - cy;
      pouchE = { cy, top, rxDn: (male ? 0.94 : 1.5) * pouchW, rxUp: 1.2 * pouchW, up, dn: Math.max(1.5, cy - yb + 0.5), rz: male ? 7 : Math.max(4, (top - front(yb) + 2) / 0.75),
        k: yy => lerp(2, 6, smooth(y.crotch - 1, cy + up * 0.85, yy)) };   // the crease round it: 2 cm wide low down, easing out to 6 cm up the belly, so its top runs smoothly into it
      Object.assign(man, { k: pouchK, meet: frontMeet, E: pouchE, cz: legSect(y.crotch).cz });
    }
    // Only the sideways position of lower(1, p, q), for many p at one height: the search in legSurf needs nothing else.
    // Everything that does not change with p is worked out once. Must give exactly what lower gives.
    const lowerX = q => {
      const qc = Math.min(q, y.crotch), S = legUp(q), up = q > y.crotch, s = (q - y.crotch) / CAPH, F = up ? sect(q, true) : null, u6 = smooth(0, 0.6, q - y.crotch);
      const even = q >= y.crotch + CAPH, wTh = smooth(y.crotch, y.crotch + CAPH, q), sh = shiftIn(qc), fq = fatIn(qc), s0 = s * s * (3 - 2 * s), s1 = 1 - Math.pow(1 - s, 2.4);
      return p => {
        const pe = up ? lerp(p, clamp(p, pStar, 1 - pStar), u6) : p, cs = Math.cos(TAU * pe);
        if (even && up) return F.a * spow(Math.sin(p * PI), E) + Math.sin(p * PI) * (q > yForm ? formAt(p * PI, q) : 0);
        const sd = apexDrop > 0 ? dropAt(Math.sin(TAU * pe)) : 0, d = S.cx - S.rx * cs - (sd > 0 ? shiftAt(qc, Math.sin(TAU * pe)) : sh) * smooth(0, 0.45, cs) + 0.5 - 0; let lx = 0 + (d <= 0 ? 0 : d * d / (d + 0.5)) - fq * smooth(0, 0.45, cs); if (!up) return lx;
        lx *= lerp(1, smooth(pStar, pStar + 0.07, Math.min(pe, 1 - pe)), u6);
        const th = lerp(PI * clamp((p - pStar) / (1 - 2 * pStar), 0, 1), p * PI, wTh), Tx = F.a * spow(Math.sin(th), E), b = lerp(s0, s1, smooth(-0.3, 0.7, Math.cos(TAU * p)));
        return lerp(lx, Tx, b);
      };
    };
    // Depth of that surface (front or back) at sideways position x, at rest: what swimwear has to lie on.
    // null where there is no body at that x (between the thighs, or beyond the hip).
    const legSurf = (x, yy, back) => {
      const ax = Math.max(0.35, Math.abs(x)), X = lowerX(yy); let lo = back ? 1 : 0, hi = 0.5;   // on the centre line itself: just outside the strip where the two sides lie together, so the front (or back) end of the crotch
      // under a man's crotch the ring comes closest to the centre line round the front, not at its inside (his arch is lower
      // in front): the search starts from there
      if (!back && apexDrop > 0 && yy <= y.crotch) { let bx = X(0); for (let i = 1; i <= 24; i++) { const p = 0.3 * i / 24, v = X(p); if (v < bx) { bx = v; lo = p; } } }
      if (ax >= X(0.5) || ax < X(lo)) return null;
      if (yy === y.crotch + CAPH) {   // the ring is the whole hip section here: X is a sine raised to a power, so the search can go by the angle
        const pa = Math.asin(Math.pow(ax / sect(yy, true).a, 1 / E)) / PI;
        for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (back ? m > 1 - pa : m < pa) lo = m; else hi = m; }
      } else for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (X(m) < ax) lo = m; else hi = m; }
      return lower(1, (lo + hi) / 2, yy)[2];
    };
    const leg = (sgn, psi, yy) => poseLeg(sgn, lower(sgn, psi, yy));

    // -------- arms: th = 0 is the outside of the arm, ±π the underarm, positive th is the front.
    // Pose: armOut swings the arm away from the body, armFwd swings it forwards, elbow bends the forearm forwards.
    // The tape for `arm` starts at the shoulder point, on top of the shoulder; the joint the arm turns about is armDrop below it,
    // so from the joint to the wrist it is armLen. t runs along armLen. (Running it over the whole of `arm` made every arm 5 cm too long.)
    const armDrop = M.chest * 0.052 + 0.5, armLen = M.arm - armDrop, handLen = 0.108 * M.height * (M.handK || 1);   // handLen: wrist to fingertip, hand flat
    /* arm girths in cm (upperArmG at the biceps, forearmG at its fullest, wristG), where given */
    const armR0 = M.upperArmG || M.forearmG || M.wristG
      ? (() => { const uR = (M.upperArmG || M.chest * ARM_G) / TAU, fR = (M.forearmG || M.chest * 0.0425 * TAU) / TAU, wR = (M.wristG || M.chest * 0.031 * TAU) / TAU; return SF.pchip([0, 0.27 * armLen, 0.5 * armLen, 0.63 * armLen, armLen], [Math.min(uR, M.chest * 0.055), uR, 0.5 * (uR + fR) * 0.84, fR, wR]); })()
      : SF.pchip([0, 0.27 * armLen, 0.47 * armLen, 0.62 * armLen, armLen], [0.0515, ARM_G / TAU, 0.0405, 0.0425 + 0.004 * (mus - 0.2), 0.031].map(k => M.chest * k));   // fuller at the biceps and just below the elbow, slim between
    // The upper arm's own girth (M.upperArm, round the biceps) scales the arm: fully over the upper arm, half at the shoulder joint,
    // less and less down the forearm, and not at all at the wrist, so a heavy arm is heavy above the elbow, as arms are.
    const armBaseG = SF.upperArmOf(M), armK = (M.upperArm > 0 ? M.upperArm : armBaseG) / armBaseG, armW = SF.pchip([0, 0.27 * armLen, 0.45 * armLen, 0.63 * armLen, armLen], [0.5, 1, 1, 0.4, 0]);
    const armRG = t => armR0(t) * lerp(1, armK, armW(clamp(t, 0, armLen)));
    // Over the lower forearm (armCuff: 16 cm on a hand 19 long, but never up to the elbow's bend) the arm narrows to the wrist and flattens
    // from a circle to an oval. The wrist goes with the hand's size and only partly with the chest, unless its girth is given. armR is the
    // radius of the circle as long round as the arm, armOval that circle's two stretches: thinner palm to back, wider thumb to little finger.
    const handU = handLen / 19.15, armCuff = Math.min(16 * handU, 0.5 * armLen - 4.5), WR = 2.42, wristR = M.wristG ? M.wristG / TAU : handU * WR * lerp(1, M.chest * 0.031 / (handU * 3), 0.4);
    const narrow = t => smooth(armLen - armCuff, armLen + 0.3, t), armR = t => lerp(armRG(t), wristR, narrow(t)), armOval = t => { const k = narrow(t); return [lerp(1, 2.1 / WR, k), lerp(1, 2.7 / WR, k)]; };
    const P0 = Object.fromEntries(SF.POSE.map(d => [d.key, d.def]));
    const makeArms = pose => {
      const tE = 0.5 * armLen;
      const arm = sgn => {
        const pv = k => (sgn < 0 && pose[k + 'R'] !== undefined ? pose[k + 'R'] : pose[k] ?? P0[k]) * PI / 180, f = pv('armFwd'), be = pv('elbow');   // the right arm may have its own values
        const tw = pv('armTwist'), ft = pv('forearmTurn'), wr = pv('wrist'), ws = pv('wristSide');
        const r0 = M.chest * 0.052, S = [sgn * (M.shoulder / 2 - r0 - 0.1), y.shoulder - armDrop, -0.2 + 0.35 * (fdf(y.armpit) - fdb(y.armpit))];   // as far back as the chest's middle is, or the armhole gapes behind   // the joint stays inside the shoulder whatever the arm's girth
        const axes = a => {
          const d = [sgn * Math.sin(a), -Math.cos(a) * Math.cos(f), Math.cos(a) * Math.sin(f)];
          const u = [sgn * Math.cos(a), Math.sin(a) * Math.cos(f), -Math.sin(a) * Math.sin(f)];
          const w = [-sgn * (u[1] * d[2] - u[2] * d[1]), -sgn * (u[2] * d[0] - u[0] * d[2]), -sgn * (u[0] * d[1] - u[1] * d[0])];
          // The twist turns the arm about its own length, so the elbow bends in a turned plane: a positive twist brings the
          // forearm in across the body (u points away from the body on both arms, so the same formula serves both sides).
          // u and w stay the axes at the shoulder, which garments read there; uT and wT are the twisted ones, below the elbow.
          const uT = tw ? u.map((v, i) => v * Math.cos(tw) + w[i] * Math.sin(tw)) : u, wT = tw ? w.map((v, i) => v * Math.cos(tw) - u[i] * Math.sin(tw)) : w;
          return { d, u, w, uT, wT, d2: d.map((v, i) => v * Math.cos(be) + wT[i] * Math.sin(be)) };
        };
        // An arm hanging close to the side rests against it: on a full figure the arms out as far as a slim one's passed
        // through the torso, and a coat with room over the hips then covered the arms and their sleeves whole. The arm is
        // swung out, never in, until along its length below the armpit it sinks into the side by no more than 1 cm (the
        // flesh of the two giving a little), the side measured as far out as the torso reaches where the arm is.
        const side = (yy, zc, r) => { let x = 0; for (let i = 0; i <= 12; i++) { const P = torso(sgn * lerp(0.75, 2.39, i / 12), yy, false, true); if (Math.abs(P[2] - zc) < r) x = Math.max(x, sgn * P[0]); } return x; };
        const sink = a => {
          const { d, d2 } = axes(a); let worst = -Infinity;
          for (let k = 0; k <= 8; k++) {
            const t = armLen * lerp(0.45, 1, k / 8), t1 = Math.min(t, tE), t2 = Math.max(0, t - tE), c = [0, 1, 2].map(i => S[i] + d[i] * t1 + d2[i] * t2);
            if (c[1] > y.armpit - 2 || c[1] < y.crotch + 2) continue;
            const r = armR(t); worst = Math.max(worst, side(c[1], c[2], r) - (sgn * c[0] - r) - 1.5);
          }
          return worst;
        };
        let a = pv('armOut');
        if (f < 0.6 && be < 0.6 && sink(a) > 0) { let lo = a, hi = Math.min(a + 0.8, 1.5); if (sink(hi) <= 0) { for (let n = 0; n < 9; n++) { const m = (lo + hi) / 2; if (sink(m) > 0) lo = m; else hi = m; } } a = hi; }
        return { S, ...axes(a), tE, be, tw, ft, wr, ws, out: a };
      };
      const arms = { 1: arm(1), '-1': arm(-1) };
      // frame of the arm at distance t from the shoulder: centre, direction, the outward axis u and the forward axis w.
      // The twist grows down the upper arm from nothing at the joint (so a sleeve head stays on its armhole) to all of it
      // before the elbow bends. The forearm turn (palm down to palm up) grows down the forearm and is all there where the
      // drawn hand's cuff begins, which turns with the hand.
      const frame = (sgn, t) => {
        const A = arms[sgn], b = A.be * smooth(tE - 4, tE + 4, t), cb = Math.cos(b), sb = Math.sin(b), t1 = Math.min(t, tE), t2 = Math.max(0, t - tE);
        const tw = A.tw && A.tw * smooth(2, tE - 4, t), u0 = tw ? A.u.map((v, i) => v * Math.cos(tw) + A.w[i] * Math.sin(tw)) : A.u, w0 = tw ? A.w.map((v, i) => v * Math.cos(tw) - A.u[i] * Math.sin(tw)) : A.w;
        let u = u0, w = w0.map((v, i) => v * cb - A.d[i] * sb);
        const ft = A.ft && A.ft * smooth(tE + 2, armLen - armCuff, t); if (ft) { const u1 = u.map((v, i) => v * Math.cos(ft) - w[i] * Math.sin(ft)); w = w.map((v, i) => v * Math.cos(ft) + u[i] * Math.sin(ft)); u = u1; }
        return { A, c: [0, 1, 2].map(i => A.S[i] + A.d[i] * t1 + A.d2[i] * t2), d: A.d.map((v, i) => v * cb + w0[i] * sb), u, w };
      };
      // the hand's frame: c the wrist, y along the fingers, x the way the palm faces, z the thumb's side. The wrist bends
      // y towards the palm by wrist, then towards the thumb by wristSide; bent = false gives the forearm's own frame.
      const hand = (sgn, bent = true) => {
        const A = arms[sgn], F = frame(sgn, armLen), cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
        let y = F.d, x = F.u.map(v => -v), z = cr(x, y).map(v => v * sgn);
        if (bent && A.wr) { const c = Math.cos(A.wr), s = Math.sin(A.wr), y1 = y.map((v, i) => v * c + x[i] * s); x = x.map((v, i) => v * c - y[i] * s); y = y1; }
        if (bent && A.ws) { const c = Math.cos(A.ws), s = Math.sin(A.ws), y1 = y.map((v, i) => v * c + z[i] * s); z = z.map((v, i) => v * c - y[i] * s); y = y1; }
        return { c: F.c, x, y, z };
      };
      const point = (sgn, th, t, r) => {
        const F = frame(sgn, t), rr = r === undefined ? armR(clamp(t, 0, armLen)) : r, o = armOval(t), c = Math.cos(th) * rr * o[0], s = Math.sin(th) * rr * o[1];
        return [F.c[0] + F.u[0] * c + F.w[0] * s, F.c[1] + F.u[1] * c + F.w[1] * s, F.c[2] + F.u[2] * c + F.w[2] * s];
      };
      return { arms, frame, point, hand };
    };
    const posed = makeArms({ ...P0, ...Object.fromEntries(SF.POSE.map(d => [d.key, M[d.key] ?? d.def])), ...Object.fromEntries(SF.POSE_R.filter(d => M[d.key] !== undefined).map(d => [d.key, M[d.key]])) });
    const arms = posed.arms, armPoint = posed.point, armFrame = posed.frame, handFrame = posed.hand;
    const pose = (k, sgn) => (sgn < 0 && M[k + 'R'] !== undefined ? M[k + 'R'] : M[k]) ?? P0[k];   // a pose setting for one side, in its own unit
    const rest = makeArms(P0);   // patterns are drafted from the resting pose, so a pose never changes a cut piece
    return { M, y, armBaseG, pouchLow: pouchE ? pouchE.cy - pouchE.dn : null /* how low a man's fullness reaches */, pouchRx: pouchE ? Math.max(pouchE.rxDn, pouchE.rxUp) : 0 /* and how far out to the side */, pelvicFit, neckR, bustTh, CAP, CAPH, gapH, pivX, shiftIn, ringX, thOf, blendB, pEff, lower, sect, torso, girth, bump, legSect, outSect, pouch, pouchZ, frontPouch, pouchOn: pouchP > 0, pouchK, frontMeet, frontDrop: apexDrop, leg, legSurf, hipBack, backOutline, frontOutline, legGirth, seat, legBack, seatY, seatTh, yPiv, yMidThigh: ymid, poseLeg, poseLow, legRot, footFrame, legSwing: legs.legSwing, legPosed: legs.legPosed, poseLegs: makeLegs, hipDrop, arms, armLen, handLen, armCuff, armR, armOval, armPoint, armFrame, handFrame, pose, rest, poseArms: makeArms };   // poseArms: the arms in another pose, for taking hold of them on the Pose page
  };
})();
// ============================================================ part 2: garment surfaces, pattern pieces, operations
(() => {
  const { lerp, clamp, smooth, PI, TAU } = SF;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0));
  const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  SF.vec = { sub, dot, cross, len, norm, dist, lerp3 };

