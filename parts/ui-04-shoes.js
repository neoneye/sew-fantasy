// A mannequin foot: heel, arch, instep and five toes, swept from sections along its length.
// Local axes: X towards the toes, Y up, Z to the outside of the foot. `heel` lifts the heel (cm) by bending
// at the ball, as on mannequins made to wear heeled shoes; the toes stay flat on the floor.
// Shoes are worn, not made here: they are ready-made and there is nothing to assemble. Each has the heel height it
// poses the foot at, a platform under the forefoot, and a sole thickness; the figure stands that much taller.
const SHOES = {
  none: { name: 'Barefoot' },
  flipflops: { name: 'Flip-flops', kind: 'flip', heel: 0, platform: 0, sole: 1.5, toe: 1.04, welt: 0.4, soleMat: 'pink', upMat: 'pinkClear' },
  heels: { name: 'Platform heels', kind: 'sandal', heel: 11, platform: 4, sole: 0.9, toe: 1.0, welt: 0.15, heelTop: 1.5, heelTip: 0.42, heelSq: 1, soleMat: 'cream', upMat: 'clear' },
  boots: { name: 'Knee boots', kind: 'boot', heel: 5.5, platform: 0.3, sole: 0.7, toe: 1.1, welt: 0.25, heelTop: 2.5, heelTip: 2.1, heelSq: 0.35, shaft: 7, soleMat: 'rubber', upMat: 'leather' },
  otk: { name: 'Over-the-knee boots', kind: 'boot', heel: 9, platform: 3.4, sole: 0.8, toe: 1.05, welt: 0.3, heelTop: 2.0, heelTip: 2.7, heelSq: 0.45, shaft: -17, soleMat: 'leopard', upMat: 'leopard' },
  hazmat: { name: 'Hazmat boots', kind: 'boot', heel: 1.4, platform: 1.3, sole: 1.5, toe: 1.07, welt: 0.75, heelTop: 3.3, heelTip: 3.3, heelSq: 0.3, shaft: 11, room: 1.5, soleMat: 'yellow', upMat: 'green' },
  yellowboots: { name: 'Yellow platform knee boots', kind: 'boot', heel: 10, platform: 3.4, sole: 0.8, toe: 1.04, toeN: 5, welt: 0.3, heelTop: 2.7, heelTip: 2.8, heelSq: 0.3, shaft: 4, soleMat: 'yellowGloss', upMat: 'yellowGloss', zip: 'white' },
  rainboots: { name: 'Black Chelsea rain boots', kind: 'boot', heel: 3, platform: 1.6, sole: 1.6, toe: 1.06, welt: 0.7, heelTop: 3.3, heelTip: 3.3, heelSq: 0.3, ankle: 9, room: 1, soleMat: 'rubber', upMat: 'matte', gore: 'gore', tab: 'gore', fillet: 1.5, smoothVamp: 'round' },
  // Split-toe ankle boots after the owner's reference photos: off-white leather, drawn as one skin from the sole to the top of a straight
  // shaft, a deep cleft between the big toe and the rest, a seam from it up the front, a thin brown sole and a round heel covered in the leather.
  tabi: { name: 'White split-toe boots', kind: 'boot', heel: 7.8, platform: 0.1, sole: 0.35, toe: 1.1, toeN: 2.7, welt: 0.1, heelTop: 2.75, heelTip: 2.6, heelSq: 1, heelMat: 'bone', heelCap: 0.05, heelIn: 0.75, ankle: 14, room: 0.7, soleMat: 'sole', upMat: 'bone', pipe: 0.8, straightTop: true, hideToes: true, onePiece: true },
  // Two black leather shoes after the owner's reference photos: tall motor-patrol boots laced over the instep, and laced cap-toe shoes.
  patrolboots: { name: 'Tall black patrol boots', kind: 'boot', heel: 2.6, platform: 0.2, sole: 0.9, toe: 1.08, welt: 0.35, heelTop: 3.2, heelTip: 3.2, heelSq: 0.3, shaft: 4, soleMat: 'rubber', upMat: 'leather', laces: 6 },
  derby: { name: 'Black cap-toe shoes', kind: 'boot', heel: 2.4, platform: 0, sole: 0.8, toe: 1.1, welt: 0.4, heelTop: 3.2, heelTip: 3.2, heelSq: 0.3, ankle: -1.6, soleMat: 'rubber', upMat: 'leather', laces: 4, cap: true },
  // Pull-on engineer boots after the owner's reference photos: a straight mid-calf shaft, a round toe, a wide stitched welt on a lug
  // sole, a buckled strap over the instep and a small one at the top, and a curb chain from the instep strap round the back of the heel.
  engineer: { name: 'Black engineer boots with heel chains', kind: 'boot', heel: 3.2, platform: 0.6, sole: 1.25, toe: 1.1, welt: 1.15, heelTop: 3.5, heelTip: 3.4, heelSq: 0.3, ankle: 21, room: 0.75, soleMat: 'rubber', upMat: 'oiled', pipe: 1, lug: 1.9, engineer: true },
  // Pointed ankle boots after the owner's reference photos: chocolate brown leather, a short close shaft with a zip up the inside,
  // a long pointed toe on a thin sole, and a slim tapered heel covered in silver.
  pointed: { name: 'Brown pointed ankle boots, silver heel', kind: 'boot', heel: 9.5, platform: 0, sole: 0.3, toe: 1.17, toeN: 1.25, welt: -0.04, wallDown: true, heelTop: 1.55, heelTip: 0.5, heelSq: 0.8, ankle: 9, room: 0.5, soleMat: 'rubber', heelMat: 'silver', upMat: 'chocolate', zip: 'gore', hideToes: true, smoothVamp: true, zipFoot: true, fillet: 0.9, heelIn: 0.45, frontSeam: true, straightTop: true, heelCap: 0.1 },
  // Tall chestnut wedge boots after the owner's reference photos: a straight pull-on shaft to the knee, and leather that goes on down
  // to the floor over a closed wedge, with a wooden window on each side that makes it look like a high heel, and small nails round it.
  wedge: { name: 'Brown wedge boots, wooden window', kind: 'boot', heel: 8.2, platform: 2.2, sole: 0.5, toe: 1.07, shaft: 3.5, room: 0.8, soleMat: 'seamDark', upMat: 'cognac', pipe: 1, straightTop: true, slouch: 0.28, hideToes: true, wedge: true },
  // Shoes in kinds and colours the list had few of: sneakers, pumps, flats, loafers, Mary Janes, slingbacks, mules, slides, sandals, espadrilles,
  // clogs, and boots for the outdoors; red, pink, navy, green, purple, white, tan and gold.
  whitesneakers: { name: 'White leather sneakers', kind: 'boot', heel: 0.8, platform: 0, sole: 2.6, toe: 1.08, welt: 0.45, heelTop: 3.4, heelTip: 3.4, heelSq: 0.3, ankle: -1.6, room: 0.6, soleMat: 'white', upMat: 'whiteLeather', laces: 5, laceMat: 'white', stripMat: 'seamBone', cap: true, capMat: 'seamBone' },
  hightops: { name: 'Red canvas high-top sneakers', kind: 'boot', heel: 0.6, platform: 0, sole: 2.2, toe: 1.08, welt: 0.45, heelTop: 3.4, heelTip: 3.4, heelSq: 0.3, ankle: 5, room: 0.7, soleMat: 'white', upMat: 'redCanvas', laces: 8, laceMat: 'white', cap: true, capMat: 'white', straightTop: true, fillet: 1.5, smoothVamp: 'round' },
  redpumps: { name: 'Red patent stiletto pumps', kind: 'boot', heel: 10, platform: 0, sole: 0.35, toe: 1.12, toeN: 1.6, welt: 0.05, wallDown: true, heelTop: 1.3, heelTip: 0.4, heelSq: 1, heelCap: 0.06, ankle: -1.6, room: 0.35, tuckToes: true, soleMat: 'seamDark', upMat: 'redPatent', heelMat: 'redPatent', line: [[0, 0.62], [0.3, 0.62], [0.45, 0.5], [0.62, 0.55], [0.72, 1.3], [1.2, 1.3]] },
  balletflats: { name: 'Pale pink satin ballet flats', kind: 'boot', heel: 0, platform: 0, sole: 0.35, toe: 1.06, toeN: 2, welt: 0.05, wallDown: true, ankle: -1.6, room: 0.3, soleMat: 'tan', upMat: 'pinkSatin', line: [[0, 0.55], [0.3, 0.55], [0.45, 0.45], [0.62, 0.5], [0.74, 1.3], [1.2, 1.3]] },
  loafers: { name: 'Burgundy penny loafers', kind: 'boot', heel: 2.2, platform: 0, sole: 0.7, toe: 1.08, welt: 0.25, heelTop: 3.2, heelTip: 3.2, heelSq: 0.3, ankle: -1.6, room: 0.45, soleMat: 'sole', upMat: 'burgundy', cap: true, capMat: 'burgundyDark', bands: [[0.5, 0.55, 'burgundyDark']], bandLift: 0.62, line: [[0, 0.7], [0.3, 0.68], [0.42, 0.85], [0.6, 1.2], [1.2, 1.2]] },
  maryjanes: { name: 'Black patent Mary Janes', kind: 'boot', heel: 3.5, platform: 0, sole: 0.6, toe: 1.07, toeN: 2.2, welt: 0.15, heelTop: 2.6, heelTip: 2.4, heelSq: 0.4, ankle: -1.6, room: 0.35, soleMat: 'rubber', upMat: 'blackPatent', bands: [[0.36, 0.41]], line: [[0, 0.6], [0.3, 0.6], [0.45, 0.45], [0.62, 0.55], [0.72, 1.3], [1.2, 1.3]] },
  slingbacks: { name: 'Navy slingback heels', kind: 'boot', heel: 7, platform: 0, sole: 0.35, toe: 1.12, toeN: 1.6, welt: 0.05, wallDown: true, heelTop: 1.6, heelTip: 0.6, heelSq: 0.8, heelCap: 0.06, ankle: -1.6, room: 0.35, tuckToes: true, soleMat: 'seamDark', upMat: 'navy', heelMat: 'navy', heelStrap: true, line: [[0, 0.15], [0.22, 0.18], [0.34, 0.45], [0.5, 0.5], [0.64, 0.6], [0.74, 1.3], [1.2, 1.3]] },
  mules: { name: 'Green velvet heeled mules', kind: 'boot', heel: 7, platform: 0, sole: 0.4, toe: 1.1, toeN: 1.8, welt: 0.05, wallDown: true, heelTop: 2.4, heelTip: 2.2, heelSq: 0.5, ankle: -1.6, room: 0.35, tuckToes: true, soleMat: 'seamDark', upMat: 'greenVelvet', heelMat: 'greenVelvet', line: [[0, 0.1], [0.3, 0.12], [0.42, 0.45], [0.55, 0.75], [0.66, 1.3], [1.2, 1.3]] },
  slides: { name: 'White pool slides', kind: 'sandal', heel: 0, platform: 0, sole: 2, toe: 1.03, welt: 0.5, soleMat: 'white', upMat: 'whiteRubber', toeBand: [0.42, 0.72], noAnkle: true },
  gladiators: { name: 'Tan gladiator sandals', kind: 'sandal', heel: 0, platform: 0, sole: 0.9, toe: 1.03, welt: 0.2, soleMat: 'sole', upMat: 'tanStrap', toeBand: [0.7, 0.75], bands: [[0.6, 0.64], [0.5, 0.54], [0.4, 0.44]], legRings: [6, 10, 14] },
  goldsandals: { name: 'Gold strappy heeled sandals', kind: 'sandal', heel: 10, platform: 0, sole: 0.4, toe: 1.0, welt: 0.1, heelTop: 1.3, heelTip: 0.4, heelSq: 1, soleMat: 'gold', heelMat: 'gold', upMat: 'gold', toeBand: [0.72, 0.77], bands: [[0.6, 0.64]] },
  espadrilles: { name: 'Navy canvas espadrilles', kind: 'boot', heel: 0, platform: 0, sole: 2.2, toe: 1.06, welt: 0.3, ankle: -1.6, room: 0.55, soleMat: 'jute', upMat: 'navyCanvas', line: [[0, 0.55], [0.3, 0.55], [0.45, 0.62], [0.6, 1.2], [1.2, 1.2]] },
  clogs: { name: 'Red leather clogs, wooden soles', kind: 'boot', heel: 0, platform: 0, sole: 3.2, toe: 1.08, toeN: 2, welt: 0.35, ankle: -1.6, room: 0.6, soleMat: 'wood', upMat: 'redLeather', line: [[0, 0.12], [0.3, 0.15], [0.42, 0.7], [0.55, 1.2], [1.2, 1.2]] },
  cowboyboots: { name: 'Tan cowboy boots', kind: 'boot', heel: 4.5, platform: 0, sole: 0.6, toe: 1.12, toeN: 1.7, welt: 0.2, heelTop: 2.6, heelTip: 2.0, heelSq: 0.4, shaft: 12, room: 0.6, soleMat: 'sole', upMat: 'cowboy', pipe: 1, fillet: 1.5, smoothVamp: 'round' },
  sheepskinboots: { name: 'Chestnut sheepskin boots', kind: 'boot', heel: 1, platform: 0, sole: 1.2, toe: 1.08, toeN: 2, welt: 0.3, heelTop: 3.4, heelTip: 3.4, heelSq: 0.3, shaft: 14, room: 1.3, soleMat: 'tan', upMat: 'chestnutSuede', pipe: 1, straightTop: true, fillet: 1.5, smoothVamp: 'round' },
  hikingboots: { name: 'Brown suede hiking boots', kind: 'boot', heel: 2, platform: 0.4, sole: 1.4, toe: 1.08, welt: 0.6, heelTop: 3.4, heelTip: 3.4, heelSq: 0.3, ankle: 8, room: 0.8, soleMat: 'rubber', upMat: 'brownSuede', laces: 7, laceMat: 'red', lug: 1.6, cap: true, capMat: 'seamDark', fillet: 1.5, smoothVamp: 'round' },
  gogoboots: { name: 'White go-go boots', kind: 'boot', heel: 4, platform: 0, sole: 0.6, toe: 1.06, toeN: 2.2, welt: 0.15, heelTop: 2.4, heelTip: 2.2, heelSq: 0.5, shaft: 8, room: 0.45, soleMat: 'white', upMat: 'whitePatent', zip: 'whitePatent', straightTop: true },
  brogues: { name: 'Tan brogue shoes', kind: 'boot', heel: 2.4, platform: 0, sole: 0.8, toe: 1.1, welt: 0.4, heelTop: 3.2, heelTip: 3.2, heelSq: 0.3, ankle: -1.6, soleMat: 'sole', upMat: 'brogueTan', laces: 4, laceMat: 'seamBrown', stripMat: 'seamBrown', cap: true, capMat: 'seamBrown' },
  purpleboots: { name: 'Purple suede ankle boots', kind: 'boot', heel: 7, platform: 0, sole: 0.4, toe: 1.1, toeN: 1.8, welt: 0.1, wallDown: true, heelTop: 2.4, heelTip: 2.2, heelSq: 0.5, heelCap: 0.06, ankle: 10, room: 0.5, soleMat: 'rubber', upMat: 'purpleSuede', heelMat: 'purpleSuede', zip: 'gore', straightTop: true, fillet: 1.5, smoothVamp: 'round', hideToes: true },
  glitterheels: { name: 'Silver glitter platform pumps', kind: 'boot', heel: 13, platform: 3, sole: 0.6, toe: 1.06, toeN: 2, welt: 0.15, heelTop: 1.6, heelTip: 0.7, heelSq: 0.9, ankle: -1.6, room: 0.35, soleMat: 'glitter', heelMat: 'glitter', upMat: 'glitter', ankleStrap: true, line: [[0, 0.6], [0.3, 0.6], [0.45, 0.5], [0.62, 0.6], [0.72, 1.3], [1.2, 1.3]] },
  chunky: { name: 'Chunky boots', kind: 'boot', heel: 3.5, platform: 3.2, sole: 1.3, toe: 1.05, welt: 0.6, heelTop: 3.3, heelTip: 3.2, heelSq: 0.25, shaft: 5, soleMat: 'rubber', upMat: 'leather' },
  // Victorian lace-up ankle boots after the owner's reference photo of a museum pair: silver-grey leather overlaid with gold-leaf scrolls and
  // leaves, with dark silk and its embroidered flowers showing between them on the shaft and the quarters, a gold toe cap with a shaped edge,
  // laced in gold right up the front with a silk tassel at the top, a slightly pointed toe and a low stacked Cuban heel.
  victorian: { name: 'Silver and gold Victorian lace-up boots', kind: 'boot', heel: 4.2, platform: 0, sole: 0.45, toe: 1.12, toeN: 1.7, welt: 0.12, heelTop: 2.7, heelTip: 2.3, heelSq: 0.5, heelMat: 'stack', ankle: 12, room: 0.45, soleMat: 'seamBrown', upMat: 'victFoot', shaftMat: 'victShaft', uvFold: true, laceMat: 'goldLace', shaftLaces: 'victBrass', tassel: 'goldSilk', fillet: 1.3, snug: 0.3, straightTop: true, smoothVamp: 'round', roundBack: true, tuckToes: true },
  // White canvas lace-ups after the owner's reference photos of an Edwardian pair: a pointed toe, six pairs of eyelets with white laces
  // tied in a bow, a waisted Louis heel covered in the canvas, on a thin pale leather sole.
  edwardian: { name: 'White Edwardian lace-ups, Louis heel', kind: 'boot', heel: 6, platform: 0, sole: 0.4, toe: 1.14, toeN: 1.45, welt: 0.12, heelTop: 2.8, heelTip: 1.4, heelSq: 0.9, louis: 2.0, heelCap: 0.07, liftMat: 'heelLeather', ankle: -1.6, room: 0.4, tuckToes: true, smoothToe: true, fine: true, roundBack: 0.12, backDepth: 1.0, soleMat: 'paleSole', upMat: 'whiteCanvas', heelMat: 'whiteCanvas', laces: 6, laceMat: 'lace', stripMat: 'bone', eyelets: 'pewter', flatLaces: true, aglet: 'pewter', quarter: 'bone', counter: 'whiteCanvas', line: [[0, 1.0], [0.14, 0.98], [0.26, 0.8], [0.34, 0.8], [0.44, 1.2], [1.2, 1.2]] },
  // Two-tone spectator brogues after the owner's 1970s reference photo: white leather with a dark burgundy wingtip, heel counter and lace
  // pieces, punched along their edges, laced, on a low block heel.
  spectators: { name: 'Burgundy and white spectator brogues', kind: 'boot', heel: 3.5, platform: 0, sole: 0.7, toe: 1.1, welt: 0.3, heelTop: 3.0, heelTip: 2.8, heelSq: 0.35, ankle: -1.6, tuckToes: true, smoothToe: true, fine: true, roundBack: true, soleMat: 'seamDark', upMat: 'spectWhite', laces: 5, laceMat: 'spectBrown', stripMat: 'spectBrown', wing: 'spectBrown', counter: 'spectBrown', facing: 'spectBrown', perf: 'gore', bow: true },
  // Black penny loafers after the owner's reference photos: soft black leather gathered into puckers all round the moccasin seam, a strap
  // across the instep with its slot, a slim sole and a low heel.
  ruchedloafers: { name: 'Black ruched penny loafers', kind: 'boot', heel: 1.8, platform: 0, sole: 0.55, toe: 1.08, toeN: 2.2, welt: 0.12, heelTop: 3.0, heelTip: 3.0, heelSq: 0.35, ankle: -1.6, room: 0.5, soleMat: 'rubber', upMat: 'softBlack', ruche: 0.2, apron: 'softBlack', smoothToe: true, strap: [0.5, 0.57, 'softBlack'], slot: 'gore', line: [[0, 0.7], [0.3, 0.68], [0.42, 0.85], [0.6, 1.2], [1.2, 1.2]] },
  // Four of the 1980s: moulded jelly sandals, white high-tops with bright laces, slouching suede pixie boots and padded moon boots.
  jellies: { name: 'Pink jelly sandals', kind: 'sandal', heel: 0, platform: 0, sole: 1.1, toe: 1.03, welt: 0.25, soleMat: 'jelly', upMat: 'jelly', toeBand: [0.68, 0.74], bands: [[0.6, 0.63], [0.52, 0.55], [0.44, 0.47], [0.36, 0.39]] },
  whitehightops: { name: 'White leather high-tops, pink laces', kind: 'boot', heel: 0.8, platform: 0, sole: 2.8, toe: 1.08, welt: 0.5, heelTop: 3.4, heelTip: 3.4, heelSq: 0.3, ankle: 8, room: 0.9, soleMat: 'white', upMat: 'whiteLeather', laces: 8, laceMat: 'neonPink', stripMat: 'seamBone', cap: true, capMat: 'seamBone', straightTop: true, fillet: 1.5, smoothVamp: 'round' },
  pixieboots: { name: 'Grey suede pixie boots', kind: 'boot', heel: 1.2, platform: 0, sole: 0.45, toe: 1.1, toeN: 1.9, welt: 0.1, heelTop: 3.0, heelTip: 2.9, heelSq: 0.35, ankle: 13, room: 1.0, soleMat: 'rubber', upMat: 'greySuede', straightTop: true, slouch: 0.3, hideToes: true, fillet: 1.5, smoothVamp: 'round' },
  moonboots: { name: 'Silver padded moon boots', kind: 'boot', heel: 0.6, platform: 1.6, sole: 2.2, toe: 1.05, toeN: 3, welt: 0.9, heelTop: 3.6, heelTip: 3.6, heelSq: 0.25, shaft: 16, room: 2.6, soleMat: 'white', upMat: 'moonSilver', laces: 5, laceMat: 'white', pipe: 1, straightTop: true, hideToes: true, fillet: 1.5, smoothVamp: 'round' },
  thighboots: { name: 'Black patent thigh-high boots', kind: 'boot', heel: 9.5, platform: 0, sole: 0.3, toe: 1.13, toeN: 1.5, welt: 0.05, heelTop: 1.5, heelTip: 0.45, heelSq: 0.8, heelCap: 0.08, heelIn: 0.6, shaft: -40, room: 0.35, soleMat: 'rubber', heelMat: 'blackPatent', upMat: 'patentBoot', lining: 'matte', zip: 'matte', hideToes: true, smoothVamp: true, onePiece: true, noCleft: true, wrinkle: 0.18 },
  // Soft black knee boots after the owner's reference photos: leather too soft to stand up by itself, so it sags into folds round the ankle
  // and creases across the instep, a round toe, a low block heel on a thick rubber sole, a zip up the inside of the leg, and a band round
  // the top with a small buttoned tab at the back.
  slouchboots: { name: 'Black slouchy leather knee boots', kind: 'boot', heel: 3.4, platform: 0.3, sole: 1.1, toe: 1.07, toeN: 2.5, toeUp: 0.9, welt: 0.4, blockHeel: 0.25, shaft: 5, room: 0.7, soleMat: 'rubber', upMat: 'slouchBlack', lining: 'matte', zip: 'matte', teeth: 'pewter', hideToes: true, onePiece: true, noCleft: true, folds: 1, band: 4.2, backTab: 'strapL', button: 'blackPatent', sideSeam: 'gore' },
};
if (!SHOES[S.shoe]) S.shoe = 'none';   // a saved or linked shoe that no longer exists
let _shoeMats = null;
function shoeMats() {
  if (_shoeMats) return _shoeMats;
  const M = (o) => { const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o }); m.userData.shared = true; return m; };
  // printed stretch suede, from the page's own leopard print
  const lt = new THREE.DataTexture(SF.fabricTile('crepe', 'leopard', '#dcc097', 256), 256, 256); lt.colorSpace = THREE.SRGBColorSpace; lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.repeat.set(3, 4); lt.magFilter = THREE.LinearFilter; lt.minFilter = THREE.LinearMipmapLinearFilter; lt.generateMipmaps = true; lt.needsUpdate = true;
  return (_shoeMats = {
    leopard: M({ map: lt, roughness: 0.9 }),
    pink: M({ color: '#e7a6dc', roughness: 0.75 }), jelly: M({ color: '#ff5fb0', roughness: 0.1, transparent: true, opacity: 0.72, envMap: metalEnv(), envMapIntensity: 0.9 }), neonPink: M({ color: '#ff2f92', roughness: 0.8 }), greySuede: M({ color: '#8c8a8e', roughness: 1 }), moonSilver: M({ color: '#c9ccd2', roughness: 0.34, metalness: 0.75, envMap: metalEnv(), envMapIntensity: 1.1 }), pinkClear: M({ color: '#f6d3f1', roughness: 0.3 }),
    cream: M({ color: '#e9e2d6', roughness: 0.35, envMap: metalEnv(), envMapIntensity: 0.5 }), clear: M({ color: '#f4f6f8', roughness: 0.08, transparent: true, opacity: 0.32, envMap: metalEnv(), envMapIntensity: 1.2, depthWrite: false }),
    rubber: M({ color: '#16171a', roughness: 0.85 }), yellowGloss: M({ color: '#e9d319', roughness: 0.24, envMap: metalEnv(), envMapIntensity: 0.55 }), white: M({ color: '#f2f2f0', roughness: 0.5 }), whiteLeather: M({ color: '#f1efe9', roughness: 0.38, envMap: metalEnv(), envMapIntensity: 0.35 }), matte: M({ color: '#232427', roughness: 0.52 }), gore: M({ color: '#050506', roughness: 1 }), yellow: M({ color: '#e8d21c', roughness: 0.7 }), green: M({ color: '#1f9d6b', roughness: 0.38, envMap: metalEnv(), envMapIntensity: 0.5 }), leather: M({ color: '#17171a', roughness: 0.33, envMap: metalEnv(), envMapIntensity: 0.9 }),
    /* oiled: a waxy black work leather with a soft sheen; strapL: the smoother strap leather; pewter and silver: dull and bright metal; weltTan: the thread of a stitched welt */
    oiled: M({ color: '#1b1b1d', roughness: 0.47, envMap: metalEnv(), envMapIntensity: 0.6 }), strapL: M({ color: '#101012', roughness: 0.36, envMap: metalEnv(), envMapIntensity: 0.8 }),
    pewter: M({ color: '#6e7076', roughness: 0.42, metalness: 0.92, envMap: metalEnv(), envMapIntensity: 1.1 }), silver: M({ color: '#b9bcc2', roughness: 0.3, metalness: 0.95, envMap: metalEnv(), envMapIntensity: 1.2 }),
    seamDark: M({ color: '#150a07', roughness: 0.7 }),
    chocolate: (() => { const n = reliefMap('kid'); n.repeat.set(2, 2); return M({ color: '#38241e', roughness: 0.32, envMap: metalEnv(), envMapIntensity: 0.9, normalMap: n, normalScale: new THREE.Vector2(0.3, 0.3) }); })(),   /* glazed kidskin with its creases */
    seamBrown: M({ color: '#3a1408', roughness: 0.75 }),
    bone: M({ color: '#ddd8ce', roughness: 0.36, envMap: metalEnv(), envMapIntensity: 0.4 }), tan: M({ color: '#b9814a', roughness: 0.7 }), sole: M({ color: '#8a5a36', roughness: 0.6 }), seamBone: M({ color: '#9b958a', roughness: 0.8 }),
    cognac: (() => { const n = reliefMap('kid'); n.repeat.set(2, 2); return M({ color: '#6b361c', roughness: 0.4, envMap: metalEnv(), envMapIntensity: 0.6, normalMap: n, normalScale: new THREE.Vector2(0.2, 0.2) }); })(),   /* polished chestnut leather */
    wood: (() => { const W = 128, px = new Uint8Array(W * W * 4); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = i / W, yv = j / W, g = 0.5 + 0.5 * Math.sin(TAU * (yv * 9 + 0.22 * Math.sin(TAU * x) + 0.2 * Math.sin(TAU * (x + 2 * yv)))), fine = 0.5 + 0.5 * Math.sin(TAU * (yv * 31 + 0.2 * Math.sin(TAU * x) + Math.sin(TAU * 3 * yv))), d = 1 - 0.07 * g * g - 0.04 * fine, o = 4 * (j * W + i); px[o] = 232 * d; px[o + 1] = 209 * d * (1 - 0.02 * g); px[o + 2] = 164 * d * (1 - 0.06 * g); px[o + 3] = 255; } const t = new THREE.DataTexture(px, W, W); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return M({ map: t, roughness: 0.6 }); })(),   /* pale varnished wood, its grain along the shoe */
    weltTan: M({ color: '#7d7059', roughness: 0.9 }),
    // for the shoes in colours and kinds the list had few of
    red: M({ color: '#b3202a', roughness: 0.6 }), redCanvas: M({ color: '#b52a2a', roughness: 0.95 }), navyCanvas: M({ color: '#1f2b4d', roughness: 0.95 }), whiteRubber: M({ color: '#eeeeea', roughness: 0.45 }),
    redPatent: M({ color: '#a8121c', roughness: 0.12, envMap: metalEnv(), envMapIntensity: 1.3 }), blackPatent: M({ color: '#0c0c0e', roughness: 0.1, envMap: metalEnv(), envMapIntensity: 1.4 }), whitePatent: M({ color: '#f2f1ee', roughness: 0.14, envMap: metalEnv(), envMapIntensity: 0.8 }),
    pinkSatin: M({ color: '#efc4c8', roughness: 0.32, envMap: metalEnv(), envMapIntensity: 0.55 }), greenVelvet: M({ color: '#1f5a3a', roughness: 1 }), navy: M({ color: '#1c2747', roughness: 0.35, envMap: metalEnv(), envMapIntensity: 0.7 }),
    burgundy: M({ color: '#5a1420', roughness: 0.3, envMap: metalEnv(), envMapIntensity: 0.9 }), burgundyDark: M({ color: '#3a0c14', roughness: 0.35, envMap: metalEnv(), envMapIntensity: 0.8 }), redLeather: M({ color: '#8e1e1e', roughness: 0.4, envMap: metalEnv(), envMapIntensity: 0.6 }),
    tanStrap: M({ color: '#a06a3c', roughness: 0.55, envMap: metalEnv(), envMapIntensity: 0.4 }), cowboy: M({ color: '#9a5f30', roughness: 0.4, envMap: metalEnv(), envMapIntensity: 0.6 }), brogueTan: M({ color: '#8a4f26', roughness: 0.28, envMap: metalEnv(), envMapIntensity: 0.9 }),
    chestnutSuede: M({ color: '#a8703f', roughness: 1 }), brownSuede: M({ color: '#6a4a30', roughness: 1 }), purpleSuede: M({ color: '#4c2668', roughness: 1 }),
    gold: M({ color: '#d4ad52', roughness: 0.25, metalness: 0.9, envMap: metalEnv(), envMapIntensity: 1.2 }),
    glitter: (() => { const n = reliefMap('crystal'); n.repeat.set(4, 4); return M({ color: '#c9ccd4', roughness: 0.35, metalness: 0.85, envMap: metalEnv(), envMapIntensity: 1.3, normalMap: n, normalScale: new THREE.Vector2(0.8, 0.8) }); })(),   /* glitter: a crowd of tiny facets */
    // for the shoes after the owner's later photos
    goldLace: M({ color: '#f0cf6a', roughness: 0.4, metalness: 0.5, envMap: metalEnv(), envMapIntensity: 0.9 }), goldSilk: M({ color: '#e2b33c', roughness: 0.55, envMap: metalEnv(), envMapIntensity: 0.4 }),
    victBrass: M({ color: '#6a4818', roughness: 0.35, metalness: 0.9, envMap: metalEnv(), envMapIntensity: 0.8 }),   /* darker brass, for eyelets that show against the gold */
    victGold: M({ color: '#d9b04e', roughness: 0.3, metalness: 0.9, envMap: metalEnv(), envMapIntensity: 1.2 }),
    stack: (() => { const W = 32, H = 128, px = new Uint8Array(W * H * 4); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = (j * 10 / H) % 1, d = q < 0.1 ? 0.62 : 0.92 + 0.08 * Math.sin(TAU * (i / W * 3 + j / H * 7)), o = 4 * (j * W + i); px[o] = 140 * d; px[o + 1] = 92 * d; px[o + 2] = 58 * d; px[o + 3] = 255; } const t = new THREE.DataTexture(px, W, H); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return M({ map: t, roughness: 0.55 }); })(),   /* a stacked leather heel: its layers as fine dark lines round it */
    get victFoot() { return this._vF || (this._vF = victorianMat('foot', M)); }, get victShaft() { return this._vS || (this._vS = victorianMat('shaft', M)); },   /* drawn only when first worn */
    whiteCanvas: (() => { const n = reliefMap('herringbone'); n.repeat.set(6, 6); return M({ color: '#ece6d6', roughness: 0.92, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35) }); })(),   /* off-white cotton canvas, its weave just showing */
    lace: M({ color: '#ebe5d6', roughness: 0.95 }), paleSole: M({ color: '#cdb994', roughness: 0.75 }), heelLeather: M({ color: '#8a5a3a', roughness: 0.6 }),
    spectWhite: M({ color: '#f0ece2', roughness: 0.35, envMap: metalEnv(), envMapIntensity: 0.35 }), spectBrown: M({ color: '#4a1712', roughness: 0.3, envMap: metalEnv(), envMapIntensity: 0.8 }),
    softBlack: (() => { const n = reliefMap('kid'); n.repeat.set(2, 2); return M({ color: '#141416', roughness: 0.3, envMap: metalEnv(), envMapIntensity: 1.0, normalMap: n, normalScale: new THREE.Vector2(0.12, 0.12) }); })(),   /* soft black calf, glazed, with its fine creases */
    slouchBlack: (() => { const n = reliefMap('kid'); n.repeat.set(4, 6); return M({ color: '#151517', roughness: 0.4, envMap: metalEnv(), envMapIntensity: 0.85, normalMap: n, normalScale: new THREE.Vector2(0.1, 0.1) }); })(),   /* soft black leather, worn in: a duller sheen than calf, and its grain showing */
    patentBoot: M({ color: '#08080a', roughness: 0.2, envMap: metalEnv(), envMapIntensity: 1.5 }),   /* black patent on a long shaft, a little softer in its gloss than on a shoe, so the studio's strip lights do not run down it as hard lines */
    jute: (() => { const W = 64, px = new Uint8Array(W * W * 4); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const r = 0.5 + 0.5 * Math.sin(TAU * (j / W * 2 + i / W * 6)), d = 0.82 + 0.18 * r * r, o = 4 * (j * W + i); px[o] = 196 * d; px[o + 1] = 168 * d; px[o + 2] = 118 * d; px[o + 3] = 255; } const t = new THREE.DataTexture(px, W, W); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 16); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return M({ map: t, roughness: 1 }); })(),   /* braided jute: the twist of the rope in slanting ridges */
  });
}
// The pictures on the Victorian boots, drawn on a canvas: gold-leaf scrolls and leaves with a dark edge, laid over silver-grey leather on the
// foot, and over dark silk with small embroidered flowers on the shaft and the quarters; a gold toe cap with a shaped edge and a gold vine
// behind it. Across a picture runs once round the boot, with the middle of the front (or of the top of the foot) in the middle of the picture
// and the middle of the back (or of the sole) at its edges; up it, along the foot to the tip of the toe, or up the shaft.
// The colour and, in a second picture drawn the same way, how rough (green) and how metallic (blue) each part is, so the gold shines and the silk does not.
function victorianMat(part, M) {
  const W = 1024, H = part === 'foot' ? 1024 : 640, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, col = mk(), mr = mk();
  const cs = [col.getContext('2d'), mr.getContext('2d')], both = fn => cs.forEach((c, n) => fn(c, n));
  let sd = part === 'foot' ? 7 : 13; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const P = { silver: ['#b8b8b6', 'rgb(0,110,170)'], black: ['#16120f', 'rgb(0,150,0)'], gold: ['#d9ae4c', 'rgb(0,70,255)'], goldD: ['#6e4c17', 'rgb(0,120,140)'], pink: ['#c46a7c', 'rgb(0,170,0)'], red: ['#8e2633', 'rgb(0,170,0)'], cream: ['#e6d6b0', 'rgb(0,170,0)'], leaf: ['#5f6a35', 'rgb(0,170,0)'] };
  const fill = (c, n, k) => { c.fillStyle = P[k][n]; }, stroke = (c, n, k) => { c.strokeStyle = P[k][n]; };
  const F = x => Math.abs(2 * x / W - 1), Vy = y => 1 - y / H, Y = V => (1 - V) * H;   /* F: how far round from the front (0) to the back (1); V: up the picture */
  const px = W / 26;   /* pixels to the centimetre, roughly, across the picture */
  // a curl: a spiral line, thick at its outer end and thin at its eye, with a leaf where it starts
  const scroll = (x, y, R, dir, a0) => both((c, n) => { for (const [k, wd] of [['goldD', 2.6], ['gold', 0]]) { stroke(c, n, k); c.lineCap = 'round'; let lx = null, ly = null;
      for (let i = 0; i <= 40; i++) { const t = i / 40, r = R * (1 - 0.82 * t), th = a0 + dir * 1.7 * TAU * t, qx = x + r * Math.cos(th), qy = y + r * Math.sin(th); if (lx !== null) { c.lineWidth = (0.22 * px) * (1 - 0.7 * t) + wd; c.beginPath(); c.moveTo(lx, ly); c.lineTo(qx, qy); c.stroke(); } lx = qx; ly = qy; }
      const lxp = x + R * Math.cos(a0), lyp = y + R * Math.sin(a0); fill(c, n, k); c.beginPath(); c.ellipse(lxp + 0.3 * px * Math.cos(a0 - dir * 0.9), lyp + 0.3 * px * Math.sin(a0 - dir * 0.9), 0.42 * px + wd / 2, 0.17 * px + wd / 2, a0 - dir * 0.9, 0, TAU); c.fill(); } });
  const leaf = (x, y, l, a) => both((c, n) => { for (const [k, wd] of [['goldD', 2.4], ['gold', 0]]) { fill(c, n, k); c.beginPath(); c.ellipse(x, y, l / 2 + wd / 2, l / 5 + wd / 2, a, 0, TAU); c.fill(); } });
  const flower = (x, y, r) => { const k = ['pink', 'red', 'cream', 'pink'][Math.floor(rnd() * 4)]; both((c, n) => { fill(c, n, 'leaf'); c.beginPath(); c.ellipse(x + r * 1.2, y + r * 0.6, r * 0.9, r * 0.35, 0.6, 0, TAU); c.fill(); fill(c, n, k); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.ellipse(x + r * 0.55 * Math.cos(a), y + r * 0.55 * Math.sin(a), r * 0.5, r * 0.3, a, 0, TAU); c.fill(); } fill(c, n, 'gold'); c.beginPath(); c.arc(x, y, r * 0.22, 0, TAU); c.fill(); }); };
  // gold filigree over a region: curls and leaves on a jittered grid
  const filigree = (inside, step, R) => { for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) { const qx = x + (rnd() - 0.5) * step * 0.6, qy = y + (rnd() - 0.5) * step * 0.6, r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(), r5 = rnd(), r6 = rnd(); if (!inside(qx, qy)) continue;
      scroll(qx, qy, R * (0.75 + 0.5 * r1), r2 < 0.5 ? 1 : -1, r3 * TAU); if (r4 < 0.7) leaf(qx + (r5 - 0.5) * step, qy + (r6 - 0.5) * step, 0.7 * px, r5 * PI); } };
  const region = (inside, k) => both((c, n) => { fill(c, n, k); for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (inside(x + 1, y + 1)) c.fillRect(x, y, 2, 2); });
  const flowers = (inside, step) => { for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) { const qx = x + (rnd() - 0.5) * step, qy = y + (rnd() - 0.5) * step, r1 = rnd(), r2 = rnd(); if (inside(qx, qy) && r1 < 0.8) flower(qx, qy, (0.3 + 0.15 * r2) * px); } };
  // a vine: a wavy gold stem along a path, with leaves on alternate sides
  const vine = (path, n) => { for (let i = 0; i < n; i++) { const [x, y] = path(i / n), [x2, y2] = path((i + 1) / n), a = Math.atan2(y2 - y, x2 - x); both((c, m) => { for (const [k, wd] of [['goldD', 2.4], ['gold', 0]]) { stroke(c, m, k); c.lineWidth = 0.16 * px + wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); } }); if (i % 3 === 0) leaf(x + Math.cos(a + (i % 6 ? 1 : -1) * 1.1) * 0.35 * px, y + Math.sin(a + (i % 6 ? 1 : -1) * 1.1) * 0.35 * px, 0.75 * px, a + (i % 6 ? 1 : -1) * 0.7); } };
  if (part === 'foot') {
    // silver all over; the quarters (the sides behind the instep, above a wavy line) dark silk with flowers under dense gold; a gold toe cap
    both((c, n) => { fill(c, n, 'silver'); c.fillRect(0, 0, W, H); });
    const qU = V => 0.43 + 0.05 * Math.sin(V * 46) - 0.25 * smooth(0.4, 0.56, V), q = (x, y) => Vy(y) < 0.56 && Vy(y) > 0.1 && F(x) < qU(Vy(y));   /* not right down to the back of the heel, where the picture closes up */
    region(q, 'black'); flowers(q, 0.9 * px); filigree(q, 1.05 * px, 0.45 * px);
    for (const sg of [1, -1]) for (let i = 0; i <= 60; i++) { const V = lerp(0.02, 0.56, i / 60); leaf(W / 2 + sg * (qU(V) * W / 2 + 3), Y(V), 0.6 * px, 1.2 + Math.sin(V * 30 + sg)); }   /* leaves along its wavy edge */
    const lb = (x, y) => { const V = Vy(y); return V < 0.62 && Math.hypot(F(x) / 0.18, Math.min(0, V - 0.36) / 0.06) < 1; };   /* a band of dense gold either side of the lacing, rounded at its foot */
    region(lb, 'black'); filigree(lb, 0.6 * px, 0.3 * px);
    const capV = Fq => 0.78 + 0.03 * Math.cos(Fq * PI * 1.6) - 0.12 * smooth(0.45, 1, Fq);
    region((x, y) => Vy(y) > capV(F(x)) - 0.035 * Math.pow(Math.abs(Math.sin(F(x) * 15)), 0.6), 'gold');   /* its edge cut in rounded lobes */
    for (let i = 0; i <= 50; i++) { const Fq = Math.abs(i / 25 - 1) * 0.75, x = W / 2 + (i < 25 ? -1 : 1) * Fq * W / 2; leaf(x, Y(capV(Fq) - 0.03), 0.6 * px, PI / 2 + Math.sin(i * 1.3)); }   /* a gold leaf in each notch between them */
    // and cut out of the gold just inside its edge, small flowers and leaves where the silver shows through
    for (let i = 0; i <= 16; i++) { const Fq = Math.abs(i / 8 - 1) * 0.62, x = W / 2 + (i < 8 ? -1 : 1) * Fq * W / 2, y = Y(capV(Fq) + 0.03), r = 0.28 * px;
      both((c, n) => { fill(c, n, 'silver'); for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + i; c.beginPath(); c.ellipse(x + r * 0.6 * Math.cos(a), y + r * 0.6 * Math.sin(a), r * 0.55, r * 0.3, a, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(x + (i % 2 ? 1 : -1) * 0.75 * px, y + 0.25 * px, 0.32 * px, 0.12 * px, 0.6 * (i % 2 ? 1 : -1), 0, TAU); c.fill(); fill(c, n, 'gold'); c.beginPath(); c.arc(x, y, r * 0.18, 0, TAU); c.fill(); }); }
    for (const sg of [1, -1]) vine(t => { const Fq = lerp(0.04, 0.55, t); return [W / 2 + sg * Fq * W / 2, Y(capV(Fq) - 0.05 - 0.012 * Math.sin(t * 14))]; }, 40);   /* and a vine on the silver behind it */
  } else {
    // dark silk with flowers, nearly covered in gold scrolls; denser still either side of the lacing; a gold band round the top
    both((c, n) => { fill(c, n, 'black'); c.fillRect(0, 0, W, H); }); flowers(() => true, 1.0 * px);
    filigree((x, y) => F(x) > 0.12, 1.25 * px, 0.5 * px);
    filigree((x, y) => F(x) < 0.2, 0.6 * px, 0.3 * px);
    region((x, y) => y / H < 0.045, 'gold'); for (let i = 0; i < 60; i++) leaf(i / 59 * W, 0.06 * H, 0.7 * px, PI / 2 + 0.4 * Math.sin(i));
  }
  const tex = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const mrT = tex(mr, false);
  return M({ map: tex(col, true), metalnessMap: mrT, roughnessMap: mrT, metalness: 1, roughness: 1, envMap: metalEnv(), envMapIntensity: 1.1 });
}
// A bent leg (the thigh forwards, the knee or the ankle bent): the foot and the shoe are made as on the leg at rest, then
// every point of them is carried where the bend takes it and every normal turned with it, so a boot bends at the knee and
// a shoe tips with the foot. The figure stands on the lowest point of its feet. Trousers tucked into a boot are drawn in as
// at rest: each of their points is taken back to where it was on the resting leg, tucked there, and carried out again.
function footPartsBent(b, sgn, heel, shoe, cover, legs) {
  const rest = { ...b, poseLeg: (s, P) => P, leg: (s, u, yy) => b.lower(s, u, yy), footFrame: () => null };
  const R = footParts(rest, sgn, heel, shoe, cover, legs), hA = b.y.ankle, FR = b.footFrame(sgn).R;
  const turn = h => h < hA ? FR : b.legRot(sgn, h), mul = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  let lowR = Infinity, lowP = Infinity;
  const carry = g => { const P = g.attributes.position, N = g.attributes.normal;
    for (let k = 0; k < P.count; k++) { const p = [P.getX(k), P.getY(k), P.getZ(k)], q = b.poseLow(sgn, p); lowR = Math.min(lowR, p[1]); lowP = Math.min(lowP, q[1]); P.setXYZ(k, q[0], q[1], q[2]);
      if (N) { const n = mul(turn(p[1]), [N.getX(k), N.getY(k), N.getZ(k)]); N.setXYZ(k, n[0], n[1], n[2]); } }
    P.needsUpdate = true; if (N) N.needsUpdate = true; g.computeBoundingSphere(); };
  for (const g of R.parts) carry(g); for (const g of R.nails) carry(g); for (const w of R.worn) carry(w.geo);
  if (lowR === Infinity) lowR = lowP = 0;
  // back to the resting leg: a few steps, each undoing what is left over by the turn the leg has there
  const back = Q => { let P = Q.slice(); for (let i = 0; i < 8; i++) { const C = b.poseLow(sgn, P), E = [Q[0] - C[0], Q[1] - C[1], Q[2] - C[2]]; if (Math.hypot(...E) < 1e-4) break; const M = turn(P[1]), d = [M[0] * E[0] + M[3] * E[1] + M[6] * E[2], M[1] * E[0] + M[4] * E[1] + M[7] * E[2], M[2] * E[0] + M[5] * E[1] + M[8] * E[2]]; P = [P[0] + d[0], P[1] + d[1], P[2] + d[2]]; } return P; };
  let tuck = null;
  if (R.tuck) { let top = -Infinity; for (const w of R.worn) { const a = w.geo.attributes.position.array; for (let k = 1; k < a.length; k += 3) top = Math.max(top, a[k]); }
    tuck = Q => { const P = back(Q), T = R.tuck(P); return T === P ? Q : b.poseLow(sgn, T); }; tuck.top = Math.max(top, R.tuck.top || -Infinity); }
  const A = b.poseLow(sgn, [sgn * b.legSect(hA).cx, hA, b.legSect(hA).cz]);
  return { parts: R.parts, nails: R.nails, nailMat: R.nailMat, worn: R.worn, tuck, lift: R.lift - (lowP - lowR), footX: Math.max(R.footX, Math.hypot(A[0], A[2])), balls: R.balls.map(P => b.poseLow(sgn, P)), at: (d, w, h) => b.poseLow(sgn, R.at(d, w, h)) };
}
function footParts(b, sgn, heel, shoe, cover = Infinity, legs = null) {   // cover: loose trouser legs come down to this height, over the boot; legs: the trousers themselves (hem, and sect: the leg at a height)
  if (b.footFrame && b.footFrame(sgn)) return footPartsBent(b, sgn, heel, shoe, cover, legs);
  const L = b.M.footLen || 0.152 * b.M.height /* footLen: a foot length given in cm */, k = L / 25.5, hA = b.y.ankle, S = b.legSect(hA), xa = 0.25 * L, xb = 0.72 * L;
  const al = Math.asin(clamp(heel / (0.67 * L), 0, 0.85));
  const bend = p => {
    const a = al * (1 - smooth(xb - 0.07 * L, xb + 0.03 * L, p[0])), dx = p[0] - xb, c = Math.cos(a), sn = Math.sin(a);
    return [xb + dx * c + p[1] * sn, p[1] * c - dx * sn, p[2]];
  };
  const A = bend([xa, hA, 0]), lift = A[1] - hA, ang = 0.13;
  const f = [sgn * Math.sin(ang), 0, Math.cos(ang)], l = [sgn * Math.cos(ang), 0, -Math.sin(ang)];
  const K = b.poseLeg(sgn, [sgn * S.cx, hA, S.cz]), up = K[1] - hA, rise = up;   // the ankle after the stance; the foot stays flat under it (rise: the same, under a name the foot's own code does not reuse)
  const place = p => { const q = bend(p), dx = q[0] - A[0]; return [K[0] + f[0] * dx + l[0] * q[2], q[1] - lift + up, S.cz + f[2] * dx + l[2] * q[2]]; };
  const half = SF.pchip([0, 0.04, 0.12, 0.4, 0.7, 0.8, 0.84], [0.02, 2.3, 3.2, 3.5, 4.75, 4.6, 3.2].map(v => v * k));
  const ankleW = S.rx + 0.25;
  const top = SF.pchip([0, 0.03, 0.1, 0.2, 0.33, 0.46, 0.6, 0.72, 0.8, 0.84], [2 * k, 4.2 * k, 6.4 * k, hA + 0.6, hA + 0.6, 6.4 * k, 4.4 * k, 3.1 * k, 2.4 * k, 2.0 * k]);
  const zBig = -3.25 * k, rootX = z => 0.8 * L - 0.33 * (z - zBig);   // the toe roots slant back towards the little toe
  const mid = SF.pchip([0, 0.4, 0.84], [0, 0.25 * k, 0.5 * k]);                 // the foot's centre line drifts outwards towards the toes
  const inBoot = !!(shoe && shoe.kind === 'boot' && !(shoe.ankle < 0));   // a boot covers the ankle; a low shoe (ankle below 0) leaves it bare
  const body = (u, v) => {
    const s = v * 0.84, ph = (sgn > 0 ? u : 1 - u) * TAU, c = Math.cos(ph), sn = Math.sin(ph), a = half(s), t = top(s), g = s < 0.05 ? Math.sqrt(s / 0.05) : 1;
    // narrower above than at the sole, and flat underneath
    const up = (1 + sn) / 2, z = a * Math.sign(c) * Math.pow(Math.abs(c), 0.8) * lerp(1, lerp(Math.min(1.05, ankleW / a) * smooth(0.02, 0.14, s) + 0.7 * (1 - smooth(0.02, 0.14, s)), 0.9, smooth(0.3, 0.6, s)), up) + mid(s);
    let y = t * (sn > 0 ? 0.5 + 0.5 * sn : 0.5 - 0.5 * Math.pow(-sn, 0.35));
    const arch = 1.5 * k * Math.pow(Math.max(0, Math.sin(PI * (s - 0.2) / 0.5)), 1.2) * clamp(0.35 - z / a * 0.9, 0, 1);   // the instep side lifts off the floor
    if (sn < 0.3) y += arch * (1 - Math.max(0, sn) / 0.3);
    if (s < 0.1 && sn < 0) y += 1.6 * k * Math.pow(1 - s / 0.1, 2) * -sn;      // rounded underside of the heel
    y = 2.2 * k + (y - 2.2 * k) * g;                                             // the back of the heel closes to a rounded end
    // Inside a boot the foot is left as it was: the boot is fitted round that shape, and hides the ankle anyway.
    // Round the ankle the foot is drawn up along the leg and in onto it, the more the nearer it lies to the leg, so
    // the foot runs into the lower leg through a hollow curve; it used to stop in a rim a little wider than the leg.
    const q = bend([s * L - 0.33 * (z - zBig) * smooth(0.45, 0.84, s), y, z]), ex = (q[0] - A[0]) / S.rz, ez = q[2] / S.rx, rn = Math.hypot(ex, ez) || 1e-6;
    const w = (inBoot ? 0 : 1) * smooth(A[1] - (ex < 0 ? lerp(3.6, 5.4, Math.min(1, -ex)) : 3.6) * k, A[1] - 0.3 * k, q[1]) * Math.pow(1 - clamp((rn - 1) / (ex < 0 ? 1.15 : 0.6), 0, 1), 2);   // reaching further back than forward: the heel rises into the tendon behind the ankle
    q[1] += 4.5 * k * w;
    const dx = q[0] - A[0], P = [K[0] + f[0] * dx + l[0] * q[2], q[1] - lift + rise, S.cz + f[2] * dx + l[2] * q[2]];
    if (w > 0) {   // onto the leg as it stands at that height: the leg leans and widens on its way up, so each height has its own centre and width
      const S2 = b.legSect(P[1] - rise), C = b.poseLeg(sgn, [sgn * S2.cx, P[1] - rise, S2.cz]), ax = (P[0] - C[0]) / S2.rx, az = (P[2] - C[2]) / S2.rz, r2 = Math.hypot(ax, az) || 1e-6;
      if (r2 > 0.88) { const fc = lerp(1, 0.88 / r2, w); P[0] = C[0] + (P[0] - C[0]) * fc; P[2] = C[2] + (P[2] - C[2]) * fc; }
      const nx = ax / S2.rx, nz = az / S2.rz, nl = Math.hypot(nx, nz) || 1; drawn.push([w, nx / nl, nz / nl]);
    } else drawn.push(null);
    return P;
  };
  const drawn = [], parts = [inBoot ? gridGeo(28, 44, body, true) : gridGeo(48, 96, body, true)];   // fine enough for the curve round the ankle; inside a boot the foot keeps the coarser mesh the boot was fitted to
  // where it was drawn up, the foot is shaded as the leg is (facing straight out from the leg), so the light does not break at the join
  { const N = parts[0].attributes.normal; for (let i = 0; i < drawn.length && i < N.count; i++) { const d = drawn[i]; if (!d) continue; const t = smooth(0.05, 0.4, d[0]), x = lerp(N.getX(i), d[1], t), yy = lerp(N.getY(i), -0.05, t), z = lerp(N.getZ(i), d[2], t), ln = Math.hypot(x, yy, z) || 1; N.setXYZ(i, x / ln, yy / ln, z / ln); } }
  const toes = [[-3.1, 5.6, 1.3], [-1.05, 5.5, 1.05], [0.65, 5.0, 1.0], [2.2, 4.4, 0.95], [3.6, 3.7, 0.9]];   // z, length, radius: big toe on the inside
  /* in a pointed shoe the toes are pressed together inside the toe box; drawn at their natural spread they would stand out through it */
  /* shoe.tuckToes: the toes are left out but the rest of the foot is drawn, for a pointed shoe whose top is cut low enough to show the foot */
  const nails = [], toeMat = shoe && shoe.kind === 'boot' ? null : toeNailMat();
  if (!(shoe && (shoe.hideToes || shoe.tuckToes))) for (const [tz, tl, tr] of toes) {
    const x0 = rootX(tz * k + mid(0.84)) - 2.2 * k;   // rooted well inside the foot, so no edge shows where a toe begins
    parts.push(gridGeo(14, 18, (u, v) => {
      // a rounded tip one radius long (a longer taper reads as a cone), slightly flattened like a real toe
      const ph = (sgn > 0 ? u : 1 - u) * TAU, x = v * tl * k, t0 = 1 - tr / tl, e = Math.max(0, (v - t0) / (1 - t0)), r = tr * k * Math.sqrt(Math.max(0, 1 - e * e));
      return place([x0 + x, tr * k * 0.8 + r * Math.sin(ph) * 0.8 + 0.2 * k * Math.sin(PI * v), tz * k + mid(0.84) + r * Math.cos(ph)]);
    }, true));
    if (toeMat) nails.push(toeNailGeo(x0, tl * k, tr * k, tz * k + mid(0.84), k, tz === toes[0][0], place, sgn < 0));   // in a closed shoe the toenails are hidden: none are drawn
  }
  /* such a boot hides the whole foot, ankle included, so the foot itself is not drawn: its blunt front end showed in the crease of the pointed toe box */
  if (shoe && shoe.hideToes) { for (const g of parts) g.dispose(); parts.length = 0; }
  const worn = []; let tuckLegs = null;   // tuckLegs: how the cloth of trousers worn inside the boot is drawn in
  if (shoe && shoe.kind) {
    const MT = shoeMats(), P = shoe.platform, th = shoe.sole, sT = shoe.toe, add = (g, m) => worn.push({ geo: g, mat: MT[m] });
    const sl = (s, z) => s * L - 0.33 * (z - zBig) * smooth(0.45, 0.84, s);                                  // the same slant of the toe line as the foot
    const tn = shoe.toeN || 2, shut = s => Math.pow(Math.max(0, 1 - Math.pow((s - 0.8) / (sT - 0.8), tn)), 1 / tn);   // how the outline closes round the toes: a half ellipse, or squarer the higher toeN is
    // A pointed boot's outline is one smooth curve from the ball of the foot, where it is widest, to the tip. (The usual
    // outline follows the foot to the toes and closes from there, which leaves a corner in it where the toe box begins;
    // on a long pointed toe that corner showed as a ridge across the top.)
    const wB = half(0.7), hP = sT - 0.7, point = s => { const t = clamp((s - 0.7) / hP, 0, 1), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * wB + (-2 * t3 + 3 * t2) * 0.2 * k + (t3 - t2) * -2.1 * wB; };
    const pointy = shoe.smoothVamp && shoe.smoothVamp !== 'round';   /* smoothVamp: 'round' keeps the smooth line over the top and the usual round toe */
    const Wd = pointy ? (s => s < 0.7 ? half(s) : point(s)) : (s => s < 0.8 ? half(s) : half(0.8) * shut(s));   // the foot's outline, closed round the toes
    const shutAt = pointy ? (s => s < 0.7 ? 1 : point(s) / wB) : (s => s < 0.8 ? 1 : shut(s));   // how far the room and the welt round it have closed
    const sq = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
    /* shoe.heelIn: the part of the shoe behind the ankle is shortened to this share of its length, so the back of the shoe drops nearly straight from the back of the leg and the heel stands further forward, under it */
    const hc = x => { if (!shoe.heelIn || x >= xa) return x; const d = xa - x, c = shoe.heelIn, w = 1.2; return xa - (c * d + (1 - c) * w * (1 - Math.exp(-d / w))); };
    // sole: a slab under the whole foot, thicker under the forefoot by the platform
    if (!shoe.wedge && !shoe.onePiece) add(gridGeo(24, shoe.lug ? 176 : 44, (u, v) => {
      const s = v * sT, ph = (sgn > 0 ? u : 1 - u) * TAU, rb = typeof shoe.roundBack === 'number' ? shoe.roundBack : 0.05, sB = shoe.backDepth && s < rb ? rb : s, gB = s < rb ? (shoe.backDepth ? Math.sin(s / rb * PI / 2) : Math.sqrt(s / rb)) : 1, w = (Wd(sB) + shoe.welt * shutAt(sB)) * gB, z = mid(Math.min(s, 0.84)) + w * sq(Math.cos(ph), 0.4);   // closed to a point at both ends
      /* shoe.lug: a lug sole, with grooves this far apart cut across the tread of the forefoot */
      const x = hc(sl(s, z)) - (shoe.roundBack ? ((shoe.room || 0.5) + shoe.welt + (shoe.backDepth || 0)) * (shoe.backDepth ? Math.sqrt(Math.max(0, 1 - gB * gB)) : Math.sqrt(Math.max(0, 1 - Math.min(1, s / rb)))) : 0) + (shoe.backDepth && s < rb ? rb * L * (1 - Math.sqrt(Math.max(0, 1 - gB * gB))) - s * L : 0), groove = shoe.lug && s > 0.36 && s < sT - 0.03 && Math.sin(ph) < -0.02 && Math.sin(TAU * s * L / shoe.lug) > 0.1 ? 0.5 * th : 0, bot = -(th + P * smooth(xb - 0.3 * L, xb - 0.08 * L, x)) + groove;
      return place([x, lerp(bot, -0.04, (1 + sq(Math.sin(ph), 0.4)) / 2), z]);
    }, true), shoe.soleMat);
    // heel: a post from under the heel bone straight down to the floor
    const hx = Math.max(0.09 * L, Math.max(shoe.heelTop || 0, shoe.heelTip || 0) * k + 0.35);   // far enough forward that the whole post is under the heel, whatever its width
    const G = place([xb + 0.05 * L, -(th + P), 0])[1], Ht = place([hc(hx) + (shoe.heelIn ? 1.3 * k : 0) - (shoe.louis ? (shoe.room || 0.5) + shoe.welt + (shoe.backDepth || 0) : 0), -th * 0.6, mid(hx / L)]);   /* a Louis heel stands back under the heel's own back */
    // shoe.louis: a Louis heel, waisted and curved: at the top it reaches this far (cm) forward under the arch, and from there its front sweeps
    // back down in a hollow curve; it narrows to a waist two-thirds of the way down and flares out a little again to the floor
    const louis = !shoe.louis ? null : (v, ph, grow) => { const cf = Math.cos(ph), r = (lerp(shoe.heelTop, shoe.heelTip, Math.pow(smooth(0, 0.8, v), 0.6)) + 0.25 * smooth(0.75, 1, v)) * k + grow;
      return [r * sq(cf, shoe.heelSq) + (cf > 0 ? shoe.louis * k * Math.pow(1 - v, 3) * Math.pow(cf, 1.5) : 0), r * sq(Math.sin(ph), shoe.heelSq), 0.25 * k * v]; };   /* [along, across, how far the middle has come forward] */
    /* its top is cut to the slope of the sole above it, which the raised heel tips: so the broad top meets the sole all round */
    const louisTop = ph => place([hc(hx) - (shoe.room || 0.5) - shoe.welt + louis(0, ph, 0)[0] / Math.cos(al), -th + 0.15, mid(hx / L)])[1];
    if (shoe.heelTop && Ht[1] - G > 0.6) add(gridGeo(20, 12, (u, w) => {   // the last rows close the post underneath: the tread of the heel, not a hollow tube
      const v = Math.min(1, w / 0.84), shut = w > 0.84 ? Math.max(0, 1 - (w - 0.84) / 0.16) : 1;
      if (louis) { const ph = (sgn > 0 ? u : 1 - u) * TAU, [a0, c0, fw] = louis(v, ph, 0), a = a0 * shut + fw, c = c0 * shut; return [Ht[0] + f[0] * a + l[0] * c, lerp(louisTop(ph), G, v), Ht[2] + f[2] * a + l[2] * c]; }
      const ph = (sgn > 0 ? u : 1 - u) * TAU, r = lerp(shoe.heelTop, shoe.heelTip, Math.pow(v, 0.55)) * k * shut, a = r * sq(Math.cos(ph), shoe.heelSq), c = r * sq(Math.sin(ph), shoe.heelSq), fw = 0.6 * k * v;
      return [Ht[0] + f[0] * (a + fw) + l[0] * c, lerp(Ht[1] + 0.3, G, v), Ht[2] + f[2] * (a + fw) + l[2] * c];
    }, true), shoe.heelMat || shoe.soleMat);   /* heelMat: a heel covered in something other than the sole's own material */
    // shoe.heelCap: the last stretch of the heel, this share of its height, is a black plastic top piece: what the heel stands on, and what is replaced when it wears
    if (shoe.heelCap && shoe.heelTop && Ht[1] - G > 0.6) add(gridGeo(20, 8, (u, w) => {
      const v = lerp(1 - shoe.heelCap, 1, Math.min(1, w / 0.7)), shut = w > 0.7 ? Math.max(0, 1 - (w - 0.7) / 0.3) : 1;
      if (louis) { const ph = (sgn > 0 ? u : 1 - u) * TAU, [a0, c0, fw] = louis(v, ph, 0.1), a = a0 * shut + fw, c = c0 * shut; return [Ht[0] + f[0] * a + l[0] * c, lerp(louisTop(ph), G, v) - (w > 0.7 ? 0.01 : 0), Ht[2] + f[2] * a + l[2] * c]; }
      const ph = (sgn > 0 ? u : 1 - u) * TAU, r = (lerp(shoe.heelTop, shoe.heelTip, Math.pow(v, 0.55)) * k + 0.1) * shut, a = r * sq(Math.cos(ph), shoe.heelSq), c = r * sq(Math.sin(ph), shoe.heelSq), fw = 0.6 * k * v;
      return [Ht[0] + f[0] * (a + fw) + l[0] * c, lerp(Ht[1] + 0.3, G, v) - (w > 0.7 ? 0.01 : 0), Ht[2] + f[2] * (a + fw) + l[2] * c];
    }, true), shoe.liftMat || 'rubber');   /* liftMat: a top piece of another material, such as leather */
    // a tube along a path given in the foot's own frame
    const tube = (pt, r, m, n = 18) => add(gridGeo(8, n, (u, v) => {
      const C = place(pt(v)), D = place(pt(Math.min(1, v + 0.02))), E = place(pt(Math.max(0, v - 0.02))), T = new THREE.Vector3(D[0] - E[0], D[1] - E[1], D[2] - E[2]).normalize();
      const n1 = new THREE.Vector3(0, 1, 0).cross(T); if (n1.lengthSq() < 1e-6) n1.set(1, 0, 0); n1.normalize(); const n2 = T.clone().cross(n1), a = u * TAU;
      return [C[0] + r * (Math.cos(a) * n1.x + Math.sin(a) * n2.x), C[1] + r * (Math.cos(a) * n1.y + Math.sin(a) * n2.y), C[2] + r * (Math.cos(a) * n1.z + Math.sin(a) * n2.z)];
    }, true), m);
    const bez = (p0, p1, p2) => t => [0, 1, 2].map(i => (1 - t) * (1 - t) * p0[i] + 2 * t * (1 - t) * p1[i] + t * t * p2[i]);
    const footTop = (s, zz) => top(s) * (0.5 + 0.5 * Math.sqrt(Math.max(0, 1 - zz * zz)));   // height of the foot's upper surface, zz from −1 (inside) to 1 (outside)
    if (shoe.kind === 'flip') {
      const post = [0.8 * L, 0.6 * k, -2.05 * k + mid(0.84)];   // the toe post, between the big toe and the next
      for (const sd of [-1, 1]) tube(bez(post, [0.62 * L, footTop(0.62, 0.55) + 2.4 * k, mid(0.6) + sd * 0.72 * half(0.6)], [0.4 * L, 0.2 * k, mid(0.4) + sd * (half(0.4) + 0.25)]), 0.62 * k, shoe.upMat);
    }
    if (shoe.kind === 'sandal') {
      // a clear band over the toes, and a clear strap round the ankle with a tab down to the back of the heel
      /* toeBand: where the band over the toes runs, along the foot (null: none); noAnkle: no strap round the ankle (a slide) */
      const TB = shoe.toeBand === undefined ? [0.64, 0.8] : shoe.toeBand;
      if (TB) add(gridGeo(16, 4, (u, v) => { const s = lerp(TB[0], TB[1], v), a = lerp(-0.45, PI + 0.45, u), zz = Math.cos(a) * 1.06, z = mid(s) + zz * half(s); return place([sl(s, z), Math.max(0, top(s) * (0.5 + 0.5 * Math.sin(a))) + 0.3, z]); }), shoe.upMat);
      const ra = ankleW + 0.5, ya = hA + 2.6;
      if (!shoe.noAnkle) tube(t => [xa + ra * Math.cos(TAU * t), ya, ra * Math.sin(TAU * t)], 0.34 * k, shoe.upMat, 28);
      if (!shoe.noAnkle) tube(bez([xa - ra, ya, 0], [0.015 * L, hA * 0.6, 0], [0.03 * L, 0.3 * k, 0]), 0.3 * k, shoe.upMat);
    }
    // bands: straps across the top of the foot, [from, to along the foot, material]; bandLift: how far above the foot they lie
    for (const [s0, s1, m] of shoe.bands || []) add(gridGeo(16, 4, (u, v) => { const s = lerp(s0, s1, v), a = lerp(-0.45, PI + 0.45, u), zz = Math.cos(a) * 1.06, z = mid(s) + zz * half(s); return place([sl(s, z), Math.max(0, top(s) * (0.5 + 0.5 * Math.sin(a))) + (shoe.bandLift || 0.3), z]); }), m || shoe.bandMat || shoe.upMat);
    // ankleStrap: a strap round the ankle on a shoe that is not a sandal; heelStrap: a strap round the back of the heel (a slingback)
    if (shoe.ankleStrap && shoe.kind !== 'sandal') { const ra = ankleW + 0.5, ya = hA + 1.2; tube(t => [xa + ra * Math.cos(TAU * t), ya, ra * Math.sin(TAU * t)], 0.3 * k, shoe.bandMat || shoe.upMat, 28); }
    if (shoe.heelStrap) { const xc = 0.2 * L, rx = 0.2 * L + 0.45, rz = half(0.2) + 0.45, hS = 3.4 * k; tube(t => { const ph = lerp(PI / 2, 1.5 * PI, t); return [xc + rx * Math.cos(ph), hS + 0.6 * k * Math.sin(PI * t), mid(0.2) + rz * Math.sin(ph)]; }, 0.32 * k, shoe.bandMat || shoe.upMat, 24); }
    // legRings: straps round the leg, these many cm above the ankle (a gladiator sandal), each lying on the leg itself
    for (const d of shoe.legRings || []) { const yy = hA + d, S2 = b.legSect(yy), C = b.poseLeg(sgn, [sgn * S2.cx, yy, S2.cz]), rt = 0.28 * k;
      add(gridGeo(8, 48, (u, v) => { const Pp = b.leg(sgn, v, yy), dx = Pp[0] - C[0], dz = Pp[2] - C[2], dl = Math.hypot(dx, dz) || 1, a = u * TAU, o = 0.15 + rt + rt * Math.cos(a); return [Pp[0] + dx / dl * o, Pp[1] + rt * 1.6 * Math.sin(a), Pp[2] + dz / dl * o]; }, true), shoe.bandMat || shoe.upMat); }
    if (shoe.kind === 'boot') {
      // Under a loose trouser leg the shaft stops just above the hem: the leg is worn over the boot and hides the rest.
      // (Drawn full length it poked through the cloth, which lies close to the skin on the inside of the leg.)
      /* shoe.backDepth: a heel cup round in plan: over the length roundBack (a share of the foot) it closes in a quarter ellipse, as wide as the shoe is there, and stands this much (cm) further back behind the heel */
      const e = shoe.room || 0.5, yS = Math.min(shoe.ankle != null ? hA + shoe.ankle : b.y.knee - shoe.shaft, b.y.crotch - 9, shoe.onePiece && legs && legs.loose ? Math.max(cover, hA + 7 * k) : shoe.hideToes ? Infinity : cover);   /* a boot that hides the foot keeps its whole shaft under a trouser leg: it is close to the leg, and the leg itself ends inside it, so cut short it left the leg's end bare */   /* ankle: an ankle boot, this far above the ankle bone */   // a negative shaft value reaches above the knee
      // the foot of the boot: the foot's own shape with room round it, carried on over the toes to a closed toe box
      const lineF = shoe.line ? SF.pchip(shoe.line.map(q => q[0]), shoe.line.map(q => q[1])) : null;
      // shoe.ruche: soft leather gathered into puckers round the moccasin seam, this deep (cm): the sides and the front of the toe stand in
      // small rounded folds that run up from the sole to the seam, deepest under the seam and fading towards the sole. The heel, the top
      // inside the seam (the apron) and whatever lies under the strap (shoe.strap) stay smooth. A point of the upper moves straight out
      // from the shoe's outline: sideways along the sides, and round the toe outwards from its middle.
      const ruche = !shoe.ruche ? null : (Q, s, sn) => {
        const st = shoe.strap, w = smooth(0.34, 0.47, s) * smooth(-0.9, -0.55, sn) * (1 - smooth(0.62, 0.8, sn)) * (st ? 1 - smooth(st[0] - 0.05, st[0] - 0.01, s) * (1 - smooth(st[1] + 0.01, st[1] + 0.05, s)) : 1); if (w <= 0) return;
        const x0 = 0.8 * L, Rx = (sT - 0.8) * L, Rz = Wd(0.8) + e, Zc = Q[2] - mid(0.84), sd = Zc < 0 ? -1 : 1, b = Q[0] <= x0 ? 0 : Math.atan2((Q[0] - x0) / Rx, Math.abs(Zc) / Rz), arc = Q[0] <= x0 ? Q[0] : x0 + b * (Rx + Rz) / 2;
        const lam = 1.45 * k, ph = TAU * arc / lam + 1.3 * Math.sin(0.61 * arc / k) + 0.7 * Math.sin(1.7 * arc / k + 2 * sn) + 1.2 * sn, d = shoe.ruche * w * (0.25 + 0.75 * smooth(-0.6, 0.6, sn)) * (0.75 + 0.25 * Math.sin(0.37 * arc / k)) * Math.sin(ph);
        Q[0] += Math.sin(b) * d; Q[2] += Math.cos(b) * sd * d; };
      let vamp = null; const V0 = 0.2 /* from the front of the ankle: further forward, the part of the boot round the ankle leaned out of the shaft in a fold */, V1 = sT * 0.995, vampC = new Map(), bootFoot = (u, v, plain, ex = 0) => {   // in the foot's own frame; ex: this much further out (for what lies on the upper)
        const s = v * sT, ph = (sgn > 0 ? u : 1 - u) * TAU, c = Math.cos(ph), sn = Math.sin(ph), a = (shoe.backDepth && s < shoe.roundBack ? Wd(shoe.roundBack) + e * shutAt(shoe.roundBack) : Wd(s) + e * shutAt(s)) + ex, sm = Math.min(s, 0.84), rb = typeof shoe.roundBack === 'number' ? shoe.roundBack : 0.05, g = s < rb ? (shoe.backDepth ? Math.sin(s / rb * PI / 2) : Math.sqrt(s / rb)) : 1;   /* a number for roundBack: over this much of the foot the back closes round in plan */
        const t = (s < 0.84 ? top(s) + (shoe.smoothToe ? 0.5 * k * smooth(0.66, 0.84, s) : 0) : lerp(top(0.84) + 0.5 * k, 2.4 * k, (s - 0.84) / (sT - 0.84)) * Math.pow(Math.max(0.02, 1 - Math.pow((s - 0.84) / (sT - 0.84 + 0.01), 2)), 0.45)) + e + ex;
        /* shoe.wallDown: below its widest line the upper drops straight to the sole, so it meets the sole's edge all round; the usual upper rounds in underneath like the foot, which leaves a wedge of air above a thin flat sole */
        const upw = (1 + sn) / 2, z = a * (shoe.roundBack ? g : 1) * sq(c, shoe.wallDown && sn < 0 ? 0.1 : 0.8) * lerp(1, lerp(Math.min(1.05, (ankleW + e) / a) * smooth(0.02, 0.14, s) + 0.7 * (1 - smooth(0.02, 0.14, s)), 0.92, smooth(0.3, 0.6, s)), upw) + mid(sm);
        let yy = t * (sn > 0 ? 0.5 + 0.5 * sn : 0.5 - 0.5 * Math.pow(-sn, 0.35)); if (!shoe.roundBack) yy = 2.2 * k + (yy - 2.2 * k) * g;   /* shoe.roundBack: the back of the heel closes in a straight upright line, round in plan, not to a point (which left a pinch low on the back) */
        if (shoe.ankle < 0) { const cap = hA + shoe.ankle; if (yy > cap) yy = cap + 0.25 * (1 - Math.exp(-(yy - cap) / 0.8)); }   // a low shoe: its top line lies level below the ankle bone, a little rounded
        /* shoe.line: the top line of a low shoe, as [place along the foot, share of the foot's height there] pairs: a pump dips low over the instep, a mule has no back. The foot shows above it. */
        /* behind 0.12 the share is of the heel's full height there: the foot's height falls away round the back of the heel, and the top line followed it down in a notch nearly to the sole */
        if (lineF) { const cap = lineF(clamp(s, 0, 1.2)) * (s < 0.12 ? top(0.12) + e : t); if (yy > cap) yy = cap + 0.12 * (1 - Math.exp(-(yy - cap) / 0.5)); }
        // shoe.smoothVamp: the top of the boot runs in one smooth curve from the instep to the tip of the toe. On a high heel
        // the foot bends sharply at the ball, and a boot bent with it folds there: what stands behind the ball leans forward
        // over what lies in front, which showed as a deep crease across the toe. So from the instep forward this boot is not
        // bent with the foot. Each section stands on the bent sole and leans just so far that its middle lies on that curve,
        // which leaves the instep in the direction the boot already has there and comes down to the tip.
        if (vamp && !plain && s > V0) { const key = Math.round(v * 2000);
          if (!vampC.has(key)) { const c = bootFoot(sgn > 0 ? 0.25 : 0.75, v, true), so = bend([c[0], 0, c[2]]);
            // how far forward the top of this section stands: as if the foot's bend were spread evenly from the instep to the tip
            // (so no section can lean over the next); how high: on the curve, at that place
            const aw = al * (1 - smooth(V0 * L, sT * L, c[0])), X = xb + (c[0] - xb) * Math.cos(aw) + c[1] * Math.sin(aw), bx = t => (1 - t) * (1 - t) * vamp[0][0] + 2 * t * (1 - t) * vamp[1][0] + t * t * vamp[2][0];
            let lo = 0, hi = 1; for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (bx(m) < X) lo = m; else hi = m; } const ta = (lo + hi) / 2;
            /* over the first stretch the section turns from the lean the bent foot gives it to the one the curve asks for */
            const wv = smooth(V0, V0 + 0.09, s), yc0 = Math.max(0.3, c[1]);
            vampC.set(key, [lerp(yc0 * Math.sin(al), clamp(X, vamp[0][0], vamp[2][0]) - so[0], wv), lerp(yc0 * Math.cos(al), (1 - ta) * (1 - ta) * vamp[0][1] + 2 * ta * (1 - ta) * vamp[1][1] + ta * ta * vamp[2][1] - so[1], wv), yc0]); }
          const [Dx, Dy, yc] = vampC.get(key), x0 = hc(sl(s, z)), S0 = bend([x0, 0, z]), r = clamp((yy - 0.05) / yc, 0, 1);
          // Up by the ankle the foot of the boot closes in round the shaft: nothing stands further forward there than the
          // shaft's own front at that place across the foot, so the top of the foot lies on the shaft and does not stand off it as a flap.
          const bx = S0[0] + r * Dx, by = S0[1] + r * Dy;
          const Q = [x0, yy - 0.05, z, sn]; Q.bent = [bx, by, z]; return Q; }
        const Q = [hc(sl(s, z)) + (ex ? ex * (smooth(0.8, sT, s) - 1 + smooth(0, 0.12, s)) : 0) - (shoe.roundBack ? (e + ex + (shoe.backDepth || 0)) * Math.sqrt(Math.max(0, 1 - g * g)) : 0) + (shoe.backDepth && s < rb ? rb * L * (1 - Math.sqrt(Math.max(0, 1 - g * g))) - s * L : 0), yy - 0.05, z, sn]; if (ruche) ruche(Q, s, sn); return Q;   /* what lies on the upper also stands out round the tip of the toe and the back of the heel */
      };
      if (shoe.smoothVamp) { const uT = sgn > 0 ? 0.25 : 0.75, tp = q => { const c = bootFoot(uT, q / sT, true); return bend([c[0], c[1], c[2]]); }, P0 = tp(V0), Pa = tp(V0 - 0.02), P2 = tp(V1);
        /* the curve leaves the top of the ankle inside the shaft, comes out down the front of the shaft and sweeps forward to the tip: hollow, as the front of a boot is */
        { const xF = A[0] + S.rz + e + 0.42; vamp = [[xF - 0.9, A[1] + 3.0 * k], [xF + 0.7 * k, A[1] - 4.0 * k], P2];   /* a full instep: from well up the front of the shaft the line comes forward and down in a shallow sweep to the toe. (A deeper hollow here left a dent between shaft and foot.) */ } }   /* it starts on the front of the shaft, a little above the ankle, and runs straight down it before it turns: so the top of the foot rises into the shaft in a curve, with no corner where they meet */
      /* a point the boot has already placed in the standing foot (see smoothVamp) is not bent again */
      const placeBent = q => { const dx = q[0] - A[0]; return [K[0] + f[0] * dx + l[0] * q[2], q[1] - lift + up, S.cz + f[2] * dx + l[2] * q[2]]; };
      const bootGeo = gridGeo(shoe.ruche || shoe.fine ? 64 : 28, shoe.ruche || shoe.fine ? 230 : shoe.smoothVamp ? 96 : 48, (u, v) => { const Q = bootFoot(u, shoe.ruche || shoe.fine ? v * v * (3 - 2 * v) : v);   /* a ruched upper needs rows close enough for its folds, and closer still round the toe and the heel; shoe.fine: as fine, for a top line or pieces laid on that showed the rows as steps */ return Q.bent ? placeBent(Q.bent) : place(Q); }, true); if (shoe.wedge || shoe.onePiece) bootGeo.dispose(); else add(bootGeo, shoe.upMat);
      // where several points of a surface lie in one place (the back of a heel cup closes to an upright line, where the two sides meet), one
      // shared normal for them all, so the line does not show as a crease; for the shoes with shoe.backDepth
      const weld = g => { const P = g.attributes.position, N = g.attributes.normal, m = new Map(), key = i => Math.round(P.getX(i) * 500) + ',' + Math.round(P.getY(i) * 500) + ',' + Math.round(P.getZ(i) * 500);
        for (let i = 0; i < P.count; i++) { const kk = key(i), a = m.get(kk) || [0, 0, 0]; a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); m.set(kk, a); }
        for (let i = 0; i < P.count; i++) { const a = m.get(key(i)), l = Math.hypot(a[0], a[1], a[2]) || 1; N.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } N.needsUpdate = true; };
      if (shoe.backDepth) weld(bootGeo);
      // lacing over the instep: a dark strip where the two sides of the upper meet, and the laces across it; and a
      // toe cap, shown by its seam across the toe box. All of it lies on the boot foot's own surface, lifted a hair.
      { const uTop = sgn > 0 ? 0.25 : 0.75, onTop = (u, v, lift) => { const Q = bootFoot(u, v); return Q.bent ? placeBent([Q.bent[0], Q.bent[1] + lift, Q.bent[2]]) : place([Q[0], Q[1] + lift, Q[2]]); }, v0 = 0.37 / sT, v1 = (shoe.ankle < 0 ? 0.56 : 0.6) / sT;
        if (shoe.laces) { add(gridGeo(4, 14, (uu, t) => onTop(uTop + (uu - 0.5) * 0.05, lerp(v0 - 0.01, v1 + 0.015, t), 0.05)), shoe.stripMat || 'gore');   /* laceMat, stripMat, capMat: laces, the gap under them and the toe-cap seam in other colours than black */
          if (!shoe.flatLaces) for (let i = 0; i < shoe.laces; i++) { const vv = lerp(v0, v1, (i + 0.5) / shoe.laces); add(gridGeo(8, 2, (uu, t) => onTop(uTop + (uu - 0.5) * 0.15, vv + (t - 0.5) * 0.007, 0.12 + 0.1 * Math.sin(PI * uu))), shoe.laceMat || 'matte'); } }
        if (shoe.cap) add(gridGeo(24, 2, (uu, t) => onTop(uTop + (uu - 0.5) * 0.46, 0.8 / sT + (t - 0.5) * 0.008 - 0.012 * Math.pow(2 * uu - 1, 2), 0.05)), shoe.capMat || 'gore'); }
      // What lies on the upper, for the shoes that have it: a point on the upper this far out (ex), and a tube along a path of such points.
      const V3w = SF.vec, uTop = sgn > 0 ? 0.25 : 0.75, surf = (u, v, ex) => { const Q = bootFoot(u, v, false, ex); return Q.bent ? placeBent(Q.bent) : place(Q); };
      const tubeAt = (pt, r, m, n = 40) => add(gridGeo(8, n, (u, v) => { const C = pt(v), T = V3w.norm(V3w.sub(pt(Math.min(1, v + 0.004)), pt(Math.max(0, v - 0.004)))); let n1 = V3w.cross([0, 1, 0], T); if (V3w.len(n1) < 1e-5) n1 = [1, 0, 0]; n1 = V3w.norm(n1); const n2 = V3w.cross(T, n1), a = u * TAU, rr = typeof r === 'function' ? r(v) : r; return [0, 1, 2].map(i => C[i] + rr * (Math.cos(a) * n1[i] + Math.sin(a) * n2[i])); }, true), m);
      // shoe.apron: the moccasin seam, a raised, beaded ridge round the flat top of the vamp (the apron): from the strap forward along each
      // side, a little above the shoe's widest line, and over the front of the toe in a round U.
      if (shoe.apron) { const du = Math.acos(0.82) / TAU, s0 = shoe.strap ? shoe.strap[0] - 0.02 : 0.42, sF = sT - 0.13, sR = 0.1;
        tubeAt(t => { if (t < 0.35 || t > 0.65) { const q = t < 0.35 ? t / 0.35 : (1 - t) / 0.35; return surf(uTop + (t < 0.5 ? du : -du), lerp(s0, sF, q) / sT, 0.02); }
          const th = PI * (t - 0.35) / 0.3; return surf(uTop + du * Math.cos(th), (sF + sR * Math.sin(th)) / sT, 0.02); }, t => 0.13 * k * (1 + 0.12 * Math.cos(TAU * t * 90)), shoe.apron, 400); }
      // shoe.strap: [from, to along the foot, material]: a strap across the instep, sewn into the sides, with its edges rolled; shoe.slot: the
      // slot cut in its middle (a penny loafer's), in this material
      if (shoe.strap) { const [s0, s1, m] = shoe.strap, du = 0.19, ex = 0.12, v0 = s0 / sT, v1 = s1 / sT;
        add(gridGeo(24, 6, (uu, t) => surf(uTop + (uu - 0.5) * 2 * du, lerp(v0, v1, t), ex)), m);
        for (const vv of [v0, v1]) tubeAt(t => surf(uTop + (t - 0.5) * 2 * du, vv, ex - 0.04), 0.07 * k, m, 30);
        if (shoe.slot) add(gridGeo(16, 4, (uu, t) => { const vm = lerp(v0, v1, 0.5), hw = (v1 - v0) * 0.17 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * uu - 1, 2))); return surf(uTop + (uu - 0.5) * 0.15, vm + (t - 0.5) * 2 * hw, ex + 0.02); }), shoe.slot); }
      // Pieces laid over the upper, and what is punched in it or threaded through it. Places on the upper are given by the angle round
      // each section from the middle of the top (a: 0 on top, positive towards the outside of the foot, ±PI underneath) and the place along the foot (s).
      const uA = a => { const q = (PI / 2 - a) / TAU; return sgn > 0 ? q : 1 - q; }, onA = (a, sv, ex) => surf(uA(a), sv / sT, ex);
      const patchA = (fn, ex, m, nu = 48, nv = 20) => add(gridGeo(nu, nv, (p, q) => { const [a, sv, ex2] = fn(p, q); return onA(a, sv, ex2 != null ? ex2 : ex); }), m);   /* fn may give its own ex, for a piece that comes down onto the upper at an edge */
      // a small disc lying on the upper, or a ring (from r0 out to r)
      const disc = (a, sv, ex, r, r0 = 0) => { const Pc = onA(a, sv, ex), Ta = V3w.norm(V3w.sub(onA(a + 0.02, sv, ex), Pc)), N = V3w.norm(V3w.cross(Ta, V3w.sub(onA(a, sv + 0.004, ex), Pc))), Ts = V3w.cross(N, Ta);
        return gridGeo(12, 1, (p, q) => { const th = p * TAU, rr = lerp(r0, r, q); return [0, 1, 2].map(i => Pc[i] + rr * (Math.cos(th) * Ta[i] + Math.sin(th) * Ts[i])); }); };
      // discs at even steps (cm) along a path of [a, s]
      const along = (path, step, ex, r, r0 = 0) => { const pts = [], cum = [0]; for (let i = 0; i <= 200; i++) { pts.push(path(i / 200)); if (i) { const A0 = onA(...pts[i - 1], ex), A1 = onA(...pts[i], ex); cum.push(cum[i - 1] + V3w.dist(A0, A1)); } }
        const tot = cum[200], n = Math.max(1, Math.round(tot / step)), out = []; for (let j = 0; j <= n; j++) { const c = tot * j / n; let i = 0; while (i < 199 && cum[i + 1] < c) i++; const w = (c - cum[i]) / Math.max(1e-6, cum[i + 1] - cum[i]); out.push(disc(lerp(pts[i][0], pts[i + 1][0], w), lerp(pts[i][1], pts[i + 1][1], w), ex, r, r0)); } return out; };
      const perfs = [];   /* shoe.perf: the punched holes of a brogue along the edges of the pieces laid on, in this material */
      // shoe.wing: a wingtip toe cap, laid over the toe: its edge comes to a point at the middle of the top and sweeps back along each side, low down to the sole
      if (shoe.wing) { const sW = SF.pchip([0, 0.3, 0.6, 1.0, 1.35, 1.75, PI], [0.71, 0.77, 0.765, 0.67, 0.56, 0.5, 0.5].map(q => q * sT / 1.1));
        patchA((p, q) => { const a = lerp(-PI, PI, p); return [a, lerp(sW(Math.abs(a)), sT, 1 - Math.pow(1 - q, 1.3))]; }, 0.08, shoe.wing, 128, 60);
        add(gridGeo(32, 2, (p, q) => { const A = onA(p * PI, sT, 0.08), B = onA(-p * PI, sT, 0.08); return [0, 1, 2].map(i => lerp(A[i], B[i], q)); }), shoe.wing);   /* the upper closes at the tip of the toe in an upright edge; the cap, standing out from it, closes over it in a narrow strip */
        if (shoe.perf) { for (const d of [0.014, 0.03]) perfs.push(...along(t => { const a = lerp(-1.75, 1.75, t); return [a, sW(Math.abs(a)) + d]; }, 0.42 * k, 0.075, 0.075 * k));
          const sm = sT - 0.13; perfs.push(disc(0, sm, 0.075, 0.09 * k)); for (const [n, rr] of [[6, 0.45], [10, 0.85]]) for (let i = 0; i < n; i++) { const th = TAU * (i + 0.5 * (n > 6)) / n; perfs.push(disc(rr * k * Math.cos(th) / (Wd(sm) + e), sm + rr * k * Math.sin(th) / L, 0.075, 0.075 * k)); } } }
      // shoe.counter: a heel counter laid over the back of the shoe, its front edge curving up from the sole to the top line
      if (shoe.counter) { const sC = SF.pchip([0, 1.0, 1.6, 2.3, PI], [0.2, 0.2, 0.25, 0.31, 0.31]);
        patchA((p, q) => { const a = lerp(-PI, PI, p); return [a, sC(Math.abs(a)) * q * q]; }, 0.06, shoe.counter, 96, 40); if (shoe.backDepth) weld(worn[worn.length - 1].geo);   /* rows close together round the back, where the sections close */
        if (shoe.perf) for (const d of [0.014, 0.028]) perfs.push(...along(t => { const a = lerp(-2.2, 2.2, t); return [a, sC(Math.abs(a)) - d]; }, 0.42 * k, 0.075, 0.075 * k)); }
      // shoe.facing: the pieces that carry the eyelets, either side of the lacing, rounded at their ends
      if (shoe.facing) { const sF0 = 0.33, sF1 = (shoe.ankle < 0 ? 0.575 : 0.64), sm = (sF0 + sF1) / 2, hw = (sF1 - sF0) / 2, aF = sv => 0.12 + 0.78 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(sv - sm) / hw, 3)), 0.33);
        patchA((p, q) => { const sv = lerp(sF0 + 0.002, sF1 - 0.002, q); return [lerp(-aF(sv), aF(sv), p), sv]; }, 0.06, shoe.facing, 32, 40);
        for (const sd of [1, -1]) { if (shoe.perf) perfs.push(...along(t => { const sv = lerp(sF0 + 0.02, sF1 - 0.012, t); return [sd * (aF(sv) - 0.07), sv]; }, 0.42 * k, 0.075, 0.075 * k)); } }
      if (perfs.length) add(mergeGrid(perfs), shoe.perf);
      // shoe.quarter: the seam where the quarters lie over the vamp, from the foot of the lacing curving back and down each side
      if (shoe.quarter) for (const sd of [1, -1]) tubeAt(t => onA(sd * lerp(0.5, 1.75, Math.pow(t, 0.8)), lerp(0.365, 0.22, Math.pow(t, 1.4)), 0.03), 0.055 * k, shoe.quarter, 40);
      // shoe.eyelets: a metal ring where each lace goes in; shoe.bow: the laces tied in a bow at the top, the loops lying over the instep and the ends
      // hanging down the sides, tipped in shoe.aglet
      if (shoe.laces && (shoe.eyelets || shoe.bow)) { const v0 = 0.37 / sT, v1 = (shoe.ankle < 0 ? 0.56 : 0.6) / sT, aL = 0.075 * TAU * 0.92;
        if (shoe.eyelets) { const rings = []; for (let i = 0; i < shoe.laces; i++) for (const sd of [1, -1]) rings.push(disc(sd * aL, lerp(v0, v1, (i + 0.5) / shoe.laces) * sT, 0.09, 0.2 * k, 0.09 * k)); add(mergeGrid(rings), shoe.eyelets); }
        // shoe.flatLaces: flat cotton laces, lying on the shoe, crossing over each other between the eyelets from the lowest pair up, and at the
        // top tied in a soft bow: two flat loops lying out over the instep and two ends hanging down its sides, tipped in shoe.aglet
        if (shoe.flatLaces) { const sR = i => lerp(v0, v1, (i + 0.5) / shoe.laces) * sT, n = shoe.laces, lm = shoe.laceMat || 'matte', w = 0.3 * k, h = 0.08 * k;
          // a flat lace along a path given as [a, s, lift] (see onA): an oval section, wide across the shoe's surface and thin off it
          const flat = (path, m, nn = 30, ww = w) => add(gridGeo(8, nn, (u, t) => { const [a, sv, lf] = path(t), C = onA(a, sv, lf), O = V3w.norm(V3w.sub(C, onA(a, sv, lf - 0.1))), T = V3w.norm(V3w.sub(onA(...path(Math.min(1, t + 0.01))), onA(...path(Math.max(0, t - 0.01))))), Sd = V3w.norm(V3w.cross(O, T)), th = u * TAU;
            return [0, 1, 2].map(i => C[i] + Sd[i] * Math.cos(th) * ww / 2 + O[i] * Math.sin(th) * h / 2); }, true), m);
          flat(t => [lerp(-aL, aL, t), sR(0), 0.13], lm, 12);
          for (let i = 0; i < n - 1; i++) for (const sd of [1, -1]) flat(t => [sd * lerp(-aL, aL, t), lerp(sR(i), sR(i + 1), t), 0.13 + (sd > 0 ? 0.07 : 0) * Math.sin(PI * t)], lm, 16);
          const sK = sR(n - 1) + 0.012;
          for (const sd of [1, -1]) {
            flat(t => { const th = TAU * t; return [sd * 0.55 * (1 - Math.cos(th)) / 2, sK + 0.035 * Math.sin(th) - 0.01 * (1 - Math.cos(th)), 0.2 + 0.3 * k * Math.sin(th / 2)]; }, lm, 40);   /* a loop: out over the instep and back to the knot, puffed a little */
            const end = t => [sd * lerp(0.06, 0.85, t), sK + 0.006 + 0.03 * t * (sd > 0 ? 1 : 0.7), 0.16];   /* an end: down the side of the shoe, lying on it */
            flat(t => end(t * 0.88), lm, 30); if (shoe.aglet) flat(t => end(lerp(0.88, 1, t)), shoe.aglet, 6, w * 0.75); }
          const K0 = onA(0, sK, 0.2), X = V3w.norm(V3w.sub(onA(0.3, sK, 0.2), onA(-0.3, sK, 0.2))), F0 = V3w.norm(V3w.sub(onA(0, sK + 0.02, 0.2), onA(0, sK - 0.02, 0.2))), N = V3w.norm(V3w.cross(X, F0)), Nu = N[1] < 0 ? N.map(x => -x) : N;
          add(gridGeo(10, 6, (p, q) => { const th = p * TAU, ph2 = (q - 0.5) * PI; return [0, 1, 2].map(i => K0[i] + Math.cos(ph2) * (0.3 * k * Math.cos(th) * X[i] + 0.22 * k * Math.sin(th) * F0[i]) + 0.14 * k * Math.sin(ph2) * Nu[i]); }, true), lm); }   /* the knot */
        else if (shoe.bow) { const sK = lerp(v0, v1, (shoe.laces - 0.5) / shoe.laces) * sT, K0 = onA(0, sK, 0.3), X = V3w.norm(V3w.sub(onA(0.3, sK, 0.3), onA(-0.3, sK, 0.3))), F0 = V3w.norm(V3w.sub(onA(0, sK + 0.02, 0.3), onA(0, sK - 0.02, 0.3))), N0 = V3w.norm(V3w.cross(F0, X)), N = N0[1] < 0 ? N0.map(x => -x) : N0, rl = 0.15 * k, lm = shoe.laceMat || 'matte';
          for (const sd of [1, -1]) {
            // a loop: out to the side and back to the knot, drooping with the instep; and an end: down over the side of the shoe
            tubeAt(t => { const th = TAU * t, o = 2.7 * k * (1 - Math.cos(th)) / 2, dr = 1.1 * k * Math.pow(o / (2.7 * k), 1.8); return [0, 1, 2].map(i => K0[i] + X[i] * sd * o + F0[i] * (0.5 * k * Math.sin(th) + 0.15 * k * sd) + N[i] * (0.2 + 1.0 * k * Math.sin(th / 2) * (1 - Math.pow(Math.cos(th / 2), 8)) - dr)); }, rl, lm, 40);
            const end = t => onA(sd * lerp(0.1, 1.15, t), sK + (0.02 + 0.03 * t) * (sd > 0 ? 1 : 0.6), 0.18 + 0.1 * (1 - t));
            tubeAt(t => end(t * 0.86), rl, lm, 30); if (shoe.aglet) tubeAt(t => end(lerp(0.86, 1, t)), rl * 1.15, shoe.aglet, 8); }
          add(gridGeo(10, 6, (p, q) => { const th = p * TAU, ph2 = (q - 0.5) * PI; return [0, 1, 2].map(i => K0[i] + 0.3 * k * Math.cos(ph2) * (Math.cos(th) * X[i] + Math.sin(th) * F0[i]) + 0.22 * k * Math.sin(ph2) * N[i]); }, true), lm); } }
      // the shaft: the leg's own surface with room round it, from the ankle to below the knee
      /* with shoe.fillet the foot of the boot is drawn up onto the shaft as a sleeve (below), and the shaft itself starts inside that sleeve */
      /* shoe.snug: the shaft lies this close round the leg (cm), for a boot laced close round the ankle and the calf; otherwise it stands off by the room and a little more */
      const topFlare = shoe.straightTop ? 0 : 0.5;   /* how far the top of the shaft opens out; straightTop: not at all, it ends as a plain tube */
      const tk = shoe.fillet ? 0 : 0.75;   /* how much the shaft narrows at its foot; a sleeved boot's shaft runs straight down into the sleeve */
      const yB = shoe.fillet ? hA + 0.7 * k : hA - 4.6, tuck = Math.min(0.5, 7 / Math.max(1, yS - yB));   // the shaft starts inside the foot of the boot; its lowest 7 cm narrow into it
      // shoe.pipe: a straight shaft. It does not follow the leg in at the ankle: it keeps the width the leg has at its
      // fullest inside the boot, and from a hand's breadth above the ankle it tapers evenly down into the foot of the boot.
      const rAt = (uu, yy) => { const Pp = b.leg(sgn, uu, yy), S2 = b.legSect(yy), C = b.poseLeg(sgn, [sgn * S2.cx, yy, S2.cz]); return Math.hypot(Pp[0] - C[0], Pp[2] - C[2]); }, rMaxC = new Map();
      const rMax = uu => { const key = Math.round((((uu % 1) + 1) % 1) * 720); if (!rMaxC.has(key)) { let m = 0; for (let i = 0; i <= 5; i++) m = Math.max(m, rAt(key / 720, lerp(Math.min(yS, hA + 6), yS, i / 5))); rMaxC.set(key, m); } return rMaxC.get(key); };
      const pipeAt = (uu, yy, dl) => (shoe.fillet ? shoe.fillet * k * Math.pow(smooth(hA + 5, hA - 2.5, yy), 1.7) : 0) + (shoe.pipe ? Math.max(0, rMax(uu) - dl) * Math.pow(clamp((yy - (hA - 2.5)) / 13, 0, 1), 0.8) : 0);   /* shoe.fillet: towards its foot the shaft widens this much, so it runs out into the foot of the boot in a curve, with no edge where they meet */
      // A sleeved boot's shaft does not end where the sleeve starts: its open edge stood out as a sharp ring round the ankle wherever the foot of the
      // boot did not quite cover it, across the front, where the instep comes up inside the shaft, and at the back once the feet are apart and the
      // leg leans. So below that place it goes on down the way it was going and curves in, nE rows over ext cm, and ends inside the foot of the boot.
      const ext = shoe.fillet ? 2.4 * k : 0, nE = shoe.fillet ? 6 : 0, dIn = 2 * k;
      const shaftAt = (u, yy) => { const v = (yy - yB) / (yS - yB), Pp = b.leg(sgn, sgn > 0 ? u : 1 - u, yy), S2 = b.legSect(yy), C = b.poseLeg(sgn, [sgn * S2.cx, yy, S2.cz]), dx = Pp[0] - C[0], dz = Pp[2] - C[2], dl = Math.hypot(dx, dz) || 1, off = (shoe.snug != null ? shoe.snug : e + 0.25) + topFlare * smooth(0.75, 1, v) - tk * (1 - smooth(0, tuck, v)) + pipeAt(sgn > 0 ? u : 1 - u, yy, dl) + (shoe.throat ? shoe.throat * k * Math.pow(Math.max(0, (dx * f[0] + dz * f[2]) / dl), 2) * Math.pow(smooth(hA + 7, hA - 3, yy), 1.6) : 0);   /* shoe.throat: low down, the front of the shaft comes forward this far, so it runs into the top of the foot in a curve, not at a corner */   /* the bottom of the shaft narrows into the foot of the boot, so the two meet in a soft crease, not a rim */
        return [Pp[0] + dx / dl * off, Pp[1], Pp[2] + dz / dl * off]; };
      const shaftGeo = !shoe.wedge && !shoe.onePiece && yS > hA - 1.2 ? gridGeo(28, 44 + nE, (u, q) => { const j = q * (44 + nE); if (j >= nE - 1e-6) return shaftAt(u, lerp(yB, yS, (j - nE) / 44));
        const t = 1 - j / nE, d = t * ext, P0 = shaftAt(u, yB), P1 = shaftAt(u, yB + 0.5), S2 = b.legSect(yB), C0 = b.poseLeg(sgn, [sgn * S2.cx, yB, S2.cz]), S3 = b.legSect(yB + 0.5), C1 = b.poseLeg(sgn, [sgn * S3.cx, yB + 0.5, S3.cz]);
        const Q = [0, 1, 2].map(c => P0[c] + (P0[c] - P1[c]) * d / 0.5), Cq = [0, 1, 2].map(c => C0[c] + (C0[c] - C1[c]) * d / 0.5), rx = Q[0] - Cq[0], rz = Q[2] - Cq[2], rl = Math.hypot(rx, rz) || 1, inn = dIn * smooth(0, 1, t);
        return [Q[0] - rx / rl * inn, Q[1], Q[2] - rz / rl * inn]; }, true) : null; if (shaftGeo) add(shaftGeo, shoe.shaftMat || shoe.upMat);   /* shaftMat: a shaft of another material than the foot of the boot */
      // Close-fitting legs go inside the boot, all of them: within the shaft every part of the cloth, its stitching too, is held
      // closer to the leg than the leather is; just above the rim it is let out again. (Loose legs hang over the boot, which then
      // stops inside the hem. The wedge boots have a tuck of their own, below.)
      if (!shoe.wedge && legs && !legs.loose && !legs.sock && legs.hem < yS) {
        const V3 = SF.vec, NA = 72, rows = []; for (let y = Math.min(legs.hem, hA) - 3; y <= yS + 10; y += 0.5) { const S2 = b.legSect(y), C = b.poseLeg(sgn, [sgn * S2.cx, y, S2.cz]), r = new Float32Array(NA), q = []; for (let i = 0; i < NA; i++) { const Q = b.leg(sgn, i / NA, y); q.push([(Math.atan2(Q[0] - C[0], Q[2] - C[2]) / TAU + 1) % 1 * NA, V3.dist(Q, C)]); } q.sort((m, n) => m[0] - n[0]);
          for (let i = 0; i < NA; i++) { let n = q.findIndex(v => v[0] >= i); if (n < 0) n = 0; const B = q[n], A = q[(n + NA - 1) % NA], sp = (B[0] - A[0] + NA) % NA || 1; r[i] = lerp(A[1], B[1], clamp(((i - A[0] + NA) % NA) / sp, 0, 1)); } rows.push({ y, C, r }); }
        const reach = 3.5, rim = Math.min(0.3, 0.55 * e);
        tuckLegs = Q => { let n = 0, bd = 1e9; for (let i = 0; i < rows.length; i++) { const d = V3.dist(rows[i].C, Q); if (d < bd) { bd = d; n = i; } } if (n === rows.length - 1) return Q;
          const A = rows[n], T = V3.norm(V3.sub(rows[Math.min(rows.length - 1, n + 1)].C, rows[Math.max(0, n - 1)].C)), h = V3.dot(V3.sub(Q, A.C), T), yy = A.y + h, w = 1 - smooth(yS - 0.2, yS + reach, yy); if (w <= 0) return Q;
          const O = [0, 1, 2].map(i => A.C[i] + T[i] * h), dv = V3.sub(Q, O), r = V3.len(dv) || 1e-6, an = (Math.atan2(dv[0], dv[2]) / TAU + 1) % 1 * NA, i0 = Math.floor(an) % NA, rho = lerp(A.r[i0], A.r[(i0 + 1) % NA], an - Math.floor(an)) + lerp(-0.3, rim, smooth(yS - 5, yS - 0.6, yy)); if (r <= rho) return Q;
          return [0, 1, 2].map(i => O[i] + dv[i] / r * lerp(r, rho, w)); };
        tuckLegs.top = yS + reach;
      }
      // what lies on the shaft: a zip up the inside of the leg, elastic gores at both sides, a pull tab at the back
      const y0 = yB, on = (uu, yy, lift) => { const v = (yy - y0) / (yS - y0), Pp = b.leg(sgn, uu, yy), S2 = b.legSect(yy), C = b.poseLeg(sgn, [sgn * S2.cx, yy, S2.cz]), dx = Pp[0] - C[0], dz = Pp[2] - C[2], dl = Math.hypot(dx, dz) || 1, off = (shoe.snug != null ? shoe.snug : e + 0.25) + topFlare * smooth(0.75, 1, clamp(v, 0, 1)) - tk * (1 - smooth(0, tuck, clamp(v, 0, 1))) + pipeAt(uu, yy, dl) + lift; return [Pp[0] + dx / dl * off, Pp[1], Pp[2] + dz / dl * off]; };
      const uOf = fn => { let bu = 0, bv = -Infinity; for (let i = 0; i < 72; i++) { const v = fn(b.leg(sgn, i / 72, (hA + yS) / 2)); if (v > bv) { bv = v; bu = i / 72; } } return bu; };
      // shoe.fillet also closes the foot of the boot onto the shaft. Round the ankle, whatever of it stands outside the
      // shaft is drawn in onto the shaft's own surface: fully from just above the ankle bone, less and less over the few
      // centimetres below. So the foot ends on the shaft with no lip, and the hollow between them is a curve, not an edge.
      let sleeveAt = null;   /* where a point lying on the boot's foot has gone, once the foot is drawn onto the shaft */
      if (shoe.fillet && yS > hA + 3) { const P = bootGeo.attributes.position, NS = 48, rows = new Map(), y1 = K[1] + 0.8 * k, y0 = K[1] - 3.6 * k, yCap = y1 + 0.9 * k;
        const ring = yq => { const yy = Math.min(yq, yCap) - up /* the leg is asked by its height at rest; the foot's points are where the stance has put them */, key = Math.round(yy * 4); if (!rows.has(key)) { const S2 = b.legSect(yy), C = b.poseLeg(sgn, [sgn * S2.cx, yy, S2.cz]), a = []; for (let i = 0; i < NS; i++) { const Q = on(i / NS, yy, 0.14); a.push([Math.atan2(Q[0] - C[0], Q[2] - C[2]), Math.hypot(Q[0] - C[0], Q[2] - C[2])]); } rows.set(key, { C, a }); } return rows.get(key); };
        // one point of the boot's foot, brought onto the shaft; `top`: how far the point belongs to the top of the foot (0 to 1).
        // Where the top of the foot passed under the leg, well inside the shaft's line, it is kept a little inside the sleeve:
        // brought right out, it lay in the sleeve as a second layer and flickered through it. `extra`: this far off the sleeve
        const pull = (x, yy, z, top, extra) => { const w0 = smooth(y0, y1, yy); if (w0 <= 0) return null;
          const R = ring(yy), dx = x - R.C[0], dz = z - R.C[2], dl = Math.hypot(dx, dz), an = Math.atan2(dx, dz); if (dl < 1e-3) return null;
          /* the instep stands free in front of the shaft: only the sides and the back of the foot are drawn onto it */
          const front = smooth(0.25, 0.8, (dx * f[0] + dz * f[2]) / dl), w = w0 * (1 - front); if (w <= 0) return null; let best = 0, bd = 9; for (let n = 0; n < NS; n++) { let d = Math.abs(R.a[n][0] - an); if (d > PI) d = TAU - d; if (d < bd) { bd = d; best = n; } }
          /* between the two nearest places round the shaft, so the foot lies evenly on it and not in facets */
          const nb = [R.a[(best + 1) % NS], R.a[(best + NS - 1) % NS]].map(q => { let d = Math.abs(q[0] - an); if (d > PI) d = TAU - d; return [d, q[1]]; }).sort((p1, p2) => p1[0] - p2[0])[0], rs = (R.a[best][1] * nb[0] + nb[1] * bd) / Math.max(1e-6, nb[0] + bd) + extra;
          const f2 = lerp(dl, rs - 0.3 * top, w) / dl; return [R.C[0] + dx * f2, lerp(yy, Math.min(yy, yCap), 1 - front), R.C[2] + dz * f2, dx / dl, dz / dl, w]; };
        sleeveAt = (Q, extra) => { const r = pull(Q[0], Q[1], Q[2], 0, extra); return r ? [r[0], r[1], r[2]] : Q; };
        const rad = new Map();
        for (let i = 0; i < P.count; i++) { const col = i % 29, r = pull(P.getX(i), P.getY(i), P.getZ(i), smooth(0.3, 0.75, Math.sin((sgn > 0 ? col / 28 : 1 - col / 28) * TAU)), 0.11 * smooth(0.16, 0.24, Math.floor(i / 29) / (P.count / 29 - 1) * sT)); if (!r) continue;   /* the sections in front of the ankle lean forward and come to lie over those behind it; they are kept a hair further out, or the two flicker through each other */ P.setXYZ(i, r[0], r[1], r[2]); rad.set(i, [r[3], r[4], r[5]]); }
        P.needsUpdate = true; bootGeo.computeVertexNormals();
        /* where the foot lies on the shaft it is lit as the shaft is, straight out from the leg, so no line shows where the sleeve ends */
        { const n = bootGeo.attributes.normal; for (const [i, [nx, nz, w]] of rad) { const t = w * w, x = lerp(n.getX(i), nx, t), yv = lerp(n.getY(i), 0, t), z = lerp(n.getZ(i), nz, t), l2 = Math.hypot(x, yv, z) || 1; n.setXYZ(i, x / l2, yv / l2, z / l2); } }
        { const n = bootGeo.attributes.normal, W = 29, nv = P.count / W - 1; for (let j = 0; j <= nv; j++) { const a = j * W, c = a + 28, x = n.getX(a) + n.getX(c), yv = n.getY(a) + n.getY(c), z = n.getZ(a) + n.getZ(c), l2 = Math.hypot(x, yv, z) || 1; n.setXYZ(a, x / l2, yv / l2, z / l2); n.setXYZ(c, x / l2, yv / l2, z / l2); } } }
      // shoe.uvFold: the foot and the shaft carry a picture drawn for them (see victorianMat), laid on once round: the middle of the front
      // (the top of the foot) in the middle of the picture across, the middle of the back (or of the sole) at its edges, where the picture
      // repeats; up the picture along the foot (from the back of the heel to the tip of the toe) or up the shaft. The left boot is the right one mirrored.
      if (shoe.uvFold) { const nuF = 28, uvF = bootGeo.attributes.uv; for (let i = 0; i < uvF.count; i++) { const u = (i % (nuF + 1)) / nuF; uvF.setX(i, 0.75 - (sgn > 0 ? u : 1 - u)); } uvF.needsUpdate = true;
        if (shaftGeo) { const uvS = shaftGeo.attributes.uv, uF = uOf(P => (P[0] - K[0]) * f[0] + (P[2] - S.cz) * f[2]), nv = 44 + nE; for (let i = 0; i < uvS.count; i++) { const u = (i % 29) / 28, j = Math.floor(i / 29), uL = sgn > 0 ? u : 1 - u; uvS.setXY(i, 0.5 + uL - uF, Math.max(0, (j - nE) / (nv - nE))); } uvS.needsUpdate = true; } }
      // shoe.shaftLaces: laced from the instep up the front of the shaft, in flat ribbons straight across the opening between rows of
      // eyelets (in this material) either side of it, from low on the instep to near the top; shoe.tassel: a silk tassel hangs from the top of the lacing
      if (shoe.shaftLaces && yS > hA + 6) { const uF = uOf(P => (P[0] - K[0]) * f[0] + (P[2] - S.cz) * f[2]), du = 0.048, y0 = hA + 1.2, y1 = yS - 1.1, n = Math.max(3, Math.round((y1 - y0) / (1.35 * k))), lm = shoe.laceMat || 'matte', rows = [];
        const sideU = sd => (((uF + sd * du) % 1) + 1) % 1, discW = (P, N, r, r0 = 0) => { const T = V3w.norm(V3w.cross([0, 1, 0], N)), B = V3w.cross(N, T); return gridGeo(12, 1, (p, q) => { const th = p * TAU, rr = lerp(r0, r, q); return [0, 1, 2].map(i => P[i] + N[i] * 0.02 + rr * (Math.cos(th) * T[i] + Math.sin(th) * B[i])); }); };
        for (let i = 0; i <= n; i++) rows.push(lerp(y0, y1, i / n));
        const eyes = [], holes = []; for (const yy of rows) for (const sd of [1, -1]) { const P = on(sideU(sd), yy, 0.12), N = V3w.norm(V3w.sub(on(sideU(sd), yy, 1.12), P)); eyes.push(discW(P, N, 0.27 * k, 0.11 * k)); holes.push(discW(P, N, 0.11 * k)); }
        const d = ((sideU(-1) - sideU(1) + 1.5) % 1) - 0.5;
        for (const yy of rows) add(gridGeo(12, 2, (p, q) => on((((sideU(1) + d * lerp(0.1, 0.9, p)) % 1) + 1) % 1, yy + (q - 0.5) * 0.4 * k, 0.16 + 0.08 * Math.sin(PI * p))), lm);   /* from hole to hole, so the eyelets' rings show round its ends */
        // on the foot, the same lacing comes down the instep: rows of eyelets either side of the middle of the top, and a ribbon across each
        const sE = [0.4, 0.47, 0.54, 0.61], aE = 0.36;
        for (const sv of sE) { for (const sd of [1, -1]) { eyes.push(disc(sd * aE, sv, 0.12, 0.27 * k, 0.11 * k)); holes.push(disc(sd * aE, sv, 0.12, 0.11 * k)); } add(gridGeo(12, 2, (p, q) => onA(lerp(-0.85 * aE, 0.85 * aE, p), sv + (q - 0.5) * 0.4 * k / L, 0.16 + 0.08 * Math.sin(PI * p))), lm); }
        add(mergeGrid(eyes), shoe.shaftLaces); add(mergeGrid(holes), 'gore');   /* each eyelet a metal ring round a dark hole */
        if (shoe.tassel && cover > yS + 6) {   /* not under a trouser leg, which would cut the shaft short and leave the tassel standing out through it */
          const T0 = on(sideU(-1), y1 + 0.2, 0.35), N = V3w.norm(V3w.sub(on(sideU(-1), y1, 1.35), on(sideU(-1), y1, 0.35))), T = V3w.norm(V3w.cross([0, 1, 0], N)), strands = [];
          add(gridGeo(10, 6, (p, q) => { const th = p * TAU, ph2 = (q - 0.5) * PI, r = 0.42 * k; return [T0[0] + r * Math.cos(ph2) * Math.cos(th), T0[1] + 0.55 * r * Math.sin(ph2) - 0.2, T0[2] + r * Math.cos(ph2) * Math.sin(th)]; }, true), shoe.tassel);
          for (let i = 0; i < 9; i++) { const sp = (i - 4) / 4, len = (4.6 + 0.5 * Math.cos(3.1 * i)) * k;
            strands.push(gridGeo(6, 10, (p, q) => { const th = p * TAU, r = 0.085 * k, yy = -0.3 - q * len, out = 0.25 + 0.35 * q + 0.12 * sp * sp, sw = sp * (0.25 + 0.55 * q) * k; return [0, 1, 2].map(c => T0[c] + N[c] * out + T[c] * sw + (c === 1 ? yy : 0) + r * (Math.cos(th) * T[c] + Math.sin(th) * N[c])); }, true)); }
          add(mergeGrid(strands), shoe.tassel); } }
      // shoe.frontSeam: a seam down the middle of the front, from the top of the shaft over the instep to the tip of the toe,
      // where the two halves of the upper are joined. It is a narrow dark line lying on the leather.
      if (shoe.frontSeam) { const uT = sgn > 0 ? 0.25 : 0.75, hw = 0.075 * k, uF0 = uOf(P => P[2]), foot = [], pts = [], side = P => (P[0] - K[0]) * l[0] + (P[2] - S.cz) * l[2];
        for (let i = 0; i <= 70; i++) { const Q = bootFoot(uT, lerp(0.24, sT * 0.992, i / 70) / sT), B = Q.bent || bend(Q); foot.push(placeBent([B[0] + 0.05, B[1] + 0.08, B[2]])); }
        if (yS > hA + 3) { /* on the shaft it runs down the place that lies straight above the seam on the foot, so the two are one line */
          const yEnd = yB + 0.1, s0 = side(foot.reduce((a, c) => Math.abs(c[1] - (yEnd + up)) < Math.abs(a[1] - (yEnd + up)) ? c : a)); let uF = uF0, bd = 1e9;
          for (let n = -24; n <= 24; n++) { const u2 = (((uF0 + n * 0.004) % 1) + 1) % 1, d = Math.abs(side(on(u2, yEnd + 2, 0.09)) - s0); if (d < bd) { bd = d; uF = u2; } }
          for (let i = 0; i <= 28; i++) pts.push(on(uF, lerp(yS - 0.1, yEnd, i / 28), 0.09)); }
        for (const Z of foot) if (!pts.length || Z[1] < pts[pts.length - 1][1] - 0.02) pts.push(Z);
        add(gridGeo(2, pts.length - 1, (uu, t) => { const B = pts[Math.round(t * (pts.length - 1))], d = (uu - 0.5) * 2 * hw; return [B[0] + l[0] * d, B[1], B[2] + l[2] * d]; }), 'seamDark'); }
      if (yS > hA + 3 && (shoe.zip || shoe.gore || shoe.tab)) {
        const strip = (u0, du, q0, q1, mat, lift = 0.1, wide = v => 1) => add(gridGeo(6, 26, (uu, v) => on(u0 + (uu - 0.5) * du * wide(v), lerp(q0, q1, v), lift)), mat);
        const uIn = uOf(P => -sgn * P[0]), uOut = uOf(P => sgn * P[0]), uBack = uOf(P => -P[2]);
        if (shoe.zip && !shoe.zipFoot && !shoe.onePiece) strip(uIn, 0.016, hA - 1.5, yS - 0.2, shoe.zip);
        // shoe.zipFoot: the zip is one straight line down the inside of the boot, from the top of the shaft to the sole, leaning
        // a little forward on its way down. It is found on the two surfaces it crosses: on the shaft, at each height, the place
        // round the leg that lies that far forward; on the foot of the boot, on each section, the height where the line passes.
        if (shoe.zip && shoe.zipFoot) {
          const fwd = P => (P[0] - K[0]) * f[0] + (P[2] - S.cz) * f[2], uFront = uOf(P => P[2]), mixU = (a, c, t) => { const d = ((c - a + 1.5) % 1) - 0.5; return (((a + d * t) % 1) + 1) % 1; };
          const d0 = fwd(on(uIn, yS, 0)) + 0.5 * k, yZ = on(uIn, yS, 0)[1] - up, lineD = yy => d0 + 0.17 * (yZ - yy), hw = 0.2 * k;
          add(gridGeo(2, 30, (uu, t) => { const yy = lerp(yS - 0.15, yB, t), want = lineD(on(uIn, yy, 0.1)[1] - up) + (uu - 0.5) * 2 * hw;   /* by the height the point really has, as on the foot, so the two parts are one line in any stance */ let lo = -0.45, hi = 0.75; for (let n = 0; n < 22; n++) { const m = (lo + hi) / 2; if (fwd(on(mixU(uIn, uFront, m), yy, 0.1)) < want) lo = m; else hi = m; } return on(mixU(uIn, uFront, (lo + hi) / 2), yy, 0.1); }), shoe.zip);
          // On the foot the line is looked for on the surface as it finally lies (drawn onto the shaft round the ankle), not as
          // it lay before: found on the old surface and then moved with it, the zip came out beside the shaft's own, as a second one.
          const pts = [], secU = t => sgn > 0 ? 0.25 + 0.5 * t : 0.75 - 0.5 * t, at = (sv, t) => { const Q = bootFoot(secU(t), sv / sT), B = Q.bent || bend(Q), Z = placeBent([B[0], B[1], B[2] - 0.1]); return sleeveAt ? sleeveAt(Z, 0.1) : Z; }, miss = Pw => fwd(Pw) - lineD(Pw[1] - up);
          for (let i = 0; i <= 80; i++) { const sv = lerp(0.14, 0.66, i / 80); let lo = 0.04, hi = 0.97; if (!(miss(at(sv, lo)) > 0 && miss(at(sv, hi)) < 0)) continue; for (let n = 0; n < 22; n++) { const m = (lo + hi) / 2; if (miss(at(sv, m)) > 0) lo = m; else hi = m; } pts.push(at(sv, (lo + hi) / 2)); }
          pts.sort((p1, p2) => p2[1] - p1[1]);
          if (pts.length > 1) add(gridGeo(2, pts.length - 1, (uu, t) => { const B = pts[Math.round(t * (pts.length - 1))], d = (uu - 0.5) * 2 * hw; return [B[0] + f[0] * d, B[1], B[2] + f[2] * d]; }), shoe.zip);
        }
        if (shoe.gore) for (const u0 of [uIn, uOut]) strip(u0, 0.17, hA + 2.2, yS - 0.5, shoe.gore, 0.08, v => Math.sqrt(Math.min(1, v / 0.3)) * (0.8 + 0.2 * v));   // rounded at the bottom, a little wider at the top
        if (shoe.tab) strip(uBack, 0.035, yS - 1.6, yS + 2.8, shoe.tab, 0.22);
      }
      if (shoe.onePiece) {
        // One skin from the edge of the sole to the top of the shaft. Every column of it starts at a place on the outline of the sole,
        // rises, and runs in one curve onto the shaft. The cleft follows one of those columns: from the tip over the toe box.
        const V3 = SF.vec, UP = [0, 1, 0], mul = (a, t) => [a[0] * t, a[1] * t, a[2] * t], addv = (...v) => v.reduce((a, c) => [a[0] + c[0], a[1] + c[1], a[2] + c[2]]), zc = mid(0.84) - 1.75 * k;
        // t: once round the outline, from the heel along the outside to the tip and back along the inside
        const flat = (t, room) => { const tau = t < 0.5 ? 2 * t : 2 - 2 * t, sd = t < 0.5 ? 1 : -1, q = sT * (1 - Math.cos(PI * tau)) / 2, z = mid(Math.min(q, 0.84)) + sd * (Math.max(Wd(q), 0.02) * 1 + room * shutAt(q)); if (q < 0.13) { const w0 = Wd(0.13) + room, th0 = Math.sqrt(Math.max(0, 1 - Math.pow(1 - q / 0.13, 2.2))); return [hc(sl(q, 0)) - room * (1 - q / 0.13), mid(q) + sd * w0 * Math.pow(th0, 0.95)]; } return [hc(sl(q, z)), z]; };   // a round heel
        let tC = 0.55; { let lo = 0.5, hi = 0.6; for (let n = 0; n < 40; n++) { const m = (lo + hi) / 2; if (flat(m, e)[1] > zc) lo = m; else hi = m; } tC = lo; }
        const pC = flat(tC, e), cleft = t => { if (shoe.noCleft) return 0; const p = flat(t, e), d = Math.hypot(p[0] - pC[0], p[1] - pC[1]) * Math.sign(t - tC); return Math.exp(-Math.pow(d / (0.3 * k), 2)); };
        const ts = []; for (let i = 0; i <= 110; i++) ts.push(i / 110); for (let i = -16; i <= 16; i++) ts.push(tC + i * 0.0035); for (let i = 1; i <= 8; i++) ts.push(i * 0.004, 1 - i * 0.004); ts.sort((a, c) => a - c);
        const yk = hA + 4.5 * k, NA = 120, tab = []; for (let i = 0; i < NA; i++) { const P = on(i / NA, yk, 0); tab.push([Math.atan2((P[0] - K[0]) * l[0] + (P[2] - S.cz) * l[2], (P[0] - K[0]) * f[0] + (P[2] - S.cz) * f[2]), i / NA]); } tab.sort((a, c) => a[0] - c[0]);
        const uuAt = a => { let n = tab.findIndex(q => q[0] >= a); if (n < 0) n = 0; const B2 = tab[n], A2 = tab[(n + NA - 1) % NA], sp = ((B2[0] - A2[0]) % TAU + TAU) % TAU || 1, w = ((a - A2[0]) % TAU + TAU) % TAU / sp; let du = B2[1] - A2[1]; if (du > 0.5) du -= 1; if (du < -0.5) du += 1; return ((A2[1] + du * w) % 1 + 1) % 1; };
        const col = new Map(), column = t => { if (col.has(t)) return col.get(t); const [x, z] = flat(t, e), E = place([x, -0.04, z]), a = Math.atan2(z, x - xa), uu = uuAt(a), R = on(uu, yk, 0), ca = Math.cos(a), fr = smooth(0.2, 0.98, ca), bk = smooth(-0.2, -0.95, ca);
          const O = norm3(addv(mul(f, ca * (fr > 0.5 ? 1 : 0.8)), mul(l, Math.sin(a)))), h = (lerp(lerp(3.2, 3.7, fr), 4.2, bk) + (shoe.toeUp || 0) * fr) * k,   /* shoe.toeUp: a fuller toe box, this much higher at the tip */ P1 = addv(E, mul(UP, h), mul(O, lerp(lerp(0.35, 0.75, fr), 0.5, bk) * k)), S1 = norm3(V3.sub(on(uu, yk + 1.5, 0), R)), P2 = addv(R, mul(S1, -lerp(lerp(4.6, 8.8, fr), 5.2, bk) * k), mul(O, 0.25 * k * bk));
          const c = { E, P1, P2, R, uu, g: cleft(t), C: addv(E, mul(f, -3.6 * k), mul(UP, 0.7 * k)) }; col.set(t, c); return c; };
        function norm3(a) { const q = Math.hypot(...a) || 1; return [a[0] / q, a[1] / q, a[2] / q]; }
        const vF = 0.62, at0 = (t, v) => { const c = column(t); if (v >= vF) return on(c.uu, lerp(yk, yS, (v - vF) / (1 - vF)), 0); const w = v / vF, m = 1 - w, P = [0, 1, 2].map(i => m * m * m * c.E[i] + 3 * m * m * w * c.P1[i] + 3 * m * w * w * c.P2[i] + w * w * w * c.R[i]); if (c.g < 0.01) return P;
          const d = 1.25 * k * c.g * smooth(0.52, 0.2, w), D = norm3(V3.sub(P, c.C)); return [P[0] - D[0] * d, P[1] - D[1] * d * 0.8, P[2] - D[2] * d]; };
        // shoe.wrinkle: a few soft folds round the ankle, this high (cm), where a close boot gathers as the foot bends: low ridges running round
        // the front and sides, a little aslant and not quite even, fading out up the leg and down onto the foot, and hardly any at the back
        // shoe.folds: leather too soft to stand up by itself (1: as drawn here; less for fainter folds). Round the ankle the boot stands well
        // off the leg, nearly as wide as it is at the calf, and the leather has sunk down onto the foot:
        //   across the front of the ankle, deep creases where the foot bends, spread apart in front and running together towards the back
        //   of the heel, where nothing is pressed together; rounded between the creases, which are sharp;
        //   above them, up to the calf, the sagging itself: a few broad folds running round the leg aslant, each standing out most just
        //   above its crease and running out smoothly up the leg;
        //   higher up only a few long, shallow dents, and nothing in the band round the top, which is stiffened.
        // A point of the leather moves square to the surface, so the creases show on the top of the foot as well as on the shaft.
        const HT = (Math.min(shoe.ankle != null ? hA + shoe.ankle : b.y.knee - shoe.shaft, b.y.crotch - 9) - hA) / k /* the top the boot has by itself: cut short under a trouser leg, it keeps its folds */, cenC = new Map(), cen = hh => { const q = Math.max(0, hh) * 2, n = Math.floor(q), g = n2 => { if (!cenC.has(n2)) { const yy = hA + n2 / 2, S2 = b.legSect(yy), C = b.poseLeg(sgn, [sgn * S2.cx, yy, S2.cz]); cenC.set(n2, [C[0], C[2]]); } return cenC.get(n2); }, A2 = g(n), B2 = g(n + 1), w = q - n; return [lerp(A2[0], B2[0], w), lerp(A2[1], B2[1], w)]; };   /* the middle of the leg at a height above the ankle; below the ankle, the ankle's own */
        const rnd = (n, c) => { const q = Math.sin(n * 12.9898 + c * 78.233) * 43758.5453; return q - Math.floor(q); };   /* a number from 0 to 1 for fold n, the same each time */
        const foldD = (hh, ang) => { const H = hh / k, cf = Math.cos(ang), stiff = 1 - smooth(HT - 7.5, HT - 4.8, H);
          /* the creases across the ankle: each has its own depth, and runs only part of the way round, from somewhere near the front */
          const g = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * cf, 0.8), ph = (H - 1.5) / (2.0 * g) + 0.15 * Math.sin(3 * ang + 1) + 0.1 * Math.sin(5 * ang + 2), n = Math.floor(ph), r = Math.pow(Math.abs(Math.sin(PI * ph)), 0.7);
          const wB = smooth(-3.2, -0.8, H) * (1 - smooth(4.5, 8.5, H)) * smooth(-0.75, 0.1, cf), dB = 0.55 * wB * (smooth(-0.9, 0.3, Math.cos(ang - (rnd(n, 1) - 0.5) * 1.8)) * (0.4 + 0.6 * rnd(n, 2)) * r - 0.28);
          /* small creases among them */
          const dE = 0.06 * wB * Math.sin(TAU * (H / 0.9 + 0.3 * Math.sin(2 * ang) + 0.2 * Math.sin(5 * ang + H))) * Math.sin(1.7 * ang + 0.8 * H);
          /* the sagging: two or three broad folds, each on its own side of the leg */
          const pc = H / 4.4 + 0.65 * Math.sin(ang - 0.6) + 0.15 * Math.sin(2 * ang + 2), m = Math.floor(pc), x = pc - m;
          const dC = 2.1 * smooth(3, 6.5, H) * (1 - smooth(7.5, 15, H)) * smooth(-0.8, 0.5, Math.cos(ang - 2.4 * m - 0.5)) * (0.5 + 0.5 * rnd(m, 3)) * x * Math.pow(1 - x, 1.3);
          /* long shallow dents up the shaft, aslant */
          const dD = 0.16 * smooth(9, 16, H) * Math.sin(2 * ang + H / 5 + 1) * (0.6 + 0.4 * Math.sin(ang + H / 11));
          return shoe.folds * k * stiff * (dB + dE + dC + dD); };
        const wrapT = t => t < 0 ? t + 1 : t > 1 ? t - 1 : t;
        const bagAt = P => { const hh = P[1] - K[1], C = cen(hh), dx = P[0] - C[0], dz = P[2] - C[1], dl = Math.hypot(dx, dz) || 1, ang = Math.atan2(dx * l[0] + dz * l[2], dx * f[0] + dz * f[2]), H = hh / k;
          const bag = shoe.folds * 1.1 * k * smooth(-4, 2, H) * (1 - smooth(8, 20, H)) * (1 - 0.3 * Math.max(0, Math.cos(ang))); return { P: [P[0] + dx / dl * bag, P[1], P[2] + dz / dl * bag], hh, ang, C, dl }; };
        // Under a loose trouser leg the boot stops just above the hem, and so wide a boot would stand out through the cloth, which lies close
        // to the leg on the inside. From a few centimetres below the hem its top is drawn in to go inside the hem, as far as the leg lets it.
        const hemIn = !(shoe.folds && legs && legs.loose && legs.sect && legs.hem < yS + 1) ? null : (Q, C, rMin) => { const yr = Q[1] - up, w = smooth(legs.hem - 6, legs.hem - 1, yr); if (w <= 0) return Q;
          const c = legs.sect(Math.max(legs.hem, yr)), Cw = b.poseLeg(sgn, [sgn * c.cx, Math.max(legs.hem, yr), c.cz]), q = Math.hypot((Q[0] - Cw[0]) / Math.max(1, c.rx - 0.8), (Q[2] - Cw[2]) / Math.max(1, c.rz - 0.8)); if (q <= 1) return Q;
          const g = lerp(1, 1 / q, w), R = [Cw[0] + (Q[0] - Cw[0]) * g, Q[1], Cw[2] + (Q[2] - Cw[2]) * g], rx = R[0] - C[0], rz = R[2] - C[1], rl = Math.hypot(rx, rz) || 1; return rl >= rMin ? R : [C[0] + rx / rl * rMin, R[1], C[1] + rz / rl * rMin]; };
        const foldAt = !shoe.folds ? null : (t, v) => { const P = at0(t, v), B = bagAt(P), d = foldD(B.hh, B.ang); let Q = B.P;
          if (d) { const Tv = V3.sub(at0(t, Math.min(1, v + 0.004)), at0(t, Math.max(0, v - 0.004))), Tt = V3.sub(at0(wrapT(t + 0.003), v), at0(wrapT(t - 0.003), v)), Nn = V3.cross(Tv, Tt), nl = V3.len(Nn);
            if (nl > 1e-9) { const In = [P[0] - B.C[0], P[1] - Math.min(P[1], K[1] - 3 * k), P[2] - B.C[1]], sg = (V3.dot(Nn, In) < 0 ? -1 : 1) * d / nl; Q = [Q[0] + Nn[0] * sg, Q[1] + Nn[1] * sg, Q[2] + Nn[2] * sg]; } }
          return hemIn ? hemIn(Q, B.C, B.dl - 0.6) : Q; };
        const at = foldAt || (!shoe.wrinkle ? at0 : (t, v) => { const P = at0(t, v), dx = P[0] - K[0], dz = P[2] - S.cz, dl = Math.hypot(dx, dz) || 1, hh = P[1] - K[1], ang = Math.atan2(dx * l[0] + dz * l[2], dx * f[0] + dz * f[2]);
          const w = smooth(-2.5 * k, 0.5 * k, hh) * (1 - smooth(5 * k, 9 * k, hh)) * (0.25 + 0.75 * smooth(-0.3, 0.6, Math.cos(ang))), ph = TAU * (hh / (1.7 * k) + 0.22 * Math.sin(2 * ang + 1) + 0.1 * Math.sin(5 * ang)), d = shoe.wrinkle * w * Math.pow(0.5 + 0.5 * Math.sin(ph), 2.5);
          return [P[0] + dx / dl * d, P[1], P[2] + dz / dl * d]; });
        const nt = ts.length - 1, rowV = !foldAt ? v => v : v => v < 0.46 ? v / 0.46 * vF : vF + Math.pow((v - 0.46) / 0.54, 1.25) * (1 - vF);   /* a folded boot: more of the rows on the shaft, and closest low on it, where the folds are */
        add(gridGeo(nt, foldAt ? 250 : shoe.wrinkle ? 150 : 60, (u, v) => at(ts[sgn > 0 ? Math.round(u * nt) : nt - Math.round(u * nt)], rowV(v)), true), shoe.upMat);
        add(gridGeo(nt, 6, (u, v) => { const t = ts[sgn > 0 ? Math.round(u * nt) : nt - Math.round(u * nt)], P = on(column(t).uu, lerp(yS, yS - 4, v), v < 0.01 ? 0 : -0.22); if (!foldAt) return P; const B = bagAt(P); return hemIn ? hemIn(B.P, B.C, B.dl - 0.6) : B.P; }, true), shoe.lining || 'tan');   /* lining: the inside of the shaft, seen over its top edge */
        // the sole: its edge, a little proud of the leather, and its underside, notched with the toe
        /* it stands out by the welt, if that is more: then it has a ledge round the front of the boot, closed on top from just inside the leather. The ledge runs out under the arch: round the heel the sole lies close under the leather, as a boot's does (a ledge there stood out behind the heel as a sharp shelf) */
        const qOf = t => sT * (1 - Math.cos(PI * (t < 0.5 ? 2 * t : 2 - 2 * t))) / 2, soleRoom = t => e + lerp(shoe.blockHeel ? 0.01 : 0.14, Math.max(0.14, shoe.welt), smooth(0.2, 0.42, qOf(t)));   /* with a block heel, the back of the boot runs straight down into the heel, with no step */
        /* On a raised heel the footbed slopes, so square to it the edge of the sole leans backwards on its way down, and stood out behind the leather as a
           sharp lip. With a block heel the edge goes straight down round the heel, and leans as before from the arch on. */
        const soleAt = (t, x, y, z) => { const B = place([x, y, z]), w = shoe.blockHeel ? 1 - smooth(0.2, 0.42, qOf(t)) : 0; if (w <= 0) return B; const T = place([x, 0.03, z]); return [lerp(B[0], T[0], w), B[1], lerp(B[2], T[2], w)]; };
        add(gridGeo(nt, 6, (u, v) => { const t = ts[sgn > 0 ? Math.round(u * nt) : nt - Math.round(u * nt)], j = Math.round(v * 6), [x, z] = flat(t, j === 0 ? e - 0.15 : soleRoom(t)), n = 1.05 * k * cleft(t), zm = mid(clamp(x / L, 0, 0.84)), q = [1, 1, 1, 1, 0.5, 0.15, 0][j]; return soleAt(t, x - n, j < 2 ? 0.03 : -th - P * smooth(xb - 0.3 * L, xb - 0.08 * L, x), j < 3 ? z : lerp(zm, z, q)); }, true), shoe.soleMat);
        // shoe.blockHeel: a block heel that is the sole's own outline carried down to the floor: round the back and along the sides it is flush
        // with the edge of the sole, and its front (the breast) runs straight across under the arch, at this share of the foot's length. It
        // narrows a little on its way down and its back leans a little forward. (The usual post stands under the heel bone, inside the
        // sole's outline, which left the sole standing out behind it and beside it.)
        if (shoe.blockHeel) { const tH = Math.acos(1 - 2 * shoe.blockHeel / sT) / TAU, N = 40, ring = [];
          for (let i = 0; i <= N; i++) { const t = wrapT(1 - tH + 2 * tH * i / N), [x, z] = flat(t, soleRoom(t)); ring.push(soleAt(t, x, -0.5 * th, z)); }
          const cols = [...ring, ring[N], ring[0]], nc = cols.length - 1, cx = ring.reduce((a, q) => a + q[0], 0) / ring.length, cz = ring.reduce((a, q) => a + q[2], 0) / ring.length;   /* the two corners of the breast twice over, so they stay sharp */
          add(gridGeo(nc, 3, (u, v) => { const T = cols[sgn > 0 ? Math.round(u * nc) : nc - Math.round(u * nc)], j = Math.round(v * 3); if (j === 0) return T;
            const g = j === 3 ? 0 : 0.95; return [cx + (T[0] - cx) * g + f[0] * 0.3 * k, G, cz + (T[2] - cz) * g + f[2] * 0.3 * k]; }), shoe.heelMat || shoe.soleMat); }
        // the seam up the front, and the edge of the opening at the back, on the inside
        const line = (pts, hw, dir, m) => add(gridGeo(2, pts.length - 1, (uu, t) => { const B2 = pts[Math.round(t * (pts.length - 1))], d = (uu - 0.5) * 2 * hw; return [B2[0] + dir[0] * d, B2[1], B2[2] + dir[2] * d]; }), m);
        if (!shoe.noCleft) { const pts = []; for (let i = 0; i <= 70; i++) { const v = lerp(0.3, 0.998, i / 70), P = at(tC, v), O = norm3(addv(f, mul(UP, v < vF ? 0.9 : 0))); pts.push(addv(P, mul(O, 0.07))); } line(pts, 0.05 * k, l, 'seamBone'); }   /* noCleft: a plain toe, with no cleft and no seam up the front */
        { const tb = 1 - 0.055, pts = []; for (let i = 0; i <= 60; i++) { const v = lerp(0.2, 0.998, i / 60), P = at(tb, v), C = on(0, yk, 0), O = norm3([P[0] - K[0], 0, P[2] - S.cz]); pts.push(addv(P, mul(O, 0.07))); } line(pts, 0.08 * k, f, 'seamDark'); }
        // a zip down the inside, from the top of the shaft to the arch: a dark tape and the metal teeth along its middle, and the pull at the top.
        // It runs down the column that rises from the sole's edge just ahead of the ankle bone on the inside, lying on the skin.
        if (shoe.zip) { let tz = 0.75; { let lo = 0.55, hi = 0.97; for (let n = 0; n < 40; n++) { const m = (lo + hi) / 2; if (flat(m, e)[0] > xa + 1.5 * k) lo = m; else hi = m; } tz = (lo + hi) / 2; }
          const pts = []; for (let i = 0; i <= 90; i++) { const v = lerp(0.24, 0.996, i / 90), P = at(tz, v), Q = at(tz, Math.min(1, v + 0.01)), R2 = at(tz + 0.01, v), N = norm3(V3.cross(V3.sub(Q, P), V3.sub(R2, P))), sd = (N[0] - (P[0] - K[0])) * 0 + ((P[0] - K[0]) * N[0] + (P[2] - S.cz) * N[2] < 0 ? -1 : 1); pts.push([P, mul(N, sd), norm3(V3.sub(R2, P))]); }
          const band = (hw, lift, m) => add(gridGeo(2, pts.length - 1, (uu, t) => { const [P, N, T] = pts[Math.round(t * (pts.length - 1))], d = (uu - 0.5) * 2 * hw; return [P[0] + N[0] * lift + T[0] * d, P[1] + N[1] * lift + T[1] * d, P[2] + N[2] * lift + T[2] * d]; }), m);
          band(0.26 * k, 0.05, shoe.zip); band(0.07 * k, 0.09, shoe.teeth || 'silver');   /* teeth: the zip's teeth in another metal */
          if (cover > yS + 1) { const [P, N, T] = pts[pts.length - 4]; add(gridGeo(6, 6, (uu, v) => { const w = 0.22 * k * (1 - 0.35 * v), y = -2.2 * k * v; return [P[0] + N[0] * (0.16 + 0.05 * Math.sin(PI * uu)) + T[0] * (uu - 0.5) * 2 * w, P[1] + y + N[1] * 0.16, P[2] + N[2] * (0.16 + 0.05 * Math.sin(PI * uu)) + T[2] * (uu - 0.5) * 2 * w]; }), 'pewter'); } }   /* the pull, but not under a trouser leg, through which it stood out */
        // What a soft knee boot has besides. shoe.band: a band of the leather round the top, this deep (cm), laid on the shaft, its lower edge
        // stitched down. shoe.backTab: a small tab across the back seam in the middle of the band, in this material, with a button at its outer end.
        // Neither is drawn under a trouser leg, which cuts the shaft short. shoe.sideSeam: the seam where the front of the foot is joined to
        // the rest, on each side: from the sole at the arch up into the folds at the ankle.
        if (shoe.band && cover > yS + 1) { const hB = shoe.band * k, ys2 = [hB, hB - 0.05, hB - 0.3, 0.3, 0, 0], ls = [0, 0.1, 0.12, 0.12, 0.1, -0.12];
          add(gridGeo(nt, 5, (u, v) => { const j = Math.round(v * 5); return on(column(ts[sgn > 0 ? Math.round(u * nt) : nt - Math.round(u * nt)]).uu, yS - ys2[j], ls[j]); }, true), shoe.upMat);
          if (shoe.backTab) { const uB = uOf(P => -((P[0] - K[0]) * f[0] + (P[2] - S.cz) * f[2])), yc = yS - 0.5 * hB, du = 3.6 * k / (TAU * V3.dist(on(uB, yc, 0), [...cen(yc + up - K[1])].flatMap((c, i) => i ? [c] : [c, yc + up]))), sd = V3.dot(V3.sub(on(uB + 0.01, yc, 0), on(uB, yc, 0)), l) > 0 ? 1 : -1;   /* the button towards the outside of the leg */
            add(gridGeo(16, 4, (uu, v) => on(uB + (uu - 0.5) * du, yc + (v - 0.5) * 1.5 * k * Math.pow(Math.max(0, 1 - Math.pow(2 * uu - 1, 6)), 0.5), 0.2 + 0.05 * Math.sin(PI * v))), shoe.backTab);
            const Pb = on(uB + 0.3 * du * sd, yc, 0.24), Nb = norm3(V3.sub(on(uB + 0.3 * du * sd, yc, 1.24), Pb)), Tb = norm3(V3.cross(UP, Nb)), Wb = V3.cross(Nb, Tb), rb = 0.42 * k;
            add(gridGeo(12, 5, (uu, v) => { const a = uu * TAU, rr = rb * Math.sin(v * PI / 2), hh = 0.45 * rb * Math.cos(v * PI / 2); return [0, 1, 2].map(i => Pb[i] + Tb[i] * rr * Math.cos(a) + Wb[i] * rr * Math.sin(a) + Nb[i] * hh); }, true), shoe.button || 'pewter'); } }
        if (shoe.sideSeam) for (const ta of [0.214, 1 - 0.214]) { const pts = []; for (let i = 0; i <= 70; i++) { const v = lerp(0.03, 0.56, i / 70), tt = ta + (ta < 0.5 ? -1 : 1) * 0.05 * Math.pow(i / 70, 1.6), Pq = at(tt, v), Q = at(tt, v + 0.01), R2 = at(wrapT(tt + 0.01), v), N = norm3(V3.cross(V3.sub(Q, Pq), V3.sub(R2, Pq))), sd = (Pq[0] - K[0]) * N[0] + (Pq[2] - S.cz) * N[2] < 0 ? -1 : 1; pts.push(addv(Pq, mul(N, sd * 0.06))); }
          line(pts, 0.06 * k, f, shoe.sideSeam); }
      }
      if (shoe.wedge) {
        // One skin from the floor to the knee: level slices, each a closed outline between a back line and a front line. Low down it is
        // the outline of the sole, higher up that of the straight shaft; in between the front line comes back over the toe and the
        // instep. So the leather goes on down past the foot to the floor, and the shoe stands on one closed wedge with no heel of its own.
        // Own axes: x forward from the ankle, y up from the floor, z to the outside. It is all worked out on the leg at rest; the foot
        // then stays flat under the ankle while the shaft swings out with the leg.
        const V3 = SF.vec, g0 = G - up, K0 = [sgn * S.cx, hA, S.cz], yK = hA - g0, yTop = yS - g0; let yCut = yTop, hemC = null;
        const W = (x, y, z) => { const P = [K0[0] + f[0] * x + l[0] * z, y + g0, K0[2] + f[2] * x + l[2] * z], w = smooth(-3, 5, y - yK), F2 = [P[0] + K[0] - K0[0], P[1] + up, P[2]]; return w > 0 ? V3.lerp3(F2, b.poseLeg(sgn, P), w) : F2; };
        // how far the bare leg reaches each way at a height, from its own middle, and where that middle is
        const bare = y => { const yy = y + g0, S2 = b.legSect(yy), cx = (sgn * S2.cx - K0[0]) * f[0] + (S2.cz - K0[2]) * f[2], cz = (sgn * S2.cx - K0[0]) * l[0] + (S2.cz - K0[2]) * l[2], a = [0, 0, 0, 0]; for (let i = 0; i < 72; i++) { const Q = b.lower(sgn, i / 72, yy), x = (Q[0] - K0[0]) * f[0] + (Q[2] - K0[2]) * f[2] - cx, z = (Q[0] - K0[0]) * l[0] + (Q[2] - K0[2]) * l[2] - cz; a[0] = Math.min(a[0], x); a[1] = Math.max(a[1], x); a[2] = Math.min(a[2], z); a[3] = Math.max(a[3], z); } return { cx, cz, a }; };
        const bareC = new Map(), bareAt = y => { const key = Math.round(y * 8); if (!bareC.has(key)) bareC.set(key, bare(key / 8)); return bareC.get(key); };
        const full = [0, 0, 0, 0]; for (let i = 0; i <= 24; i++) { const A = bareAt(lerp(yK + 6, yTop, i / 24)).a; for (let n = 0; n < 4; n++) full[n] = n % 2 ? Math.max(full[n], A[n]) : Math.min(full[n], A[n]); }   // a straight shaft: the width the leg has at its fullest, nearly all the way
        // Trousers: worn over the boot if the hem is wide enough to go round it, with the boot stopping inside the hem. Narrower ones are
        // tucked into it: `tuckLegs` draws a point of the cloth in to the leg inside the shaft, and above it lets it out again.
        if (legs && legs.sect && legs.hem < yS) { const c = legs.sect(legs.hem + 0.5), X = sgn * c.cx - K0[0], Z = c.cz - K0[2], x = X * f[0] + Z * f[2];
          if (x + c.rz > 7.0 * k && x - c.rz < -6.6 * k) { yCut = Math.min(yTop, Math.max(hA + 7, legs.hem + 0.6) - g0); hemC = y => { const c2 = legs.sect(Math.max(legs.hem, y + g0)), X2 = sgn * c2.cx - K0[0], Z2 = c2.cz - K0[2]; return [X2 * f[0] + Z2 * f[2], X2 * l[0] + Z2 * l[2], c2.rz - 1.1, c2.rx - 1.1]; }; }   // hemC: the boot's top is drawn in where the hem would be too small for it
          else {
            const axis = []; for (let y = Math.min(legs.hem, hA) - 3; y <= yS + 16; y += 0.5) { const S2 = b.legSect(y), C = b.poseLeg(sgn, [sgn * S2.cx, y, S2.cz]); axis.push({ y, C, rx: S2.rx, rz: S2.rz }); }
            let most = 0; for (let i = 0; i <= 10; i++) { const y = lerp(Math.max(legs.hem, hA + 4), yS, i / 10), c2 = legs.sect(y), S2 = b.legSect(y); most = Math.max(most, c2.rx - S2.rx, c2.rz - S2.rz); }
            const reach = clamp(3.2 * most, 5, 14);   // the fuller the cloth, the higher above the boot it begins to draw in
            tuckLegs = Q => { let n = 0, bd = 1e9; for (let i = 0; i < axis.length; i++) { const d = V3.dist(axis[i].C, Q); if (d < bd) { bd = d; n = i; } } if (n === axis.length - 1) return Q;
              const A = axis[n], T = V3.norm(V3.sub(axis[Math.min(axis.length - 1, n + 1)].C, axis[Math.max(0, n - 1)].C)), h = V3.dot(V3.sub(Q, A.C), T), yy = A.y + h, w = 1 - smooth(yS - 1.5, yS + reach, yy); if (w <= 0) return Q;
              const O = [0, 1, 2].map(i => A.C[i] + T[i] * h), dv = V3.sub(Q, O), r = V3.len(dv) || 1e-6, rho = 1 / Math.sqrt((dv[0] * dv[0] + dv[1] * dv[1]) / (r * r * A.rx * A.rx) + dv[2] * dv[2] / (r * r * A.rz * A.rz)) + lerp(-0.6, 0.55, smooth(yS - 14, yS - 3, yy)); if (r <= rho) return Q;
              return [0, 1, 2].map(i => O[i] + dv[i] / r * lerp(r, rho, w)); };
          } }
        const extAt = y => { const A = bareAt(y); return A.a.map((v, n) => (n < 2 ? A.cx : A.cz) + lerp(v, full[n], 0.88) + (n % 2 ? 1 : -1) * (e + 0.2)); };
        const yJ = Math.min(yK + 17 * k, yTop - 3), J = extAt(yJ), xh = -6.9 * k, xT = xh + 0.99 * L, hB = yK - 3.2 * k;   // yJ: from here up it is a plain shaft; xh: the back of the heel, xT: the tip of the toe
        const back = SF.pchip([0, 0.45 * hB, hB, yK + 3.2 * k, yJ], [xh + 1.1 * k, xh + 0.35 * k, xh, Math.max(xh + 1.1 * k, J[0] + 0.9 * k), J[0]]);
        const front = SF.pchip([0, 2.4 * k, 3.9 * k, 4.9 * k, 5.6 * k, 6.7 * k, 8.6 * k, 11.4 * k, 15 * k, 20 * k, yJ], [xT - 0.2 * k, xT, xT - 0.55 * k, xT - 1.75 * k, xT - 3.6 * k, xT - 6.2 * k, xT - 8.3 * k, xT - 9.9 * k, Math.max(J[1], xT - 11.3 * k) + 0.4 * k, J[1] + 0.2 * k, J[1]]);
        const base = SF.pchip([0, 0.14, 0.35, 0.5, 0.68, 0.84, 1], [3.5, 3.75, 3.85, 4.15, 4.75, 4.75, 4.4].map(v => v * k)), cen = SF.pchip([0, 0.4, 1], [0, 0.25 * k, 0.45 * k]);
        const sec = y => { if (y >= yJ) { const A = extAt(y); return { a: A[0], c: A[1], w: (A[3] - A[2]) / 2, m: (A[2] + A[3]) / 2, t: 1 }; } const B = y > yK ? bareAt(y) : null, q = B ? 0.55 * smooth(yK, yK + 2, y) : 0, over = B ? { x: B.cx + (B.a[0] + B.a[1]) / 2, hx: (B.a[1] - B.a[0]) / 2 + q, z0: B.cz + B.a[2] - q, z1: B.cz + B.a[3] + q } : null, t = smooth(yK - 6 * k, yJ + 1, y); return { a: B ? Math.min(back(y), over.x - over.hx - 0.1) : back(y), c: B ? Math.max(front(y), over.x + over.hx + 0.1) : front(y), w: (J[3] - J[2]) / 2, m: (J[2] + J[3]) / 2, t, r: lerp(5.6, 8.5, smooth(4 * k, 9 * k, y)) * k, over }; };   // over: the leg itself, which the boot must clear where it narrows at the ankle
        // half the width and the middle of slice s at x
        const wide = (s, x) => { const X = clamp((x - s.a) / (s.c - s.a), 0, 1), we = s.w * Math.sqrt(Math.max(0, 1 - Math.pow(2 * X - 1, 2))); if (s.t >= 1) return we; const F = clamp((x - s.a) / (xT - s.a), 0, 1), h = clamp(F / 0.15, 0, 1), u = clamp((s.c - x) / s.r, 0, 1); return lerp(base(F) * Math.sqrt(1 - (1 - h) * (1 - h)) * Math.pow(Math.max(0, 1 - Math.pow(1 - u, 2.3)), 1 / 2.3), we, s.t); };
        const pt = (s, y, x, sd, out = 0) => { const F = clamp((x - s.a) / (xT - s.a), 0, 1), zL = s.over && Math.abs(x - s.over.x) < s.over.hx ? Math.sqrt(1 - Math.pow((x - s.over.x) / s.over.hx, 2)) : 0, mz = lerp(cen(F), s.m, s.t), z0 = mz + sd * wide(s, x), zo = zL ? lerp(mz, sd > 0 ? s.over.z1 : s.over.z0, zL) : z0, z = (sd > 0 ? Math.max(z0, zo) : Math.min(z0, zo)) + sd * out, toe = smooth(0.62, 1, F) * (1 - s.t);
          const fold = shoe.slouch * 0.16 * Math.exp(-Math.pow((y - yK - 3.0 * k) / (5.5 * k), 2)) * Math.sin(1.2 * y / k + 1.7 * Math.sin(0.35 * x / k + 0.2 * z / k) + 0.16 * z / k) * (0.6 + 0.4 * Math.cos(0.5 * x / k - 0.25 * z / k)), xm = (s.a + s.c) / 2, g = 1 + fold;   // soft folds round the ankle
          let px = xm + (x - xm) * g - 0.16 * (z + 2.5 * k) * toe, pz = s.m * s.t + (z - s.m * s.t) * g;
          if (hemC && y > legs.hem - g0 - 5) { const H = hemC(y), q = Math.hypot((px - H[0]) / H[2], (pz - H[1]) / H[3]); if (q > 1) { const w = lerp(1, 1 / q, smooth(legs.hem - g0 - 5, legs.hem - g0 - 0.6, y)); px = H[0] + (px - H[0]) * w; pz = H[1] + (pz - H[1]) * w; } }
          return W(px, y, pz); };
        const side = (sd, x, y, out = 0) => pt(sec(y), y, x, sd, out);
        // rows evenly along the front line, then up the shaft
        const ys = [0]; { const N = 600, q = [[0, front(0)]], cum = [0]; for (let i = 1; i <= N; i++) { const y = yJ * i / N; q.push([y, front(y)]); cum.push(cum[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); } for (let n = 1, j = 0; n <= 90; n++) { const c = cum[N] * n / 90; while (j < N - 1 && cum[j + 1] < c) j++; ys.push(q[j + 1][0]); } for (let n = 1; n <= 26; n++) ys.push(lerp(yJ, yTop, n / 26)); if (yCut < yTop) { while (ys.length > 2 && ys[ys.length - 1] >= yCut) ys.pop(); ys.push(yCut); } }
        const secs = ys.map(sec);
        add(gridGeo(80, ys.length - 1, (u, v) => { const n = Math.round(v * (ys.length - 1)), s = secs[n], th = u * TAU; return pt(s, ys[n], lerp(s.a, s.c, (1 + Math.cos(th)) / 2), Math.sin(th) >= 0 ? 1 : -1); }, true), shoe.upMat);
        // the turned-in edge at the top, so the shaft has a thickness and a dark inside
        if (yCut >= yTop) add(gridGeo(80, 3, (u, v) => { const th = u * TAU, c = Math.cos(th), sd = Math.sin(th) >= 0 ? 1 : -1, n = Math.round(v * 3), y = yTop - [0, 0, 1.2, 2.6][n], s = sec(y), X = 1 - [0, 0.035, 0.045, 0.05][n], x = (s.a + s.c) / 2 + (s.c - s.a) / 2 * c, P = pt(s, y, x, sd), C = W((s.a + s.c) / 2, y, s.m); return V3.lerp3(C, P, X); }, true), 'seamBrown');
        // the sole: a thin dark edge on the floor, and the tread
        add(gridGeo(80, 4, (u, v) => { const s = secs[0], th = u * TAU, x = lerp(s.a, s.c, (1 + Math.cos(th)) / 2), sd = Math.sin(th) >= 0 ? 1 : -1, Q = pt(s, 0, x, sd, 0.05), C = W(lerp(s.a, s.c, 0.5), 0, 0); return v < 0.5 ? [Q[0], Q[1] + 0.32 * (1 - 2 * v), Q[2]] : V3.lerp3(Q, C, 2 * v - 1); }, true), 'seamDark');
        // the windows: on each side, under the arch, a piece of wood shows, its back edge upright and its front edge curving down to the floor
        const D = xT - xh, dB = xh + 0.16 * D, dF = xh + 0.46 * D, hT = 0.27 * D, x0 = 0.12, hc = d => { const x = clamp((d - dB) / (dF - dB), 0, 1); return hT * (1 - Math.pow(clamp((x - x0) / (1 - x0), 0, 1), 1.7)); };
        const studs = [], lip = [], stud = (sd, d, h) => studs.push([side(sd, d, h), V3.norm(V3.cross(V3.sub(side(sd, d + 0.2, h), side(sd, d - 0.2, h)), V3.sub(side(sd, d, h + 0.2), side(sd, d, h - 0.2)))), sd]);
        for (const sd of [1, -1]) {
          add(gridGeo(40, 18, (u, t) => { const d = lerp(dB, dF, u); return side(sd, d, t * hc(d), 0.03); }), 'wood');
          const rim = [...Array(19)].map((_, i) => [dB, hT * i / 18]).concat([...Array(60)].map((_, i) => { const d = lerp(dB, dF, (i + 1) / 60); return [d, hc(d)]; }));   // the cut edge of the leather round the wood
          lip.push(gridGeo(rim.length - 1, 6, (u, t) => { const i = Math.round(u * (rim.length - 1)), a = rim[Math.max(0, i - 1)], z = rim[Math.min(rim.length - 1, i + 1)], ln = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, q = (t - 0.5) * 2; return side(sd, rim[i][0] - (z[1] - a[1]) / ln * 0.13 * q, Math.max(0, rim[i][1] + (z[0] - a[0]) / ln * 0.13 * q), 0.02 + 0.07 * (1 - q * q)); }));
          // nails round the window, a little way into the leather
          const off = 0.6 * k, path = [...Array(30)].map((_, i) => [dB - off, lerp(0.6 * k, hT, i / 29)]); for (let i = 0; i <= 12; i++) { const a = PI - (PI / 2) * i / 12; path.push([dB + off * Math.cos(a), hT + off * Math.sin(a)]); }
          for (let i = 0; i <= 80; i++) { const d = lerp(dB, dF, i / 80), g = Math.atan2(hc(d + 0.03) - hc(d - 0.03), 0.06) * smooth(0, 4, i); path.push([d - off * Math.sin(g), hc(d) + off * Math.cos(g)]); }
          const P2 = path.filter(q => q[1] >= 0.58 * k), cum = [0]; for (let i = 1; i < P2.length; i++) cum.push(cum[i - 1] + Math.hypot(P2[i][0] - P2[i - 1][0], P2[i][1] - P2[i - 1][1])); const tot = cum[cum.length - 1], N = Math.round(tot / (1.25 * k));
          for (let n = 0; n <= N; n++) { const c = tot * n / N; let j = 0; while (j < cum.length - 2 && cum[j + 1] < c) j++; const w = (c - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]); stud(sd, lerp(P2[j][0], P2[j + 1][0], w), lerp(P2[j][1], P2[j + 1][1], w)); }
          stud(sd, xh + 2.0 * k, 0.6 * k);   // and one at the back corner
        }
        add(mergeGrid(lip), shoe.upMat);
        // nails along the bottom edge, from one window round the toe to the other
        { const h = 0.6 * k, s = sec(h), xs = dF + 1.9 * k, ring = []; for (let i = -150; i <= 150; i++) { const q = i / 150; ring.push([s.c - (s.c - xs) * q * q, q < 0 ? 1 : -1]); }
          const R = ring.map(([x, sd]) => pt(s, h, Math.min(x, s.c - 0.002), sd)), cum = [0]; for (let i = 1; i < R.length; i++) cum.push(cum[i - 1] + V3.dist(R[i], R[i - 1])); const tot = cum[R.length - 1], N = Math.round(tot / (1.25 * k));
          for (let n = 0; n <= N; n++) { const c = tot * n / N; let j = 0; while (j < R.length - 2 && cum[j + 1] < c) j++; const n0 = V3.norm(V3.cross(V3.sub(R[Math.min(R.length - 1, j + 3)], R[Math.max(0, j - 3)]), [0, 1, 0])); studs.push([V3.lerp3(R[j], R[j + 1], (c - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j])), n0, 0]); } }
        { const c = W(2 * k, 0, 0), r = 0.19 * k; add(mergeGrid(studs.map(([Q, n0]) => { const ss = (Q[0] - c[0]) * n0[0] + (Q[2] - c[2]) * n0[2] < 0 ? -1 : 1, n = n0.map(x => x * ss), t = V3.norm(V3.cross([0, 1, 0], n)), w = V3.cross(n, t); return gridGeo(8, 4, (u, v) => { const a = u * TAU, rr = r * Math.sin(v * PI / 2), hh = 0.6 * r * Math.cos(v * PI / 2) + 0.03; return [0, 1, 2].map(i => Q[i] + t[i] * rr * Math.cos(a) + w[i] * rr * Math.sin(a) + n[i] * hh); }, true); })), 'silver'); }
        // seams: one down each side from the top of the shaft to the window, and a narrow strip down the back to the floor, caught at the top by a white stitch
        { const xs = y => { const s = sec(Math.max(y, yJ)); return lerp(dB + 0.22 * (dF - dB), (s.a + s.c) / 2 + 0.2 * k, smooth(hT, yJ + 2, y)); }, y0 = hc(xs(hT));
          for (const sd of [1, -1]) add(gridGeo(2, 110, (u, v) => { const y = lerp(y0, yCut - 0.05, v); return side(sd, xs(y) + (u - 0.5) * 0.15 * k, y, 0.05); }), 'seamBrown');
          const bk = (y, z, out) => { const s = sec(y), hw = 0.42 * k; let x = s.a; for (let n = 0, lo = s.a, hi = (s.a + s.c) / 2; n < 20; n++) { x = (lo + hi) / 2; if (wide(s, x) < Math.abs(z)) lo = x; else hi = x; } const Q = pt(s, y, x, z < 0 ? -1 : 1); return [Q[0] - f[0] * out, Q[1], Q[2] - f[2] * out]; };
          add(gridGeo(8, 110, (u, v) => bk(lerp(0.3, yCut - 0.05, v), (u - 0.5) * 0.9 * k, 0.05 + 0.06 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 4))))), shoe.upMat);
          for (const q of [-1, 1]) add(gridGeo(2, 110, (u, v) => bk(lerp(0.3, yCut - 0.05, v), q * 0.47 * k + (u - 0.5) * 0.1 * k, 0.07)), 'seamBrown');
          if (yCut >= yTop) add(gridGeo(6, 2, (u, v) => bk(yTop - 0.9 + (v - 0.5) * 0.22, (u - 0.5) * 1.15 * k, 0.15)), 'white'); }
      }
      if (shoe.engineer) {
        const V3 = SF.vec, kk = clamp(k, 0.85, 1.35), mixU = (a, c, t) => { const d = ((c - a + 1.5) % 1) - 0.5; return (((a + d * t) % 1) + 1) % 1; };
        // a tube along a path given in the figure's own space; nrm keeps its section from twisting where the path turns upright
        const tubeW = (pt, r, m, n = 18, closed = false, nrm = [0, 1, 0]) => add(gridGeo(8, n, (u, v) => {
          const C = pt(v), D = pt(closed ? (v + 0.01) % 1 : Math.min(1, v + 0.01)), E = pt(closed ? (v + 0.99) % 1 : Math.max(0, v - 0.01)), T = V3.norm(V3.sub(D, E));
          let n1 = V3.cross(nrm, T); if (V3.len(n1) < 1e-5) n1 = [1, 0, 0]; n1 = V3.norm(n1); const n2 = V3.cross(T, n1), a = u * TAU;
          return [0, 1, 2].map(i => C[i] + r * (Math.cos(a) * n1[i] + Math.sin(a) * n2[i]));
        }, true), m);
        // the welt: a row of pale stitching on the ledge of the sole, round the forefoot and back along both sides
        { const wo = 0.62 * shoe.welt, sA = 0.14;
          tube(t => { if (t < 0.36) { const q = lerp(sA, 0.8, t / 0.36), z = mid(Math.min(q, 0.84)) - (Wd(q) + wo); return [sl(q, z), 0.03, z]; }
            if (t > 0.64) { const q = lerp(0.8, sA, (t - 0.64) / 0.36), z = mid(Math.min(q, 0.84)) + (Wd(q) + wo); return [sl(q, z), 0.03, z]; }
            const a = lerp(-PI / 2, PI / 2, (t - 0.36) / 0.28), q = 0.8 + (sT - 0.8) * Math.pow(Math.cos(a), 2 / tn) * (1 + wo / (L * (sT - 0.8)) * 0.6), z = mid(0.84) + (half(0.8) + wo) * sq(Math.sin(a), 2 / tn); return [sl(Math.min(q, sT + 0.03), z), 0.03, z]; }, 0.075, 'weltTan', 90); }
        if (yS > hA + 6) {
          const uIn = uOf(P => -sgn * P[0]), uOut = uOf(P => sgn * P[0]), uBack = uOf(P => -P[2]), uFront = uOf(P => P[2]);
          // a frame on the shaft at a point: P, the way out of the leg, along the strap, and up
          const frame = (uu, yy, lift) => { const P = on(uu, yy, lift), n = V3.norm(V3.sub(on(uu, yy, lift + 1), P)), t = V3.norm(V3.cross([0, 1, 0], n)); return { P, n, t, up: V3.cross(n, t) }; };
          const at = (F, a, c, d) => [0, 1, 2].map(i => F.P[i] + F.t[i] * a + F.up[i] * c + F.n[i] * d);
          // the instep strap: round the ankle, a little higher over the instep than at the back
          const sw = 2.4 * kk, ycs = uu => hA + 3.0 + 1.0 * Math.cos(TAU * (uu - uFront));
          add(gridGeo(72, 3, (uu, v) => on(uu, ycs(uu) + (v - 0.5) * sw, 0.14 + 0.05 * Math.sin(PI * v)), true), 'strapL');
          // its buckle on the outside of the foot, towards the front: a heavy rounded frame, with its prong
          { const uB = mixU(uOut, uFront, 0.22), F = frame(uB, ycs(uB), 0.2), ha = 2.3 * kk, hb = 2.0 * kk;
            tubeW(t => at(F, ha * sq(Math.cos(TAU * t), 0.55), hb * sq(Math.sin(TAU * t), 0.55), 0.14), 0.31 * kk, 'pewter', 40, true, F.n);
            tubeW(t => at(F, lerp(-0.3 * ha, ha, t), 0, 0.3), 0.1 * kk, 'silver', 4, false, F.n);
            // the keeper, a metal band round the strap behind the buckle, and the strap's metal tip beyond it
            const uK = mixU(uOut, uBack, 0.12), K2 = frame(uK, ycs(uK), 0.22); tubeW(t => at(K2, 0.42 * kk * sq(Math.cos(TAU * t), 0.5), (sw / 2 + 0.12) * sq(Math.sin(TAU * t), 0.5), 0), 0.13 * kk, 'pewter', 24, true, K2.n);
            const uT = mixU(uOut, uBack, 0.3), T2 = frame(uT, ycs(uT), 0.24); add(gridGeo(10, 6, (uu, v) => at(T2, lerp(-1.5, 1.5, v) * kk, (uu - 0.5) * sw * 0.86 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, 2 * v - 1), 2.4))), 0.1 * Math.sin(PI * uu))), 'pewter'); }
          // a round concho on the strap at each side of the heel, and the curb chain hung between them round the back of the heel
          const uC = [mixU(uOut, uBack, 0.36), mixU(uIn, uBack, 0.36)], cP = [];
          for (const uc of uC) { const F = frame(uc, ycs(uc), 0.2), R = 1.0 * kk; cP.push(at(F, 0, -0.7 * kk, 0.2));
            add(gridGeo(20, 5, (uu, v) => { const r = R * Math.min(1, v / 0.8), h = v < 0.8 ? 0.1 + 0.09 * (1 - Math.pow(v / 0.8, 2)) : 0.1 * (1 - (v - 0.8) / 0.2); return at(F, r * Math.cos(TAU * uu), r * Math.sin(TAU * uu), h); }, true), 'silver'); }
          { const low = (q, yk, sd) => { const z = mid(q) + sd * ((half(q) + e) * 0.94 * Math.min(1, Math.sqrt(q / 0.05)) + 0.2); return place([q * L - (q < 0.03 ? 0.2 : 0), yk * k, z]); };
            const side = sd => [low(0.17, 6.4, sd), low(0.1, 3.8, sd), low(0.045, 2.6, sd), low(0.012, 2.2, sd)];
            const pts = [cP[0], ...side(1), place([-0.22, 2.15 * k, mid(0)]), ...side(-1).reverse(), cP[1]];
            const cr = t => { const n = pts.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
              return [0, 1, 2].map(c => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * f + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f * f + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * f * f * f)); };
            const SM = 160, smp = [cr(0)], cum = [0]; for (let i = 1; i <= SM; i++) { smp.push(cr(i / SM)); cum.push(cum[i - 1] + V3.dist(smp[i - 1], smp[i])); }
            const total = cum[SM], atLen = d => { d = clamp(d, 0, total); let j = 0; while (j < SM - 1 && cum[j + 1] < d) j++; return V3.lerp3(smp[j], smp[j + 1], (d - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j])); };
            // each link is a flattened ring, every other one tilted the other way: a curb chain lies as a flat, twisted band
            const ha = 0.82 * kk, hb = 0.5 * kk, wr = 0.17 * kk, N = Math.max(4, Math.round(total / (1.06 * kk))), links = [];
            for (let i = 0; i < N; i++) { const d = (i + 0.5) / N * total, C = atLen(d), T = V3.norm(V3.sub(atLen(d + 0.3), atLen(d - 0.3)));
              let n1 = V3.cross(T, [0, 1, 0]); if (V3.len(n1) < 1e-5) n1 = [1, 0, 0]; n1 = V3.norm(n1); const n2 = V3.cross(T, n1), al = 0.9 + (i % 2 ? 0.55 : -0.55), B = [0, 1, 2].map(c => n1[c] * Math.cos(al) + n2[c] * Math.sin(al)), W = V3.cross(T, B);
              links.push(gridGeo(6, 12, (u, v) => { const cx = Math.cos(TAU * v), sx = Math.sin(TAU * v), rl = Math.hypot(cx * hb, sx * ha) || 1, ox = cx * hb / rl, ob = sx * ha / rl, cs = Math.cos(TAU * u), ss = Math.sin(TAU * u);
                return [0, 1, 2].map(c => C[c] + T[c] * (ha * cx + wr * cs * ox) + B[c] * (hb * sx + wr * cs * ob) + W[c] * wr * ss); }, true)); }
            add(mergeGrid(links), 'pewter'); }
          // the back stay, a strip up the back seam
          add(gridGeo(4, 26, (uu, v) => on(uBack + (uu - 0.5) * 0.07, lerp(hA + 4.2, yS - 0.2, v), 0.07 + 0.05 * Math.sin(PI * uu))), 'strapL');
          if (yS >= hA + shoe.ankle - 0.01 && yS > hA + 14) {
            // the top of the shaft has a rolled edge, and a small strap and buckle at the outside to draw it in
            tubeW(t => on(t, yS, 0), 0.17, shoe.upMat, 56, true);
            const yT = yS - 2.5, du = 0.26; add(gridGeo(14, 2, (uu, v) => on(uOut + (uu - 0.5) * du, yT + (v - 0.5) * 1.5 * kk, 0.12 + 0.04 * Math.sin(PI * v))), 'strapL');
            const F = frame(mixU(uOut, uBack, 0.2), yT, 0.16); tubeW(t => at(F, 0.7 * kk * sq(Math.cos(TAU * t), 0.5), 0.98 * kk * sq(Math.sin(TAU * t), 0.5), 0.08), 0.1 * kk, 'silver', 28, true, F.n);
            tubeW(t => at(F, lerp(-0.6, 0.7, t) * kk, 0, 0.16), 0.06 * kk, 'silver', 3, false, F.n);
          }
        }
      }
    }
  }
  const extra = shoe && shoe.kind ? shoe.sole + shoe.platform : 0;
  return { parts, nails, nailMat: toeMat, worn, tuck: tuckLegs, lift: lift - up + extra, footX: Math.abs(K[0]), balls: [], at: (d, w, h) => place([xa + d, h, w]) };   // at: a point in the posed foot, from the ankle along the foot, sideways and up from the sole (for the bones)
}

