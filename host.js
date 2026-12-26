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
const Host = {
  // files.save({filename, data}); null: this person may not save files here; undefined: not known yet (it can take a minute)
  files: claude ? undefined : plain,
  filesKnown: null,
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
