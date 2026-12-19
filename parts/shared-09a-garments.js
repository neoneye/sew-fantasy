  // -------- garment catalogue
  const KNIT_RIB = { cloth: 'ribknit', print: 'melange', colour: '#9c8577' };   // the taupe rib of the knitted shorts
  SF.GARMENTS = {
    hazmat: { name: 'Hazmat suit', cloth: 'coated', print: 'solid', colour: '#f0c31c', thread: '#d4aa12', stretch: [1, 1], usual: ['coated'],
      fit: [{ key: 'ease', label: 'Ease', min: 3, max: 9, def: 5.5, step: 0.1, unit: 'cm' }, { key: 'hem', label: 'Leg opening', min: 36, max: 70, def: 50, step: 1, unit: 'cm' }],
      build: hazmat },
    straightlegjeans: { name: 'Mid-blue straight-leg jeans', cloth: 'denim', print: 'solid', colour: '#3a5378', thread: '#c98a2b', stretch: [1, 1], usual: ['denim', 'stretchdenim', 'chino'],
      fit: [{ key: 'length', label: 'Leg length', min: 60, max: 100, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 26, max: 62, def: 40, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 4, def: 1.4, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { denim: true, long: true }) },
    // Acid-wash denim of the 1980s: jeans cut high on the waist, roomy over the hip and tapering to a narrow ankle, and a trucker jacket.
    acidwashjeans: { name: 'Acid-wash high-waisted tapered jeans', cloth: 'denim', print: 'acidwash', colour: '#3b5a8c', thread: '#c98a2b', stretch: [1, 1], usual: ['denim', 'stretchdenim', 'chino'],
      fit: [{ key: 'length', label: 'Leg length', min: 60, max: 100, def: 97, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 24, max: 50, def: 31, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 4, def: 2, step: 0.1, unit: 'cm' }],
      build: (b, f) => { const g = trousers(b, f, { denim: true, long: true, high: true }); g.ops.push({ name: 'Wash with bleached stones', machine: null, seam: 'edge', note: 'The finished jeans are tumbled dry with pumice stones that were soaked in bleach. Where the stones strike, the indigo is taken off; in the creases it stays, which leaves the marbled look. No two pairs come out alike, and the pattern runs over the seams, since it is made after sewing.' }); return g; } },
    acidwashjacket: { name: 'Acid-wash denim trucker jacket', cloth: 'denim', print: 'acidwash', colour: '#3b5a8c', thread: '#c98a2b', stretch: [1, 1], usual: ['denim', 'stretchdenim', 'canvas', 'corduroy'],
      fit: [{ key: 'length', label: 'Length below the crotch line', min: -24, max: -4, def: -15, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 2, max: 7, def: 3.6, step: 0.1, unit: 'cm' }],
      build: trucker },
    chinoshorts: { name: 'Khaki chino shorts', cloth: 'chino', print: 'solid', colour: '#b9a276', thread: '#a08c60', stretch: [1, 1], usual: ['chino', 'denim', 'linen', 'poplin'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 5, max: 32, def: 16, step: 1, unit: 'cm' }, { key: 'flare', label: 'Leg flare', min: 0, max: 100, def: 30, step: 1, unit: '%' }, { key: 'ease', label: 'Ease', min: 1, max: 5, def: 1.8, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f) },
    // Four women's shorts, after the owner's reference photos. All sit on the natural waist and are cut close.
    cuffeddenimshorts: { name: 'Light-wash denim shorts with turn-ups', cloth: 'stretchdenim', print: 'solid', colour: '#a9c3de', thread: '#e8eef5', stretch: [1, 1], usual: ['stretchdenim', 'denim', 'chino'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 2, max: 14, def: 4, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 0, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.5, max: 3, def: 0.8, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { denim: true, high: true, close: true, cuff: true }) },
    jerseyhotshorts: { name: 'Pale blue jersey hot shorts', cloth: 'jersey', print: 'solid', colour: '#b9cde8', thread: '#b9cde8', stretch: [0.9, 0.95], usual: ['jersey', 'tricot'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 2, max: 14, def: 4, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 1.5, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 0, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.45, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true }) },
    silverfoilshorts: { name: 'Silver foil high-waisted shorts', cloth: 'foil', print: 'solid', colour: '#c9cdd3', thread: '#b4b8bf', stretch: [0.94, 0.97], usual: ['foil', 'satin', 'tricot'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 2, max: 14, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 1, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 0, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 0.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { high: true, close: true, bigButton: true }) },
    // Two pairs of shorts after the owner's reference photos: black wet-look ones with a zip down the front, and striped knitted ones with deep ribbed cuffs.
    zipshorts: { name: 'Black zip-front shorts', cloth: 'pu', print: 'solid', colour: '#141418', thread: '#1b1b20', stretch: [0.9, 0.95], usual: ['pu', 'gloss', 'vinyl'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 2, max: 14, def: 4, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 1.5, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: -1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.45, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true, bandH: 4, frontZip: true }) },
    knitshorts: { name: 'Striped knit shorts, ribbed cuffs', cloth: 'crochet', print: 'crochetstripe', colour: '#d07a44', thread: '#6f4f3d', stretch: [0.88, 0.94], usual: ['crochet', 'jersey'],
      fit: [{ key: 'cuffs', label: 'Cuffs', choices: ['Turned up', 'Down'], min: 0, max: 1, def: 0, step: 1 }, { key: 'length', label: 'Inside leg, above the cuff', min: 2, max: 14, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'cuffH', label: 'Cuff, turned up', min: 4, max: 10, def: 6.5, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 0, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 2, def: 0.7, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true, bandH: 8.5, ribBand: true, bandFab: KNIT_RIB, ribCuff: KNIT_RIB, sidePocket: KNIT_RIB }) },
    // Two more pairs and a high-waisted brief, after the owner's reference photos.
    suedeshorts: { name: 'Beige suede shorts, zip pockets', cloth: 'suede', print: 'solid', colour: '#d2af85', thread: '#b9966a', stretch: [0.98, 0.99], usual: ['suede', 'chino', 'nappa'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 2, max: 14, def: 4.5, step: 0.5, unit: 'cm' }, { key: 'flare', label: 'Leg flare', min: 0, max: 100, def: 20, step: 1, unit: '%' }, { key: 'rise', label: 'Waistband, from the hips', min: -3, max: 6, def: 1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.5, max: 3, def: 0.9, step: 0.1, unit: 'cm' }],
      build: (b, f) => sidezipshorts(b, f, { low: true, bandH: 4.6, panels: true, zipPockets: { cloth: 'satin', print: 'solid', colour: '#dcc3a0' }, hem: 2.6, zipColour: '#8f6f48', pullColour: '#d8c08a', seamNote: 'There is no fly, so the front is as plain as the back. Suede is sewn with a leather needle and a long stitch, and held with clips: a pin hole stays. Its pile has a direction, so all the pieces are cut with it running the same way.', hemNote: 'The hem is turned up and held by one row of long stitches, in the same thread as the seams.' }) },
    creamshorts: { name: 'Beige faux-leather shorts, high waist', cloth: 'mattcoat', print: 'solid', colour: '#bda78f', thread: '#a8927a', stretch: [0.92, 0.96], usual: ['mattcoat', 'pu', 'gloss'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 2, max: 14, def: 6, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 1, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: -1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.5, step: 0.05, unit: 'cm' }],
      build: (b, f) => sidezipshorts(b, f, { high: true, close: true, smooth: true, bandH: 4.4, dart: 11, folds: true, bandStitch: true, hem: 2, hemRows: 2, zipColour: '#8d7a66', pullColour: '#b9a58e', seamNote: 'There is no fly: both are plain seams from the waist to the crotch. Coated cloth keeps every needle hole, so nothing is pinned and no seam is sewn twice.', hemNote: 'The hem is turned up once and held by two rows of stitching.' }) },
    laceupshorts: { name: 'Black wet-look shorts, laced back', cloth: 'pu', print: 'solid', colour: '#161618', thread: '#1b1b1e', stretch: [0.9, 0.95], usual: ['pu', 'mattcoat', 'vinyl'],
      fit: [{ key: 'rise', label: 'Waistband, from the natural waist', min: -6, max: 3, def: -2.5, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Leg at the side, above the crotch', min: -1, max: 6, def: 2, step: 0.5, unit: 'cm' }, { key: 'cheek', label: 'How high the back is cut over the cheek', min: 0, max: 6, def: 2, step: 0.5, unit: 'cm' }, { key: 'gap', label: 'Lacing gap at the leg', min: 1, max: 7, def: 4, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.45, step: 0.05, unit: 'cm' }],
      build: laceupshorts },
    meshbrief: { name: 'Black high-waisted brief, mesh panels', cloth: 'tricot', print: 'solid', colour: '#141416', thread: '#141416', stretch: [0.86, 0.94], usual: ['tricot', 'gloss', 'crinkle'],
      fit: [{ key: 'rise', label: 'Waist, from the natural waist', min: -10, max: 4, def: -2, step: 0.5, unit: 'cm' }, { key: 'leg', label: 'Leg cut height', min: -6, max: 10, def: -1, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: meshbrief },
    studshorts: { name: 'Black faux leather shorts, studded turned-down waistband', cloth: 'pu', print: 'solid', colour: '#141416', thread: '#1b1b1e', stretch: [0.9, 0.95], usual: ['pu', 'mattcoat', 'gloss'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 1, max: 12, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 2, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waist, from the natural waist', min: -14, max: -2, def: -8.5, step: 0.5, unit: 'cm' }, { key: 'fold', label: 'Depth of the turned-down waistband', min: 5, max: 12, def: 8.5, step: 0.5, unit: 'cm' }, { key: 'space', label: 'Between the studs', min: 2.4, max: 6, def: 3.4, step: 0.2, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.4, step: 0.05, unit: 'cm' }],
      build: studshorts },
    lacesideshorts: { name: 'Black faux leather shorts, lace sides with studs', cloth: 'pu', print: 'solid', colour: '#131315', thread: '#1b1b1e', stretch: [0.9, 0.95], usual: ['pu', 'mattcoat', 'gloss'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 1, max: 12, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 8, def: 4, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 0, step: 0.5, unit: 'cm' }, { key: 'front', label: 'Lace at the leg, in front of the side', min: 4, max: 14, def: 10.5, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Lace at the leg, behind the side', min: 4, max: 16, def: 12, step: 0.5, unit: 'cm' }, { key: 'drop', label: 'Lace below the hem', min: 0.6, max: 4, def: 2, step: 0.2, unit: 'cm' }, { key: 'space', label: 'Between the studs', min: 1.2, max: 4, def: 1.8, step: 0.1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.45, step: 0.05, unit: 'cm' }],
      build: lacesideshorts },
    floralknickers: { name: 'Pink satin knickers, flowered sides and lace', cloth: 'satin', print: 'solid', colour: '#f6a9c8', thread: '#ee93b8', stretch: [1.06, 1.06], usual: ['satin', 'silksatin', 'crepe'],
      fit: [{ key: 'length', label: 'Inside leg', min: 1, max: 12, def: 3, step: 0.5, unit: 'cm' }, { key: 'width', label: 'Leg width (round the leg)', min: 56, max: 90, def: 66, step: 1, unit: 'cm' }, { key: 'cut', label: 'Hem higher at the side', min: 0, max: 8, def: 3, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waist, from the natural waist', min: -10, max: 2, def: -3, step: 0.5, unit: 'cm' }, { key: 'high', label: 'Middle panel at the waist, share of the front', min: 30, max: 80, def: 56, step: 1, unit: '%' }, { key: 'low', label: 'Middle panel at the leg, share of the front', min: 10, max: 60, def: 30, step: 1, unit: '%' }, { key: 'lace', label: 'Width of the lace round the legs', min: 1.5, max: 6, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'strip', label: 'Width of the lace over the seams', min: 1, max: 4, def: 2.2, step: 0.2, unit: 'cm' }],
      build: floralknickers },
    strapplaysuit: { name: 'White strap playsuit, bandeau and shorts', cloth: 'ponte', print: 'solid', colour: '#fbfbf9', thread: '#e6e6e2', stretch: [0.9, 0.95], usual: ['ponte', 'spandex', 'jersey'],
      fit: [{ key: 'strap', label: 'Width of the straps', min: 2, max: 5, def: 3.4, step: 0.2, unit: 'cm' }, { key: 'length', label: 'Inside leg of the shorts', min: 1, max: 12, def: 3, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 2, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Hip band, from the natural waist', min: -14, max: -4, def: -9, step: 0.5, unit: 'cm' }, { key: 'slit', label: 'Slit under the hip band', min: 0.4, max: 4, def: 2, step: 0.2, unit: 'cm' }, { key: 'top', label: 'Bandeau, above the bust point', min: 2, max: 8, def: 4.5, step: 0.5, unit: 'cm' }, { key: 'out', label: 'Crossing straps at the bandeau, out from the bust point', min: 0, max: 8, def: 3, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Crossing straps at the collar, out from the middle', min: 2, max: 8, def: 6, step: 0.5, unit: 'cm' }, { key: 'collar', label: 'Height of the collar', min: 2, max: 6, def: 4, step: 0.5, unit: 'cm' }],
      build: strapplaysuit },
    pvcjumpsuit: { name: 'Black shiny hooded jumpsuit, shirred waist', cloth: 'vinyl', print: 'solid', colour: '#0b0b0d', thread: '#0b0b0d', stretch: [1, 1], usual: ['vinyl', 'pu', 'gloss'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 100, def: 97, step: 1, unit: '%' }, { key: 'hem', label: 'Leg width (round the leg)', min: 50, max: 100, def: 70, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.4, max: 5, def: 2.6, step: 0.1, unit: 'cm' }, { key: 'waist', label: 'Depth of the shirred waistband', min: 3, max: 9, def: 6, step: 0.5, unit: 'cm' }, { key: 'zip', label: 'Zip, below the waistband', min: 6, max: 24, def: 17, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 62, def: 60, step: 1, unit: 'cm' }, { key: 'hood', label: 'Depth of the hood', min: 12, max: 26, def: 20, step: 0.5, unit: 'cm' }],
      build: pvcjumpsuit },
    goldfoilshorts: { name: 'Gold foil high-waisted shorts', cloth: 'foil', print: 'solid', colour: '#d9ab3c', thread: '#b88a2a', stretch: [0.94, 0.97], usual: ['foil', 'satin', 'tricot'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 2, max: 14, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 1, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 0, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 0.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { high: true, close: true, bigButton: true }) },
    tiedyeshorts: { name: 'Rainbow tie-dye shorts', cloth: 'tricot', print: 'rainbow', colour: '#ff7fb6', thread: '#ff7fb6', stretch: [0.88, 0.94], usual: ['tricot', 'jersey'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 2, max: 14, def: 4.5, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 1, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.45, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true }) },
    // Three leggings, after the owner's reference photos: full-length, skin-tight knits with a wide waistband.
    fishnets: { name: 'Fishnet tights', cloth: 'net', print: 'fishnet2', colour: '#141416', thread: '#141416', stretch: [0.8, 0.9], usual: ['net'],
      fit: [{ key: 'net', label: 'Mesh size', choices: ['Large', 'Medium', 'Small', 'Micro'], min: 0, max: 3, def: 1, step: 1 }, { key: 'rise', label: 'Rise above the waist', min: -6, max: 4, def: 0, step: 0.5, unit: 'cm' }],
      build: (b, f) => hosiery(b, f, { tights: true, nets: ['fishnet1', 'fishnet2', 'fishnet3', 'fishnet4'] }) },
    lacestockings: { name: 'Lace stockings', cloth: 'net', print: 'floralnet', colour: '#141416', thread: '#141416', stretch: [0.8, 0.9], usual: ['net'],
      fit: [{ key: 'top', label: 'Top, below the crotch', min: 3, max: 22, def: 9, step: 0.5, unit: 'cm' }, { key: 'welt', label: 'Width of the lace top', min: 3, max: 11, def: 7.5, step: 0.5, unit: 'cm' }],
      build: (b, f) => hosiery(b, f, { welt: { print: 'lace' } }) },
    heatherleggings: { name: 'Heather-blue jersey leggings', cloth: 'jersey', print: 'melange', colour: '#5d6a8c', thread: '#5d6a8c', stretch: [0.86, 0.93], usual: ['jersey', 'tricot'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 96, step: 1, unit: '%' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.4, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true, long: true, vband: true }) },
    scrunchleggings: { name: 'Scrunch leggings', cloth: 'jersey', print: 'solid', colour: '#8a9460', thread: '#8a9460', stretch: [0.86, 0.93], usual: ['jersey', 'tricot'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 96, step: 1, unit: '%' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.4, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true, long: true, vband: true, scrunch: true }) },
    meshleggings: { name: 'Mesh leggings', cloth: 'tricot', print: 'solid', colour: '#8d90a6', thread: '#8d90a6', stretch: [0.86, 0.93], usual: ['tricot', 'jersey'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 96, step: 1, unit: '%' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.4, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true, long: true, mesh: true }) },
    silverleggings: { name: 'Speckled silver leggings', cloth: 'crackfoil', print: 'solid', colour: '#c9ccd2', thread: '#55575c', stretch: [0.86, 0.93], usual: ['crackfoil', 'foil', 'gloss'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 99, step: 1, unit: '%' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: -3, step: 0.5, unit: 'cm' }, { key: 'ruche', label: 'Folds at the ankle', min: 0, max: 24, def: 11, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.4, step: 0.05, unit: 'cm' }],
      build: ruchedleggings },
    shinyleggings: { name: 'Shiny leggings', cloth: 'gloss', print: 'solid', colour: '#ef7468', thread: '#f7f1e8', stretch: [0.86, 0.93], usual: ['gloss', 'tricot'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 96, step: 1, unit: '%' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.4, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true, long: true, vband: true }) },
    snakeleggings: { name: 'Dark python foil leggings', cloth: 'snakefoil', print: 'foilsnake', colour: '#4a2c17', thread: '#1c1714', stretch: [0.86, 0.93], usual: ['snakefoil', 'gloss', 'holosnake', 'tricot'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 97, step: 1, unit: '%' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 2, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.4, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true, long: true, bandH: 10 }) },
    zebraleggings: { name: 'Zebra leggings', cloth: 'tricot', print: 'zebragrey', colour: '#b4b7be', thread: '#3a3a3e', stretch: [0.86, 0.93], usual: ['tricot', 'jersey', 'gloss'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 96, step: 1, unit: '%' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.4, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true, long: true }) },
    cargopants: { name: 'Balloon cargo trousers', cloth: 'poplin', print: 'solid', colour: '#5f6652', thread: '#555c49', stretch: [1, 1], usual: ['poplin', 'chino', 'linen'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 100, def: 98, step: 1, unit: '%' }, { key: 'hem', label: 'Leg width (round the leg)', min: 50, max: 110, def: 84, step: 1, unit: 'cm' }, { key: 'rise', label: 'Rise', min: -4, max: 8, def: 0, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1, max: 5, def: 2.2, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, long: true, low: true, wide: 'balloon', tie: true, cargo: true }) },
    widesweats: { name: 'Grey wide-leg sweatpants', cloth: 'jersey', print: 'melange', colour: '#a9adb6', thread: '#a9adb6', stretch: [0.9, 0.95], usual: ['jersey', 'tricot'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 104, def: 102, step: 1, unit: '%' }, { key: 'hem', label: 'Leg width (round the leg)', min: 44, max: 100, def: 66, step: 1, unit: 'cm' }, { key: 'rise', label: 'Rise', min: -4, max: 8, def: 0, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, long: true, low: true, wide: true }) },
    paisleyflares: { name: 'Teal paisley-stripe flared trousers', cloth: 'jersey', print: 'boho', colour: '#2fa6a0', thread: '#e9e6df', stretch: [0.88, 0.94], usual: ['jersey', 'tricot', 'crepe'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 100, def: 100, step: 1, unit: '%' }, { key: 'flare', label: 'Flare at the hem', min: 0, max: 14, def: 7.5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.5, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, close: true, long: true, bell: true, tie: true, bandFab: { print: 'solid', colour: '#f1efe9' } }) },
    leathershorts: { name: 'Faux-leather shorts', cloth: 'pu', print: 'solid', colour: '#7b4326', thread: '#6d3a21', stretch: [0.92, 0.96], usual: ['pu', 'gloss', 'tricot'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 4, max: 30, def: 11, step: 1, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.5, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true }) },
    leopardbikeshorts: { name: 'Pink leopard bike shorts', cloth: 'tricot', print: 'pinkleopard', colour: '#ff86b4', thread: '#f0528a', stretch: [0.88, 0.94], usual: ['tricot', 'jersey'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 8, max: 36, def: 17, step: 1, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: 0, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.45, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true }) },
    stripedshirt: { name: 'White striped poplin shirt', cloth: 'poplin', print: 'stripes', colour: '#e9eef5', thread: '#f2f2f2', stretch: [1, 1], usual: ['poplin', 'oxford', 'linen', 'flannel'],
      fit: [{ key: 'length', label: 'Length below the crotch line', min: -14, max: 12, def: 2, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.2, max: 6, def: 2.6, step: 0.1, unit: 'cm' }],
      build: shirt },
    // Two jackets after the owner's reference photos: a plain black leather jacket and a glossy scale-embossed one.
    blackleatherjacket: { name: 'Black leather zip jacket', cloth: 'leather', print: 'solid', colour: '#1c1c1f', thread: '#2a2a2e', stretch: [1, 1], usual: ['leather', 'snakeskin'],
      fit: [{ key: 'length', label: 'Length below the crotch line', min: -22, max: 0, def: -12, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 2, max: 7, def: 3.4, step: 0.1, unit: 'cm' }],
      build: (b, f) => shirt(b, f, { jacket: true }) },
    // Two quilted winter jackets after the owner's reference photos, both with a hood.
    greypufferjacket: { name: 'Grey quilted puffer jacket with hood', cloth: 'quilt', print: 'solid', colour: '#9b9da4', thread: '#85878e', stretch: [1, 1], usual: ['quilt'],
      fit: [{ key: 'length', label: 'Length below the crotch line', min: -10, max: 40, def: 5, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 0, max: 60, def: 0, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 3, max: 8, def: 4.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => shirt(b, f, { jacket: true, puffer: true, pockets: false }) },
    bomber: { name: 'Teal-violet cropped bomber', cloth: 'duofoil', print: 'solid', colour: '#35c4c8', thread: '#4b6fd0', stretch: [1, 1], usual: ['duofoil', 'foil', 'holofoil', 'satin'],
      fit: [{ key: 'crop', label: 'Hem, from just below the waist', min: -8, max: 12, def: 3, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 25, max: 62, def: 52, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.4, max: 4, def: 2.4, step: 0.1, unit: 'cm' }],
      build: bomber },
    satinshirt: { name: 'Mint satin shirt, painted flowers', cloth: 'silksatin', print: 'solid', colour: '#a2d8b2', thread: '#8fc49d', stretch: [1, 1], usual: ['silksatin', 'satin', 'crepe', 'gloss'],
      fit: [{ key: 'length', label: 'Hem, below the hip', min: -14, max: 14, def: 0, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 20, max: 56, def: 46, step: 1, unit: 'cm' }, { key: 'full', label: 'Fullness of the sleeves', min: 0, max: 4, def: 1.4, step: 0.2, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 1, step: 0.1, unit: 'cm' }],
      build: satinshirt },
    redpuffercoat: { name: 'Red quilted puffer coat with hood', cloth: 'quilt', print: 'solid', colour: '#a31f33', thread: '#8a1a2b', stretch: [1, 1], usual: ['quilt'],
      fit: [{ key: 'length', label: 'Length below the crotch line', min: -10, max: 40, def: 24, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 0, max: 60, def: 32, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 3, max: 8, def: 4.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => shirt(b, f, { jacket: true, puffer: true }) },
    snakejacket: { name: 'Snake-skin jacket', cloth: 'snakeskin', print: 'solid', colour: '#141416', thread: '#26262a', stretch: [1, 1], usual: ['snakeskin', 'leather'],
      fit: [{ key: 'length', label: 'Length below the crotch line', min: -22, max: 0, def: -12, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 2, max: 7, def: 3.4, step: 0.1, unit: 'cm' }],
      build: (b, f) => shirt(b, f, { jacket: true }) },
    floralsundress: { name: 'Navy floral sundress', cloth: 'crepe', print: 'floral', colour: '#27324f', thread: '#27324f', stretch: [1, 1], usual: ['crepe', 'satin', 'linen', 'poplin', 'jersey'],
      fit: [{ key: 'length', label: 'Skirt length', min: 30, max: 100, def: 62, step: 1, unit: 'cm' }, { key: 'flare', label: 'Skirt flare', min: 0, max: 100, def: 45, step: 1, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 11, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.5, step: 0.1, unit: 'cm' }],
      build: dress },
    bluevinyldress: { name: 'Blue vinyl strap dress, red panels', cloth: 'vinyl', print: 'solid', colour: '#1d46c6', thread: '#cf1f2e', stretch: [0.92, 0.96], usual: ['vinyl', 'gloss', 'pu'],
      fit: [{ key: 'length', label: 'Skirt length', min: 20, max: 60, def: 30, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 14, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.5, step: 0.1, unit: 'cm' }],
      build: (b, f) => dress(b, { ...f, flare: 0 }, { tight: true, strap: 1.1, trim: { colour: '#cf1f2e' } }) },
    dragonqipao: { name: 'Gold dragon-brocade qipao', cloth: 'satin', print: 'dragon', colour: '#e3b94e', thread: '#c7332b', stretch: [1, 1], usual: ['satin', 'crepe', 'poplin'],
      fit: [{ key: 'length', label: 'Skirt length', min: 20, max: 80, def: 31, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 4, max: 30, def: 6, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 0.9, step: 0.1, unit: 'cm' }],
      build: qipao },
    colourblockmaxi: { name: 'Beige and black colour-block maxi dress', cloth: 'jersey', print: 'solid', colour: '#dcc7ab', thread: '#17171a', stretch: [0.95, 0.98], usual: ['jersey', 'crepe', 'tricot'],
      fit: [{ key: 'length', label: 'Skirt length', min: 50, max: 115, def: 92, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 0.8, step: 0.1, unit: 'cm' }, { key: 'slit', label: 'Side slits', min: 0, max: 60, def: 42, step: 1, unit: 'cm' }],
      build: longdress },
    chaindress: { name: 'Chainmail dress', cloth: 'chainmail', print: 'solid', colour: '#c9ccd2', thread: '#aeb2b9', stretch: [1, 1], usual: ['chainmail', 'foil', 'satin'],
      fit: [{ key: 'length', label: 'Skirt length', min: 20, max: 70, def: 31, step: 1, unit: 'cm' }, { key: 'flare', label: 'Skirt flare', min: 0, max: 100, def: 6, step: 1, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 13, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.3, step: 0.1, unit: 'cm' }],
      build: (b, f) => dress(b, f, { strap: 1.1 }) },
    redtankswimsuit: { name: 'Red scoop-neck tank swimsuit', cloth: 'tricot', print: 'solid', colour: '#c2264b', thread: '#c2264b', stretch: [0.86, 0.94], usual: ['tricot'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 14, def: 5, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 8, max: 24, def: 15, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 8, max: 34, def: 24, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 0, step: 1 }],
      build: swimsuit },
    snakesuit: { name: 'One-sleeve snake swimsuit', cloth: 'tricot', print: 'pinksnake', colour: '#f4a3bd', thread: '#c9697f', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 18, def: 13, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 14, def: 10, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }],
      build: (b, f) => rashsuit(b, { ...f, zip: 0 }, { plain: true, one: true }) },
    lasersuit: { name: 'Laser-cut swimsuit', cloth: 'tricot', print: 'solid', colour: '#151517', thread: '#151517', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 14, def: 9, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 8, max: 24, def: 11, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 8, max: 34, def: 22, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => swimsuit(b, { ...f, zip: 0 }, { front: { print: 'lasercut' } }) },
    catswim: { name: 'Two-cats swimsuit', cloth: 'tricot', print: 'solid', colour: '#1f2f5c', thread: '#1f2f5c', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 18, def: 14, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 12, def: 10, step: 0.5, unit: 'cm' }],
      build: (b, f) => rashsuit(b, { ...f, sleeve: 20, zip: 0 }, { plain: true, sleeveless: true, cutIn: 0.78, neckOut: 3, front: { print: 'yincats' }, back: { print: 'yincats2' } }) },
    rashsuit: { name: 'Long-sleeve swimsuit', cloth: 'tricot', print: 'solid', colour: '#f2c81e', thread: '#f2c81e', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 11, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 14, def: 4.5, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 1, step: 1 }],
      build: rashsuit },
    whitecutoutsuit: { name: 'White teardrop cut-out swimsuit', cloth: 'gloss', print: 'solid', colour: '#f1f2f4', thread: '#e2e4e8', stretch: [0.86, 0.94], usual: ['gloss', 'tricot', 'foil'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 12, step: 0.5, unit: 'cm' }, { key: 'open', label: 'Size of the cut-outs', min: 40, max: 130, def: 100, step: 1, unit: '%' }, { key: 'back', label: 'Back depth', min: 2, max: 30, def: 16, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: cutoutsuit },
    // Two catsuits after the owner's reference photos.
    redvinylcatsuit: { name: 'Red vinyl zip-front catsuit', cloth: 'vinyl', print: 'solid', colour: '#b5121f', thread: '#8f0e18', stretch: [0.9, 0.95], usual: ['vinyl', 'gloss', 'pu'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 97, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 2, step: 1 }],
      build: catsuit },
    beigevinylcatsuit: { name: 'Beige vinyl zip-front catsuit', cloth: 'vinyl', print: 'solid', colour: '#c9a57e', thread: '#a88560', stretch: [0.9, 0.95], usual: ['vinyl', 'gloss', 'pu'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 97, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 1, step: 1 }],
      build: catsuit },
    goldsuit: { name: 'Gold-shoulder suit', cloth: 'satinlycra', print: 'solid', colour: '#16171b', thread: '#c9a13a', stretch: [0.9, 0.95], usual: ['satinlycra', 'tricot', 'gloss'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 97, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 1, step: 1 }],
      build: (b, f) => catsuit(b, f, { gold: true, shortZip: 0.4 }) },
    hololeggings: { name: 'Holographic leggings', cloth: 'holo', print: 'solid', colour: '#0d0d10', thread: '#0d0d10', stretch: [0.9, 0.95], usual: ['holo', 'vinyl', 'gloss'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 97, step: 1, unit: '%' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 6, def: 4, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.4, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true, long: true }) },
    redvinylbodysuit: { name: 'Red vinyl long-sleeve zip bodysuit', cloth: 'vinyl', print: 'solid', colour: '#c8101c', thread: '#9c0d16', stretch: [0.9, 0.95], usual: ['vinyl', 'holo', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 9, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 14, def: 1.4, step: 0.2, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 1, step: 1 }],
      build: (b, f) => rashsuit(b, f, { plain: true, collar: true }) },
    sidedress: { name: 'Side-strap dress', cloth: 'jersey', print: 'solid', colour: '#8e1f2b', thread: '#8e1f2b', stretch: [0.92, 0.96], usual: ['jersey', 'tricot', 'crepe'],
      fit: [{ key: 'length', label: 'Skirt length', min: 24, max: 60, def: 36, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 9, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => slipdress(b, f, { open: true }) },
    glossdress: { name: 'Glossy midi dress', cloth: 'vinyl', print: 'solid', colour: '#0d0d0f', thread: '#0d0d0f', stretch: [1, 1], usual: ['vinyl', 'pu', 'leather'],
      fit: [{ key: 'length', label: 'Skirt length', min: 30, max: 95, def: 72, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 4, max: 20, def: 13, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 1, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { v: true }) },
    goldslip: { name: 'Gold slip dress', cloth: 'foil', print: 'solid', colour: '#d9ab3c', thread: '#b98f2c', stretch: [0.92, 0.96], usual: ['foil', 'holofoil', 'satin'],
      fit: [{ key: 'length', label: 'Skirt length', min: 24, max: 60, def: 34, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 9, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.5, step: 0.1, unit: 'cm' }],
      build: (b, f) => slipdress(b, f, { cross: true }) },
    pinkslip: { name: 'Iridescent pink dress', cloth: 'holofoil', print: 'solid', colour: '#c63a97', thread: '#a02f7a', stretch: [0.92, 0.96], usual: ['holofoil', 'foil', 'holo'],
      fit: [{ key: 'length', label: 'Skirt length', min: 24, max: 60, def: 32, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 9, def: 4.5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.5, step: 0.1, unit: 'cm' }],
      build: (b, f) => slipdress(b, f, { cross: true }) },
    harlequindress: { name: 'Harlequin mesh dress', cloth: 'chainmail', print: 'harlequin', colour: '#d6b25a', thread: '#b8963f', stretch: [1, 1], usual: ['chainmail', 'sequin', 'foil'],
      fit: [{ key: 'length', label: 'Skirt length', min: 24, max: 60, def: 36, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 9, def: 5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.5, max: 3, def: 1.2, step: 0.1, unit: 'cm' }],
      build: (b, f) => slipdress(b, f, { cross: true, points: true }) },
    chainskirt: { name: 'Gold mesh skirt', cloth: 'chainmail', print: 'solid', colour: '#e0b548', thread: '#b8963f', stretch: [1, 1], usual: ['chainmail', 'sequin', 'foil'],
      fit: [{ key: 'length', label: 'Length', min: 14, max: 45, def: 24, step: 1, unit: 'cm' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -22, max: -6, def: -14, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.8, step: 0.1, unit: 'cm' }],
      build: (b, f) => skirt(b, f, { chain: true }) },
    leatherskirt: { name: 'Pleated leather skirt', cloth: 'pu', print: 'solid', colour: '#141416', thread: '#141416', stretch: [1, 1], usual: ['pu', 'leather', 'vinyl'],
      fit: [{ key: 'length', label: 'Length below the yoke', min: 14, max: 50, def: 30, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 80, def: 42, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -8, max: 5, def: 3, step: 0.5, unit: 'cm' }],
      build: (b, f) => skirt(b, f, { pleats: 30, band: 9 }) },
    pinkskirt: { name: 'Iridescent flared skirt', cloth: 'holofoil', print: 'solid', colour: '#e58ac0', thread: '#c66fa3', stretch: [0.95, 0.97], usual: ['holofoil', 'foil', 'gloss'],
      fit: [{ key: 'length', label: 'Length below the yoke', min: 10, max: 40, def: 17, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 90, def: 55, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -12, max: 4, def: -3, step: 0.5, unit: 'cm' }],
      build: (b, f) => skirt(b, f, { waves: 14, band: 9, vband: 2.2 }) },
    dotskirt: { name: 'Tiered polka-dot skirt', cloth: 'crepe', print: 'dots', colour: '#e3222b', thread: '#e3222b', stretch: [1, 1], usual: ['crepe', 'poplin', 'jersey'],
      fit: [{ key: 'length', label: 'Length below the waistband', min: 16, max: 50, def: 26, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 90, def: 50, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -8, max: 5, def: 2, step: 0.5, unit: 'cm' }],
      build: (b, f) => skirt(b, f, { tiers: 2, band: 8, shirred: true, waves: 11 }) },
    tutu: { name: 'Dusty-pink tulle skirt, frilled hem', cloth: 'softtulle', print: 'solid', colour: '#b07a88', thread: '#9c6876', stretch: [1, 1], usual: ['softtulle', 'tulle', 'crepe'],
      fit: [{ key: 'length', label: 'Length below the waistband', min: 18, max: 48, def: 30, step: 1, unit: 'cm' }, { key: 'puff', label: 'How far it stands out', min: 50, max: 140, def: 100, step: 5, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -8, max: 5, def: 2, step: 0.5, unit: 'cm' }],
      build: tutuskirt },
    silverskirt: { name: 'Silver flared skirt', cloth: 'foil', print: 'solid', colour: '#c9ccd2', thread: '#b4b8bf', stretch: [0.95, 0.97], usual: ['foil', 'holofoil', 'gloss'],
      fit: [{ key: 'length', label: 'Length below the yoke', min: 8, max: 40, def: 14, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 90, def: 50, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -14, max: 4, def: -7, step: 0.5, unit: 'cm' }],
      build: (b, f) => skirt(b, f, { waves: 12, band: 8, vband: 3.6 }) },
    pleatedtennisskirt: { name: 'White pleated tennis skirt', cloth: 'tricot', print: 'solid', colour: '#f4f4f1', thread: '#e2e2de', stretch: [0.95, 0.97], usual: ['tricot', 'jersey', 'poplin'],
      fit: [{ key: 'length', label: 'Length below the yoke', min: 14, max: 50, def: 26, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 80, def: 34, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -8, max: 5, def: 2, step: 0.5, unit: 'cm' }],
      build: (b, f) => skirt(b, f, { pleats: 56, band: 8 }) },
    stripebikini: { name: 'Striped bikini', cloth: 'tricot', print: 'pastel', colour: '#f6efe6', thread: '#f3e9de', stretch: [0.86, 0.94], usual: ['tricot'],
      fit: [{ key: 'cup', label: 'Cup size', min: 70, max: 135, def: 104, step: 1, unit: '%' }, { key: 'rise', label: 'Bottom rise', min: -3, max: 10, def: 4.5, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Side seam height', min: 2, max: 10, def: 2, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: bikini },
    blueshorts: { name: 'Glossy blue shorts', cloth: 'spandex', print: 'solid', colour: '#0097cd', thread: '#06527f', stretch: [0.88, 0.94], usual: ['spandex', 'gloss', 'tricot', 'vinyl'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 1, max: 14, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 8, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 5, def: -1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.4, step: 0.05, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, close: true }) },
    tubetop: { name: 'Zip tube top', cloth: 'vinyl', print: 'solid', colour: '#0c0c0e', thread: '#0c0c0e', stretch: [0.9, 0.95], usual: ['vinyl', 'pu', 'holo'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: 0, max: 14, def: 7, step: 0.5, unit: 'cm' }, { key: 'top', label: 'Top edge, above the bust point', min: 3, max: 10, def: 6, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.2, max: 2, def: 0.4, step: 0.1, unit: 'cm' }],
      build: (b, f) => top(b, f, { kind: 'tube', point: 2.4 }) },
    vesttop: { name: 'Leather zip vest', cloth: 'pu', print: 'solid', colour: '#151517', thread: '#151517', stretch: [1, 1], usual: ['pu', 'leather', 'vinyl'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: -12, max: 10, def: -2, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 14, def: 1.4, step: 0.2, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 0.8, step: 0.1, unit: 'cm' }],
      build: (b, f) => top(b, f, { kind: 'vest', point: 1.5 }) },
    snapshirt: { name: 'Red snap shirt', cloth: 'vinyl', print: 'solid', colour: '#d3122a', thread: '#a80e21', stretch: [1, 1], usual: ['vinyl', 'pu', 'satin'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: -22, max: 4, def: -15, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 16, def: 6, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 0.9, step: 0.1, unit: 'cm' }],
      build: (b, f) => top(b, f, { kind: 'shirt', point: -1.5 }) },
    pinkracercroptop: { name: 'Pink glossy racer-back crop top', cloth: 'gloss', print: 'solid', colour: '#f3a9c9', thread: '#f3a9c9', stretch: [0.86, 0.94], usual: ['gloss', 'tricot', 'jersey'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: 4, max: 20, def: 12, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 10, def: 6, step: 0.5, unit: 'cm' }],
      build: croptop },
    plungedress: { name: 'Brown plunge halter dress', cloth: 'crepe', print: 'solid', colour: '#6a3d2c', thread: '#6a3d2c', stretch: [1, 1], usual: ['crepe', 'jersey', 'satin'],
      fit: [{ key: 'length', label: 'Skirt length', min: 20, max: 70, def: 36, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 0.7, step: 0.1, unit: 'cm' }],
      build: plungedress },
    skaterred: { name: 'Red vinyl halter skater dress', cloth: 'vinyl', print: 'solid', colour: '#d0101f', thread: '#b50d1a', stretch: [0.94, 0.97], usual: ['vinyl', 'gloss', 'holo'],
      fit: [{ key: 'length', label: 'Skirt length', min: 16, max: 45, def: 26, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 80, def: 38, step: 1, unit: '%' }, { key: 'drop', label: 'Skirt seam, below the waist', min: 0, max: 14, def: 8, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back scoop, above the waist', min: -2, max: 12, def: 4, step: 0.5, unit: 'cm' }],
      build: skaterhalter },
    cutdress: { name: 'Red one-shoulder cut-out dress', cloth: 'mattcoat', print: 'solid', colour: '#c00f1c', thread: '#a80c17', stretch: [0.88, 0.95], usual: ['mattcoat', 'gloss', 'vinyl', 'tricot'],
      fit: [{ key: 'length', label: 'Skirt length', min: 2, max: 30, def: 12, step: 1, unit: 'cm' }, { key: 'hip', label: 'Skirt top at the left hip', min: -6, max: 6, def: -1, step: 0.5, unit: 'cm' }, { key: 'hole', label: 'Opening over the chest', min: 2, max: 9, def: 6.5, step: 0.5, unit: 'cm' }],
      build: cutdress },
    keyholemini: { name: 'Black ruched mini, wired keyhole', cloth: 'jersey', print: 'solid', colour: '#2a2a2f', thread: '#242428', stretch: [0.92, 0.97], usual: ['jersey', 'tricot', 'crepe', 'gloss'],
      fit: [{ key: 'length', label: 'Length', min: 4, max: 34, def: 13, step: 1, unit: 'cm' }, { key: 'deep', label: 'Bottom of the keyhole, above the waist', min: -2, max: 12, def: 4, step: 0.5, unit: 'cm' }, { key: 'top', label: 'Points, above the bust', min: 4, max: 13, def: 8.5, step: 0.5, unit: 'cm' }],
      build: keyholemini },
    drapehalter: { name: 'White draped halter mini', cloth: 'crepe', print: 'solid', colour: '#f1efec', thread: '#e2dfda', stretch: [0.97, 0.98], usual: ['crepe', 'jersey', 'satin'],
      fit: [{ key: 'length', label: 'Skirt length', min: 2, max: 30, def: 9, step: 1, unit: 'cm' }, { key: 'drop', label: 'Seam, below the waist', min: 2, max: 13, def: 8, step: 0.5, unit: 'cm' }, { key: 'blouse', label: 'How much it blouses', min: 0.5, max: 4, def: 1.8, step: 0.1, unit: 'cm' }, { key: 'back', label: 'Back scoop, above the waist', min: -4, max: 12, def: 6, step: 0.5, unit: 'cm' }],
      build: drapehalter },
    oringcutoutdress: { name: 'White and blue cut-out mini dress, O-ring', cloth: 'jersey', print: 'mottle', colour: '#2d57b6', thread: '#284ea4', stretch: [0.9, 0.96], usual: ['jersey', 'tricot', 'finerib', 'spandex'],
      fit: [{ key: 'length', label: 'Length below the crotch', min: 2, max: 30, def: 11, step: 1, unit: 'cm' }, { key: 'cut', label: 'Skirt top at the sides, below the waist', min: 1, max: 12, def: 6, step: 0.5, unit: 'cm' }, { key: 'top', label: 'Top at the sides, below the bust', min: -2, max: 5, def: 0.5, step: 0.5, unit: 'cm' }, { key: 'ring', label: 'Ring size', min: 2.5, max: 5, def: 3.5, step: 0.1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 8, max: 20, def: 15, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.1, max: 1, def: 0.3, step: 0.05, unit: 'cm' }],
      build: oringcutoutdress },
    wingcorset: { name: 'Holographic corset with wings', cloth: 'rainbowfoil', print: 'solid', colour: '#e2e7ee', thread: '#e6e8ec', stretch: [1, 1], usual: ['rainbowfoil', 'holofoil', 'foil', 'holo'],
      fit: [{ key: 'low', label: 'Lower edge, from the hip', min: -4, max: 10, def: 2, step: 0.5, unit: 'cm' }, { key: 'gap', label: 'Gap at the back', min: 1, max: 9, def: 4.5, step: 0.5, unit: 'cm' }, { key: 'wing', label: 'Hip wings', min: 5, max: 22, def: 14, step: 0.5, unit: 'cm' }, { key: 'leaf', label: 'Shoulder wings', min: 40, max: 140, def: 100, step: 5, unit: '%' }],
      build: wingcorset },
    sequindress: { name: 'Black sequin bell-sleeve dress', cloth: 'sequin', print: 'solid', colour: '#1b1b20', thread: '#1b1b20', stretch: [1, 1], usual: ['sequin', 'satin', 'crepe'],
      fit: [{ key: 'length', label: 'Skirt length', min: 30, max: 95, def: 40, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 4, def: 2.2, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, { ...f, neck: 4 }, { v: true, boat: true, backDrop: 30, bell: 7, notes: { 'Overlock the raw edges': 'Sequins in the seam allowances are crushed or picked off first, so the needle does not strike them and the seams lie flat. The cleared edges are then overlocked.', 'Shoulder seams': 'Short seams: the neck is cut wide and shallow, and the back is scooped out almost to the waist, so the shoulders are all that carries the dress.', 'Set in the sleeves': 'Long sleeves that flare from the elbow to the wrist, set in flat.' } }) },
    floralsequingown: { name: 'Floral sequin maxi dress, V neck and V back', cloth: 'sequin', print: 'fadedroses', colour: '#c4d8cf', thread: '#a9bdb4', stretch: [0.97, 0.98], usual: ['sequin', 'sequinrows', 'satin', 'crepe'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 60, max: 112, def: 104, step: 1, unit: 'cm' }, { key: 'knee', label: 'Flare starts, above the knee', min: -6, max: 20, def: 6, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 0, max: 40, def: 16, step: 1, unit: '%' }, { key: 'neck', label: 'Neckline ends above the under-bust', min: -2, max: 12, def: 2, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Bottom of the back V, above the waist', min: -2, max: 16, def: 3, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.7, step: 0.1, unit: 'cm' }],
      build: sequingown },
    sagesequingown: { name: 'Sage green sequin maxi dress, knotted back', cloth: 'sequin', print: 'solid', colour: '#b9e2c8', thread: '#a3c9b1', stretch: [0.97, 0.98], usual: ['sequin', 'sequinrows', 'satin', 'crepe'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 60, max: 112, def: 104, step: 1, unit: 'cm' }, { key: 'knee', label: 'Flare starts, above the knee', min: -6, max: 20, def: 4, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 0, max: 40, def: 14, step: 1, unit: '%' }, { key: 'neck', label: 'Depth of the neckline', min: 3, max: 14, def: 8, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Sides cut away to, above the waist', min: 0, max: 14, def: 5, step: 0.5, unit: 'cm' }, { key: 'knot', label: 'Knot, above the waist', min: 6, max: 24, def: 14, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.7, step: 0.1, unit: 'cm' }],
      build: (b, f) => sequingown(b, f, { knot: true }) },
    beaddress: { name: 'Teal dress hung with bead strands', cloth: 'jersey', print: 'beadswags', colour: '#176a66', thread: '#125450', stretch: [0.94, 0.97], usual: ['jersey', 'tricot', 'tulle'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 60, max: 95, def: 80, step: 1, unit: 'cm' }, { key: 'slit', label: 'Opening at the left side', min: 0, max: 40, def: 22, step: 1, unit: 'cm' }, { key: 'side', label: 'Sides cut away to, above the waist', min: 0, max: 14, def: 5, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back, above the waist', min: -4, max: 10, def: 1, step: 0.5, unit: 'cm' }, { key: 'strands', label: 'Loose strands of beads', min: 0, max: 48, def: 30, step: 1 }],
      build: beaddress },
    keyholeshoulder: { name: 'Burgundy mini dress, padded shoulders and keyhole', cloth: 'ponte', print: 'solid', colour: '#6b1220', thread: '#5a0f1b', stretch: [0.95, 0.97], usual: ['ponte', 'crepe', 'jersey', 'velvet'],
      fit: [{ key: 'length', label: 'Skirt length', min: 26, max: 60, def: 36, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 66, def: 64, step: 1, unit: 'cm' }, { key: 'bell', label: 'Flare of the sleeves', min: 0, max: 8, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'pads', label: 'Thickness of the shoulder pads', min: 0, max: 3.5, def: 2.2, step: 0.1, unit: 'cm' }, { key: 'collar', label: 'Height of the collar', min: 2, max: 6, def: 3.6, step: 0.2, unit: 'cm' }, { key: 'key', label: 'Width of the keyhole', min: 3, max: 12, def: 8, step: 0.5, unit: 'cm' }, { key: 'pleats', label: 'Depth of the draped folds', min: 0, max: 2, def: 1, step: 0.1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 0.7, step: 0.1, unit: 'cm' }],
      build: keyholeshoulder },
    knitdress: { name: 'White knit dress, mock neck', cloth: 'stockinette', print: 'solid', colour: '#efecf0', thread: '#e2dfe4', stretch: [0.94, 0.97], usual: ['stockinette', 'ribknit', 'jersey'],
      fit: [{ key: 'length', label: 'Length, below the hip', min: 12, max: 70, def: 32, step: 1, unit: 'cm' }, { key: 'collar', label: 'Height of the neck', min: 1.8, max: 6, def: 3.4, step: 0.2, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 0.7, step: 0.1, unit: 'cm' }],
      build: knitdress },
    // Dresses in velvet, lace and knitting after reference photos.
    velvetdress: { name: 'Black velvet dress, dotted yoke', cloth: 'velvet', print: 'solid', colour: '#0f0f11', thread: '#0f0f11', stretch: [0.96, 0.98], usual: ['velvet', 'crepe', 'jersey'],
      fit: [{ key: 'length', label: 'Skirt length', min: 28, max: 75, def: 42, step: 1, unit: 'cm' }, { key: 'flare', label: 'Skirt flare', min: 10, max: 60, def: 30, step: 1, unit: '%' }, { key: 'puff', label: 'Fullness of the sleeves', min: 0, max: 6, def: 3, step: 0.2, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 34, max: 58, def: 55, step: 1, unit: 'cm' }],
      build: velvetdress },
    velvetgown: { name: 'Black velvet dress, sheer flounce', cloth: 'velvet', print: 'solid', colour: '#0f0f11', thread: '#0f0f11', stretch: [0.94, 0.97], usual: ['velvet', 'jersey', 'satinlycra'],
      fit: [{ key: 'fit', label: 'Close part, below the crotch', min: 6, max: 26, def: 13, step: 1, unit: 'cm' }, { key: 'arch', label: 'Arch of the seam in front', min: 0, max: 14, def: 8, step: 0.5, unit: 'cm' }, { key: 'flounce', label: 'Length of the flounce', min: 20, max: 70, def: 52, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the flounce', min: 20, max: 120, def: 76, step: 2, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 58, def: 57, step: 1, unit: 'cm' }],
      build: velvetgown },
    gothdress: { name: 'Red velvet corset dress, black lace', cloth: 'velvet', print: 'solid', colour: '#8e0c1e', thread: '#24070c', stretch: [0.92, 0.96], usual: ['velvet', 'satin', 'crepe'],
      fit: [{ key: 'length', label: 'Skirt length', min: 18, max: 45, def: 27, step: 1, unit: 'cm' }, { key: 'low', label: 'Bodice, below the waist', min: 0, max: 12, def: 7, step: 0.5, unit: 'cm' }, { key: 'frill', label: 'Height of the neck frill', min: 1.5, max: 6, def: 3.4, step: 0.2, unit: 'cm' }],
      build: gothdress },
    cabledress: { name: 'Light blue cable-knit dress', cloth: 'cableknit', print: 'solid', colour: '#b3cff0', thread: '#a9bdd3', stretch: [0.94, 0.97], usual: ['cableknit', 'ribknit', 'stockinette', 'lambswool'],
      fit: [{ key: 'length', label: 'Skirt length', min: 25, max: 75, def: 42, step: 1, unit: 'cm' }, { key: 'flare', label: 'Skirt flare', min: 10, max: 50, def: 28, step: 1, unit: '%' }, { key: 'waist', label: 'Depth of the ribbed waist', min: 3, max: 12, def: 7.5, step: 0.5, unit: 'cm' }, { key: 'collar', label: 'Height of the collar', min: 4, max: 10, def: 7, step: 0.2, unit: 'cm' }, { key: 'cuff', label: 'Length of the cuffs', min: 3, max: 8, def: 6.5, step: 0.5, unit: 'cm' }],
      build: cabledress },
    lacezip: { name: 'Burgundy zip dress, lace yoke', cloth: 'mattcoat', print: 'solid', colour: '#5e1a26', thread: '#4c1420', stretch: [0.98, 0.99], usual: ['mattcoat', 'pu', 'nappa', 'velvet'],
      fit: [{ key: 'length', label: 'Skirt length', min: 28, max: 70, def: 44, step: 1, unit: 'cm' }, { key: 'flare', label: 'Skirt flare', min: 10, max: 60, def: 36, step: 1, unit: '%' }, { key: 'zip', label: 'Zip closed up to, bust to neck', min: 0, max: 100, def: 20, step: 1, unit: '%' }, { key: 'part', label: 'How far the fronts part', min: 1, max: 10, def: 5, step: 0.2, unit: 'cm' }, { key: 'collar', label: 'Collar height', min: 2, max: 7, def: 4, step: 0.2, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 58, def: 56, step: 1, unit: 'cm' }],
      build: laceziper },
    bandjacket: { name: 'Red band jacket, gold braid', cloth: 'gabardine', print: 'solid', colour: '#8f1228', thread: '#6d0c1e', stretch: [1.03, 1.04], usual: ['gabardine', 'flannel', 'velvet', 'crepe'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 2, max: 22, def: 8, step: 1, unit: 'cm' }, { key: 'point', label: 'Point of the fronts', min: 0, max: 14, def: 7, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 0.8, max: 3, def: 1.3, step: 0.1, unit: 'cm' }, { key: 'open', label: 'Opening between the fronts', min: 4, max: 22, def: 12, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 58, def: 57, step: 1, unit: 'cm' }, { key: 'collar', label: 'Collar height', min: 2, max: 6, def: 3.6, step: 0.2, unit: 'cm' }],
      build: bandjacket },
    minkcoat: { name: 'Burgundy faux mink coat', cloth: 'minkfur', print: 'solid', colour: '#4a0b1b', thread: '#300812', stretch: [1.1, 1.12], usual: ['minkfur', 'foxfur', 'flannel', 'velvet'],
      fit: [{ key: 'length', label: 'Length below the knee', min: -20, max: 25, def: 6, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 1.6, max: 5, def: 2.8, step: 0.1, unit: 'cm' }, { key: 'open', label: 'Opening between the fronts', min: 4, max: 26, def: 13, step: 1, unit: 'cm' }, { key: 'lapel', label: 'Width of the lapels', min: 7, max: 15, def: 11, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 58, def: 57, step: 1, unit: 'cm' }],
      build: minkcoat },
    furjacket: { name: 'White fur jacket, hood up', cloth: 'foxfur', print: 'solid', colour: '#f2e9d4', thread: '#d9d1bd', stretch: [1.1, 1.14], usual: ['foxfur', 'minkfur', 'flannel'],
      fit: [{ key: 'length', label: 'Length below the hip', min: -18, max: 30, def: 6, step: 1, unit: 'cm' }, { key: 'open', label: 'Opening between the fronts', min: 6, max: 30, def: 18, step: 1, unit: 'cm' }, { key: 'puff', label: 'Fullness of the sleeves', min: 1, max: 6, def: 3.6, step: 0.2, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 58, def: 55, step: 1, unit: 'cm' }, { key: 'hood', label: 'Roominess of the hood', min: 3, max: 10, def: 5.5, step: 0.5, unit: 'cm' }],
      build: furjacket },
    hoodie: { name: 'Camel hoodie, half zip', cloth: 'sweat', print: 'solid', colour: '#b08a57', thread: '#9c7848', stretch: [1.08, 1.12], usual: ['sweat', 'jersey', 'flannel', 'ribknit'],
      fit: [{ key: 'length', label: 'Length below the hip', min: -14, max: 14, def: 2, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 1.6, max: 5, def: 3, step: 0.1, unit: 'cm' }, { key: 'zip', label: 'Depth of the zip', min: 8, max: 24, def: 16, step: 0.5, unit: 'cm' }, { key: 'part', label: 'How far it is open', min: 1, max: 14, def: 9, step: 0.5, unit: 'cm' }, { key: 'hood', label: 'Depth of the hood', min: 12, max: 26, def: 19, step: 0.5, unit: 'cm' }, { key: 'pocket', label: 'Height of the pocket', min: 14, max: 28, def: 21, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 62, def: 60, step: 1, unit: 'cm' }],
      build: hoodie },
    greytrackjacket: { name: 'Grey track jacket, blue sleeve bands', cloth: 'satinlycra', print: 'solid', colour: '#6d6f78', thread: '#5d5f68', stretch: [1.04, 1.06], usual: ['satinlycra', 'tricot', 'gloss', 'jersey'],
      fit: [{ key: 'length', label: 'Length below the hip', min: -12, max: 12, def: 0, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 1, max: 4, def: 1.8, step: 0.1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 44, max: 64, def: 60, step: 1, unit: 'cm' }, { key: 'collar', label: 'Collar height', min: 3, max: 7, def: 5, step: 0.25, unit: 'cm' }, { key: 'band', label: 'Sleeve bands, below the shoulder', min: 12, max: 30, def: 21, step: 0.5, unit: 'cm' }],
      build: trackjacket },
    // Two 1980s nylon jackets with hoods worn down, after the owner's reference photos.
    plumwindbreaker: { name: 'Plum windbreaker, silver chevron yoke', cloth: 'nylontaffeta', print: 'solid', colour: '#3b2433', thread: '#2e1b28', stretch: [1, 1], usual: ['nylontaffeta', 'ripstop', 'satin'],
      fit: [{ key: 'length', label: 'Length below the hip', min: -12, max: 12, def: 1, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 2, max: 6, def: 3.6, step: 0.1, unit: 'cm' }, { key: 'point', label: 'Point of the yoke, below the underarm', min: 4, max: 16, def: 10, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Yoke line, higher on top of the sleeve', min: 0, max: 6, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'band', label: 'Depth of the rib waistband', min: 4, max: 10, def: 7, step: 0.5, unit: 'cm' }, { key: 'hood', label: 'Depth of the hood', min: 12, max: 26, def: 18, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 44, max: 66, def: 62, step: 1, unit: 'cm' }],
      build: plumwindbreaker },
    redanorak: { name: 'Red half-zip anorak, striped chest band', cloth: 'nylontaffeta', print: 'solid', colour: '#c8222e', thread: '#a81c26', stretch: [1, 1], usual: ['nylontaffeta', 'ripstop', 'coated'],
      fit: [{ key: 'length', label: 'Length below the hip', min: -8, max: 16, def: 5, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 3, max: 8, def: 4.6, step: 0.1, unit: 'cm' }, { key: 'band', label: 'Chest band, below the underarm', min: 1, max: 12, def: 4, step: 0.5, unit: 'cm' }, { key: 'zip', label: 'Length of the zip', min: 10, max: 24, def: 18, step: 0.5, unit: 'cm' }, { key: 'pocket', label: 'Height of the pocket', min: 14, max: 26, def: 19, step: 0.5, unit: 'cm' }, { key: 'hood', label: 'Depth of the hood', min: 12, max: 26, def: 19, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 44, max: 66, def: 62, step: 1, unit: 'cm' }],
      build: redanorak },
    barebackknit: { name: 'Black bare-back knitted dress', cloth: 'ribknit', print: 'solid', colour: '#2f2f33', thread: '#1c1c1e', stretch: [0.92, 0.96], usual: ['ribknit', 'cableknit', 'stockinette', 'lambswool'],
      fit: [{ key: 'length', label: 'Skirt length, below the crotch', min: -4, max: 30, def: 5, step: 1, unit: 'cm' }, { key: 'back', label: 'Depth of the bare back', min: -18, max: 6, def: 2, step: 1, unit: 'cm' }, { key: 'side', label: 'Height of the sides', min: -4, max: 8, def: 1, step: 0.5, unit: 'cm' }, { key: 'band', label: 'Height of the hem rib', min: 3, max: 12, def: 7, step: 0.5, unit: 'cm' }, { key: 'collar', label: 'Height of the collar', min: 5, max: 10, def: 8, step: 0.2, unit: 'cm' }, { key: 'fall', label: 'How far the collar falls', min: 0.7, max: 1.6, def: 1.15, step: 0.05, unit: '×' }],
      build: barebackknit },
    tulleteddy: { name: 'White lace brief with tulle drapes', slot: 'bottom', cloth: 'net', print: 'finelace', colour: '#f4f1ec', thread: '#e8e4de', stretch: [0.9, 0.95], usual: ['net', 'tulle', 'tricot', 'flocknet'],
      fit: [{ key: 'rise', label: 'Top of the brief, from the hip', min: -2, max: 12, def: 7, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'width', label: 'Width of the drapes at the bust', min: 6, max: 14, def: 10, step: 0.5, unit: 'cm' }, { key: 'bow', label: 'Size of the bow at the nape', min: 5, max: 14, def: 9, step: 0.5, unit: 'cm' }, { key: 'tail', label: 'Length of its ends', min: 10, max: 45, def: 26, step: 1, unit: 'cm' }],
      build: tulleteddy },
    quiltpants: { name: 'Brown quilted winter trousers', cloth: 'diamondquilt', print: 'solid', colour: '#5c4638', thread: '#43312a', stretch: [1.06, 1.08], usual: ['diamondquilt', 'quilt', 'poplin', 'corduroy'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 100, def: 92, step: 1, unit: '%' }, { key: 'hem', label: 'Leg width (round the leg)', min: 50, max: 100, def: 60, step: 1, unit: 'cm' }, { key: 'rise', label: 'Rise', min: -4, max: 8, def: 1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1, max: 5, def: 2.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, long: true, high: true, wide: 'balloon', smooth: true, thighPocket: true, ankle: true, gathered: true, bandFab: { cloth: 'poplin', print: 'solid' } }) },
    cordpants: { name: 'Orange-brown corduroy trousers', cloth: 'corduroy', print: 'solid', colour: '#ad7a38', thread: '#8e6026', stretch: [1.02, 1.03], usual: ['corduroy', 'chino', 'denim', 'flannel'],
      fit: [{ key: 'length', label: 'Leg length', min: 60, max: 100, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 30, max: 62, def: 44, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 4, def: 1.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { long: true, loops: true, backPockets: true, point: true, slant: true, even: true }) },
    cordskirt: { name: 'Cream corduroy skirt, lace hem', cloth: 'corduroy', print: 'solid', colour: '#e6d8c3', thread: '#d6c7b0', stretch: [1.02, 1.03], usual: ['corduroy', 'chino', 'velvet', 'denim'],
      fit: [{ key: 'length', label: 'Length below the waistband', min: 18, max: 55, def: 28, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 6, max: 60, def: 30, step: 1, unit: '%' }, { key: 'pleats', label: 'Pleats', min: 6, max: 20, def: 12, step: 2, unit: '' }, { key: 'band', label: 'Waistband', min: 3, max: 10, def: 6.5, step: 0.5, unit: 'cm' }, { key: 'lace', label: 'Lace below the hem', min: 0, max: 10, def: 4.5, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -10, max: 5, def: -2, step: 0.5, unit: 'cm' }],
      build: cordskirt },
    spikecorset: { name: 'Black halter corset with spikes', cloth: 'mattcoat', print: 'solid', colour: '#17171a', thread: '#0e0e10', stretch: [1, 1], usual: ['mattcoat', 'nappa', 'pu', 'vinyl'],
      fit: [{ key: 'spike', label: 'Length of the spikes', min: 40, max: 180, def: 100, step: 5, unit: '%' }, { key: 'few', label: 'Spikes', choices: ['All', 'Half'], min: 0, max: 1, def: 0, step: 1 }, { key: 'low', label: 'Front point, below the waist', min: 2, max: 14, def: 8, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline, lower', min: -5, max: 4, def: 0, step: 0.5, unit: 'cm' }, { key: 'gap', label: 'Gap at the lacing', min: 1, max: 14, def: 5, step: 0.5, unit: 'cm' }, { key: 'loop', label: 'Length of the lace loops', min: 8, max: 34, def: 22, step: 1, unit: 'cm' }],
      build: spikecorset },
    // After the owner's photos: a wine-red faux leather halter with a laced back, and a black jersey top with a lace band at the waist.
    redhalter: { name: 'Wine-red faux leather halter top, laced back', cloth: 'nappa', print: 'solid', colour: '#5c0f1a', thread: '#450b13', stretch: [1, 1], usual: ['nappa', 'pu', 'mattcoat', 'vinyl'],
      fit: [{ key: 'low', label: 'Front points, below the waist', min: -2, max: 10, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Point of the V, lower', min: -6, max: 3, def: 0, step: 0.5, unit: 'cm' }, { key: 'gap', label: 'Gap at the lacing', min: 1, max: 14, def: 3, step: 0.5, unit: 'cm' }, { key: 'loop', label: 'Length of the lace loops', min: 8, max: 34, def: 26, step: 1, unit: 'cm' }],
      build: (b, f) => spikecorset(b, f, { plain: true, vee: true, twin: 4.5, ribbon: '#6e1019' }) },
    lacewaisttop: { name: 'Black V-neck top, lace waist', cloth: 'jersey', print: 'solid', colour: '#141416', thread: '#141416', stretch: [0.94, 0.97], usual: ['jersey', 'crepe', 'satin'],
      fit: [{ key: 'crop', label: 'Hem, from the natural waist', min: -6, max: 8, def: -3.5, step: 0.5, unit: 'cm' }, { key: 'yoke', label: 'Yoke seam, below the shoulder', min: 1.5, max: 7, def: 3, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 34, def: 24, step: 1, unit: 'cm' }],
      build: (b, f) => wraptee(b, f, { band: { cloth: 'net', print: 'finelace', colour: '#0e0e10' } }) },
    ringtank: { name: 'Pink cropped tank top, bust rings', cloth: 'jersey', print: 'solid', colour: '#f4b4d0', thread: '#eba3c3', stretch: [0.88, 0.94], usual: ['jersey', 'tricot', 'finerib'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: 2, max: 18, def: 11, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline, below the shoulder', min: 8, max: 24, def: 16, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back neckline, below the shoulder', min: 8, max: 28, def: 21, step: 0.5, unit: 'cm' }, { key: 'strap', label: 'Width of the straps', min: 2.5, max: 7, def: 5, step: 0.1, unit: 'cm' }, { key: 'ring', label: 'Width of the rings', min: 1, max: 4, def: 1.8, step: 0.1, unit: 'cm' }],
      build: ringtank },
    lacedhalter: { name: 'Pink mesh halter top, ribbon lacing and ring', cloth: 'tulle', print: 'solid', colour: '#f2a3bd', thread: '#e58fae', stretch: [0.9, 0.95], usual: ['tulle', 'net', 'holomesh'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: -2, max: 10, def: 3, step: 0.5, unit: 'cm' }, { key: 'band', label: 'Height of the back band', min: 3, max: 16, def: 9, step: 0.5, unit: 'cm' }, { key: 'rows', label: 'Rows of D-rings', min: 5, max: 12, def: 10, step: 1 }, { key: 'ribbon', label: 'Width of the ribbon', min: 0.5, max: 1.8, def: 1, step: 0.1, unit: 'cm' }, { key: 'ring', label: 'Size of the ring', min: 2.5, max: 7, def: 4.8, step: 0.1, unit: 'cm' }, { key: 'collar', label: 'Height of the collar', min: 2.5, max: 5, def: 3.6, step: 0.1, unit: 'cm' }],
      build: lacedhalter },
    camisole: { name: 'White camisole, lace yoke', cloth: 'batiste', print: 'solid', colour: '#f5f3ee', thread: '#e6e2d9', stretch: [1.04, 1.05], usual: ['batiste', 'poplin', 'linen', 'voile'],
      fit: [{ key: 'neck', label: 'Depth of the neckline', min: 3, max: 16, def: 11, step: 0.2, unit: 'cm' }, { key: 'yoke', label: 'Depth of the lace', min: 4, max: 14, def: 8.5, step: 0.5, unit: 'cm' }, { key: 'peplum', label: 'Length of the peplum', min: 4, max: 20, def: 9, step: 0.5, unit: 'cm' }, { key: 'ribbon', label: 'Ribbon', choices: ['Aqua', 'Pink', 'White'], min: 0, max: 2, def: 0, step: 1 }],
      build: camisole },
    chemisette: { name: 'White voile chemisette', cloth: 'voile', print: 'sheernet', colour: '#f4f2ee', thread: '#e4e1da', stretch: [1.04, 1.05], usual: ['voile', 'batiste', 'chiffon', 'net'],
      fit: [{ key: 'length', label: 'Hem, below the under-bust', min: -4, max: 10, def: 3, step: 0.5, unit: 'cm' }, { key: 'front', label: 'Half width of the front at the hem', min: 7, max: 16, def: 12, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Half width of the back at the hem', min: 5, max: 14, def: 8, step: 0.5, unit: 'cm' }, { key: 'collar', label: 'Width of the collar', min: 3, max: 9, def: 5.4, step: 0.2, unit: 'cm' }],
      build: chemisette },
    silkgown: { name: 'Ivory silk gown, ruffled neck', cloth: 'crepe', print: 'solid', colour: '#f1ebe2', thread: '#e3dbd0', stretch: [1.02, 1.04], usual: ['crepe', 'silksatin', 'batiste', 'satin'],
      fit: [{ key: 'length', label: 'Length below the knee', min: -20, max: 34, def: 24, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 40, def: 7, step: 1, unit: '%' }, { key: 'neck', label: 'Depth of the neckline', min: -2, max: 10, def: 1, step: 0.5, unit: 'cm' }, { key: 'ruffle', label: 'Width of the ruffle', min: 3, max: 10, def: 6, step: 0.5, unit: 'cm' }, { key: 'puff', label: 'Fullness of the sleeves', min: 0.6, max: 5, def: 2.6, step: 0.2, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 58, def: 57, step: 1, unit: 'cm' }],
      build: silkgown },
    combinations: { name: 'White combinations, cotton lace', slot: 'whole', cloth: 'batiste', print: 'solid', colour: '#f5f2ea', thread: '#e6e1d6', stretch: [1.06, 1.06], usual: ['batiste', 'poplin', 'linen', 'flannel'],
      fit: [{ key: 'length', label: 'Inside leg', min: 18, max: 48, def: 31, step: 1, unit: 'cm' }, { key: 'width', label: 'Leg width (round the leg)', min: 56, max: 100, def: 70, step: 1, unit: 'cm' }, { key: 'neck', label: 'Depth of the neckline', min: 2, max: 12, def: 8, step: 0.2, unit: 'cm' }, { key: 'lace', label: 'Width of the lace', min: 2, max: 9, def: 5.5, step: 0.5, unit: 'cm' }],
      build: combinations },
    trenchcoat: { name: 'Camel trench coat, storm flap', cloth: 'gabardine', print: 'solid', colour: '#946a38', thread: '#6a4a22', stretch: [1.1, 1.12], usual: ['gabardine', 'chino', 'poplin', 'melton'],
      fit: [{ key: 'length', label: 'Length below the knee', min: -25, max: 32, def: 14, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 2, max: 24, def: 11, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 60, def: 58, step: 1, unit: 'cm' }],
      build: trenchcoat },
    furcollarcoat: { name: 'Grey wool coat, fur collar', cloth: 'melton', print: 'melange', colour: '#4b4d53', thread: '#37383d', stretch: [1.06, 1.08], usual: ['melton', 'doublewool', 'flannel', 'gabardine'],
      fit: [{ key: 'length', label: 'Length below the knee', min: -25, max: 38, def: 22, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 20, def: 9, step: 1, unit: '%' }, { key: 'button', label: 'Where the lapels begin, from the bust', min: -12, max: 10, def: -2, step: 0.5, unit: 'cm' }, { key: 'lapel', label: 'Width of the lapels', min: 6, max: 13, def: 9, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 58, def: 57, step: 1, unit: 'cm' }, { key: 'fur', label: 'Fur', choices: ['Burgundy', 'Black', 'Beige'], min: 0, max: 2, def: 0, step: 1 }],
      build: furcollarcoat },
    beltedjacket: { name: 'Dark taupe belted jacket', cloth: 'nappa', print: 'solid', colour: '#46413e', thread: '#322e2b', stretch: [1.1, 1.1], usual: ['nappa', 'pu', 'mattcoat', 'suede'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 4, max: 26, def: 14, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 1.8, max: 5, def: 3.2, step: 0.1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 60, def: 58, step: 1, unit: 'cm' }],
      build: beltedjacket },
    wooljacket: { name: 'Taupe wool jacket, stand collar', cloth: 'doublewool', print: 'melange', colour: '#8e8178', thread: '#7d6b60', stretch: [1.06, 1.08], usual: ['doublewool', 'melton', 'flannel', 'velvet'],
      fit: [{ key: 'length', label: 'Length below the hip', min: -16, max: 12, def: -2, step: 1, unit: 'cm' }, { key: 'drop', label: 'Back longer than the front', min: 0, max: 10, def: 4, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 1.4, max: 4.5, def: 2.6, step: 0.1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 58, def: 56, step: 1, unit: 'cm' }, { key: 'collar', label: 'Collar height', min: 2, max: 6, def: 3.6, step: 0.2, unit: 'cm' }],
      build: wooljacket },
    bluecardigan: { name: 'Blue-grey fine cardigan', cloth: 'fineknit', print: 'solid', colour: '#5c6371', thread: '#4d5360', stretch: [0.96, 0.98], usual: ['fineknit', 'finerib', 'lambswool', 'jersey'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: -22, max: 10, def: -13, step: 0.5, unit: 'cm' }, { key: 'welt', label: 'Height of the welt', min: 2, max: 10, def: 6, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 26, max: 60, def: 52, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare at the wrist', min: 0, max: 3, def: 0.5, step: 0.1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 6, def: 2.6, step: 0.2, unit: 'cm' }, { key: 'band', label: 'Width of the neck band', min: 1, max: 3, def: 1.8, step: 0.1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 2.5, def: 1.1, step: 0.1, unit: 'cm' }],
      build: (b, f) => cardigan(b, f, { loose: 0.7, buttons: 8, buttonColour: '#1f1d1c', cuffs: 6 }) },
    mohairsweater: { name: 'Grey mohair sweater', cloth: 'mohair', print: 'solid', colour: '#9c9490', thread: '#8c8480', stretch: [1, 1.02], usual: ['mohair', 'lambswool', 'stockinette', 'ribknit'],
      fit: [{ key: 'length', label: 'Length below the hip', min: -16, max: 16, def: 2, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 1.8, max: 6, def: 3.6, step: 0.1, unit: 'cm' }, { key: 'full', label: 'Fullness of the sleeves', min: 0, max: 4, def: 1.6, step: 0.1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 36, max: 62, def: 60, step: 1, unit: 'cm' }, { key: 'band', label: 'Height of the neck band', min: 1.4, max: 5, def: 2.8, step: 0.2, unit: 'cm' }],
      build: mohairsweater },
    vnecksweater: { name: 'Olive V-neck sweater', cloth: 'lambswool', print: 'solid', colour: '#47453a', thread: '#38362d', stretch: [1, 1.02], usual: ['lambswool', 'fineknit', 'mohair', 'stockinette'],
      fit: [{ key: 'length', label: 'Length below the hip', min: -10, max: 16, def: 5, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 1.4, max: 5, def: 2.6, step: 0.1, unit: 'cm' }, { key: 'vee', label: 'Depth of the V', min: 8, max: 28, def: 17, step: 0.5, unit: 'cm' }, { key: 'band', label: 'Width of the neck rib', min: 1.2, max: 4, def: 2.2, step: 0.1, unit: 'cm' }, { key: 'rib', label: 'Height of the hem rib', min: 2, max: 10, def: 6, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 36, max: 62, def: 60, step: 1, unit: 'cm' }, { key: 'cuff', label: 'Height of the cuffs', min: 2, max: 10, def: 6, step: 0.5, unit: 'cm' }, { key: 'full', label: 'Fullness above the cuffs', min: 0, max: 3, def: 1, step: 0.1, unit: 'cm' }],
      build: vnecksweater },
    hikepants: { name: 'Olive and black hiking trousers', cloth: 'gabardine', print: 'solid', colour: '#6c6248', thread: '#4e4735', stretch: [1.01, 1.02], usual: ['gabardine', 'chino', 'poplin', 'denim'],
      fit: [{ key: 'length', label: 'Leg length', min: 60, max: 100, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 34, max: 62, def: 46, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.6, step: 0.1, unit: 'cm' }, { key: 'tone', label: 'Dark parts', choices: ['Black', 'Brown'], min: 0, max: 1, def: 0, step: 1 }],
      build: hikepants },
    pontepants: { name: 'Burgundy wide ponte trousers', cloth: 'ponte', print: 'solid', colour: '#4a1830', thread: '#3a1226', stretch: [0.95, 0.98], usual: ['ponte', 'jersey', 'crepe', 'fineknit'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 104, def: 103, step: 1, unit: '%' }, { key: 'hem', label: 'Leg width (round the leg)', min: 40, max: 90, def: 58, step: 1, unit: 'cm' }, { key: 'rise', label: 'Rise', min: -6, max: 6, def: -1, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 4, def: 1, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, long: true, high: true, wide: true, smooth: true, bandH: 1.6, tuck: true, even: true }) },
    boxers: { name: 'Black boxers', cloth: 'jersey', print: 'solid', colour: '#252529', thread: '#3a3a40', stretch: [0.9, 0.95], usual: ['jersey', 'tricot', 'finerib', 'fineknit'],
      fit: [{ key: 'length', label: 'Inside leg of the boxers', min: 3, max: 24, def: 9, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the hips', min: -6, max: 8, def: 2, step: 0.5, unit: 'cm' }, { key: 'pouch', label: 'Room in the front', min: 0, max: 3, def: 0.9, step: 0.1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 1.5, def: 0.5, step: 0.05, unit: 'cm' }],
      build: boxers },
    raglantee: { name: 'Cream tee, brown raglan sleeves', cloth: 'jersey', print: 'solid', colour: '#ece3cc', thread: '#d9d0ba', stretch: [0.92, 0.96], usual: ['jersey', 'finerib', 'tricot', 'ponte'],
      fit: [{ key: 'length', label: 'Length below the waist', min: -4, max: 20, def: 9, step: 0.5, unit: 'cm' }, { key: 'dip', label: 'Hem, lower in the middle', min: 0, max: 6, def: 2.6, step: 0.2, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 8, def: 3.6, step: 0.2, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2.5, def: 0.6, step: 0.05, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 24, max: 58, def: 57, step: 1, unit: 'cm' }],
      build: raglantee },
    pointelletop: { name: 'Black pointelle cardigan', cloth: 'pointelleknit', print: 'pointelle', colour: '#17171a', thread: '#101012', stretch: [0.88, 0.94], usual: ['pointelleknit', 'fineknit', 'crochet', 'finerib'],
      fit: [{ key: 'length', label: 'Length below the waist', min: -6, max: 14, def: 4, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Depth of the V', min: -4, max: 10, def: 2, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 58, def: 57, step: 1, unit: 'cm' }],
      build: pointelletop },
    halterdress: { name: 'White halter dress', cloth: 'linen', print: 'solid', colour: '#f3f0e8', thread: '#e9e5da', stretch: [1, 1], usual: ['linen', 'poplin', 'crepe'],
      fit: [{ key: 'length', label: 'Skirt length', min: 40, max: 105, def: 88, step: 1, unit: 'cm' }, { key: 'flare', label: 'Skirt flare', min: 0, max: 100, def: 55, step: 1, unit: '%' }, { key: 'ease', label: 'Ease', min: 0.6, max: 4, def: 1, step: 0.1, unit: 'cm' }],
      build: halterdress },
    metalsuit: { name: 'Pearl racer swimsuit', cloth: 'pearl', print: 'solid', colour: '#e6e8ee', thread: '#c9cdd6', stretch: [0.86, 0.94], usual: ['pearl', 'gloss', 'holofoil'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 14, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 11, step: 0.5, unit: 'cm' }, { key: 'open', label: 'Width of the back opening', min: 40, max: 100, def: 92, step: 1, unit: '%' }, { key: 'low', label: 'Opening ends below the waist', min: -4, max: 8, def: 1, step: 0.5, unit: 'cm' }],
      build: pearlracer },
    // Two two-piece sets after the owner's reference photos, without the print and the lettering on them.
    heartset: { name: 'White rib set, lace and hearts', cloth: 'finerib', print: 'solid', colour: '#f7f7f5', thread: '#e6e6e4', stretch: [0.86, 0.94], usual: ['finerib', 'tricot', 'jersey'],
      fit: [{ key: 'trim', label: 'Lace', choices: ['Pink', 'Lilac'], min: 0, max: 1, def: 0, step: 1 }, { key: 'gap', label: 'Gap in the middle', min: 1.6, max: 6, def: 3.4, step: 0.2, unit: 'cm' }, { key: 'hole', label: 'Roundness of the openings', min: 0, max: 3, def: 1.5, step: 0.1, unit: 'cm' }, { key: 'rise', label: 'Waist of the brief', min: -4, max: 6, def: 1.5, step: 0.5, unit: 'cm' }, { key: 'hips', label: 'Straps, rise over the hips', min: 0, max: 14, def: 6, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: heartset },
    neckset: { name: 'Silver two-piece, high neck', cloth: 'metallycra', print: 'solid', colour: '#dde1e8', thread: '#8d9199', stretch: [0.86, 0.94], usual: ['metallycra', 'smoothfoil', 'satinlycra', 'gloss'],
      fit: [{ key: 'low', label: 'Hem, below the under-bust', min: -1, max: 10, def: 1.5, step: 0.5, unit: 'cm' }, { key: 'collar', label: 'Height of the neck band', min: 1, max: 5.5, def: 3, step: 0.2, unit: 'cm' }, { key: 'rise', label: 'Front of the brief', min: -5, max: 8, def: 0, step: 0.5, unit: 'cm' }, { key: 'hips', label: 'Brief, rise over the hips', min: 2, max: 14, def: 8.5, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Side seam height', min: 1.5, max: 10, def: 3, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: neckset },
    bluebikini: { name: 'Ruched blue bikini', cloth: 'tricot', print: 'solid', colour: '#a9bfe8', thread: '#a9bfe8', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'cup', label: 'Cup size', min: 70, max: 135, def: 100, step: 1, unit: '%' }, { key: 'rise', label: 'Bottom rise', min: -3, max: 10, def: 1.5, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Side seam height', min: 2, max: 10, def: 2, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => bikini(b, f, { balcony: true, ruched: true }) },
    whitebottom: { name: 'White bikini bottom', cloth: 'crinkle', print: 'solid', colour: '#f5f5f2', thread: '#eeeeee', stretch: [0.8, 0.9], usual: ['crinkle', 'tricot'],
      fit: [{ key: 'rise', label: 'Bottom rise', min: -3, max: 16, def: 12, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Side seam height', min: 2, max: 10, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => bikini(b, f, { bottomOnly: true }) },
    holosuit: { name: 'Iridescent high-neck swimsuit', cloth: 'hololycra', print: 'solid', colour: '#e39ccd', thread: '#b56ea4', stretch: [0.86, 0.94], usual: ['hololycra', 'holofoil', 'pearl'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 18, def: 15, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 12, def: 1.4, step: 0.2, unit: 'cm' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 2, step: 1 }],
      build: (b, f) => rashsuit(b, { ...f, sleeve: 20 }, { plain: true, collar: true, sleeveless: true, cutIn: 0.78, neckOut: 0.6 }) },
    chainsuit: { name: 'White chain monokini', cloth: 'tricot', print: 'solid', colour: '#f6f6f3', thread: '#ebebe6', stretch: [0.86, 0.94], usual: ['tricot', 'gloss', 'crinkle'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 13, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 20, max: 90, def: 42, step: 1, unit: '%' }].filter(f => f.key !== 'waist'),   /* the waist is the chain's own: always 42 % */
      build: (b, f) => monokini(b, { ...f, waist: 42 }, { ring: true, metal: '#d9b24a', vee: true, belt: true, halter: true }) },
    goldlace: { name: 'Gold lace-up monokini', cloth: 'foil', print: 'solid', colour: '#d9ab3c', thread: '#efe6d2', stretch: [0.86, 0.94], usual: ['foil', 'holofoil', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 16, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 30, max: 90, def: 58, step: 1, unit: '%' }],
      build: (b, f) => monokini(b, f, { halter: true, plunge: true, lace: { cloth: 'tricot', colour: '#efe6d2' }, side: { cloth: 'tricot', colour: '#efe6d2' } }) },
    olivering: { name: 'Olive ring monokini', cloth: 'gloss', print: 'solid', colour: '#6c7748', thread: '#5d6740', stretch: [0.86, 0.94], usual: ['gloss', 'tricot', 'foil'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 15, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 20, max: 90, def: 30, step: 1, unit: '%' }],
      build: (b, f) => monokini(b, f, { halter: true, side: {}, hipRings: true, backBand: 1 }) },
    blackcutouts: { name: 'Black two-keyhole monokini', cloth: 'tricot', print: 'solid', colour: '#141416', thread: '#141416', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 12, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 30, max: 90, def: 66, step: 1, unit: '%' }],
      build: (b, f) => monokini(b, f, { halter: true, keyhole: 2, keyLow: 10, ring: true, ring2: true, side: {}, sideW: 2.6, backBand: 4.5 }) },
    leopardblock: { name: 'Black and leopard monokini', cloth: 'tricot', print: 'solid', colour: '#141416', thread: '#141416', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 13, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 30, max: 90, def: 62, step: 1, unit: '%' }],
      build: (b, f) => monokini(b, f, { halter: true, keyhole: true, ring: true, side: {}, sideW: 2.6, backBand: 4.5, block: { print: 'leopard', colour: '#e7c9b8' } }) },
    tricolor: { name: 'Three-colour one-shoulder swimsuit', cloth: 'tricot', print: 'solid', colour: '#27b9ea', thread: '#27b9ea', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'rise', label: 'Bottom rise', min: 0, max: 16, def: 9, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Side seam height', min: 2, max: 10, def: 6, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => panelsuit(b, f, 'tricolor') },
    blackshoulder: { name: 'Black one-shoulder swimsuit', cloth: 'crinkle', print: 'solid', colour: '#151517', thread: '#151517', stretch: [0.8, 0.9], usual: ['crinkle', 'tricot'],
      fit: [{ key: 'rise', label: 'Bottom rise', min: 0, max: 16, def: 7, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Side seam height', min: 2, max: 10, def: 4, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => panelsuit(b, f, 'shoulder') },
    crosshalter: { name: 'Cross-halter three-colour swimsuit', cloth: 'tricot', print: 'solid', colour: '#cc1f2c', thread: '#cc1f2c', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'rise', label: 'Bottom rise', min: 4, max: 18, def: 15, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Side seam height', min: 2, max: 10, def: 6, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => panelsuit(b, f, 'cross') },
    colorbands: { name: 'Colour-band swimsuit', cloth: 'gloss', print: 'solid', colour: '#16171e', thread: '#16171e', stretch: [0.86, 0.94], usual: ['gloss', 'tricot'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 18, def: 12, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 12, def: 9, step: 0.5, unit: 'cm' }],
      build: (b, f) => rashsuit(b, { ...f, sleeve: 20, zip: 0 }, { plain: true, sleeveless: true, cutIn: 0.78, neckOut: 3, front: { print: 'slantbands' }, back: { print: 'slantbands' } }) },
    hourglass: { name: 'Hourglass-stripe swimsuit', cloth: 'tricot', print: 'solid', colour: '#f7f7f4', thread: '#f7f7f4', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 18, def: 14, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 12, def: 10, step: 0.5, unit: 'cm' }],
      build: (b, f) => rashsuit(b, { ...f, sleeve: 20, zip: 0 }, { plain: true, sleeveless: true, cutIn: 0.78, neckOut: 3, front: { print: 'hourglass' }, back: { print: 'hourglass' } }) },
    sequinchains: { name: 'Sequin swimsuit with chains', cloth: 'sequin', print: 'solid', colour: '#c9ccd4', thread: '#a9adb6', stretch: [0.9, 0.95], usual: ['sequin', 'holofoil', 'foil'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 18, def: 15, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 12, def: 11, step: 0.5, unit: 'cm' }],
      build: (b, f) => rashsuit(b, { ...f, sleeve: 20, zip: 0 }, { plain: true, sleeveless: true, cutIn: 0.78, neckOut: 3, swags: true }) },
    plaidromper: { name: 'Plaid boy-leg swimsuit', cloth: 'tricot', print: 'windowplaid', colour: '#f1e9da', thread: '#f1e9da', stretch: [0.86, 0.94], usual: ['tricot'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 14, def: -2, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 8, max: 24, def: 12, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 8, max: 34, def: 30, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => swimsuit(b, { ...f, zip: 0 }, { strapW: 1.1 }) },
    neonholo: { name: 'Holographic swimsuit with neon straps', cloth: 'holofoil', print: 'solid', colour: '#d5d9e0', thread: '#d8ff1f', stretch: [0.86, 0.94], usual: ['holofoil', 'hololycra', 'foil'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 14, def: 14, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 8, max: 24, def: 21, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 8, max: 34, def: 28, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => swimsuit(b, { ...f, zip: 0 }, { strapW: 1.6, strapFab: { cloth: 'tricot', colour: '#d8ff1f' }, bind: { w: 1.8, fab: { cloth: 'tricot', colour: '#d8ff1f' } } }) },
    cherrysuit: { name: 'Cherry swimsuit', cloth: 'tricot', print: 'cherries', colour: '#a8dcf3', thread: '#a8dcf3', stretch: [0.86, 0.94], usual: ['tricot'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 14, def: 9, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 8, max: 24, def: 11, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 8, max: 34, def: 14, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => swimsuit(b, { ...f, zip: 0 }, { strapW: 3, bow: { print: 'solid', colour: '#d81e2c' }, ruffle: { w: 2.6 } }) },
    ringduo: { name: 'Two-tone ring monokini', cloth: 'tricot', print: 'solid', colour: '#f7dfba', thread: '#e6cda6', stretch: [0.86, 0.94], usual: ['tricot', 'crinkle'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 14, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 30, max: 90, def: 50, step: 1, unit: '%' }],
      build: (b, f) => monokini(b, f, { halter: true, plunge: true, ring: true, side: {}, sideW: 3, backBand: 3, blockLow: { colour: '#a8563d' } }) },
    nightsnake: { name: 'Dark snake keyhole monokini', cloth: 'holosnake', print: 'nightscales', colour: '#171c2b', thread: '#161a2c', stretch: [0.86, 0.94], usual: ['holosnake', 'hololycra', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 10, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 30, max: 90, def: 88, step: 1, unit: '%' }],
      build: (b, f) => monokini(b, f, { keyhole: true, side: {}, sideW: 3.4, backBand: 4.5 }) },
    bluewrap: { name: 'Blue cross-wrap swimsuit', cloth: 'tricot', print: 'solid', colour: '#1c36e2', thread: '#1c36e2', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'rise', label: 'Bottom rise', min: 0, max: 16, def: 11, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Side seam height', min: 2, max: 10, def: 2, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: crosswrap },
    openback: { name: 'Black open-back bodysuit', cloth: 'mattcoat', print: 'solid', colour: '#1d1d1f', thread: '#101012', stretch: [0.9, 0.95], usual: ['mattcoat', 'pu', 'vinyl', 'jersey'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 3, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'open', label: 'Width of the opening', min: 5, max: 18, def: 13, step: 0.5, unit: 'cm' }, { key: 'low', label: 'Opening ends above the waist', min: 2, max: 22, def: 9, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }],
      build: openback },
    meshzip: { name: 'Purple zip bodysuit with mesh', cloth: 'dotfoil', print: 'solid', colour: '#9676ea', thread: '#6a52b8', stretch: [0.86, 0.94], usual: ['dotfoil', 'foil', 'hololycra', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 14, def: 9, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'band', label: 'Width of the armhole bands', min: 1.5, max: 5, def: 3.2, step: 0.1, unit: 'cm' }],
      build: meshzip },
    oilracer: { name: 'Oil-film fly-back swimsuit', cloth: 'filmlycra', print: 'oilbloom', colour: '#3a2a52', thread: '#1c1a22', stretch: [0.86, 0.94], usual: ['filmlycra', 'hololycra', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 13.5, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 11, step: 0.5, unit: 'cm' }, { key: 'open', label: 'Width of the back opening', min: 40, max: 100, def: 100, step: 1, unit: '%' }, { key: 'low', label: 'Opening ends below the waist', min: -4, max: 8, def: 3, step: 0.5, unit: 'cm' }],
      build: flyback },
    pythongold: { name: 'Python swimsuit with gold binding', cloth: 'tricot', print: 'python', colour: '#b48d7b', thread: '#e6d8c6', stretch: [0.86, 0.94], usual: ['tricot', 'gloss', 'hololycra'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 16, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 3, max: 18, def: 6.5, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 4, max: 26, def: 15, step: 0.5, unit: 'cm' }],
      build: (b, f) => tanksuit(b, f, { st: { at: 0.66, x: 0.66, w: 3 }, legF: 1.5, thong: 3, squareBack: true, bind: { w: 0.6, fab: { cloth: 'foil', print: 'solid', colour: '#c9983a' }, thread: '#b98a32' } }) },
    zipgold: { name: 'Gold zip swimsuit with black binding', cloth: 'smoothfoil', print: 'solid', colour: '#d8b24a', thread: '#a8842e', stretch: [0.86, 0.94], usual: ['smoothfoil', 'foil', 'dotfoil', 'hololycra', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 7, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 4, max: 22, def: 13, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 4, max: 34, def: 25, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'down', label: 'Zip pulled down', min: 0, max: 24, def: 0, step: 0.5, unit: 'cm' }],
      build: (b, f) => tanksuit(b, f, { st: { at: 0.66, x: 0.62, w: 3.2 }, zip: true, legB: 0.9, bind: { w: 0.8, fab: { cloth: 'tricot', print: 'solid', colour: '#141416' }, thread: '#141416' } }) },
    zipsilver: { name: 'Silver zip swimsuit', cloth: 'champfoil', print: 'solid', colour: '#e8e0d4', thread: '#cfc8bd', stretch: [0.86, 0.94], usual: ['champfoil', 'dotfoil', 'hololycra', 'foil'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 18, def: 14, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 4, max: 24, def: 15, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 4, max: 34, def: 22, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'down', label: 'Zip pulled down', min: 0, max: 24, def: 7, step: 0.5, unit: 'cm' }],
      build: (b, f) => tanksuit(b, f, { st: { at: 0.7, x: 0.64, w: 3.4 }, zip: true, vee: true, legF: 1.5, legB: 1.3, bind: { w: 0.8, fab: {} }, bindNote: 'A strip of the suit\'s own cloth is folded over each raw edge by a folder on the machine and coverstitched down. It is cut a little shorter than the edge and stretched as it goes on, so the finished edge holds to the body.' }) },
    crosslace: { name: 'White lace-up swimsuit, crossed straps', cloth: 'tricot', print: 'solid', colour: '#f7f7f5', thread: '#e4e4e0', stretch: [0.86, 0.94], usual: ['tricot', 'crinkle', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 10, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'deep', label: 'Lacing starts above the waist', min: -3, max: 10, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'low', label: 'Back opens above the waist', min: -8, max: 5, def: 1.5, step: 0.5, unit: 'cm' }],
      build: crosslace },
    meshinset: { name: 'White swimsuit with mesh insets', cloth: 'tricot', print: 'solid', colour: '#f8f8f6', thread: '#e6e6e2', stretch: [0.86, 0.94], usual: ['tricot', 'crinkle', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 14, def: 9, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'band', label: 'Height of the under-bust band', min: 2, max: 7, def: 5, step: 0.5, unit: 'cm' }, { key: 'mesh', label: 'Height of the mesh strip', min: 1.5, max: 7, def: 4, step: 0.5, unit: 'cm' }, { key: 'strip', label: 'Width of the mesh at the neck', min: 1, max: 4, def: 2.6, step: 0.1, unit: 'cm' }],
      build: meshinset },
    zipkeyhole: { name: 'Black zip keyhole bodysuit', cloth: 'vinyl', print: 'solid', colour: '#0e0e10', thread: '#0e0e10', stretch: [0.9, 0.95], usual: ['vinyl', 'gloss', 'pu'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 14, step: 0.5, unit: 'cm' }, { key: 'open', label: 'Size of the opening', min: 40, max: 130, def: 100, step: 1, unit: '%' }, { key: 'back', label: 'Back depth', min: 2, max: 30, def: 4, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => cutoutsuit(b, f, { oval: true }) },
    sequinbody: { name: 'Sequin bustier bodysuit', cloth: 'sequin', print: 'solid', colour: '#c9ccd4', thread: '#141416', stretch: [0.9, 0.95], usual: ['sequin', 'holofoil', 'foil'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 15, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 30, max: 90, def: 58, step: 1, unit: '%' }],
      build: (b, f) => { const K = { cloth: 'tricot', print: 'solid', colour: '#141416' }; return monokini(b, f, { trim: K, side: K, sideW: 1.6, waistBand: 2.2, backBand: 1.6, backFab: { cloth: 'net', print: 'fishnet4', colour: '#141416' } }); } },
    lacehalter: { name: 'Heart-lace halter teddy', cloth: 'net', print: 'heartlace', colour: '#17171a', thread: '#ce1a2c', stretch: [0.8, 0.9], usual: ['net'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 15, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 30, max: 90, def: 52, step: 1, unit: '%' }],
      build: (b, f) => { const R = { cloth: 'tricot', print: 'solid', colour: '#d81e2c' }; return monokini(b, f, { halter: true, plunge: true, trim: R, side: R, sideW: 3.6, backFab: R }); } },
    redfoilbody: { name: 'Red foil and mesh bodysuit', cloth: 'foil', print: 'solid', colour: '#c2101e', thread: '#d81e2c', stretch: [0.86, 0.94], usual: ['foil', 'holofoil', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 14, def: 14, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 8, max: 24, def: 19, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 8, max: 34, def: 26, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: (b, f) => { const R = { cloth: 'tricot', print: 'solid', colour: '#d81e2c' }; return swimsuit(b, { ...f, zip: 0 }, { front: { print: 'meshswirl' }, frontPlace: true, strapW: 1.4, strapFab: R, bind: { w: 1.1, fab: R }, backFab: { cloth: 'net', print: 'fishnet4', colour: '#c81826' } }); } },
    pinkromper: { name: 'Pink net romper', cloth: 'net', print: 'diamondnet', colour: '#ff2a8d', thread: '#ff2a8d', stretch: [0.8, 0.9], usual: ['net'],
      fit: [{ key: 'length', label: 'Leg length', min: 12, max: 45, def: 22, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }],
      build: (b, f) => catsuit(b, { ...f, zip: 0 }) },
    // Six tops after the owner's reference photos: two white V-neck halters, a crossed halter, a wrap-front tee, a halter with wide bands and a bralette with a lace back.
    cablehalter: { name: 'White cable-knit halter top', cloth: 'cable', print: 'solid', colour: '#f4f2ec', thread: '#e9e6dd', stretch: [0.88, 0.94], usual: ['cable', 'crinkle', 'jersey'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: -6, max: 12, def: -2.5, step: 0.5, unit: 'cm' }, { key: 'round', label: 'Neckline, from a V to a scoop', min: 0, max: 100, def: 62, step: 1, unit: '%' }],
      build: (b, f) => vhalter(b, f, { bind: true }) },
    gatherhalter: { name: 'White gathered halter top', cloth: 'gloss', print: 'solid', colour: '#f6f4ee', thread: '#ebe8df', stretch: [0.88, 0.94], usual: ['gloss', 'tricot', 'jersey'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: -6, max: 12, def: -1, step: 0.5, unit: 'cm' }, { key: 'round', label: 'Neckline, from a V to a scoop', min: 0, max: 100, def: 12, step: 1, unit: '%' }],
      build: (b, f) => vhalter(b, f) },
    crosstop: { name: 'White crossed halter top', cloth: 'crepe', print: 'solid', colour: '#f3efe4', thread: '#e8e3d6', stretch: [0.92, 0.96], usual: ['crepe', 'crinkle', 'jersey'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: -5, max: 10, def: -1.5, step: 0.5, unit: 'cm' }, { key: 'key', label: 'Width of the keyhole', min: 1, max: 9, def: 5.6, step: 0.2, unit: 'cm' }],
      build: crosstop },
    greytee: { name: 'Grey cap-sleeve T-shirt', cloth: 'jersey', print: 'heather', colour: '#cdd1df', thread: '#a9adba', stretch: [0.9, 0.95], usual: ['jersey', 'finerib', 'tricot'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 0, max: 18, def: 11, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length, under the arm', min: 1, max: 10, def: 1.5, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Sleeve hem rise on the outside', min: 0, max: 7, def: 4, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 6, def: 2.2, step: 0.2, unit: 'cm' }, { key: 'band', label: 'Width of the neck band', min: 1, max: 3, def: 1.8, step: 0.1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 2, def: 0.6, step: 0.1, unit: 'cm' }],
      build: captee },
    overalls: { name: 'Blue denim overalls', cloth: 'denim', print: 'solid', colour: '#41659a', thread: '#c9b489', stretch: [1, 1], usual: ['denim', 'stretchdenim', 'chino'],
      fit: [{ key: 'length', label: 'Leg length', min: 60, max: 102, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg width (round the leg)', min: 40, max: 80, def: 60, step: 1, unit: 'cm' }, { key: 'rise', label: 'Waist seam, from the natural waist', min: -6, max: 3, def: -1, step: 0.5, unit: 'cm' }, { key: 'bib', label: 'Top of the bib, above the bust', min: 0, max: 12, def: 7, step: 0.5, unit: 'cm' }, { key: 'top', label: 'Width of the bib at the top', min: 14, max: 26, def: 20, step: 0.5, unit: 'cm' }, { key: 'strap', label: 'Width of the straps', min: 2, max: 5, def: 3.4, step: 0.2, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 3, def: 1.2, step: 0.1, unit: 'cm' }],
      build: overalls },
    sheerhalter: { name: 'Gold-brown see-through halter dress', cloth: 'shimmervoile', print: 'solid', colour: '#b39680', thread: '#a88d76', stretch: [1, 1], usual: ['shimmervoile', 'tulle', 'satin'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 40, max: 100, def: 86, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 0, max: 60, def: 24, step: 1, unit: '%' }, { key: 'waves', label: 'Depth of the folds', min: 0, max: 5, def: 2.4, step: 0.1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 4, max: 12, def: 7, step: 0.5, unit: 'cm' }, { key: 'key', label: 'Length of the keyhole', min: 4, max: 14, def: 9, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Depth of the armholes', min: 2, max: 14, def: 8, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back, above the waist', min: -4, max: 12, def: 2, step: 0.5, unit: 'cm' }],
      build: sheerhalter },
    tierdress: { name: 'Grey check tiered dress', cloth: 'poplin', print: 'greycheck', colour: '#8a8380', thread: '#5c5558', stretch: [1, 1], usual: ['poplin', 'linen', 'flannel'],
      fit: [{ key: 'length', label: 'Skirt length', min: 40, max: 90, def: 72, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 5, max: 40, def: 20, step: 1, unit: '%' }, { key: 'shirr', label: 'Height of the shirred waist', min: 4, max: 12, def: 9, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 0, max: 5, def: 1.5, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length, under the arm', min: 0, max: 8, def: 2, step: 0.5, unit: 'cm' }, { key: 'puff', label: 'Puff of the sleeves', min: 0.5, max: 6, def: 3, step: 0.1, unit: 'cm' }],
      build: tierdress },
    bardotdress: { name: 'Black cherry off-shoulder dress', cloth: 'crepe', print: 'darkcherries', colour: '#17181e', thread: '#101014', stretch: [0.98, 1], usual: ['crepe', 'satin', 'jersey'],
      fit: [{ key: 'fit', label: 'Close part, below the crotch', min: 0, max: 30, def: 12, step: 1, unit: 'cm' }, { key: 'close', label: 'Drawn in to the knee', min: 0, max: 14, def: 7, step: 1, unit: '%' }, { key: 'flounce', label: 'Length of the flounce', min: 20, max: 60, def: 52, step: 1, unit: 'cm' }, { key: 'slant', label: 'Slant of the hem', min: 0, max: 30, def: 20, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the flounce', min: 10, max: 70, def: 34, step: 1, unit: '%' }, { key: 'up', label: 'Neckline, above the armpit', min: 2, max: 9, def: 5.5, step: 0.5, unit: 'cm' }, { key: 'ruffle', label: 'Depth of the ruffles', min: 5, max: 14, def: 9.5, step: 0.5, unit: 'cm' }],
      build: bardotdress },
    cardigan: { name: 'Mink cropped cardigan', cloth: 'finerib', print: 'solid', colour: '#706865', thread: '#625a57', stretch: [0.92, 0.95], usual: ['finerib', 'jersey', 'ribknit'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: -8, max: 10, def: 1, step: 0.5, unit: 'cm' }, { key: 'welt', label: 'Height of the welt', min: 2, max: 12, def: 8, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 26, max: 70, def: 62, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare at the wrist', min: 0, max: 3, def: 0.8, step: 0.1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 6, def: 2.6, step: 0.2, unit: 'cm' }, { key: 'band', label: 'Width of the neck band', min: 1, max: 3, def: 2, step: 0.1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 2, def: 0.7, step: 0.1, unit: 'cm' }],
      build: cardigan },
    wraptee: { name: 'White wrap-front tee', cloth: 'jersey', print: 'solid', colour: '#f5f6f7', thread: '#e6e8ea', stretch: [0.9, 0.95], usual: ['jersey', 'tricot', 'ribknit'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: -10, max: 10, def: -2, step: 0.5, unit: 'cm' }, { key: 'cross', label: 'Crossing, above the under-bust', min: -3, max: 10, def: 1, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 10, max: 40, def: 15, step: 0.5, unit: 'cm' }, { key: 'yoke', label: 'Depth of the yoke', min: 1, max: 6, def: 2, step: 0.5, unit: 'cm' }],
      build: wraptee },
    bandhalter: { name: 'White halter top, wide bands', cloth: 'tricot', print: 'solid', colour: '#f9f9f8', thread: '#e2e2de', stretch: [0.86, 0.94], usual: ['tricot', 'crinkle', 'gloss'],
      fit: [{ key: 'neck', label: 'Neckline depth', min: 3, max: 13, def: 8, step: 0.5, unit: 'cm' }, { key: 'band', label: 'Width of the bands', min: 1, max: 3.4, def: 2.3, step: 0.1, unit: 'cm' }, { key: 'low', label: 'Hem, below the under-bust', min: 0, max: 10, def: 1.5, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back band', min: 2, max: 5, def: 3.2, step: 0.1, unit: 'cm' }],
      build: bandhalter },
    lacebralette: { name: 'Pink bralette, lace back', cloth: 'jersey', print: 'melange', colour: '#f0a9b4', thread: '#f0a0b0', stretch: [0.88, 0.94], usual: ['jersey', 'tricot'],
      fit: [{ key: 'neck', label: 'Neckline depth', min: 4, max: 16, def: 10, step: 0.5, unit: 'cm' }, { key: 'strap', label: 'Width of the straps', min: 2, max: 6, def: 3.6, step: 0.2, unit: 'cm' }, { key: 'open', label: 'Width of the back opening', min: 3, max: 16, def: 10, step: 0.5, unit: 'cm' }, { key: 'low', label: 'Hem, below the under-bust', min: 0, max: 8, def: 1.5, step: 0.5, unit: 'cm' }],
      build: lacebralette },
    ladderhalter: { name: 'White mesh-strip halter top', cloth: 'tricot', print: 'solid', colour: '#f6f6f3', thread: '#ecece8', stretch: [0.86, 0.94], usual: ['tricot', 'crinkle', 'gloss'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: 4, max: 22, def: 16, step: 0.5, unit: 'cm' }, { key: 'mesh', label: 'Width of the mesh strip', min: 1, max: 12, def: 3.5, step: 0.5, unit: 'cm' }],
      build: (b, f) => haltertop(b, f, { high: true, meshW: f.mesh }) },
    brownhalter: { name: 'Brown gathered halter top', cloth: 'jersey', print: 'solid', colour: '#4a3c36', thread: '#4a3c36', stretch: [0.9, 0.95], usual: ['jersey', 'crepe', 'tricot'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: 0, max: 20, def: 5, step: 0.5, unit: 'cm' }],
      build: (b, f) => haltertop(b, f, { high: true, gather: true, backH: 2.5 }) },
    sheervbody: { name: 'Black bodysuit with a sheer V', cloth: 'jersey', print: 'solid', colour: '#141416', thread: '#141416', stretch: [0.88, 0.94], usual: ['jersey', 'tricot'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 9, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 14, def: 4, step: 0.5, unit: 'cm' }, { key: 'vTop', label: 'Width of the V at the neck', min: 4, max: 18, def: 12.5, step: 0.5, unit: 'cm' }, { key: 'vEnd', label: 'Width of the V at the crotch', min: 0.6, max: 4, def: 1, step: 0.2, unit: 'cm' }, { key: 'ribbon', label: 'Ribbon width', min: 0, max: 2, def: 1, step: 0.1, unit: 'cm' }],
      build: (b, f) => rashsuit(b, { ...f, sleeve: 20, zip: 2 }, { plain: true, sleeveless: true, cutIn: 0.78, neckOut: 1.7, shortGusset: true, vPanel: { fab: { cloth: 'net', print: 'fishnet5', colour: '#141416' } } }) },
    crossdress: { name: 'Black cross-halter dress', cloth: 'jersey', print: 'solid', colour: '#17171a', thread: '#17171a', stretch: [1, 1], usual: ['jersey', 'crepe', 'satin'],
      fit: [{ key: 'length', label: 'Skirt length', min: 20, max: 90, def: 56, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 0.7, step: 0.1, unit: 'cm' }],
      build: (b, f) => plungedress(b, f, { cross: true }) },
    pinkgloss: { name: 'Pink glossy racer swimsuit', cloth: 'gloss', print: 'solid', colour: '#f6b6d6', thread: '#f6b6d6', stretch: [0.86, 0.94], usual: ['gloss', 'pearl', 'tricot'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 18, def: 16, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 12, def: 1.4, step: 0.2, unit: 'cm' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 2, step: 1 }],
      build: (b, f) => rashsuit(b, { ...f, sleeve: 20 }, { plain: true, collar: true, sleeveless: true, cutIn: 0.78, neckOut: 0.6 }) },
    bronzebody: { name: 'Bronze shimmer long-sleeve bodysuit', cloth: 'holodot', print: 'holodots', colour: '#b98a3e', thread: '#4a3820', stretch: [0.86, 0.94], usual: ['holodot', 'hololycra', 'dotfoil', 'sequin', 'foil'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 18, def: 15, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 13, def: 12, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }],
      build: (b, f) => rashsuit(b, { ...f, zip: 0 }, { plain: true, neckOut: 4 }) },
    flowerromper: { name: 'Floral sequin romper', cloth: 'sequinrows', print: 'embroidery', colour: '#e6a597', thread: '#d39384', stretch: [0.9, 0.95], usual: ['sequinrows', 'sequin', 'satin', 'crepe'],
      fit: [{ key: 'length', label: 'Leg length', min: 8, max: 45, def: 14, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'depth', label: 'Depth of the opening', min: 10, max: 28, def: 21, step: 0.5, unit: 'cm' }, { key: 'open', label: 'Width of the opening', min: 13, max: 20, def: 13.5, step: 0.5, unit: 'cm' }, { key: 'collar', label: 'Height of the choker', min: 1.5, max: 5, def: 2.8, step: 0.1, unit: 'cm' }],
      build: sequinromper },
    // Two black catsuits with a ladder of straps down an open back, after the owner's reference photos.
    ladderjersey: { name: 'Black catsuit, ladder back', cloth: 'jersey', print: 'solid', colour: '#131315', thread: '#131315', stretch: [0.88, 0.94], usual: ['jersey', 'tricot', 'gloss'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 99, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 18, def: 13, step: 0.5, unit: 'cm' }, { key: 'open', label: 'Width of the back opening', min: 10, max: 26, def: 21, step: 0.5, unit: 'cm' }, { key: 'rungs', label: 'Straps across the back', min: 2, max: 8, def: 5, step: 1, unit: '' }, { key: 'rung', label: 'Width of the straps', min: 1, max: 4, def: 2.3, step: 0.1, unit: 'cm' }, { key: 'ruche', label: 'Folds at ankles and wrists', min: 0, max: 24, def: 11, step: 1, unit: 'cm' }],
      build: (b, f) => ladderback(b, f, { sleeves: true }) },
    ladderwet: { name: 'Wet-look catsuit, ladder back', cloth: 'gloss', print: 'solid', colour: '#121214', thread: '#121214', stretch: [0.9, 0.95], usual: ['gloss', 'vinyl', 'foil'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 97, step: 1, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 3, max: 14, def: 7, step: 0.5, unit: 'cm' }, { key: 'open', label: 'Width of the back opening', min: 10, max: 26, def: 23, step: 0.5, unit: 'cm' }, { key: 'strap', label: 'Width of the shoulder straps', min: 2, max: 5, def: 3.4, step: 0.2, unit: 'cm' }, { key: 'rung', label: 'Width of the straps across', min: 1, max: 4, def: 2.2, step: 0.1, unit: 'cm' }],
      build: (b, f) => ladderback(b, f) },
    wetlookplaysuit: { name: 'Black wet-look halter catsuit, bare back', cloth: 'gloss', print: 'solid', colour: '#0e0e10', thread: '#0e0e10', stretch: [0.9, 0.95], usual: ['gloss', 'vinyl', 'foil'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 95, step: 1, unit: '%' }, { key: 'rise', label: 'Top of the leggings, above the hip line', min: 0, max: 8, def: 4, step: 0.5, unit: 'cm' }, { key: 'strip', label: 'Height of the strip under the V', min: 2, max: 12, def: 6, step: 0.5, unit: 'cm' }, { key: 'width', label: 'Width of the strip', min: 5, max: 12, def: 7, step: 0.5, unit: 'cm' }, { key: 'ruche', label: 'Gathered length of the back seam', min: 0, max: 24, def: 16, step: 1, unit: 'cm' }, { key: 'tie', label: 'Length of the string ends', min: 8, max: 30, def: 17, step: 1, unit: 'cm' }],
      build: halterplaysuit },
    redunitard: { name: 'Red vinyl unitard', cloth: 'vinyl', print: 'solid', colour: '#c4121c', thread: '#9c0e16', stretch: [0.9, 0.95], usual: ['vinyl', 'gloss', 'pu'],
      fit: [{ key: 'length', label: 'Leg length', min: 8, max: 100, def: 38, step: 1, unit: '%' }],
      build: (b, f) => catsuit(b, { ...f, zip: 0, sleeve: 20 }, { sleeveless: true, noCollar: true, neckF: 8.5, neckB: 13, neckOut: 2.5, cutIn: 0.67, corner: 12 }) },
    yokeunitard: { name: 'Navy and yellow swim unitard', cloth: 'tricot', print: 'solid', colour: '#1c2238', thread: '#1c2238', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'length', label: 'Leg length', min: 8, max: 100, def: 30, step: 1, unit: '%' }],
      build: (b, f) => catsuit(b, { ...f, zip: 2, sleeve: 20 }, { sleeveless: true, noCollar: true, neckF: 8.5, neckB: 9, neckOut: 2.5, cutIn: 0.67, corner: 12, shortZip: 0.3, front: { print: 'yokeblock' }, back: { print: 'yokeblock' } }) },
    goldkeyhole: { name: 'Gold ring keyhole monokini', cloth: 'gloss', print: 'solid', colour: '#c9a04a', thread: '#b08a3c', stretch: [0.86, 0.94], usual: ['gloss', 'foil', 'tricot'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 7, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 30, max: 90, def: 60, step: 1, unit: '%' }],
      build: (b, f) => monokini(b, f, { halter: true, tall: 0.85, keyhole: true, gap: 0.17, tieBack: true, split: true, ring: true, sideSeam: true }) },
    sportromper: { name: 'Black zip sports romper', cloth: 'jersey', print: 'solid', colour: '#1b1b1e', thread: '#3a3a40', stretch: [0.88, 0.94], usual: ['jersey', 'tricot'],
      fit: [{ key: 'length', label: 'Leg length', min: 8, max: 45, def: 22, step: 1, unit: '%' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 1, step: 1 }],
      build: (b, f) => catsuit(b, { ...f, sleeve: 0 }, { shortZip: 0.001, legPanels: true }) },
    vestswim: { name: 'Waistcoat swimsuit', cloth: 'tricot', print: 'solid', colour: '#5f86d8', thread: '#4d70ba', stretch: [0.86, 0.94], usual: ['tricot', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 18, def: 16, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 12, def: 1.4, step: 0.2, unit: 'cm' }],
      build: (b, f) => rashsuit(b, { ...f, sleeve: 20, zip: 2 }, { plain: true, collar: true, sleeveless: true, cutIn: 0.78, neckOut: 0.6, front: { print: 'vestsuit' }, collarFab: { colour: '#f7f7f5' } }) },

    goldleopard: { name: 'Gold leopard satin shirt', cloth: 'lame', print: 'leopard', colour: '#cf9a36', thread: '#8a6420', stretch: [1, 1], usual: ['lame', 'satin', 'crepe'],
      fit: [{ key: 'length', label: 'Length below the crotch line', min: -14, max: 12, def: 0, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.2, max: 6, def: 2.8, step: 0.1, unit: 'cm' }],
      build: shirt },
    meshtee: { name: 'Iridescent mesh T-shirt with bandeau', cloth: 'holomesh', print: 'solid', colour: '#3d1d96', thread: '#1a1426', stretch: [1, 1], usual: ['holomesh', 'tulle', 'net'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 4, max: 34, def: 24, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 40, def: 24, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 4, def: 3, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, { ...f, neck: 2 }, { v: true, boat: true, mock: true, rib: { cloth: 'jersey', print: 'solid', colour: '#141418' }, noZip: true, under: { cloth: 'tricot', print: 'solid', colour: '#141418' }, notes: { 'Overlock the raw edges': 'Mesh does not fray, but its cut edges curl. The seams are sewn and neatened in one pass on the overlock, so this pass only trims the edges true.', 'Shoulder seams': 'A narrow overlock seam with a strip of clear elastic caught in, so the shoulders of the loose mesh do not drop.', 'Set in the sleeves': 'Wide elbow-length sleeves, set in flat. The shirt is cut much wider than the body, so the shoulder seam falls down the upper arm.', 'Left side and underarm seam': 'One side is closed from hem to sleeve end in a single run.', 'Hem the skirt and sleeves': 'The hem and the sleeve ends are turned once and coverstitched in black thread, which shows as a dark line through the sheer cloth.' } }) },
    harempants: { name: 'Black wet-look harem trousers', cloth: 'vinyl', print: 'solid', colour: '#0c0c0e', thread: '#0c0c0e', stretch: [1, 1], usual: ['vinyl', 'pu', 'gloss'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 100, def: 96, step: 1, unit: '%' }, { key: 'hem', label: 'Leg width (round the leg)', min: 50, max: 110, def: 74, step: 1, unit: 'cm' }, { key: 'rise', label: 'Rise', min: -4, max: 8, def: 0, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1, max: 5, def: 2.4, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, long: true, high: true, wide: 'balloon', smooth: true }) },
    denimhearts: { name: 'Blue stretch-denim micro shorts', cloth: 'stretchdenim', print: 'solid', colour: '#5f95c8', thread: '#dbe7f3', stretch: [1, 1], usual: ['stretchdenim', 'denim', 'jersey'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 2, max: 14, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -10, max: 4, def: -7, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.5, max: 3, def: 0.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { denim: true, high: true, close: true, cuff: true, hemBind: { cloth: 'jersey', print: 'solid', colour: '#c4dbf0' }, btn2: true }) },
    holoskirt: { name: 'Clear holographic circle skirt', cloth: 'holopvc', print: 'solid', colour: '#f0dcea', thread: '#c9c4d6', stretch: [1, 1], usual: ['holopvc', 'clearpvc', 'holofoil'],
      fit: [{ key: 'length', label: 'Length below the waistband', min: 10, max: 40, def: 23, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 90, def: 70, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -12, max: 4, def: -2, step: 0.5, unit: 'cm' }],
      build: (b, f) => skirt(b, f, { waves: 10, amp: 3.2, band: 5 }) },
    holotop: { name: 'Holographic mock-neck crop top', cloth: 'hololycra', print: 'solid', colour: '#dfe3ea', thread: '#b4b8bf', stretch: [0.9, 0.95], usual: ['hololycra', 'holofoil', 'foil'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: -6, max: 14, def: 6, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 6, def: 1.2, step: 0.2, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 2, def: 0.5, step: 0.1, unit: 'cm' }],
      build: (b, f) => top(b, f, { kind: 'vest', pull: true }) },
    holoshorts: { name: 'Holographic drawstring shorts', cloth: 'hololycra', print: 'solid', colour: '#dfe3ea', thread: '#b4b8bf', stretch: [1, 1], usual: ['hololycra', 'holofoil', 'foil'],
      fit: [{ key: 'length', label: 'Inside leg of the shorts', min: 2, max: 14, def: 6, step: 0.5, unit: 'cm' }, { key: 'cut', label: 'Hem rise at the side', min: 0, max: 6, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'hem', label: 'Leg width (round the leg)', min: 56, max: 96, def: 78, step: 1, unit: 'cm' }, { key: 'rise', label: 'Waistband, from the natural waist', min: -8, max: 4, def: -4, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 1.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => trousers(b, f, { knit: true, high: true, tie: true, wide: true }) },
    seamtee: { name: 'Green exposed-seam crop tee', cloth: 'jersey', print: 'solid', colour: '#9aa76b', thread: '#b59c72', stretch: [0.88, 0.94], usual: ['jersey', 'tricot'],
      fit: [{ key: 'crop', label: 'Hem, above the waist', min: 0, max: 16, def: 7, step: 0.5, unit: 'cm' }, { key: 'point', label: 'Point of the front hem', min: 0, max: 8, def: 4, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 1, max: 16, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 2, def: 0.5, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, { ...f, length: -f.crop, neck: 2 }, { v: true, boat: true, noZip: true, hemPoint: f.point, outSeams: true, notes: { 'Overlock the raw edges': 'Rib knit curls at its cut edges, so the pieces are handled as little as possible and go straight to the overlock.', 'Shoulder seams': 'A narrow overlock seam with a strip of clear elastic caught in, so the shoulders do not stretch out of shape.', 'Set in the sleeves': 'Short cap sleeves, set in flat.', 'Left side and underarm seam': 'One side is closed from hem to sleeve end in a single run.', 'Hem the skirt and sleeves': 'Hem, sleeve ends and neckline are finished with a rolled edge in the contrast thread, stretched as it is sewn so that it ripples: the lettuce edge. Here the edge is drawn plain.' } }) },
    meshtop: { name: 'Teal mesh top with bandeau', cloth: 'tulle', print: 'solid', colour: '#128a96', thread: '#0f7480', stretch: [0.85, 0.92], usual: ['tulle', 'net'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 4, max: 30, def: 16, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 66, def: 64, step: 1, unit: 'cm' }, { key: 'bell', label: 'Flare at the cuff', min: 0, max: 10, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 2, def: 0.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, { ...f, neck: 2 }, { v: true, boat: true, mock: true, noZip: true, bell: f.bell, bellLast: 11, under: { cloth: 'tricot', print: 'solid', colour: '#0f7f8c' }, notes: { 'Overlock the raw edges': 'Mesh does not fray, but its cut edges curl. The seams are sewn and neatened in one pass on the overlock, so this pass only trims the edges true.', 'Shoulder seams': 'A narrow overlock seam with a strip of clear elastic caught in, so the shoulders do not stretch out of shape.', 'Set in the sleeves': 'Long close sleeves that flare at the wrist, set in flat.', 'Left side and underarm seam': 'One side is closed from hem to wrist in a single run.', 'Hem the skirt and sleeves': 'The hem and the cuffs are finished with a rolled edge, stretched as it is sewn so that it ripples: the lettuce edge. Here the edge is drawn plain.' } }) },
    coatvinyl: { name: 'Long black vinyl coat', cloth: 'vinyl', print: 'solid', colour: '#0b0b0d', thread: '#0b0b0d', stretch: [1, 1], usual: ['vinyl', 'pu', 'leather'],
      fit: [{ key: 'chest', label: 'Chest', choices: ['Plain', 'Stitched panels'], min: 0, max: 1, def: 0, step: 1 }, { key: 'zipEnd', label: 'End of the zip, below the hips', min: -12, max: 50, def: 2, step: 1, unit: 'cm' }, { key: 'length', label: 'Length, below the waist', min: 20, max: 100, def: 86, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 80, def: 42, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { uni: { front: 'zip', zipTo: b.y.hip - f.zipEnd, panels: !!(f.chest | 0), flare: f.flare / 100 } }) },
    coatbutton: { name: 'Long black buttoned coat', cloth: 'crepe', print: 'solid', colour: '#151517', thread: '#151517', stretch: [1, 1], usual: ['crepe', 'chino', 'flannel'],
      fit: [{ key: 'length', label: 'Length, below the waist', min: 20, max: 100, def: 92, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 80, def: 45, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 2, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { uni: { front: 'buttons', buttons: { n: 13, cols: 1, q0: b.y.neck - 3, q1: b.y.hip - 4, r: 0.55, style: 'dark' }, closed: true, flare: f.flare / 100 } }) },
    coatdouble: { name: 'Double-breasted vinyl coat', cloth: 'vinyl', print: 'solid', colour: '#0b0b0d', thread: '#0b0b0d', stretch: [1, 1], usual: ['vinyl', 'pu', 'leather'],
      fit: [{ key: 'length', label: 'Length, below the waist', min: 20, max: 100, def: 36, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 80, def: 40, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 2, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { uni: { front: 'buttons', buttons: { n: 4, cols: 2, q0: b.y.bust + 2, q1: b.y.hip - 6, r: 0.95, style: 'steel', gap: 4.6 }, closed: true, flare: f.flare / 100 } }) },
    raincoat: { name: 'Clear raincoat', cloth: 'clearpvc', print: 'solid', colour: '#e9f0f4', thread: '#17171a', stretch: [1, 1], usual: ['clearpvc'],
      fit: [{ key: 'length', label: 'Length, below the waist', min: 20, max: 100, def: 56, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 80, def: 32, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 3, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { uni: { front: 'buttons', buttons: { n: 3, cols: 2, q0: b.y.bust + 1, q1: b.y.hip - 12, r: 0.8, style: 'dark', gap: 4.6 }, hood: true, belt: 2.6, flare: f.flare / 100, dark: { cloth: 'pu', print: 'solid', colour: '#17171a' } } }) },
    prisonorange: { name: 'Orange prison coverall', cloth: 'chino', print: 'solid', colour: '#f0691c', thread: '#d2581a', stretch: [1, 1], usual: ['chino', 'poplin', 'linen'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 100, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 40, max: 76, def: 54, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 4, max: 18, def: 7, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 5, def: 3, step: 0.1, unit: 'cm' }],
      build: (b, f) => tailoredsuit(b, f, { plain: true }) },
    convictstripe: { name: 'Black-and-white striped jacket and trousers', cloth: 'chino', print: 'bandstripe', colour: '#2b2d36', thread: '#2b2d36', stretch: [1, 1], usual: ['chino', 'flannel', 'denim'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg width (round the leg)', min: 44, max: 90, def: 58, step: 1, unit: 'cm' }, { key: 'jacket', label: 'Jacket length, below the waist', min: 8, max: 30, def: 20, step: 1, unit: 'cm' }, { key: 'ease', label: 'Jacket ease', min: 1.4, max: 5, def: 3.2, step: 0.1, unit: 'cm' }],
      build: stripesuit },
    tickstripesuit: { name: 'Blue ticking-stripe jacket and trousers', cloth: 'chino', print: 'tickstripe', colour: '#5d76a6', thread: '#5d76a6', stretch: [1, 1], usual: ['chino', 'linen', 'poplin'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg width (round the leg)', min: 44, max: 90, def: 58, step: 1, unit: 'cm' }, { key: 'jacket', label: 'Jacket length, below the waist', min: 8, max: 30, def: 20, step: 1, unit: 'cm' }, { key: 'ease', label: 'Jacket ease', min: 1.4, max: 5, def: 3.2, step: 0.1, unit: 'cm' }],
      build: stripesuit },
    stripedress: { name: 'Striped prison dress', cloth: 'chino', print: 'bandstripe', colour: '#3a3b42', thread: '#3a3b42', stretch: [1, 1], usual: ['chino', 'flannel', 'poplin'],
      fit: [{ key: 'length', label: 'Skirt length', min: 30, max: 90, def: 66, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 50, def: 12, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 5, def: 2.4, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { uni: { front: 'buttons', buttons: { n: 9, cols: 1, q0: b.y.neck - 3.5, q1: b.y.waist - f.length + 8, r: 0.7, style: 'dark' }, flare: f.flare / 100 } }) },
    crewnavy: { name: 'Navy crew suit', cloth: 'jersey', print: 'solid', colour: '#1a2438', thread: '#1a2438', stretch: [0.9, 0.95], usual: ['jersey', 'tricot', 'gloss'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 97, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 2, step: 1 }],
      build: (b, f) => catsuit(b, f, { neckF: 0.4, shortZip: true }) },
    crewgrey: { name: 'Grey crew jacket and trousers', cloth: 'chino', print: 'solid', colour: '#8c9590', thread: '#7b847f', stretch: [1, 1], usual: ['chino', 'crepe', 'flannel'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 97, step: 1, unit: '%' }, { key: 'jacket', label: 'Jacket length, below the waist', min: 8, max: 30, def: 19, step: 1, unit: 'cm' }, { key: 'ease', label: 'Jacket ease', min: 1.4, max: 4, def: 2.2, step: 0.1, unit: 'cm' }, { key: 'pads', label: 'Shoulder pads', min: 0, max: 4, def: 2.2, step: 0.1, unit: 'cm' }],
      build: crewsuit },
    uniformbelt: { name: 'White belted uniform dress', cloth: 'chino', print: 'solid', colour: '#eeeeea', thread: '#dcdcd6', stretch: [1, 1], usual: ['chino', 'crepe', 'poplin'],
      fit: [{ key: 'length', label: 'Skirt length', min: 20, max: 60, def: 32, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 0.9, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { uni: { front: 'zip', epaulettes: 5, belt: 3, tapes: 2, dark: { cloth: 'pu', print: 'solid', colour: '#17171a' } } }) },
    uniformcoat: { name: 'White officer coat dress', cloth: 'chino', print: 'solid', colour: '#f4f4f1', thread: '#e2e2dc', stretch: [1, 1], usual: ['chino', 'crepe', 'poplin'],
      fit: [{ key: 'length', label: 'Skirt length', min: 20, max: 60, def: 36, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 50, def: 30, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 1.3, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { uni: { front: 'buttons', epaulettes: 2.8, tapes: 1, flare: f.flare / 100, patch: { cloth: 'chino', print: 'solid', colour: '#b3202a' }, dark: { cloth: 'chino', print: 'solid', colour: '#17171a' } } }) },
    // Two biker jackets after the owner's reference photos, both worn open.
    gothjacket: { name: 'Black faux leather jacket, buckled straps and laced cuffs', cloth: 'pu', print: 'solid', colour: '#151517', thread: '#0c0c0e', stretch: [1, 1], usual: ['pu', 'nappa', 'leather', 'vinyl'],
      fit: [{ key: 'length', label: 'Length, below the waist', min: 2, max: 16, def: 7, step: 0.5, unit: 'cm' }, { key: 'point', label: 'Point of the front hem', min: 0, max: 8, def: 4, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 64, def: 60, step: 1, unit: 'cm' }, { key: 'bell', label: 'Flare of the cuffs', min: 0, max: 9, def: 6.5, step: 0.5, unit: 'cm' }, { key: 'pads', label: 'Shoulder pads', min: 0, max: 3, def: 1.8, step: 0.1, unit: 'cm' }, { key: 'collar', label: 'Collar height', min: 2, max: 6, def: 4.2, step: 0.2, unit: 'cm' }, { key: 'cross', label: 'Slant of the crossed straps', min: 0, max: 120, def: 95, step: 1, unit: '%' }, { key: 'lace', label: 'Length of the cord ends', min: 5, max: 28, def: 16, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 1.1, step: 0.1, unit: 'cm' }],
      build: gothjacket },
    bikerjacket: { name: 'Black biker jacket, laced sides', cloth: 'leather', print: 'solid', colour: '#19191b', thread: '#3d3d41', stretch: [1, 1], usual: ['leather', 'nappa'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 4, max: 26, def: 13, step: 1, unit: 'cm' }, { key: 'tail', label: 'How much lower the back hangs', min: 0, max: 10, def: 5, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'open', label: 'How far it hangs open', min: 0, max: 14, def: 5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.2, max: 4, def: 2.2, step: 0.1, unit: 'cm' }],
      build: bikerjacket },
    riderjacket: { name: 'Brown-black rider jacket, round pocket', cloth: 'leather', print: 'solid', colour: '#1f1b1b', thread: '#4a3a30', stretch: [1, 1], usual: ['leather', 'nappa'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 4, max: 26, def: 13, step: 1, unit: 'cm' }, { key: 'tail', label: 'How much lower the back hangs', min: 0, max: 10, def: 7, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'open', label: 'How far it hangs open', min: 0, max: 14, def: 0.5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.2, max: 4, def: 2.2, step: 0.1, unit: 'cm' }],
      build: (b, f) => bikerjacket(b, f, { two: true }) },
    zipjacket: { name: 'Red zip jacket, metal-mesh shoulders', cloth: 'nappa', print: 'solid', colour: '#a8292b', thread: '#701418', stretch: [1, 1], usual: ['nappa', 'leather'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 4, max: 26, def: 15, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'ruche', label: 'How much longer the sleeves are cut', min: 10, max: 60, def: 45, step: 5, unit: '%' }, { key: 'collar', label: 'Collar height', min: 4, max: 9, def: 7, step: 0.5, unit: 'cm' }, { key: 'open', label: 'How far it hangs open', min: 0, max: 16, def: 7, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.2, max: 4, def: 2, step: 0.1, unit: 'cm' }],
      build: zipjacket },
    riderpants: { name: 'Black leather rider trousers', cloth: 'nappa', print: 'solid', colour: '#1d1b1a', thread: '#3f3a36', stretch: [1, 1], usual: ['nappa', 'leather', 'pu'],
      fit: [{ key: 'length', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 24, max: 46, def: 33, step: 1, unit: 'cm' }, { key: 'zip', label: 'Ankle zip', min: 8, max: 26, def: 19, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 0.8, step: 0.1, unit: 'cm' }],
      build: riderpants },
    // A jacket and trousers after the owner's reference photos, as two garments: a fitted crocodile-embossed leather
    // jacket (stand collar open in a deep V, three buttons, three-quarter sleeves) and low-rise bootcut leather trousers.
    crocjacket: { name: 'Red-brown crocodile leather jacket', cloth: 'croc', print: 'solid', colour: '#a82f43', thread: '#9c3346', stretch: [1, 1], usual: ['croc', 'snakeskin', 'leather'],
      fit: [{ key: 'length', label: 'Length below the waist', min: 6, max: 30, def: 17, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 60, def: 29, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 1.1, step: 0.1, unit: 'cm' }],
      build: (b, f) => { const g = qipao(b, f, { uni: { front: 'buttons', vneck: 22, vw: 0.4, vk: [4.6], seamLean: 0.2, seamAt: 24.1, seamSh: 0.6, flare: 0.05, princess: true, backSeams: true, backSlit: { q: [b.y.neck - 27, b.y.neck - 7.5], gap: 0.7 }, cuffs: 5.5, collarH: 6.5, buttons: { n: 3, cols: 1, qs: [lerp(b.y.neck - 18.2, b.y.bust - 6, 0.32), b.y.bust - 6, b.y.waist - 2], r: 0.95, style: 'red' } } });   /* the top button sits a little below the point of the V */
        g.ops = g.ops.filter(q => q.seam !== 'edge');   /* leather is not overlocked: there is no step for neatening raw edges */
        const cl = g.pieces.find(q => q.id === 'collar'); if (cl) cl.name = 'Stand collar';
        const op = g.ops.find(q => /collar/i.test(q.name)); if (op) { op.caught = [...(op.caught || []), 'collar.l', 'collar.r']; op.note = (op.note || '') + ' The collar stands round the back and sides of the neck; at the front its two ends run down into the edges of the V, where the front facings shut them in.'; }
        return g; } },
    leatherpants: { name: 'Red leather bootcut trousers', cloth: 'nappa', print: 'solid', colour: '#701a2b', thread: '#5a1522', stretch: [1, 1], usual: ['nappa', 'leather', 'pu'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 104, def: 101, step: 1, unit: '%' }, { key: 'flare', label: 'Flare at the hem', min: 0, max: 10, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Rise', min: -3, max: 8, def: 2, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 1, step: 0.1, unit: 'cm' }],
      build: (b, f) => { const g = trousers(b, f, { low: true, close: true, long: true, bell: true }); g.trims = (g.trims || []).map(t => t.type === 'button' ? { ...t, style: 'dark' } : t);
        /* leather is not overlocked: it does not fray, and an overlocked seam cannot be opened flat. Every seam is a plain lockstitch, opened and held down. */
        g.ops = g.ops.filter(q => q.seam !== 'edge');   /* and there is no step for neatening raw edges */
        for (const q of g.ops) if (/^(overlock[34]|safety5)$/.test(q.machine || '') && q.seam === 'superimposed') { q.machine = 'lock'; q.note = 'A plain lockstitched seam with a longer stitch (3 to 3.5 mm): every needle hole in leather is permanent, and holes too close together tear like a perforation. The seam is opened flat and its allowances are glued or topstitched down; leather does not fray, so nothing is overlocked.'; }
        return g; } },
    // The jacket and the trousers worn together. Each is built by its own entry above; the trousers keep their smooth
    // leather, and their pieces are named apart from the jacket's.
    // After the owner's reference photos: a black leather costume (a short jacket with its collar worn up over red, and slim
    // trousers with piped seams, also as one set), a gold lamé jacket with a rhinestone shawl collar, and a coral tie-dye henley.
    costumejacket: { name: 'Black leather jacket, collar up over red', cloth: 'nappa', print: 'solid', colour: '#151517', thread: '#2c2c31', stretch: [1, 1], usual: ['nappa', 'leather', 'pu'],
      fit: [{ key: 'band', label: 'Depth of the waistband', min: 3, max: 8, def: 5, step: 0.5, unit: 'cm' }, { key: 'collar', label: 'Height of the collar, worn up', min: 5, max: 11, def: 8, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 3, def: 1.6, step: 0.1, unit: 'cm' }],
      build: costumejacket },
    costumepants: { name: 'Black leather trousers, piped seams', cloth: 'nappa', print: 'solid', colour: '#151517', thread: '#2c2c31', stretch: [1, 1], usual: ['nappa', 'leather', 'pu'],
      fit: [{ key: 'length', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 30, max: 50, def: 38, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 1.2, step: 0.1, unit: 'cm' }],
      build: costumepants },
    leathercostume: { name: 'Black leather jacket and trousers', cloth: 'nappa', print: 'solid', colour: '#151517', thread: '#2c2c31', stretch: [1, 1], usual: ['nappa', 'leather', 'pu'],
      fit: [{ key: 'band', label: 'Depth of the waistband', min: 3, max: 8, def: 5, step: 0.5, unit: 'cm' }, { key: 'collar', label: 'Height of the collar, worn up', min: 5, max: 11, def: 8, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Jacket ease', min: 0.8, max: 3, def: 1.6, step: 0.1, unit: 'cm' },
        { key: 'leg', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 30, max: 50, def: 38, step: 1, unit: 'cm' }, { key: 'legEase', label: 'Trouser ease', min: 0.6, max: 3, def: 1.2, step: 0.1, unit: 'cm' }],
      build: leathercostume },
    goldlame: { name: 'Gold lamé jacket, rhinestone shawl collar', cloth: 'lame', print: 'solid', colour: '#d8b453', thread: '#a8862f', stretch: [1, 1], usual: ['lame', 'smoothfoil', 'foil'],
      fit: [{ key: 'length', label: 'Length below the hip', min: 0, max: 25, def: 12, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 66, def: 60, step: 1, unit: 'cm' }, { key: 'lapel', label: 'Width of the shawl', min: 4, max: 12, def: 8, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1, max: 3.5, def: 2, step: 0.1, unit: 'cm' }],
      build: goldlame },
    tiedyehenley: { name: 'Salmon-pink tie-dye henley', cloth: 'jersey', print: 'tiedye', colour: '#eda39b', thread: '#c98179', stretch: [0.92, 0.96], usual: ['jersey', 'finerib', 'tricot'],
      fit: [{ key: 'length', label: 'Length below the hip', min: -8, max: 10, def: 2, step: 0.5, unit: 'cm' }, { key: 'placket', label: 'Depth of the placket', min: 8, max: 20, def: 14, step: 0.5, unit: 'cm' }, { key: 'open', label: 'Buttons left open', min: 0, max: 3, def: 2, step: 1 }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 66, def: 62, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 1.2, step: 0.1, unit: 'cm' }],
      build: tiedyehenley },
    // After the owner's photos: a black vinyl lace-up halter on a sheer mesh body, a lace band at the waist and long hanging panels.
    meshlace: { name: 'Black vinyl lace-up halter body, mesh panels', cloth: 'tulle', print: 'solid', colour: '#0a0a0c', thread: '#0e0e10', stretch: [0.9, 0.95], usual: ['tulle', 'net', 'holomesh'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 6, max: 24, def: 22, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 2, max: 20, def: 4, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'panel', label: 'Panels, below the knee', min: -10, max: 30, def: 14, step: 1, unit: 'cm' }, { key: 'width', label: 'Width of the panels', min: 10, max: 30, def: 18, step: 1, unit: 'cm' }],
      build: meshlace },
    crocsuit: { name: 'Crocodile jacket with leather trousers', cloth: 'croc', print: 'solid', colour: '#a82f43', thread: '#9c3346', stretch: [1, 1], usual: ['croc', 'snakeskin', 'leather'],
      fit: [{ key: 'length', label: 'Jacket length below the waist', min: 6, max: 30, def: 17, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 60, def: 29, step: 1, unit: 'cm' }, { key: 'ease', label: 'Jacket ease', min: 0.6, max: 3, def: 1.1, step: 0.1, unit: 'cm' },
        { key: 'leg', label: 'Leg length', min: 70, max: 104, def: 101, step: 1, unit: '%' }, { key: 'flare', label: 'Flare at the hem', min: 0, max: 10, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Rise', min: -3, max: 8, def: 2, step: 0.5, unit: 'cm' }, { key: 'legEase', label: 'Trouser ease', min: 0.6, max: 3, def: 1, step: 0.1, unit: 'cm' }],
      build: (b, f) => { const G = SF.GARMENTS, top = G.crocjacket.build(b, { length: f.length, sleeve: f.sleeve, ease: f.ease }), low = G.leatherpants.build(b, { length: f.leg, flare: f.flare, rise: f.rise, ease: f.legEase });
        for (const p of low.pieces) { p.fab = { cloth: 'nappa', colour: '#701a2b', ...(p.fab || {}) }; if (!/^Trouser/.test(p.name)) p.name = 'Trouser ' + p.name.toLowerCase(); }
        for (const q of low.ops) q.name = /trouser|leg|waistband|fly|rise/i.test(q.name) ? q.name : q.name + ' (trousers)';
        /* the jacket hangs outside the trousers: its pieces and buttons stand a little further off the body */
        const OUT = 2.6; for (const p of top.pieces) if (/^(front|back|placket|slit)/.test(p.id)) p.layer = (p.layer || 0) + OUT;
        for (const t of top.trims || []) if (t.pos && t.n) t.pos = t.pos.map((v, i) => v + t.n[i] * OUT * 0.28);
        for (const q of top.ops) q.name = q.name === 'Hem the skirt and sleeves' ? 'Hem the jacket and sleeves' : q.name === 'Overlock the raw edges' ? 'Overlock the raw edges (jacket)' : q.name;
        return { pieces: [...low.pieces, ...top.pieces], trims: [...(low.trims || []), ...(top.trims || [])], ops: [...low.ops, ...top.ops], legs: low.legs }; } },
    // A patrol uniform after the owner's reference photos: dark navy shirt and trousers, with no badge, belt or shoes.
    patrol: { name: 'Navy patrol uniform', cloth: 'chino', print: 'solid', colour: '#2c3759', thread: '#465282', stretch: [1, 1], usual: ['chino', 'crepe', 'poplin'],
      fit: [{ key: 'length', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 30, max: 56, def: 42, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1, max: 4, def: 1.5, step: 0.1, unit: 'cm' }],
      build: patrol },
    redmonokini: { name: 'Red keyhole monokini', cloth: 'foil', print: 'solid', colour: '#d3202b', thread: '#b01a24', stretch: [0.86, 0.94], usual: ['foil', 'holofoil', 'gloss'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 13, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'waist', label: 'Width of the strip at the waist', min: 30, max: 90, def: 62, step: 1, unit: '%' }],
      build: (b, f) => monokini(b, f, { keyhole: true, bow: true, chainStraps: true }) },
    pinkvinyl: { name: 'Pink vinyl dress', cloth: 'vinyl', print: 'solid', colour: '#f39bc4', thread: '#d77fa9', stretch: [0.92, 0.96], usual: ['vinyl', 'gloss', 'pu'],
      fit: [{ key: 'length', label: 'Skirt length', min: 20, max: 60, def: 34, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 13, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.5, step: 0.1, unit: 'cm' }],
      build: (b, f) => dress(b, { ...f, flare: 0 }, { tight: true, strap: 2.8 }) },
    thedress: { name: 'The Dress', cloth: 'thedress', print: 'tiers', colour: '#2b40bf', thread: '#16171c', stretch: [0.94, 0.97], usual: ['thedress', 'jersey', 'crepe'],
      fit: [{ key: 'length', label: 'Skirt length', min: 30, max: 70, def: 50, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 16, def: 7, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => dress(b, { ...f, flare: 0 }, { tight: true, strap: 4.6, lace: { print: 'lace', colour: '#15161b' } }) },
    plungehalterbody: { name: 'Black vinyl plunge halter bodysuit', cloth: 'vinyl', print: 'solid', colour: '#0c0c0e', thread: '#0c0c0e', stretch: [0.9, 0.95], usual: ['vinyl', 'gloss', 'pu'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: 0, max: 18, def: 14, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back panel, above the waist', min: 2, max: 16, def: 9, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: halterbody },
    cameljumpsuit: { name: 'Camel twill belted jumpsuit, pointed collar', cloth: 'chino', print: 'solid', colour: '#b98a55', thread: '#9c7344', stretch: [1, 1], usual: ['chino', 'crepe', 'linen'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 100, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 40, max: 76, def: 60, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 4, max: 18, def: 12, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.3, step: 0.1, unit: 'cm' }],
      build: tailoredsuit },
    // After the owner's reference photo of three 1970s catalogue outfits: a rust corduroy jumpsuit and two shirtwaist dresses
    cordjumpsuit: { name: 'Rust corduroy jumpsuit, plaid cuffs and belt', cloth: 'corduroy', print: 'solid', colour: '#8a3f3a', thread: '#6e302c', stretch: [1.02, 1.03], usual: ['corduroy', 'chino', 'denim', 'flannel'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 104, def: 102, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 44, max: 100, def: 78, step: 1, unit: 'cm' }, { key: 'neck', label: 'Depth of the V', min: 14, max: 26, def: 19.5, step: 0.5, unit: 'cm' }, { key: 'collar', label: 'Collar points', min: 8, max: 15, def: 11.3, step: 0.1, unit: 'cm' }, { key: 'revers', label: 'Revers', min: 2, max: 6, def: 4, step: 0.1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.4, step: 0.1, unit: 'cm' }],
      build: cordjumpsuit },
    plaidshirtdress: { name: 'Plaid shirtwaist dress, corduroy yoke', cloth: 'flannel', print: 'plaid70', colour: '#c4b58d', thread: '#8e7c5a', stretch: [1, 1], usual: ['flannel', 'poplin', 'linen', 'chino'],
      fit: [{ key: 'length', label: 'Length below the crotch line', min: 20, max: 64, def: 46, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 50, def: 24, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 40, def: 25, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 5, def: 1.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => shirtwaist(b, f, { trim: RUST_CORD, band: true, buttons: 7, btnTo: y => y.waist - 4, cuff: 3.5 }) },
    cordshirtdress: { name: 'Rust corduroy shirtwaist dress, plaid belt', cloth: 'corduroy', print: 'solid', colour: '#8a3f3a', thread: '#6e302c', stretch: [1.02, 1.03], usual: ['corduroy', 'chino', 'denim', 'velvet'],
      fit: [{ key: 'length', label: 'Length below the crotch line', min: 20, max: 64, def: 48, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 50, def: 26, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 40, def: 31, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 5, def: 1.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => shirtwaist(b, f, { belt: PLAID70, brass: true, zipPocket: true, welts: PLAID70, buttons: 10, btnTo: y => y.waist - 24, cuff: 5 }) },
    // after the owner's photos of a 1980s quilted work vest
    navyworkvest: { name: 'Navy quilted work vest', cloth: 'channelquilt', print: 'solid', colour: '#1f2a44', thread: '#1a2238', stretch: [1, 1], usual: ['channelquilt', 'quilt', 'ripstop', 'canvas'],
      fit: [{ key: 'length', label: 'Hem, below the hip', min: -6, max: 14, def: 3, step: 0.5, unit: 'cm' }, { key: 'drop', label: 'Back hangs below the front', min: 0, max: 16, def: 6, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 2, max: 6, def: 3.4, step: 0.1, unit: 'cm' }, { key: 'arm', label: 'Armhole, below the armpit', min: 2, max: 12, def: 6, step: 0.5, unit: 'cm' }, { key: 'pocket', label: 'Pockets, above the hem', min: 3, max: 16, def: 8, step: 0.5, unit: 'cm' }],
      build: workvest },
    discosuit: { name: 'Copper sequin plunge jumpsuit', cloth: 'sequin', print: 'solid', colour: '#e8892c', thread: '#b0601a', stretch: [0.92, 0.96], usual: ['sequin', 'foil', 'smoothfoil', 'holofoil'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 100, def: 100, step: 1, unit: '%' }, { key: 'flare', label: 'Flare at the hem', min: 0, max: 14, def: 8, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'bell', label: 'Sleeve flare', min: 0, max: 8, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'points', label: 'Sleeve points', min: 0, max: 20, def: 13, step: 0.5, unit: 'cm' }, { key: 'plunge', label: 'V, from under the bust to the waist', min: 0, max: 80, def: 35, step: 1, unit: '%' }, { key: 'border', label: 'Border width', min: 2, max: 7, def: 4.5, step: 0.5, unit: 'cm' }, { key: 'choker', label: 'Choker height', min: 1.5, max: 5, def: 3, step: 0.5, unit: 'cm' }],
      build: discosuit },
    emeraldsequinsuit: { name: 'Emerald sequin cross-halter jumpsuit', cloth: 'sequin', print: 'solid', colour: '#0e6a4c', thread: '#0b4f39', stretch: [0.92, 0.96], usual: ['sequin', 'foil', 'tricot'],
      fit: [{ key: 'length', label: 'Leg length', min: 70, max: 100, def: 100, step: 1, unit: '%' }, { key: 'flare', label: 'Flare at the hem', min: 0, max: 14, def: 8, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back, above the waist', min: 1, max: 10, def: 5, step: 0.5, unit: 'cm' }],
      build: sequinsuit },
    racersuit: { name: 'Racer-back swimsuit', cloth: 'gloss', print: 'solid', colour: '#16171b', thread: '#6d7077', stretch: [0.86, 0.94], usual: ['gloss', 'tricot', 'vinyl'],
      fit: [{ key: 'leg', label: 'Leg cut height', min: -2, max: 16, def: 10, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 7, step: 0.5, unit: 'cm' }, { key: 'open', label: 'Width of the back opening', min: 40, max: 100, def: 94, step: 1, unit: '%' }, { key: 'low', label: 'Opening ends below the waist', min: -4, max: 8, def: 1, step: 0.5, unit: 'cm' }],
      build: racersuit },
    polkadotbikini: { name: 'Yellow polka-dot halter bikini', cloth: 'tricot', print: 'dots', colour: '#f2c230', thread: '#f2c230', stretch: [0.86, 0.94], usual: ['tricot'],
      fit: [{ key: 'cup', label: 'Cup size', min: 70, max: 135, def: 100, step: 1, unit: '%' }, { key: 'rise', label: 'Bottom rise', min: -3, max: 10, def: 2, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Side seam height', min: 2, max: 10, def: 4, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: bikini },
    crochetbikini: { name: 'Light blue crochet bikini', cloth: 'cottoncrochet', print: 'crochetflower', colour: '#7fd0d2', thread: '#7fd0d2', stretch: [0.92, 0.96], usual: ['cottoncrochet', 'crochet'],
      fit: [{ key: 'cup', label: 'Cup size', min: 70, max: 135, def: 104, step: 1, unit: '%' }, { key: 'rise', label: 'Bottom rise, at the middle', min: -3, max: 10, def: 0, step: 0.5, unit: 'cm' }, { key: 'high', label: 'Sides above the middle', min: 0, max: 14, def: 9, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Side height', min: 2, max: 10, def: 2, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
      build: crochetbikini },
    // Famous outfits whose cloth is the point, in cloths of their own: rubber, foam, film, puckered and two-tone suiting, rayon, tartan, fluorescent polyester.
    latexsuit: { name: 'Black latex catsuit', cloth: 'latex', print: 'solid', colour: '#0c0c0e', thread: '#101012', stretch: [0.88, 0.94], usual: ['latex', 'vinyl', 'gloss'],
      fit: [{ key: 'length', label: 'Leg length', min: 55, max: 100, def: 98, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 2, step: 1 }],
      build: catsuit },
    wetsuit: { name: 'Black neoprene wetsuit', cloth: 'neoprene', print: 'solid', colour: '#17181b', thread: '#2a2a2e', stretch: [0.94, 0.97], usual: ['neoprene', 'tricot', 'latex'],
      fit: [{ key: 'length', label: 'Leg length', min: 40, max: 100, def: 96, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 68, step: 1, unit: 'cm' }, { key: 'zip', label: 'Zip', choices: ['None', 'Front', 'Back'], min: 0, max: 2, def: 2, step: 1 }],
      build: catsuit },
    mylarcoat: { name: 'Silver Mylar raincoat', cloth: 'mylar', print: 'solid', colour: '#d4d7dc', thread: '#9da1a8', stretch: [1, 1], usual: ['mylar', 'clearpvc', 'vinyl'],
      fit: [{ key: 'length', label: 'Length, below the waist', min: 20, max: 100, def: 60, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 80, def: 34, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 3, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { uni: { front: 'buttons', buttons: { n: 3, cols: 2, q0: b.y.bust + 1, q1: b.y.hip - 12, r: 0.8, style: 'steel', gap: 4.6 }, hood: true, belt: 2.6, flare: f.flare / 100, dark: { cloth: 'vinyl', print: 'solid', colour: '#c9ccd2' } } }) },
    seersuckersuit: { name: 'Blue seersucker suit', cloth: 'seersucker', print: 'seerstripe', colour: '#6f8fc4', thread: '#f2f2f2', stretch: [1, 1], usual: ['seersucker', 'linen', 'poplin', 'chino'],
      fit: [{ key: 'jacket', label: 'Jacket, below the hip', min: -6, max: 14, def: 4, step: 1, unit: 'cm' }, { key: 'button', label: 'Where the lapels begin, from the bust', min: -16, max: 4, def: -9, step: 0.5, unit: 'cm' }, { key: 'lapel', label: 'Width of the lapels', min: 4, max: 11, def: 7.5, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 64, def: 61, step: 1, unit: 'cm' }, { key: 'length', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 34, max: 60, def: 46, step: 1, unit: 'cm' }],
      build: (b, f) => loungesuit(b, f, { buttons: 2 }) },
    tonicsuit: { name: 'Two-tone tonic suit', cloth: 'tonic', print: 'solid', colour: '#2b3550', thread: '#2c3348', stretch: [1, 1], usual: ['tonic', 'gabardine', 'melton'],
      fit: [{ key: 'jacket', label: 'Jacket, below the hip', min: -6, max: 14, def: 0, step: 1, unit: 'cm' }, { key: 'button', label: 'Where the lapels begin, from the bust', min: -16, max: 4, def: -4, step: 0.5, unit: 'cm' }, { key: 'lapel', label: 'Width of the lapels', min: 4, max: 11, def: 5, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 64, def: 61, step: 1, unit: 'cm' }, { key: 'length', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 34, max: 60, def: 38, step: 1, unit: 'cm' }],
      build: (b, f) => loungesuit(b, f, { buttons: 3, bstep: 7.5 }) },
    alohashirt: { name: 'Hibiscus aloha shirt', cloth: 'rayon', print: 'hibiscus', colour: '#1f3f6e', thread: '#f2f2f2', stretch: [1, 1], usual: ['rayon', 'poplin', 'crepe', 'linen'],
      fit: [{ key: 'length', label: 'Length below the crotch line', min: -14, max: 12, def: -6, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 24, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.2, max: 8, def: 4.5, step: 0.1, unit: 'cm' }],
      build: shirt },
    kilt: { name: 'Red tartan kilt', cloth: 'gabardine', print: 'tartan', colour: '#a3192b', thread: '#7a1220', stretch: [1, 1], usual: ['gabardine', 'flannel', 'melton'],
      fit: [{ key: 'length', label: 'Length below the yoke', min: 30, max: 60, def: 48, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 60, def: 22, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -8, max: 5, def: 2, step: 0.5, unit: 'cm' }],
      build: (b, f) => skirt(b, f, { pleats: 40, band: 6 }) },
    hivisjacket: { name: 'Hi-vis bomber jacket', cloth: 'hivis', print: 'hivistape', colour: '#d7f21c', thread: '#b8d400', stretch: [1, 1], usual: ['hivis', 'quilt', 'chino'],
      fit: [{ key: 'crop', label: 'Hem, from just below the waist', min: -14, max: 12, def: -10, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 25, max: 66, def: 62, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.4, max: 6, def: 4, step: 0.1, unit: 'cm' }],
      build: bomber },
    // Famous dresses whose cloth is the point: permanent pleats, pleated silk, a sheer net set with crystals, bias chiffon, feathers, linked metal discs.
    pleatsdress: { name: 'Red micro-pleated dress', cloth: 'micropleat', print: 'solid', colour: '#c8322e', thread: '#a5241f', stretch: [0.94, 0.97], usual: ['micropleat', 'jersey', 'crepe'],
      fit: [{ key: 'length', label: 'Skirt length', min: 30, max: 95, def: 64, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 4, max: 20, def: 6, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 5, def: 2.4, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { v: true, boat: true, noZip: true }) },
    delphosgown: { name: 'Pleated silk column gown', cloth: 'delphos', print: 'solid', colour: '#c9b38a', thread: '#b09a72', stretch: [0.96, 0.98], usual: ['delphos', 'silksatin', 'micropleat'],
      fit: [{ key: 'length', label: 'Skirt length', min: 60, max: 112, def: 100, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 30, def: 12, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 4, max: 20, def: 7, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 5, def: 2.8, step: 0.1, unit: 'cm' }],
      build: (b, f) => qipao(b, f, { v: true, boat: true, noZip: true }) },
    crystalgown: { name: 'Crystal-covered sheer gown', cloth: 'crystalnet', print: 'solid', colour: '#d8bfa6', thread: '#d9c3ad', stretch: [0.96, 0.98], usual: ['crystalnet', 'tulle', 'sequin'],
      fit: [{ key: 'length', label: 'Skirt length', min: 40, max: 110, def: 100, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 12, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => dress(b, { ...f, flare: 0 }, { tight: true, strap: 1.1 }) },
    chiffondress: { name: 'Black chiffon off-shoulder dress', cloth: 'chiffon', print: 'solid', colour: '#111114', thread: '#101014', stretch: [1, 1], usual: ['chiffon', 'crepe', 'silksatin'],
      fit: [{ key: 'fit', label: 'Close part, below the crotch', min: 0, max: 30, def: 6, step: 1, unit: 'cm' }, { key: 'close', label: 'Drawn in to the knee', min: 0, max: 14, def: 4, step: 1, unit: '%' }, { key: 'flounce', label: 'Length of the flounce', min: 20, max: 60, def: 26, step: 1, unit: 'cm' }, { key: 'slant', label: 'Slant of the hem', min: 0, max: 30, def: 14, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the flounce', min: 10, max: 70, def: 40, step: 1, unit: '%' }, { key: 'up', label: 'Neckline, above the armpit', min: 2, max: 9, def: 4, step: 0.5, unit: 'cm' }, { key: 'ruffle', label: 'Depth of the ruffles', min: 5, max: 14, def: 7, step: 0.5, unit: 'cm' }],
      build: (b, f) => bardotdress(b, f, { lace: {}, frill: {} }) },
    featherdress: { name: 'White feather dress', cloth: 'feathers', print: 'solid', colour: '#f3efe6', thread: '#f2f0ea', stretch: [0.96, 0.98], usual: ['feathers', 'softtulle', 'minkfur'],
      fit: [{ key: 'length', label: 'Skirt length', min: 20, max: 80, def: 40, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 10, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => dress(b, { ...f, flare: 30 }, { strap: 1.1 }) },
    discdress: { name: 'Silver linked-disc mini dress', cloth: 'discs', print: 'solid', colour: '#d3d6dc', thread: '#aeb2b9', stretch: [1, 1], usual: ['discs', 'chainmail', 'ringmesh'],
      fit: [{ key: 'length', label: 'Skirt length', min: 20, max: 70, def: 30, step: 1, unit: 'cm' }, { key: 'flare', label: 'Skirt flare', min: 0, max: 100, def: 8, step: 1, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 10, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => dress(b, f, { strap: 1.1 }) },
    // Famous jackets in cloths of their own: velvet, bouclé tweed, sheepskin, waxed cotton; and a black dress held together with safety pins.
    smokingjacket: { name: 'Velvet smoking jacket, satin shawl collar', cloth: 'silkvelvet', print: 'solid', colour: '#5a1424', thread: '#3e0d18', stretch: [1, 1], usual: ['silkvelvet', 'velvet', 'melton'],
      fit: [{ key: 'length', label: 'Length below the hip', min: 0, max: 25, def: 10, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 66, def: 60, step: 1, unit: 'cm' }, { key: 'lapel', label: 'Width of the shawl', min: 4, max: 12, def: 7, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1, max: 3.5, def: 2, step: 0.1, unit: 'cm' }],
      build: (b, f) => goldlame(b, f, { facing: { cloth: 'silksatin', print: 'solid', colour: '#141416' }, studs: false, button: '#16161a', note: 'Velvet has a pile that lies one way: every piece is cut with it running down, and the seams are pressed on a needle board, or the pile is crushed flat.' }) },
    bouclesuit: { name: 'Pink bouclé suit', cloth: 'boucle', print: 'tweedmix', colour: '#e3a1b4', thread: '#d68ca1', stretch: [1, 1], usual: ['boucle', 'melton', 'flannel'],
      fit: [{ key: 'jacket', label: 'Jacket, below the hip', min: -8, max: 8, def: -2, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 14, def: 5, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 64, def: 56, step: 1, unit: 'cm' }, { key: 'ease', label: 'Jacket ease', min: 1.5, max: 5, def: 2.6, step: 0.1, unit: 'cm' }, { key: 'length', label: 'Skirt, below the band', min: 30, max: 70, def: 50, step: 1, unit: 'cm' }],
      build: bouclesuit },
    flyingjacket: { name: 'Sheepskin flying jacket', cloth: 'suede', print: 'solid', colour: '#6b4128', thread: '#4a2c1a', stretch: [1, 1], usual: ['suede', 'leather', 'nappa'],
      fit: [{ key: 'jacket', label: 'Hem, below the hip', min: -4, max: 10, def: 0, step: 1, unit: 'cm' }, { key: 'button', label: 'Where the lapels begin, from the bust', min: -10, max: 8, def: 2, step: 0.5, unit: 'cm' }, { key: 'lapel', label: 'Width of the collar', min: 6, max: 14, def: 10, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 66, def: 62, step: 1, unit: 'cm' }],
      build: (b, f) => furcollarcoat(b, { flare: 2, button: f.button, lapel: f.lapel, sleeve: f.sleeve }, { yHem: Math.min(b.y.hip - f.jacket, b.y.waist - 21) /* below the pocket welts */, collar: { cloth: 'shearling', print: 'solid', colour: '#d9c6a2' }, buttons: 3, bstep: 9, vent: 0.1, what: 'jacket', furNote: 'Sheepskin, worn with the wool outside: the skin side is sewn to the neck of the jacket and the wool is combed out of the seam.' }) },
    waxjacket: { name: 'Waxed cotton field jacket', cloth: 'waxcotton', print: 'solid', colour: '#4a4a2e', thread: '#3a3a24', stretch: [1, 1], usual: ['waxcotton', 'chino', 'gabardine'],
      fit: [{ key: 'jacket', label: 'Hem, below the hip', min: -6, max: 16, def: 6, step: 1, unit: 'cm' }, { key: 'button', label: 'Where the lapels begin, from the bust', min: -6, max: 10, def: 5, step: 0.5, unit: 'cm' }, { key: 'lapel', label: 'Width of the collar', min: 4, max: 10, def: 6, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 66, def: 62, step: 1, unit: 'cm' }],
      build: (b, f) => furcollarcoat(b, { flare: 3, button: f.button, lapel: f.lapel, sleeve: f.sleeve }, { yHem: b.y.hip - f.jacket, collar: { cloth: 'corduroy', print: 'solid', colour: '#5a3a22' }, collarName: 'Corduroy collar', buttons: 4, bstep: 9, vent: 16, what: 'jacket', furNote: 'An upper collar of brown corduroy over the waxed cotton. Waxed cotton is sewn with a long stitch and a sharp needle, and never pressed: the iron melts the wax.' }) },
    pindress: { name: 'Black dress held with gold safety pins', cloth: 'crepe', print: 'solid', colour: '#0c0c0e', thread: '#0e0e10', stretch: [1, 1], usual: ['crepe', 'silksatin', 'jersey'],
      fit: [{ key: 'length', label: 'Skirt length', min: 24, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 14, def: 9, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.3, max: 3, def: 0.6, step: 0.1, unit: 'cm' }],
      build: (b, f) => slipdress(b, f, { open: true, pins: 7 }) },
  };
  // Garments made as others are, in cloths, prints and colours the list had few of: green, purple, brown and teal; towelling,
  // fleece, ripstop, canvas, chambray, taffeta, organza, angora, lurex, crushed velvet, tweed; houndstooth, buffalo check,
  // Breton stripes, argyle, damask, gingham, camouflage, zebra. like(base, o): the base garment with o's fields, its fit
  // with the defaults in o.defs and without the keys in o.drop.
  {
    const G = SF.GARMENTS, like = (base, { defs = {}, drop = [], ...o }) => ({ ...G[base], ...o, fit: G[base].fit.filter(f => !drop.includes(f.key)).map(f => f.key in defs ? { ...f, def: defs[f.key] } : f) });
    const jacket = (b, f, o) => furcollarcoat(b, { flare: 2, button: f.button, lapel: f.lapel, sleeve: f.sleeve }, { yHem: b.y.hip - f.jacket, collar: null, vent: 20, what: 'jacket', ...o });
    Object.assign(G, {
      ginghambikini: like('polkadotbikini', { name: 'Green gingham bikini', cloth: 'tricot', print: 'gingham', colour: '#3f8a4f', thread: '#3f8a4f', usual: ['tricot', 'crinkle', 'poplin'] }),
      velvetleggings: like('heatherleggings', { name: 'Purple crushed-velvet leggings', cloth: 'crushedvelvet', print: 'solid', colour: '#5b2a7a', thread: '#3c1d52', usual: ['crushedvelvet', 'velvet', 'jersey'] }),
      terryromper: like('sportromper', { name: 'Teal terry-towelling romper', cloth: 'terry', print: 'solid', colour: '#2f8f8a', thread: '#2a7d79', stretch: [0.97, 0.99], usual: ['terry', 'jersey', 'sweat'] }),
      fleecehoodie: like('hoodie', { name: 'Forest-green fleece half-zip', cloth: 'fleece', print: 'solid', colour: '#2f5a34', thread: '#2a4e2e', usual: ['fleece', 'sweat', 'terry'] }),
      houndstoothcoat: like('furcollarcoat', { name: 'Brown houndstooth coat', cloth: 'melton', print: 'houndstooth', colour: '#4a3324', thread: '#3a281c', usual: ['melton', 'doublewool', 'herringbone'], drop: ['fur'], defs: { length: 18, flare: 6 }, build: (b, f) => furcollarcoat(b, f, { collar: null }) }),
      tweedjacket: like('waxjacket', { name: 'Brown herringbone tweed jacket', cloth: 'herringbone', print: 'solid', colour: '#5e5040', thread: '#5b4a36', usual: ['herringbone', 'melton', 'flannel'], defs: { jacket: 4, button: -4, lapel: 6.5 }, build: (b, f) => jacket(b, f, { buttons: 3, bstep: 9 }) }),
      chambrayshirt: like('stripedshirt', { name: 'Chambray work shirt', cloth: 'chambray', print: 'chambray', colour: '#34588f', thread: '#e9e6df', usual: ['chambray', 'denim', 'oxford'] }),
      oxfordshirt: like('stripedshirt', { name: 'Pale pink oxford shirt', cloth: 'oxford', print: 'solid', colour: '#ecbcc4', thread: '#f2f2f2', usual: ['oxford', 'poplin', 'chambray'] }),
      flannelshirt: like('stripedshirt', { name: 'Green buffalo-check flannel shirt', cloth: 'flannel', print: 'buffalo', colour: '#2f6b3a', thread: '#1d1d1f', usual: ['flannel', 'poplin', 'oxford'], defs: { ease: 3.4 } }),
      organzablouse: like('stripedshirt', { name: 'Mint organza blouse', cloth: 'organza', print: 'solid', colour: '#a8dcc8', thread: '#9fd6c4', usual: ['organza', 'chiffon', 'voile'] }),
      bretontop: { name: 'Navy and white Breton top', cloth: 'jersey', print: 'breton', colour: '#1d2a55', thread: '#1d2a55', stretch: [0.94, 0.97], usual: ['jersey', 'fineknit', 'lambswool'],
        fit: [{ key: 'length', label: 'Length below the waist', min: 10, max: 40, def: 22, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 20, max: 60, def: 54, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 3, max: 14, def: 5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 5, def: 2.2, step: 0.1, unit: 'cm' }],
        build: (b, f) => qipao(b, f, { v: true, boat: true, noZip: true }) },
      argylesweater: like('vnecksweater', { name: 'Purple argyle sweater', cloth: 'lambswool', print: 'argyle', colour: '#5a3a78', thread: '#4a2f63', usual: ['lambswool', 'fineknit', 'mohair'] }),
      camocargo: like('cargopants', { name: 'Camouflage cargo trousers', cloth: 'chino', print: 'camo', colour: '#5d6b3f', thread: '#4a5432', usual: ['chino', 'poplin', 'canvas'] }),
      zebramonokini: like('redmonokini', { name: 'Zebra monokini', cloth: 'tricot', print: 'zebra', colour: '#f1ede4', thread: '#1a1a1a', usual: ['tricot', 'satinlycra', 'gloss'] }),
      taffetaskirt: { name: 'Purple shot-taffeta skirt', cloth: 'taffeta', print: 'solid', colour: '#6a2f86', thread: '#5a2c6e', stretch: [1, 1], usual: ['taffeta', 'silksatin', 'satin'],
        fit: [{ key: 'length', label: 'Length below the yoke', min: 20, max: 60, def: 46, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 40, def: 36, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -6, max: 4, def: 1, step: 0.5, unit: 'cm' }],
        build: (b, f) => skirt(b, f, { waves: 9, band: 6 }) },
      ripstopanorak: like('mylarcoat', { name: 'Teal ripstop anorak', cloth: 'ripstop', print: 'solid', colour: '#1f7f88', thread: '#14545b', usual: ['ripstop', 'quilt', 'coated'], defs: { length: 24, flare: 10, ease: 3.4 }, build: (b, f) => qipao(b, f, { uni: { front: 'zip', hood: true, flare: f.flare / 100 } }) }),
      lurextights: like('fishnets', { name: 'Purple lurex tights', cloth: 'lurex', print: 'solid', colour: '#6a3a86', thread: '#6a3a86', usual: ['lurex', 'spandex', 'tulle'], drop: ['net'], build: (b, f) => hosiery(b, f, { tights: true }) }),
      canvasoveralls: like('overalls', { name: 'Brown duck-canvas overalls', cloth: 'canvas', print: 'solid', colour: '#7a5130', thread: '#d9a74a', usual: ['canvas', 'denim', 'chino'] }),
      // Hi-vis and emergency uniforms: fluorescent cloth and reflective tape for road and railway workers, firefighters, paramedics and traffic officers.
      hivisvest: { name: 'Yellow hi-vis vest', cloth: 'hivis', print: 'solid', colour: '#d7f21c', thread: '#b8d400', stretch: [1, 1], usual: ['hivis', 'ripstop', 'chino'],
        fit: [{ key: 'crop', label: 'Hem, below the waist', min: -24, max: -6, def: -16, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 14, def: 5, step: 0.2, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 2, max: 9, def: 6, step: 0.1, unit: 'cm' }],
        build: hivisvest },
      hivisparka: { name: 'Orange hi-vis parka with a hood', cloth: 'hivis', print: 'solid', colour: '#ff6a1c', thread: '#d9541a', stretch: [1, 1], usual: ['hivis', 'ripstop', 'quilt'],
        fit: [{ key: 'length', label: 'Length, below the waist', min: 16, max: 60, def: 30, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 40, def: 8, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 66, def: 62, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 2, max: 6, def: 4, step: 0.1, unit: 'cm' }],
        build: (b, f) => hivisCoat(b, f, { hood: true, flare: f.flare / 100 }) },
      paramedicjacket: { name: "Paramedic's jacket, yellow and green", cloth: 'hivis', print: 'solid', colour: '#dcf21e', thread: '#1d5236', stretch: [1, 1], usual: ['hivis', 'ripstop', 'gabardine'],
        fit: [{ key: 'length', label: 'Length, below the waist', min: 10, max: 40, def: 22, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 66, def: 62, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.5, max: 6, def: 3.4, step: 0.1, unit: 'cm' }],
        build: paramedicjacket },
      checkbandjacket: { name: "Traffic officer's hi-vis jacket with a check band", cloth: 'hivis', print: 'solid', colour: '#dcf21e', thread: '#b8d400', stretch: [1, 1], usual: ['hivis', 'ripstop', 'gabardine'],
        fit: [{ key: 'length', label: 'Length, below the waist', min: 10, max: 40, def: 22, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 66, def: 62, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.5, max: 6, def: 3.4, step: 0.1, unit: 'cm' }],
        build: checkbandjacket },
      turnoutcoat: { name: "Firefighter's turnout coat", cloth: 'canvas', print: 'solid', colour: '#b8955a', thread: '#8c6e3e', stretch: [1, 1], usual: ['canvas', 'chino', 'coated'],
        fit: [{ key: 'length', label: 'Length, below the waist', min: 20, max: 50, def: 34, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 56, max: 66, def: 63, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 3, max: 8, def: 4, step: 0.1, unit: 'cm' }],
        build: turnoutcoat },
      turnoutpants: { name: "Firefighter's turnout trousers with braces", cloth: 'canvas', print: 'solid', colour: '#b8955a', thread: '#8c6e3e', stretch: [1, 1], usual: ['canvas', 'chino', 'coated'],
        fit: [{ key: 'length', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 44, max: 72, def: 58, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 2, max: 7, def: 4, step: 0.1, unit: 'cm' }],
        build: turnoutpants },
      hivistrousers: { name: 'Orange hi-vis work trousers', cloth: 'hivis', print: 'solid', colour: '#ff6a1c', thread: '#d9541a', stretch: [1, 1], usual: ['hivis', 'chino', 'canvas'],
        fit: [{ key: 'length', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 36, max: 60, def: 46, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.5, max: 5, def: 2.5, step: 0.1, unit: 'cm' }],
        build: hivistrousers },
      hiviscoverall: like('prisonorange', { name: 'Orange hi-vis railway coverall', cloth: 'hivis', colour: '#ff6a1c', thread: '#d9541a', usual: ['hivis', 'chino', 'canvas'], build: hiviscoverall }),
      hivisbib: like('overalls', { name: 'Yellow hi-vis bib overalls', cloth: 'hivis', colour: '#d7f21c', thread: '#b8d400', usual: ['hivis', 'canvas', 'denim'], build: hivisbib }),
      hivishoodie: like('hoodie', { name: 'Neon orange hi-vis hoodie', colour: '#ff5a14', thread: '#d9481a', build: hivishoodie }),
      // Miami, the 1980s: pastel linen, jackets with pushed-up sleeves over T-shirts, camp-collar and aloha shirts, a high-cut swimsuit.
      whitesuittee: { name: 'White linen suit over a pink T-shirt, sleeves pushed up', cloth: 'linen', print: 'solid', colour: '#f3f1ea', thread: '#e4e1d6', stretch: [1, 1], usual: ['linen', 'crepe', 'poplin'],
        fit: [{ key: 'jacket', label: 'Jacket, below the hip', min: -6, max: 14, def: 6, step: 1, unit: 'cm' }, { key: 'button', label: 'Where the lapels begin, from the bust', min: -16, max: 4, def: -12, step: 0.5, unit: 'cm' }, { key: 'lapel', label: 'Width of the lapels', min: 4, max: 11, def: 8.5, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 64, def: 61, step: 1, unit: 'cm' }, { key: 'length', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 34, max: 60, def: 46, step: 1, unit: 'cm' }],
        build: suitovertee },
      lilacblazer: { name: 'Lilac linen blazer, sleeves pushed up', cloth: 'linen', print: 'solid', colour: '#c7b3de', thread: '#b5a0cc', stretch: [1, 1], usual: ['linen', 'crepe', 'gabardine'],
        fit: [{ key: 'jacket', label: 'Jacket, below the hip', min: -6, max: 14, def: 6, step: 1, unit: 'cm' }, { key: 'button', label: 'Where the lapels begin, from the bust', min: -16, max: 4, def: -12, step: 0.5, unit: 'cm' }, { key: 'lapel', label: 'Width of the lapels', min: 4, max: 11, def: 8.5, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 64, def: 61, step: 1, unit: 'cm' }],
        build: pushedjacket },
      pastelpinktee: like('greytee', { name: 'Pastel pink T-shirt', print: 'solid', colour: '#f6a9c4', thread: '#e894b1', defs: { sleeve: 6, length: 15, ease: 1 } }),
      minttrousers: { name: 'High-waisted mint linen trousers', cloth: 'linen', print: 'solid', colour: '#b5e3cf', thread: '#a1d2bd', stretch: [1, 1], usual: ['linen', 'crepe', 'chino'],
        fit: [{ key: 'length', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 36, max: 64, def: 50, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1, max: 5, def: 2.4, step: 0.1, unit: 'cm' }],
        build: linentrousers },
      campshirt: like('alohashirt', { name: 'Turquoise camp-collar shirt', print: 'solid', colour: '#3cc3c0', thread: '#33aeab' }),
      pinkaloha: like('alohashirt', { name: 'Pink hibiscus aloha shirt', colour: '#f07aa8', thread: '#f2f2f2' }),
      neonswimsuit: like('redtankswimsuit', { name: 'Neon pink high-cut swimsuit', colour: '#ff2e8f', thread: '#ff2e8f', defs: { leg: 13, neck: 12 } }),
      pinkjumpsuit: like('cameljumpsuit', { name: 'Pale pink belted crepe jumpsuit', cloth: 'crepe', colour: '#f2c4cf', thread: '#e2adba', usual: ['crepe', 'linen', 'chino'] }),
      whiteshorts: like('chinoshorts', { name: 'White linen shorts', cloth: 'linen', colour: '#f3f1ea', thread: '#e4e1d6', usual: ['linen', 'chino', 'poplin'], defs: { length: 14, flare: 20 } }),
      // More uniforms: hospital, airline, armed forces, motor racing, kitchen, sport and security.
      scrubs: { name: 'Teal hospital scrubs', cloth: 'poplin', print: 'solid', colour: '#2f8f8a', thread: '#287a76', stretch: [1, 1], usual: ['poplin', 'chino', 'jersey'],
        fit: [{ key: 'length', label: 'Length of the tunic, below the waist', min: 10, max: 34, def: 22, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 6, max: 30, def: 11, step: 1, unit: 'cm' }, { key: 'neck', label: 'Depth of the V', min: 6, max: 22, def: 14, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 2, max: 6, def: 2.6, step: 0.1, unit: 'cm' }, { key: 'hem', label: 'Leg opening', min: 36, max: 60, def: 46, step: 1, unit: 'cm' }],
        build: scrubs },
      labcoat: { name: "Doctor's white lab coat", cloth: 'chino', print: 'solid', colour: '#f6f6f3', thread: '#e4e4de', stretch: [1, 1], usual: ['chino', 'poplin', 'linen'],
        fit: [{ key: 'length', label: 'Length, below the waist', min: 40, max: 80, def: 58, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 66, def: 62, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 2, max: 6, def: 3.4, step: 0.1, unit: 'cm' }],
        build: labcoat },
      pilotjacket: { name: "Airline captain's jacket, four gold rings", cloth: 'gabardine', print: 'solid', colour: '#1c2340', thread: '#151a30', stretch: [1, 1], usual: ['gabardine', 'melton', 'chino'],
        fit: [{ key: 'length', label: 'Length, below the waist', min: 14, max: 34, def: 22, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 66, def: 62, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1, max: 4, def: 2, step: 0.1, unit: 'cm' }, { key: 'rings', label: 'Gold rings (rank)', min: 1, max: 4, def: 4, step: 1, unit: '' }],
        build: pilotjacket },
      flightsuit: like('prisonorange', { name: 'Sage-green flight suit', cloth: 'chino', colour: '#6b7556', thread: '#57603f', usual: ['chino', 'ripstop', 'canvas'] }),
      pitcrewsuit: like('prisonorange', { name: 'Red pit crew coverall with white bands', colour: '#c8161d', thread: '#a51219', usual: ['chino', 'ripstop', 'canvas'], build: pitcrewsuit }),
      camouniform: like('patrol', { name: 'Camouflage combat uniform', print: 'camo', colour: '#5d6b3f', thread: '#4a5432', usual: ['chino', 'ripstop', 'canvas'] }),
      nursedress: { name: "Nurse's pale blue uniform dress", cloth: 'poplin', print: 'solid', colour: '#a8c6e4', thread: '#8fb0d2', stretch: [1, 1], usual: ['poplin', 'chino', 'crepe'],
        fit: [{ key: 'length', label: 'Skirt length', min: 30, max: 60, def: 44, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 40, def: 16, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 6, max: 30, def: 12, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 3, def: 1.6, step: 0.1, unit: 'cm' }],
        build: (b, f) => qipao(b, f, { uni: { front: 'buttons', flare: f.flare / 100, collarH: 3.5 } }) },
      securitybomber: like('hivisjacket', { name: 'Black security bomber with silver tape', cloth: 'nylontaffeta', colour: '#17171a', thread: '#17171a', usual: ['nylontaffeta', 'quilt', 'hivis'] }),
      refereeshirt: like('stripedshirt', { name: 'Black-and-white striped referee shirt', print: 'refstripe', colour: '#141416', thread: '#141416', usual: ['poplin', 'jersey', 'oxford'], defs: { sleeve: 24, length: -4 } }),
      cheftrousers: { name: 'Houndstooth chef trousers', cloth: 'chino', print: 'houndstooth', colour: '#18181a', thread: '#18181a', stretch: [1, 1], usual: ['chino', 'poplin', 'canvas'],
        fit: [{ key: 'length', label: 'Leg length', min: 80, max: 104, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 36, max: 60, def: 44, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 2, max: 6, def: 3.6, step: 0.1, unit: 'cm' }],
        build: cheftrousers },
      angoracardigan: like('cardigan', { name: 'Lilac angora cardigan', cloth: 'angora', print: 'solid', colour: '#b9a3d6', thread: '#a58fc4', usual: ['angora', 'mohair', 'finerib'] }),
      // More of the 1980s: a double-breasted blazer with padded shoulders, an unstructured pastel linen suit, and the trousers of a shell suit.
      powerblazer: { ...G.waxjacket, name: 'Fuchsia power-shoulder blazer', cloth: 'gabardine', print: 'solid', colour: '#c2187a', thread: '#a3145f', usual: ['gabardine', 'melton', 'crepe', 'flannel'],
        fit: [...G.waxjacket.fit.map(f => ({ ...f, def: ({ jacket: 10, button: -13, lapel: 9, sleeve: 60 })[f.key], ...(f.key === 'button' ? { min: -18 } : {}), ...(f.key === 'lapel' ? { label: 'Width of the lapels', max: 12 } : {}) })), { key: 'pads', label: 'Shoulder pads', min: 0, max: 5, def: 3.6, step: 0.1, unit: 'cm' }],
        build: (b, f) => { const g = furcollarcoat(b, { flare: 1, button: f.button, lapel: f.lapel, sleeve: f.sleeve }, { yHem: b.y.hip - f.jacket, collar: null, vent: 14, what: 'jacket', buttons: 2, bstep: 9, cols: 2, lap: 5, pads: f.pads, padOut: 0.07, button: '#d9b45a' }); const sh = g.ops.find(q => q.name === 'Shoulder seams'); sh.note = 'Eased a little at the back and taped. A thick pad of layered wadding is sewn in along each shoulder seam, reaching out past the shoulder point: it lifts the shoulder line nearly level and squares its end.'; sh.parts = [{ name: 'Shoulder pad', n: 2, w: 24, h: 14 }]; return g; } },
      stirruppants: like('heatherleggings', { name: 'Black stirrup pants', cloth: 'ponte', print: 'solid', colour: '#1b1b20', thread: '#1b1b20', stretch: [0.95, 0.98], usual: ['ponte', 'jersey', 'spandex', 'crushedvelvet'], defs: { length: 100, ease: 0.6 }, drop: ['length'],
        build: (b, f) => { const g = trousers(b, { ...f, length: 100 }, { knit: true, high: true, close: true, long: true, stirrup: true }); g.ops.push({ name: 'Sew on the stirrups', machine: 'cover', seam: 'topstitch', lay: true, parts: [{ name: 'Stirrup strap, elastic in a casing', n: 2, w: 6, h: 18 }], note: 'A strap of the cloth with elastic inside is sewn across the bottom of each leg, from the inside of the ankle to the outside. It goes under the arch of the foot, inside the shoe, and holds the leg taut down to the ankle, which is what gives stirrup pants their line.' }); return g; } }),
      varsityjacket: like('greytrackjacket', { name: 'Red varsity jacket, cream leather sleeves', cloth: 'melton', print: 'solid', colour: '#8f1a26', thread: '#6d131c', stretch: [1, 1], usual: ['melton', 'doublewool', 'flannel', 'satin'], drop: ['band'], defs: { ease: 3, collar: 4.5, length: 2 }, build: varsity }),
      slouchsweat: like('mohairsweater', { name: 'Grey cut-neck slouchy sweatshirt', cloth: 'sweat', print: 'melange', colour: '#a4a7ae', thread: '#8f9299', stretch: [1.06, 1.1], usual: ['sweat', 'jersey', 'terry', 'fleece'], drop: ['band'], defs: { length: 4, ease: 4.6, full: 2.4, sleeve: 60 },
        build: (b, f) => { const g = mohairsweater(b, f, { neck: 7.5, neckB: 2.6, nk: 8.5, raw: true, hemRib: 6, cuff: 6, close: true, ribAs: { cloth: 'ribknit', print: 'melange' } }); for (const q of g.ops) { if (q.name === 'Shoulder seams') q.note = 'Sweatshirt fleece is cut from the roll and overlocked with four threads, a seam that stretches with the knit.'; if (q.name === 'Continue the body over the shoulder') q.note = 'The shoulder is dropped well down the arm, as on a sweatshirt a size or two too big. On the flat pattern this part is a piece of its own.'; if (q.name === 'Link on the ribs') { q.name = 'Sew on the ribs'; q.note = 'Deep ribs at the hem and the wrists, folded double and stretched on: they are shorter than the edges they finish, so the body and the sleeves blouse over them.'; } } return g; } }),
      aerobicsset: { name: 'Pink aerobics leotard, blue tights, leg warmers and sweatbands', cloth: 'spandex', print: 'solid', colour: '#ec2f8c', thread: '#d0207a', stretch: [0.86, 0.94], usual: ['spandex', 'gloss', 'tricot', 'satinlycra'],
        fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 16, def: 12, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 8, max: 24, def: 16, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 8, max: 34, def: 26, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'warmer', label: 'Leg warmers, above the ankle', min: 14, max: 36, def: 27, step: 1, unit: 'cm' }],
        build: aerobics },
      promdress: { name: 'Royal blue taffeta puffball prom dress, lace gloves', cloth: 'taffeta', print: 'solid', colour: '#3140c8', thread: '#2733a0', stretch: [1, 1], usual: ['taffeta', 'silksatin', 'satin', 'organza'],
        fit: [{ key: 'length', label: 'Skirt length', min: 26, max: 50, def: 36, step: 1, unit: 'cm' }, { key: 'full', label: 'How far the skirt stands out', min: 4, max: 16, def: 10, step: 0.5, unit: 'cm' }, { key: 'drop', label: 'Waist seam, below the waist', min: 0, max: 14, def: 9, step: 0.5, unit: 'cm' }, { key: 'puff', label: 'Fullness of the sleeves', min: 1, max: 7, def: 4.6, step: 0.2, unit: 'cm' }],
        build: promgloves },
      hammerpants: like('harempants', { name: 'Gold lamé hammer pants', cloth: 'lame', print: 'solid', colour: '#d9a520', thread: '#b88a18', stretch: [1, 1], usual: ['lame', 'satin', 'rayon', 'foil'], defs: { hem: 104, ease: 3, length: 97 }, build: (b, f) => trousers(b, f, { knit: true, long: true, high: true, wide: 'hammer', smooth: true }) }),
      shellsuit: { name: 'Purple, turquoise and pink shell suit', cloth: 'nylontaffeta', print: 'solid', colour: '#6a2bbf', thread: '#54209a', stretch: [1, 1], usual: ['nylontaffeta', 'ripstop', 'satin'],
        fit: [{ key: 'length', label: 'Jacket length below the hip', min: -10, max: 10, def: 0, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 2, max: 6, def: 3.6, step: 0.1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 44, max: 66, def: 62, step: 1, unit: 'cm' }, { key: 'hem', label: 'Leg width (round the leg)', min: 50, max: 90, def: 62, step: 1, unit: 'cm' }],
        build: shellsuit },
      raraskirt: { name: 'Memphis ra-ra skirt over black leggings, rubber bangles', cloth: 'poplin', print: 'memphis', colour: '#f4f1e8', thread: '#e4e0d4', stretch: [1, 1], usual: ['poplin', 'crepe', 'jersey', 'taffeta'],
        fit: [{ key: 'length', label: 'Skirt length below the band', min: 14, max: 34, def: 21, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 30, max: 90, def: 78, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -8, max: 5, def: -3, step: 0.5, unit: 'cm' }, { key: 'legs', label: 'Leggings: leg length', min: 55, max: 100, def: 74, step: 1, unit: '%' }],
        build: rara },
      batwingjumper: like('mohairsweater', { name: 'Laser-grid batwing jumper', cloth: 'fineknit', print: 'lasergrid', colour: '#120a2a', thread: '#120a2a', usual: ['fineknit', 'lambswool', 'jersey', 'lurex'], defs: { length: -2, ease: 5.4, full: 2.6, sleeve: 60, band: 2.2 },
        build: (b, f) => { const g = mohairsweater(b, f, { neck: 5, neckB: 1.6, nk: 6, hemRib: 9, cuff: 7, close: true, wing: 13, ribAs: { cloth: 'ribknit', print: 'solid' } }); for (const q of g.ops) if (q.name === 'Continue the body over the shoulder') q.note = 'A batwing: the sleeve is knitted in one with the body, from a seam that runs from the wrist to the waist, so there is no armhole and the cloth hangs like a wing under the arm. On the flat pattern the upper part is a piece of its own.'; return g; } }),
      skijumper: like('mohairsweater', { name: 'Red ski jumper with reindeer', cloth: 'stockinette', print: 'nordic', colour: '#b3202c', thread: '#8f1a24', usual: ['stockinette', 'lambswool', 'fineknit', 'mohair'], defs: { length: 4, ease: 3.8, full: 0.6, band: 3.4 }, build: (b, f) => mohairsweater(b, f, { ribAs: { cloth: 'ribknit', print: 'solid' } }) }),
      bridesmaiddress: { name: 'Peach satin bridesmaid dress', cloth: 'satin', print: 'solid', colour: '#f7b596', thread: '#e39c7c', stretch: [1, 1], usual: ['satin', 'silksatin', 'taffeta', 'organza'],
        fit: [{ key: 'length', label: 'Skirt length', min: 40, max: 85, def: 68, step: 1, unit: 'cm' }, { key: 'full', label: 'How far the skirt stands out', min: 6, max: 24, def: 15, step: 0.5, unit: 'cm' }, { key: 'drop', label: 'Waist seam, below the waist', min: -2, max: 8, def: 0, step: 0.5, unit: 'cm' }, { key: 'puff', label: 'Fullness of the sleeves', min: 2, max: 10, def: 8, step: 0.2, unit: 'cm' }],
        build: (b, f) => promdress(b, f, { gown: true, sash: { print: 'solid', colour: '#ef8f73' } }) },
      leotardshorts: { name: 'Pink zebra leotard over cycling shorts, slouch socks and bum bag', cloth: 'spandex', print: 'zebra', colour: '#ff3d94', thread: '#d0207a', stretch: [0.86, 0.94], usual: ['spandex', 'gloss', 'tricot', 'satinlycra'],
        fit: [{ key: 'leg', label: 'Leg cut height', min: 4, max: 18, def: 15, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 8, max: 24, def: 15, step: 0.5, unit: 'cm' }, { key: 'back', label: 'Back depth', min: 8, max: 34, def: 24, step: 0.5, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }, { key: 'shorts', label: 'Shorts: leg length below the crotch', min: 8, max: 30, def: 20, step: 1, unit: 'cm' }],
        build: leotardshorts },
      zipjeans: like('acidwashjeans', { name: 'Stonewashed ankle-zip jeans', print: 'solid', colour: '#6f8fb8', thread: '#c98a3a', defs: { hem: 26 }, build: zipjeans }),
      pianotie: like('stripedshirt', { name: 'Black shirt with a piano-key tie', print: 'solid', colour: '#15151a', thread: '#15151a', build: pianotie }),
      asymskirt: { name: 'Black satin skirt with a slanting hem', cloth: 'satin', print: 'solid', colour: '#17171c', thread: '#17171c', stretch: [1, 1], usual: ['satin', 'crepe', 'jersey', 'taffeta'],
        fit: [{ key: 'length', label: 'Length below the waistband', min: 30, max: 70, def: 52, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 6, max: 90, def: 34, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -8, max: 5, def: 1, step: 0.5, unit: 'cm' }],
        build: (b, f) => skirt(b, f, { band: 5, waves: 10, maxi: true, hemUp: th => 0.55 * f.length * Math.pow(0.5 + 0.5 * Math.cos(th - 1.2), 1.6) }) },
      hankyskirt: { name: 'Teal chiffon handkerchief-hem skirt', cloth: 'chiffon', print: 'solid', colour: '#1f8a8a', thread: '#1a7474', stretch: [1, 1], usual: ['chiffon', 'crepe', 'voile', 'rayon'],
        fit: [{ key: 'length', label: 'Length below the waistband', min: 30, max: 70, def: 50, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 6, max: 90, def: 46, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -8, max: 5, def: 1, step: 0.5, unit: 'cm' }],
        build: (b, f) => skirt(b, f, { band: 5, waves: 8, maxi: true, hemUp: th => { const t = th * 4 / (2 * Math.PI) + 0.5, d = Math.abs(t - Math.floor(t + 0.5)); return 0.42 * f.length * Math.pow(2 * d, 0.85); } }) },
      slitskirt: { name: 'Red crepe skirt with a thigh-high slit', cloth: 'crepe', print: 'solid', colour: '#b3141f', thread: '#96101a', stretch: [1, 1], usual: ['crepe', 'satin', 'jersey', 'velvet'],
        fit: [{ key: 'length', label: 'Length below the waistband', min: 50, max: 100, def: 88, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 6, max: 90, def: 8, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -8, max: 5, def: 1, step: 0.5, unit: 'cm' }],
        build: (b, f) => { const g = skirt(b, f, { band: 6, waves: 7, amp: 1, maxi: true, slit: { at: Math.PI / 2, len: f.length * 0.72, gap: 0.26 } }); g.ops.push({ name: 'Face the slit', machine: 'lock', seam: 'topstitch', lay: true, parts: [{ name: 'Slit facing', n: 2, w: 6, h: Math.round(f.length * 0.75) }], note: 'The left side seam is left open from the hem nearly to the hip. Each edge of the slit is faced and topstitched, and a bar tack at its top keeps it from tearing further.' }); return g; } },
      sarong: { name: 'Hibiscus sarong, knotted on the hip', cloth: 'rayon', print: 'hibiscus', colour: '#c2452f', thread: '#a23824', stretch: [1, 1], usual: ['rayon', 'voile', 'crepe', 'chiffon'],
        fit: [{ key: 'length', label: 'Length below the top edge', min: 40, max: 95, def: 78, step: 1, unit: 'cm' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -10, max: 3, def: -6, step: 0.5, unit: 'cm' }],
        build: sarong },
      wrapdress: { name: 'Green jersey wrap dress', cloth: 'jersey', print: 'solid', colour: '#1f7a5a', thread: '#1a664b', stretch: [0.94, 0.97], usual: ['jersey', 'crepe', 'rayon', 'satin'],
        fit: [{ key: 'length', label: 'Skirt length', min: 40, max: 100, def: 62, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 6, max: 60, def: 22, step: 1, unit: '%' }, { key: 'cross', label: 'Crossing, above the under-bust', min: -3, max: 10, def: 0, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 10, max: 40, def: 30, step: 0.5, unit: 'cm' }],
        build: wrapdress },
      kimono: { name: 'Indigo kimono with a red obi', cloth: 'crepe', print: 'solid', colour: '#27336b', thread: '#1f2956', stretch: [1, 1], usual: ['crepe', 'silksatin', 'satin', 'rayon', 'poplin'],
        fit: [{ key: 'length', label: 'Length, below the waist', min: 60, max: 100, def: 94, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 60, def: 48, step: 1, unit: 'cm' }, { key: 'bell', label: 'Sleeve, wider at the wrist by', min: 4, max: 22, def: 15, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.6, max: 5, def: 3, step: 0.1, unit: 'cm' }],
        build: kimono },
      chefjacket: { name: 'White double-breasted chef’s jacket', cloth: 'chino', print: 'solid', colour: '#f3f4f5', thread: '#e2e4e7', stretch: [1, 1], usual: ['chino', 'poplin', 'canvas', 'linen'],
        fit: [{ key: 'length', label: 'Length, below the waist', min: 10, max: 34, def: 20, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 62, def: 58, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.2, max: 4, def: 2.6, step: 0.1, unit: 'cm' }],
        build: chefjacket },
      sari: { name: 'Magenta silk sari with a gold blouse', cloth: 'silksatin', print: 'solid', colour: '#b0186a', thread: '#931458', stretch: [1, 1], usual: ['silksatin', 'chiffon', 'crepe', 'voile', 'rayon'],
        fit: [{ key: 'length', label: 'Length below the waist', min: 70, max: 102, def: 96, step: 1, unit: 'cm' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -8, max: 2, def: -3, step: 0.5, unit: 'cm' }, { key: 'crop', label: 'Blouse hem, above the waist', min: 4, max: 16, def: 9, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Blouse sleeve length', min: 4, max: 30, def: 14, step: 1, unit: 'cm' }, { key: 'pallu', label: 'Pallu, down the back below the hip', min: -10, max: 24, def: 4, step: 1, unit: 'cm' }],
        build: sari },
      chiton: { name: 'Ivory one-shoulder chiton, gold girdle', cloth: 'voile', print: 'solid', colour: '#f1ecdf', thread: '#ddd6c4', stretch: [1, 1], usual: ['voile', 'batiste', 'chiffon', 'linen', 'crepe'],
        fit: [{ key: 'length', label: 'Length below the waist', min: 40, max: 102, def: 96, step: 1, unit: 'cm' }, { key: 'top', label: 'Top edge, above the bust', min: 3, max: 9, def: 5.5, step: 0.5, unit: 'cm' }, { key: 'fall', label: 'Drape, down the back below the hip', min: -10, max: 24, def: 6, step: 1, unit: 'cm' }],
        build: chiton },
      flyplaid: like('stripedshirt', { name: 'White shirt, tartan kilt and a plaid over the shoulder', print: 'solid', colour: '#f4f4f1', thread: '#e2e2de', build: flyplaid }),
      offshouldersweat: like('mohairsweater', { name: 'Pink sweatshirt slipped off one shoulder', cloth: 'sweat', print: 'melange', colour: '#ef8fb1', thread: '#d87a9b', stretch: [1.06, 1.1], usual: ['sweat', 'jersey', 'terry', 'fleece'], drop: ['band'], defs: { length: 4, ease: 4.6, full: 2.4, sleeve: 60 }, build: offshoulder }),
      onestrapoveralls: like('overalls', { name: 'Blue denim overalls, one strap undone', build: onestrap }),
      miparti: { name: 'Red and yellow mi-parti tunic and hose', cloth: 'jersey', print: 'solid', colour: '#c0182a', thread: '#a01422', stretch: [0.92, 0.96], usual: ['jersey', 'velvet', 'spandex', 'ponte'],
        fit: [{ key: 'length', label: 'Tunic length, below the waist', min: 8, max: 40, def: 26, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 20, max: 62, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.4, max: 3, def: 1, step: 0.1, unit: 'cm' }],
        build: miparti },
      onelegsuit: like('latexsuit', { name: 'Purple one-legged catsuit', cloth: 'spandex', colour: '#6a2fb3', thread: '#58279a', usual: ['spandex', 'metallycra', 'latex', 'velvet'], defs: { zip: 2 }, build: (b, f) => onelegsuit(b, { ...f, cut: 9 }) }),
      onesleeve: { name: 'Pink one-sleeve top with black leggings', slot: 'whole', cloth: 'jersey', print: 'solid', colour: '#17171c', thread: '#17171c', stretch: [0.9, 0.95], usual: ['jersey', 'spandex', 'ponte'],
        fit: [{ key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 68, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 14, def: 8, step: 0.5, unit: 'cm' }],
        build: onesleeve },
      linensuit: like('seersuckersuit', { name: 'Pale aqua linen suit, sleeves pushed up, jumper round the shoulders', cloth: 'linen', print: 'solid', colour: '#a9dcd6', thread: '#9acfc8', usual: ['linen', 'seersucker', 'crepe', 'poplin'], defs: { jacket: 8, button: -12, lapel: 8.5, hem: 42 }, build: miamisuit }),
      shellpants: like('harempants', { name: 'Plum shell-suit trousers', cloth: 'nylontaffeta', print: 'solid', colour: '#3b2433', thread: '#2e1b28', stretch: [1, 1], usual: ['nylontaffeta', 'ripstop', 'satin'], defs: { hem: 60, ease: 2.8 }, build: (b, f) => trousers(b, f, { knit: true, long: true, high: true, wide: 'balloon', tie: true }) }),
      damaskqipao: like('dragonqipao', { name: 'Teal damask qipao', cloth: 'satin', print: 'damask', colour: '#1f6b6e', thread: '#1a5a5c', usual: ['satin', 'silksatin', 'taffeta'] }),
      stormcoat: { name: 'Rust-brown storm coat, collar up', cloth: 'waxcotton', print: 'solid', colour: '#5b3a26', thread: '#44291a', stretch: [1, 1], usual: ['waxcotton', 'gabardine', 'leather', 'melton'],
        fit: [{ key: 'length', label: 'Length, below the waist', min: 20, max: 100, def: 94, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 80, def: 30, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 60, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 2.6, step: 0.1, unit: 'cm' }, { key: 'collar', label: 'Height of the collar, worn up', min: 3, max: 11, def: 8.5, step: 0.5, unit: 'cm' }, { key: 'pads', label: 'Shoulder pads', min: 0, max: 5, def: 2.4, step: 0.1, unit: 'cm' }],
        build: (b, f) => qipao(b, f, { uni: { front: 'buttons', buttons: { n: 4, cols: 2, q0: b.y.bust + 1, q1: b.y.hip - 4, r: 1, style: 'dark', gap: 5 }, closed: true, collarH: f.collar, pads: f.pads, epaulettes: 3, belt: 4, flare: f.flare / 100, dark: { cloth: 'leather', print: 'solid', colour: '#2a1a12' } } }) },
      collardress: { name: 'Electric-blue lamé dress, high collar, shoulders built out', cloth: 'lame', print: 'solid', colour: '#1f4fd8', thread: '#183fae', stretch: [1, 1], usual: ['lame', 'silksatin', 'taffeta', 'vinyl'],
        fit: [{ key: 'length', label: 'Length, below the waist', min: 20, max: 100, def: 52, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 58, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.1, step: 0.1, unit: 'cm' }, { key: 'collar', label: 'Height of the collar', min: 3, max: 10, def: 6.5, step: 0.5, unit: 'cm' }, { key: 'pads', label: 'Shoulder pads', min: 0, max: 5, def: 4, step: 0.1, unit: 'cm' }],
        build: (b, f) => qipao(b, { ...f, flare: 0 }, { uni: { front: 'zip', zipTo: b.y.hip - 2, collarH: f.collar, pads: f.pads, flare: 0 } }) },
      clearmac: { name: 'Clear raincoat over a black wet-look bodysuit', cloth: 'clearpvc', print: 'solid', colour: '#e9f0f4', thread: '#17171a', stretch: [1, 1], usual: ['clearpvc', 'holopvc', 'bubblewrap'],
        fit: [{ key: 'length', label: 'Length of the coat, below the waist', min: 20, max: 100, def: 70, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 80, def: 32, step: 1, unit: '%' }, { key: 'ease', label: 'Ease of the coat', min: 2, max: 4, def: 3, step: 0.1, unit: 'cm' }, { key: 'thong', label: 'Seat cut away (thong)', min: 0, max: 100, def: 0, step: 5, unit: '%' }],
        build: clearmac },
      execsuit: { name: 'Gunmetal power suit over a black stand-collar top', cloth: 'tonic', print: 'solid', colour: '#4a5058', thread: '#3a3f46', stretch: [1, 1], usual: ['tonic', 'gabardine', 'flannel', 'lame'],
        fit: [{ key: 'pads', label: 'Shoulder pads', min: 0, max: 5, def: 5, step: 0.1, unit: 'cm' }, { key: 'button', label: 'Where the lapels begin, from the bust', min: -18, max: 10, def: -10, step: 0.5, unit: 'cm' }, { key: 'lapel', label: 'Width of the lapels', min: 4, max: 12, def: 7, step: 0.5, unit: 'cm' }, { key: 'jacket', label: 'Hem of the jacket, below the hip', min: -6, max: 16, def: 12, step: 1, unit: 'cm' }, { key: 'hem', label: 'Leg opening', min: 30, max: 60, def: 46, step: 1, unit: 'cm' }],
        build: execsuit },
      noirsuit: { name: 'Black wide-shouldered suit, fur collar, narrow skirt', cloth: 'gabardine', print: 'solid', colour: '#17171b', thread: '#17171b', stretch: [1, 1], usual: ['gabardine', 'crepe', 'melton', 'velvet'],
        fit: [{ key: 'pads', label: 'Shoulder pads', min: 0, max: 5, def: 4.2, step: 0.1, unit: 'cm' }, { key: 'button', label: 'Where the lapels begin, from the bust', min: -12, max: 10, def: -3, step: 0.5, unit: 'cm' }, { key: 'lapel', label: 'Width of the lapels', min: 6, max: 13, def: 10, step: 0.5, unit: 'cm' }, { key: 'length', label: 'Length of the skirt', min: 40, max: 90, def: 64, step: 1, unit: 'cm' }, { key: 'fur', label: 'Fur', choices: ['Burgundy', 'Black', 'Beige'], min: 0, max: 2, def: 1, step: 1 }],
        build: noirsuit },
      sidetunic: { name: 'Petrol-blue side-fastened tunic and trousers, red piping', cloth: 'gabardine', print: 'solid', colour: '#1d5560', thread: '#17444d', stretch: [1, 1], usual: ['gabardine', 'ponte', 'chino', 'neoprene'],
        fit: [{ key: 'length', label: 'Length of the tunic, below the waist', min: 10, max: 34, def: 24, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 30, max: 62, def: 59, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease of the tunic', min: 1.2, max: 4, def: 2.2, step: 0.1, unit: 'cm' }, { key: 'hem', label: 'Leg opening', min: 30, max: 60, def: 42, step: 1, unit: 'cm' }],
        build: sidetunic },
      riotsuit: { name: 'Black patrol uniform under a padded vest and arm guards', cloth: 'chino', print: 'solid', colour: '#15161b', thread: '#3a3c46', stretch: [1, 1], usual: ['chino', 'ripstop', 'canvas'],
        fit: [{ key: 'ease', label: 'Ease', min: 1, max: 3, def: 1.5, step: 0.1, unit: 'cm' }, { key: 'hem', label: 'Leg opening', min: 30, max: 56, def: 42, step: 1, unit: 'cm' }],
        build: riotsuit },
      chromesuit: like('latexsuit', { name: 'Chrome catsuit', cloth: 'metallycra', print: 'solid', colour: '#c9cdd4', thread: '#a9adb4', usual: ['metallycra', 'smoothfoil', 'foil', 'holofoil'] }),
      gridsuit: like('latexsuit', { name: 'Black catsuit with a neon grid', cloth: 'spandex', print: 'lasergrid', colour: '#120a2a', thread: '#120a2a', usual: ['spandex', 'gloss', 'tricot'] }),
      crewsuit: like('prisonorange', { name: 'Silver quilted crew coverall', cloth: 'silverquilt', print: 'solid', colour: '#c5c9d0', thread: '#9da1a8', usual: ['silverquilt', 'quilt', 'channelquilt', 'mylar'], defs: { ease: 3.6, hem: 50 } }),
      silverpuffer: like('redpuffercoat', { name: 'Silver quilted coat with hood', cloth: 'silverquilt', print: 'solid', colour: '#c9ccd2', thread: '#9da1a8', usual: ['silverquilt', 'quilt'] }),
      citycoat: like('coatvinyl', { name: 'Long vinyl coat printed with city lights', print: 'citylights', colour: '#0b0b16', usual: ['vinyl', 'pu', 'holopvc'], defs: { chest: 1 } }),
      hankytop: { name: 'Pale blue satin handkerchief top, lace edge', cloth: 'satin', print: 'solid', colour: '#9fc9ec', thread: '#8fb9dc', stretch: [1, 1.02], usual: ['satin', 'silksatin', 'crepe', 'chiffon'],
        fit: [{ key: 'point', label: 'Point, below the waist', min: 2, max: 24, def: 16, step: 0.5, unit: 'cm' }, { key: 'side', label: 'Hem at the sides, above the waist', min: -2, max: 12, def: 4, step: 0.5, unit: 'cm' }, { key: 'notch', label: 'Notch in the back, above the side', min: 0, max: 10, def: 5, step: 0.5, unit: 'cm' }, { key: 'top', label: 'Top edge, above the bust point', min: 2, max: 9, def: 5, step: 0.5, unit: 'cm' }, { key: 'trim', label: 'Lace', choices: ['Grey-green', 'White', 'Black'], min: 0, max: 2, def: 0, step: 1 }, { key: 'ease', label: 'Ease', min: 0.2, max: 2, def: 0.5, step: 0.1, unit: 'cm' }],
        build: hankytop },
      baggyjeans: { name: 'Light-wash baggy skater jeans', cloth: 'denim', print: 'solid', colour: '#86a6cc', thread: '#c98a2b', stretch: [1, 1], usual: ['denim', 'stretchdenim', 'chino'],
        fit: [{ key: 'length', label: 'Leg length', min: 80, max: 102, def: 102, step: 1, unit: '%' }, { key: 'hem', label: 'Leg width (round the leg)', min: 48, max: 90, def: 70, step: 1, unit: 'cm' }, { key: 'rise', label: 'Rise', min: 2, max: 6, def: 2.5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease at the hips', min: 1.4, max: 2.4, def: 2.2, step: 0.1, unit: 'cm' }],
        build: (b, f) => trousers(b, f, { denim: true, long: true, low: true, wide: true }) },
      carpenterjeans: { name: 'Mid-blue carpenter jeans, hammer loop', cloth: 'denim', print: 'solid', colour: '#4f6f9c', thread: '#c98a2b', stretch: [1, 1], usual: ['denim', 'canvas', 'chino'],
        fit: [{ key: 'length', label: 'Leg length', min: 70, max: 100, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 40, max: 64, def: 54, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.4, max: 5, def: 2.8, step: 0.1, unit: 'cm' }],
        build: carpenter },
      popperpants: { name: 'Navy popper track pants, white side stripes', cloth: 'satinlycra', print: 'solid', colour: '#1d2650', thread: '#1d2650', stretch: [0.95, 0.97], usual: ['satinlycra', 'gloss', 'nylontaffeta'],
        fit: [{ key: 'length', label: 'Leg length', min: 70, max: 102, def: 100, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 34, max: 60, def: 46, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1, max: 4, def: 2, step: 0.1, unit: 'cm' }],
        build: poppers },
      babydoll: { name: 'Pink floral babydoll dress, empire waist', cloth: 'rayon', print: 'floral', colour: '#f0d3dc', thread: '#e2bccb', stretch: [1, 1], usual: ['rayon', 'crepe', 'chiffon', 'poplin'],
        fit: [{ key: 'length', label: 'Skirt, below the bust seam', min: 22, max: 60, def: 38, step: 1, unit: 'cm' }, { key: 'flare', label: 'Skirt flare', min: 20, max: 100, def: 60, step: 1, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 5, max: 20, def: 9, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.8, max: 4, def: 1.5, step: 0.1, unit: 'cm' }],
        build: (b, f) => dress(b, f, { yW: b.y.under + 0.5, strap: 2.4 }) },
      pinafore: { name: 'Denim pinafore dress over a white T-shirt', cloth: 'denim', print: 'solid', colour: '#5677a6', thread: '#c98a2b', stretch: [1, 1], usual: ['denim', 'corduroy', 'chino'],
        fit: [{ key: 'length', label: 'Skirt length', min: 30, max: 70, def: 46, step: 1, unit: 'cm' }, { key: 'flare', label: 'Skirt flare', min: 0, max: 80, def: 30, step: 1, unit: '%' }, { key: 'neck', label: 'Neckline depth', min: 8, max: 20, def: 14, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'T-shirt sleeve, under the arm', min: 1, max: 10, def: 6, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.4, max: 4, def: 2, step: 0.1, unit: 'cm' }],
        build: pinafore },
      slipovertee: { name: 'Black satin slip dress over a white T-shirt', cloth: 'satin', print: 'solid', colour: '#18181c', thread: '#18181c', stretch: [1, 1], usual: ['satin', 'silksatin', 'crepe', 'velvet'],
        fit: [{ key: 'length', label: 'Skirt length', min: 24, max: 60, def: 56, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 9, def: 3.5, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'T-shirt sleeve, under the arm', min: 1, max: 10, def: 5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 1.1, step: 0.1, unit: 'cm' }],
        build: slipovertee },
      ringertee: { name: 'White ringer baby tee', cloth: 'jersey', print: 'solid', colour: '#f6f5f1', thread: '#e6e4de', stretch: [0.9, 0.95], usual: ['jersey', 'finerib', 'tricot'],
        fit: [{ key: 'length', label: 'Length below the waist', min: -6, max: 12, def: 0, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length, under the arm', min: 1, max: 8, def: 3, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 6, def: 2.2, step: 0.2, unit: 'cm' }, { key: 'band', label: 'Width of the neck band', min: 1, max: 3, def: 1.4, step: 0.1, unit: 'cm' }, { key: 'ring', label: 'Bands', choices: ['Red', 'Navy', 'Green'], min: 0, max: 2, def: 0, step: 1 }, { key: 'ease', label: 'Ease', min: 0.2, max: 1.5, def: 0.3, step: 0.1, unit: 'cm' }],
        build: ringertee },
      vestovershirt: { name: 'Grey sweater vest over a white shirt', cloth: 'lambswool', print: 'solid', colour: '#7c7f86', thread: '#6a6d74', stretch: [1, 1.02], usual: ['lambswool', 'fineknit', 'cableknit', 'stockinette'],
        fit: [{ key: 'length', label: 'Vest, below the hip', min: -10, max: 10, def: 0, step: 1, unit: 'cm' }, { key: 'vee', label: 'Depth of the V', min: 10, max: 28, def: 18, step: 0.5, unit: 'cm' }, { key: 'shirt', label: 'Shirt, below the crotch line', min: -14, max: 8, def: -6, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Shirt sleeve length', min: 16, max: 70, def: 70, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease of the vest', min: 2.4, max: 5, def: 3.2, step: 0.1, unit: 'cm' }],
        build: vestovershirt },
      plaidsuit: { name: 'Burgundy plaid skirt suit, white knee socks', cloth: 'flannel', print: 'tartan', colour: '#6d1f2e', thread: '#5a1824', stretch: [1, 1], usual: ['flannel', 'melton', 'boucle', 'herringbone'],
        fit: [{ key: 'jacket', label: 'Jacket, below the hip', min: -14, max: 4, def: -13, step: 1, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 2, max: 14, def: 5, step: 0.5, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 40, max: 64, def: 58, step: 1, unit: 'cm' }, { key: 'ease', label: 'Jacket ease', min: 1.5, max: 5, def: 2.4, step: 0.1, unit: 'cm' }, { key: 'length', label: 'Skirt, below the band', min: 18, max: 50, def: 30, step: 1, unit: 'cm' }],
        build: plaidsuit },
      bandagedress: { name: 'Red bandage dress, strapless', cloth: 'ponte', print: 'solid', colour: '#b3142a', thread: '#9c1125', stretch: [0.92, 0.95], usual: ['ponte', 'spandex', 'jersey'],
        fit: [{ key: 'length', label: 'Hem, below the waist', min: 28, max: 62, def: 40, step: 1, unit: 'cm' }, { key: 'top', label: 'Top edge, above the bust point', min: 2, max: 9, def: 5, step: 0.5, unit: 'cm' }, { key: 'band', label: 'Width of the bands', min: 4, max: 10, def: 6.5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0, max: 1, def: 0.2, step: 0.05, unit: 'cm' }],
        build: bandage },
      // The 1900s: the shirtwaist and walking skirt of the Gibson girl, the white cotton underclothes under them, a tea gown, bathing in wool, and
      // the men's tweed Norfolk suit, sack suit and the linen duster worn in an open motor car.
      shirtwaist1900: { ...like('stripedshirt', { name: 'White lawn shirtwaist, black ribbon bow', cloth: 'batiste', print: 'solid', colour: '#f6f4ee', thread: '#e8e4dc', usual: ['batiste', 'voile', 'poplin', 'linen'], defs: { length: -8, ease: 3.2 } }), build: shirtwaistbow },
      walkingskirt: { name: 'Navy serge walking skirt, ankle length', cloth: 'gabardine', print: 'solid', colour: '#1f2a44', thread: '#1a2338', stretch: [1.02, 1.03], usual: ['gabardine', 'flannel', 'melton', 'doublewool'],
        fit: [{ key: 'length', label: 'Length below the waistband', min: 60, max: 110, def: 110, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 80, def: 30, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -4, max: 4, def: 1, step: 0.5, unit: 'cm' }],
        build: (b, f) => longSkirt(b, f, { band: 6, maxi: true }) },
      petticoat: { name: 'White cotton petticoat, two flounces', cloth: 'batiste', print: 'solid', colour: '#f6f3ec', thread: '#e6e1d6', stretch: [1.04, 1.05], usual: ['batiste', 'poplin', 'linen', 'voile'],
        fit: [{ key: 'length', label: 'Length below the waistband', min: 60, max: 110, def: 110, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 90, def: 30, step: 1, unit: '%' }, { key: 'rise', label: 'Top edge, from the natural waist', min: -4, max: 4, def: 0, step: 0.5, unit: 'cm' }],
        build: (b, f) => longSkirt(b, f, { band: 3, maxi: true, tiers: 2, waves: 12 }, 0.8) },
      drawers1900: { name: 'White cotton drawers, lace at the knee', cloth: 'batiste', print: 'solid', colour: '#f5f2ea', thread: '#e6e1d6', stretch: [1.06, 1.06], usual: ['batiste', 'poplin', 'linen', 'flannel'],
        fit: [{ key: 'length', label: 'Inside leg', min: 18, max: 48, def: 31, step: 1, unit: 'cm' }, { key: 'width', label: 'Leg width (round the leg)', min: 56, max: 100, def: 70, step: 1, unit: 'cm' }, { key: 'lace', label: 'Width of the lace', min: 2, max: 9, def: 5.5, step: 0.5, unit: 'cm' }],
        build: drawers },
      teagown: like('silkgown', { name: 'White lawn tea gown, ruffled V', cloth: 'batiste', print: 'solid', colour: '#f5f2ea', thread: '#e6e1d6', usual: ['batiste', 'voile', 'crepe', 'chiffon'], defs: { length: 34 } }),
      bathingdress: { name: 'Navy wool bathing dress over bloomers, white bands', cloth: 'jersey', print: 'solid', colour: '#1d2747', thread: '#1d2747', stretch: [0.92, 0.95], usual: ['jersey', 'finerib', 'stockinette'],
        fit: [{ key: 'length', label: 'Skirt, below the waist', min: 20, max: 50, def: 36, step: 1, unit: 'cm' }, { key: 'flare', label: 'Skirt flare', min: 10, max: 60, def: 24, step: 1, unit: '%' }, { key: 'legs', label: 'Bloomers, inside leg', min: 16, max: 40, def: 30, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length, under the arm', min: 1, max: 10, def: 5, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 1, max: 12, def: 6, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 1.6, step: 0.1, unit: 'cm' }],
        build: bathingdress },
      stripebathing: like('pinkromper', { name: 'Striped wool bathing suit, knee legs', cloth: 'jersey', print: 'breton', colour: '#1f2c5c', thread: '#1f2c5c', stretch: [0.9, 0.95], usual: ['jersey', 'finerib', 'tricot'], defs: { length: 40, sleeve: 18 } }),
      norfolksuit: { name: 'Tweed belted jacket and knickerbockers, wool socks', cloth: 'herringbone', print: 'solid', colour: '#5a4c3a', thread: '#433829', stretch: [1.04, 1.05], usual: ['herringbone', 'flannel', 'melton', 'corduroy'],
        fit: [{ key: 'length', label: 'Jacket, below the waist', min: 8, max: 26, def: 18, step: 1, unit: 'cm' }, { key: 'legs', label: 'Knickerbockers, below the knee', min: 0, max: 12, def: 5, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease (cloth off body)', min: 2, max: 5, def: 3.4, step: 0.1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 50, max: 62, def: 58, step: 1, unit: 'cm' }],
        build: norfolk },
      sacksuit: like('seersuckersuit', { name: 'Grey flannel sack suit, four buttons', cloth: 'flannel', print: 'melange', colour: '#5f6066', thread: '#4a4b50', usual: ['flannel', 'melton', 'herringbone', 'gabardine'], defs: { button: 1, lapel: 5.5, jacket: 6, hem: 40 }, build: (b, f) => loungesuit(b, f, { buttons: 4, bstep: 7 }) }),
      // The 1850s: the crinoline and the skirts over it, the chemise and pantalettes under them, the Bloomer costume of 1851, and the men's
      // frock coat, waistcoat, shirt and cravat, and trousers strapped under the foot.
      crinolinecage: { name: 'Crinoline cage, steel hoops on tapes', slot: 'bottom', cloth: 'batiste', print: 'solid', colour: '#ece6d8', thread: '#d9d2c2', stretch: [1, 1], usual: ['batiste', 'canvas', 'poplin'],
        fit: [{ key: 'hem', label: 'Round the lowest hoop', min: 200, max: 400, def: 300, step: 5, unit: 'cm' }, { key: 'hoops', label: 'Hoops', min: 5, max: 12, def: 8, step: 1 }],
        build: crinoline },
      tartandome: { name: 'Tartan silk dome skirt over a crinoline', cloth: 'taffeta', print: 'tartan', colour: '#1f4a3a', thread: '#1d3a2e', stretch: [1, 1], usual: ['taffeta', 'silksatin', 'flannel', 'doublewool'],
        fit: [{ key: 'hem', label: 'Round the hem', min: 260, max: 460, def: 360, step: 5, unit: 'cm' }, { key: 'pleats', label: 'Pleats at the waist', min: 20, max: 60, def: 40, step: 1 }],
        build: (b, f) => overCage(domeSkirt(b, f), b, f) },
      flouncedome: { name: 'Lilac and green shot silk skirt, three flounces, over a crinoline', cloth: 'taffeta', print: 'solid', colour: '#b59ac9', thread: '#9c82b0', stretch: [1, 1], usual: ['taffeta', 'silksatin', 'organza', 'batiste'],
        fit: [{ key: 'hem', label: 'Round the hem', min: 260, max: 460, def: 360, step: 5, unit: 'cm' }, { key: 'pleats', label: 'Pleats at the waist', min: 20, max: 60, def: 40, step: 1 }, { key: 'flounces', label: 'Flounces', min: 2, max: 5, def: 3, step: 1 }],
        build: (b, f) => overCage(domeSkirt(b, f, { flounces: Math.round(f.flounces) }), b, f) },
      pantalettes: { name: 'White cotton pantalettes, lace at the hem', cloth: 'batiste', print: 'solid', colour: '#f5f2ea', thread: '#e6e1d6', stretch: [1.06, 1.06], usual: ['batiste', 'poplin', 'linen', 'flannel'], fit: [{ key: 'below', label: 'Below the knee', min: 0, max: 24, def: 14, step: 1, unit: 'cm' }, { key: 'width', label: 'Leg width (round the leg)', min: 48, max: 90, def: 58, step: 1, unit: 'cm' }, { key: 'lace', label: 'Width of the lace', min: 2, max: 8, def: 4, step: 0.5, unit: 'cm' }],
        build: (b, f) => drawers(b, { ...f, length: b.y.crotch - b.y.knee + f.below }) },
      chemise1850: { name: 'Linen chemise, short sleeves, to the knee', cloth: 'linen', print: 'solid', colour: '#f1ece0', thread: '#e2dccd', stretch: [1, 1], usual: ['linen', 'batiste', 'poplin'],
        fit: [{ key: 'length', label: 'Skirt, below the waist', min: 40, max: 70, def: 56, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 5, max: 40, def: 16, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length, under the arm', min: 1, max: 10, def: 4, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Neckline depth', min: 4, max: 16, def: 10, step: 0.5, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1, max: 4, def: 2.4, step: 0.1, unit: 'cm' }],
        build: chemise },
      bloomercostume: { name: 'Bloomer costume: short dress over Turkish trousers', cloth: 'batiste', print: 'floral', colour: '#5c6f9e', thread: '#3e4d72', stretch: [1, 1], usual: ['batiste', 'poplin', 'linen', 'flannel'],
        fit: [{ key: 'length', label: 'Skirt, below the waist', min: 40, max: 70, def: 58, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare', min: 10, max: 50, def: 30, step: 1, unit: '%' }, { key: 'trousers', label: 'Trousers, round the leg', min: 60, max: 110, def: 84, step: 1, unit: 'cm' }],
        build: bloomercostume },
      frockcoat: like('furcollarcoat', { name: 'Black wool frock coat, knee length', drop: ['fur'], print: 'solid', colour: '#1c1c20', thread: '#141416', usual: ['melton', 'doublewool', 'flannel', 'gabardine'], defs: { length: 2, flare: 8, button: 2, lapel: 7.5 }, build: (b, f) => furcollarcoat(b, f, { collar: null }) }),
      waistcoat: { name: 'Silk brocade waistcoat, gilt buttons', cloth: 'silksatin', print: 'damask', colour: '#6d1f2a', thread: '#4e161e', stretch: [1, 1], usual: ['silksatin', 'satin', 'velvet', 'flannel'],
        fit: [{ key: 'length', label: 'Hem, below the waist', min: 4, max: 18, def: 12, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Depth of the neck', min: 6, max: 22, def: 15, step: 0.5, unit: 'cm' }, { key: 'buttons', label: 'Buttons', min: 4, max: 9, def: 6, step: 1 }, { key: 'ease', label: 'Ease', min: 0.8, max: 3, def: 1.4, step: 0.1, unit: 'cm' }],
        build: waistcoat },
      cravatshirt: { ...like('stripedshirt', { name: 'White linen shirt, black silk cravat', cloth: 'linen', print: 'solid', colour: '#f4f1ea', thread: '#e2ddd2', usual: ['linen', 'batiste', 'poplin'], defs: { ease: 2.8 } }), build: (b, f) => shirtwaistbow(b, f, { cravat: true, w: 3, loop: 4.6, tail: 5, spread: 1.4, down: 1.8 }) },
      straptrousers: { name: 'Grey check trousers, straps under the foot', cloth: 'flannel', print: 'greycheck', colour: '#8a8a8e', thread: '#5e5e62', stretch: [1.02, 1.03], usual: ['flannel', 'doublewool', 'gabardine', 'herringbone'],
        fit: [{ key: 'length', label: 'Leg length', min: 96, max: 104, def: 102, step: 1, unit: '%' }, { key: 'hem', label: 'Leg opening', min: 36, max: 56, def: 44, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 1.4, max: 4, def: 2.4, step: 0.1, unit: 'cm' }],
        build: (b, f) => trousers(b, f, { long: true, high: true, stirrup: true }) },
      // Knickers of the 1920s to the 1950s: French knickers in silk, and full cotton bloomers
      frenchknickers: { name: 'Peach silk French knickers, lace at the hem', cloth: 'silksatin', print: 'solid', colour: '#e9c3ae', thread: '#d9ae97', stretch: [1.06, 1.06], usual: ['silksatin', 'satin', 'crepe', 'batiste'],
        fit: [{ key: 'length', label: 'Inside leg', min: 2, max: 16, def: 7, step: 0.5, unit: 'cm' }, { key: 'width', label: 'Leg width (round the leg)', min: 60, max: 100, def: 76, step: 1, unit: 'cm' }, { key: 'cut', label: 'Hem higher at the side', min: 0, max: 8, def: 3, step: 0.5, unit: 'cm' }, { key: 'rise', label: 'Waist, from the natural waist', min: -8, max: 2, def: -1, step: 0.5, unit: 'cm' }, { key: 'lace', label: 'Width of the lace', min: 1, max: 6, def: 2.5, step: 0.5, unit: 'cm' }],
        build: frenchknickers },
      bloomers: { name: 'Pink cotton bloomers, frilled above the knee', cloth: 'batiste', print: 'solid', colour: '#f2cbd0', thread: '#e3b3ba', stretch: [1.06, 1.06], usual: ['batiste', 'poplin', 'flannel', 'jersey'],
        fit: [{ key: 'length', label: 'Inside leg', min: 10, max: 34, def: 22, step: 1, unit: 'cm' }, { key: 'width', label: 'Fullness (round the leg)', min: 60, max: 110, def: 84, step: 1, unit: 'cm' }, { key: 'frill', label: 'Width of the frill', min: 1, max: 6, def: 3, step: 0.5, unit: 'cm' }],
        build: bloomers },
      dustercoat: like('coatbutton', { name: 'Linen motoring duster, ankle length', cloth: 'linen', print: 'solid', colour: '#d8cbae', thread: '#bfb193', usual: ['linen', 'canvas', 'gabardine', 'chambray'], defs: { length: 100, flare: 40, ease: 3 } }),
    });
    // after the block above, since like() reads a garment that is already in the list
    Object.assign(G, {
      // More of Miami in the 1980s
      bluesuittee: { ...G.whitesuittee, name: 'Powder blue linen suit over a white T-shirt, sleeves pushed up', colour: '#a9c9ea', thread: '#94b6d9', build: (b, f) => suitovertee(b, f, '#f6f6f2') },
      pinksilkshirt: like('stripedshirt', { name: 'Pink silk shirt', cloth: 'silksatin', print: 'solid', colour: '#f4b3c6', thread: '#e59fb4', usual: ['silksatin', 'satin', 'crepe'] }),
      mintstripetee: like('greytee', { name: 'Mint-striped T-shirt', print: 'breton', colour: '#5fc9ad', thread: '#e9ece8', defs: { sleeve: 6, length: 15, ease: 1 } }),
      sunsettee: like('greytee', { name: 'Sunset-striped T-shirt', print: 'sunset', colour: '#3cc3c0', thread: '#f2f2f2', defs: { sleeve: 6, length: 15, ease: 1 } }),
      neonbikini: like('bluebikini', { name: 'Neon green ruched bikini', colour: '#86f23a', thread: '#86f23a' }),
      turquoiseshoulder: like('blackshoulder', { name: 'Turquoise one-shoulder swimsuit', colour: '#22c4c0', thread: '#22c4c0' }),
      peachbatwing: like('batwingjumper', { name: 'Peach batwing jumper', print: 'solid', colour: '#f8b597', thread: '#e9a083' }),
      turquoisebandage: like('bandagedress', { name: 'Turquoise bandage mini dress, strapless', colour: '#1fbfbd', thread: '#1aa6a4', defs: { length: 30 } }),
      neonoffshoulder: like('offshouldersweat', { name: 'Neon yellow sweatshirt slipped off one shoulder', print: 'solid', colour: '#e6fa3c', thread: '#cbe02e' }),
      pinkshorts: like('chinoshorts', { name: 'Pastel pink linen shorts', cloth: 'linen', colour: '#f5b7c7', thread: '#e5a2b4', usual: ['linen', 'chino', 'poplin'], defs: { length: 14, flare: 20 } }),
    });
    // Cabin crew: flight attendants' uniforms since the 1960s, in colours of their own (no airline's is copied).
    Object.assign(G, {
      cabincrewsuit: { name: 'Navy cabin crew skirt suit, gold cuff rings, white top', cloth: 'gabardine', print: 'solid', colour: '#1c2340', thread: '#151a30', stretch: [1, 1], usual: ['gabardine', 'crepe', 'flannel', 'tonic'],
        fit: [{ key: 'length', label: 'Skirt, below the band', min: 36, max: 64, def: 50, step: 1, unit: 'cm' }, { key: 'jacket', label: 'Length of the jacket, below the waist', min: 8, max: 30, def: 18, step: 1, unit: 'cm' }, { key: 'rings', label: 'Gold rings (rank)', min: 0, max: 2, def: 1, step: 1, unit: '' }],
        build: cabincrewsuit },
      cabincrewshirt: { name: 'Pale blue cabin crew shirt, short sleeves, and a navy skirt', cloth: 'poplin', print: 'solid', colour: '#bcd3ec', thread: '#a3bddb', stretch: [1, 1], usual: ['poplin', 'oxford', 'chino'],
        fit: [{ key: 'length', label: 'Skirt, below the band', min: 36, max: 64, def: 50, step: 1, unit: 'cm' }, { key: 'sleeve', label: 'Sleeve length', min: 16, max: 70, def: 22, step: 1, unit: 'cm' }],
        build: cabincrewshirt },
      cabincrewvest: { name: 'Navy cabin crew waistcoat and trousers, white shirt', cloth: 'gabardine', print: 'solid', colour: '#1c2340', thread: '#151a30', stretch: [1, 1], usual: ['gabardine', 'crepe', 'flannel', 'tonic'],
        fit: [{ key: 'length', label: 'Hem of the waistcoat, below the waist', min: 4, max: 18, def: 10, step: 0.5, unit: 'cm' }, { key: 'neck', label: 'Depth of the neck', min: 6, max: 22, def: 16, step: 0.5, unit: 'cm' }, { key: 'hem', label: 'Leg opening', min: 30, max: 60, def: 42, step: 1, unit: 'cm' }],
        build: cabincrewvest },
      stewardess60: like('bouclesuit', { name: 'Sky-blue stewardess suit, collarless jacket (1960s)', cloth: 'gabardine', print: 'solid', colour: '#74acd8', thread: '#5f97c4', usual: ['gabardine', 'crepe', 'flannel', 'boucle'], defs: { length: 46, jacket: -4 } }),
      stewardess70: like('nursedress', { name: 'Orange stewardess minidress (1970s)', cloth: 'crepe', colour: '#e5631f', thread: '#c9541a', usual: ['crepe', 'jersey', 'poplin'], defs: { length: 36, flare: 24, sleeve: 10 } }),
      cabinwrapdress: like('wrapdress', { name: 'Plum cabin crew wrap dress', cloth: 'crepe', colour: '#5d2a5e', thread: '#4a214b', stretch: [1, 1], usual: ['crepe', 'jersey', 'satin'], defs: { cross: 10, length: 56, flare: 12, sleeve: 28 } }),
      cabincrewdress: { name: 'Red cabin crew dress, belt and gilt buttons', cloth: 'crepe', print: 'solid', colour: '#b81d2c', thread: '#9a1824', stretch: [1, 1], usual: ['crepe', 'gabardine', 'poplin'],
        fit: [{ key: 'length', label: 'Skirt length', min: 30, max: 60, def: 46, step: 1, unit: 'cm' }, { key: 'flare', label: 'Flare of the skirt', min: 0, max: 40, def: 8, step: 1, unit: '%' }, { key: 'sleeve', label: 'Sleeve length', min: 8, max: 60, def: 26, step: 1, unit: 'cm' }, { key: 'ease', label: 'Ease', min: 0.6, max: 3, def: 1.1, step: 0.1, unit: 'cm' }],
        build: (b, f) => { const g = qipao(b, f, { uni: { front: 'buttons', belt: 3, flare: f.flare / 100, collarH: 3.5, dark: { cloth: 'pu', print: 'solid', colour: '#1c2340' } } }); for (const t of g.trims || []) if (t.type === 'button') Object.assign(t, { style: 'tack', colour: '#d4ad52' }); return g; } },
    });
    Object.assign(G, { peachblazer: like('powerblazer', { name: 'Peach double-breasted linen blazer, padded shoulders', cloth: 'linen', colour: '#f6bfa0', thread: '#e6a988', usual: ['linen', 'gabardine', 'crepe'] }) });
  }
  SF.defaultFit = id => Object.fromEntries(SF.GARMENTS[id].fit.map(f => [f.key, f.def]));

  // Build a whole garment: pieces (worn + flat), trims, and operations resolved against the pieces.
  // hold: the garment is kept for whoever asks next for the same one (same garment, fit and figure), and only for that one ask.
  // The Lab drafts the look it picks, and the page then builds that very garment again to show it; some take seconds to draft.
  let kept = null;
  // A pose never changes a cut piece. On a posed figure every piece is cut as it is at rest: the same garment, fit and figure
  // with the arms and feet in their resting pose. From the last build at rest (made first if there is none) each piece keeps
  // its grid, where each of its points lies on the body, and its flat pattern; for the pose only how it is worn is worked
  // out, from that grid. Finding the grid and laying the piece flat are nearly all the work, so moving the arms or the feet
  // redrafts a coat four to ten times as fast. (A fresh build on a posed figure finds the very same grid, and the same flat
  // pattern but for one piece: the trench coat's back flap, with the feet far apart, came out bent by the pose.)
  // poseRest: the measurements with the pose taken back to rest, and whether that is a change.
  // The measurements or fit in a key: the same values give the same key whatever order they were set in (a pose taken
  // off and put back moves its keys to the end), so a garment drafted for them is found again.
  const keyJSON = o => JSON.stringify(Object.keys(o).filter(k => o[k] !== undefined).sort().map(k => [k, o[k]]));
  const poseRest = M => { const R = { ...M }; let posed = false;
    for (const d of SF.POSE) { if ((M[d.key] ?? d.def) !== d.def) posed = true; R[d.key] = d.def; }
    for (const d of SF.POSE_R) { if (M[d.key] !== undefined && M[d.key] !== d.def) posed = true; delete R[d.key]; }
    return { M: R, posed }; };
  // The pieces of a garment as given for this figure, ready to draft: as the garment builds them, and then kept outside the
  // posed legs, on the floor, and on the join of arm and torso where there is no sleeve.
  const specsOf = (id, body, all) => {
    const raw = SF.GARMENTS[id].build(body, all);
    // Every piece that does not follow the legs by itself (skirts, dress and coat bodies, their zips and straps) is kept
    // outside the posed legs. A gusset, which lies under the crotch between them, is not: pushed out, it stood out over a thigh. Trouser legs and swimwear follow the stance in their own charts; sleeves are on the arms.
    // A piece with a push of its own (a jacket block keeps its cloth off the shoulders) is pushed by that first, then out of
    // the legs: a long coat built on a jacket block would otherwise go through them.
    { const push = legPush(body); if (push) for (const sp of raw.pieces) if (!sp.weld && sp.id !== 'gusset' && !(sp.chart && (sp.chart.f0 || sp.chart.flipY))) { const own = sp.push; sp.push = own ? Object.assign(P => push(own(P)), push.span ? { span: push.span } : {}) : push; } }
    // With a leg bent the figure comes down onto its lowest point: its soles in a crouch, its knees when it kneels. Cloth
    // that would then go through the floor (the hem of a long skirt) lies on it.
    if (body.footFrame(1) || body.footFrame(-1)) { let floor = body.hipDrop; for (const sgn of [1, -1]) if (body.footFrame(sgn)) for (let q = body.y.ankle + 3; q < body.y.crotch; q += 1.5) for (let i = 0; i < 24; i++) floor = Math.min(floor, body.leg(sgn, i / 24, q)[1]);
      if (floor > 0.5) for (const sp of raw.pieces) sp.floor = floor + 0.3; }
    // On a side without a sleeve the cloth lies on the rounded join of arm and torso.
    { const has = s => raw.pieces.some(p => p.id === 'sleeve' + s), L = has('L'), R = has('R'); if (!L || !R) { const lift = SF.shoulderPush(body, sgn => sgn > 0 ? L : R); for (const sp of raw.pieces) if (!sp.weld && !(sp.chart && sp.chart.flipY)) { const own = sp.push; sp.push = own ? Object.assign(P => lift(own(P)), own.span ? { span: own.span } : {}) : lift; }   /* span: see legPush */ } }
    return raw;
  };
  // A slow garment can be drafted by several workers at the same time (the page's background workers): SF.draftPlan gives the
  // pieces to draft, with how many points each has, and keeps the specs; each worker drafts some of them (SF.draftPieces, from
  // the same garment, fit and measurements); SF.premade hands what they drafted to the next SF.buildGarment of that very garment,
  // which then only finishes the pieces. They are drafted from the same numbers in the same way, so the garment is the same.
  // premade: what the workers drafted, by the key of the build it is for, until that build takes it. More than one can be
  // waiting: a look of several garments has each of the slow ones drafted.
  const premade = new Map(); let premadeLast = null;
  SF.draftPlan = function (id, body, fit) {
    const all = { ...SF.defaultFit(id), ...fit }, raw = specsOf(id, body, all);
    return { key: id + '|' + keyJSON(all) + '|' + keyJSON(body.M), raw, posed: poseRest(body.M).posed && SF.restKept, pieces: raw.pieces.filter(sp => !sp.ribbon).map(sp => [sp.id, ((sp.nu || 14) + 1) * ((sp.nv || 22) + 1)]) };
  };
  // A worker keeps the specs of the garment it drafts pieces of (drafting): they are made once for all the pieces it is given,
  // and tables they fill as they go are filled once, as when the garment is drafted in one go.
  let drafting = null;
  SF.draftPieces = function (id, M, fit, ids) {
    const all = { ...SF.defaultFit(id), ...fit }, key = id + '|' + keyJSON(all) + '|' + keyJSON(M), G = SF.GARMENTS[id], drafts = [], atRest = [];
    if (!drafting || drafting.key !== key) { const rest = poseRest(M); drafting = { key, raw: specsOf(id, SF.makeBody(M), all), restRaw: rest.posed && SF.restKept ? specsOf(id, SF.makeBody(rest.M), all) : null }; }
    const spec = (raw, pid) => raw.pieces.find(sp => sp.id === pid && !sp.ribbon);
    for (const pid of ids) { const sp = spec(drafting.raw, pid); if (!sp) continue;
      const r = drafting.restRaw && spec(drafting.restRaw, pid), d0 = r ? SF.draftPiece(r, G.stretch).drafted : null; if (d0) atRest.push([pid, d0]);
      drafts.push([pid, SF.draftPiece(sp, G.stretch, d0)]); }
    return { drafts, rest: atRest };
  };
  // For the page: the key a build of this garment has, whether the workers' pieces are waiting for it, and the pieces kept
  // from its last build at rest, if they are for this garment, fit and figure (then a new pose is quickly drafted).
  const keyOf = (id, M, fit) => id + '|' + keyJSON({ ...SF.defaultFit(id), ...fit }) + '|' + keyJSON(M);
  SF.garmentKey = (id, body, fit) => keyOf(id, body.M, fit);
  SF.premadeKey = key => key === undefined ? (premade.has(premadeLast) ? premadeLast : null) : premade.has(key);   // with a key: whether that build's pieces are waiting; without: the last handed over, if it still is
  SF.restFlats = (id, body, fit) => { const rest = poseRest(body.M); return rest.posed ? flatsKept.get(keyOf(id, rest.M, fit)) || null : null; };
  SF.premade = (plan, parts) => { premade.set(plan.key, { key: plan.key, raw: plan.raw, drafts: new Map(parts.flatMap(p => p.drafts)), rest: plan.posed ? new Map(parts.flatMap(p => p.rest)) : null }); premadeLast = plan.key; while (premade.size > 4) premade.delete(premade.keys().next().value); };
  // flatsKept: rest key → piece id → its grid and flat pattern as drafted, from the last builds at rest: one for each
  // garment of a look (four at most, the oldest let go first)
  const flatsKept = new Map(), keepFlats = (key, flats) => { flatsKept.delete(key); flatsKept.set(key, flats); while (flatsKept.size > 4) flatsKept.delete(flatsKept.keys().next().value); };
  SF.restKept = true;   // false: draft every piece afresh whatever the pose (a test compares the two)
  SF.buildGarment = function (id, body, fit, hold = false) {
    const all = { ...SF.defaultFit(id), ...fit }, key = id + '|' + keyJSON(all) + '|' + keyJSON(body.M), was = kept; kept = null;
    if (was && was.key === key) return was.g;
    const rest = poseRest(body.M), restKey = id + '|' + keyJSON(all) + '|' + keyJSON(rest.M);
    const pre = premade.get(key) || null; premade.delete(key);
    if (pre && pre.rest) keepFlats(restKey, pre.rest);
    let flats = null; if (!pre && rest.posed && SF.restKept) { if (!flatsKept.has(restKey)) SF.buildGarment(id, SF.makeBody(rest.M), fit); flats = flatsKept.get(restKey) || null; }
    const G = SF.GARMENTS[id], raw = pre ? pre.raw : specsOf(id, body, all);
    const pieces = raw.pieces.map(sp => SF.buildPiece(sp, sp.ribbon ? [1, 1] : G.stretch, flats && flats.get(sp.id), pre && pre.drafts.get(sp.id))), byId = Object.fromEntries(pieces.map(p => [p.id, p]));
    if (!rest.posed) keepFlats(restKey, new Map(pieces.filter(p => p.drafted).map(p => [p.id, p.drafted])));
    const trimIds = new Set(raw.trims.map(t => t.id));
    const get = pid => { const p = byId[pid]; if (!p) throw new Error(`${id}: unknown piece "${pid}"`); return p; };
    const ops = raw.ops.map((op, n) => {
      const o = { ...op, n: n + 1, lines: [], marks: [], used: new Set(op.bring || []) };
      const stitch = op.stitch ? op.stitch.slice() : [];
      const twin = op.machine === 'felled' || op.machine === 'cover';
      for (const j of op.joins || []) {
        for (const [pid, seg] of [...j.a, ...j.b]) { get(pid).edgeUV(seg); o.used.add(pid); }
        if (!op.stitch) for (const [pid, seg] of j.a) stitch.push({ e: pid + '.' + seg, in: 0.25, rows: twin ? 2 : 1 });
      }
      for (const st of stitch) {
        const pid = st.p || st.e.split('.')[0], p = get(pid); o.used.add(pid);
        const rows = st.rows || 1;
        for (let r = 0; r < rows; r++) {
          let uv;
          // mid: { off, v: [v0, v1] }: a row this many cm to the side of the piece's middle line (u = 0.5), measured across
          // the cloth as worn, so it keeps the same distance from a zip set down the middle however the piece narrows.
          // mid: { across: [a, b], v }: a row straight across at v, from a cm to b cm off the middle line (the bar under a zip).
          if (st.mid) {
            // From the middle line at v, walk across the worn cloth square to that line (a row of constant v can slant up
            // steeply, as beside a V neck) until the walk is |off| cm long. Returns [u, v] there, or the piece's edge.
            const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
            const across = (off, v0) => { const C = p.at(0.5, v0), dv = sub3(p.at(0.5, Math.min(1, v0 + 0.004)), p.at(0.5, Math.max(0, v0 - 0.004))), T = dv.map(x => x / (Math.hypot(...dv) || 1));
              const ahead = (u, v) => dot3(sub3(p.at(u, v), C), T), D = Math.abs(off), du = Math.sign(off) * 0.002;
              let u = 0.5, v = v0, P = C, s = 0;
              for (;;) { const un = clamp(u + du, 0, 1); if (un === u) return [u, v];
                let vn = v; for (let k = 0; k < 6; k++) { const f = ahead(un, vn); if (Math.abs(f) < 1e-4) break; const a = Math.min(1, vn + 0.002), b = Math.max(0, vn - 0.002), g = (ahead(un, a) - ahead(un, b)) / (a - b); if (!g) break; vn = clamp(vn - f / g, 0, 1); }
                if (Math.abs(ahead(un, vn)) > 0.02) return [u, v];   // the line square to the middle leaves the piece through its top or bottom: stop at the last point on it
                const Q = p.at(un, vn), d = Math.hypot(...sub3(Q, P));
                if (s + d >= D) { const k = (D - s) / (d || 1); return [lerp(u, un, k), lerp(v, vn, k)]; }
                s += d; u = un; v = vn; P = Q; } };
            if (st.mid.across) { const a = across(st.mid.across[0], st.mid.v), b = across(st.mid.across[1], st.mid.v); uv = Array.from({ length: 17 }, (_, i) => [lerp(a[0], b[0], i / 16), lerp(a[1], b[1], i / 16)]); }
            else { const [v0, v1] = st.mid.v; uv = Array.from({ length: 49 }, (_, i) => across(st.mid.off, lerp(v0, v1, i / 48))); } }
          else if (st.uv) { const d = r * 0.035, raw = st.uv.map(c => [Math.max(0, c[0] - d), c[1] + (c[0] < 0.1 ? d : 0)]);
            // a row given by a few points is subdivided, so it follows the curve of the piece instead of cutting straight
            // between its ends through the air (or through the body)
            uv = [raw[0]]; for (let i = 1; i < raw.length; i++) for (let k = 1, m = st.fine ? 1 : 16; k <= m; k++) uv.push([lerp(raw[i - 1][0], raw[i][0], k / m), lerp(raw[i - 1][1], raw[i][1], k / m)]); }
          else {
            const seg = st.e.split('.')[1], inset = (st.in || 0.25) + r * 0.65; uv = p.edgeUV(seg, inset);
            if (st.s) { const a = Math.floor(st.s[0] * (uv.length - 1)), b = Math.ceil(st.s[1] * (uv.length - 1)); uv = uv.slice(a, b + 1); }
          }
          o.lines.push({ piece: pid, uv, zig: !!st.zig, lift: st.lift });   // lift: how far over the cloth the row is drawn, where the usual 0.12 cm would show past a thin edge seen side on
        }
      }
      for (const t of op.tacks || []) { get(t[0]); o.used.add(t[0]); o.marks.push({ type: 'tack', piece: t[0], u: t[1], v: t[2] }); }
      for (const h of op.holes || []) { get(h[0]); o.used.add(h[0]); o.marks.push({ type: 'hole', piece: h[0], u: h[1], v: h[2], vertical: !!h[3], len: h[4] || 0 }); }
      for (const b of o.used) if (!byId[b] && !trimIds.has(b)) throw new Error(`${id}: operation "${op.name}" brings unknown "${b}"`);
      if (op.machine && !SF.MACHINES[op.machine]) throw new Error(`${id}: unknown machine "${op.machine}"`);
      o.used = [...o.used];
      return o;
    });
    // Elastic is zigzagged to the raw edge; when that edge is then turned under and stitched down, the zigzag is inside the
    // fold and no longer shows (drawn on the face it made the edge look saw-toothed).
    ops.forEach((o, i) => { const z = (o.stitch || []).filter(t => t.zig && t.e); if (z.length && z.length === o.stitch.length) { const k = ops.findIndex((q, n) => n > i && q.seam === 'hem' && z.every(t => (q.stitch || []).some(u => u.e === t.e))); if (k > 0) o.foldedBy = k; } });
    // each trim belongs with its host piece
    for (const t of raw.trims) for (const o of ops) if (o.used.includes(t.id) && !o.used.includes(t.host)) o.used.push(t.host);
    SF.trueSeams({ pieces, byId, ops });
    // A ruffle is drawn already gathered, at the length of the edge it sits on. Its pattern piece is cut longer by the
    // fullness it is given (spec.full: which edge, and how many times the length of the edge it is sewn to).
    for (const p of pieces) if (p.spec.full) for (const o of ops) for (const j of o.joins || []) for (const [mine, other] of [[j.a, j.b], [j.b, j.a]]) if (mine.some(e => e[0] === p.id && e[1] === p.spec.full.seg)) { const want = p.spec.full.times * other.reduce((a, e) => a + byId[e[0]].edgeLen(e[1]), 0) / mine.length /* several strips may share the edge */, W = p.nu + 1; let wid = 0;
      // the strip is cut straight: as wide as it is drawn, and as long as its fullness asks
      for (let jj = 0; jj <= p.nv; jj++) wid += (p.spec.full.w ?? dist(p.at(0, jj / p.nv), p.at(1, jj / p.nv))) / (p.nv + 1);
      for (let jj = 0; jj <= p.nv; jj++) for (let i = 0; i <= p.nu; i++) { p.flat[2 * (jj * W + i)] = (i / p.nu - 0.5) * wid; p.flat[2 * (jj * W + i) + 1] = (jj / p.nv - 0.5) * want; } SF.reflat(p); }
    // A collar or hood is drawn standing on the neck, but it is cut to the neckline it is sewn to: its flat piece is
    // drafted to that length, along its neck edge, whatever the drawing made of it.
    const joined = new Set(); for (const o of ops) for (const j of o.joins || []) for (const e of [...j.a, ...j.b]) joined.add(e[0]);
    const necks = pieces.filter(p => p.spec.segs && p.spec.segs.neck && !NECKBAND.test(p.id));
    if (necks.length) { const NL = necks.reduce((a, p) => a + p.edgeLen('neck'), 0);
      for (const p of pieces) if (NECKBAND.test(p.id) && !p.spec.ribbon && !joined.has(p.id) && NL > 5) { const was = p.edgeLen('b'); if (Math.abs(was - NL) > Math.max(0.3, NL * 0.01)) { SF.fitFlat(p, 'b', NL); p.fitted = { edge: 'b', from: was, to: NL }; } } }
    // A binding and a doubled band are drawn on the figure as they are worn, but cut wider: a binding four times its finished width
    // (with the allowances round it), a band twice its height. The pattern piece is drawn at the size it is cut. A binding is cut
    // straight, as long as the edge it is sewn to, and from a stretch cloth across the roll. How the worn piece lay is kept in
    // p.worn: the cloth on the figure keeps its scale.
    const keep = p => { p.worn = { flat: p.flat.slice(), w: p.w, h: p.h }; };
    for (const o of ops) if (/^Bind /.test(o.name)) for (const bid of o.bring || []) { const p = byId[bid]; if (!p || p.worn || p.spec.ribbon || p.spec.kind === 'zip') continue;
      const e = Object.fromEntries(['l', 'r', 'b', 't'].map(k => [k, p.edgeLen(k)])), alongV = Math.max(e.l, e.r) > Math.max(e.b, e.t), far = alongV ? Math.max(e.l, e.r) : Math.max(e.b, e.t), w = p.area / (far || 1); if (w >= 4 || far < 3 * w) continue;
      const mine = (o.joins || []).map(j => [j.a, j.b].find(x => x.length === 1 && x[0][0] === bid)).find(Boolean), len = mine ? p.edgeLen(mine[0][1]) : alongV ? (e.l + e.r) / 2 : (e.b + e.t) / 2; if (len < 0.6 * far) continue;
      const cw = Math.max(0.4, 4 * Math.max(0.6, w) - 2), give = ((SF.CLOTHS[(p.spec.fab || {}).cloth || G.cloth] || {}).stretch || 0) >= 20, W = p.nu + 1; keep(p); p.strip = { w, len, cut: cw + 2, across: give };
      for (let j = 0; j <= p.nv; j++) for (let i = 0; i <= p.nu; i++) { const t = (alongV ? j / p.nv : i / p.nu) - 0.5, s = (alongV ? i / p.nu : j / p.nv) - 0.5, X = t * len, Y = (alongV ? -s : s) * cw, k = 2 * (j * W + i); p.flat[k] = give ? X : -Y; p.flat[k + 1] = give ? Y : X; }
      SF.reflat(p); p.reframe(); }
    for (const p of pieces) if (p.spec.doubled) { keep(p); for (let k = 1; k < p.flat.length; k += 2) p.flat[k] *= 2; SF.reflat(p); }
    const g = { id, G, pieces, byId, trims: raw.trims, ops, legs: raw.legs, notions: raw.notions || [] }; if (hold) kept = { key, g };
    return g;
  };
  const NECKBAND = /^(collar|hood|neckBand)/i;
  // Stretch or shrink a flat piece along the run of one of its edges until that edge has the wanted length.
  SF.fitFlat = function (p, seg, want) {
    const N = p.flat.length / 2;
    for (let it = 0; it < 4; it++) { const e = p.edgeFlat(seg), L = p.edgeLen(seg); if (!(L > 0.01) || Math.abs(L - want) < 0.02) break;
      let dx = e[e.length - 1][0] - e[0][0], dy = e[e.length - 1][1] - e[0][1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const k = want / L - 1;
      for (let i = 0; i < N; i++) { const t = p.flat[2 * i] * dx + p.flat[2 * i + 1] * dy; p.flat[2 * i] += k * t * dx; p.flat[2 * i + 1] += k * t * dy; } p.area *= 1 + k; }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (let i = 0; i < N; i++) { x0 = Math.min(x0, p.flat[2 * i]); x1 = Math.max(x1, p.flat[2 * i]); y0 = Math.min(y0, p.flat[2 * i + 1]); y1 = Math.max(y1, p.flat[2 * i + 1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; for (let i = 0; i < N; i++) { p.flat[2 * i] -= cx; p.flat[2 * i + 1] -= cy; } p.w = x1 - x0; p.h = y1 - y0;
  };

  // Truing. Two edges that are sewn together are one line on the body, but each is unrolled flat with its own piece, and
  // the two flat lengths can come out different. A pattern cutter walks every seam and trues it; so does this. A seam
  // that would not go together in cloth with no give (more than 2.5 % and more than 1 cm apart) has both edges brought to
  // their mean length. A sleeve head is left longer than its armhole on purpose, but only by so much: where it is more
  // than 6 % longer (or shorter at all), the armhole is re-cut to leave it 3 %. An edge that is gathered on purpose is
  // left alone, and so is a seam to a strip cut by its own length rule (spec.full: a binding or a ruffle, recut just after
  // this to so many times the edge it is sewn to): truing that seam would only pull the other edge, and the corners at its
  // ends, towards the strip (it shortened a zip swimsuit's crotch by a centimetre, its leg edge trued to the binding). Only
  // the flat pieces change; each change is recorded on the piece, and the audit reports it.
  const gathersOn = o => o.seam === 'elastic' || !!o.gather || /\bgather/i.test(o.name);
  SF.trueSeams = function (g) {
    const len = side => side.reduce((a, [id, sg]) => a + g.byId[id].edgeLen(sg), 0), touched = new Set();
    for (let pass = 0; pass < 3; pass++) { let moved = false;
      for (const o of g.ops) { if (gathersOn(o)) continue;
        for (const j of o.joins || []) {
          if ([...j.a, ...j.b].some(([id, sg]) => !g.byId[id] || g.byId[id].spec.ribbon || (g.byId[id].spec.full && g.byId[id].spec.full.seg === sg))) continue;
          const la = len(j.a), lb = len(j.b); if (la < 2 || lb < 2) continue;
          const capA = j.a.some(e => e[1] === 'cap'), capB = j.b.some(e => e[1] === 'cap'); let ta = la, tb = lb;
          if (capA !== capB) { const r = capA ? la / lb : lb / la; if (r >= 0.995 && r <= 1.06) continue; if (capA) tb = la / 1.03; else ta = lb / 1.03; }
          else { const ad = Math.abs(la - lb); if (ad <= 1 || ad / Math.min(la, lb) <= 0.025) continue; ta = tb = (la + lb) / 2; }
          for (const [side, from, to] of [[j.a, la, ta], [j.b, lb, tb]]) { if (Math.abs(to - from) < 0.02) continue;
            for (const [id, sg] of side) { const p = g.byId[id], was = p.edgeLen(sg); SF.warpEdge(p, sg, was * to / from);
              p.trued = p.trued || {}; p.trued[sg] = { from: p.trued[sg] ? p.trued[sg].from : was, to: p.edgeLen(sg) }; touched.add(p); moved = true; } } } }
      if (!moved) break; }
    for (const p of touched) SF.reflat(p);
  };
  // Lengthen or shorten one edge of a flat piece. The piece is stretched along the run of that edge, fully at the edge and
  // not at all at the opposite side, so the rest of its outline keeps its length; what lies beyond the ends of the edge is
  // only carried along.
  SF.warpEdge = function (p, seg, want) {
    const side = p.segs[seg][0], W = p.nu + 1, N = p.flat.length / 2;
    for (let it = 0; it < 8; it++) { const e = p.edgeFlat(seg), L = p.edgeLen(seg); if (!(L > 0.01) || Math.abs(L - want) < 0.02) break;
      const a = e[0], b = e[e.length - 1]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy); if (d < 0.25 * L) break; dx /= d; dy /= d;
      const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2; let t0 = Infinity, t1 = -Infinity; for (const q of e) { const t = (q[0] - cx) * dx + (q[1] - cy) * dy; t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
      const k = clamp(want / L - 1, -0.25, 0.25);
      for (let n = 0; n < N; n++) { const i = n % W, jj = (n - i) / W, w = side === 'L' ? 1 - i / p.nu : side === 'R' ? i / p.nu : side === 'B' ? 1 - jj / p.nv : jj / p.nv;
        const t = clamp((p.flat[2 * n] - cx) * dx + (p.flat[2 * n + 1] - cy) * dy, t0, t1); p.flat[2 * n] += k * t * w * dx; p.flat[2 * n + 1] += k * t * w * dy; } }
  };
  // after its flat shape has been changed: centre it again and measure it again
  SF.reflat = function (p) {
    const W = p.nu + 1, N = p.flat.length / 2, f = p.flat; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < N; i++) { x0 = Math.min(x0, f[2 * i]); x1 = Math.max(x1, f[2 * i]); y0 = Math.min(y0, f[2 * i + 1]); y1 = Math.max(y1, f[2 * i + 1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; for (let i = 0; i < N; i++) { f[2 * i] -= cx; f[2 * i + 1] -= cy; } p.w = x1 - x0; p.h = y1 - y0;
    let area = 0; for (let j = 0; j < p.nv; j++) for (let i = 0; i < p.nu; i++) { const q = [j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i]; let sum = 0;
      for (let e = 0; e < 4; e++) { const a = q[e], b = q[(e + 1) % 4]; sum += f[2 * a] * f[2 * b + 1] - f[2 * b] * f[2 * a + 1]; } area += Math.abs(sum) / 2; }
    p.area = area;
  };

  // The validation engine. Every place where the garment's own numbers can be checked gives one check with one verdict:
  //   pass        the two edges are the same length
  //   ease        one is a little longer, by an amount a seam of that kind takes up (or it is gathered on purpose)
  //   warning     sewable, but something about it needs care (a stretch cloth sewn to one that does not stretch)
  //   unverified  the model has nothing to check this against; it is never counted as a pass
  //   fault       the pieces as drafted cannot be sewn together
  // The report's summary, its audit table, its instructions and its totals all read this one result.
  // Bands. A collar, a waistband, a cuff or a stocking welt is a strip stitched by one long edge to an edge of the garment.
  // The model draws the strip in place and stores the stitching, not the pair of edges; the pair is worked out here, so
  // that it can be checked like any other seam and both edges count as joined.
  const BAND_TO = [{ kind: 'neck', band: /^(collar|hood|neckBand)/i, seg: /^neck$/ }, { kind: 'waist', band: /^band$/, seg: /^(waist|top)$/ },
    { kind: 'cuff', band: /^cuff([LR])$/, seg: /^wrist$/, on: m => new RegExp('^sleeve' + m[1] + '$') }, { kind: 'welt', band: /^welt([LR])$/, seg: /^top$/, on: m => new RegExp('^leg' + m[1] + '$') }];
  SF.bandJoins = function (g) {
    const taken = new Set(), out = [], done = new Set();
    for (const o of g.ops) { for (const j of o.joins || []) for (const e of [...j.a, ...j.b]) taken.add(e[0] + '.' + e[1]); for (const st of o.stitch || []) if (st.e) taken.add(st.e); }
    for (const o of g.ops) { if ((o.joins || []).length || o.lay) continue;
      for (const st of o.stitch || []) { if (!st.e) continue; const [id, sg] = st.e.split('.'); if (done.has(id) || !g.byId[id]) continue;
        for (const R of BAND_TO) { const m = R.band.exec(id); if (!m) continue; const on = R.on ? R.on(m) : null, to = [], seg = R.kind === 'waist' && /\bhem\b/i.test(o.name) ? /^hem$/ : R.seg;
          for (const p of g.pieces) { if (p.id === id || p.spec.ribbon || BAND_TO.some(r => r.band.test(p.id)) || (on && !on.test(p.id))) continue; for (const name in p.spec.segs || {}) if (seg.test(name) && (R.kind === 'neck' || !taken.has(p.id + '.' + name))) to.push([p.id, name]); }
          // a band that carries a button or a buttonhole is cut longer than the edge it is sewn to: the extra is the lap
          const lap = g.trims.some(t => t.host === id) || g.ops.some(q => (q.holes || []).some(h => h[0] === id));
          done.add(id); out.push({ step: o.n, kind: R.kind, band: [id, sg], to, lap }); break; } } }
    // a waistband takes only what no other band is sewn to: the top of a sock under knickerbockers has its own welt
    const claimed = new Set(out.filter(b => b.kind !== 'waist').flatMap(b => b.to.map(t => t.join('.'))));
    for (const b of out) if (b.kind === 'waist') b.to = b.to.filter(t => !claimed.has(t.join('.')));
    return out;
  };

  // Edge coverage. The audit above checks the seams the model knows about; this asks the other question: is there an
  // edge nobody does anything with? Every stretch of every piece's outline must end up as one of
  //   join      sewn to another edge             hem       turned and stitched
  //   elastic   elastic sewn on                  closure   a zip, buttons or a lap
  //   stitched  stitched down on another piece   finish    wrapped by an overlock and left
  //   fold      the fold of a doubled band       ends      the short ends of a band, joined in a ring or turned in
  //   caught    caught in a later seam           opening   the hemmed mouth of a pocket
  //   free      meant to be left as cut (declared by the pattern)
  // and what is none of those is unassigned: a hole in the construction, which keeps the garment from being ready.
  SF.coverage = function (g) {
    const rank = ['finish', 'caught', 'stitched', 'closure', 'elastic', 'hem', 'join'], used = new Map(), applied = new Map();
    const put = (id, sg, d) => { const k = id + '.' + sg, was = used.get(k); if (!was || rank.indexOf(d) > rank.indexOf(was)) used.set(k, d); };
    for (const o of g.ops) {
      for (const j of o.joins || []) for (const [id, sg] of [...j.a, ...j.b]) put(id, sg, 'join');
      const d = { hem: 'hem', elastic: 'elastic', edge: 'finish', zip: 'closure', buttonhole: 'closure', button: 'closure' }[o.seam] || 'stitched';
      for (const st of o.stitch || []) if (st.e) { const [id, sg] = st.e.split('.'); put(id, sg, (o.joins || []).length && d === 'stitched' ? 'join' : d); }
      // a piece that a step brings and stitches down by position, with no row of its own, is stitched round its edge
      const drawn = new Set((o.lines || []).map(ln => ln.piece)); if (!(o.joins || []).length) for (const id of o.bring || []) if (g.byId[id] && !drawn.has(id)) applied.set(id, o.n);
      for (const e of o.caught || []) { const [id, sg] = e.split('.'); put(id, sg, 'caught'); }   /* an edge that a later seam catches as it passes */
    }
    for (const b of SF.bandJoins(g)) if (b.to.length) { put(b.band[0], b.band[1], 'join'); for (const [id, sg] of b.to) put(id, sg, 'join'); }
    const out = [], selfEdged = g.ops.some(o => o.selfEdged);   /* metal mesh: every edge is a finished row of rings */
    for (const p of g.pieces) { if (p.spec.ribbon || p.spec.kind === 'zip') continue;
      const free = p.spec.free === true || selfEdged ? null : new Set(p.spec.free || []), fold = new Set(p.spec.fold || []), ends = new Set(p.spec.ends || []);   /* ends: a strip's short ends, turned in, that the pattern names itself */
      const sideLen = (side, a, b) => { let L = 0, q = null; for (let k = 0; k <= 24; k++) { const t = a + (b - a) * k / 24, c = p.flatAt(side === 'L' ? 0 : side === 'R' ? 1 : t, side === 'B' ? 0 : side === 'T' ? 1 : t); if (q) L += Math.hypot(c[0] - q[0], c[1] - q[1]); q = c; } return L; };
      for (const side of ['L', 'R', 'B', 'T']) { const own = side.toLowerCase(), named = Object.entries(p.spec.segs || {}).filter(e => e[1][0] === side).map(e => ({ name: e[0], a: Math.min(e[1][1], e[1][2]), b: Math.max(e[1][1], e[1][2]) }));
        const all = [...named, { name: own, a: 0, b: 1 }], disp = sg => free === null || free.has(sg) ? 'free' : fold.has(sg) ? 'fold' : ends.has(sg) ? 'ends' : used.get(p.id + '.' + sg) || (applied.has(p.id) ? 'stitched' : '');
        const whole = disp(own), parts = named.length ? named : [{ name: own, a: 0, b: 1 }];
        // the stretches of this side that no named edge covers count as well
        if (named.length) { const cuts = [...new Set([0, 1, ...named.flatMap(n => [n.a, n.b])])].sort((x, y) => x - y); for (let i = 1; i < cuts.length; i++) { const m = (cuts[i - 1] + cuts[i]) / 2; if (!named.some(n => m > n.a && m < n.b)) parts.push({ name: own, a: cuts[i - 1], b: cuts[i], rest: true }); } }
        for (const sg of parts) { const len = sideLen(side, sg.a, sg.b); if (len < 4) continue;   /* a few centimetres between two seams is a corner, not an edge */
          // an edge also counts as dealt with when other edges on the same side, between them, cover most of it
          let d = (sg.rest ? '' : disp(sg.name)) || whole; if (!d) { let cov = 0, best = ''; for (const o2 of all) { const dd = o2 === sg ? '' : disp(o2.name); if (!dd) continue; const ov = Math.min(sg.b, o2.b) - Math.max(sg.a, o2.a); if (ov > 0) { cov += ov; best = best || dd; } } if (cov >= 0.6 * (sg.b - sg.a)) d = best; }
          out.push({ id: p.id, seg: sg.name, side, a: sg.a, b: sg.b, len, disposition: d || 'unassigned' }); } }
      // A strip sewn on by a long edge is a doubled band: its other long edge is the fold, and its short ends are joined to
      // each other where it goes all the way round, or turned in where it stops.
      const mine = out.filter(e => e.id === p.id), sum = sd => mine.filter(e => sd.includes(e.side)).reduce((a, e) => a + e.len, 0) / 2, lr = sum('LR'), bt = sum('BT'), long = Math.max(lr, bt), short = Math.min(lr, bt), longSides = lr > bt ? 'LR' : 'BT';
      if (short <= 14 && long >= 3 * short && mine.some(e => longSides.includes(e.side) && e.disposition !== 'unassigned')) for (const e of mine) if (e.disposition === 'unassigned') e.disposition = longSides.includes(e.side) ? 'fold' : 'ends';
      // the mouth of a patch pocket is hemmed before the pocket is stitched on, and stays open
      if (/pocket|cargo/i.test(p.id)) for (const e of mine) if (e.disposition === 'unassigned') e.disposition = 'opening'; }
    return out;
  };
  // The meaning audit. A step's own words can call for a part that nobody has drafted: a facing, a pocket bag, a lining. A step can
  // say what such parts are and what size to cut them (op.parts); a facing along edges that the step stitches is a strip as long as
  // those edges. Anything else it names is a part without a pattern, and the garment is not ready to cut until that is settled.
  const PART_WORDS = [['facing', /\bfac(ing|ings|ed)\b/i, /facing|faced|collarIn|placket/i], ['pocket bag', /\b(pocket bags?|bags? hangs?|the bag inside)\b/i, /bag/i], ['lining', /\b(lining|lined)\b/i, /lining|gusset|collarIn/i], ['gusset', /\bgussets?\b/i, /gusset/i], ['interlining', /\b(interlining|interfacing)\b/i, /interlining|interfacing/i]];
  SF.undrafted = function (g) {
    const out = [], seen = new Set();
    for (const o of g.ops) {
      for (const q of o.parts || []) out.push({ step: o.n, ...q });
      if (o.parts) continue;
      for (const [name, word, has] of PART_WORDS) { if (!word.test(o.note || '') || seen.has(name) || o.used.some(id => g.byId[id] && (has.test(id) || has.test(g.byId[id].name)))) continue; seen.add(name);
        const edges = name === 'facing' ? [...(o.stitch || []).filter(st => st.e).map(st => st.e), ...(o.joins || []).flatMap(j => j.a.map(e => e.join('.')))] : [], len = [...new Set(edges)].reduce((a, e) => { const [id, sg] = e.split('.'); return a + (g.byId[id] ? g.byId[id].edgeLen(sg) : 0); }, 0);
        out.push(len > 3 ? { step: o.n, name: 'Facing', n: 1, w: 5, h: len + 2, shaped: true } : { step: o.n, name }); } }
    return out;
  };
  SF.VERDICTS = ['pass', 'ease', 'warning', 'unverified', 'fault'];
  // Every garment on every standard figure, in its own cloth, through the audit. Returns how many came out ready, to
  // review and on hold, and which ones are held. The tests keep the number held from growing.
  SF.auditSweep = function (forms = Object.keys(SF.FORMS), fitOf = () => ({}), ids = Object.keys(SF.GARMENTS), mine = () => true) {
    const out = { ready: 0, review: 0, hold: 0, builds: 0, checks: 0, edges: 0, open: [], counts: Object.fromEntries(SF.VERDICTS.map(v => [v, 0])), held: [], broken: [] };
    for (const [fi, form] of forms.entries()) { const body = SF.makeBody({ ...(SF.FORMS[form].M || SF.FORMS[form]) });
      for (const [gi, id] of ids.entries()) { if (!mine(fi * ids.length + gi)) continue; let g; try { g = SF.buildGarment(id, body, fitOf(id, form)); } catch (e) { out.broken.push(`${id} on ${form}: ${e.message}`); continue; }
        const own = SF.GARMENTS[id].cloth, A = SF.audit(g, pid => SF.CLOTHS[(g.byId[pid] && g.byId[pid].spec.fab && g.byId[pid].spec.fab.cloth) || own] || {});
        out.builds++; out[A.status]++; out.checks += A.total; for (const v of SF.VERDICTS) out.counts[v] += A.counts[v];
        for (const c of A.checks) if (!SF.VERDICTS.includes(c.verdict)) out.broken.push(`${id} on ${form}: a check without a verdict`);
        out.edges += A.coverage.total; for (const e of A.coverage.open) out.open.push(`${id} on ${form}: ${e.id}.${e.seg}`);
        if (A.status === 'hold') out.held.push(`${id} on ${form}`); } }
    return out;
  };
  SF.audit = function (garment, clothOf, width = 150) {
    const cl = id => clothOf(id) || {}, len = (id, sg) => { const p = garment.byId[id]; if (!p) return 0; try { return p.edgeLen(sg); } catch (e) { return 0; } };
    const side = arr => { const items = arr.map(([id, seg]) => ({ id, seg, len: len(id, seg) })); return { items, len: items.reduce((a, b) => a + b.len, 0) }; };
    const worse = (a, b) => SF.VERDICTS.indexOf(a) >= SF.VERDICTS.indexOf(b) ? a : b, checks = [];
    const pair = (kind, o, A, B, inferred, lapped) => {
      const ids = [...A.items, ...B.items].map(x => x.id), kinds = [...new Set(ids.map(id => cl(id).kind).filter(Boolean))], knit = kinds.includes('knit'), head = [...A.items, ...B.items].some(x => x.seg === 'cap'), give = Math.min(...ids.map(id => cl(id).stretch || 0));
      const d = A.len - B.len, ad = Math.abs(d), base = Math.min(A.len, B.len) || 1, pct = ad / base * 100, limit = Math.max(head ? 8 : 2.5, Math.min(10, 2.5 + 0.2 * give)), gather = gathersOn(o);
      // How much longer one edge may be: 2.5 % on cloth that does not give (8 % round a sleeve head, which is cut to be eased), and more
      // the more the least stretchy cloth in the seam stretches, up to 10 %. On a short seam a centimetre is always easable.
      const lap = lapped && d > 0 && d <= 8 ? d : 0;   /* the band's own extension under its button */
      const fit = lap || ad <= Math.max(0.3, base * 0.01) ? 'pass' : gather || pct <= limit || ad <= (knit ? 1.5 : 1) ? 'ease' : 'fault', mixed = knit && kinds.some(k => k !== 'knit');
      const c = { kind, step: o.n, name: o.name, a: A, b: B, la: A.len, lb: B.len, d, pct, limit, head, gather: gather && fit === 'ease' && pct > limit, inferred: !!inferred, lap, mixed, fit, verdict: mixed ? worse(fit, 'warning') : fit, longer: d > 0 ? 'a' : 'b' };
      checks.push(c); return c; };
    const bands = SF.bandJoins(garment);
    for (const o of garment.ops) {
      const n0 = checks.length;
      for (const j of o.joins || []) pair('join', o, side(j.a), side(j.b));
      // a collar, hood, waistband, cuff or welt is stitched on by one edge; the model stores no join for it, so the pair is worked out and compared here
      for (const bj of bands) if (bj.step === o.n) { if (bj.to.length) pair(bj.kind, o, side([bj.band]), side(bj.to), true, bj.lap); else checks.push({ kind: bj.kind, step: o.n, name: o.name, verdict: 'unverified', ids: [bj.band[0]] }); }
      // A zip is checked against the stitching that holds it, one row down each tape. Where the two disagree the opening is
      // not fully drafted (a zip that runs on over a second piece, a fly with a curved row): unverified, not a fault.
      const zips = o.used.map(id => garment.byId[id]).filter(p => p && p.spec.kind === 'zip'), rowsOn = (o.lines || []).filter(ln => garment.byId[ln.piece] && garment.byId[ln.piece].spec.kind !== 'zip'), runOf = ls => { let run = 0; for (const ln of ls) { const p = garment.byId[ln.piece]; try { const pts = ln.uv.map(c => p.flatAt(c[0], c[1])); for (let i = 1; i < pts.length; i++) run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); } catch (e) { /* not laid flat */ } } return run; };
      if (zips.length > 1) {   // several zips in one step: each row of stitching belongs to the zip it lies nearest to, and every zip is checked on its own
        const mine = new Map(zips.map(z => [z, []])), midZ = new Map(zips.map(z => [z, [...Array(13)].map((_, i) => z.at(0.5, i / 12))]));
        for (const ln of rowsOn) { const p = garment.byId[ln.piece], at = [0.1, 0.5, 0.9].map(k => p.at(...ln.uv[Math.round(k * (ln.uv.length - 1))])); let best = null, bd = 1e9; for (const z of zips) { const Z = midZ.get(z), d = at.reduce((a, P) => a + Math.min(...Z.map(Q => dist(P, Q))), 0) / 3; if (d < bd) { bd = d; best = z; } } if (best && bd < Math.max(4, 0.4 * Math.max(best.w, best.h))) mine.get(best).push(ln); }
        for (const z of zips) { const zl = Math.max(z.w, z.h), open = runOf(mine.get(z)) / (z.spec.tapes || 2); checks.push(open < 3 ? { kind: 'zip', step: o.n, name: o.name, verdict: 'unverified', ids: [z.id], zip: zl } : { kind: 'zip', step: o.n, name: o.name, verdict: Math.abs(zl - open) > Math.max(2.5, open * 0.08) ? 'unverified' : 'pass', ids: [z.id], zip: zl, open }); }
      } else if (zips.length || o.seam === 'zip') { const zip = zips[0], zl = zip ? Math.max(zip.w, zip.h) : 0, run = runOf(o.lines ? o.lines.filter(ln => garment.byId[ln.piece] && garment.byId[ln.piece].spec.kind !== 'zip') : []);
        // A fly is different: one J-shaped row on one front, running down beside the zip and round below its end. Its opening
        // is how far that row reaches down the piece, less the turn below the zip; half its length means nothing.
        const onePiece = rowsOn.length > 0 && new Set(rowsOn.map(ln => ln.piece)).size === 1 && /fly/i.test(o.name);
        let open = run / ((zip && zip.spec.tapes) || 2);   /* tapes: 1 for the half of an open-ended zip, which has one row */
        if (onePiece) { try { const P = rowsOn.flatMap(ln => ln.uv.map(c => garment.byId[ln.piece].flatAt(c[0], c[1]))), ex = [0, 1].map(k => Math.max(...P.map(q => q[k])) - Math.min(...P.map(q => q[k]))); open = Math.max(ex[0], ex[1]) - 2.5; } catch (e) { /* not laid flat */ } }
        checks.push(!zl || open < 3 ? { kind: 'zip', step: o.n, name: o.name, verdict: 'unverified', ids: zip ? [zip.id] : [], zip: zl } : { kind: 'zip', step: o.n, name: o.name, verdict: Math.abs(zl - open) > Math.max(2.5, open * 0.08) ? 'unverified' : 'pass', ids: [zip.id], zip: zl, open }); }
      if (o.seam === 'superimposed' && !o.lay && checks.length === n0) checks.push({ kind: 'attach', step: o.n, name: o.name, verdict: 'unverified', ids: o.used.filter(id => garment.byId[id]) });
    }
    for (const p of garment.pieces) if (p.spec.kind !== 'zip' && cl(p.id).kind !== 'leather' && Math.min(p.w, p.spec.ribbon ? p.h : p.w) + 2 > width) checks.push({ kind: 'width', step: 0, name: p.name, verdict: 'fault', ids: [p.id], w: p.w });
    for (const p of garment.pieces) if (p.fitted) checks.push({ kind: 'drafted', why: 'neck', step: 0, name: p.name, verdict: 'pass', ids: [p.id], from: p.fitted.from, to: p.fitted.to });
    for (const p of garment.pieces) for (const sg in p.trued || {}) if (Math.abs(p.trued[sg].to - p.trued[sg].from) > 0.05) checks.push({ kind: 'drafted', why: 'trued', step: 0, name: p.name, verdict: 'pass', ids: [p.id], seg: sg, from: p.trued[sg].from, to: p.trued[sg].to });
    // the parts the steps speak of that have no pattern piece: cut by size where a size can be given, unverified where it cannot
    const parts = SF.undrafted(garment); for (const q of parts) if (!q.w) checks.push({ kind: 'part', step: q.step, name: q.name, verdict: 'unverified', ids: [] });
    const counts = Object.fromEntries(SF.VERDICTS.map(v => [v, 0])); for (const c of checks) if (c.kind !== 'drafted') counts[c.verdict]++;
    // and the edges nobody does anything with: an unassigned edge keeps the garment from being ready, whatever the seams say
    const edges = SF.coverage(garment), open = edges.filter(e => e.disposition === 'unassigned'), by = {}; for (const e of edges) by[e.disposition] = (by[e.disposition] || 0) + 1;
    return { checks, counts, total: checks.filter(c => c.kind !== 'drafted').length, parts, coverage: { edges, total: edges.length, open, by }, status: counts.fault ? 'hold' : counts.unverified || counts.warning || open.length ? 'review' : 'ready' };
  };

  // Seam walk: flat length of both sides of a join, for the tests and the operation list.
  SF.seamWalk = function (garment, join) {
    const L = side => side.reduce((s, [pid, seg]) => s + garment.byId[pid].edgeLen(seg), 0);
    return [L(join.a), L(join.b)];
  };

  // Marker: lay the pieces on cloth of a fixed width, grain along the length. Returns placements and the length used.
  SF.makeMarker = function (pieces, width = 150, gap = 2.5) {
    const items = pieces.filter(p => p.spec.kind !== 'zip').map(p => ({ p, w: p.w + gap, h: p.h + gap })).sort((a, b) => b.h - a.h || b.w - a.w);
    const place = {}, cols = []; let area = 0;
    // columns run along the cloth length (flat y is the grain); each column is split into cells across the width,
    // and short pieces stack along the length inside a cell
    for (const it of items) {
      let cell = null, col = null;
      for (const c of cols) { cell = c.cells.find(k => it.w <= k.w + 1e-6 && it.h <= k.rem + 1e-6); if (cell) { col = c; break; } }
      if (!cell) {
        col = cols.find(c => c.used + it.w <= width + 1e-6 && it.h <= c.len + 1e-6);
        if (!col) { col = { at: cols.reduce((s, c) => s + c.len, 0), len: it.h, used: 0, cells: [] }; cols.push(col); }
        cell = { x: col.used, w: it.w, rem: col.len, at: 0 }; col.cells.push(cell); col.used += it.w;
      }
      place[it.p.id] = { along: col.at + cell.at + it.h / 2, across: cell.x + it.w / 2 };
      cell.at += it.h; cell.rem -= it.h; area += it.p.area;
    }
    const length = cols.reduce((s, c) => s + c.len, 0);
    return { place, length, width, used: Math.max(...cols.map(c => c.used)), efficiency: area / (length * width), area };
  };
})();
// ============================================================ part 3: cloths and prints (tiling textures, pure functions)
(() => {
  const { lerp, clamp, smooth, TAU } = SF;
  SF.TILE_CM = 24;   // one texture tile covers 24 cm of cloth
