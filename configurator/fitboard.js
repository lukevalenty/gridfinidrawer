// The fit board: one print that shows how a printer prints with one filament, and what the page does with the answer. EXPERIMENTAL. The board itself is model/fit_board.scad, its page fitboard_ui.js.
//   Two rows of real joints, one insert each, numbered from loose (1) to tight (5). The answer is always the highest number the insert goes into by hand: [guide, long], or null for a row that was left out.
//     guide    outlines: does it print fat or thin?  Every number is 0.025 mm a face
//     long     lies crosswise to its row: are X and Y equally long?  Another number than the guide's: 0.1 mm for each, over 115.5 mm
//   What comes of it goes into the print file, never into the shapes: outlines as settings of each part, the length as a stretch along Y. So every part has the same shape for everybody.
//   GOOD: the numbers of the two printers on which all fits were tried out, white and light gray, both PLA Basic. With them nothing is changed: labels, hinge pins, sliders and joints come out well as they are.
//   Other printers are brought to the nearer end of GOOD, and half a number less than that (SURE), as a reading is no better: rather a little too little than a correction that is not needed.
//   3 prints true (0 to 0.0125 mm a face too fat), so the firm shape of the joints is made for joint_fit = 0.
//   Boards before counted otherwise (signs: a dot, a square). Their numbers were kept as `fits` and `fit2` and are not used; those of the boards since (sign: a triangle) are `fit3`.
//   It also keeps the narrowest place of the cabinet's hooks open: 0.25 mm, which can print shut on a printer that prints fatter.
//   The board does not test the hooks: they bend, so they go in anyway. Nor the short slide of drawer sides: its narrow place is inside the lug, between two outlines, so the guide's number is right for it too.
//   NOT USED YET (USED = false): the first two boards read 2 and 1 on printers whose parts fit well, so the page would have made all their parts slimmer for nothing. In those boards height and inner corners decided, not
//   only the side walls. The numbers are kept, but no print file changes until prints have shown which number means "nothing to do".
//   Everything stays as it was without numbers. They belong to a printer, a filament and how the printer is set now; they are kept with the printer on this device (printplan.js: units) and are never in a link.
//   Kept by the kind of filament ("PLA Basic"), and for a color that has its own board by kind and code ("PLA Basic|10100"), which goes first.
// Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Filaments = node ? require('./filaments.js') : root.Filaments;
const USED = false, GOOD = [3, 4], MOST = 5, SURE = 0.5, THIN = -0.035, ROWS = ['guide', 'long'], STEP = 0.025, LONG = 115.5;
const less = v => Math.sign(v) * Math.max(0, Math.abs(v) - SURE), off = g => g < GOOD[0] ? less(g - GOOD[0]) : g > GOOD[1] ? less(g - GOOD[1]) : 0, r4 = v => Math.round(v * 1e4) / 1e4, r3 = v => Math.round(v * 1000) / 1000, r5 = v => Math.round(v * 1e5) / 1e5;
const clean = a => { if (!Array.isArray(a)) return null; const l = ROWS.map((_, i) => Number.isInteger(a[i]) && a[i] >= 1 && a[i] <= MOST ? a[i] : null); return l.some(Boolean) ? l : null; };
const kind = code => { const f = Filaments.get(code); return [f.brand, f.typeName].filter(Boolean).join(' '); };
const keyOf = (code, own) => own ? `${kind(code)}|${code}` : kind(code);
// the numbers as they are kept, from a store or a file: { key: [..] }
const tidy = o => { const out = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o).slice(0, 60)) { const l = clean(v), key = String(k).replace(/[\u0000-\u001f<>]/g, '').slice(0, 80); if (l && key && key !== '__proto__') out[key] = l; } return out; };
// of this filament: its own numbers, or those of its kind. borrowed: they are from another color
const find = (fits, code) => { if (!fits || !code) return null; const own = fits[keyOf(code, true)], all = fits[keyOf(code)]; return own ? { n: own, borrowed: false } : all ? { n: all, borrowed: true } : null; };
// what to do for these numbers: { contour (mm a face, + is wider), y (stretch along the plate's Y) }. part: further in than THIN a wall of the sliders is too narrow for its two lines, and is left out
function correct(n, part) {
  n = clean(n); if (!n) return { contour: 0, y: 1 }; const [g, l] = n;      // the long one is too tight: X is too long for Y
  return { contour: r4(g ? Math.max(/^slider/.test(part || '') ? THIN : -1, off(g) * STEP) : 0), y: r5(1 + (g && l && Math.abs(g - l) > 1 ? less(g - l) : 0) * 0.1 / LONG) };
}
const nothing = c => !c.contour && c.y === 1;
// known well enough for parts that are made with less room (joint_style "mixed" with a fit number)
const firm = n => { n = clean(n); return USED && !!(n && n[0] > 1 && n[1]); };
// L: Plater.layout(). fit(code) => numbers or null. Changes the file's parts, and says for which filaments
function apply(L, fit, used = USED) {
  if (!used) return L;
  const S = L.spec, done = new Map(), c = S.objects.map(o => { const f = L.filaments[o.extruder - 1], n = f && fit(f.code), k = n && correct(n, o.part); if (n) done.set(f.code, k); return k && !nothing(k) ? k : null; });
  S.objects = S.objects.map((o, i) => c[i] ? { ...o, settings: { ...o.settings, ...(c[i].contour ? { xy_contour_compensation: String(c[i].contour), xy_hole_compensation: String(-c[i].contour) } : {}) } } : o);
  S.instances = S.instances.map(it => c[it.obj] && c[it.obj].y !== 1 ? { ...it, sy: c[it.obj].y } : it);
  if (done.size) { L.calibrated = [...done].map(([code, k]) => ({ code, ...k })); S.notes = `${S.notes || ''}\nCorrected with the numbers of the fit board: ${[...done.keys()].map(k => Filaments.get(k).label).join(', ')}.\n`; }
  return L;
}
// in words, for the person
function says(n, used = USED) {
  n = clean(n); if (!n) return []; if (!used) return ['Kept. They do not change your print files yet: we are still testing what the numbers mean.']; const [g, l] = n, out = [];
  if (g) out.push(!off(g) ? 'Just right.' : g === 1 ? 'It prints fat. The page makes up for it.' : g < GOOD[0] ? 'It prints a tiny bit fat. The page makes up for it.' : 'It prints a tiny bit thin. The page makes up for it.');
  if (g === 1) out.push('1 is the end of the scale, so it may be even fatter than that. Run the flow calibration in your slicer, then print a new board.');
  if (g && l) out.push(correct(n).y === 1 ? 'Both directions come out equally long.' : 'One direction comes out a tiny bit longer. The page makes up for it.');
  return out;
}
// a number that is far from the other is more often a slip than a printer
const odd = n => { n = clean(n); return !!(n && n[0] && n[1] && Math.abs(n[0] - n[1]) >= 3); };

