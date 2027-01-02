// Everything that depends on where the page runs. As an artifact on claude.ai: its downloads, its database (per account) and a fixed address (ADDRESS).
// Anywhere else: an ordinary file download, the browser's share sheet, and the page's own address. The rest of the page only talks to Host.
(function (root) {
'use strict';
const claude = root.claude && root.claude.use ? root.claude : null;
// The address that share links start with. Empty: the address the page was opened at. Set it only for a host whose frame hides the public address.
const ADDRESS = '';
// The page anybody can open; for printed links when this copy is not on the web.
const PUBLIC = 'https://lukevalenty.github.io/gridfinidrawer/';
const use = async name => { try { return await claude.use(name) || null; } catch (_) { return null; } };
const plain = { async save({ filename, data }) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
} };
// An iPhone or iPad shows a downloaded file on a page of its own, and in a Home Screen app no way leads back from there. Its share sheet has "Save to Files": so files go there. A computer and other phones download as ever
const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
// these files for the sheet, or null where it does not take them
const taken = l => { if (!apple || !navigator.canShare) return null; try { const files = l.map(f => new File([f.data], f.filename, { type: f.data.type || 'application/octet-stream' })); return navigator.canShare({ files }) ? files : null; } catch (_) { return null; } };
// 'shared': saved or sent, the phone does not say which. '': closed again. 'tap': the phone wants a fresh tap, or believes that an earlier sheet is still open. 'no': it does not work
async function sheet(files) {
  let on; const since = performance.now(), back = new Promise(y => { on = () => { if (performance.now() - since > 1000) y(''); }; }); addEventListener('pointerdown', on, true);      // (under the sheet nobody can touch the page. So whoever does has closed it, also when the phone never says so)
  try { return await Promise.race([navigator.share({ files }).then(() => 'shared'), back]); } catch (e) { return { AbortError: '', NotAllowedError: 'tap', InvalidStateError: 'tap' }[e.name] ?? 'no'; } finally { removeEventListener('pointerdown', on, true); }
}
// The file took longer than a tap counts: a button for it. It stays until the file is saved or somebody closes it
const second = files => new Promise(y => {
  const el = (t, c, w) => Object.assign(document.createElement(t), { className: c, textContent: w }), d = el('dialog', '', ''), head = el('div', 'dhead', ''), body = el('div', 'dbody', ''), h = el('h2', '', files.length > 1 ? `Your ${files.length} files are ready` : 'Your file is ready'), no = el('button', '', 'Not now'), go = el('button', 'primary wide', files.length > 1 ? `Save the ${files.length} files` : 'Save the file');
  let r = ''; d.id = 'savebox'; h.id = 'sv-title'; d.setAttribute('aria-labelledby', h.id); no.type = go.type = 'button'; head.append(h, no); body.append(...files.map(f => el('p', '', f.name)), go, el('p', 'note', 'Then choose “Save to Files”.')); d.append(head, body);
  no.onclick = () => d.close(); go.onclick = async () => { go.disabled = true; const a = await sheet(files); go.disabled = false; if (!a || !d.open) return; r = a === 'shared' ? a : 'no'; d.close(); }; d.onclose = () => { d.remove(); y(r); }; document.body.append(d); d.showModal(); go.focus({ preventScroll: true });
});
const hand = async files => { const now = !navigator.userActivation || navigator.userActivation.isActive ? await sheet(files) : 'tap'; return now === 'tap' ? second(files) : now; };
const download = plain.save; plain.save = async f => { const l = taken([f]), r = l ? await hand(l) : 'no'; if (r !== 'no') return r; await download(f); return 'saved'; };
const Host = {
  // files.save({filename, data}), see said; null: this person may not save files here; undefined: not known yet (it can take a minute)
  files: claude ? undefined : plain,
  filesKnown: null,
  // save() answers 'saved', 'shared' (an iPhone's share sheet: saved or sent, it does not say which) or '' (the person closed it again). said(answer, 'Saved ...') is what may be said then
  said: (r, text) => r === '' ? '' : r === 'shared' ? text.replace(/(^|\bis )([Ss]aved)\b/, '$1$2 or sent') : text,
  // several files: at once where the phone takes them together, else one after the other. The answers, in the same order; after one that was closed again the others are not asked
  async saveAll(list) {
    const l = Host.files === plain && list.length > 1 ? taken(list) : null, r = l ? await hand(l) : 'no'; if (r !== 'no') return list.map(() => r);
    const out = []; for (const [i, f] of list.entries()) { if (i && !taken([f])) await new Promise(r => setTimeout(r, 700)); out.push(out.includes('') ? '' : await Host.files.save(f)); } return out;
  },
  // the address that opens this page, without a # part
  get address() { return ADDRESS || location.href.split('#')[0]; },
  // the address for paper: this page's own if it is on the web, else the public page's
  get open() { return claude || location.protocol !== 'https:' || /^(localhost|127\.|\[)|\.(local|localhost|test)$/.test(location.hostname) ? PUBLIC : Host.address; },
  // the browser's own share sheet, where there is one; null elsewhere. {title, text, url}: with an address of its own the message shows the link as a card
  send: !claude && navigator.share && matchMedia('(pointer: coarse)').matches ? what => navigator.share(what) : null,
  // true: the page stands in a frame that may not open other pages, so a link out may do nothing
  holdsLinks: !!claude,
  async copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch (_) { return false; } },
  // This person's own list, the same on all their devices: {set(id, doc), remove(id), listen(got(docs, sure), failed())}; null: there is none.
  // sure: false while the answer comes from a cache and may be old or empty.
  async account() {
    if (!claude) return null;
    const [db, user] = await Promise.all([use('db'), use('user')]);
    const id = db && user && await user.id();
    if (!id) return null;
    const path = `data/users/${id}/lists/designs`;
    return {
      set: (k, doc) => db.doc(`${path}/${k}`).set(doc),
      remove: k => db.doc(`${path}/${k}`).delete(),
      listen: (got, failed) => db.collection(path).onSnapshot(s => got(s.docs.map(d => d.data()), !(s.metadata && s.metadata.fromCache)), failed),
    };
  },
};
Host.filesKnown = claude ? use('downloads').then(d => { Host.files = d; }) : Promise.resolve();
root.Host = Host;
})(window);
