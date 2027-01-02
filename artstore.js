// The pictures themselves, apart from the designs that show them (art.js): each once, under the hash of what is in it. On this device only (IndexedDB gfd-art), and in project files (pack, unpack). Nothing is ever sent anywhere.
//   ArtStore.take(file)          a promise of { id, name, w, h } of a picture somebody brought: made small enough, without what a camera writes into it
//   ArtStore.add(canvas, name)   the same for one that was made here
//   ArtStore.img(id)             { w, h, data } or null: not here yet; then ArtStore.load(id) is a promise of it, or of null where this device does not have it
//   ArtStore.url(id)             for showing it as it came
//   ArtStore.addData(text, name) a promise of the id of something else that a design needs and a link cannot hold, like the heights of a landscape: letters, digits, + / = - _ . , ; : only
//   ArtStore.data(id)            it, or null: not here yet; then ArtStore.loadData(id) is a promise of it
//   ArtStore.loose(id)           true: this device did not keep it, so it is gone when the page is closed
//   ArtStore.dark(id)            true: whether this device has it cannot be said, because the store did not answer
//   ArtStore.pack([id])          { id: { name, data } } for a file; unpack() takes it in again
'use strict';
{
const NAME = 'gfd-art', MOST = 1400, BUILT = window.ArtBuilt, have = new Map(), coming = new Map(), loose = new Set(), dark = new Set(); let db = null;
const done = r => new Promise((y, n) => { r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); });
const over = t => new Promise((y, n) => { t.oncomplete = () => y(); t.onabort = t.onerror = () => n(t.error || new Error('stopped')); });
function open() {
  if (db) return db; const gone = () => { if (db === p) db = null; }, p = (async () => { const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore('pics'); const d = await done(r); d.onclose = gone; d.onversionchange = () => { d.close(); gone(); }; return d; })(); db = p; return p;
}
// An iPhone closes the store of an app that was in the background, often without saying so: only the next question fails. So everything is asked once more, over a new connection, before it counts as failed
async function ask(f) { for (let again = false; ; again = true) { const p = open(); try { return await f(await p); } catch (e) { if (db === p) db = null; if (again) throw e; } } }
const read = async id => { try { const v = await ask(d => done(d.transaction('pics').objectStore('pics').get(id))); dark.delete(id); return v; } catch (_) { dark.add(id); return null; } };
const put = (id, v) => ask(d => { const t = d.transaction('pics', 'readwrite'), r = over(t); t.objectStore('pics').put(v, id); return r; });
// loose: what this device did not take. It tries again with the next one
const write = async (id, v) => { try { await put(id, v); loose.delete(id); } catch (_) { loose.add(id); return; } for (const k of [...loose]) { const { name, data, text, mm } = have.get(k) || {}; try { await put(k, text ? { name, text } : { name, data, ...(mm ? { mm } : {}) }); loose.delete(k); } catch (_) { return; } } };
const picture = url => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = () => n(new Error('no picture')); i.src = url; });
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const dataOf = c => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
async function hash(s) { const b = new TextEncoder().encode(s); if (window.crypto && crypto.subtle) return [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); let a = 7, c = 11; for (const x of b) { a = (a * 31 + x) % 2147483647; c = (c * 131 + x) % 2147483629; } return a.toString(36) + c.toString(36); }
async function add(c, name, mm) {      // mm: [width, height] of a drawing that says how big it is
 
  const px = dataOf(c); let open1 = false; const few = new Set(); for (let i = 0; i < px.data.length; i += 4) { if (px.data[i + 3] < 250) open1 = true; if (few.size < 300) few.add(px.data[i] << 16 | px.data[i + 1] << 8 | px.data[i + 2]); }
  // few colors stay exact; a photo gets small
  const data = few.size < 300 || open1 || c.width * c.height < 65000 ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.92), id = await hash(data); await keep(id, { name: String(name || '').slice(0, 60), data, ...(mm ? { mm } : {}) }); return { id, name, w: c.width, h: c.height };
}
async function keep(id, v, old) { const i = await picture(v.data), c = canvas(i.naturalWidth, i.naturalHeight); c.getContext('2d').drawImage(i, 0, 0); const d = dataOf(c); have.set(id, { name: v.name, data: v.data, mm: v.mm, img: { w: c.width, h: c.height, data: d.data, mm: v.mm } }); if (!old) await write(id, v); }
const TEXT = /^[\w+/=.,;:\-]{1,4000000}$/; async function addData(text, name) { if (typeof text !== 'string' || !TEXT.test(text)) throw new Error('not ours'); const id = await hash(text), v = { name: String(name || '').slice(0, 60), text }; have.set(id, v); await write(id, v); return id; }
const loadData = async id => { if (!have.has(id)) { const v = await read(id); if (v && v.text) have.set(id, v); } return (have.get(id) || {}).text || null; };
async function take(file) {
  if (!file || file.size > 60e6) throw new Error('too big'); const svg = /svg/.test(file.type) || /\.svg$/i.test(file.name || '');
  // (a drawing in lines: made of text that may hold anything, so it is only ever shown as a picture, where nothing in it can run)
  const text = svg ? await file.text() : '', m = /<svg[^>]*?\swidth="([\d.]+)mm"[^>]*?\sheight="([\d.]+)mm"/.exec(text), mm = m && +m[1] > 5 && +m[2] > 5 ? [+m[1], +m[2]] : null;
  let url = URL.createObjectURL(svg ? new Blob([text], { type: 'image/svg+xml' }) : file); try {
    const i = await picture(url), w = i.naturalWidth || 1000, h = i.naturalHeight || 1000, f = svg ? MOST / Math.max(w, h) : Math.min(1, MOST / Math.max(w, h)), c = canvas(Math.max(1, Math.round(w * f)), Math.max(1, Math.round(h * f))), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); return await add(c, (file.name || 'Picture').replace(/\.\w{2,5}$/, ''), mm);
  } finally { URL.revokeObjectURL(url); }
}
function load(id) {
  if (have.has(id)) return Promise.resolve(have.get(id).img); if (coming.has(id)) return coming.get(id);
  const p = (async () => { const b = BUILT && BUILT.get(id); if (b) { await keep(id, { name: b.name, data: await b.data() }, true); return have.get(id).img; } const v = await read(id); if (!v || v.text) return null; await keep(id, v, true); return have.get(id).img; })().catch(() => null).finally(() => coming.delete(id)); coming.set(id, p); return p;
}
const pack = async ids => { const o = {}; for (const id of new Set(ids)) { if (BUILT && BUILT.get(id)) continue; await loadData(id); if ((have.get(id) || {}).text) { o[id] = { name: have.get(id).name, text: have.get(id).text }; continue; } await load(id); const h = have.get(id); if (h) o[id] = { name: h.name, data: h.data, ...(h.mm ? { mm: h.mm } : {}) }; } return o; };
async function unpack(o) { for (const [id, v] of Object.entries(o && typeof o === 'object' ? o : {}).slice(0, 60)) if (v && typeof v.text === 'string') { if (TEXT.test(v.text) && await hash(v.text) === id) await addData(v.text, v.name); } else if (/^[\w-]{1,80}$/.test(id) && v && /^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(v.data) && v.data.length < 12e6 && await hash(v.data) === id) await keep(id, { name: String(v.name || '').slice(0, 60), data: v.data, ...(Array.isArray(v.mm) && v.mm.length === 2 && v.mm.every(x => x > 5 && x < 5000) ? { mm: v.mm } : {}) }).catch(() => {}); }
window.ArtStore = { addData, loadData, data: id => (have.get(id) || {}).text || null, take, add, load, pack, unpack, canvas, img: id => (have.get(id) || {}).img || null, url: id => (have.get(id) || {}).data || '', name: id => (have.get(id) || {}).name || '', loose: id => loose.has(id), dark: id => dark.has(id) };
}