// ---------------------------------------------------------------- its print. The pieces keep the way they lie: the stick along X, its row along Y
const BOX = [156, 126.4], PARTS = [['board', 'FIT BOARD', -8, 18.7], ['guide', 'GUIDE, triangle', -60, -40], ['long', 'LONG, bar', 72, 0]];      // where each one's middle is, from the middle of all
function place(bed) {
  const no = bed.no || [], g = 3, ok = (x, y) => x - BOX[0] / 2 >= g && y - BOX[1] / 2 >= g && x + BOX[0] / 2 <= bed.w - g && y + BOX[1] / 2 <= bed.d - g && no.every(([a, b, c, d]) => x + BOX[0] / 2 <= a - g || x - BOX[0] / 2 >= c + g || y + BOX[1] / 2 <= b - g || y - BOX[1] / 2 >= d + g);
  let best = null; const cx = bed.both ? (bed.both[0] + bed.both[1]) / 2 : bed.w / 2, cy = bed.d / 2;
  for (let x = 2; x < bed.w; x += 2) for (let y = 2; y < bed.d; y += 2) if (ok(x, y)) { const d = Math.hypot(x - cx, y - cy); if (!best || d < best.d) best = { x, y, d }; }
  return best && PARTS.map(([, , dx, dy], ref) => ({ ref, x: best.x + dx, y: best.y + dy, rot: 0 }));
}
// letters the engraving has a shape for; a name in others is left out rather than printed as boxes
const word = (t, or) => { const s = String(t || '').replace(/[^\u0020-\u007e\u00a1-\u024f\u0370-\u04ff]/g, '').replace(/["\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30); return s || or; };
// the names on the board's free bar, on the face that lies on the bed: for the engine, /part.stl is the board (worker.js: 'mark'). H, F: the board's depth and that bar's
const source = (name, what, { H, F }) => { const t = `${word(name, 'My printer')}   ${word(what, 'filament')}`, w = Math.min(124, t.length * 2.9); return `difference(){import("/part.stl");translate([0,${r3(H / 2 - F / 2)},0])rotate([180,0,0])translate([0,0,-0.6])resize([${r3(w)},0,1])linear_extrude(1)text("${t}",size=4,font="Liberation Sans:style=Bold",halign="center",valign="center");}`; };
// data: fit_board.json. As Plater.parseSTL gives them
const mesh = d => { const V = Float32Array.from(d.V, v => v / 1000), T = Uint32Array.from(d.T), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < V.length; i++) { const k = i % 3; if (V[i] < lo[k]) lo[k] = V[i]; if (V[i] > hi[k]) hi[k] = V[i]; } return { V, T, size: hi.map((h, k) => h - lo[k]), centre: [0, 0, 0] }; };
// what Plater.layout() needs for it
const plan = PARTS.map(([k, name]) => ({ part: 'fit_' + k, name, qty: 1, settings: k === 'board' ? { top_shell_layers: '3', top_shell_thickness: '0', bottom_shell_layers: '2', sparse_infill_density: '10%' } : {}, subs: [] }));
const job = (code, bed, name) => { const items = place(bed); return items && { order: [code], parts: plan.map(() => ({ body: code, subs: [] })), plates: [{ name, items }] }; };

const api = { USED, GOOD, MOST, ROWS, PARTS, clean, tidy, kind, keyOf, find, correct, nothing, firm, apply, says, odd, place, word, source, mesh, plan, job };
if (node) module.exports = api; else root.FitBoard = api;
})(typeof self !== 'undefined' ? self : this);
