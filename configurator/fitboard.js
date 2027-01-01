// The fit board: one print that shows how a printer prints with one filament, and what the page does with the answer. EXPERIMENTAL. The board itself is fit_board.json, fixed data: its numbers have to go on meaning the same, its page fitboard_ui.js.
//   Two rows of real joints, one insert each, numbered from loose (1) to tight (5). The answer is always the highest number the insert goes into by hand: [guide, long], or null for a row that was left out.
//     guide    outlines: does it print fat or thin?  Every number is 0.025 mm a face
//     long     lies crosswise to its row: are X and Y equally long?  One number less than the guide's: 0.1 mm apart over 115.5 mm. But not which of them is longer: the bar jams either way (worked out on the board's shapes)
//   What comes of the guide goes into the print file, never into the shapes of parts: outlines as settings of each part. Two exceptions: the cabinet's panels, see HOLD.
//   (Until 31 December 2026 a file was stretched along Y when the two numbers were two or more apart. That was a guess at the direction, and as often wrong as right.)
//   GOOD: the numbers of the two printers on which all fits were tried out, white and light gray, both PLA Basic. With them nothing is changed: labels, hinge pins, sliders and joints come out well as they are.
//   Other printers are brought to the nearer end of GOOD, and half a number less than that (SURE), as a reading is no better: rather a little too little than a correction that is not needed.
//   3 prints true (0 to 0.0125 mm a face too fat), so for it the model is drawn with joint_fit = 0.
//   Boards before counted otherwise (signs: a dot, a square). Their numbers were kept as `fits` and `fit2` and are not used; those of the boards since (sign: a triangle) are `fit3`.
//   It also keeps the narrowest place of the cabinet's hooks open: 0.25 mm, which can print shut on a printer that prints fatter.
//   The board does not test the hooks: they bend, so they go in anyway. Nor the short slide of drawer sides: its narrow place is inside the lug, between two outlines, so the guide's number is right for it too.
//   Everything stays as it was without numbers. They belong to a printer, a filament and how the printer is set now; they are kept with the printer on this device (printplan.js: units) and are never in a link.
//   Kept by the kind of filament ("PLA Basic"), and for a color that has its own board by kind and code ("PLA Basic|10100"), which goes first.
// Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Filaments = node ? require('./filaments.js') : root.Filaments;
const USED = true, GOOD = [3, 4], MOST = 5, SURE = 0.5, THIN = -0.035, ROWS = ['guide', 'long'], STEP = 0.025;
const less = v => Math.sign(v) * Math.max(0, Math.abs(v) - SURE), off = g => g < GOOD[0] ? less(g - GOOD[0]) : g > GOOD[1] ? less(g - GOOD[1]) : 0, r4 = v => Math.round(v * 1e4) / 1e4, r3 = v => Math.round(v * 1000) / 1000;
const clean = a => { if (!Array.isArray(a)) return null; const l = ROWS.map((_, i) => Number.isInteger(a[i]) && a[i] >= 1 && a[i] <= MOST ? a[i] : null); return l.some(Boolean) ? l : null; };
const kind = code => { const f = Filaments.get(code); return [f.brand, f.typeName].filter(Boolean).join(' '); };
const keyOf = (code, own) => own ? `${kind(code)}|${code}` : kind(code);
// the numbers as they are kept, from a store or a file: { key: [..] }
const tidy = o => { const out = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o).slice(0, 60)) { const l = clean(v), key = String(k).replace(/[\u0000-\u001f<>]/g, '').slice(0, 80); if (l && key && key !== '__proto__') out[key] = l; } return out; };
// of this filament: its own numbers, or those of its kind. borrowed: they are from another color
const find = (fits, code) => { if (!fits || !code) return null; const own = fits[keyOf(code, true)], all = fits[keyOf(code)]; return own ? { n: own, borrowed: false } : all ? { n: all, borrowed: true } : null; };
// what to do for these numbers: { contour (mm a face, + is wider) }. part: further in than THIN a wall of the sliders is too narrow for its two lines, and is left out
function correct(n, part) { n = clean(n); return { contour: n && n[0] ? r4(Math.max(/^slider/.test(part || '') ? THIN : -1, off(n[0]) * STEP)) : 0 }; }
const nothing = c => !c.contour;
// HOLD: how firmly the cabinet's panels may sit at the end of their way (joint_hold in the model). 'easy' goes together on every usual printer and keeps a little play. 'snug' closes those rooms, and that is only safe
// for printers whose numbers are known. Worked out on the real shapes (checks/check_errors.py): up to 0.0125 mm a face from what was expected it closes by hand, at 0.025 too fat no longer.
//   fit     joint_fit for the model: how much thinner than drawn the faces still come out after correct(). 2: -0.0125, 3: 0, 4: 0.025, 5: 0.0375. Thinner than that only means a little more play
//   easy    no numbers, or only one of the two; 1 (the end of the scale: it may be fatter still); 2 where the slicer does not take the correction (set: false)
//   also easy: a cabinet too large for how alike X and Y are, because panels often lie crosswise to each other on the plates, and then their feet and pockets are not equally far apart. What a board can show leaves about
//           0.05 mm over 115 when its two numbers are the same, 0.1 when they are one apart. Snug takes the first up to 4 units wide and deep (at 6 it jams), the second up to 2 (at 3 it jams); easy takes both. REACH
// A cabinet has one fit, also when its panels come from several printers: that of the fattest. The others then come out a little looser, never too tight. Snug and easy panels go together, too.
const PANELS = ['cabinet_bottom', 'cabinet_top', 'cabinet_side_left', 'cabinet_side_right', 'cabinet_back'];
const REACH = [4, 2], reach = n => REACH[Math.abs(n[0] - n[1])] || 0;
// one printer with one filament: { fit } or { why: 'unknown' | 'half' | 'fat' | 'long' }. set: its print files carry the correction; size: how many units the cabinet is wide or deep, whichever is more
function snug(n, set, size = 1) {
  n = clean(n); if (!USED || !n) return { why: 'unknown' }; const [g, l] = n; if (!g || !l) return { why: 'half' };
  if (g === 1 || g < GOOD[0] && !set) return { why: 'fat' }; if (size > reach(clean(n))) return { why: 'long' };
  return { fit: r4(-((3 - g) * STEP + (set ? correct(n).contour : 0))) };
}
// all of them: [{ n, set, size, ...who }] => { hold, fit, stop: those because of whom it stays easy }
function hold(list) {
  const l = list.map(x => ({ ...x, ...snug(x.n, x.set, x.size) })), stop = l.filter(x => x.why);
  return !l.length || stop.length ? { hold: 'easy', fit: 0, stop } : { hold: 'snug', fit: Math.min(...l.map(x => x.fit)), stop };
}
// L: Plater.layout(). fit(code) => numbers or null. Changes the file's parts, and says for which filaments
function apply(L, fit, used = USED) {
  if (!used) return L;
  const S = L.spec, done = new Map(), c = S.objects.map(o => { const f = L.filaments[o.extruder - 1], n = f && fit(f.code), k = n && correct(n, o.part); if (n) done.set(f.code, k); return k && !nothing(k) ? k : null; });
  S.objects = S.objects.map((o, i) => c[i] ? { ...o, settings: { ...o.settings, ...(c[i].contour ? { xy_contour_compensation: String(c[i].contour), xy_hole_compensation: String(-c[i].contour) } : {}) } } : o);
  if (done.size) { L.calibrated = [...done].map(([code, k]) => ({ code, ...k })); S.notes = `${S.notes || ''}\nCorrected with the numbers of the fit board: ${[...done.keys()].map(k => Filaments.get(k).label).join(', ')}.\n`; }
  return L;
}
// in words, for the person
function says(n, used = USED) {
  n = clean(n); if (!n) return []; if (!used) return ['Kept. They do not change your print files yet: we are still testing what the numbers mean.']; const [g, l] = n, out = [];
  if (g) out.push(!off(g) ? 'Just right.' : g === 1 ? 'It prints fat. The page makes up for it.' : g < GOOD[0] ? 'It prints a tiny bit fat. The page makes up for it.' : 'It prints a tiny bit thin. The page makes up for it.');
  if (g === 1) out.push('1 is the end of the scale, so it may be even fatter than that. Run the flow calibration in your slicer, then print a new board.');
  if (g && l) out.push(Math.abs(g - l) < 2 ? 'Both directions come out about equally long.' : 'One direction comes out longer than the other. The page cannot tell which. Run your printer’s own calibration, then print a new board.');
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

const api = { USED, GOOD, MOST, ROWS, PARTS, clean, tidy, kind, keyOf, find, correct, nothing, PANELS, REACH, reach, snug, hold, apply, says, odd, place, word, source, mesh, plan, job };
if (node) module.exports = api; else root.FitBoard = api;
})(typeof self !== 'undefined' ? self : this);
