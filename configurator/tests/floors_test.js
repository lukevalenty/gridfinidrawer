// A flat bottom is as thick as the weight needs, whether or not other drawers of the cabinet are for bins; and the drawers for bins keep their floor.
'use strict';
const Fit = require('../fit.js'), Bottoms = require('../bottoms.js'), wrong = []; let n = 0, most = 0;
const base = { num_drawers: 2, bin_units: 6, drawer_bin_units: [], drawer_bottom: 'gridfinity', drawer_bottoms: [], drawer_slides: 'sliders', drawer_slides_each: [], handle_style: 'original', handle_style_each: [], divider_layouts: [], drawer_lock: 'none', label_texts: [] };
const thick = (x, covered) => Math.min(Math.max(3.8, x.flat_floor_thickness || 0), 4.65 + x.grid_extra_thickness + (covered ? 1.4 : 0) - 1.2);      // (lib/bottoms.scad: bt_t)
for (let w = 1; w <= 8; w++) for (let d = 2; d <= 8; d++) for (const load of Object.keys(Fit.LOADS)) for (const covered of [false, true]) for (const lock of w > 3 ? ['none', 'blade'] : ['none']) {
  const at = (...b) => Fit.auto({ use: 'workshop', bed: 'h3c', load, params: { covered_drawers: covered, drawer_lock: lock } }, k => ({ ...base, grid_width: w, grid_depth: d, covered_drawers: covered, drawer_lock: lock, drawer_bottoms: b })[k]);
  const need = Bottoms.plate(Fit.LOADS[load].kg, w, d), bins = at('gridfinity', 'gridfinity'), say = `${w} x ${d}, ${load}, ${covered ? 'covered' : 'open'}, ${lock}`;
  for (const b of ['flat', 'pencils', 'dividers']) for (const L of [[b, b], [b, 'gridfinity'], ['gridfinity', b]]) {
    const x = at(...L), t = thick(x, covered); n++;
    if (t < need - 1e-6) wrong.push(`${say}, ${L.join(' + ')}: ${t} mm instead of ${need}`);
    if (L.includes('gridfinity') && (x.grid_extra_thickness < bins.grid_extra_thickness || x.open_pockets !== bins.open_pockets || x.closed_floor !== bins.closed_floor)) wrong.push(`${say}, ${L.join(' + ')}: the floor for bins changed`);
  }
}
// drawers without sliders whose front clicks on (the lowest one always is): the lowest floor that holds the weight for them, closed only where a skin has room, never less than the others need, and stable
for (let w = 1; w <= 8; w++) for (let d = 2; d <= 8; d++) for (const load of Object.keys(Fit.LOADS)) for (const covered of [false, true]) for (const slides of [['simple', 'simple'], ['simple', 'sliders']]) {
  const kg = Fit.LOADS[load].kg, all = { ...base, grid_width: w, grid_depth: d, drawer_slides_each: slides, handle_style: 'flip_pull', simple_drawer_build: 'one_piece', covered_drawers: covered }, say = `${w} x ${d}, ${load}, ${covered ? 'covered' : 'open'}, ${slides}`;
  const auto = params => Fit.auto({ use: 'workshop', bed: 'h3c', load, params: { covered_drawers: covered, ...params } }, k => ({ ...all, ...params })[k]), x = auto({}), was = Fit.floorPick(kg, w, d, covered, false), high = f => f.grid_extra_thickness + (f.low_drawers ? 1.1 : 2.5); n++;
  if (!x.open_pockets) continue;
  const start = Fit.START[covered ? 'covered' : x.low_drawers ? 'low' : 'open'], skin = covered || x.closed_floor, need = Fit.depthFor(kg, w, d, 2) - 4.65;
  if (skin && !Fit.closes(x.grid_extra_thickness, start)) wrong.push(say + ': no room for its skin'); if (Fit.worth(x.grid_extra_thickness, start, skin) < need - 1e-6) wrong.push(say + ': too weak');
  if (slides[1] === 'sliders' && high(x) < high(was) - 1e-6) wrong.push(say + ': the drawers with sliders need more'); most = Math.max(most, high(x) - high(was));
  for (const k of ['grid_extra_thickness', 'closed_floor', 'low_drawers']) if (k !== 'closed_floor' || !covered) { const y = auto({ [k]: x[k] }); if (['grid_extra_thickness', 'closed_floor', 'low_drawers'].some(q => y[q] !== x[q])) wrong.push(`${say}: ${k} set to its own automatic value changes the others`); }
}
if (wrong.length) { console.error(wrong.slice(0, 12).join('\n') + `\n${wrong.length} of ${n} floors WRONG`); process.exit(1); }
console.log(`floors: ${n} cabinets, every flat bottom as thick as its weight needs, simple drawers at most ${most} mm higher for their floors`);
