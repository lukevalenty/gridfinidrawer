// Makes the input for check.py from one of the project's own bins:
//   node case.mjs KIND "NAME OF THE READY SET" OUT_FOLDER [--state full|last] [--squares 3x6] [--answers '{"count":6}'] [--units 5: the drawer's height] [--repo FOLDER]
//   node case.mjs --list
// It writes OUT_FOLDER/case.json, bin.off (the bin), words.off (raised or colored text) and view.scad. Needs node and OpenSCAD (OPENSCAD=... if it is not found).
// For a new bin that is not in the project yet, write case.json by hand: references/case.md
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), av = process.argv.slice(2), opt = (n, d) => { const i = av.indexOf('--' + n); return i < 0 ? d : av.splice(i, 2)[1]; };
const REPO = path.resolve(opt('repo', path.join(HERE, '../../..'))), state = opt('state', 'full'), squares = opt('squares', ''), units = +opt('units', 0), answers = JSON.parse(opt('answers', '{}')), words = opt('words', 'engraved');
const B = createRequire(import.meta.url)(path.join(REPO, 'configurator/bins.js')), FLOOR = B.FLOOR;
if (av[0] === '--list') { for (const [k, v] of Object.entries(B.KINDS)) for (const s of Object.keys(v.sets)) console.log(`${k}\t${s}`); process.exit(); }
const [kind, set, out] = av; if (!B.KINDS[kind] || !B.KINDS[kind].sets[set] || !out) { console.error('usage: node case.mjs KIND "SET" OUT_FOLDER. Kinds and sets: --list'); process.exit(2); }
const P = { ...B.KINDS[kind].sets[set], ...answers }, [w, d] = squares ? squares.split('x').map(Number) : [];
const b = B.make(kind, P, { w, d, u: units, room: units ? units * 7 - B.FLOOR : 200 }); if (!b) { console.error('it fits on no 8 x 8 squares'); process.exit(1); }
b.words = words; const L = B.look(b), plan = L.plan, T = plan[4];
// what the things weigh, in g per cm3 of the simple solids that stand for them (solid steel 7.8; a handle, a cell or a jar is lighter). Rough on purpose.
const DENS = { lanes: 2, tools: 2, wrenches: 5, knives: 2, hexkeys: 7, grooves: set.startsWith('Drill') ? 6 : 1, sizes: 5, rounds: /batter/.test(set) ? 2.8 : /bits/.test(set) ? 7 : 1.1, upright: /Coin/.test(set) ? 3 : 1, rolls: 0.9, trace: 2, plain: 5, parts: 5 };
const up = q => { const r = JSON.parse(JSON.stringify(q)), k = r[0]; r[{ box: 2, cyl: 3, ycyl: 4, xcyl: 4, tilt: 4 }[k]] += FLOOR; return r; };
const per = kind === 'tools' ? (P.way === 'edge' ? 1 : 2) : { wrenches: 3, knives: 2, hexkeys: 2 }[kind] || 1;
let things = [];
if (kind === 'lanes') {      // a pile: the one on top (or the last one left) is a handle with a wide end; what lies under it is one block
  T.forEach((q, i) => { const it = (P.items || []).find(x => Math.abs(q[1][2] - q[1][0] - x[3]) < 0.01 && Math.abs(q[1][3] - q[1][1] - x[2]) < 0.01) || ['?', 1, 200, 25, 15, 5], [x0, y0, x1, y1] = q[1], n = state === 'last' ? 1 : it[1], z0 = FLOOR + 2 + (n - 1) * it[5], h = Math.max(2, Math.min(it[4], 12)), xm = (x0 + x1) / 2, hw = Math.min(it[3], 14) / 2, ym = y1 - 0.35 * (y1 - y0);
    if (n > 1) things.push({ name: it[0] + ' below', fixed: true, parts: [['box', [x0, y0, x1, y1], FLOOR + 2, z0 - FLOOR - 2.1, 0]] });
    things.push({ name: String(it[0]).split('|').pop(), parts: [['box', [xm - hw, y0, xm + hw, ym + 1], z0, Math.min(h, 8), 0], ['box', [x0, ym, x1, y1], z0, h, 0]] }); });
} else if (kind === 'plain' || kind === 'parts') {     // small things on the floor: in the middle, and pushed into the back corner of the first compartment
  const c = plan[1][0][1], z = FLOOR + 0.1, r = kind === 'parts' ? 9 : 2.5; things.push({ name: 'M3 x 8 screw in the middle', loose: true, parts: [['ycyl', (c[0] + c[2]) / 2, (c[1] + c[3]) / 2 - 5, (c[1] + c[3]) / 2 + 5, z + 2.75, 5.5]] }, { name: 'M3 x 8 screw in the back corner', corner: true, loose: true, parts: [['ycyl', c[0] + r + 3, c[3] - r - 13, c[3] - r - 3, z + 2.75, 5.5]] });
} else if (kind === 'trace') { const S = P.shapes.map(q => q[0] === 'at' ? q[4] : q); plan[1].filter(q => q[0] === 'poly').forEach((q, i) => { const k = S[i], X = q[1].map(p => p[0]), Y = q[1].map(p => p[1]), cx = (Math.min(...X) + Math.max(...X)) / 2, cy = (Math.min(...Y) + Math.max(...Y)) / 2, z = q[2] + FLOOR + 0.1;
    if (k[0] === 'profile') { const l = k[1][k[1].length - 1][0], pts = [...k[1].map(([a, w]) => [cx + w / 2, cy - l / 2 + a]), ...[...k[1]].reverse().map(([a, w]) => [cx - w / 2, cy - l / 2 + a])]; things.push({ name: k[3] || 'tool', parts: [['poly', pts.filter((p, j) => j === 0 || Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1]) > 0.01), z, k[2]]] }); }
    else things.push(k[0] === 'round' ? { name: k[3] || 'round', parts: [['cyl', cx, cy, z, k[1], k[2], 0]] } : { name: k[4] || 'block', parts: [['box', [cx - k[1] / 2, cy - k[2] / 2, cx + k[1] / 2, cy + k[2] / 2], z, k[3], 0]] }); });
} else for (let i = 0; i < T.length; i += per) { const lab = plan[3].length === T.length / per ? plan[3][i / per][5] : ''; things.push({ name: lab || `${kind} ${i / per + 1}`, parts: T.slice(i, i + per).map(up) }); }
// a plan can say which things come up when their front end is pressed; sockets have a square hole below: they stand on posts
(plan[7] || []).forEach(([x, y, z, a, px, py], i) => { if (things[i]) things[i].tip = { about: [x, y, z + FLOOR], axis: 'x', angle: a, press: [px, py] }; });
if (plan[1][0] && plan[1][0][0] === 'pegs') things.forEach((q, i) => { const [, x, y, z, D, H] = T[i], v = P.drive < 0.3 ? 6.41 : P.drive < 0.45 ? 9.58 : 12.76, n = Math.min(+T[i].size || +plan[3][i]?.[5] || D * 0.6, 0.83 * (D - 2.4)); q.file = `thing${i}.off`; q.code = `translate([${x},${y},${z + FLOOR}]) difference() { cylinder(d = ${D}, h = ${H}, $fn = 64); translate([0, 0, ${H * 0.45}]) cube([${v}, ${v}, ${H * 0.9 + 0.02}], center = true); translate([0, 0, ${H * 0.5}]) cylinder(d = ${n * 1.155}, h = ${H}, $fn = 6); }`; });
// ... and sockets that stand on their nuts, drive end up: a narrow end if the maker makes one, the hexagon, the free hole for the bolt, the square hole.
if (plan[1][0] && plan[1][0][0] === 'nuts') things.forEach((q, i) => { if (!plan[1][0][3][i]) return; const [, x, y, z, D, H] = T[i], n = plan[1][0][3][i], v = P.drive < 0.3 ? 6.41 : P.drive < 0.45 ? 9.58 : 12.76, s = +P.sizes[i], end = n[5] || Math.min(D, 1.3 * s + (P.deep > 1 ? 4 : 1.8)), t = n[5] ? n[3] + 0.1 : n[3] + 0.2, bolt = n[4] ? n[4] + 0.7 : 0.7 * s; q.file = `thing${i}.off`;
  q.code = `translate([${x},${y},${z + FLOOR}]) difference() { union() { cylinder(d = ${end}, h = ${H}, $fn = 64); translate([0, 0, ${H * 0.45}]) cylinder(d = ${D}, h = ${H * 0.55}, $fn = 64); } translate([0, 0, -0.01]) cylinder(d = ${(s + 0.03) / Math.cos(Math.PI / 6)}, h = ${t}, $fn = 6); cylinder(d = ${bolt}, h = ${H}, $fn = 48); translate([0, 0, ${H}]) cube([${v}, ${v}, ${2 * v * 0.9}], center = true); }`; });
