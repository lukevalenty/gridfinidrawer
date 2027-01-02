// The store of pictures (artstore.js), in node with a stand-in for the browser's database: an iPhone closes it behind the page's back when the app was in the background. No picture may get lost by that, and the page may only say what is true
//   node configurator/tests/store_test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), CODE = fs.readFileSync(path.join(__dirname, '../artstore.js'), 'utf8');
let bad = 0; const ok = (what, yes, more = '') => { if (!yes) { bad++; console.log('BAD ', what, more); } else console.log('ok  ', what); };
// ---- a database that can be taken away. disk: what stays when the page is closed
function database() {
  const disk = new Map(), all = new Set(), D = { disk, opened: 0, broken: false, full: false };
  const later = f => setTimeout(f, 0), req = (f, fail) => { const r = {}; later(() => { const e = fail && fail(); if (e) { r.error = e; if (r.onerror) r.onerror(); } else { r.result = f(); if (r.onsuccess) r.onsuccess(); } }); return r; };
  const lost = () => Object.assign(new Error('Connection to Indexed Database server lost. Refresh the page to try again'), { name: 'UnknownError' });
  D.api = { open() {
    const c = { closed: '', close() { c.closed = 'loud'; }, createObjectStore() {}, transaction() {
      if (c.closed === 'loud') throw Object.assign(new Error('The database connection is closing.'), { name: 'InvalidStateError' });
      const t = {}, wait = []; later(() => later(() => { const e = c.closed ? lost() : D.full ? Object.assign(new Error('full'), { name: 'QuotaExceededError' }) : null; if (e && wait.length) { t.error = e; if (t.onabort) t.onabort(); return; } wait.forEach(f => f()); if (t.oncomplete) t.oncomplete(); }));
      t.objectStore = () => ({ get: id => req(() => disk.get(id), () => c.closed && lost()), put: (v, id) => { wait.push(() => disk.set(id, JSON.parse(JSON.stringify(v)))); return req(() => id, () => c.closed && lost()); } }); return t; } };
    const r = req(() => { D.opened++; all.add(c); return c; }, () => D.broken && new Error('no store')); return r; } };
  // how: 'loud': the next question is an error at once; 'quiet': it begins, and then fails; 'told': the page is told
  D.take = how => { for (const c of all) { c.closed = how === 'quiet' ? 'quiet' : 'loud'; if (how === 'told' && c.onclose) c.onclose(); } all.clear(); };
  return D;
}
// ---- a page: as much of it as the store needs. A picture is its own words
function page(D) {
  const w = { crypto: globalThis.crypto }, draw = c => ({ drawImage(i) { c.words = i.words; }, getImageData: () => ({ data: new Uint8ClampedArray(c.width * c.height * 4).fill(255), words: c.words }) });
  const box = { window: w, indexedDB: D.api, crypto: globalThis.crypto, TextEncoder, URL, Blob, setTimeout, console, document: { createElement: () => { const c = { toDataURL: () => 'data:image/png;base64,' + Buffer.from(c.words || '').toString('base64') }; c.getContext = () => draw(c); return c; } },
    Image: class { set src(u) { this.naturalWidth = 4; this.naturalHeight = 3; this.words = Buffer.from(u.split(',')[1], 'base64').toString(); setTimeout(() => this.onload(), 0); } } };
  vm.runInNewContext(CODE, box); const A = w.ArtStore; return { A, add: async t => { const c = A.canvas(4, 3); c.words = t; return (await A.add(c, t)).id; }, sees: async id => { const i = await A.load(id); return i ? i.data && A.name(id) : null; } };
}
(async () => {
  for (const how of ['loud', 'quiet', 'told']) {
    const D = database(), p = page(D), one = await p.add('one'); D.take(how); const two = await p.add('two'), q = page(D);
    ok(`the store closed (${how}): the next picture is kept`, D.disk.has(one) && D.disk.has(two)); ok(`the store closed (${how}): the page does not say that it was not`, !p.A.loose(two)); ok(`the store closed (${how}): both are there after a new start`, await q.sees(one) === 'one' && await q.sees(two) === 'two');
    D.take(how); const r = page(D), x = await r.add('three'); D.take(how); ok(`the store closed (${how}): a picture of another project is found`, await r.sees(one) === 'one' && !r.A.dark(one)); ok(`the store closed (${how}): a picture that is not there is not there, and that is known`, await r.sees('nowhere') === null && !r.A.dark('nowhere')); ok(`the store closed (${how}): one added in between, too`, D.disk.has(x));
    const many = page(D); await many.sees(one); D.take(how); const l = await Promise.all([1, 2, 3, 4, 5].map(i => many.add(`at once ${how} ${i}`))); ok(`the store closed (${how}): five at once are kept`, l.every(i => D.disk.has(i)));
    D.take(how); const t = await many.A.addData('12,34,' + how, 'Heights'); ok(`the store closed (${how}): heights of a landscape are kept`, D.disk.has(t) && await page(D).A.loadData(t) === '12,34,' + how);
  }
  { const D = database(), p = page(D); D.broken = true; const a = await p.add('a'); ok('no store at all: the page knows that the picture is not kept', p.A.loose(a) && !D.disk.size); ok('no store at all: the picture is there as long as the page is', await p.sees(a) === 'a');
    ok('no store at all: whether another one is there cannot be said', await p.sees('other') === null && p.A.dark('other')); D.broken = false; const b = await p.add('b'); ok('the store is back: the earlier picture is kept with the next one', D.disk.has(a) && D.disk.has(b) && !p.A.loose(a) && !p.A.loose(b)); ok('and it is whole', await page(D).sees(a) === 'a'); }
  { const D = database(), p = page(D), a = await p.add('a'); D.full = true; const b = await p.add('b'); ok('a full store: the page knows it', p.A.loose(b) && !p.A.loose(a) && !D.disk.has(b)); }
  // what the page says goes by these two
  { const t = fs.readFileSync(path.join(__dirname, '../artwork.js'), 'utf8'); ok('the page says that a picture is not kept only about that picture', /ArtStore\.loose\(pic\)/.test(t) && !/ArtStore\.kept/.test(t)); ok('and "not on this device" only when the store has answered', (t.match(/ArtStore\.dark\(l\.pic\) \?/g) || []).length === 2); }
  console.log(bad ? `BAD: ${bad}` : 'pictures stay kept when the store is closed'); process.exit(bad ? 1 : 0);
})();
