// The fit board: one print that shows how a printer prints with one filament, and what the page does with the answer. EXPERIMENTAL. The board itself is fit_board.scad, its page fitboard_ui.js.
//   Three rows, one insert each, numbered from loose (1) to tight (7). The answer is always the highest number the insert goes into by hand: [plus, stick, square], or null for a row that was left out.
//     plus     outlines: does it print fat or thin?  0.1 mm of room from one number to the next, over four faces, so 0.025 a face
//     stick    printed along X, its row lies along Y: are both ways equally long?  Another number than the plus: 0.1 mm for each, over 112 mm
//     square   stands on its tip while it prints: is the first layer squashed wider?  Fewer than the plus: 0.05 a face for each
//   What comes of it goes into the print file, never into the shapes: outlines and the first layer as settings of each part, the length as a stretch along Y. So every part has the same shape for everybody.
//   ZERO is the number at which nothing has to be done: that of the printers on which all fits were tried out. PROVISIONAL, until those have printed a board; so within BAND of it outlines are left alone.
//   (Two numbers fatter than that, the narrowest place of the cabinet's hooks, 0.25 mm, prints shut: from there on it has to be corrected)
//   Everything stays as it was without numbers. They belong to a printer, a filament and how the printer is set now; they are kept with the printer on this device (printplan.js: units) and are never in a link.
//   Kept by the kind of filament ("PLA Basic"), and for a color that has its own board by kind and code ("PLA Basic|10100"), which goes first.
// Runs in node too.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Filaments = node ? require('./filaments.js') : root.Filaments;
const ZERO = 4, BAND = 1, MOST = 7, ROWS = ['plus', 'stick', 'square'], STEP = 0.025, LONG = 112;
const LEAST = -0.035, UP = 0.05;      // how far outlines are moved at most: further in, a wall of the sliders is too thin for two lines and is left out; further out, narrow slits close
const r3 = v => Math.round(v * 1000) / 1000, r5 = v => Math.round(v * 1e5) / 1e5;
const clean = a => { if (!Array.isArray(a)) return null; const l = ROWS.map((_, i) => Number.isInteger(a[i]) && a[i] >= 1 && a[i] <= MOST ? a[i] : null); return l.some(Boolean) ? l : null; };
const kind = code => { const f = Filaments.get(code); return [f.brand, f.typeName].filter(Boolean).join(' '); };
const keyOf = (code, own) => own ? `${kind(code)}|${code}` : kind(code);
// the numbers as they are kept, from a store or a file: { key: [..] }
const tidy = o => { const out = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o).slice(0, 60)) { const l = clean(v), key = String(k).replace(/[\u0000-\u001f<>]/g, '').slice(0, 80); if (l && key && key !== '__proto__') out[key] = l; } return out; };
// of this filament: its own numbers, or those of its kind. borrowed: they are from another color
const find = (fits, code) => { if (!fits || !code) return null; const own = fits[keyOf(code, true)], all = fits[keyOf(code)]; return own ? { n: own, borrowed: false } : all ? { n: all, borrowed: true } : null; };
// what to do for these numbers: { contour (mm a face, + is wider), foot (mm more taken off the first layer), y (stretch along the plate's Y) }
function correct(n) {
  n = clean(n); if (!n) return { contour: 0, foot: 0, y: 1 }; const [p, st, sq] = n, off = p ? p - ZERO : 0;
  const contour = Math.abs(off) <= BAND ? 0 : Math.max(LEAST, Math.min(UP, off * STEP));
  const d = p && st ? p - st : 0, y = 1 + Math.max(-3, Math.min(3, d)) * 0.1 / LONG;      // the stick is too tight: X is too long for Y
  const f = p && sq ? p - sq : 0, foot = f < 2 ? 0 : Math.min(0.1, (f - 1) * 0.05);
  return { contour: r3(contour), foot: r3(foot), y: r5(y) };
}
const nothing = c => !c.contour && !c.foot && c.y === 1;
// good enough for parts that are made with less room (joint_style "mixed" with a fit number): known, and not further off than the page can put right
const firm = n => { n = clean(n); return !!(n && n[0] > 1 && n[1] && Math.abs(n[0] - n[1]) <= 3); };
// L: Plater.layout(). fit(code) => numbers or null. Changes the file's parts, and says for which filaments
function apply(L, fit) {
  const S = L.spec, done = new Map(), usual = S.project && +[].concat(S.project.elefant_foot_compensation)[0], c = S.objects.map(o => { const f = L.filaments[o.extruder - 1], n = f && fit(f.code), k = n && correct(n); if (n) done.set(f.code, k); return k && !nothing(k) ? k : null; });
  S.objects = S.objects.map((o, i) => c[i] ? { ...o, settings: { ...o.settings, ...(c[i].contour ? { xy_contour_compensation: String(c[i].contour), xy_hole_compensation: String(-c[i].contour) } : {}), ...(c[i].foot && Number.isFinite(usual) ? { elefant_foot_compensation: String(r3(usual + c[i].foot)) } : {}) } } : o);
  S.instances = S.instances.map(it => c[it.obj] && c[it.obj].y !== 1 ? { ...it, sy: c[it.obj].y } : it);
  if (done.size) { L.calibrated = [...done].map(([code, k]) => ({ code, ...k })); S.notes = `${S.notes || ''}\nCorrected with the numbers of the fit board: ${[...done.keys()].map(k => Filaments.get(k).label).join(', ')}.\n`; }
  return L;
}
// in words, for the person
function says(n) {
  n = clean(n); if (!n) return []; const [p, st, sq] = n, c = correct(n), out = [];
  if (p) out.push(p === 1 ? 'It prints very fat. The page can only make up for a part of it. Run the flow calibration in your slicer, then print the board again.' : p < ZERO - BAND ? 'It prints a little fat. The page makes up for it.' : p > ZERO + BAND ? 'It prints a little thin. The page makes up for it.' : 'Not fat, not thin: just right.');
  if (p && st) out.push(c.y === 1 ? 'Both directions are equally long.' : 'One direction comes out a tiny bit longer. The page makes up for it.');
  if (p && sq) out.push(c.foot ? 'The first layer is squashed wide. The page makes up for it.' : 'The first layer is fine.');
  return out;
}
// a number that is far from the plus is more often a slip than a printer
const odd = n => { n = clean(n); if (!n || !n[0]) return -1; for (const i of [1, 2]) if (n[i] && Math.abs(n[i] - n[0]) >= 4) return i; return -1; };

