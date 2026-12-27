// From one device of a person to another: the link behind "At the printer" (atprinter.js). It is the project's own link and, behind "&stand=", the print plan as it is now: the printers with their names, which plate
// is number 4 and what is on it, and what is printed. An ordinary link never has that (project.js); this one is for the person's own phone, and the page says so. The part behind # is not sent to any server.
//   Handover.pack(o) -> promise of text   .unpack(text) -> promise of o or null    o: plain lists and numbers
//   Handover.got    { link: '#s-...', data } that this page was opened with, or null. Taken out of the address at once, so a reload does not do it again and nothing else trips over it
//   Handover.on     called when such a link is opened in a page that is there already
(function (root) {
'use strict';
const KEY = '&stand=', through = async (S, b) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
const pack = async o => btoa(String.fromCharCode(...await through(CompressionStream, new TextEncoder().encode(JSON.stringify(o))))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = async t => { try { const o = JSON.parse(new TextDecoder().decode(await through(DecompressionStream, Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))); return o && o.v === 1 ? o : null; } catch (_) { return null; } };
const H = { KEY, pack, unpack, got: null, on: null };
if (typeof module !== 'undefined' && module.exports) { module.exports = H; return; }
function look() {
  const h = root.location.hash, i = h.indexOf(KEY); if (i < 0) return false; H.got = { link: h.slice(0, i), data: h.slice(i + KEY.length) };
  root.history.replaceState(root.history.state, '', root.location.pathname + root.location.search); try { localStorage.setItem('gfd-intro-seen', '1'); } catch (_) { /* nothing is kept here */ } return true;
}
look(); root.addEventListener('hashchange', e => { if (look()) { e.stopImmediatePropagation(); if (H.on) H.on(); } });
root.Handover = H;
})(typeof self !== 'undefined' ? self : this);
