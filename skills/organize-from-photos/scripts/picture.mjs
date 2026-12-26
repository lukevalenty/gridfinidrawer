// Pictures without any package: read a photo (PNG here, everything else through a program the computer already has), shrink, crop, draw on it, write PNG.
// A picture: { w, h, d: Uint8Array of w * h * 3 (red, green, blue) }
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import { spawnSync } from 'node:child_process';

// ---------------------------------------------------------------- PNG
const crcTable = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function writePNG(file, p, level = 6) {
  const raw = Buffer.alloc(p.h * (p.w * 3 + 1));
  for (let y = 0; y < p.h; y++) {      // filter "sub": small and quick
    const o = y * (p.w * 3 + 1), i = y * p.w * 3; raw[o] = 1;
    for (let x = 0; x < p.w * 3; x++) raw[o + 1 + x] = p.d[i + x] - (x >= 3 ? p.d[i + x - 3] : 0);
  }
  const chunk = (t, b) => { const l = Buffer.alloc(4), c = Buffer.alloc(4), body = Buffer.concat([Buffer.from(t), b]); l.writeUInt32BE(b.length); c.writeUInt32BE(crc(body)); return Buffer.concat([l, body, c]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(p.w, 0); head.writeUInt32BE(p.h, 4); head[8] = 8; head[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level })), chunk('IEND', Buffer.alloc(0))]));
}
export function readPNG(b) {
  let i = 8, w, h, bits, type, lace, pal; const parts = [];
  while (i < b.length) {
    const n = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8), q = b.subarray(i + 8, i + 8 + n); i += 12 + n;
    if (t === 'IHDR') { w = q.readUInt32BE(0); h = q.readUInt32BE(4); bits = q[8]; type = q[9]; lace = q[12]; } else if (t === 'PLTE') pal = q; else if (t === 'IDAT') parts.push(q); else if (t === 'IEND') break;
  }
  if (bits !== 8 && bits !== 16 || lace) throw new Error('this kind of PNG');
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type], by = bits / 8, bpp = ch * by, line = w * bpp, z = zlib.inflateSync(Buffer.concat(parts)), out = new Uint8Array(w * h * 3); let last = new Uint8Array(line);
  for (let y = 0; y < h; y++) {
    const o = y * (line + 1), f = z[o], r = new Uint8Array(z.subarray(o + 1, o + 1 + line));
    for (let x = 0; x < line; x++) {
      const a = x >= bpp ? r[x - bpp] : 0, u = last[x], c = x >= bpp ? last[x - bpp] : 0;
      if (f === 1) r[x] += a; else if (f === 2) r[x] += u; else if (f === 3) r[x] += (a + u) >> 1; else if (f === 4) { const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c); r[x] += pa <= pb && pa <= pc ? a : pb <= pc ? u : c; }
    }
    for (let x = 0; x < w; x++) {
      const s = x * bpp, t = (y * w + x) * 3, al = type === 6 ? r[s + 3 * by] / 255 : type === 4 ? r[s + by] / 255 : 1;
      for (let k = 0; k < 3; k++) { const v = type === 3 ? pal[r[s] * 3 + k] : ch < 3 ? r[s] : r[s + k * by]; out[t + k] = al === 1 ? v : v * al + 255 * (1 - al); }
    }
    last = r;
  }
  return { w, h, d: out };
}

