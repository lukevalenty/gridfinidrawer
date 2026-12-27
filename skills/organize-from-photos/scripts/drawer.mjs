// Width and depth of a drawer that is there already, from photos of the four cards (or 3D printed pieces) in its corners. The measuring itself is the project's own: configurator/measure_photo.js, the same as on the page.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import * as P from './picture.mjs'; import { Oops } from './job.mjs'; import { project, NO_TOOL } from './plan.mjs'; import { printed } from './bins.mjs';
const require = createRequire(import.meta.url), code = f => { const { root } = project(), p = path.join(root, 'configurator', f); if (!root || !fs.existsSync(p)) throw new Oops(`${NO_TOOL} Or let the person use "Measure my drawer" on https://lukevalenty.github.io/gridfinidrawer/?measure`); return require(p); };
const letters = /\.(jpe?g|png|heic|heif|webp|tiff?)$/i, nameOf = f => path.basename(f).replace(letters, '').replace(/[\s_-]+\d{1,2}$/, '').trim();
// FOLDER/drawers: "Kitchen top.jpg", "Kitchen top 2.jpg": one drawer, two pictures
export function measured(J, given, say) {
  const dir = J.f('drawers'), files = given.length ? given.map(f => path.resolve(f)) : fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => letters.test(f)).sort().map(f => path.join(dir, f)) : [], gone = files.find(f => !fs.existsSync(f)); if (gone) throw new Oops(`No such file: ${gone}`);
  if (!files.length) throw new Oops(`Put the photos into ${dir}, named after the drawer: "Kitchen top.jpg", a second one "Kitchen top 2.jpg".`);
  const { measure } = code('measure_photo.js'), by = {}, out = []; for (const f of files) (by[nameOf(f)] ||= []).push(f); fs.mkdirSync(J.f('work'), { recursive: true });
  for (const [name, l] of Object.entries(by)) {
    const pics = l.map(f => P.readPhoto(f)), r = measure(pics); if (r.problem) { say(`${name}: NOT MEASURED. ${r.problem} ${r.todo}`); out.push({ name }); continue; }
    const seen = pics.map((p, i) => { const line = r.outline[i]; if (!line) return ''; const k = Math.max(1, Math.max(p.w, p.h) / 1600), q = P.shrink(p, 1600), s = q.w / p.w; line.forEach(([x, y], j) => { const [u, v] = line[(j + 1) % line.length], n = Math.ceil(Math.hypot(u - x, v - y) / k); for (let t = 0; t < n; t++) P.fill(q, (x + (u - x) * t / n) * s - 1, (y + (v - y) * t / n) * s - 1, (x + (u - x) * t / n) * s + 2, (y + (v - y) * t / n) * s + 2, [0, 230, 110]); }); const f = J.f(`work/drawer ${name}${i ? ' ' + (i + 1) : ''}.png`); P.writePNG(f, q); return f; }).filter(Boolean), h = r.scale.how === 'paper' ? Math.min(1.02, r.scale.y) : 1;
    say(`${name}: ${r.width} x ${r.depth} mm inside, rounded down; sure to about ${Math.max(1, Math.round(Math.max(...r.sure) * 2) / 2)} mm.${r.notes.length ? ' ' + r.notes.join(' ') : ''}\n  Look at ${seen.join(' and ')}: does the green line follow the walls?\n  Free height = the number read on the ${r.kind === 'solid' ? 'wedge' : 'paper ramp'}${Math.abs(h - 1) > 0.004 ? ` x ${h.toFixed(3)}` : ''}, less 1 mm. Then in items.json: { "name": "${name}", "inside": "${r.width} x ${r.depth} x HEIGHT mm" }`); out.push({ name, width: r.width, depth: r.depth }); }
  return out;
}
// the four corner pieces and the wedge to 3D print
export function pieces(dir, printer, oneColor) { const data = path.join(project().root, 'configurator/drawer_pieces.json'), S = code('measure_sheets.js'); fs.mkdirSync(dir, { recursive: true }); return printed(dir, oneColor ? 'drawer-pieces-one-color' : 'drawer-pieces', printer, o => S.pieces({ ...o, data: JSON.parse(fs.readFileSync(data)), raised: !!oneColor })); }
