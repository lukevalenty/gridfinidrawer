// "Take a picture. Get it organized.": the way to an assistant and back. A link carries a message into the assistant's app, never a picture: that one the person adds there, or sends along with
// the phone's own share sheet. The message names one page to read, organize.txt, which is made for a chat without any programs (agents.mjs). The assistant answers with a link in plain words, and
// designs.js opens it as "Here is your plan". Nothing leaves this page by itself: no upload, no key, no account.
//   Photo.show()     brings the message up to date with the printer and the design
'use strict';
{
const $ = id => document.getElementById(id), G = window.gfd, page = Host.open.replace(/[?#].*$/, ''), touch = matchMedia('(pointer: coarse)').matches;
const RAW = 'https://raw.githubusercontent.com/lukevalenty/gridfinidrawer/main/', READ = RAW + 'configurator/organize.txt';
// ---------------------------------------------------------------- the message
// what is chosen here already: the printer, and one's own design in the words an assistant can read and write
function known() {
  const s = G.state, p = s.chosen && Fit.BEDS[s.bed] ? `My printer: ${Fit.BEDS[s.bed].name}.` : '', many = window.Project && Project.many, own = many || !G.plainOne && !G.example(); let d = '';
  // (all cabinets of the project, or the one on the screen if that is too long. Without the names of who made them)
  if (own) for (const h of [many && Project.link().replace(/^[^#]*/, ''), '#d-' + ShareCode.encode(G.design.forLink({ ...s, name: s.name }, ''))]) if (h && !d) try { const r = Plain.open(h); for (const c of r.cabs) c.who = ''; d = Plain.text(Plain.write(r)); if (d.length >= 1500) d = ''; } catch (_) { d = ''; }
  return [p, d ? `What I have on that page so far: ${d}` : ''].filter(Boolean).join('\n');
}
const ASK = 'Please help me get a messy place in order. My picture comes with this message or right after it.', join = (...l) => l.filter(Boolean).join('\n');
const message = () => join(ASK, `First read this page and do what it says: ${READ}`, `(The same text: ${page}organize.txt)`, known(), 'If you cannot open it, say so, and I will paste it here.');
const code = () => join(ASK, `First read ${RAW}skills/organize-from-photos/SKILL.md and do what it says.`, known());
const link = (base, text) => base + encodeURIComponent(text);
let long = '';                                     // organize.txt itself, for assistants that cannot open pages
function show() {
  const t = message(); $('ph-text').value = t; $('ph-claude').href = link('https://claude.ai/new?q=', t); $('ph-chatgpt').href = link('https://chatgpt.com/?q=', t);
  $('ph-code').href = link('https://claude.ai/code/new?repo=lukevalenty%2Fgridfinidrawer&q=', code());
  if (!long) fetch('organize.txt').then(r => r.ok ? r.text() : '').then(x => { long = x; }).catch(() => {});
  if (!touch && !$('ph-qr').firstChild) $('ph-qr').innerHTML = picture(page + '#photo');
}
// ---------------------------------------------------------------- copying. At once, before the other app takes over: a promise would come too late
function copy(text) {
  const a = document.createElement('textarea'), f = document.activeElement; a.value = text; a.readOnly = true; a.setAttribute('aria-hidden', 'true'); a.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px'; document.body.append(a);
  a.focus({ preventScroll: true }); a.setSelectionRange(0, text.length); let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} a.remove(); if (f && f.focus) f.focus({ preventScroll: true });
  return ok ? Promise.resolve(true) : Host.copy(text);
}
const say = (id, t) => { $(id).textContent = t; };
for (const [id, name, text] of [['ph-claude', 'Claude', message], ['ph-chatgpt', 'ChatGPT', message], ['ph-code', 'Claude Code', code]]) $(id).addEventListener('click', () => {
  const ok = copy(text()); ok.then(yes => say(id === 'ph-code' ? 'ph-copied' : 'ph-said', yes ? `Now add your picture in ${name}. Is the chat empty? Paste: the message is copied.` : `Now add your picture in ${name}. Is the chat empty? Copy the message under Other ways.`));
});
$('ph-copy').addEventListener('click', async () => say('ph-copied', await copy(message()) ? 'Copied. Paste it into your assistant.' : 'Copy the text below.'));
$('ph-long').addEventListener('click', async () => say('ph-copied', long && await copy(join(ASK, known(), 'Do what this text says:', '', long)) ? 'Copied. Paste it into your assistant. It is long, and that is fine.' : 'That did not work. Copy the text below.'));
$('ph-text').addEventListener('focus', () => $('ph-text').select());
// ---------------------------------------------------------------- the picture first: it stays in this page until the person sends it with the share sheet
const shares = o => { try { return !!(navigator.canShare && navigator.canShare(o)); } catch (_) { return false; } };
if (touch && !Host.holdsLinks && shares({ files: [new File(['x'], 'picture.jpg', { type: 'image/jpeg' })] })) $('ph-share').hidden = false;
let file = null, shown = '';
// a smaller copy: quicker to send, and without the place and the time that phones write into pictures
async function smaller(f) {
  const u = URL.createObjectURL(f), i = new Image(); try { i.src = u; await i.decode(); const k = Math.min(1, 2400 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.86)); c.width = c.height = 0; return new File([b], 'picture.jpg', { type: 'image/jpeg' }); } finally { URL.revokeObjectURL(u); }
}
$('ph-take').addEventListener('click', () => $('ph-file').click());
$('ph-file').addEventListener('change', async () => {
  const f = $('ph-file').files[0]; $('ph-file').value = ''; if (!f) return; try { file = await smaller(f); } catch (_) { say('ph-note', 'This file cannot be opened as a picture. Try another one.'); return; }
  if (shown) URL.revokeObjectURL(shown); shown = URL.createObjectURL(file); $('ph-pic').src = shown; try { await $('ph-pic').decode(); } catch (_) {} $('ph-pic').hidden = $('ph-go').hidden = false; $('ph-take').textContent = 'Another picture'; say('ph-note', 'Pick your assistant in the list that opens. If only your picture gets there, paste: our message is copied too.'); $('ph-go').focus({ preventScroll: true }); $('ph-share').scrollIntoView({ block: 'end' });
});
$('ph-go').addEventListener('click', async () => {
  const text = message(), all = { files: [file], text }; copy(text); try { await navigator.share(shares(all) ? all : { files: [file] }); say('ph-note', 'Is only the picture there? Paste: the message is copied. Then send both.'); } catch (e) { if (e.name !== 'AbortError') say('ph-note', 'That did not work here. Open your assistant above, and add the picture there.'); }
});
// ---------------------------------------------------------------- on another device
function picture(u) { const M = QR.make(u), n = M.length; return `<svg viewBox="-3 -3 ${n + 6} ${n + 6}" shape-rendering="crispEdges" role="img" aria-label="QR code that opens this page on a phone"><rect x="-3" y="-3" width="${n + 6}" height="${n + 6}" fill="#fff"/><path d="${M.map((l, y) => l.map((d, x) => d ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`; }
$('ph-phone').hidden = touch; $('ph-other').hidden = !touch;
for (const b of document.querySelectorAll('.ph-send')) { if (!Host.send) b.textContent = 'Copy the link'; b.addEventListener('click', async () => {
  const url = page + '#photo'; if (Host.send) { try { await Host.send({ title: 'Take a picture. Get it organized.', url }); } catch (_) { /* changed their mind */ } return; }
  const was = b.textContent; b.textContent = await copy(url) ? 'Copied' : url; setTimeout(() => { b.textContent = was; }, 4000); }); }
window.Photo = { show, message };
}
