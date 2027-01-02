// The instructions have no words: a step shows the names of parts, counts, numbers and measures, and nothing else. For the tests that have steps at hand: send IN_PAGE to the page, then ask there
//   noWords.step(step, d)     what a step would write on paper and on the screen, large and small, that is not allowed: a list, empty when all is well. d: the design (its list of parts), or null for cabinets that are put together
//   noWords.signs()           signs that write something
//   noWords.hear(f)           everything that is written into any canvas while f runs (also later, until it has come back)
'use strict';
const IN_PAGE = `window.noWords = (${() => {
  const DR = InstructionsDraw, I = Instructions, TOGETHER = ['JOINING KEY', 'TALL JOINING KEY', 'JOINING PLUG', 'FLOOR BASE', 'FLOOR BASE FOOT', 'LEVELING SHIM'];
  // the names come from the list of parts, not from the steps: a sentence given as a name is found too
  const names = d => new Set(d ? d.plan.flatMap(e => [I.plain(e.name), (/\(([^()]*)\)$/.exec(e.name.replace(/ \+ .*$/, '')) || [])[1]]).concat('LABEL', 'LABELS').filter(Boolean) : [...TOGETHER, ...Project.now.cols.flat().map(id => Project.call(id))]);
  const number = t => /^\d+×?$/.test(t) || /^\d+(\.\d+)? (mm|cm)$/.test(t) || /^\d+x\d+(, \d+x\d+)*$/.test(t) || /^M\d(\.\d)?( × [\d.]+)? SCREW$/.test(t) || /^[A-Z\d. ]+, [\d.]+ MM LONG$/.test(t);
  const flat = document.createElement('canvas').getContext('2d'), pen = DR.canvasPainter(flat);
  const ear = to => ({ rect() {}, line() {}, poly() {}, circle() {}, image() {}, measure: pen.measure, text: t => to.push(String(t)) });
  // pictures without a picture
  const blind = kit => ({ kit: kit || { mesh: { get: () => ({ box: [[0, 0, 0], [1, 1, 1]] }) } }, movers: [], step: null, load(s) { this.step = s; }, set() {}, look: (at, span, cam, w, h) => ({ w, h, px: 1, az: 0, el: 0, at }), fit: (p, az, el, w, h) => ({ w, h, px: 1, az, el, at: [0, 0, 0] }), corners: () => [[0, 0, 0]], spot: () => [40, 40], still: () => { const c = document.createElement('canvas'); c.width = c.height = 2; return c; } });
  function step(s, d, kit) {
    const said = [], ok = names(d), bad = [], p = ear(said); for (const [w, h, text] of [[523, 377, 7.6], [390, 640, 11], [1000, 640, 11], [844, 260, 11]]) DR.card(p, blind(kit), s, 0, 0, w, h, { text, zoom: true, dpr: 1, line: 1, stamps: () => document.createElement('canvas') });
    const half = t => [...ok].some(n => ` ${n} `.includes(` ${t} `));      // (a long name can stand in two or three lines)
    for (const t of new Set(said)) if (!ok.has(t) && !number(t) && !half(t)) bad.push(t); for (const q of s.until || []) { const k = [].concat(q)[0]; if (typeof k !== 'number' && !DR.SIGN[k]) bad.push(`no sign ${k}`); } for (const k of s.marks) if (!DR.SIGN[k]) bad.push(`no sign ${k}`); if (s.note) bad.push(s.note); return bad;
  }
  const signs = () => Object.keys(DR.SIGN).filter(k => { const said = []; DR.SIGN[k](ear(said), 0, 0, 100); return said.length; });
  async function hear(f) { const C = CanvasRenderingContext2D.prototype, real = [C.fillText, C.strokeText], said = new Set(); C.fillText = function (t, ...a) { said.add(String(t)); return real[0].call(this, t, ...a); }; C.strokeText = function (t, ...a) { said.add(String(t)); return real[1].call(this, t, ...a); }; try { await f(); } finally { [C.fillText, C.strokeText] = real; } return [...said]; }
  return { step, signs, hear, names, number };
}})(); 1`;
module.exports = { IN_PAGE };
