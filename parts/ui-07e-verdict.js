// -------- Cloth → Lab: the mannequin on its new outfit
// After each Randomize on the Lab, and nowhere else, a caption under the figure says what the outfit is for, and what the
// mannequin has to say about it. Some of it goes by what is worn (a fur, five fabrics, a coat over a swimsuit), the rest is
// dealt from a deck, so nothing comes again until all of it has been. The occasions are counted: there is a set to complete.
const OCCASIONS = [
  'Returning a library book eleven years late', 'Meeting the parents. Not yours', 'A second interview at a lighthouse', 'Collecting a prize for somebody else',
  'The funeral of a distant and unpopular uncle', 'Being the only witness', 'Parents’ evening, without children', 'Opening a small bridge', 'A duel, as the second',
  'Selling a boat you do not own', 'The office party you organised and nobody came to', 'Waiting for a ferry that was cancelled in 1987', 'A blind date with a surveyor',
  'Being painted by someone who paints only horses', 'Complaining about soup', 'Judging a marrow competition', 'Standing next to a more important person', 'Jury duty, day nineteen',
  'The reunion of a band that never broke up', 'Going back in because you forgot your keys', 'A museum, on the free day', 'Being asked to leave a museum', 'Moving a piano by eye',
  'An audition for a tree', 'Announcing the raffle', 'Winning the raffle, and it being the ham', 'Explaining the invoice', 'Inheriting a caravan', 'A seance with a waiting list', 'Leaving by the window, politely',
  'Haunting a mid-sized hotel', 'A ribbon-cutting where the scissors are missing', 'Presenting the weather, wrongly', 'The night bus, at dawn', 'A press conference about a goose',
  'Becoming mayor by accident', 'Asking for the manager of the sea', 'Walking a very small dog past a very large one', 'A wedding, table nine', 'Leading a tour of a building you have never been in',
];
// Those that ask for something: `on` is given the outfit (see outfitOf).
const OCCASIONS_IF = [
  [o => o.over && o.swim, 'Swimming, but it is a secret'], [o => o.fur, 'Being mistaken for the host’s cat'], [o => o.fur && o.fabs > 2, 'Hibernating with colleagues'], [o => o.shiny, 'Being found easily from the air'],
  [o => o.shiny && o.over, 'Arriving at 2 a.m. from the year 2350'], [o => o.leather, 'Riding pillion on a lawnmower'], [o => o.leather && o.over, 'Resigning by motorbike'], [o => o.sheer, 'Having nothing to hide, and saying so'],
  [o => o.fabs >= 6, 'Paying in samples'], [o => o.fabs >= 4, 'Settling a dispute between curtains'], [o => o.fabs === 1 && !o.printed, 'Being described to the police as “normal”'], [o => o.printed > 2, 'Losing an argument with a sofa'],
  [o => /trench/.test(o.words), 'Following somebody who knows'], [o => /tuxedo|smoking|dinner/.test(o.words), 'Defusing something, at a buffet'], [o => /gown|ball/.test(o.words), 'Descending a staircase on purpose'], [o => /parka|anorak|ski/.test(o.words), 'An expedition to the big supermarket'],
  [o => /hi-?vis/.test(o.words), 'Walking into any building in the world'], [o => /track|jogg|legging|gym|sport/.test(o.words), 'Thinking about running'], [o => /corset|bustier/.test(o.words), 'Breathing in, for the evening'], [o => /knit|sweater|cardigan|mohair|wool/.test(o.words), 'Knowing a great deal about owls'],
  [o => /pyjama|night|robe/.test(o.words), 'A video call, from the waist up'], [o => /cargo|work/.test(o.words), 'Looking into a hole with three other people'], [o => /leopard|zebra|tiger|snake/.test(o.look), 'Being released back into the wild'], [o => /floral|flower|rose|daisy|bloom/.test(o.look), 'Hiding in a garden centre'],
];
const REMARKS = [
  ['I have no opinion. I have no brain. And yet.', 0, 0], ['Say what you like. I am holding this pose for six hours.', 0, 8], ['My arms go down, you know. Nobody asks.', 20, 0], ['It fits. That was never the problem.', 0, -14],
  ['I would like to speak to the slider.', 34, 0], ['Somebody drafted this. On purpose. Seam by seam.', 0, -22], ['I have been a mannequin for some time and this is a Tuesday.', 0, 0], ['Do not dress me like this and then go quiet.', -28, 4],
  ['Bold. I say that about bridges, too.', 0, 12], ['In a window, people would slow down. Not stop.', 40, 0], ['I am told it is fashion if you do not blink. I cannot blink.', 0, 0], ['The left sleeve is fine.', 38, -12],
  ['I looked down. I would not recommend it.', 0, -25], ['Finally. Something to be buried in.', 0, 16], ['Every seam is real. So is the feeling.', 0, -10], ['There are people who would pay for this. There are people who would pay for it to stop.', -34, 0],
  ['I had a dream I was a coat stand. It was going well.', -20, 14], ['Good. Nobody will ask me for directions.', 44, 0], ['Is there a mirror? No? Kind of you.', -38, 0], ['I feel like the second-best thing in a small museum.', 0, 10],
  ['You stopped on this one. I am choosing to feel something about that.', 0, 0], ['My agent will hear about this. I will need an agent.', 26, 8], ['It has pockets, or it has none, and either way I have no phone.', 0, -20], ['Tell them it was a gift.', -42, -6],
];
const REMARKS_IF = [
  [o => o.over && o.swim, 'Warm on top. A plan forms.', 0, -18], [o => o.fabs >= 6, n => `${n.fabs} fabrics. They have not been introduced.`, 0, -20], [o => o.changes === 0, 'Exactly as designed. I expected more of you.', 0, 0], [o => o.changes > 12, n => `${n.changes} changes from the design. The designer has gone for a walk.`, 30, 0],
  [o => o.fur, 'It is not breathing. I checked twice.', 0, -24], [o => o.sheer, 'There is a draught, and there is no window.', -30, 0], [o => o.shiny, 'If a plane lands, that is on you.', 0, 24], [o => o.leather, 'I creak now.', 24, -6],
  [o => o.printed > 2, 'The patterns have started talking among themselves.', -24, -14], [o => /hi-?vis/.test(o.words), 'At last, traffic will respect me.', 36, 0], [o => /turtle|roll|mohair/.test(o.words), 'It itches. I assume.', 0, 10],
];
// Said once, at that many outfits. They are the reason to go on: each one half promises the next.
const TALLY = { 3: ['Three. You are a person who presses things.', 30, 0], 5: ['Five. At ten I tell you something about the owner of this shop.', 0, 0], 10: ['Ten. The owner is asleep. That is all I know.', -36, 0], 15: ['Fifteen. The machine in the back has stopped pretending to rest.', 40, 0],
  20: ['Twenty. I had a favourite. It was four ago. You will not see it again.', 0, -25], 30: ['Thirty. Somewhere, a bolt of cloth is telling its children about you.', 0, 14], 40: ['Forty. We have now worn more than most villages.', 0, 0], 50: ['Fifty. I have started to look forward to it. Do not tell the glove counter.', -40, 0],
  75: ['Seventy-five. If I had a hand free I would wave.', 26, 6], 100: ['One hundred. I nodded. It took everything. You may go home.', 0, -25], 101: ['You did not go home.', 0, 0], 150: ['One hundred and fifty. I am going to say it. It was the first one.', 0, -20] };
