// A flat bottom is as thick as the weight needs, whether or not other drawers of the cabinet are for bins; and the drawers for bins keep their floor.
'use strict';
const Fit = require('../fit.js'), Bottoms = require('../bottoms.js'), wrong = []; let n = 0;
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
if (wrong.length) { console.error(wrong.slice(0, 12).join('\n') + `\n${wrong.length} of ${n} floors WRONG`); process.exit(1); }
console.log(`floors: ${n} cabinets, every flat bottom as thick as its weight needs`);