// A boot under a skirt. A tight skirt or dress that ends below the top of a tall boot goes over the boot, and the boot's shaft
// is drawn in under it, wherever the cloth would be too close round the leg for it, so that it does not show through. Looked at
// from the middle of the leg, each way round and at each height, the boot stays a little inside the first cloth it meets, and
// from just below the hem it narrows into that. Trouser legs are left out (the boot is told about those as `legs`), and so is
// whatever hangs free of the body (cords, ties). Only how the boot is worn changes.
function bootUnderSkirt(b, sgn, worn, g) {
  if (!g || !worn.length) return;
  let top = -1e9; for (const w of worn) { const a = w.geo.attributes.position.array; for (let k = 1; k < a.length; k += 3) top = Math.max(top, a[k]); }
  const own = g.pieces.filter(p => { const sp = p.spec; return !sp.weld && !sp.ribbon && !(sp.chart && (sp.chart.f0 || sp.chart.flipY)); });
  let low = 1e9; for (const p of own) for (let k = 1; k < p.pos.length; k += 3) low = Math.min(low, p.pos[k]); if (low > top - 0.2) return;
  const DY = 0.5, NA = 120, gap = 0.3, y0 = Math.max(0, Math.floor(low / DY) * DY), NS = Math.ceil((top - y0) / DY) + 4;
  // the middle of the leg at each height, as it stands
  const axis = []; for (let y = 0; y <= b.y.crotch + 2; y += 1) { const S2 = b.legSect(y), C = b.poseLeg(sgn, [sgn * S2.cx, y, S2.cz]); axis.push(C); }
  const mid = Y => { let n = 0; while (n < axis.length - 2 && axis[n + 1][1] < Y) n++; const A = axis[n], B = axis[n + 1], t = clamp((Y - A[1]) / ((B[1] - A[1]) || 1), 0, 1); return [lerp(A[0], B[0], t), lerp(A[2], B[2], t)]; };
  // the cloth cut at each height: a list of short lines seen from above
  const cut = Array.from({ length: NS }, () => []);
  const tri = (P, Q, R) => { const lo = Math.min(P[1], Q[1], R[1]), hi = Math.max(P[1], Q[1], R[1]); if (hi < y0 || lo > top + DY) return;
    for (let s = Math.max(0, Math.ceil((lo - y0) / DY)); s < NS && y0 + s * DY <= hi; s++) { const Y = y0 + s * DY, X = []; for (const [U, V] of [[P, Q], [Q, R], [R, P]]) { if ((U[1] - Y) * (V[1] - Y) > 0 || U[1] === V[1]) continue; const t = (Y - U[1]) / (V[1] - U[1]); X.push([lerp(U[0], V[0], t), lerp(U[2], V[2], t)]); } if (X.length >= 2) cut[s].push(X[0][0], X[0][1], X[1][0], X[1][1]); } };
  for (const p of own) { const W = p.nu + 1, P = p.pos, at = n => [P[3 * n], P[3 * n + 1], P[3 * n + 2]];
    for (let j = 0; j < p.nv; j++) for (let i = 0; i < p.nu; i++) { const a = at(j * W + i), c = at(j * W + i + 1), d = at((j + 1) * W + i), e = at((j + 1) * W + i + 1); tri(a, c, e); tri(a, e, d); } }
  // how far out from the middle of the leg the first cloth is, each way round, at each height (Infinity: none)
  const R = cut.map((L, s) => { const out = new Float32Array(NA).fill(Infinity); if (!L.length) return out; const [ox, oz] = mid(y0 + s * DY);
    for (let n = 0; n < NA; n++) { const th = n / NA * TAU, dx = Math.sin(th), dz = Math.cos(th);
      for (let i = 0; i < L.length; i += 4) { const ax = L[i] - ox, az = L[i + 1] - oz, ex = L[i + 2] - L[i], ez = L[i + 3] - L[i + 1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
        const t = (ax * ez - az * ex) / den, u = (ax * dz - az * dx) / den; if (t > 0 && u >= 0 && u <= 1 && t < out[n]) out[n] = t; } }
    return out; });
  const room = (s, th) => { if (s < 0 || s >= NS) return Infinity; const f = (th / TAU % 1 + 1) % 1 * NA, n = Math.floor(f) % NA, w = f - Math.floor(f), A = R[s][n], B = R[s][(n + 1) % NA]; return A === Infinity || B === Infinity ? Math.min(A, B) : lerp(A, B, w); };
  // How far out the boot itself reaches, each way round and at each height (its leather, not its lining or its zip, which lie
  // inside it or just on it). Every point there is moved in by the same amount, so the lining and the zip keep their places
  // on the leather: pressed each to the same line, they showed through it in dark specks.
  const NB = 60, out = Array.from({ length: NS }, () => new Float32Array(NB).fill(-1)), polar = (P, k) => { const [ox, oz] = mid(P[k + 1]), dx = P[k] - ox, dz = P[k + 2] - oz; return [ox, oz, dx, dz, Math.hypot(dx, dz), Math.atan2(dx, dz)]; };
  const bin = th => (th / TAU % 1 + 1) % 1 * NB;
  for (const w of worn) { const a = w.geo.attributes.position.array; for (let k = 0; k < a.length; k += 3) { if (a[k + 1] < low - 8) continue; const [, , , , r, th] = polar(a, k), s = Math.round((a[k + 1] - y0) / DY), n = Math.floor(bin(th)) % NB; if (s >= 0 && s < NS) out[s][n] = Math.max(out[s][n], r); } }
  for (let pass = 0; pass < 3; pass++) for (let s = 0; s < NS; s++) for (let n = 0; n < NB; n++) if (out[s][n] < 0) { let m = -1; for (const [ds, dn] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const t = s + ds; if (t >= 0 && t < NS) m = Math.max(m, out[t][(n + dn + NB) % NB]); } if (m >= 0) out[s][n] = m - 1e-4; }
  const outAt = (Y, th) => { const fs = clamp((Y - y0) / DY, 0, NS - 1), s = Math.floor(fs), t = fs - s, fn = bin(th) - 0.5, n = Math.floor(fn), u = fn - n, g = (s2, n2) => out[Math.min(NS - 1, s2)][(n2 % NB + NB) % NB];
    return lerp(lerp(g(s, n), g(s, n + 1), u), lerp(g(s + 1, n), g(s + 1, n + 1), u), t); };
  for (const w of worn) { const pa = w.geo.attributes.position, a = pa.array; let moved = false;
    for (let k = 0; k < a.length; k += 3) { const Y = a[k + 1]; if (Y < low - 8) continue; const [ox, oz, dx, dz, r, th] = polar(a, k); if (r < 1e-6) continue;
      const s0 = Math.round((Y - y0) / DY); let lim = Infinity;
      for (let d = 0; d <= 12; d++) lim = Math.min(lim, room(s0 + d, th) - gap + 0.25 * Math.max(0, y0 + (s0 + d) * DY - Y));   // below the hem it narrows gently into it, over a few centimetres, or the step showed from below
      const by = Math.max(0, outAt(Y, th) - lim); if (by > 0 && lim > 0) { const r2 = Math.max(0.2, r - by); a[k] = ox + dx / r * r2; a[k + 2] = oz + dz / r * r2; moved = true; } }
    if (moved) { pa.needsUpdate = true; w.geo.computeBoundingSphere(); } }
}