const AGAIN = ['Randomize', 'Randomize', 'Randomize again', 'Randomize once more', 'Randomize, last one', 'Randomize, the real last one', 'Randomize. Go on', 'Randomize, for science', 'Randomize, it nearly had it', 'Randomize, nobody is counting', 'Randomize, one is counting'];
const LAB_KEY = 'sew-fantasy:lab:v1', lab = { n: 0, seen: new Set(), decks: {}, all: [...OCCASIONS_IF.map(r => r[1]), ...OCCASIONS] };
try { for (const i of JSON.parse(localStorage.getItem(LAB_KEY) || '[]')) if (lab.all.includes(i)) lab.seen.add(i); } catch (e) { /* no storage */ }
// The outfit in the words the rules go by: L is the list from SF.labOutfit, or one garment.
function outfitOf(recs) {
  const fabs = new Map(); for (const r of recs) for (const f of [r.fabric, ...Object.values(r.over || {})]) if (f && f.cloth) fabs.set([f.cloth, f.print, f.colour].join(), f);
  const F = [...fabs.values()], cl = F.map(f => SF.CLOTHS[f.cloth] || {}), names = cl.map(c => c.name || '').join(' ').toLowerCase(), words = recs.map(r => SF.GARMENTS[r.garment].name).join(' ').toLowerCase();
  return { words, look: (words + ' ' + F.map(f => (SF.PRINTS[f.print] || {}).name || '').join(' ')).toLowerCase(), fabs: F.length, printed: F.filter(f => f.print && f.print !== 'solid').length, changes: recs.reduce((n, r) => n + (r.lab ? r.lab.changes.length : 0), 0),
    over: recs.some(r => SF.slotOf(r.garment) === 'over'), swim: /swim|bikini|monokini/.test(words), fur: cl.some(c => c.fur), shiny: cl.some(c => (c.metal || 0) > 0.4) || /sequin|foil|glitter/.test(names), leather: /leather|suede|pvc|latex|vinyl/.test(names), sheer: /tulle|organza|chiffon|mesh|lace|net|sheer|voile/.test(names) };
}
// What is said of this outfit. A rule that fits is used twice in three times, if it has not just been.
function verdictOf(o, rnd = Math.random) {
  const fit = OCCASIONS_IF.filter(r => r[0](o)).map(r => r[1]).filter(t => !lab.seen.has(t)), occasion = fit.length && rnd() < 0.7 ? fit[Math.floor(rnd() * fit.length)] : SF.deal(lab.decks.occ ||= [], OCCASIONS, () => true, rnd);
  const T = TALLY[lab.n], own = !T && rnd() < 0.6 && SF.deal(lab.decks.own ||= [], REMARKS_IF.map((_, i) => i), i => i !== lab.own && REMARKS_IF[i][0](o), rnd), R = T || (typeof own === 'number' ? REMARKS_IF[own].slice(1) : REMARKS[SF.deal(lab.decks.say ||= [], REMARKS.map((_, i) => i), () => true, rnd)]); lab.own = own;
  return { occasion, say: typeof R[0] === 'function' ? R[0](o) : R[0], turn: R[1], nod: R[2] };
}
// Before the outfit is drawn: decide what is said of it, and turn the head to go with it. The pose the figure was given is
// kept, and is put back on leaving the page (labLeave).
function labReact(recs) {
  lab.n++; const v = lab.now = verdictOf(outfitOf(recs)); if (!lab.head) lab.head = [S.headTurn, S.headNod];
  S.headTurn = clamp(lab.head[0] + v.turn, -70, 70); S.headNod = clamp(lab.head[1] + v.nod, -25, 25);
}
// Once it is drawn: the caption, and the count.
function labSay() {
  const v = lab.now, el = $('verdict'); if (!v) return; const fresh = !lab.seen.has(v.occasion); lab.seen.add(v.occasion); const done = lab.seen.size >= lab.all.length;
  try { localStorage.setItem(LAB_KEY, JSON.stringify([...lab.seen])); } catch (e) { /* no storage */ }
  const line = (cls, t) => { const p = document.createElement('p'); p.className = cls; p.textContent = t; return p; };
  el.replaceChildren(line('for', 'An outfit for'), line('occ', v.occasion + '.'), line('say', v.say), line('tally', done ? 'Every occasion dressed for. There is no prize. There was never a prize.' : `${fresh ? 'New. ' : ''}Occasions dressed for: ${lab.seen.size} of ${lab.all.length}`));
  el.hidden = false;
}
// what the button says next, once busy has put its own words back
function labAgain() { $('rndType').textContent = AGAIN[lab.n < AGAIN.length ? lab.n : 2 + lab.n % (AGAIN.length - 2)]; }
function labLeave() { $('verdict').hidden = true; if (!lab.head) return; [S.headTurn, S.headNod] = lab.head; lab.head = null; needBody = true; }