// ---------------------------------------------------------------- photos: what the camera wrote (which way is up, the lens), and turning them into PNG
export function exif(b) {
  const out = { turn: 1, f35: 0 }; if (b[0] !== 0xff || b[1] !== 0xd8) return out;
  for (let i = 2; i + 4 < b.length && b[i] === 0xff;) {
    const m = b[i + 1], n = b.readUInt16BE(i + 2);
    if (m === 0xe1 && b.toString('latin1', i + 4, i + 8) === 'Exif') try {
      const t = b.subarray(i + 10, i + 2 + n), le = t[0] === 0x49, u16 = o => le ? t.readUInt16LE(o) : t.readUInt16BE(o), u32 = o => le ? t.readUInt32LE(o) : t.readUInt32BE(o);
      const dir = o => { for (let k = 0, c = u16(o); k < c; k++) { const e = o + 2 + 12 * k, tag = u16(e); if (tag === 0x112) out.turn = u16(e + 8); if (tag === 0xa405) out.f35 = u16(e + 8); if (tag === 0x8769) dir(u32(e + 8)); } };
      dir(u32(4));
    } catch { /* damaged: as if there were none */ }
    if (m === 0xda) break; i += 2 + n;
  }
  return out;
}
const has = {}, run = (c, a, o) => { const r = spawnSync(c, a, { encoding: 'utf8', windowsHide: true, ...o }); return !r.error && r.status === 0; };
const can = c => has[c] ??= { sips: () => process.platform === 'darwin' && fs.existsSync('/usr/bin/sips'), magick: () => run('magick', ['-version']), ffmpeg: () => run('ffmpeg', ['-version']), python3: () => run('python3', ['-c', 'import PIL']), python: () => run('python', ['-c', 'import PIL']), powershell: () => process.platform === 'win32' }[c]();
const PY = 'import sys\nfrom PIL import Image\ntry:\n import pillow_heif; pillow_heif.register_heif_opener()\nexcept Exception: pass\nImage.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=int(sys.argv[3]))';
const PS = "Add-Type -A System.Drawing; $i=[Drawing.Image]::FromFile($env:GF_IN); $f=if($env:GF_OUT -like '*.png'){[Drawing.Imaging.ImageFormat]::Png}else{[Drawing.Imaging.ImageFormat]::Jpeg}; $i.Save($env:GF_OUT,$f)";
// The first program that does it. None of them turns the picture: that is done here, once, from what the camera wrote
export function convert(from, to, quality = 82) {
  const png = /png$/i.test(to), ways = { sips: ['/usr/bin/sips', ['-s', 'format', png ? 'png' : 'jpeg', ...(png ? [] : ['-s', 'formatOptions', String(quality)]), from, '--out', to]], python3: ['python3', ['-c', PY, from, to, String(quality)]], python: ['python', ['-c', PY, from, to, String(quality)]],
    magick: ['magick', [from + '[0]', '-quality', String(quality), to]], ffmpeg: ['ffmpeg', ['-y', '-v', 'error', '-noautorotate', '-i', from, '-frames:v', '1', '-q:v', '4', to]], powershell: ['powershell', ['-NoProfile', '-Command', PS], { env: { ...process.env, GF_IN: from, GF_OUT: to } }] };
  for (const [c, w] of Object.entries(ways)) if (can(c) && run(...w) && fs.existsSync(to)) return c;
  return '';
}
export const converters = () => ['sips', 'python3', 'python', 'magick', 'ffmpeg', 'powershell'].filter(can);
const turned = (p, t) => {
  if (t < 2 || t > 8) return p;
  const swap = t > 4, W = swap ? p.h : p.w, H = swap ? p.w : p.h, d = new Uint8Array(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [a, b] = [null, null, [W - 1 - x, y], [W - 1 - x, H - 1 - y], [x, H - 1 - y], [y, x], [y, W - 1 - x], [H - 1 - y, W - 1 - x], [H - 1 - y, x]][t], s = (b * p.w + a) * 3, o = (y * W + x) * 3;
    d[o] = p.d[s]; d[o + 1] = p.d[s + 1]; d[o + 2] = p.d[s + 2];
  }
  return { w: W, h: H, d };
};
export function readPhoto(file) {
  let b = fs.readFileSync(file); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'photo-')), png = path.join(dir, 'a.png');
  try {
    if (b[0] === 137 && b[1] === 80) try { return { ...readPNG(b), f35: 0 }; } catch { /* a rare kind: a converter may know it */ }
    let from = file;
    if (b.toString('latin1', 4, 8) === 'ftyp') { from = path.join(dir, 'a.jpg'); if (!convert(file, from, 95)) throw new Error('This computer cannot open HEIC photos. Send them as JPEG (iPhone: Settings, Camera, Formats, Most Compatible).'); b = fs.readFileSync(from); }
    const e = exif(b); if (!convert(from, png)) throw new Error('No program here can open this photo. Any one of these is enough: Python with Pillow, ImageMagick, or ffmpeg. PNG files work without.');
    return { ...turned(readPNG(fs.readFileSync(png)), e.turn), f35: e.f35 };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
// a small JPEG for the page (PNG if nothing here can write JPEG): { type, b64 }. The camera's notes, such as the place, are not in it
export function forPage(p, most) {
  const q = shrink(p, most), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'photo-')), a = path.join(dir, 'a.png'), j = path.join(dir, 'a.jpg');
  try { writePNG(a, q); const ok = convert(a, j, 78); return { type: ok ? 'jpeg' : 'png', b64: fs.readFileSync(ok ? j : a).toString('base64') }; } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