// ---------------------------------------------------------------- its print. The pieces keep the way they lie: the stick along X, its row along Y
const BOX = [112.4, 141.6], PARTS = [['board', 'FIT BOARD', 16.6, 5.8], ['stick', 'STICK', 0, -67.7], ['plus', 'PLUS', -49.6, 15], ['square', 'SQUARE', -49.6, 40]];      // where each one's middle is, from the middle of all
function place(bed) {
  const no = bed.no || [], g = 3, ok = (x, y) => x - BOX[0] / 2 >= g && y - BOX[1] / 2 >= g && x + BOX[0] / 2 <= bed.w - g && y + BOX[1] / 2 <= bed.d - g && no.every(([a, b, c, d]) => x + BOX[0] / 2 <= a - g || x - BOX[0] / 2 >= c + g || y + BOX[1] / 2 <= b - g || y - BOX[1] / 2 >= d + g);
  let best = null; const cx = bed.both ? (bed.both[0] + bed.both[1]) / 2 : bed.w / 2, cy = bed.d / 2;
  for (let x = 2; x < bed.w; x += 2) for (let y = 2; y < bed.d; y += 2) if (ok(x, y)) { const d = Math.hypot(x - cx, y - cy); if (!best || d < best.d) best = { x, y, d }; }
  return best && PARTS.map(([, , dx, dy], ref) => ({ ref, x: best.x + dx, y: best.y + dy, rot: 0 }));
}
// letters the engraving has a shape for; a name in others is left out rather than printed as boxes
const word = (t, or) => { const s = String(t || '').replace(/[^\u0020-\u007e\u00a1-\u024f\u0370-\u04ff]/g, '').replace(/["\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); return s || or; };
const source = (scad, part, name, what) => scad.replace(/^part = .*$/m, () => `part = "${part}";`).replace(/^fb_name = .*$/m, () => `fb_name = "${word(name, 'My printer')}"; fb_what = "${word(what, 'filament')}";`);
// what Plater.layout() needs for it
const plan = PARTS.map(([k, name]) => ({ part: 'fit_' + k, name, qty: 1, settings: k === 'board' ? { top_shell_layers: '3', top_shell_thickness: '0', bottom_shell_layers: '2', sparse_infill_density: '10%' } : {}, subs: [] }));
const job = (code, bed, name) => { const items = place(bed); return items && { order: [code], parts: plan.map(() => ({ body: code, subs: [] })), plates: [{ name, items }] }; };

const api = { ZERO, BAND, MOST, ROWS, PARTS, clean, tidy, kind, keyOf, find, correct, nothing, firm, apply, says, odd, place, word, source, plan, job };
if (node) module.exports = api; else root.FitBoard = api;
})(typeof self !== 'undefined' ? self : this);
