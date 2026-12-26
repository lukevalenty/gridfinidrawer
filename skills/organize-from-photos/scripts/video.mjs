// A video of the floor: takes the pictures out of it that are worth having. The video itself stays where it is; only the chosen frames are looked at.
//   1. frames(): in every short stretch of the video the sharpest picture, read with what this computer has (ffmpeg, or a Mac with Swift; else the page assets/video-frames.html does it in a browser)
//   2. choose(): of these only the ones that show new floor, or the floor from a new side
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { solve, locate, project, ground, eye, cornersOf } from './solve.mjs';
export const isVideo = n => /\.(mov|mp4|m4v|webm|mkv|avi|3gp|hevc)$/i.test(n) && !path.basename(n).startsWith('.');
export const MOST = 150, KEEP = 60, RATE = 10;      // frames that are read; that are kept at most; looked at in a second, small, to find the sharp ones
const has = c => { const r = spawnSync(c, ['-version'], { stdio: 'ignore' }); return !r.error; };
export const nameOf = file => path.basename(file).replace(/\.\w+$/, '').replace(/[^\w]+/g, '_');
// the sharpest of each stretch. sharp: a value for each small picture -> their numbers
export function sharpest(sharp, rate, most = MOST) { const step = Math.max(Math.round(0.6 * rate), Math.ceil(sharp.length / most)), out = []; for (let i = 0; i < sharp.length; i += step) { let b = i; for (let j = i; j < Math.min(sharp.length, i + step); j++) if (sharp[j] > sharp[b]) b = j; out.push(b); } return out; }
const edges = (g, w, h, at) => { let s = 0; for (let y = 2; y < h - 2; y += 2) for (let x = 2; x < w - 2; x += 2) { const i = at + y * w + x, v = 4 * g[i] - g[i - 2] - g[i + 2] - g[i - 2 * w] - g[i + 2 * w]; s += v < 0 ? -v : v; } return s; };
const swift = () => process.platform === 'darwin' && !spawnSync('xcode-select', ['-p'], { stdio: 'ignore' }).status;
export function frames(file, dir) {      // -> { files, how } ; files: video-NAME-<milliseconds>.jpg
  const name = nameOf(file), done = path.join(dir, 'done.json'); if (fs.existsSync(done)) return JSON.parse(fs.readFileSync(done, 'utf8')); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); let how = '', note = '';
  if (has('ffmpeg')) {
    const info = spawnSync('ffmpeg', ['-hide_banner', '-i', file], { encoding: 'utf8' }).stderr || '', W = 480, H = 480, r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `fps=${RATE},scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { maxBuffer: 2 ** 31 - 1, encoding: 'buffer' }), n = Math.floor((r.stdout?.length || 0) / (W * H));
    if (n && !(/arib-std-b67|smpte2084/.test(info) && swift() && !/ zscale /.test(spawnSync('ffmpeg', ['-hide_banner', '-filters'], { encoding: 'utf8' }).stdout || ''))) {      // (HDR colors: a Mac turns them into normal ones better than an ffmpeg without zscale)
      const sharp = Array.from({ length: n }, (_, i) => edges(r.stdout, W, H, i * W * H)), pick = sharpest(sharp, RATE), hdr = /arib-std-b67|smpte2084/.test(info), tone = hdr && / zscale /.test(spawnSync('ffmpeg', ['-hide_banner', '-filters'], { encoding: 'utf8' }).stdout || '') ? ',zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable,zscale=t=bt709:m=bt709:r=pc,format=yuv420p' : '';
      const want = `fps=${RATE},select='${pick.map(i => `eq(n,${i})`).join('+')}'${tone}`, run = keep => { const v = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', want, ...keep, '-q:v', '2', path.join(dir, 'x%05d.jpg')], { encoding: 'utf8' }); if (v.status) note = (v.stderr || '').trim().split('\n').pop(); return fs.readdirSync(dir).filter(f => /^x\d+\.jpg$/.test(f)).sort(); }; let L = run(['-fps_mode', 'passthrough']); if (!L.length) L = run(['-vsync', '0']); if (L.length) note = hdr && !tone ? 'an HDR video: colors may look pale' : '';
      L.forEach((f, i) => fs.renameSync(path.join(dir, f), path.join(dir, `video-${name}-${String(Math.round(pick[i] / RATE * 1000)).padStart(7, '0')}.jpg`))); if (L.length) how = 'ffmpeg';
    }
  }
  if (!how && swift()) { const r = spawnSync('swift', [fileURLToPath(new URL('frames.swift', import.meta.url)), file, dir, name, String(RATE), String(MOST)], { encoding: 'utf8' }); if (!r.error && fs.readdirSync(dir).some(f => /^video-/.test(f))) how = 'macOS'; else note = (r.stderr || '').trim().split('\n').pop(); }
  const files = fs.readdirSync(dir).filter(f => /^video-.*\.jpg$/.test(f)).sort(), out = { files, how, note }; if (how) fs.writeFileSync(done, JSON.stringify(out)); return out;
}
// How many pixels wide is the border between black and white at the markers? 2 is sharp, more than 5 is blurred (the whole step in brightness, divided by its steepest pixel)
export function blur(photo, marks) {
  const { w, h, d } = photo, at = (x, y) => { x = Math.max(0, Math.min(w - 2, x)); y = Math.max(0, Math.min(h - 2, y)); const a = x | 0, b = y | 0, e = x - a, f = y - b, g = (i, j) => { const o = (j * w + i) * 3; return d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11; }; return (g(a, b) * (1 - e) + g(a + 1, b) * e) * (1 - f) + (g(a, b + 1) * (1 - e) + g(a + 1, b + 1) * e) * f; }, L = [];
  for (const m of marks) { const c = [0, 1].map(k => m.q.reduce((s, v) => s + v[k], 0) / 4); let worst = 0; for (let i = 0; i < 4; i++) { const a = m.q[i], b = m.q[(i + 1) % 4], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, n = Math.hypot(x - c[0], y - c[1]), u = [(x - c[0]) / n, (y - c[1]) / n], v = []; for (let t = -6; t <= 6; t += 0.5) v.push(at(x + u[0] * t, y + u[1] * t)); const lo = Math.min(...v), hi = Math.max(...v); if (hi - lo < 40) continue; let steep = 0; for (let i = 2; i < v.length; i++) steep = Math.max(steep, v[i] - v[i - 2]); worst = Math.max(worst, (hi - lo) / Math.max(1, steep)); } if (worst) L.push(worst); }
  return L.length ? L.sort((a, b) => a - b)[L.length >> 1] : 9;
}
// photos: all of one floor, those with `clip` come from a video. Sets skip: true on every video picture that adds nothing
export function choose(photos, side) {
  const clip = photos.filter(p => p.clip); if (!clip.length) return null; for (const p of clip) p.skip = p.blur > 5.5 ? 'blurred' : !p.marks.filter(m => !m.twice).length ? 'no marker' : ''; const good = clip.filter(p => !p.skip), still = photos.filter(p => !p.clip && p.marks.length);
  const two = good.filter(p => p.marks.length > 1), step = Math.max(1, two.length / 30), base = [...still, ...two.filter((_, i) => Math.floor(i / step) !== Math.floor((i - 1) / step))], S = solve(base.length ? base : good, side); if (!S.floors.length) return null;
  const F = S.floors.map(f => ({ f, cams: { ...f.cams } })); for (const p of good) for (const q of F) if (!q.cams[p.id]) { const l = Object.keys(q.f.cams).find(id => photos.find(x => x.id === id).clip === p.clip), c = l && locate(q.f.marks, p, q.f.cams[l].lens, side); if (c) { q.cams[p.id] = c; break; } }
  let kept = []; for (const { f, cams } of F) {
    // the floor in squares of 10 cm: how well does a picture show each one, and from which side?
    const X = Object.values(f.marks).flatMap(m => [m.x - 250, m.x + 250]), Y = Object.values(f.marks).flatMap(m => [m.y - 250, m.y + 250]), cells = []; for (let y = Math.min(...Y); y < Math.max(...Y); y += 100) for (let x = Math.min(...X); x < Math.max(...X); x += 100) cells.push([x, y]);
    const view = p => { const c = cams[p.id], C = eye(c), out = new Map(); cells.forEach(([x, y], i) => { const q = project(c, x, y); if (!q || q[0] < 50 || q[1] < 50 || q[0] > c.w - 50 || q[1] > c.h - 50) return; const d = Math.hypot(C[0] - x, C[1] - y, C[2]), flat = Math.hypot(C[0] - x, C[1] - y) / -C[2], side = flat < 0.25 ? 0 : 1 + Math.floor((Math.atan2(C[1] - y, C[0] - x) + Math.PI) / (Math.PI / 2) - 1e-9) % 4; out.set(i, { side, k: Math.min(1.4, c.lens.f / d / Math.max(1, (p.blur || 2) / 2.5)) * (-C[2] / d) }); }); return out; };
    const has = cells.map(() => ({ k: 0, sides: new Set(), n: 0 })), add = v => { for (const [i, e] of v) { const h = has[i]; h.k = Math.max(h.k, e.k); h.sides.add(e.side); h.n++; } }, gain = v => { let g = 0; for (const [i, e] of v) { const h = has[i]; g += 2 * Math.max(0, e.k - h.k) + (h.sides.has(e.side) ? 0 : 0.8 * e.k / (1 + h.sides.size)) + (h.n < 3 ? 0.35 * e.k : 0); } return g; };
    for (const p of still) if (cams[p.id]) add(view(p)); let rest = good.filter(p => cams[p.id]).map(p => ({ p, v: view(p) })); const took = [];
    while (rest.length && kept.length + took.length < KEEP) { let best = null; for (const r of rest) { const g = gain(r.v); if (!best || g > best.g) best = { r, g }; } if (best.g < 6) break; add(best.r.v); took.push(best.r.p); rest = rest.filter(r => r !== best.r); } kept.push(...took);
    // a chain without a gap: every marker that a video picture shows is in a chosen one, together with another
    for (const id of Object.keys(f.marks)) if (!took.some(p => p.marks.length > 1 && p.marks.some(m => m.id === +id)) && !still.some(p => p.marks.some(m => m.id === +id))) { const p = good.filter(p => cams[p.id] && p.marks.some(m => m.id === +id)).sort((a, b) => b.marks.length - a.marks.length || a.blur - b.blur)[0]; if (p && !kept.includes(p)) { kept.push(p); took.push(p); } }
  }
  for (const p of good) if (!kept.includes(p)) p.skip = 'not needed'; return { read: clip.length, kept: kept.length, blurred: clip.filter(p => p.skip === 'blurred').length, without: clip.filter(p => p.skip === 'no marker').length };
}
