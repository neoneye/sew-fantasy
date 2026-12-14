// -------- an order: what decides a garment's pieces, as plain data
// The choices on the page that change what is cut and sewn (not the pose it is shown in, the shoes or the make-up): the
// garment, the figure's measurements, its fit, its cloths and its thread. SF.buildOrder builds the figure and the garment
// from one as the page does, and the instructions and the pattern files are made from that alone (SF.order), so they can
// be made again in the browser or in Node from a saved spec (tools/pattern.mjs): the same spec gives the same pieces.
//   { garment: 'floralsundress', form: 'w', mode: 'figure', measures: { height: 168, … }, fit: { … },
//     fabric: { cloth, print, colour }, over: { pieceId: { cloth, print, colour } }, thread: '#…' }
// Anything left out is the garment's own or the standard figure's.
SF.orderSpec = function (s = {}) {
  const id = s.garment, G = SF.GARMENTS[id]; if (!G) throw new Error(`no such garment: ${id}`);
  const form = SF.FORMS[s.form] ? s.form : 'w';
  return { garment: id, form, mode: s.mode === 'stand' ? 'stand' : 'figure', measures: { ...SF.FORMS[form], ...(s.measures || {}) },
    fit: { ...SF.defaultFit(id), ...(s.fit || {}) }, fabric: { cloth: G.cloth, print: G.print, colour: G.colour, ...(s.fabric || {}) },
    over: JSON.parse(JSON.stringify(s.over || {})), thread: s.thread || G.thread };
};
// The measurements a figure is built from: on a dress form, its own with the limbs at rest (a form has none to pose)
SF.orderMeasures = (M, mode) => mode === 'stand' ? { ...M, ...Object.fromEntries(SF.POSE.map(d => [d.key, d.def])), ...Object.fromEntries(SF.POSE_R.map(d => [d.key, undefined])) } : M;
SF.buildOrder = function (s) {
  const spec = SF.orderSpec(s), body = SF.makeBody(SF.orderMeasures(spec.measures, spec.mode));
  return { spec, body, garment: SF.buildGarment(spec.garment, body, spec.fit) };
};
// What is made from a built order: the instructions (docModelOf, then docHTML, docMD or docJSON) and the pattern
// (patternModelOf, then patternPDF with a paper from PAPERS, or patternDXF).
SF.order = { docModel: docModelOf, docHTML, docPage, docMD, docJSON, patternModel: patternModelOf, patternPDF, patternDXF, PAPERS };
