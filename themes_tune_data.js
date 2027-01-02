// How each knob of a theme is tuned (themes_tune.js): which kind of control, what it is called, what stands at its ends, what comes first. It is worked out from the theme's own list of knobs, so a new theme has a good
// panel without a line here. Where that is not enough, BY says it for one theme; the same words may stand in the theme itself (tune: { ... } in Themes.list), which goes before BY.
//   TuneData.of(theme, { drawers, cabinets }) -> { crop, pad: { x, y } | null, list: [control] }
//     control: { id, name, of, kind: 'film' | 'pics' | 'letter', vals: [[value, word], ...] or from, to, step, def, ends: [word, word], more: true (behind "More"), good: [values], crop }
//     pad axis: { id, vals: [...] } or { id, from, to, step }, ends
//   palette(ref), roles(ref): the filaments of a theme that keeps its colors in its own way, and what each of them is for (left out: as in the library)
//   crop: what the small pictures show: 'cell' a piece of the pattern beside the handle, 'front' the whole front
// BY: { crop, pad: [x, y] | null, first: [ids], more: [ids], add: [knobs that the theme's list does not name], palette, roles, k: { id: { name, kind, words, show: [values], ends, crop } } }. An axis is an id, or [id, [values]]
(function (root) {
'use strict';
// one word for the same idea in every theme; what it is the size of stands beside it, small
const SAME = [
  [/^(size|largest cell)\b/i, 'Size', ['small', 'large']], [/^(width|thickness)\b/i, 'Width', ['thin', 'wide']], [/^(distance|from wave to wave)\b/i, 'Distance', ['close', 'apart']], [/^length\b/i, 'Length', ['short', 'long']], [/^height\b/i, 'Height', ['low', 'high']],
  [/^how (many|much|full|crowded|dense)|^(many|amount)\b/i, 'How much', ['few', 'many']], [/^(how wild|rough|wind|how folded|how hot|waves in them)/i, '', ['calm', 'wild']], [/^steep/i, 'Steepness', ['gentle', 'steep']], [/^gap|^joints?\b/i, 'Gap', ['narrow', 'wide']]];
const sizes = /^(size|px|coarse|wide|cell|big)$/;
// real places: every finished look has knobs of its own (looks.js); the older styles have theirs
const looks = (...l) => ({ look: l }), L1 = typeof self !== 'undefined' ? self : globalThis, lookOf = r => L1.MapLooks ? L1.MapLooks.lookOf(r) : '';
const BY = {
  grown: { crop: 'cell', pad: [['turn', [4, 3, 5], ['spots', 'net']], ['wide', null, ['fine', 'bold']]], first: ['turn', 'flow', 'core'], k: { turn: { name: 'It changes', show: [3, 0, 1, 2], words: { 3: 'Nowhere', 0: 'Downward', 1: 'Sideways', 2: 'Outward' }, crop: 'front' }, flow: { name: 'At the handles', words: { 0: 'Around them', 1: 'Behind them' }, crop: 'handle' }, core: { name: 'Line in the lines', words: { 0: 'Plain', 1: 'With a core' } } } },
  monster: { crop: 'front', pad: null, first: ['eyes', 'mood', 'teeth', 'skin'], k: { eyes: { kind: 'pics' } } },
  gears: { crop: 'front', pad: [['big', [1, 0, 2], ['small ones', 'big ones']], ['teeth', null, ['fine', 'coarse']]], first: ['much'], k: { big: { skip: true } } },
  kilim: { crop: 'front', pad: [['kind', [1, 4, 2, 3], ['diamonds', 'arrows']], ['size', null, ['fine', 'coarse']]], first: ['kind', 'step'], k: { kind: { name: 'Figures' } } },
  crystals: { crop: 'cell', pad: [['flat', null, ['gentle', 'steep']], ['size', null, ['small', 'large']]], first: ['long'], k: { long: { name: 'Form' } } },
  topo: { crop: 'front', pad: null, first: ['steps', 'dense', 'thick', 'ridges', 'big', 'tall', 'legend', 'title', 'plastic', 'style', 'water'], more: ['strong', 'fine', 'colors', 'text'], palette: r => lookOf(r) ? L1.MapLooks.palOf(r) : null, roles: r => lookOf(r) ? L1.MapLooks.LOOKS[lookOf(r)].c : null,
    add: [{ id: 'steps', name: 'How many steps', from: 3, to: 6, step: 1, def: 5, when: looks('wood', 'bold') }, { id: 'dense', name: 'How many lines', from: 0.6, to: 1.6, step: 0.1, def: 1, when: looks('night', 'atlas', 'detail') }, { id: 'thick', name: 'Width of the heavy lines', from: 1.5, to: 2.4, step: 0.1, def: 1.9, when: looks('night') }, { id: 'ridges', name: 'Ridges', from: 0.5, to: 1.6, step: 0.1, def: 1, when: looks('plaster') }, { id: 'big', name: 'The large form', from: 0.3, to: 0.9, step: 0.1, def: 0.6, when: looks('plaster') }, { id: 'legend', name: 'Scale', choices: [['yes', 'Yes'], ['no', 'No']], def: 'yes', when: looks('atlas') }, { id: 'title', name: 'Name of the place', choices: [['yes', 'Yes'], ['no', 'No']], def: 'yes', when: looks('wood', 'night', 'plaster', 'atlas', 'bold', 'detail') }, { id: 'plastic', name: 'Plastic', choices: [['matte', 'Matte'], ['basic', 'Basic']], def: 'matte', when: looks('wood', 'night', 'plaster', 'atlas', 'bold', 'detail') }],
    k: { look: { skip: true }, where: { skip: true }, style: { name: 'Look', when: looks(undefined, '') }, water: { when: looks(undefined, '') }, strong: { when: looks(undefined, '') }, fine: { when: looks(undefined, '') }, colors: { when: looks(undefined, '') }, text: { when: looks(undefined, '') }, tall: { name: 'Height', kind: 'pics', words: { 1: '4 mm', 2: '7 mm', 3: '10 mm' }, when: looks(undefined, '', 'plaster', 'earth') } } },
  numbers: { crop: 'front' }, sashiko: { crop: 'cell' }, echo: { crop: 'front' }
};
const named = s => { for (const [re, name, ends] of SAME) if (re.test(s)) { const m = / (?:of|between|from) (.*)$/.exec(s), own = !name || s.length < 9 && !m; return { name: own ? s : name, of: m && name ? m[0].trim() : name && !own && s.toLowerCase() !== name.toLowerCase() ? s : '', ends }; } return { name: s, of: '', ends: ['less', 'more'] }; };
function of(a, { drawers = 9, cabinets = 1 } = {}) {
  const by = { ...(BY[a.id] || {}), ...(a.tune || {}) }, K = by.k || {}, list = [], knobs = [...(by.add || []), ...(a.knobs || [])].filter(k => !(k.drawers > drawers) && !(k.cabinets > cabinets));
  for (const k of knobs) {
    const o = K[k.id] || {}; if (o.skip) continue; const n = named(k.name), c = { id: k.id, name: o.name || n.name, of: o.name ? '' : n.of, full: k.name, when: o.when || k.when, def: k.def, crop: o.crop, more: false };
    if (k.choices) {
      const all = k.choices.map((w, i) => Array.isArray(w) ? w : [i, String(w)]), show = o.show || all.map(v => v[0]); c.vals = show.map(v => all.find(w => w[0] === v)).filter(Boolean).map(([v, w]) => [v, (o.words || {})[v] || w]); c.kind = c.vals.length > 14 ? 'letter' : 'pics'; c.yes = k.choices.length === 2 && /^(no|yes)$/i.test(all[0][1]); }
    else if (o.kind === 'pics') { c.kind = 'pics'; c.vals = Array.from({ length: Math.round((k.to - k.from) / k.step) + 1 }, (_, i) => Math.round((k.from + i * k.step) * 1000) / 1000).map(v => [v, (o.words || {})[v] || String(v)]); } else Object.assign(c, { kind: 'film', from: k.from, to: k.to, step: k.step || (k.to - k.from) / 20, good: k.good, ends: o.ends || n.ends });
    list.push(c);
  }
  // the field: the two that belong together. Out of the list: the size and the next slider, or a choice of a few
  const axis = ([id, vals, ends]) => { const k = knobs.find(q => q.id === id); return !k ? null : vals || k.choices ? { id, vals: vals || k.choices.map((w, i) => Array.isArray(w) ? w[0] : i), ends: ends || null } : { id, from: k.from, to: k.to, step: k.step || (k.to - k.from) / 20, ends: ends || named(k.name).ends }; };
  let pad = null; if (by.pad !== undefined) { if (by.pad) { const q = by.pad.map(p => axis(Array.isArray(p) ? p : [p])); if (q.every(Boolean)) pad = { x: q[0], y: q[1] }; } }
  else { const f = list.filter(c => c.kind === 'film' && !c.good && !c.when && (c.to - c.from) / c.step >= 3), s = f.find(c => sizes.test(c.id)) || f[0], o = f.find(c => c !== s); if (s && o) pad = { x: axis([o.id]), y: axis([s.id]) }; }
  const inPad = id => pad && (pad.x.id === id || pad.y.id === id), rank = c => by.first && by.first.includes(c.id) ? by.first.indexOf(c.id) : inPad(c.id) ? 50 : by.more && by.more.includes(c.id) ? 60 : c.kind === 'pics' ? 10 : 20;
  for (const c of list) c.more = inPad(c.id) && !(by.first || []).includes(c.id) || (by.more || []).includes(c.id); list.sort((p, q) => rank(p) - rank(q));
  if (!by.first) { let n = 0; for (const c of list) if (!c.more && ++n > 4) c.more = true; }
  return { palette: by.palette, roles: by.roles, crop: by.crop || (a.moves ? 'cell' : 'front'), pad, list };
}
const api = { of, named }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TuneData = api;
})(typeof self !== 'undefined' ? self : this);
