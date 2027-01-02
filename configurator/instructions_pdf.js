// The instructions as a PDF, written by hand: Helvetica text, lines and arrows as vectors, the pictures as JPEG. No library, no service.
//   InstructionsPdf.make({ design, kit, plan, pic, paper: 'a4' | 'letter', link, say(done, all) }) -> Blob
(function (root) {
'use strict';
const DR = root.InstructionsDraw, INK = DR.INK, PAPERS = { a4: [595.28, 841.89], letter: [612, 792] }, GREY = '#5c616b';
// widths of Helvetica-Bold's letters, space to ~, in thousandths of its size
const WIDE = '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);
const plain = t => /^[ -~×]*$/.test(t), num = v => String(Math.round(v * 100) / 100), rgb = h => [1, 3, 5].map(i => num(parseInt(h.slice(i, i + 2), 16) / 255)).join(' ');
const bytes = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };

class Pdf {
  constructor([w, h]) { this.w = w; this.h = h; this.pages = []; this.images = new Map(); this.obj = []; this.wait = []; }
  page() { const p = { out: [`1 1 1 rg 0 0 ${num(this.w)} ${num(this.h)} re f`], used: new Set(), links: [] }; this.pages.push(p); this.cur = p; return this.painter(p); }
  painter(P) {
    const H = this.h, X = v => num(v), Y = v => num(H - v), add = s => P.out.push(s), path = pts => pts.map((q, i) => `${X(q[0])} ${Y(q[1])} ${i ? 'l' : 'm'}`).join(' ');
    const end = (o, d) => { const f = !!o.fill, s = !!o.stroke; if (!f && !s) return; add(`q 1 j ${f ? rgb(o.fill) + ' rg ' : ''}${s ? `${rgb(o.stroke)} RG ${X(o.lw || 1)} w ` : ''}${d} ${f && s ? 'B' : f ? 'f' : 'S'} Q`); }, K = 0.5523;
    const round = (x, y, w, h, r) => { r = Math.min(r || 0, w / 2, h / 2); if (!r) return `${X(x)} ${Y(y + h)} ${X(w)} ${X(h)} re`; const c = r * (1 - K), p = (a, b) => `${X(a)} ${Y(b)}`;
      return `${p(x + r, y)} m ${p(x + w - r, y)} l ${p(x + w - c, y)} ${p(x + w, y + c)} ${p(x + w, y + r)} c ${p(x + w, y + h - r)} l ${p(x + w, y + h - c)} ${p(x + w - c, y + h)} ${p(x + w - r, y + h)} c ${p(x + r, y + h)} l ${p(x + c, y + h)} ${p(x, y + h - c)} ${p(x, y + h - r)} c ${p(x, y + r)} l ${p(x, y + c)} ${p(x + c, y)} ${p(x + r, y)} c h`; };
    const measure = (t, s) => { if (plain(t)) return [...t].reduce((a, c) => a + (c === '×' ? 584 : WIDE[c.charCodeAt(0) - 32]), 0) * s / 1000; const g = Pdf.pen(); g.font = `700 ${s}px ${DR.FONT}`; return g.measureText(t).width; };
    return {
      link: (x, y, w, h, url) => P.links.push(`<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${X(x)} ${Y(y + h)} ${X(x + w)} ${Y(y)}] /A << /S /URI /URI (${url.replace(/[\\()]/g, '\\$&')}) >> >>`),
      // all dark modules as one shape: no hairlines between them
      modules: (M, x, y, w) => { const s = w / M.length, o = []; M.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i]) { let k = i; while (l[k + 1]) k++; o.push(`${(x + i * s).toFixed(3)} ${(H - y - (j + 1) * s).toFixed(3)} ${((k + 1 - i) * s).toFixed(3)} ${s.toFixed(3)} re`); i = k; } }); add(`q 0 0 0 rg ${o.join(' ')} f Q`); },
      rect: (x, y, w, h, o) => end(o, round(x, y, w, h, o.r)), line: (pts, o) => end({ stroke: o.stroke, lw: o.lw }, path(pts)), poly: (pts, o) => end(o, path(pts) + ' h'), circle: (x, y, r, o) => end(o, round(x - r, y - r, 2 * r, 2 * r, r)), measure,
      image: (c, x, y, w, h) => { const im = this.image(c); P.used.add(im); add(`q ${X(w)} 0 0 ${X(h)} ${X(x)} ${Y(y + h)} cm /I${im.n} Do Q`); },
      text: (t, x, y, o) => {
        const w = measure(t, o.size), x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, col = o.color || INK;
        if (plain(t)) { add(`BT /F1 ${X(o.size)} Tf ${rgb(col)} rg ${X(x0)} ${Y(y)} Td (${t.replace(/[\\()]/g, '\\$&').replace(/×/g, '\\327')}) Tj ET`); return; }
        const k = 4, c = document.createElement('canvas'), h = o.size * 1.4; c.width = Math.ceil(w * k) + 8; c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); g.font = `700 ${o.size}px ${DR.FONT}`; g.fillStyle = col; g.fillText(t, 1, o.size * 1.08);      // (letters Helvetica has not: as a picture)
        const im = this.image(c); P.used.add(im); add(`q ${X(c.width / k)} 0 0 ${X(h)} ${X(x0 - 1)} ${Y(y - o.size * 1.08 + h)} cm /I${im.n} Do Q`);
      },
    };
  }
  image(c) {
    if (!this.images.has(c)) {
      const im = { n: this.images.size + 1, w: c.width, h: c.height }; this.images.set(c, im);
      // (only what the picture needs: a drawing on white, so transparent never happens)
      this.wait.push(new Promise((ok, no) => c.toBlob(async b => { if (!b) return no(new Error('no picture')); im.data = new Uint8Array(await b.arrayBuffer()); if (!c.keep) c.width = c.height = 0; ok(); }, 'image/jpeg', 0.86)));
    }
    return this.images.get(c);
  }
  async settle() { await Promise.all(this.wait.splice(0)); }
  async blob(title) {
    await this.settle();
    const parts = [], at = []; let len = 0, n = 0; const put = d => { const b = typeof d === 'string' ? bytes(d) : d; parts.push(b); len += b.length; }, obj = (i, head, data) => { at[i] = len; put(`${i} 0 obj\n${head}\n`); if (data) { put('stream\n'); put(data); put('\nendstream\n'); } put('endobj\n'); };
    put('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'); const ims = [...this.images.values()], first = 5 + ims.length, hex = t => '<FEFF' + [...Array(t.length).keys()].map(i => t.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>';
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, `<< /Type /Pages /Count ${this.pages.length} /Kids [${this.pages.map((_, i) => `${first + 2 * i} 0 R`).join(' ')}] >>`);
    obj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'); obj(4, `<< /Title ${hex(title)} >>`);
    for (const im of ims) obj(4 + im.n, `<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.data.length} >>`, im.data);
    this.pages.forEach((p, i) => { const s = bytes(p.out.join('\n')), k = first + 2 * i; obj(k, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(this.w)} ${num(this.h)}] /Contents ${k + 1} 0 R ${p.links.length ? `/Annots [${p.links.join(' ')}] ` : ''}/Resources << /Font << /F1 3 0 R >> /XObject << ${[...p.used].map(im => `/I${im.n} ${4 + im.n} 0 R`).join(' ')} >> >> >>`); obj(k + 1, `<< /Length ${s.length} >>`, s); });
    n = first + 2 * this.pages.length; const xref = len; let t = `xref\n0 ${n}\n0000000000 65535 f \n`; for (let i = 1; i < n; i++) t += String(at[i]).padStart(10, '0') + ' 00000 n \n';
    put(t + `trailer\n<< /Size ${n} /Root 1 0 R /Info 4 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }
}
Pdf.pen = () => Pdf.g || (Pdf.g = document.createElement('canvas').getContext('2d'));

