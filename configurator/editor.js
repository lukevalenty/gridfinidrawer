// The compartment editor: a drawer from above, its front at the lower edge. Tap a wall to take it out, tap the dots to put it back, drag a round grip to move a wall.
//   const ed = BottomEditor(element, { w, d (units), get() -> layout, set(layout) }); ed.draw() after a change from outside
(function (root) {
'use strict';
const NS = 'http://www.w3.org/2000/svg', B = root.Bottoms;
const el = (n, a, p, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; if (p) p.append(e); return e; };
function BottomEditor(host, o) {
  let drag = null;
  const size = () => [o.w * B.GU, o.d * B.GU];
  function draw() {
    const [W, D] = size(), L = drag ? drag.L : o.get(), s = B.shape(L, W, D), M = 26, big = Math.max(W, D) / 168, Yy = y => D - y;      // y runs up, away from the front
    const f = Math.max(9, 9 * big), g = 9 * big;
    const was = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
    host.textContent = '';
    const v = el('svg', { viewBox: `${-M * big} ${-M * big} ${W + 2 * M * big} ${D + (M + 20) * big}`, role: 'group', 'aria-label': 'The drawer from above' }, host);
    el('rect', { class: 'floor', x: 0, y: 0, width: W, height: D, rx: 3 }, v);
    el('rect', { class: 'front', x: -8 * big, y: D, width: W + 16 * big, height: 14 * big, rx: 3 }, v);
    el('text', { class: 'ends', x: W / 2, y: D + 7.4 * big, 'font-size': f }, v, 'Front');
    // sizes: a compartment that is a plain rectangle says how big it is
    const cells = new Map(); s.room.forEach((r, c) => { if (!cells.has(r)) cells.set(r, []); cells.get(r).push([c % s.nx, Math.floor(c / s.nx)]); });
    for (const q of cells.values()) {
      const i0 = Math.min(...q.map(c => c[0])), i1 = Math.max(...q.map(c => c[0])), j0 = Math.min(...q.map(c => c[1])), j1 = Math.max(...q.map(c => c[1])); if (q.length !== (i1 - i0 + 1) * (j1 - j0 + 1)) continue;
      const w = s.X[i1 + 1] - s.X[i0], d = s.Y[j1 + 1] - s.Y[j0], t = `${Math.round(w - 1.2)} × ${Math.round(d - 1.2)}`, z = Math.min(f * .95, w / t.length * 1.55);
      if (z > 5.2 * big && d > 16) el('text', { x: (s.X[i0] + s.X[i1 + 1]) / 2, y: Yy((s.Y[j0] + s.Y[j1 + 1]) / 2), 'font-size': z, opacity: .75 }, v, t);
    }
    for (const w of s.walls) {
      const up = w.x0 === w.x1, a = { x1: w.x0, y1: Yy(w.y0), x2: w.x1, y2: Yy(w.y1) }, cut = Math.min(7, (up ? w.y1 - w.y0 : w.x1 - w.x0) / 5);
      const h = el('line', { class: 'hit', ...(up ? { ...a, y1: a.y1 - cut, y2: a.y2 + cut } : { ...a, x1: a.x1 + cut, x2: a.x2 - cut }), tabindex: 0, role: 'switch', 'aria-checked': !w.out, 'aria-label': `Wall ${up ? 'from front to back' : 'across'}, ${Math.round(up ? w.x0 : w.y0)} mm from the ${up ? 'left' : 'front'}` }, v);
      h.dataset.key = 'w' + w.i; const tap = () => o.set(B.flip(o.get(), w.i)); h.addEventListener('click', tap); h.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(); } });
      el('line', { class: 'w' + (w.out ? ' out' : ''), ...a, 'pointer-events': 'none' }, v);
    }
    for (const a of [0, 1]) (a ? s.Y : s.X).slice(1, -1).forEach((p, k) => {
      const at = a ? [-14 * big, Yy(p)] : [p, -14 * big], G = el('g', { class: 'grip', transform: `translate(${at})`, tabindex: 0, role: 'slider', 'aria-label': a ? 'Move this wall to the front or back' : 'Move this wall left or right', 'aria-valuenow': p, 'aria-valuetext': p + ' mm' }, v);
      G.dataset.key = `g${a}${k}`;
      el('circle', { class: 'pad', r: 14 * big }, G); el('circle', { r: g }, G); el('path', { d: a ? 'M0-5V5M-2.6-2.6 0-5 2.6-2.6M-2.6 2.6 0 5 2.6 2.6' : 'M-5 0H5M-2.6-2.6-5 0-2.6 2.6M2.6-2.6 5 0 2.6 2.6', transform: `scale(${big})` }, G);
      G.addEventListener('touchstart', e => { if (e.touches.length === 1 && e.cancelable) e.preventDefault(); }, { passive: false });      // (the finger moves the wall, not the page: beside the grips it scrolls)
      G.addEventListener('pointerdown', e => { e.preventDefault(); drag = { a, k, L: o.get(), id: e.pointerId }; const m = v.getScreenCTM().inverse();
        const go = q => { if (q.pointerId !== drag.id) return; const z = new DOMPoint(q.clientX, q.clientY).matrixTransform(m); drag.L = B.move(drag.L, a, k, a ? D - z.y : z.x, W, D); draw(); };
        const end = q => { if (q.pointerId !== drag.id) return; removeEventListener('pointermove', go); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); const n = drag.L, ok = q.type === 'pointerup'; drag = null; if (ok && JSON.stringify(n) !== JSON.stringify(o.get())) o.set(n); else draw(); };
        addEventListener('pointermove', go); addEventListener('pointerup', end); addEventListener('pointercancel', end); });
      G.addEventListener('keydown', e => { const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!by) return; e.preventDefault(); let n = o.get(); for (let i = 1; i < 6; i++) { n = B.move(o.get(), a, k, p + by * i, W, D); if (B.places(n[a], a ? D : W)[k] !== p) break; } o.set(n); });
    });
    if (was) { const e = [...v.querySelectorAll('[data-key]')].find(x => x.dataset.key === was); if (e) e.focus({ preventScroll: true }); }
  }
  draw(); return { draw };
}
// small pictures for the choices
const pic = k => { const a = '<svg viewBox="0 0 84 64" aria-hidden="true"><path d="M6 6h72v44H6z" fill="var(--field)" stroke="var(--mute)"/><path d="M3 50h78v9H3z" fill="var(--accent)"/><path d="M33 59h18v3H33z" fill="var(--mute)"/>';
  let s = ''; if (k === 'gridfinity') for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) s += `<rect x="${8.5 + i * 22.8}" y="${8.5 + j * 20}" width="21.4" height="18.6" rx="3" fill="var(--panel)" stroke="var(--accent)"/>`;
  if (k === 'lanes') { const c = ['#d6453d', '#e8912d', '#e2c22f', '#4a9d57', '#3b7dc4', '#7d55b5', '#8a5a3c']; c.forEach((q, i) => { const x = 9 + i * 9.7; s += `<path d="M${x} 10h6.6v25l-3.3 7-3.3-7z" fill="${q}"/><path d="M${x + 2.1} 39.5l1.2 2.5 1.2-2.5z" fill="var(--ink)"/>`; }); }
  if (k === 'dividers') s += '<path d="M30 6v44M30 26h48M55 26v24" stroke="var(--accent)" stroke-width="2.6" fill="none"/>';
  return a + s + '</svg>'; };
Object.assign(BottomEditor, { pic }); root.BottomEditor = BottomEditor;
})(self);