// the ratchet in front: its head with the square is thicker than its handle, and decides how high the drawer must be
if (kind === 'sizes' && P.bar > 0) for (const q of things) if (q.parts?.[0][0] === 'xcyl') { const v = P.drive < 0.3 ? 0 : P.drive < 0.45 ? 1 : 2, r = q.parts[0], d = [26, 32, 40][v]; q.name = 'ratchet'; q.parts.push(['cyl', r[1] + d / 2, r[3], FLOOR + 0.1, d, [28, 33, 40][v], 0]); }
const lean = +(plan[8] ?? P.lean ?? (kind === 'upright' ? 10 : 0)), t = Math.tan(lean * Math.PI / 180);
for (const q of things) { q.density = DENS[kind]; q.out = kind === 'upright' ? [0, +t.toFixed(4), 1] : kind === 'knives' ? [+t.toFixed(4), 0, 1] : [0, 0, 1]; }
if (state === 'last' && kind !== 'lanes') things = things.slice(0, 1);
const own = things.filter(q => !q.fixed).length;
const c = { name: `${kind}: ${set}`, kind, set, state, squares: [b.w, b.d], floor: FLOOR, bin: 'bin.off', words: 'words.off', things, labels: plan[3].filter(q => q[5]).map(q => ({ text: q[5].split('|').pop(), at: [q[0], q[1], +(q[2] + FLOOR).toFixed(2)], room: [q[3], q[4]] })), label_per_thing: own > 1 && plan[3].filter(q => q[5]).length >= own, sharp: kind === 'knives' };
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'case.json'), JSON.stringify(c, null, 1));
const SCAD = process.env.OPENSCAD || ['/opt/homebrew/bin/openscad', '/Applications/OpenSCAD.app/Contents/MacOS/OpenSCAD'].find(f => fs.existsSync(f)) || 'openscad';
for (const q of things) if (q.code) { const s = path.join(out, 'thing.scad'); fs.writeFileSync(s, q.code); spawnSync(SCAD, ['--backend=manifold', '-o', path.join(out, q.file), s]); fs.unlinkSync(s); }
for (const [part, f] of [['body', 'bin'], ['words', 'words']]) { const s = path.join(out, f + '.scad'); fs.writeFileSync(s, `include <${REPO}/model/lib/labels_alone.scad>\ninclude <${REPO}/model/lib/bins.scad>\n${B.scad(b, part)}\n`);
  const r = spawnSync(SCAD, ['--backend=manifold', '-o', path.join(out, f + '.off'), s], { encoding: 'utf8' }); if (!fs.existsSync(path.join(out, f + '.off'))) { if (part === 'words') { delete c.words; fs.writeFileSync(path.join(out, 'case.json'), JSON.stringify(c, null, 1)); } else { console.error(r.stderr); process.exit(1); } } fs.unlinkSync(s); }
console.log(`${out}: ${b.w} x ${b.d} squares, bin ${L.high} mm, with things ${L.top} mm, ${things.length} things`);
