// Bins to print: one .scad file for each kind with its settings in it, an STL where OpenSCAD can be found (installed, or the one inside a copy of the project), and one 3MF with all of them
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import { spawnSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { room, FLOOR, project, way } from './plan.mjs'; import * as Marks from './markers.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), require = createRequire(import.meta.url), q = v => JSON.stringify(v);

// ---------------------------------------------------------------- what a bin of the plan is in bin.scad
const fitText = (s, mm) => { let t = String(s || '').replace(/["\\]/g, ''); const size = n => Math.min(6, (mm - 3) / (0.68 * n)); while (t.length > 2 && size(t.length) < 3.4) t = t.slice(0, -1).trimEnd(); return [t, +size(Math.max(1, t.length)).toFixed(1)]; };
export function spec(b, by, about = {}) {
  if (b.kind !== 'open') { const deep = Math.max(...b.pockets.map(p => p.depth)); return { w: b.w, d: b.d, u: b.u, block: Math.ceil((FLOOR + deep) * 5) / 5, pockets: b.pockets.map(p => [p.x, p.y, p.a, p.b, p.depth, p.round ? 1 : 0, p.turn || 0, p.outline || 0, p.finger ? 1 : 0]) }; }
  const c = room(b.w, b.d, b.nx, b.ny, b.u), T = b.cells.map(x => by[x.item]).filter(Boolean), z = b.u * 7 - FLOOR - 0.6 - 1, loose = T.length > 0 && T.every(t => way(t) === 'loose');
  // the ledge must not lie over things that need the whole length
  const ledge = c.y >= 34 && T.every(t => way(t) === 'loose' ? t.size[0] < c.y - 12 || t.size[0] < c.x - 2 : t.size[2] <= z - 11 || Math.min(t.size[0], t.size[1]) + 14 < c.y && (t.size[0] + 3 <= c.x || t.size[0] + 14 < c.y));
  return { w: b.w, d: b.d, u: b.u, rim: false, nx: b.nx, ny: b.ny, tab: ledge, scoop: loose && c.y >= 30, labels: ledge ? Array.from({ length: b.nx * b.ny }, (_, i) => { const t = b.cells[i] && by[b.cells[i].item]; return t ? fitText(t.label, c.x) : ['', 1]; }) : [] };
}
export const scad = s => { const code = fs.readFileSync(path.join(HERE, 'bin.scad'), 'utf8'), names = Object.keys(s); return code.replace(/^(w|d|u|rim|nx|ny|labels|tab|scoop|block|pockets) = [^;]*;/gm, (l, n) => names.includes(n) ? `${n} = ${q(s[n])};` : l); };
export const TEST = [['test-bin', { w: 1, d: 1, u: 3, nx: 1, ny: 1, tab: true, scoop: true, labels: [['TEST', 6]] }], ['test-holder', { w: 1, d: 1, u: 2, block: 14, pockets: [[11, 11, 15.1, 15.1, 8, 1, 0, 0, 0], [30, 11, 11.1, 11.1, 8, 1, 0, 0, 0], [20.75, 31, 25, 3, 8, 0, 0, 0, 0]] }]];

// ---------------------------------------------------------------- OpenSCAD
function installed() {
  if (process.env.OPENSCAD === 'none') return null;
  const list = [process.env.OPENSCAD, 'openscad', '/opt/homebrew/bin/openscad', '/Applications/OpenSCAD.app/Contents/MacOS/OpenSCAD', 'openscad-nightly', 'C:\\Program Files\\OpenSCAD (Nightly)\\openscad.com', 'C:\\Program Files\\OpenSCAD\\openscad.com'].filter(Boolean);
  for (const c of list) { const r = spawnSync(c, ['--version'], { encoding: 'utf8' }); if (!r.error && /openscad/i.test(r.stdout + r.stderr)) return { c, fast: /20(2[3-9]|[3-9]\d)\./.test(r.stdout + r.stderr) }; } return null;
}
let wasm = null;
async function inside(root, code, more) {      // the project's own OpenSCAD for browsers, in Node
  const dir = path.join(root, 'configurator/wasm'); if (!fs.existsSync(path.join(dir, 'openscad.wasm'))) return null;
  if (!wasm) { const t = fs.mkdtempSync(path.join(os.tmpdir(), 'bins-')); fs.writeFileSync(path.join(t, 'package.json'), '{"type":"module"}'); fs.copyFileSync(path.join(dir, 'openscad.js'), path.join(t, 'openscad.js')); wasm = { make: (await import(pathToFileURL(path.join(t, 'openscad.js')))).default, bin: fs.readFileSync(path.join(dir, 'openscad.wasm')), font: ['Bold'].map(n => path.join(root, `configurator/fonts/LiberationSans-${n}.ttf`)).filter(f => fs.existsSync(f)) }; fs.rmSync(t, { recursive: true, force: true }); }
  const log = [], M = await wasm.make({ noInitialRun: true, wasmBinary: wasm.bin, print: s => log.push(s), printErr: s => log.push(s) });
  try { M.FS.mkdir('/fonts'); } catch { /* there */ } for (const f of wasm.font) M.FS.writeFile('/fonts/' + path.basename(f), fs.readFileSync(f)); M.FS.writeFile('/fonts/fonts.conf', '<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>/fonts</dir></fontconfig>');
  if (more) { M.FS.mkdir('/w'); const put = (d, to) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) { M.FS.mkdir(`${to}/${e.name}`); put(path.join(d, e.name), `${to}/${e.name}`); } else if (e.name.endsWith('.scad')) M.FS.writeFile(`${to}/${e.name}`, fs.readFileSync(path.join(d, e.name))); }; put(more.dir, '/w'); } else M.FS.writeFile('/b.scad', code); let rc; try { rc = M.callMain([...(more ? [`/w/${more.name}`, ...more.D] : ['/b.scad']), '--backend=manifold', '--export-format=binstl', '-o', '/b.stl']); } catch (e) { rc = String(e); } try { return Buffer.from(M.FS.readFile('/b.stl')); } catch { throw new Error('OpenSCAD: ' + rc + ' ' + log.slice(-3).join(' ')); }
}
// any .scad file of the project with settings, as an STL: with OpenSCAD on this computer, else with the project's own
let app0; export async function openscad(root, file, defs) {
  app0 ??= installed() || 0; const D = defs.flatMap(d => ['-D', d]); if (app0) { const t = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'part-')), 'p.stl'), r = spawnSync(app0.c, [...(app0.fast ? ['--backend=manifold', '--export-format=binstl'] : []), '-o', t, ...D, file], { encoding: 'utf8' }); if (!fs.existsSync(t)) throw new Error(`OpenSCAD: ${(r.stderr || '').slice(-300)}`); const b = fs.readFileSync(t); fs.rmSync(path.dirname(t), { recursive: true, force: true }); return b.toString('latin1', 0, 5) === 'solid' && b.readUInt32LE(80) * 50 + 84 !== b.length ? binary(b) : b; }
  return inside(root, null, { dir: path.dirname(file), name: path.basename(file), D });
}
// ---------------------------------------------------------------- all bins of the plan
export async function make(dir, P, by, about, only, round) {      // round: a name; then only these bins go into one file with that name
  fs.mkdirSync(dir, { recursive: true }); const kinds = new Map(), list = P ? [...(P.own || []), ...P.drawers].flatMap(d => d.bins.filter(b => !['flat', 'walls', 'space'].includes(b.kind) && !about.printed?.has(b.id)).map(b => [d, b])) : [], gridPlan = P ? (P.own || []).filter(d => d.bins.length || d.trays.some(t => t.cells.length)).flatMap(gridJobs) : [];
  for (const [d, b] of list) { const s = spec(b, by, about), k = q(s); if (!kinds.has(k)) kinds.set(k, { s, n: 0, bins: [], unsure: false }); const e = kinds.get(k); e.n++; e.bins.push([d.id, b.id]); if (b.cells.some(c => by[c.item] && b.kind !== 'open' && by[c.item].from[0] === 'photo')) e.unsure = true; }
  const jobs = P ? [...gridPlan, ...[...kinds.values()].map(k => ({ ...k, name: `bin-${k.bins[0][1]}` }))] : TEST.map(([name, s]) => ({ name, s, n: 1, bins: [], unsure: false }));
  const app = installed(), { root } = project(); let how = '';
  // the same settings as last time: the file is still good
  for (const j of jobs) {
    const code = j.grid ? gridScad(j.s) : scad(j.s), f = path.join(dir, j.name), same = fs.existsSync(f + '.scad') && fs.readFileSync(f + '.scad', 'utf8') === code && fs.existsSync(f + '.stl'); j.file = j.name + '.scad'; if (only && !j.bins.some(b => only.includes(b[1]))) { if (same) j.file = j.name + '.stl'; continue; } if (same) { j.file = j.name + '.stl'; how ||= 'kept'; continue; } fs.writeFileSync(f + '.scad', code); fs.rmSync(f + '.stl', { force: true });
    if (app) { const r = spawnSync(app.c, [...(app.fast ? ['--backend=manifold', '--export-format=binstl'] : []), '-o', f + '.stl', f + '.scad'], { encoding: 'utf8' }); if (r.status !== 0 || !fs.existsSync(f + '.stl')) throw new Error(`${j.name}: ${r.stderr}`); how = 'OpenSCAD on this computer'; } else if (root) { const b = await inside(root, code); if (b) { fs.writeFileSync(f + '.stl', b); how = "the project's own OpenSCAD"; } }
    if (fs.existsSync(f + '.stl')) j.file = j.name + '.stl';
  }
  if (round) for (const j of jobs) j.here = j.bins.filter(b => only.includes(b[1])).length;
  if (P) for (const f of fs.readdirSync(dir)) if (/^(bin-\d+|(grid|tray)-[a-z0-9-]+)\.(scad|stl)$/.test(f) && !jobs.some(j => f.startsWith(j.name + '.')) && !about.printed?.has(+(/^bin-(\d+)/.exec(f) || [])[1])) fs.rmSync(path.join(dir, f));      // no longer in the plan
  // one file with everything on plates, with the printer's settings in it where they are known
  let plates = 0, file = ''; const all = round ? jobs.filter(j => j.here).map(j => ({ ...j, n: j.here })) : jobs, done = all.filter(j => /stl$/.test(j.file)); if (root && done.length && done.length === all.length) try { [file, plates] = plated(root, dir, all, about, round ? `bins-${round}` : P ? 'bins' : 'test-print'); } catch (e) { file = ''; how += ` (no 3MF: ${e.message})`; }
  let cost = null; if (root && file) try { cost = timed(root, dir, all, about); } catch { /* only a number for the person */ }
  return { jobs, how, file, plates, cost };
}
// the grid of a drawer that is there already, piece by piece, and the trays beside it
const gridJobs = d => [...(d.grid ? d.grid.pieces.map(p => ({ name: `grid-${d.id.toLowerCase()}-${p.name.replace(/\W+/g, '-')}`, s: { frame: d.grid.frame, region: p.region, holes: p.holes, tabs: p.tabs, sockets: p.sockets, words: p.words }, size: p.size, what: `${d.name}: grid, ${p.name}` })) : []), ...d.trays.map(t => ({ name: `tray-${t.id.toLowerCase()}`, s: { tray: [t.w, t.d, t.h] }, size: [t.w, t.d], what: `${d.name}: tray at the ${t.side}` }))].map(j => ({ ...j, grid: true, n: 1, bins: [[d.id, 'grid ' + d.id]], unsure: false }));
export const gridScad = s => fs.readFileSync(path.join(HERE, 'grid.scad'), 'utf8').replace(/^(frame|region|holes|tabs|sockets|words|tray) = [^;]*;/gm, (l, n) => n in s ? `${n} = ${q(s[n])};` : l);
// minutes and grams from the project's own time model, everything on plates of one color
function timed(root, dir, jobs, about) {
  const c = f => require(path.join(root, 'configurator', f)), M = c('timemodel.js'), id = printerId(root, about.printer), body = c('filaments.js').get(c('printers.js').get(id) ? c('filaments.js').start('10101', id) : '10101').type, sum = L => { let min = 0, g = 0; for (const j of L) { const f = M.features(c('plater.js').parseSTL(fs.readFileSync(path.join(dir, j.name + '.stl'))), { settings: {}, subs: [] }), r = M.plate(id, [{ c: M.part(f, id, { body, subs: [], cut: [] }), q: j.n, body: 'a', subs: [] }]), none = M.plate(id, [{ c: M.part(f, id, { body, subs: [], cut: [] }), q: 0, body: 'a', subs: [] }]); min += r.min - none.min; g += r.grams.a; } return { min: Math.round(min), g: Math.round(g) }; };
  return { all: sum(jobs), grid: sum(jobs.filter(j => j.grid)) };
}
// the 3MF for this printer. L: what Plater.layout() returns, as far as slicers.js needs it
function saved(root, id, spec, fils, towers) {
  const c = f => require(path.join(root, 'configurator', f)), Plater = c('plater.js'), shape = c('fit.js').BEDS[id], own = c('printers.js').get(id), read = f => { const p = path.join(root, 'configurator/profiles', f + '.json'); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
  if (!own) { const prof = shape.profile !== null && read(shape.profile || id); return zipped(Plater.build3MF({ ...spec, bed: shape, project: prof && Plater.projectSettings(prof, fils, towers) })); }
  const Slicers = c('slicers.js'), prof = own.orca ? read('orca/' + id) : null, L = { spec, filaments: fils, plates: spec.plates.map(() => ({ parts: {}, fil: 1 })), towers, noTower: [] };
  const F = Slicers.files(L, { bed: id, shape, slicer: prof ? 'orca' : 'creality', prof, general: prof && read('orca/general'), unit: true });      // (without known settings: only the parts on their plates)
  if (F.length > 1) throw new Error('this printer cannot hold all colors at once'); return zipped(F[0].files);
}
function plated(root, dir, jobs, about, name) {
  const c = f => require(path.join(root, 'configurator', f)), Plater = c('plater.js'), Fit = c('fit.js'), Filaments = c('filaments.js'), id = printerId(root, about.printer), bed = Fit.BEDS[id]; if (!bed) throw new Error('unknown printer');
  const mesh = jobs.map(j => { const b = fs.readFileSync(path.join(dir, j.name + '.stl')); return Plater.parseSTL(b.toString('latin1', 0, 5) === 'solid' && b.readUInt32LE(80) * 50 + 84 !== b.length ? binary(b) : b); }), items = jobs.flatMap((j, i) => Array.from({ length: j.n }, () => ({ w: mesh[i].size[0], d: mesh[i].size[1], ref: i }))), R = Plater.packFor(items, bed, { tries: 200 });
  const pla = c('printers.js').get(id) ? Filaments.get(Filaments.start('10101', id)) : Filaments.get('10101');
  const z = saved(root, id, { objects: jobs.map((j, i) => ({ name: j.name, mesh: mesh[i], extruder: 1, subs: [], settings: {} })), instances: R.plates.flatMap((p, k) => p.map(s => ({ obj: s.ref, plate: k, x: s.x, y: s.y, rot: s.rot }))), plates: R.plates.map((_, i) => ({ name: `Bins ${i + 1}` })), title: 'Bins', description: 'Gridfinity bins, not test-printed yet' }, [pla], R.plates.map(() => [15, 15]));
  const f = name + '.3mf'; fs.writeFileSync(path.join(dir, f), z); return [f, R.plates.length];
}
// a 3MF from files(parts of the project, bed, settings); settings only for Bambu Lab printers, others get the parts on their plates; '' for a printer nobody knows
export function printed(dir, name, printer, files) { const { root } = project(), c = f => require(path.join(root, 'configurator', f)), id = root && printer && printerId(root, printer); if (!id) return ''; const bed = c('fit.js').BEDS[id], pf = bed.profile !== null && path.join(root, 'configurator/profiles', (bed.profile || id) + '.json'), f = path.join(dir, name + '.3mf'); fs.writeFileSync(f, zipped(files({ Plater: c('plater.js'), Filaments: c('filaments.js'), bed, profile: !c('printers.js').get(id) && pf && fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : null }))); return f; }
// the floor markers to print in plastic: one STL each for any printer, and for Bambu Lab printers a 3MF with both colors
export async function plastic(dir, printer, list) {
  fs.mkdirSync(dir, { recursive: true }); const app = installed(), { root } = project(), stl = async (n, part) => { const f = path.join(dir, `marker-${n}${part === 'both' ? '' : '-' + part}`), code = Marks.scad(n, part); fs.writeFileSync(f + '.scad', code); if (app) spawnSync(app.c, [...(app.fast ? ['--backend=manifold', '--export-format=binstl'] : []), '-o', f + '.stl', f + '.scad']); else if (root) { const b = await inside(root, code); if (b) fs.writeFileSync(f + '.stl', b); } if (!fs.existsSync(f + '.stl')) return null; if (part !== 'both') { const b = fs.readFileSync(f + '.stl'); fs.rmSync(f + '.stl'); fs.rmSync(f + '.scad'); return b.toString('latin1', 0, 5) === 'solid' ? binary(b) : b; } fs.rmSync(f + '.scad'); return true; };
  const made = []; for (const n of list) made.push(await stl(n, 'both')); if (made.some(m => !m)) return { file: '', plates: 0, stl: false };
  const c = f => require(path.join(root, 'configurator', f)), id = root && printerId(root, printer), P = id && c('printers.js').get(id); if (!id || P && (P.own || P.way === 'hand')) return { file: '', plates: 0, stl: true };
  const Plater = c('plater.js'), Fit = c('fit.js'), Filaments = c('filaments.js'), bed = Fit.BEDS[id], objects = [];
  for (const n of list) { const w = Plater.parseSTL(await stl(n, 'white')), at = [42, 34, 0]; objects.push({ name: `Marker ${n}`, mesh: Plater.parseSTL(await stl(n, 'white'), at) || w, extruder: 1, subs: [{ name: 'black', mesh: Plater.parseSTL(await stl(n, 'black'), at), extruder: 2 }] }); }
  const R = Plater.packFor(objects.map((o, i) => ({ w: 104, d: 120, ref: i })), { ...bed, d: bed.d - 45 }, { tries: 100 }), towers = R.plates.map(() => [bed.w / 2 - 30, bed.d - 45]), file = saved(root, id, { objects, instances: R.plates.flatMap((p, k) => p.map(s => ({ obj: s.ref, plate: k, x: s.x, y: s.y, rot: s.rot }))), plates: R.plates.map((_, i) => ({ name: `Markers ${i + 1}` })), title: 'Floor markers', description: 'Numbered markers for photos of things on the floor' }, ['11100', '11101'].map(k => Filaments.get(P ? Filaments.start(k, id) : k)), towers);
  fs.writeFileSync(path.join(dir, 'markers.3mf'), file); return { file: 'markers.3mf', plates: R.plates.length, stl: true };
}
// the page's key for a printer by its usual name, or by the size of its bed; '' if it is not known
const printerId = (root, name) => {
  const c = f => require(path.join(root, 'configurator', f)), Fit = c('fit.js'), Printers = c('printers.js'), m = /^\s*(\d+)\s*x\s*(\d+)(?:\s*x\s*(\d+))?/i.exec(name || '');
  if (m) { const k = Printers.ownKey({ w: m[1], d: m[2], h: m[3] || Math.min(+m[1], +m[2]), way: 'hand' }); return Fit.know(k) ? k : ''; }
  const want = Printers.canon(String(name || 'P1S').replace(/bambu( lab)?/ig, '')); if (/^x1c/.test(want)) return 'x1'; const f = Printers.find(Fit.BEDS, String(name || 'P1S'), 1)[0]; return f && [f.n, ...(f.also || []), `${f.b} ${f.n}`].some(n => Printers.canon(n) === want || Printers.canon(n).replace(/^bambulab/, '') === want || Printers.canon(f.b + n) === want) ? f.k : '';
};
// a plain ZIP file
const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = b => { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function zipped(files) {
  const out = [], dir = []; let at = 0; for (const [n, v] of Object.entries(files)) { const b = Buffer.isBuffer(v) ? v : Buffer.from(Array.isArray(v) ? v.join('') : v), z = zlib.deflateRawSync(b), name = Buffer.from(n), h = Buffer.alloc(30), c = Buffer.alloc(46), sum = crc(b); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(33, 12); h.writeUInt32LE(sum, 14); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(b.length, 22); h.writeUInt16LE(name.length, 26); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(at, 42); out.push(h, name, z); dir.push(c, name); at += 30 + name.length + z.length; }
  const d = Buffer.concat(dir), e = Buffer.alloc(22), n = Object.keys(files).length; e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(n, 8); e.writeUInt16LE(n, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(at, 16); return Buffer.concat([...out, d, e]);
}
function binary(b) { const n = [...b.toString('latin1').matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)], o = Buffer.alloc(84 + n.length / 3 * 50); o.writeUInt32LE(n.length / 3, 80); n.forEach((m, i) => [1, 2, 3].forEach(k => o.writeFloatLE(+m[k], 84 + (i / 3 | 0) * 50 + 12 + (i % 3) * 12 + (k - 1) * 4))); return o; }