// ---------------------------------------------------------------- size and part
export function crop(p, x0, y0, x1, y1) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(p.w, Math.ceil(x1)); y1 = Math.min(p.h, Math.ceil(y1)); const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), d = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) d.set(p.d.subarray(((y + y0) * p.w + x0) * 3, ((y + y0) * p.w + x0 + w) * 3), y * w * 3); return { w, h, d };
}
export function shrink(p, most) {
  const k = Math.max(p.w, p.h) / most; if (k <= 1) return p;
  const w = Math.round(p.w / k), h = Math.round(p.h / k), d = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = Math.floor(x * p.w / w), b = Math.max(a + 1, Math.floor((x + 1) * p.w / w)), c = Math.floor(y * p.h / h), e = Math.max(c + 1, Math.floor((y + 1) * p.h / h)); let r = 0, g = 0, l = 0, n = 0;
    for (let j = c; j < e; j++) for (let i = a; i < b; i++) { const s = (j * p.w + i) * 3; r += p.d[s]; g += p.d[s + 1]; l += p.d[s + 2]; n++; }
    const o = (y * w + x) * 3; d[o] = r / n; d[o + 1] = g / n; d[o + 2] = l / n;
  }
  return { w, h, d };
}
export const enlarge = (p, k) => { const w = p.w * k, h = p.h * k, d = new Uint8Array(w * h * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (Math.floor(y / k) * p.w + Math.floor(x / k)) * 3, o = (y * w + x) * 3; d[o] = p.d[s]; d[o + 1] = p.d[s + 1]; d[o + 2] = p.d[s + 2]; } return { w, h, d }; };
export const blank = (w, h, c = [255, 255, 255]) => { const d = new Uint8Array(w * h * 3); for (let i = 0; i < d.length; i++) d[i] = c[i % 3]; return { w, h, d }; };
export function paste(p, q, x0, y0) { for (let y = 0; y < q.h; y++) { const Y = y + y0; if (Y < 0 || Y >= p.h) continue; const n = Math.min(q.w, p.w - x0); if (n > 0) p.d.set(q.d.subarray(y * q.w * 3, (y * q.w + n) * 3), (Y * p.w + x0) * 3); } }

// ---------------------------------------------------------------- drawing: boxes, lines, and small letters
export const dot = (p, x, y, c, a = 1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= p.w || y >= p.h) return; const o = (y * p.w + x) * 3; for (let k = 0; k < 3; k++) p.d[o + k] = p.d[o + k] * (1 - a) + c[k] * a; };
export const fill = (p, x0, y0, x1, y1, c, a = 1) => { for (let y = Math.max(0, y0 | 0); y < Math.min(p.h, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(p.w, x1); x++) dot(p, x, y, c, a); };
export const frame = (p, x0, y0, x1, y1, c, t = 2) => { fill(p, x0 - t, y0 - t, x1 + t, y0, c); fill(p, x0 - t, y1, x1 + t, y1 + t, c); fill(p, x0 - t, y0, x0, y1, c); fill(p, x1, y0, x1 + t, y1, c); };
// 5 x 7 letters, a row of the letter per digit pair
const GLYPH = Object.fromEntries('0:0e11131519110e 1:040c040404040e 2:0e11010204081f 3:1f02040201110e 4:02060a121f0202 5:1f101e0101110e 6:0608101e11110e 7:1f010204080808 8:0e11110e11110e 9:0e11110f01020c A:0e11111f111111 B:1e11111e11111e C:0e11101010110e D:1c12111111121c E:1f10101e10101f F:1f10101e101010 G:0e11101711110f H:1111111f111111 I:0e04040404040e J:0702020202120c K:11121418141211 L:1010101010101f M:111b1515111111 N:11191513111111 O:0e11111111110e P:1e11111e101010 Q:0e11111115120d R:1e11111e141211 S:0f10100e01011e T:1f040404040404 U:1111111111110e V:11111111110a04 W:1111111515150a X:11110a040a1111 Y:11110a04040404 Z:1f01020408101f -:0000001f000000 .:00000000000c0c ?:0e110102040004 x:0000110a040a11'.split(' ').map(s => [s[0], s.slice(2).match(/../g).map(q => parseInt(q, 16))]));
export function letters(p, text, x, y, k = 2, ink = [255, 255, 255], paper = [200, 0, 60]) {
  const s = String(text), w = s.length * 6 * k + k, h = 9 * k; x = Math.round(Math.max(0, Math.min(p.w - w, x))); y = Math.round(Math.max(0, Math.min(p.h - h, y)));
  if (paper) fill(p, x, y, x + w, y + h, paper);
  [...s].forEach((c, i) => (GLYPH[c] || GLYPH[c.toUpperCase()] || []).forEach((row, r) => { for (let b = 0; b < 5; b++) if (row >> (4 - b) & 1) fill(p, x + k + (i * 6 + b) * k, y + k + r * k, x + k + (i * 6 + b + 1) * k, y + k + (r + 1) * k, ink); }));
  return [w, h];
}