// the filaments of one kind of part: its body, its letters, and what is printed into it
function inks(X, q) { const o = [[q.show, 'body']]; for (const i of q.show.inks) o.push([q.show, root.Instructions.inkOf(i)]); if (q.show.mesh === 'cabinet_bottom' && X.pieces.printed && X.pieces.feet.length) o.push([{ paint: 'feet' }, 'body']); return o; }
const codes = (d, X, q) => [...new Set(inks(X, q).map(([p, w]) => root.Instructions.filament(d, p, w)))];

// the map: every cabinet and drawer with its number, then the parts of this cabinet (or of all of them), each with the words that are on it. o: { all, id }
function maps(doc, M, W, H, o) {
  const PM = root.PlaceMap, P = root.Project, ids = P.cabs(), many = ids.length > 1, w = W - 2 * M; let p = doc.page(), y = M + 16; const n = Drawers.list(P.facts(o.id).get).length; if (!many && n < 2) { doc.pages.pop(); return; }
  // (no words: what is written on a part, an arrow, and the place it means. What has no number on it has no frame in the list)
  const fit = (t, s, m) => { while (s > 4.5 && p.measure(t, s) > m) s -= 0.2; return s; }, eg = !root.gfd.value('assembly_marks') ? null : [o.id, ...ids].flatMap(id => Drawers.list(P.facts(id).get).map((_, k) => ({ id, k })).reverse().slice(1, 2)).find(q => root.Where.no(q.id, q.k)) || null;
  if (eg) { const t = `${root.Where.no(eg.id, eg.k)} DRAWER LEFT`, tw = p.measure(t, 13) + 20, x = W / 2 - (tw + 46 + 96) / 2; p.rect(x, y + 8, tw, 26, { r: 3, fill: '#f1efe9', stroke: '#b9b5a9', lw: 0.8 }); p.text(t, x + 10, y + 25.6, { size: 13, bold: true }); DR.arrow(p, [[x + tw + 8, y + 21], [x + tw + 38, y + 21]], 3.4); PM.draw(p, x + tw + 46, y - 14, 96, 70, { pick: eg, most: 2 }); y += 66; }
  const high = many ? Math.min(H - y - M - 20, ids.length > 1 && !o.all ? 280 : H - y - M - 20) : 250; PM.draw(p, M, y, w, high, { pick: many && !o.all ? { id: o.id, k: -1 } : null, most: 2 }); y += high + 14;
  const cols = 3, gap = 12, cw = (w - gap * (cols - 1)) / cols;
  for (const id of o.all ? ids : [o.id]) {
    const X = PM.setOf(id), L = Drawers.list(P.facts(id).get), blocks = [-1, ...L.map((_, k) => k).reverse()].map(k => ({ t: k < 0 ? root.Where.cabName(id) : root.Where.drawerName(id, k), l: PM.parts(id, k, X) })).filter(b => b.l.length);
    let c = 0, top = y, low = y; const next = () => { c++; if (c >= cols) { DR.arrow(p, [[W - M - 26, H - M - 4], [W - M, H - M - 4]], 3); p = doc.page(); const t = root.Where.cabName(id); p.text(t, M, M + 16, { size: fit(t, 13, w), bold: true }); y = top = low = M + 30; c = 0; } y = top; }; if (H - y < 190) { p = doc.page(); y = top = low = M + 16; c = 0; }
    for (const b of blocks) { const head = more => { const t1 = more ? `${b.t} …` : b.t, x = M + c * (cw + gap); p.text(t1, x, y + 10, { size: fit(t1, 10.5, cw), bold: true }); p.line([[x, y + 14], [x + cw, y + 14]], { stroke: INK, lw: 1 }); y += 18; }; const hi = 20 + 15 * b.l.length; if (y + hi > H - M - 12 && y > top) next(); head();
      for (const e of b.l) { const h = 14, name = `${e.qty > 1 ? `${e.qty} × ` : ''}${e.words && e.words.length ? e.words[0] : e.name}`; if (y + h > H - M - 12) { next(); head(true); } const x1 = M + c * (cw + gap); if (e.words && e.words.length) { p.rect(x1, y + 1, cw, h - 2, { r: 2, fill: '#f1efe9', stroke: '#b9b5a9', lw: 0.5 }); p.text(name, x1 + 5, y + 10, { size: fit(name, 7.6, cw - 10), bold: true }); } else p.text(name, x1 + 5, y + 10, { size: fit(name, 7.6, cw - 10), color: GREY }); y += h + 1; low = Math.max(low, y); } y += 8; low = Math.max(low, y); }
    y = low + 8;
  }
}

async function make({ design: d, kit, plan: X, pic, map = null, paper = 'a4', link = '', say = () => {} }) {
  const size = PAPERS[paper], [W, H] = size, doc = new Pdf(size), M = 36, dpr = 2.6, stamps = DR.stamper(pic, dpr, 0.9), breath = () => new Promise(r => setTimeout(r)), name = d.name || 'My cabinet', all = X.steps.length + 2;
  let done = 0; const tick = async () => { say(++done, all); await doc.settle(); await breath(); };
  // cover
  let p = doc.page(); const whole = { id: 'whole', done: X.whole, still: [], move: [], bright: true, show: 0, turned: '' }; let s = 34; while (p.measure(name, s) > W - 2 * M && s > 12) s--;
  p.text(name, M, M + 44, { size: s, bold: true }); p.text(`${d.closed.map(Math.round).join(' × ')} mm`, M, M + 66, { size: 13, color: GREY });
  let head = 120; const xp = root.Experimental.text();
  if (xp) { const rows = [xp.lead, ...xp.names.map(n => `-  ${n}`), xp.tail]; rows.forEach((t, i) => p.text(t, M, M + 90 + i * 13, { size: 9.5, color: i && i < rows.length - 1 ? INK : GREY })); head += 8 + rows.length * 13; }
  pic.load(whole); { const h = H - 130 - head; p.image(pic.still(pic.fit(pic.corners(whole), 30, 24, W - 2 * M, h, 0.03), dpr, 1.1), M, head, W - 2 * M, h); }
  if (!X.tools) DR.noTools(p, M, H - M - 58, 58);
  // (the code: a telephone shows every step moving, and what to do when a part is broken)
  if (link) { const w = 92, g = 44, x = W - M - w, yy = H - M - w; p.modules(root.QR.make(link), x, yy, w); DR.arrow(p, [[x - 38, yy + w / 2], [x - 10, yy + w / 2]], 3.4); const l = X.part ? ['film'] : ['film', 'broke']; l.forEach((k, i) => DR.SIGN[k](p, x - 46 - g, yy + w / 2 + (i - l.length / 2) * (g + 4) + 2, g)); p.link(x - 46 - g, yy, w + 46 + g, w, link); }
  await tick();
  if (map) { maps(doc, M, W, H, map); await doc.settle(); }
  // the parts
  const inv = X.inventory, cols = 4, cw = (W - 2 * M) / cols, fil = d.filaments, foot = 24 + Math.ceil(fil.length / 2) * 17, top = M + 6, rh = Math.max(84, Math.min(118, (H - top - M - foot - 14) / Math.ceil(inv.length / cols))), per = Math.max(1, Math.floor((H - top - M - 14) / rh)) * cols;
  let y = top;
  for (let i = 0; i < inv.length; i++) {
    if (i % per === 0) { p = doc.page(); y = top; } const q = inv[i], x = M + (i % per) % cols * cw, yy = top + Math.floor((i % per) / cols) * rh, th = rh - (q.more ? 49 : 40);
    p.image(stamps(q, cw - 14, th), x + 7, yy, cw - 14, th); p.text(`${q.n}×`, x + cw / 2, yy + th + 13, { size: 12, bold: true, align: 'center' }); let f = 8.4; while (p.measure(q.name, f) > cw - 6 && f > 5) f -= 0.3; p.text(q.name, x + cw / 2, yy + th + 23, { size: f, bold: true, align: 'center' }); if (q.more) { let g = 7.4; while (p.measure(q.more, g) > cw - 6 && g > 4.5) g -= 0.3; p.text(q.more, x + cw / 2, yy + th + 32, { size: g, align: 'center', color: GREY }); }
    const cs = q.i < 0 ? [] : codes(d, X, q); cs.forEach((c, j) => p.circle(x + cw / 2 + (j - (cs.length - 1) / 2) * 11, yy + rh - 9, 3.7, { fill: root.Filaments.get(c).hex, stroke: INK, lw: 0.6 })); y = yy + rh;
  }
  if (y + foot > H - M - 10) { p = doc.page(); y = top; }
  p.line([[M, y + 8], [W - M, y + 8]], { stroke: '#c9ccd2', lw: 0.8 });
  fil.forEach((f, i) => { const x = M + i % 2 * (W - 2 * M) / 2, yy = y + 26 + Math.floor(i / 2) * 17; p.circle(x + 6, yy - 3.4, 5.4, { fill: f.hex, stroke: INK, lw: 0.7 }); p.text(`${root.Filaments.type(f.type).name} ${f.name}`, x + 17, yy, { size: 9.5 }); });
  await tick();
  // the steps, two on a page; what is about using it starts on a page of its own
  const gap = 14, ch = (H - 2 * M - gap - 8) / 2, cwid = W - 2 * M; let slot = 2, kind = '';
  const finished = (yy, h) => { pic.load(whole); p.image(pic.still(pic.fit(pic.corners(whole), 30, 24, cwid, h, 0.06), dpr, 1), M, yy, cwid, h); };
  for (const st of X.steps) {
    if (st.kind !== kind && kind && slot === 1) finished(M - 6 + ch + gap + 12, ch - 24);          // (the half page that is left when the last step is done)
    if (slot > 1 || st.kind !== kind) { p = doc.page(); slot = 0; kind = st.kind; }
    const yy = M - 6 + slot * (ch + gap); if (slot) p.line([[M, yy - gap / 2], [W - M, yy - gap / 2]], { stroke: '#c9ccd2', lw: 0.8 });
    DR.card(p, pic, st, M, yy, cwid, ch, { text: 7.6, zoom: true, dpr, line: 0.95, stamps }); slot++; await tick();
  }
  // whose heights and maps the drawers show, and what somebody who sells prints has to say
  { const t = (d.paint || {}).theme, N = t && root.Topo ? [t.id ? t : null, ...Object.values(t.one || {})].filter(Boolean).map(r => root.Topo.notes(r)).filter(Boolean) : []; if (N.length) { p = doc.page(); let y = M + 24; p.text('Where the map is from', M, y, { size: 18, bold: true }); y += 26; const say1 = s => { let l = ''; const out = () => { p.text(l, M, y, { size: 10.5 }); y += 15; l = ''; }; for (const w of s.split(' ')) { if (l && p.measure(l + ' ' + w, 10.5) > W - 2 * M) out(); l = l ? l + ' ' + w : w; } if (l) out(); y += 6; }; for (const s of new Set(N.flatMap(n => [...n.lines, n.sell]).filter(Boolean))) say1(s); } }
  doc.pages.forEach((q, i) => { if (i) doc.painter(q).text(String(i + 1), W / 2, H - 16, { size: 8.5, align: 'center', color: GREY }); });
  return doc.blob(name);
}
root.InstructionsPdf = { make, codes };
})(window);
