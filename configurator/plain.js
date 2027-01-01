// Settings in plain words, for AI assistants and everybody else who writes a link by hand:  #printer=P1S&width=4&depth=4&drawers=6:Screws,4:Bits,thin:Pencils
// The same settings also come as JSON. read() makes a design or an arrangement out of them, brings it within what works, and says in sentences what it could not use or had to
// change: nothing is ever left out without a word. check() says what comes out: sizes, drawers, what fits. write() and text() turn a design back into plain settings.
// The guide for assistants (llms.txt, llms-full.txt: agents.mjs) is made from the tables here and in labels.js, fit.js, drawers.js ... Nothing here touches the page, except the
// last lines. Runs in node too (tools/cabinet.js).
//   Plain({ design: () => the design rules (design.js), defs: () => the model's settings (customizer.js), looks: () => looks.js, address: () => the page's address })
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, from = (f, n) => node ? require(f) : root[n];
const Fit = from('./fit.js', 'Fit'), Drawers = from('./drawers.js', 'Drawers'), Bottoms = from('./bottoms.js', 'Bottoms'), Labels = from('./labels.js', 'Labels'), Paint = from('./paint.js', 'Paint'), Printers = from('./printers.js', 'Printers'), Filaments = from('./filaments.js', 'Filaments');
const ShareCode = from('./sharecode.js', 'ShareCode'), Design = from('./design.js', 'Design'), Experimental = from('./experimental.js', 'Experimental'), Rules = from('./rules.js', 'Rules'), Sets = from('./sets.js', 'Sets'), Things = from('./things.js', 'Things'), BinWords = from('./binwords.js', 'BinWords');
const LONGEST = 30000, MANY = 400;            // characters in a link; settings in it
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), obj = v => v && typeof v === 'object' && !Array.isArray(v);
const canon = t => String(t).toLowerCase().replace(/colour/g, 'color').replace(/grey/g, 'gray').replace(/[^\p{L}\p{N}]/gu, ''), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, ranges = l => { const out = []; for (let i = 0, j; i < l.length; i = j + 1) { j = i; while (l[j + 1] === l[j] + 1) j++; if (j > i + 1) out.push(`${l[i]} to ${l[j]}`); else { j = i; out.push(String(l[i])); } } return out; }, list = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`;
const short = v => { const t = Design.plainText(flat(v)); return t.length > 40 ? t.slice(0, 39) + '…' : t; }, q = v => `“${short(v)}”`;
const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;

// ---------------------------------------------------------------- the words
// The settings under the names that people use. p: the model's setting; also: more ways to write it. Every other setting goes by its name on the page (labels.js) or in the model.
const KEYS = {
  name: { also: ['title'], t: 'The name of the cabinet, or of the whole arrangement if it stands before the first `cabinet=`.' },
  by: { also: ['who', 'maker', 'author', 'madeby'], t: 'Who made it. Leave it out unless your user wants a name in the link.' },
  printer: { also: ['bed', '3dprinter', 'machine', 'printbed'], t: 'The printer it has to fit.' },
  use: { also: [], t: '`workshop` (stands on a desk or bench) or `carry` (carry case: handle, lock, covered drawers).' },
  weight: { also: ['load', 'weightperdrawer', 'drawerweight', 'maxweight'], t: 'How heavy the fullest drawer gets.' },
  width: { p: 'grid_width', also: ['wide', 'w', 'columns', 'cols', 'gridwidth', 'unitswide', 'gridx'], t: 'In Gridfinity squares of 42 mm. Or an outside size, `400mm` or `16in`: then as many squares as fit into it.' },
  depth: { p: 'grid_depth', also: ['deep', 'd', 'rows', 'griddepth', 'unitsdeep', 'gridy', 'length'], t: 'The same, front to back.' },
  like: { also: ['sameas', 'basedon', 'copyof', 'copy', 'from', 'inherit', 'inherits', 'extends', 'base'], t: 'For several cabinets: the name of another one that this one is like. It gets all its settings; write only what differs.' },
  size: { also: ['gridsize', 'grid'], hide: true },
  drawers: { p: 'num_drawers', also: ['drawer', 'numberofdrawers', 'drawercount', 'numdrawers', 'drawerbinunits', 'drawerheights', 'heights'], t: 'A number, or every drawer from the bottom up.' },
  height: { p: 'bin_units', also: ['drawerheight', 'binunits', 'binheight', 'units'], t: 'The height of drawers that do not say their own, in steps of 7 mm.' },
  labels: { p: 'label_texts', also: ['label', 'labeltexts', 'labelwords', 'drawerlabels', 'drawernames'], t: 'The words on the drawers from the bottom up, if they are not in `drawers`. `no`: no label holders.' },
  bottom: { p: 'drawer_bottom', also: ['bottoms', 'drawerbottom', 'floor', 'dividers', 'compartments', 'lanes'], t: 'The bottom of all drawers that do not say their own.' },
  sliders: { p: 'drawer_slides', also: ['slides', 'slider', 'drawerslides', 'rails'], t: '`yes` or `no`, for all drawers.' },
  handle: { p: 'handle_style', also: ['handles', 'drawerhandle', 'drawerhandles', 'handlestyle', 'pull', 'pulls'], t: 'Drawer handles: `fold-out` (lies flat), `standard` (stands out) or `none`.' },
  colors: { also: ['color', 'filament', 'filaments', 'paint'], t: 'Filaments by part.' },
  lock: { p: 'drawer_lock', also: ['drawerlock', 'locked'], t: 'A bar at the top front: slide it, and all drawers stay shut. It has no key. Needs a width of 3 or more.' },
  carry_handle: { p: 'carry_handle', also: [], t: 'A handle on top that folds down.' },
  covered: { p: 'covered_drawers', also: ['cover', 'covers', 'lids'], t: 'Every drawer closes the one below. Only washers and other very thin things can change places if it tips over. Prints with a few small supports.' },
  rounded: { p: 'safe_edges', also: ['roundededges', 'round', 'roundedges', 'childsafe'], t: 'Rounded edges.' },
  feet: { p: 'feet', also: ['foot', 'feetstyle'], t: '`yes`, `no`, `rubber` or `solid`. They also hold a cabinet in place on the one below.' },
  stands: { p: 'floor_base', also: ['standson', 'floorbase', 'kickboard', 'toekick', 'plinth', 'onfloor'], t: '`table` (or a shelf), `floor` or `floor high`. On the floor it gets a base of 40 or 60 mm with room for the toes. Then your user must open one drawer at a time and tie a stack to the wall.' },
  own_drawer: { also: ['mydrawer', 'existingdrawer', 'yourdrawer', 'insideofmydrawer', 'drawerinside'], t: 'No cabinet, only bins for a drawer you have already: its inside, width x depth, in squares (`8x10`) or in mm (`340x430mm`, with its free height: `340x430x80mm`). Then the page shows it at its true size. Ask for the sizes, never guess them.' },
  own_drawer_space: { also: ['owndrawerspare', 'owndrawerspace', 'drawerspace', 'sparespace'], t: 'Where the space beside the bins of that drawer is, if it is 20 mm or more: `right front`, `left front`, `right back` or `left back`.' },
  bins: { also: ['contents', 'inside', 'things', 'whatsinside', 'bin'], t: 'The bins in that drawer: `cutlery,12 AA batteries,bin 2x3=Keys,fill`. (For a cabinet, write them with each drawer.)' },
  joining_keys: { also: ['join', 'joinkeys', 'joinedkeys', 'keys'], t: 'Adds the keys that join two cabinets to the print file of this one. An arrangement does that by itself.' },
};
const WHOLE = {                  // for everything together
  cabinet: { also: ['cab', 'cabinetname'], t: 'Starts a cabinet and names it. The settings after it are for this one only.' },
  cabinets: { also: ['cabs'], hide: true },
  stacks: { also: ['stack', 'arrangement', 'layout', 'columns of cabinets'], t: 'Where they stand: `,` goes up (bottom first), `;` starts the next stack to the right.' },
  space: { also: ['room', 'fitsin', 'maxsize', 'shelf', 'available'], t: 'The room there is, outside, as width x depth x height: `850x400x600mm`. It is checked, nothing is changed for it.' },
  match: { also: ['matching', 'samelook', 'match looks'], t: '`yes`: makes the cabinets look like one piece (level tops, the same colors, handles and edges) where that is possible.' },
};
const SETWIDE = ['stacks', 'space', 'match', 'cabinets'];
const DRAWER = { height: ['units', 'h', 'binunits', 'unit', 'type', 'kind', 'size'], label: ['name', 'text', 'title', 'labeltext'], bottom: ['floor', 'compartments', 'dividers', 'lanes', 'layout', 'compartment'], sliders: ['slides', 'slider', 'rails'], handle: ['pull', 'handlestyle'], bins: ['contents', 'inside', 'things', 'holds'], color: ['frontcolor', 'filament', 'colors'], text_color: ['textcolor', 'labelcolor'], handle_color: ['handlecolor', 'pullcolor', 'colorofhandle', 'colorofthehandle'], count: ['times', 'number', 'qty', 'quantity', 'repeat'] };
const YES = ['yes', 'true', 'on', '1', 'y', 'with'], NO = ['no', 'false', 'off', '0', 'n', 'none', 'without'];
const HEIGHTS = { thin: Drawers.ONE, onelayer: Drawers.ONE, thindrawer: Drawers.ONE, singlelayer: Drawers.ONE, pencildrawer: Drawers.ONE, slim: Drawers.SLIM, slimdrawer: Drawers.SLIM, low2: Drawers.LOW[0], low3: Drawers.LOW[1], '2low': Drawers.LOW[0], '3low': Drawers.LOW[1] };
const BOTTOMS = { builtin: 'things', builtinbins: 'things', fixedbins: 'things', bins: 'gridfinity', gridfinitybins: 'gridfinity', grid: 'gridfinity', baseplate: 'gridfinity', flatbottom: 'flat', smooth: 'flat', pencil: 'pencils', pen: 'pens', marker: 'markers', thinmarker: 'thin_markers', divider: 'dividers', compartments: 'dividers', compartment: 'dividers' };
for (const k of Bottoms.KINDS) { BOTTOMS[canon(k)] = k; BOTTOMS[canon(Labels.L.drawer_bottom[4].o[k])] = k; }
const HANDLES = { standard: 'original', original: 'original', normal: 'original', handle: 'original', standardhandle: 'original', yes: 'original', true: 'original', dhandle: 'original', foldout: 'flip_pull', foldouthandle: 'flip_pull', fold: 'flip_pull', folding: 'flip_pull', flip: 'flip_pull', flippull: 'flip_pull', hinged: 'flip_pull', none: 'none', no: 'none', false: 'none', nohandle: 'none', withouthandle: 'none' };
const SLIDES = { sliders: 'sliders', slider: 'sliders', withsliders: 'sliders', yes: 'sliders', true: 'sliders', on: 'sliders', simple: 'simple', nosliders: 'simple', noslider: 'simple', withoutsliders: 'simple', simplenosliders: 'simple', no: 'simple', none: 'simple', false: 'simple', off: 'simple' };
const BOTTOM_NAMES = { gridfinity: 'gridfinity', flat: 'flat', pencils: 'pencils', thin_markers: 'thin markers', markers: 'markers', pens: 'pens', things: 'bins built in' }, HANDLE_NAMES = { original: 'standard', flip_pull: 'fold-out', none: 'none' };
const PRINTERS = { x1c: 'x1', x1carbon: 'x1', a1m: 'a1mini', h2dpro: 'h2dp' };
for (const [k, b] of Object.entries(Fit.BEDS)) if (!Printers.get(k)) for (const n of [k, b.name, Rules.nameOf(k)]) PRINTERS[canon(n)] = k;
// other makers': with and without the maker, and by the other names people use. A name that two have belongs to the first in the list
for (const what of [p => [p.k, p.n], p => [...(p.same || []), ...(p.also || [])]]) for (const p of Printers.LIST) for (const n of what(p)) for (const c of [canon(n), canon(p.b + n)]) if (c && !Object.prototype.hasOwnProperty.call(PRINTERS, c)) PRINTERS[c] = p.k;
const printerName = Rules.nameOf;
// the printers whose names are most like what was written
const near = t => { const l = Printers.find(Fit.BEDS, t, 4); return l.length ? `Did you mean ${l.map(p => p.b === 'Bambu Lab' ? p.n : `${p.b} ${p.n}`).join(' or ')}?` : `The page knows ${Object.keys(Fit.BEDS).length} printers, of ${Printers.brands(Fit.BEDS).slice(0, 9).map(b => b.name).join(', ')} and others.`; };
// parts that can have a filament of their own: what is written -> [scope, key] in paint (paint.js)
const done = (why, l) => `So that they ${why}, this was done: ${l.map(t => `“${t.replace(/\.$/, '')}”`).join(', ')}.`;
const SOME = ['Jade White', 'Black', 'Gray', 'Red', 'Orange', 'Yellow', 'Bambu Green', 'Blue', 'Purple', 'Brown'].filter(n => Filaments.colorsOf('GFA00').some(f => f.name === n));
const PLACES = { body: 'cabinet', case: 'cabinet', drawer: 'drawer', slider: 'slider', label: 'label', labels: 'label', handle: 'handles', pull: 'handles', carryhandle: 'carry_handle', pin: 'ch_dowel', pins: 'ch_dowel', lock: 'lock_bar', lockframe: 'lock_portal', foot: 'feet', key: 'joining', keys: 'joining' };
for (const g of Paint.GROUPS) { PLACES[canon(g.k)] = g.k; PLACES[canon(g.name.replace(/ \(.*/, ''))] = g.k; PLACES[canon(g.name.replace(/ \(.*/, '')).replace(/s$/, '')] = PLACES[canon(g.name.replace(/ \(.*/, ''))]; }
PLACES.foldouthandle = PLACES.foldouthandles = 'handles';
const PIECE = { fronts: 'drawer_face', front: 'drawer_face', drawerfronts: 'drawer_face', drawerfront: 'drawer_face', faces: 'drawer_face' };
for (const p of Paint.PIECES) if (!p.own && !own(PLACES, canon(p.name))) PIECE[canon(p.name)] = p.k;
// the lanes that a label asks for by itself ('Pens'), or ''
const laneOf = (text, thin) => { const t = String(text), l = [/pencil/i.test(t) ? 'pencils' : '', /\bpens?\b|ballpoint/i.test(t) ? thin ? 'pens' : 'markers' : '', /marker|sharpie|highlighter/i.test(t) ? 'markers' : ''].filter(Boolean); return l.length === 1 ? l[0] : ''; };
const get0 = (t, k) => own(t, k) ? t[k] : undefined;

// ---------------------------------------------------------------- reading text
// , ; and : between things become control characters; the same signs written as %2C %3B %3A stay part of a word
const SEP = { ',': '\u0001', ';': '\u0002', ':': '\u0003' }, BACK = { '\u0001': ',', '\u0002': ';', '\u0003': ':' };
const marks = t => t.replace(/[,;:]/g, c => SEP[c]), flat = t => (typeof t === 'string' ? t : t === undefined ? '' : typeof t === 'object' ? JSON.stringify(t) : String(t)).replace(/[\u0001-\u0003]/g, c => BACK[c]);
function undo(t) { try { return decodeURIComponent(t); } catch (_) { return t.replace(/(%[0-9a-f]{2})+/gi, x => { try { return decodeURIComponent(x); } catch (_) { return x; } }); } }
const clean = t => t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
function linkValue(t) { if (/^\s*([[{]|%5b|%7b)/i.test(t)) try { return JSON.parse(undo(t.replace(/\+/g, ' '))); } catch (_) { t = t.replace(/^\s*(\[|%5b)|(\]|%5d)\s*$/gi, ''); } const parted = /[,;:]/.test(t), v = clean(undo(t.replace(/\+/g, ' ').replace(/[,;:]/g, c => '%u' + c))).replace(/%u([,;:])/g, (_, c) => SEP[c]); return (parted ? v : marks(v)).trim(); }
const parts = (v, sep) => { v = /[\u0001-\u0003]/.test(v) ? v : marks(v); const s = SEP[sep], c = sep; return (v.includes(s) || sep !== ':' ? v.split(s) : v.split(c)).map(x => x.trim()); };
const no = why => { const e = new Error(why); e.plain = true; return e; };
// what is between two people's words and the settings: the part of a text that holds plain settings, or null. address: it is the part of an address behind the #
function find(t, address) {
  if (typeof t !== 'string') return null; t = t.trim(); if (!t || !/^[{[]/.test(t) && /#[ds]-[0-9A-Za-z]/.test(t) || /^#?([ds]-[^=&]*|intro)$/i.test(t)) return null;       // (an ordinary link)
  if (t.length > LONGEST) { if (address || t[0] === '{') throw no(`This link is too long. Up to ${LONGEST} characters are possible.`); return null; }
  const m = /https?:\/\/[^\s#<>"]*(#|\?)/.exec(t); let b = m ? t.slice(m.index + m[0].length) : t.replace(/^#/, '');
  if (m && !address && !/^\s*(\w+=)?\{/.test(b)) b = b.split(/[\s<>"]/)[0].replace(/(\*\*|[).,\]`])+$/, '');
  if (m && m[1] === '?' && b.includes('#')) { const h = b.slice(b.indexOf('#') + 1); if (h) b = h; }
  b = b.replace(/&amp;/g, '&').replace(/^([?!/&\s]|%20|%0[ad])+/i, ''); if (/%25(20|22|2c|3a|3b|3d|26|7b)/i.test(b) || !b.includes('&') && /%26[\w%-]+%3d/i.test(b)) b = undo(b);
  if (/^(\w{1,12}=)?\s*(\{|%7b|\[|%5b)/i.test(b)) return b;
  if (address && /=/.test(b)) return b;
  return (address || /=/.test(b)) && b.split('&').some(x => { const k = canon(undo(x.split('=')[0])); return !!key(k); }) ? b : null;
}
const NAMES = new Map(); for (const [T, w] of [[KEYS, 0], [WHOLE, 1]]) for (const [k, o] of Object.entries(T)) for (const n of [k, ...o.also]) if (!NAMES.has(canon(n))) NAMES.set(canon(n), { k, whole: !!w });
const key = c => NAMES.get(c);

// text or an object -> { shared: [[key, value]], cabs: [{ ref, list }], ... } with nothing understood yet
function split(input) {
  let o = input;
  if (typeof input === 'string') {
    const b = input.replace(/^\w{1,12}=\s*(?=\{|%7b|\[|%5b)/i, '');
    if (/^\s*(\{|%7b|\[|%5b)/i.test(b)) {
      const tries = [b, undo(b), /%20|\s/.test(b) ? '' : undo(b.replace(/\+/g, ' ')), undo(undo(b))].filter(Boolean); if (/%20|\s/.test(b) === false) tries.splice(1, 0, tries.splice(tries.length > 3 ? 2 : 1, 1)[0]);
      let err; o = undefined; for (const t of tries) { try { o = JSON.parse(t); break; } catch (e) { err = err || e; } }
      if (o === undefined) throw no('These settings are not complete: they start like JSON, but a bracket, a comma or a quotation mark is missing or too many.');
    } else {
      const S = { shared: [], cabs: [], whole: [] }; let now = S.shared; const all = b.replace(/;(?=([\w-]+)=)/g, (_, k) => key(canon(k)) ? '&' : ';').split('&'); if (all.length > MANY) throw no(`There are more than ${MANY} settings in this link.`);
      for (const x of all) {
        const i = x.indexOf('='), k = clean(undo((i < 0 ? x : x.slice(0, i)).replace(/\+/g, ' '))).trim(), v = i < 0 ? true : linkValue(x.slice(i + 1)); if (!k && (v === true || v === '')) continue;
        const w = key(canon(k)); if (w && w.k === 'cabinet') { const c = { ref: v === true || typeof v === 'object' ? '' : flat(v), list: obj(v) ? Object.entries(v) : [] }; S.cabs.push(c); now = c.list; } else if (w && SETWIDE.includes(w.k)) S.whole.push([w.k, v]); else now.push([k, v]);
      }
      return S;
    }
  }
  if (Array.isArray(o)) o = { cabinets: o }; if (!obj(o)) throw no('There are no settings here.');
  const S = { shared: [], cabs: [], whole: [] }; let n = 0; const count = () => { if (++n > MANY) throw no(`There are more than ${MANY} settings here.`); };
  for (const [k, v] of Object.entries(o)) {
    count(); const w = key(canon(k)); if (v === null) continue;
    if (w && (w.k === 'cabinets' || w.k === 'cabinet' && typeof v === 'object')) { const C = Array.isArray(v) ? v.map((c, i) => [obj(c) && typeof c.name === 'string' ? c.name : `Cabinet ${i + 1}`, c]) : obj(v) ? Object.entries(v) : []; for (const [ref, c] of C) { if (!obj(c)) { S.cabs.push({ ref, list: [['drawers', c]] }); continue; } S.cabs.push({ ref, list: Object.entries(c).filter(x => x[1] !== null) }); S.cabs[S.cabs.length - 1].list.forEach(count); } }
    else if (w && w.k === 'cabinet') S.shared.push(['name', v]); else if (w && SETWIDE.includes(w.k)) S.whole.push([w.k, v]); else S.shared.push([k, v]);
  }
  return S;
}

// ---------------------------------------------------------------- single values
const words = v => typeof v === 'boolean' ? String(v) : canon(flat(String(v)));
const yes = v => { const c = words(v); return YES.includes(c) ? true : NO.includes(c) ? false : undefined; };
const UNIT = { mm: ['mm', 1], millimeter: ['mm', 1], millimeters: ['mm', 1], millimetre: ['mm', 1], millimetres: ['mm', 1], cm: ['mm', 10], centimeters: ['mm', 10], m: ['mm', 1000], in: ['mm', 25.4], inch: ['mm', 25.4], inches: ['mm', 25.4], ft: ['mm', 304.8], feet: ['mm', 304.8], kg: ['kg', 1], kilo: ['kg', 1], kilos: ['kg', 1], g: ['kg', 0.001], grams: ['kg', 0.001], lb: ['kg', 0.45359], lbs: ['kg', 0.45359], pound: ['kg', 0.45359], pounds: ['kg', 0.45359], oz: ['kg', 0.02835],
  squares: ['', 1], square: ['', 1], units: ['', 1], unit: ['', 1], u: ['', 1], drawers: ['', 1], drawer: ['', 1] };
// { n, u: 'mm' | 'kg' | '' } or null
function num(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? { n: v, u: '' } : null; if (typeof v !== 'string') return null;
  const m = /^\s*(?:up to|max|at most|<=?)?\s*(-?\d+(?:\.\d+)?|\.\d+)\s*([a-z]+|"|″|'')?\s*$/i.exec(flat(v)); if (!m) return null; const u = m[2] ? get0(UNIT, /["″']/.test(m[2]) ? 'in' : m[2].toLowerCase()) : ['', 1]; return u ? { n: Number(m[1]) * u[1], u: u[0], raw: Number(m[1]) } : null;
}
// several sizes: "850 x 400 x 600 mm", [850, 400, 600], { width, depth, height } -> mm, or null
function sizes(v) {
  let l; if (Array.isArray(v)) l = v; else if (obj(v)) l = ['width', 'depth', 'height'].map(k => { const e = Object.entries(v).find(x => canon(x[0]).startsWith(k[0])); return e ? e[1] : null; }); else l = flat(String(v)).split(/\s*[x×*,;]\s*|\s+by\s+/i);
  const N = l.map(x => x === null || x === '' ? undefined : num(typeof x === 'string' ? x : Number(x))); if (N.some(x => x === null) || N.length < 2 || N.length > 3) return null;
  const last = N.filter(Boolean).pop(), f = last && last.u === 'mm' && last.raw ? last.n / last.raw : 1; return N.map(x => x === undefined ? undefined : x.u ? x.n : x.n * f);
}
// 3x2, 40 90x2 (walls at 40 and 90 mm), 3x2x01 (01: which pieces of wall are out, see bottoms.js), { across, deep } -> a layout, or null
function layout(v) {
  if (Array.isArray(v)) return v.length === 2 && v.every(x => Number.isInteger(x) && x > 0) ? [v[0], v[1], ''] : Bottoms.clean(v, 336, 336); let a, b, out = '';
  if (obj(v)) { const f = c => { const e = Object.entries(v).find(x => c.includes(canon(x[0]))); return e ? e[1] : 1; }; a = f(['across', 'wide', 'width', 'columns', 'cols', 'x']); b = f(['deep', 'depth', 'rows', 'y']); }
  else { const m = /^\s*([\d. ]+?)\s*[x×]\s*([\d. ]+?)\s*(?:[x×]\s*([01]+))?\s*$/i.exec(flat(String(v))); if (!m) return null; [a, b] = [m[1], m[2]]; out = m[3] || ''; }
  const axis = x => { const l = (Array.isArray(x) ? x : String(x).trim().split(/\s+/)).map(Number); if (!l.length || l.some(n => !Number.isFinite(n) || n <= 0)) return null; return l.length === 1 && l[0] < Bottoms.MIN ? Math.round(l[0]) : l.map(Math.round); };
  const X = axis(a), Y = axis(b); return X === null || Y === null ? null : [X, Y, out.replace(/0+$/, '')];
}
const layoutText = L => [L[0], L[1]].map(a => Array.isArray(a) ? a.join(' ') : String(a)).join('x') + (L[2] ? 'x' + L[2] : '');
// the same for other makers: when the text names one, or the printer is one of theirs. null: look among Bambu Lab's
const MAKER_NAMES = [...new Map(Filaments.LINES.filter(t => t.brand).map(t => [t.maker, t.brand])).entries()].map(([id, b]) => [id, id === 'PR' ? /\bprusa(ment)?\b/i : new RegExp(`\\b${b.replace(/\W/g, '.?')}\\b`, 'i')]);
function moreFilaments(t, feet, bed) {
  const said = MAKER_NAMES.filter(([, r]) => r.test(t)).map(x => x[0]), makers = said.length ? said : Filaments.other(bed) && !/\bbambu/i.test(t) ? [...new Set([Filaments.home(bed), 'any'])] : null; if (!makers) return null;
  const L = Filaments.LINES.filter(x => makers.includes(x.maker) && (x.family === 'TPU') === feet).sort((a, b) => makers.indexOf(a.maker) - makers.indexOf(b.maker)), hex = /^#?([0-9a-f]{6})$/i.exec(t);
  if (hex) { const n = Filaments.closest('#' + hex[1].toLowerCase(), L[0].id); return { code: n.code, said: `${q(t)}: the closest filament is ${n.label}.` }; }
  const cut = s => s.toLowerCase().replace(/colour/g, 'color').replace(/grey/g, 'gray').split(/[^a-z0-9+.]+/).filter(x => x && !['color', 'filament'].includes(x)), bare = x => x.replace(/\+$/, ''), Q = cut(t); let best = null;
  const names = new Set(makers.flatMap(m => cut((Filaments.LINES.find(x => x.maker === m) || {}).brand || ''))), W = Q.filter(x => !names.has(x) && !(makers.includes('PR') && x === 'prusa')); if (!W.length) return null;
  L.forEach((T, i) => { for (const f of Filaments.colorsOf(T.id)) { const F = cut(f.label).concat(makers.includes('PR') && /prusa/i.test(f.name) ? ['prusa'] : []); if (!W.every(x => F.includes(x) || F.some(y => bare(y) === x))) continue; const s = [T.family === 'PLA' || feet || W.includes(T.family.toLowerCase()) ? 0 : 1, F.length - Q.length > 2 ? 1 : 0, i, F.length]; if (!best || s.map((x, j) => x - best.s[j]).find(x => x) < 0) best = { s, f }; } });
  return best && !best.s[0] ? { code: best.f.code } : null;
}
// the filament somebody means: { code, said } or null
function filament(v, feet, bed) {
  const t = flat(String(v)).trim(); if (Filaments.known(t)) return (Filaments.get(t).family === 'TPU') === feet ? { code: t } : null;
  const more = moreFilaments(t, feet, bed); if (more) return more;
  const soft = Filaments.TYPES.filter(x => (x.family === 'TPU') === feet).map(x => x.id), hex = /^#?([0-9a-f]{6})$/i.exec(t);
  if (hex) { const n = Filaments.nearest('#' + hex[1].toLowerCase(), feet ? soft : ['GFA00', 'GFA01']); return { code: n.code, said: `${q(t)}: the closest filament is ${n.label}.` }; }
  const tokens = s => s.toLowerCase().replace(/colour/g, 'color').replace(/grey/g, 'gray').split(/[^a-z0-9+.]+/).filter(x => x && !['color', 'filament', 'bambu', 'lab'].includes(x)), bare = x => x.replace(/\+$/, ''), Q = tokens(t); if (!Q.length) return null;
  let best = null; for (const id of soft) { const T = Filaments.TYPES.find(x => x.id === id); for (const f of Filaments.colorsOf(id)) { const F = tokens(f.label); if (!Q.every(x => F.includes(x) || F.some(y => bare(y) === x))) continue; const s = [T.family === 'PLA' || feet || Q.includes(T.family.toLowerCase()) ? 0 : 1, Q.some(x => tokens(T.name).map(bare).includes(bare(x))) ? 0 : T.tier, Filaments.TYPES.indexOf(T), F.length - Q.length]; if (!best || s.map((x, i) => x - best.s[i]).find(x => x) < 0) best = { s, f }; } }
  if (!best) return null; if (best.s[0]) { const n = Filaments.nearest(best.f.hex, ['GFA00', 'GFA01']); return { code: n.code, said: `${q(t)}: the closest PLA filament is ${n.label}.` }; }
  return { code: best.f.code };
}

// how many letters are wrong, missing, too many or swapped
function distance(a, b) {
  if (Math.abs(a.length - b.length) > 4) return 9; let o = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (o && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], o[j - 2] + 1); } o = p; p = r; }
  return p[b.length];
}
// the closest of some words: { sure: the only one that can be meant, near: some to offer }
function close(c, all) {
  if (c.length > 40) return { near: [] }; const d = [...new Map(all.map(x => [canon(x), x]))].map(([k, x]) => [distance(c, k), x]).sort((a, b) => a[0] - b[0]), least = d.length ? d[0][0] : 9, best = d.filter(x => x[0] === least);
  return { sure: best.length === 1 && c.length > 3 && least <= (c.length > 6 ? 2 : 1) ? best[0][1] : null, near: d.filter(x => x[0] <= Math.min(4, Math.floor(c.length / 2.5)) || c.length > 3 && canon(x[1]).includes(c)).slice(0, 3).map(x => x[1]) };
}

function Plain({ design, defs, looks, address }) {
  const S = Sets(design, looks), def = n => defs().find(p => p.name === n), at = () => address ? address() : '';
  // every other setting: by its name in the model, or by its name on the page. Two settings can have one name there (then: { twice })
  let byName = null; const usable = p => !Design.SKIP_PARAMS.includes(p.name) && !Design.ofJoints(p.name) && !Design.SKIP_SECTIONS.includes(p.section) && !Labels.of(p).opts.fixed && !['view', 'link'].includes(Labels.of(p).group);
  function names() {
    if (byName) return byName; byName = new Map(); const L = defs().filter(usable);
    for (const p of L) { const c = canon(Labels.of(p).label), was = byName.get(c); byName.set(c, was ? { twice: [...(was.twice || [was.name]), p.name] } : p); }
    for (const p of L) byName.set(canon(p.name), p);
    return byName;
  }
  const label = n => { const p = def(n); return p ? Labels.of(p).label : n; };

  // ---- one cabinet. entries: [[key, value]] of everybody, then its own. Returns { st, who, told: [sentences], notes: [] }
  function cabinet(lists, title) {
    const told = [], notes = [], tell = t => { if (!told.includes(t)) told.push(t); }, E = new Map(), other = new Map(), one = [];
    const put = (k, v, k0, level) => { const w = E.get(k); if (w && w.level === level && !same(w.v, v)) tell(`${q(k0)} stands there twice. The last one counts.`); E.set(k, { v, level }); };
    lists.forEach((l, level) => { for (const [k0, v] of l) {
      if (v === undefined || v === null) continue; let c = canon(k0), w = key(c), p = names().get(c); if (c === 'drawer' && typeof v === 'string') { one.push(v); continue; }
      if (!w && !p) { const m = /^(.*)colou?rs?$/.exec(c), g = m && place(m[1]); if (g) { other.set('color ' + c, { place: m[1], v }); continue; } }
      if (!w && !p) {
        const all = [...Object.keys(KEYS).filter(k => !KEYS[k].hide), ...Object.keys(WHOLE).filter(k => !WHOLE[k].hide), ...names().keys()], n = close(c, all), shown = x => names().has(canon(x)) && !key(canon(x)) ? names().get(canon(x)).name || x : nice(x);
        if (n.sure) { c = canon(n.sure); w = key(c); p = names().get(c); tell(`${q(k0)} was read as “${shown(n.sure)}”.`); }
        else { const near = [...new Set(n.near.map(shown))]; tell(`${q(k0)} is not a setting here, so it was left out.${near.length ? ` Perhaps you mean ${near.map(x => `“${x}”`).join(' or ')}.` : ''}`); continue; }
      }
      if (w && w.whole) { tell(`${q(k0)} belongs to the whole arrangement, not to one cabinet.`); continue; }
      if (w && w.k === 'drawers' && c === 'drawer') { put('drawers', v, k0, level); continue; }
      if (w && !(p && !Object.values(KEYS).some(o => o.p === p.name))) { put(w.k, v, k0, level); continue; }
      if (p.twice) { tell(`${q(k0)} can mean ${list(p.twice)}. Write one of these names.`); continue; }
      const f = Object.entries(KEYS).find(x => x[1].p === p.name); if (f) put(f[0], v, k0, level); else other.set(p.name, { p, v, k0 });
    } });
    if (one.length) E.set('drawers', { v: [...(E.has('drawers') && Array.isArray(E.get('drawers').v) ? E.get('drawers').v : []), ...one] });
    const has = k => E.has(k), V = k => E.get(k).v, st = { params: {}, paint: { body: {}, text: {}, use: {}, piece: {} }, preset: null, use: 'workshop', load: 'medium', bed: 'h3c', join: false, name: '', shelf: 0, chosen: false }, P = st.params;
    const textOf = v => Design.plainText(flat(typeof v === 'string' || typeof v === 'number' ? String(v) : '')), cant = (k, v, how) => tell(`${k}: ${q(v)} is not possible, so it was left out. ${how}`);
    st.name = has('name') ? textOf(V('name')) : textOf(title || ''); const who = has('by') ? textOf(V('by')).slice(0, 40) : '';
    // printer, use, weight
    if (has('printer')) {
      const c = words(V('printer')), k = (typeof V('printer') === 'string' && Printers.parse(V('printer').trim()) && Fit.know(V('printer').trim()) && V('printer').trim()) || get0(PRINTERS, c) || get0(PRINTERS, c.replace(/^bambu(lab)?/, '')) || get0(PRINTERS, c.replace(/(combo|ams|mmu3?s?|cfs|ace(pro)?|canvas|printer)+$/, '')), z = k ? null : sizes(V('printer'));
      if (k) { st.bed = k; st.chosen = true; }
      else if (z && z[0] && z[1]) {
        const key = Math.min(z[0], z[1]) >= 140 ? Printers.ownKey({ w: Math.floor(z[0]), d: Math.floor(z[1]), h: Math.floor(z[2] || Math.min(z[0], z[1])), way: 'hand' }) : null;
        if (key && Fit.know(key)) { st.bed = key; st.chosen = true; notes.push(`A printer with a bed of ${z.slice(0, 2).map(x => round(x)).join(' x ')} mm, one color at a time. If the page has the printer in its list, its name works better: it knows what else it can do.`); } else tell(`A bed of ${z.slice(0, 2).map(x => round(x)).join(' x ')} mm is too small for these cabinets.`);
      } else tell(`Printer ${q(V('printer'))} is not in the list, so no printer is chosen yet. ${near(V('printer'))} For one that the page does not have, write the size of its bed, like printer=250x210.`);
    } else notes.push('No printer is named, so the sizes are only checked for the largest one. Ask which printer it is for.');
    if (has('use')) { const c = words(V('use')), k = { workshop: 'workshop', desk: 'workshop', bench: 'workshop', deskorbench: 'workshop', shelf: 'workshop', stationary: 'workshop', carry: 'carry', carrycase: 'carry', portable: 'carry', case: 'carry', toolbox: 'carry' }; if (get0(k, c)) st.use = k[c]; else cant('Use', V('use'), 'Write workshop or carry.'); }
    if (has('weight')) {
      const v = V('weight'), c = words(v), k = { light: 'light', medium: 'medium', normal: 'medium', heavy: 'heavy', veryheavy: 'very_heavy' }, n = num(v);
      if (get0(k, c)) st.load = k[c]; else if (n && n.n > 0 && n.u !== 'mm') { const f = Object.entries(Fit.LOADS).find(x => n.n <= x[1].kg + 1e-6); st.load = f ? f[0] : 'very_heavy'; if (!f) tell(`Weight: ${round(n.n)} kg in one drawer is too much. ${Fit.LOADS.very_heavy.kg} kg is the most.`); else if (!n.u) notes.push(`Weight ${n.n} was read as ${n.n} kg.`); } else cant('Weight', v, 'Write light, medium, heavy or very heavy, or a weight like 4kg or 9lb.');
    }
    const under = k => design().look(st, true)(k), look = k => design().look(st)(k), setP = (k, v) => { if (same(v, under(k))) delete P[k]; else P[k] = v; }, wanted = new Map(), want = (k, v) => { wanted.set(k, v); P[k] = v; };
    // any setting of the model: in the right form, or told why not
    function setting(p, v, k0) {
      const l = Labels.of(p), o = l.opts, rg = Labels.range(p), n = l.label === p.name ? p.name : l.label; let ok;
      if (p.options) { const c = words(v), f = p.options.find(x => canon(x.value) === c || canon((o.o || {})[x.value] || x.label) === c); if (!f) { cant(n, v, `Possible: ${list(p.options.map(x => nice(x.value)))}.`); return; } ok = f.value; }
      else if (typeof p.value === 'boolean') { ok = yes(v); if (ok === undefined) { cant(n, v, 'Write yes or no.'); return; } }
      else if (typeof p.value === 'number') { const x = words(v) === 'auto' || words(v) === 'automatic' ? { n: 0 } : num(v); if (!x || x.u === 'kg') { cant(n, v, rg ? `Write a number from ${rg[0]} to ${rg[1]}.` : 'Write a number.'); return; } ok = design().sane(p, x.n); if (ok !== x.n) tell(`${n}: ${ok} instead of ${round(x.n, 3)}.${rg ? ` Possible: ${o.least || rg[0]} to ${rg[1]}${o.auto !== undefined ? ', or 0 for automatic' : ''}.` : ''}`); }
      else if (/^(own_)?drawer_things$/.test(p.name)) { let a = v; if (typeof v === 'string') try { a = JSON.parse(flat(v)); } catch { a = 0; } ok = Array.isArray(a) ? design().sane(p, a) : undefined; if (!ok || !ok.length && a.length) { cant(n, v, 'Write bins in words: drawers=6:Kitchen:cutlery, or make them on the page: Drawers, What goes inside.'); return; } }
      else if (typeof p.value === 'string') ok = design().sane(p, flat(String(v))); else { const a = Array.isArray(v) ? v : typeof v === 'string' ? parts(v, ',').map(x => x !== '' && Number.isFinite(Number(x)) ? Number(x) : flat(x)) : undefined; ok = a && design().sane(p, a); }
      if (ok === undefined) { cant(n, v, 'It has another form.'); return; } want(p.name, ok);
    }
    for (const [k, x] of other) if (x.p) setting(x.p, x.v, x.k0);
    for (const k of ['lock', 'carry_handle', 'covered', 'rounded']) if (has(k)) { const v = V(k), y = yes(v), p = def(KEYS[k].p); if (k === 'lock') { if (y !== undefined || ['blade', 'bar', 'slidingbar', 'nolock'].includes(words(v))) want('drawer_lock', y === false || words(v) === 'nolock' ? 'none' : 'blade'); else cant('Drawer lock', v, 'Write yes or no.'); } else setting(p, v, k); }
    if (has('feet')) { const v = V('feet'), y = yes(v), c = words(v), k = { rubber: 'printed', tpu: 'printed', printed: 'printed', printedin: 'printed', soft: 'printed', rubberprintedwiththebottom: 'printed', solid: 'solid', plastic: 'solid', pla: 'solid', pushin: 'push_in', rubberpushedin: 'push_in' }; if (y !== undefined) want('feet', y); else if (get0(k, c)) { want('feet', true); st.feetWish = k[c] === 'printed' && c !== 'printed' ? 'rubber' : k[c]; } else cant('Feet', v, 'Write yes, no, rubber or solid.'); }
    if (has('stands')) { const c = words(V('stands')), k = { table: 'none', shelf: 'none', desk: 'none', bench: 'none', none: 'none', no: 'none', floor: 'low', yes: 'low', low: 'low', ground: 'low', floorlow: 'low', lowfloor: 'low', 40: 'low', '40mm': 'low', high: 'high', floorhigh: 'high', highfloor: 'high', 60: 'high', '60mm': 'high' }; if (!get0(k, c)) cant('Where it stands', V('stands'), 'Write table, floor or floor high.'); else { want('floor_base', k[c]); if (k[c] !== 'none' && !wanted.has('feet')) want('feet', true); } }
    if (has('joining_keys')) { const y = yes(V('joining_keys')); if (y === undefined) cant('Joining keys', V('joining_keys'), 'Write yes or no.'); else st.join = y; }
    // ---- the drawers
    let labelsOnly = null;
    if (has('labels')) { const v = V('labels'), y = Array.isArray(v) ? undefined : yes(v); if (y !== undefined) want('label_holder', y); else labelsOnly = (Array.isArray(v) ? v.map(x => String(x === null ? '' : x)) : parts(String(v), ',')).map(flat); }
    let H = has('height') ? height(V('height'), 'Height') : undefined; const base = {}; if (H === undefined) H = 6;
    if (has('bottom')) bottom(V('bottom'), base, 'Bottom'); if (has('sliders')) slides(V('sliders'), base, 'Sliders'); if (has('handle')) pull(V('handle'), base, 'Handle');
    function height(v, where) {
      const c = words(v), w = get0(HEIGHTS, c); if (w) return w; const n = num(v), lo = Rules.lowest(look); if (!n || n.u === 'kg' || n.n <= 0) { cant(where, v, `Write ${lo} to 20 (steps of 7 mm), low 2, low 3, thin or slim.`); return undefined; }
      if (n.u === 'mm') { const u = Math.min(20, Math.max(lo, Math.ceil(n.n / 7 - 1e-6))); notes.push(`${where}: ${q(v)} is a drawer of ${u}.`); if (n.n > 140) tell(`${where}: ${q(v)} is more than one drawer can have. 20 is the most (140 mm). For the room that the whole may take, write space.`); return u; }
      const u = Math.min(20, Math.max(lo, Math.ceil(n.n - 1e-6))); if (u !== n.n) tell(`${where}: ${u} instead of ${round(n.n)}. ${n.n > 20 ? '20 is the highest drawer. The height counts steps of 7 mm.' : n.n < lo ? `${lo} is the lowest drawer for bins. Lower ones: low 2 and low 3 (for bins of 2 and 3 units), thin (one layer of pencils) and slim (24 mm).` : 'Only whole steps of 7 mm.'}`); return u;
    }
    function bottom(v, d, where) {
      const L = typeof v === 'boolean' ? null : layout(v); if (L) { d.bottom = 'dividers'; d.layout = L; return true; }
      if (Array.isArray(v)) { cant(where, v, 'Write one bottom here. For different ones, write them with each drawer.'); return false; }
      const k = get0(BOTTOMS, words(v)); if (k) { d.bottom = k; return true; } cant(where, v, `Possible: ${list(Object.values(BOTTOM_NAMES))}, or compartments like 3x2 (3 across, 2 deep).`); return false;
    }
    function slides(v, d, where) { const k = get0(SLIDES, words(v)); if (k) d.slides = k; else cant(where, v, 'Write yes or no.'); }
    function pull(v, d, where) { const k = get0(HANDLES, words(v)); if (k) d.pull = k; else cant(where, v, 'Possible: standard, fold-out, none.'); }
    function paintOf(v, d, what, where) { const f = filament(v, false, st.bed); if (f) { d[what] = f.code; if (f.said) tell(f.said); } else unknownColor(v, where); }
    // what stands there for bins -> a list of phrases (binwords.js). An object: { bin: 'cutlery', size: '3x6', label: 'Mine' }
    function binList(v, where) {
      const l = typeof v === 'string' ? parts(v, ',') : Array.isArray(v) && !(typeof v[0] === 'string' && typeof v[1] === 'number') ? v : [v]; const ALSO = { bin: ['name', 'kind', 'type', 'thing', 'what', 'bins'], size: ['squares', 'grid'], compartments: ['rooms'], label: ['labels', 'text', 'words'], count: ['times', 'number', 'qty', 'quantity'], at: ['place', 'position'] };
      return l.slice(0, 200).filter(x => x !== '' && x !== null).map(x => {
        if (!obj(x)) return Array.isArray(x) ? x : String(x); const o = {}; for (const [k0, y] of Object.entries(x)) { const c = canon(k0), k = Object.keys(ALSO).find(k => k === c || ALSO[k].includes(c)); if (k) o[k] = y; else tell(`${where}: ${q(k0)} is not a setting of a bin, so it was left out. Possible: ${list(Object.keys(ALSO))}.`); }
        const n = Number(o.count) || 1; return `${n > 1 ? `${n}*` : ''}${flat(String(o.bin ?? 'bin'))}${o.compartments ? ` compartments ${flat(String(o.compartments))}` : ''}${o.size ? ` ${flat(String(o.size))}` : ''}${o.at ? ` at ${flat(String(o.at))}` : ''}${o.label !== undefined ? `=${(Array.isArray(o.label) ? o.label : [o.label]).map(t => flat(String(t))).join(SEP[';'])}` : ''}`;
      });
    }
    // phrases -> bins, and what there is to tell about them. d: the drawer; get: the settings
    function binsOf(words, get, k, d, where, loud, keep) {
      const r = BinWords.read(words, Things.drawer(get, k, d), get('bin_label_style'), close, keep); if (loud) for (const t of r.notes) if (!notes.includes(`${where}: ${t}`)) notes.push(`${where}: ${t}`); if (loud) for (const t of r.told) if (typeof t === 'string') tell(`${where}: ${t}`); else { const n = close(canon(flat(String(t.unknown))), BinWords.names()).near; tell(`${where}: ${q(t.unknown)} is not a bin that is known here, so it was left out. ${n.length ? `Perhaps you mean ${n.map(x => `“${x}”`).join(' or ')}. ` : ''}For an empty bin with these words on it: bin 2x2=${short(t.unknown)}.`); }
      return r;
    }
    // one drawer: 6, "thin", "6:Screws:3x2:no sliders:color=Red" or { height, label, bottom, ... }
    let most = 0; const no = i => Drawers.no(i, Math.max(most, i + 1));      // (told as the page counts them: 1 is the top drawer. In what is asked they come from the lowest up)
    function drawer(v, i) {
      const d = { ...base, v: H, text: '', said: has('height') }, where = `Drawer ${no(i)}`, use = (k, x) => {
        if (k === 'height') { if (['', 'auto', 'automatic'].includes(words(x))) return; const h = height(x, where); if (h !== undefined) { d.v = h; d.said = true; } } else if (k === 'label') d.text = flat(String(x)); else if (k === 'bottom') { if (typeof x === 'string' && words(x) === 'none') return; if (bottom(x, d, where)) d.own = true; }
        else if (k === 'sliders') slides(x, d, where); else if (k === 'handle') pull(x, d, where); else if (k === 'color') paintOf(x, d, 'color', where); else if (k === 'text_color') paintOf(x, d, 'ink', where); else if (k === 'handle_color') paintOf(x, d, 'grip', where); else if (k === 'bins') d.words = [...(d.words || []), ...binList(x, where)]; else if (k === 'count') { const n = num(x); d.count = n ? Math.max(1, Math.min(Drawers.MOST, Math.round(n.n))) : 1; } };
      const named = k0 => { const c = canon(k0); return Object.keys(DRAWER).find(k => canon(k) === c || DRAWER[k].includes(c)); };
      if (typeof v === 'number') use('height', v);
      else if (typeof v === 'string') {
        let t = v; const m = /^\s*(\d{1,2})\s*[*×]\s*(?=\S)/.exec(t); if (m) { use('count', Number(m[1])); t = t.slice(m[0].length); }
        parts(t, ':').forEach((x, j) => {
          const e = /^([\w -]{2,16}?)\s*=\s*(.*)$/.exec(x), k = e && named(e[1]); if (k) { use(k, e[2]); return; }
          if (j === 0) { use('height', x); return; } if (j === 1) { d.text = flat(x); return; } if (!x) return;
          const c = words(x); if (layout(x) || get0(BOTTOMS, c)) use('bottom', x); else if (!['yes', 'no', 'none', 'true', 'false', 'on', 'off'].includes(c) && get0(SLIDES, c)) use('sliders', x); else if (!['yes', 'no', 'true', 'false'].includes(c) && get0(HANDLES, c)) use('handle', x); else if (BinWords.phrase(x)) use('bins', [x]); else { const f = filament(x, false, st.bed); if (f) d.color = f.code; else if (BinWords.phrase(x, close)) use('bins', [x]); else { const n = close(canon(flat(x)), BinWords.names()).near; tell(`${where}: ${q(x)} was not understood, so it was left out. ${n.length ? `Perhaps you mean ${n.map(x => `“${x}”`).join(' or ')}. ` : ''}After the height and the label come the bottom (${list(Object.values(BOTTOM_NAMES))} or 3x2), no sliders, fold-out, no handle, color=Red, or bins (cutlery, 12 AA batteries, bin 2x3=Keys). A colon inside a label is %3A.`); } }
        });
      } else if (obj(v)) for (const [k0, x] of Object.entries(v)) { if (x === null) continue; const k = named(canon(k0) === 'bin' ? 'bins' : k0) || (n => { const s = close(canon(k0), Object.keys(DRAWER)).sure; if (s) tell(`${where}: ${q(k0)} was read as “${s.replace('_', ' ')}”.`); return s; })(); if (k) use(k, k === 'label' && typeof x !== 'string' && typeof x !== 'number' ? '' : x); else tell(`${where}: ${q(k0)} is not a setting of a drawer, so it was left out. Possible: ${list(Object.keys(DRAWER).map(x => x.replace('_', ' ')))}.`); }
      else cant(where, v, 'Write its height, or its settings.');
      return Array.from({ length: d.count || 1 }, () => ({ ...d }));
    }
    let L;
    if (has('drawers')) {
      const v = V('drawers'), n = Array.isArray(v) || obj(v) ? null : num(v);
      if (n && !(typeof v === 'string' && /[\u0001\u0003,:]/.test(v))) { const c = Math.round(n.n); L = Array.from({ length: Math.max(1, Math.min(Drawers.MOST, c)) }, () => ({ ...base, v: H, text: '' })); if (c < 1 || c > Drawers.MOST) tell(`Drawers: ${L.length} instead of ${c}. Possible: 1 to ${Drawers.MOST}.`); }
      else { const l = Array.isArray(v) ? v.slice(0, 200) : obj(v) ? [v] : parts(String(v), ',').slice(0, 200).filter((x, i, a) => x || i < a.length - 1); const times = l.map(x => typeof x === 'string' ? Math.max(1, Math.min(Drawers.MOST, +(/^\s*(\d{1,2})\s*[*×]\s*(?=\S)/.exec(x) || [0, 1])[1])) : 1); most = Math.min(Drawers.MOST, times.reduce((a, b) => a + b, 0)); L = l.flatMap((x, i) => drawer(x, times.slice(0, i).reduce((a, b) => a + b, 0))); if (L.length > Drawers.MOST) { tell(`Drawers: ${Drawers.MOST} is the most in one cabinet. The upper ${L.length - Drawers.MOST} were left out.`); L = L.slice(0, Drawers.MOST); } }
      most = L.length;
    }
    if (!L || !L.length) { const n = labelsOnly && labelsOnly.length ? Math.min(Drawers.MOST, labelsOnly.length) : 3; L = Array.from({ length: n }, () => ({ ...base, v: H, text: '' })); if (!has('size') || !/\d\D+\d\D+\d/.test(flat(String(V('size'))))) if (!P.only_bins && !has('own_drawer')) notes.push(`The number of drawers is not said, so there are ${n}.`); }
    if (labelsOnly) { labelsOnly.forEach((t, i) => { if (L[i]) L[i].text = t; }); if (labelsOnly.length > L.length) tell(`There are ${labelsOnly.length} labels for ${many(L.length, 'drawer')}. Left out: ${labelsOnly.slice(L.length).map(q).join(', ')}.`); }
    // bins without a cabinet, in a drawer that is there already
    let own1 = null; if (has('own_drawer')) {
      const v = V('own_drawer'), t = flat(typeof v === 'string' ? v : ''), m = /^\s*(\d{1,2})\s*[x×]\s*(\d{1,2})\s*$/i.exec(t), z = m ? null : sizes(v), y = yes(v); let s = m ? [+m[1], +m[2]] : z && z[0] && z[1] ? [0, 1].map(i => Math.floor(z[i] / 42 + 1e-6)) : null; if (z && z[0] < 42 && z[1] < 42) s = z.slice(0, 2);
      if (!s && y === undefined) cant('Own drawer', v, 'Write its inside, in squares: 8x10, or in mm: 340x430mm.'); else if (y !== false) {
        want('only_bins', true); own1 = { height: z && z[2] || 0 }; if (s) { const e = s.map(x => Math.max(1, Math.min(Things.MOST, Math.round(x)))); if (!same(e, s)) tell(`Own drawer: ${e.join(' x ')} squares instead of ${s.join(' x ')}. Possible: 1 to ${Things.MOST}.`); else if (z && z[0] >= 42) notes.push(`Own drawer: ${e.join(' x ')} squares, ${e.map(x => x * 42).join(' x ')} mm of ${round(z[0])} x ${round(z[1])} mm.`); want('own_drawer_width', e[0]); want('own_drawer_depth', e[1]);
          if (z && z[0] >= 42 && z[1] >= 42) { const r1 = x => Math.floor(x * 10 + 1e-6) / 10; ['width', 'depth', 'height'].forEach((k, i) => { if (z[i]) want('own_drawer_inside_' + k, r1(z[i])); }); } }
        if (has('own_drawer_space')) { const w = String(V('own_drawer_space')).toLowerCase(), a = `${/left/.test(w) ? 'left' : 'right'} ${/back|rear/.test(w) ? 'back' : 'front'}`; if (/left|right|front|back|rear/.test(w)) want('own_drawer_spare', a); else cant('Own drawer, space', V('own_drawer_space'), 'Possible: right front, left front, right back, left back.'); }
        if (L.some(d => d.words)) tell('Own drawer: this is for bins without a cabinet, so what is written under drawers is not made.'); }
    }
    const inOwn = has('bins') ? binList(V('bins'), 'Bins') : null; if (inOwn && !P.only_bins) { if (has('drawers') && L.length === 1 && !L[0].words) L[0].words = inOwn; else tell('Bins: say which drawer they are for, like drawers=6:Kitchen:cutlery. Or write own_drawer=8x10 for a drawer that you have already.'); }
    // width and depth, in squares or as an outside size
    const mm = [];      // [setting, its word, the most in mm outside, what was written]
    if (has('size')) { const v = flat(String(V('size'))), m = /^\s*(\d)\s*[x×]\s*(\d)\s*(?:[x×]\s*(\d{1,2}))?\s*$/i.exec(v); if (!m) cant('Size', v, 'Write width and depth, in squares: width=4&depth=4.'); else { if (!has('width')) want('grid_width', +m[1]); if (!has('depth')) want('grid_depth', +m[2]); if (m[3] && !has('drawers')) while (L.length < Math.min(Drawers.MOST, +m[3])) L.push({ ...L[L.length - 1] }); if (m[3] && !has('drawers')) L = L.slice(0, Math.max(1, +m[3])); } }
    for (const [k, p, least] of [['width', 'grid_width', 1], ['depth', 'grid_depth', 2]]) if (has(k)) {
      const v = V(k), n = num(v), N = label(p); if (['max', 'maximum', 'largest', 'biggest'].includes(words(v))) { mm.push([p, k, Infinity, v]); continue; } if (!n || n.u === 'kg') { cant(N, v, `Write ${least} to 8 squares, or an outside size like 400mm.`); continue; }
      if (n.u === 'mm' || n.n > 20) { if (!n.u) tell(`${N}: ${q(v)} was read as ${round(n.n)} mm outside. In squares, 8 is the most.`); mm.push([p, k, n.n, v]); continue; }
      const u = Math.max(least, Math.min(8, Math.round(n.n))); if (u !== n.n) tell(`${N}: ${u} instead of ${round(n.n)}. Possible: ${least} to 8 squares.`); want(p, u);
    }
    // thin drawers on top; then all of them as settings
    L.forEach((d, i) => { if (!d.words) return; const N = `Drawer ${no(i)}`, thin = d.v === Drawers.ONE || d.v === Drawers.SLIM; if (thin) { tell(`${N}: a ${d.v === Drawers.ONE ? 'thin' : 'slim'} drawer has no room for bins, so they were left out.`); d.words = null; return; } if (d.bottom && !['gridfinity', 'things'].includes(d.bottom)) tell(`${N}: bins need a bottom for Gridfinity, or they are built in, so the bottom is not ${BOTTOM_NAMES[d.bottom] || 'compartments'}.`); if (d.bottom !== 'things') d.bottom = 'gridfinity'; });
    if (P.drawer_things) L = L.map((d, i) => ({ ...d, things: P.drawer_things[i] || [] }));
    if (Array.isArray(P.drawer_covers)) L = L.map((d, i) => ({ ...d, wants: P.drawer_covers[i] === 'sliding' }));      // (or the list of drawers would come out without them)
    const kindOf = d => Drawers.typeOf(d.v, d.slides || look('drawer_slides')), T = L.map(d => ({ type: kindOf(d) })), order = Drawers.order(T); if (order.some((k, i) => k !== i)) { tell(Drawers.ORDER_WHY); L = order.map(k => L[k]); if (P.drawer_things) want('drawer_things', L.slice(0, 1 + L.findLastIndex(d => d.things.length)).map(d => d.things)); }
    L = L.map(d => { const type = kindOf(d), low = Drawers.lowOf(d.v), lanes = b => type === 'bins' || Drawers.isLane(b); return { ...d, type, low, u: type === 'bins' ? d.v : 0, asked: { bottom: d.bottom, slides: d.slides, pull: d.pull, layout: d.layout, own: d.own }, layout: low && !(d.own && d.bottom === 'dividers') ? [] : d.layout || [], bottom: low ? d.own ? Drawers.lowBottom(d.bottom) : 'gridfinity' : d.bottom && (lanes(d.bottom) || d.bottom !== base.bottom) ? d.bottom : type === 'bins' ? d.bottom || 'gridfinity' : laneOf(d.text, type === 'thin') || 'pencils' }; });
    function drawersIn() { const s = Drawers.save(L.map(d => { const p = d.pull || look('handle_style'); return { ...d, slides: d.slides || (d.type === 'thin' && !d.low ? 'simple' : 'sliders'), pull: p, wish: p, text: Design.printable(d.text).trim() }; }), look); if (!L.some(d => d.pull)) for (const k of ['handle_style', 'handle_style_each']) { delete s[k]; delete P[k]; } for (const [k, v] of Object.entries(s)) setP(k, v); }      // (without a word about handles they stay automatic)
    drawersIn();
    L.forEach((d, i) => { const t = Design.printable(d.text).trim(); if (t.length < d.text.trim().replace(/ {2,}/g, ' ').normalize('NFC').length) tell(`Drawer ${no(i)}: the label ${q(d.text)} ${[...d.text.normalize('NFC')].some(c => c.trim() && !Design.printable(c)) ? `has characters that cannot be printed. ${t ? `It says ${q(t)} now.` : 'It is empty now.'}` : `is too long. It ends after ${t.length} letters.`}`); d.text = t; });
    for (const [p, k, most, v] of mm) {       // as many squares as fit into an outside size, and onto the printer
      const i = k === 'width' ? 0 : 1, least = i ? 2 : 1, out = u => { P[p] = u; return Rules.outside(Rules.valueOf(design(), st))[i]; }; let u = 8; while (u > least && out(u) > most + 0.05) u--;
      out(u); const lim = Math.max(least, Fit.limits(Fit.BEDS[st.bed], Rules.valueOf(design(), st))[k]), l = i ? 'deep' : 'wide', who = st.chosen ? `the ${printerName(st.bed)}` : 'the largest printer in the list', o = out(Math.min(u, lim));
      if (o > most + 0.05) tell(`${label(p)}: the smallest cabinet is ${Math.round(o)} mm ${l}. That is more than ${round(most)} mm.`); else if (u > lim && most < Infinity) tell(`${label(p)}: ${q(v)} is more than ${who} can print in one cabinet. This one is ${Math.round(o)} mm ${l} (${lim} squares). ${i ? '' : 'Put others beside it to fill the space.'}`.trim()); else notes.push(`${label(p)} ${P[p]}: ${Math.round(o)} mm outside.`);
    }
    if (L.some(d => d.type === 'thin')) for (const [p, least, most] of [['grid_width', Drawers.NEEDS.width, Drawers.NEEDS.most], ['grid_depth', Drawers.NEEDS.depth, 8]]) { const v = look(p), ok = Math.min(most, Math.max(least, v)); if (ok !== v) { tell(`${label(p)}: ${ok} instead of ${v}. A cabinet with ${L.some(d => d.type === 'thin' && !d.low) ? 'thin' : 'low simple'} drawers is ${least} to ${most} ${p === 'grid_width' ? 'wide' : 'deep'}.`); want(p, ok); } }
    // the bins that are said in words. A drawer that does not say its height gets as high as they need
    const binsIn = (get, now, loud) => now.forEach((d, i) => {
      const w = L[i]; if (!w.words) return; const N = `Drawer ${no(i)}${d.text ? ` ${q(d.text)}` : ''}`, r = binsOf(w.words, get, i, w.said ? { ...d, low: true } : d, N, loud, !w.said), enough = u => { const dr = Things.drawer(get, i, { ...d, u, low: 0 }); return r.high.every(h => !Things.look(h.q, dr, get('bin_label_style')).wrong.some(x => x.what === 'high')); };
      if (r.high.length) { let u = Math.max(d.u + 1, 4); while (u < 20 && !enough(u)) u++; const names = list([...new Set(r.high.map(h => q(h.what)))]); if (!loud && !w.said && enough(u)) { w.v = w.u = u; notes.push(`${N}: ${u} high, so that there is room for ${names}.`); w.things = binsOf(w.words, get, i, { ...d, u }, N, false, true).bins; return; } if (loud) tell(`${N}: ${names} ${r.high.length > 1 ? 'are' : 'is'} up to ${round(Math.max(...r.high.map(h => h.need)))} mm high with the things in ${r.high.length > 1 ? 'them' : 'it'}. ${enough(u) ? `That needs a drawer of ${u}, not ${d.u || d.low}.` : 'That is too high for every drawer.'}`); } w.things = r.bins;
    });
    if (L.some(d => d.words)) binsIn(look, L); drawersIn();        // (what is automatic can depend on the size)
    // ---- colors
    function place(t) {            // what is written -> [[scope, key, what]]
      let c = canon(t), what = 'body'; if (/(text|words|writing|letters)$/.test(c)) { what = 'text'; c = c.replace(/(text|words|writing|letters)$/, ''); } else if (/(symbols?|levers?|marks?)$/.test(c)) { what = 'use'; c = c.replace(/(symbols?|levers?|marks?)$/, ''); }
      if (!c || c === 'all') return what === 'body' ? c ? [['body', 'cabinet', what], ['body', 'drawer', what]] : null : [[what, 'all', what]]; const g = get0(PLACES, c); if (g) return g === 'handles' && !/^foldout/.test(c) ? [[what, g, what], [what, 'pull', what]] : [[what, g, what]]; const p = get0(PIECE, c); return p ? [['piece', p, what]] : null;
    }
    function unknownColor(v, where) { tell(`${where}: there is no filament ${q(v)}, so the color was left out. Some names: ${SOME.join(', ')}. A color like #3366cc works too.`); }
    function color(where, v) {
      const at = place(where); if (!at) { tell(`Colors: ${q(where)} is not a part that can have a color. Possible: ${list(['cabinet', 'drawers', 'sliders', 'labels', 'handles', 'feet', 'text', 'others'])}.`); return; }
      for (const [scope, k, what] of at) {
        const g = scope === 'piece' ? Paint.group(Paint.piece(k).g) : Paint.group(k), f = filament(v, k === 'feet', st.bed); if (!f) { unknownColor(v, `Colors, ${flat(String(where))}`); return; } if (f.said) tell(f.said);
        if (g && (what === 'use' ? !g.u : what === 'text' && g.t === false)) { tell(`Colors: there is nothing written on ${q(where)}.`); return; }
        if (scope === 'piece') (st.paint.piece[k] = st.paint.piece[k] || {})[what] = f.code; else st.paint[scope][k] = f.code;
      }
    }
    if (has('colors')) { const v = V('colors'); if (obj(v)) for (const [k, x] of Object.entries(v)) { if (x !== null) color(k, x); } else { const l = parts(String(v), ','); for (const x of l) { const [a, ...r] = parts(x, ':'); if (r.length) color(a, r.join(':')); else if (l.length === 1) color('all', a); else tell(`Colors: ${q(x)} needs a part, like cabinet:${flat(a)}.`); } } }
    for (const x of other.values()) if (x.place !== undefined) color(x.place || 'all', x.v);
    // ---- feet, once the size is known
    if (st.feetWish) { const w = st.feetWish; delete st.feetWish; const g = Rules.valueOf(design(), st), can = Fit.feetIn(Fit.BEDS[st.bed], g); setP('feet_style', w === 'rubber' ? can ? 'printed' : 'push_in' : w); if (w === 'rubber' && !can) notes.push(`Rubber feet that you push in: ${Rules.feetWhy(g, st.bed)}.`); wanted.set('feet_style', P.feet_style || w); } delete st.feetWish;
    // ---- what works and can be printed
    const asked = { params: Sets.copy(P), told: told.slice() }, nBefore = L.length, changes = Rules.fit(design(), defs(), st), get = Rules.valueOf(design(), st), now = Drawers.list(get), by = new Set(changes.map(c => c.k)), whoBed = st.chosen ? `the ${printerName(st.bed)}` : 'the largest printer in the list';
    const plainChanges = changes.filter(c => !(c.k === 'num_drawers') && !(c.k === 'drawer_things' && L.some(d => d.words))).map(c => c.t), big = ['grid_width', 'grid_depth'].some(k => by.has(k)), lim = Fit.limits(Fit.BEDS[st.bed], get);
    if (plainChanges.length) tell(`Changed to fit: ${[...new Set(plainChanges)].join(', ')}.${!big ? '' : Drawers.thin(now) ? ` With thin drawers, a cabinet for ${whoBed} that is ${get('grid_width')} wide can be ${lim.depth} deep.` : ` Cabinets for ${whoBed} are up to ${lim.width} wide and ${lim.depth} deep. For more room, use several cabinets.`}`);
    if (now.length < nBefore) { const gone = L.slice(now.length).map(d => d.text).filter(Boolean); tell(`Too tall for ${whoBed}: only ${now.length} of ${nBefore} drawers fit${gone.length ? `. Left out: ${gone.map(q).join(', ')}` : ''}. Put the others into a second cabinet.`); }
    now.forEach((d, i) => { const w = L[i], f = Paint.front(i); for (const [what, c] of [['body', w.color], ['text', w.ink]]) if (c) (st.paint.piece[f] = st.paint.piece[f] || {})[what] = c;
      const at = { apart: 'handles', case: 'handles', front: 'pull' }[Drawers.grip(d)] || Drawers.held(get, d) && 'one_pull'; if (w.grip) { if (at) { const h = Paint.each(at, i); (st.paint.piece[h] = st.paint.piece[h] || {}).body = w.grip; } else tell(`Drawer ${no(i)}: ${d.type === 'thin' ? 'this handle is part of its front and has the same color' : 'it has no handle that could have a color'}.`); } });
    if (L.some(d => d.words)) { binsIn(get, now, true); P.drawer_things = now.slice(0, 1 + now.findLastIndex((_, i) => L[i].things && L[i].things.length)).map((_, i) => L[i].things || []); if (!P.drawer_things.length) delete P.drawer_things; }
    if (inOwn && P.only_bins) { const r = binsOf(inOwn, get, 0, null, 'Bins', true); P.own_drawer_things = r.bins; if (own1 && own1.height) for (const b of r.bins) { const s = Things.look(b, Things.drawer(get, 0), get('bin_label_style')), h = Math.max(s.high, s.top); if (h > own1.height - Things.AIR + 0.05) tell(`Bins: ${q(Things.title(b))} is ${round(h)} mm high with the things in it. The drawer has ${round(own1.height)} mm, and ${Things.AIR} mm stay free above.`); } }
    // what was asked for and is not so in the end, and is not said yet
    const say = (k, v) => { const p = def(k), o = Labels.of(p).opts; return typeof v === 'boolean' ? v ? 'yes' : 'no' : p.options ? nice((o.o || {})[v] || v) : /things$/.test(k) ? many((k === 'drawer_things' ? v.flat() : v).length, 'bin') : Array.isArray(v) ? v.join(', ') : String(v); };
    for (const [k, v] of wanted) if (!by.has(k) && !same(get(k), v) && !(k === 'simple_drawer_build' && !now.some(d => d.made))) tell(`${label(k)}: ${say(k, get(k))} instead of ${say(k, v)}.`);
    const hints = new Map(), hint = (i, t) => { if (!hints.has(t)) hints.set(t, []); hints.get(t).unshift(no(i)); };       // the same about several drawers is said once
    now.forEach((d, i) => {
      const w = L[i], A = w.asked, N = `Drawer ${no(i)}${d.text ? ` ${q(d.text)}` : ''}`, kind = d.type === 'thin' ? 'thin' : 'slim';
      if (d.v !== w.v && !by.has('drawer_bin_units') && !by.has('bin_units')) tell(`${N}: ${nice(d.v)} instead of ${nice(w.v)}.`);
      if (d.type !== w.type) return;
      if (d.low) { if (A.bottom && !['gridfinity', 'things', d.bottom].includes(A.bottom)) tell(`${N}: ${Drawers.LOW_BOTTOMS.includes(A.bottom) ? `it has squares for bins. The bottom of all drawers does not count for low ones: write it with the drawer, like ${d.v}:${d.text || 'Label'}:${A.bottom === 'flat' ? 'flat' : '3x2'}` : 'a low drawer has squares for bins, a flat bottom or compartments, but no lanes'}.`); compartments(); if (A.pull && A.pull !== base.pull) tell(`${N}: a low drawer has a handle of its own.`); }
      else if (d.type !== 'bins') { if (A.bottom && A.bottom !== d.bottom) (A.bottom === base.bottom ? notes.push.bind(notes) : tell)(`${N}: a ${kind} drawer can only have lanes (${kind === 'slim' ? 'pencils, thin markers, markers' : 'pencils, thin markers, markers, pens'}). It has lanes for ${BOTTOM_NAMES[d.bottom]}.`); if (kind === 'slim' && A.slides === 'simple' && base.slides !== 'simple') tell(`${N}: a slim drawer always has sliders.`); if (A.pull && A.pull !== base.pull) tell(`${N}: a ${kind} drawer has a handle of its own.`);
        if (!A.bottom) hint(i, `lanes for ${BOTTOM_NAMES[d.bottom]}, up to ${Bottoms.LANES[d.bottom].d} mm thick.`); }
      else {
        if (A.pull && A.pull !== d.wish && !by.has('handle_style') && !by.has('handle_style_each')) tell(`${N}: ${HANDLE_NAMES[d.wish]} handle instead of ${HANDLE_NAMES[A.pull]}.`); if (A.pull && d.wish === A.pull && d.fell) hint(i, `the standard handle. The fold-out one needs a width of 3 and drawers of 5 or higher${d.made && get('simple_drawer_build') === 'one_piece' ? ', in one piece of 4' : ''}.`); if (d.apart && wanted.get('simple_drawer_build') === 'one_piece') hint(i, { lowest: 'a separate front. The lowest drawer always gets one.', pull: 'a separate front. The standard handle needs one.', fold: 'a separate front, because the fold-out handle has no room.' }[d.apart]);
        compartments();
      }
      function compartments() {
        if (A.layout && d.bottom === 'dividers' && !same(d.layout, A.layout)) tell(`${N}: compartments ${layoutText(d.layout.length ? d.layout : Bottoms.usual(get('grid_width'), get('grid_depth')))} instead of ${layoutText(A.layout)}. Each needs at least ${Bottoms.MIN} mm.`);
      }
    });
    if (st.use === 'carry') { const off = [get('grid_width') < 3 && get('drawer_lock') === 'none' && !wanted.has('drawer_lock') ? 'the lock' : '', (get('grid_width') < 4 || get('grid_depth') < 4) && !get('carry_handle') && !wanted.has('carry_handle') ? 'the carry handle' : ''].filter(Boolean); if (off.length) tell(`A carry case without ${off.join(' and ')}: ${off.length > 1 ? 'the lock needs a width of 3 or more, the handle' : off[0] === 'the lock' ? 'it needs a width of 3 or more.' : 'it'}${off.join().includes('carry') ? ' needs a width and a depth of 4 or more.' : ''}`); }
    for (const k of wanted.keys()) if (k in P && same(P[k], under(k))) delete P[k];      // (as on the page: what is so anyway is not a choice)
    for (const [a, b] of Paint.swapped(st.paint, st.bed)) if (st.chosen) tell(`${Filaments.get(a).label}: there are no settings for it on ${whoBed}. ${Filaments.get(b).label} is used.`);
    now.forEach((d, i) => { if (Drawers.strain(d, st.load) === 'warn') hint(i, 'without sliders it is not strong enough for this weight.'); if (d.lane && !Bottoms.longEnough(d.lane, get('grid_depth'))) hint(i, `new ${BOTTOM_NAMES[d.lane]} are up to ${Bottoms.LANES[d.lane].long} mm long, but the drawer is ${get('grid_depth') * 42} mm deep inside.`); });
    for (const [t, l] of hints) notes.push(`Drawer${l.length > 1 ? 's' : ''} ${list(ranges(l))}: ${t}`);
    return { st, who, told, notes, asked };      // asked: before anything was changed to fit
  }
  const nice = v => String(v).replace(/_/g, ' ');

  // ---------------------------------------------------------------- everything together
  // input: text (a link, the part behind the #, JSON) or an object. opt: { fix: false leaves an arrangement as it does not fit, match: true: like match=yes }
  // -> { set, cabs: [{ st, who, name }], told, notes, space }; set: an arrangement (sets.js), or null for one cabinet. Throws an Error with .plain and a sentence if there is nothing to read
  function read(input, opt = {}) {
    let text = typeof input === 'string' ? find(input, opt.address) : input, broken = false; if (text === null) throw no('There are no settings in this text.');
    if (typeof input === 'string' && !opt.address && /^\s*https?:\/\/\S+[#?][^{\n]*[ <>"][^\n]*(&\w+=|[:,]\w)/.test(input)) { text = find(input.trim(), true) || text; broken = true; }
    const R = split(text), told = [], notes = [], tell = t => { if (!told.includes(t)) told.push(t); }, W = new Map(R.whole); let space = null, match = !!opt.match;
    if (broken) tell('There are spaces, quotation marks or < > in this link. Write + for a space and %22, %3C, %3E for the others: a link ends at the first one.');
    if (W.has('space')) { space = sizes(W.get('space')); if (!space) tell(`Space: ${q(W.get('space'))} was not understood. Write width x depth x height, like 850x400x600mm.`); }
    if (W.has('match')) { const y = yes(W.get('match')); if (y === undefined) tell(`Match: ${q(W.get('match'))} is not possible. Write yes or no.`); else match = match || y; }
    const several = R.cabs.length > 1 || W.has('stacks'), one = (c, title, lists) => { const x = cabinet(lists, title), pre = several ? `${x.st.name || title}: ` : ''; for (const t of x.told) tell(pre + t); for (const t of x.notes) notes.push(pre + t); return { st: x.st, who: x.who, name: x.st.name }; };
    if (!several) { for (const l of [R.shared, ...R.cabs.map(c => c.list)]) for (let i = l.length - 1; i >= 0; i--) { const w = key(canon(l[i][0])); if (w && w.k === 'like') { l.splice(i, 1); tell('Like: there is no other cabinet here, so it was left out.'); } }
      const c = one(null, R.cabs.length ? R.cabs[0].ref : '', R.cabs.length ? [R.shared, R.cabs[0].list] : [R.shared]); return { set: null, cabs: [c], told, notes, space }; }
    // before the first cabinet: the name of the whole, and what counts for all
    const isName = x => { const w = key(canon(x[0])); return w && w.k === 'name'; }, name = (R.shared.find(isName) || [])[1], shared = R.shared.filter(x => !isName(x));
    if (!R.cabs.length) R.cabs.push({ ref: typeof name === 'string' ? flat(name) : 'Cabinet', list: [] });
    // a printer or a maker that only one of them names is everybody's
    for (const w of ['printer', 'by']) { const is = x => { const k = key(canon(x[0])); return k && k.k === w; }; if (!shared.some(is)) { const l = R.cabs.flatMap(c => c.list.filter(is)); if (l.length && new Set(l.map(x => JSON.stringify(x[1]))).size === 1) shared.push(l[0]); } }
    if (R.cabs.length > Sets.MOST.designs) { tell(`An arrangement holds up to ${Sets.MOST.designs} different cabinets. The others were left out.`); R.cabs.length = Sets.MOST.designs; }
    // like=Screws: all settings of that one, and then its own. Its own drawers replace the others; its colors are added to the others
    const about = (x, k) => { const w = key(canon(x[0])); return !!w && w.k === k; }, nameOf = c => flat(String(c.ref || '')) || `Cabinet ${R.cabs.indexOf(c) + 1}`, called = c => canon(nameOf(c)), base = c => (c.list.filter(x => about(x, 'like')).pop() || [])[1];
    if (shared.some(x => about(x, 'like'))) { tell('Like: write it after a cabinet, with the name of another one.'); shared.splice(0, shared.length, ...shared.filter(x => !about(x, 'like'))); }
    const chain = c => {
      const lists = [], been = new Set([c]); let drawers = false;
      for (let x = c; x;) {
        let own = x.list.filter(e => !about(e, 'like') && (x === c || !about(e, 'name'))); if (drawers) own = own.filter(e => !about(e, 'drawers')); drawers = drawers || own.some(e => about(e, 'drawers')); lists.unshift(own);
        const b = base(x); if (b === undefined || b === null) break; const w = canon(flat(String(b))); let y = R.cabs.find(z => called(z) === w);
        if (!y) { const n = close(w, R.cabs.filter(z => z !== x).map(nameOf)); if (n.sure) { y = R.cabs.find(z => nameOf(z) === n.sure); tell(`Like: ${q(b)} was read as ${q(n.sure)}.`); } }
        if (!y) tell(`Like: there is no cabinet called ${q(b)}, so ${q(nameOf(c))} has only its own settings.`); else if (been.has(y)) { tell(`Like: ${q(nameOf(c))} goes round in a circle, so it stops at ${q(nameOf(x))}.`); y = null; }
        been.add(y); x = y;
      }
      const is = e => about(e, 'colors'), C = lists.flat().filter(is).map(([, v]) => { if (obj(v)) return Object.entries(v); const l = parts(String(v), ',').map(x => { const [a, ...r] = parts(x, ':'); return r.length ? [a, r.join(':')] : ['all', a]; }); return l.length > 1 && l.some(x => x[0] === 'all') ? null : l; });
      return lists.length > 1 && C.length > 1 && !C.includes(null) ? [...lists.map(l => l.filter(e => !is(e))), [['colors', Object.fromEntries(C.flat())]]] : lists;
    };
    const seen = new Set(), cabs = R.cabs.map((c, i) => { let ref = Design.plainText(flat(String(c.ref || ''))) || `Cabinet ${i + 1}`; if (seen.has(canon(ref))) { tell(`Two cabinets are called ${q(ref)}. Give each its own name, and write a name twice under stacks for two of the same.`); ref = `${ref} ${i + 1}`; } seen.add(canon(ref)); return { ref, ...one(c, ref, [shared, ...chain(c)]) }; });
    const find1 = (t, quiet) => { const c = canon(flat(String(t))), i = cabs.findIndex(x => canon(x.ref) === c); if (i >= 0) return i; const j = cabs.findIndex(x => canon(x.name) === c); if (j >= 0) return j; const n = quiet ? {} : close(c, cabs.map(x => x.ref)); if (n.sure) { tell(`Stacks: ${q(t)} was read as ${q(n.sure)}.`); return cabs.findIndex(x => x.ref === n.sure); } return -1; };
    let cols = [];
    if (W.has('stacks')) {
      const v = W.get('stacks'), raw = Array.isArray(v) ? v.slice(0, 200).map(c => Array.isArray(c) ? c.slice(0, 200) : typeof c === 'string' ? parts(c, ',') : [c]) : typeof v === 'string' ? (/[\u0001-\u0003]/.test(v) ? v : marks(v)).split(SEP[';']).map(c => c.split(SEP[',']).map(x => x.trim())) : null, lost = [], several = x => { const m = typeof x === 'string' && find1(x, true) < 0 ? /^(\d{1,2})\s*[*×]\s*(.+)$/.exec(flat(x)) : null; return m ? [m[2], Math.max(1, Math.min(Sets.MOST.high + 1, +m[1]))] : [x, 1]; };      // 3*Screws
      if (!raw) tell(`Stacks: ${q(v)} was not understood. Write the names of the cabinets: a comma goes up, a semicolon goes to the right.`);
      else cols = raw.map(c => c.filter(x => x !== '').flatMap(x0 => { const [x, n] = several(x0), i = find1(x); if (i < 0) lost.push(x); return i < 0 ? [] : Array(n).fill(i); })).filter(c => c.length);
      if (lost.length) tell(`Stacks: there is no cabinet called ${list([...new Set(lost.map(q))])}. There ${cabs.length > 1 ? 'are' : 'is'} ${list(cabs.map(c => q(c.ref)))}.`);
      const used = new Set(cols.flat()), left = cabs.map((_, i) => i).filter(i => !used.has(i)); if (cols.length && left.length) { tell(`${list(left.map(i => q(cabs[i].ref)))} ${left.length > 1 ? 'stand' : 'stands'} in no stack, so ${left.length > 1 ? 'they were' : 'it was'} put beside the others.`); for (const i of left) cols.push([i]); }
    }
    if (!cols.length) { cols = cabs.map((_, i) => [i]); if (cabs.length > 1) notes.push('Nothing is said about stacks, so the cabinets stand side by side.'); }
    const M = Sets.MOST; if (cols.length > M.cols || cols.some(c => c.length > M.high) || cols.flat().length > M.cabs) tell(`An arrangement holds up to ${M.cabs} cabinets in ${M.cols} stacks of up to ${M.high}. The others were left out.`);
    let set = Sets.tidy({ name: typeof name === 'string' || typeof name === 'number' ? flat(String(name)) : '', at: Date.now(), cabs: cabs.map(c => ({ name: c.name || c.ref, who: c.who, state: S.bare(c.st) })), cols });
    if (opt.fix !== false) { const f = S.fitAll(set); if (f) { set = f.set; tell(done('go together', f.done)); } }
    if (match) { const l = S.lookAll(set); set = l.set; if (l.done.length) notes.push(done('match', l.done)); }
    return { set, cabs: set.cabs.map(c => ({ st: { ...S.facts(c).st, name: c.name }, who: c.who, name: c.name })), told, notes, space };
  }
  // a design or an arrangement as the part of a link behind the #
  const hash = r => r.set ? 's-' + S.encode(r.set) : 'd-' + ShareCode.encode(design().forLink(r.cabs[0].st, r.cabs[0].who));
  // an ordinary link or code -> the same as read(). null: there is none in it
  // (a link of an older design: what comes out is a new one, and whoever asked has to hear that)
  const older = l => l.some(d => ShareCode.madeWith(d) < ShareCode.NOW) ? ['This link is from an earlier design. What is written here is a new cabinet with today’s design, and its parts do not fit the one that was printed. For a spare part, open the link itself on the page.'] : [];
  function open(t) {
    if (typeof t !== 'string') return null; const s = S.decode(t); if (s) return { set: s, cabs: s.cabs.map(c => ({ st: { ...S.facts(c).st, name: c.name }, who: c.who, name: c.name })), told: [], notes: older(s.cabs.map(c => c.state)), space: null };
    if (!/\bd-[0-9A-Za-z]|#i?\d{6}/.test(t)) return null; const d = ShareCode.find(t); if (!d) return null; const st = design().read(d), told = st.told || []; delete st.told; Rules.fit(design(), defs(), st); return { set: null, cabs: [{ st, who: Design.plainText(d.who || ''), name: st.name }], told, notes: older([d]), space: null };
  }

  // the settings behind a change, as somebody would write them
  function how(f, set) {
    const by = new Map(); for (const c of f.changes) { const P = Object.entries(c.params); if (!P.length || P.some(([, v]) => typeof v === 'object')) return ''; const t = P.map(([k, v]) => `${k}=${v === true ? 'yes' : v === false ? 'no' : v}`).join('&'); if (!by.has(t)) by.set(t, new Set()); for (const [a, b] of c.cells) by.get(t).add(set.cabs[set.cols[a][b]].name); }
    return ` (${[...by].map(([t, l]) => `${t} for ${set.cabs.every(c => l.has(c.name)) ? 'all' : list([...l])}`).join('; ')})`;
  }
  // ---------------------------------------------------------------- what comes out
  // the room in a drawer: [width, depth, height] mm. Height: what a bin may have in all, or from the surface that things lie on to what is over them (lib/bottoms.scad: bt_t, bt_top)
  function inside(get, d) {
    const W = get('grid_width') * 42, D = get('grid_depth') * 42; if (d.type !== 'bins' && !d.low) return [W, D, null]; if (d.low && d.bottom !== 'gridfinity') return [W, D, Drawers.lowHigh(get, d) - Bottoms.lowThick(d.slides, get('grid_width'), get('grid_depth'), get('flat_floor_thickness'), get('grid_extra_thickness'), get('covered_drawers'))]; const h = 7 * (d.u || d.low) + (get('bin_stacking_lip') ? 4.4 : 0); if (d.bottom === 'gridfinity') return [W, D, h];
    const ge = get('grid_extra_thickness'), skirt = get('covered_drawers') ? 1.4 : 0, plate = Math.min(Math.max(4.6, Math.ceil(get('flat_floor_thickness') / 0.2 - 0.01) * 0.2), 4.65 + ge + skirt - 1.2); return [W, D, h + ge + skirt - plate];
  }
  const box = ([w, d, h]) => ({ width: round(w), depth: round(d), ...(h === null || h === undefined ? {} : { height: round(h) }) });
  function facts(c) {
    const st = c.st, get = Rules.valueOf(design(), st), L = Drawers.list(get), o = Rules.outside(get), X = Experimental.used(get, st.join, Printers.get(st.bed) ? Fit.BEDS[st.bed].name : '', st), F = Experimental.FEATURES;
    return { name: c.name || '', ...(get('only_bins') ? { only_bins: true, bins: get('own_drawer_things').map(q => Things.title(q)) } : {}), printer: st.chosen ? printerName(st.bed) : null, prints: Rules.prints(get, st.bed), width: get('grid_width'), depth: get('grid_depth'), use: st.use, weight: nice(st.load), lock: get('drawer_lock') !== 'none', carry_handle: !!get('carry_handle'), covered_drawers: !!get('covered_drawers'), rounded_edges: !!get('safe_edges'), feet: get('feet') ? { printed: 'rubber, printed with the bottom', push_in: 'rubber, pushed in', solid: 'solid' }[get('feet_style')] : 'none',
      colors: Object.fromEntries([['cabinet', 'cabinet'], ['drawers', 'drawer'], ['labels', 'label']].map(([n, g]) => [n, Filaments.get(Paint.groupFilament(st.paint, g, 'body', st.bed)).label])), size_mm: { ...box(o), depth_without_handles: round(o[1] - Rules.pull(get, L)) },
      experimental: X.map(x => x.name), drawers: get('only_bins') ? [] : L.map((d, k) => {
        const lanes = d.lane ? Drawers.lanes(d, get('grid_width')) : null, shape = d.bottom === 'dividers' ? Bottoms.shape(d.layout.length ? d.layout : Bottoms.usual(get('grid_width'), get('grid_depth')), get('grid_width') * 42, get('grid_depth') * 42) : null, grid = d.bottom === 'gridfinity', kg = Fit.LOADS[st.load].kg;
        return { place: k + 1, label: get('label_holder') ? d.text : '', kind: d.low ? 'low' : { bins: 'ordinary', thin: 'thin', slim: 'slim' }[d.type], sliders: d.slides === 'sliders', units: d.low || (d.type === 'bins' ? d.u : null), columns: grid ? get('grid_width') : null, rows: grid ? get('grid_depth') : null, inside_mm: box(inside(get, d)), bottom: d.bottom === 'dividers' ? 'compartments' : BOTTOM_NAMES[d.bottom], ...(d.things.length ? { bins: d.things.map(q => Things.title(q)) } : {}),
          compartments: shape ? shape.rooms : null, lanes, thickest_mm: d.lane ? Bottoms.LANES[d.lane].d : null, handle: d.type === 'bins' ? HANDLE_NAMES[d.pull] : null, max_kg: d.low ? Math.min(kg, Fit.lowMost(d, get('grid_width'), get('grid_depth'))) : d.type !== 'bins' ? null : d.slides === 'simple' ? Math.min(kg, 3) : kg,
          experimental: X.filter(x => x.k !== 'join' && F[x.k].used({ get, join: false, drawers: [d] }) && !F[x.k].used({ get, join: false, drawers: [] })).map(x => x.name) }; }) };
  }
  // -> the answer of tools/cabinet.js --json. input: plain settings, or an ordinary link
  function check(input, opt = {}) {
    const plainly = typeof input !== 'string' || find(input) !== null; let r = plainly ? null : open(input); const link = !!r;
    if (r && (opt.fix || opt.match) && r.set) { const f = opt.fix ? S.fitAll(r.set) : null; if (f) { r.set = f.set; r.told.push(done('go together', f.done)); } if (opt.match) { const l = S.lookAll(r.set); r.set = l.set; if (l.done.length) r.told.push(done('match', l.done)); } r.cabs = r.set.cabs.map(c => ({ st: { ...S.facts(c).st, name: c.name }, who: c.who, name: c.name })); }
    if (!r) r = read(input, opt);
    const problems = [], warnings = [], notes = [...r.notes], fixes = [], C = r.cabs.map(c => ({ ...facts(c), count: 1, link: `${at()}#d-${ShareCode.encode(design().forLink(c.st, c.who))}` })); let size = C[0].size_mm, stacks = null, keys = null;
    if (r.set) {
      const b = S.board(r.set), flatCols = r.set.cols.flat(), again = new Map(); stacks = r.set.cols.map(c => c.map(i => r.set.cabs[i].name)); C.forEach((c, i) => { c.count = flatCols.filter(x => x === i).length; });
      for (const i of b.issues) { const t = Sets.told(i.text, i.cells, r.set); if (i.level === 'warn') { again.set(i.code, (again.get(i.code) || 0) + 1); if (again.get(i.code) > 2) continue; } (i.level === 'bad' ? problems : i.level === 'warn' ? warnings : notes).push(t + (i.code === 'size' ? ' (In stacks, a comma goes up and a semicolon goes to the right.)' : '')); if (i.level !== 'info') for (const f of (i.fixes || []).slice(0, i.level === 'bad' ? 9 : 1)) fixes.push(Sets.told(f.text, i.cells, r.set) + how(f, r.set)); }
      const other = [...again.values()].reduce((n, k) => n + Math.max(0, k - 2), 0); if (other) warnings.push(`The same is so at ${many(other, 'other place')}.`);
      const out = Math.max(...r.cabs.map(c => Rules.pull(Rules.valueOf(design(), c.st)))); size = { ...box([b.size[0], b.size[1] + out, b.size[2]]), depth_without_handles: round(b.size[1]) }; keys = (b.keys.sbs_key || 0) + (b.keys.sbs_tall_key || 0); if (keys && Experimental.is('join')) notes.push(`${many(keys, 'small key')} join${keys === 1 ? 's' : ''} neighbors. They are not test-printed yet.`);
    }
    let tooBig = false; if (r.space) ['width', 'depth', 'height'].forEach((k, i) => { const m = r.space[i]; if (m !== undefined && size[k] > m + 0.05) tooBig = true, problems.push(`The ${k} is ${Math.round(size[k])} mm. That is ${Math.max(1, Math.round(size[k] - m))} mm more than the space of ${round(m)} mm.${k === 'depth' && size.depth_without_handles <= m ? ` Only the handles stand out: without them it is ${Math.round(size.depth_without_handles)} mm.` : ''}`); });
    if (r.space && !tooBig) notes.push('It fits into the space.');
    C.forEach(c => { if (!c.prints) problems.push(`${c.name || 'The cabinet'} is too big for ${c.printer ? `the ${c.printer}` : 'every printer in the list'}.`); });
    const xp = [...new Set(C.flatMap(c => c.experimental))]; if (xp.length) notes.push(`Not test-printed yet: ${list(xp.map(x => x[0].toLowerCase() + x.slice(1)))}.`);
    for (const w of Object.values(Experimental.FEATURES).filter(f => f.wait && xp.includes(f.name))) warnings.push(w.wait);
    const h = hash(r); return { ok: !problems.length && !(r.told.length && !link), name: r.set ? r.set.name : C[0].name, link: `${at()}#${h}`, plain_link: `${at()}#${text(write(r))}`, changed: r.told, problems, warnings, notes, fixes: [...new Set(fixes)], size_mm: size, ...(r.space ? { space_mm: box([r.space[0] || 0, r.space[1] || 0, r.space[2] || null]) } : {}), ...(keys === null ? {} : { joining_keys: keys }), cabinets: C, stacks };
  }

  // ---------------------------------------------------------------- back to plain settings
  const colorName = (c, st) => { const f = Filaments.get(c); if (Filaments.other(st.bed) || f.brand !== undefined) { const b = filament(f.label, f.family === 'TPU', st.bed); return b && b.code === c && !b.said ? f.label : c; } return Object.keys(Filaments.COLORS).filter(x => Filaments.get(x).label === f.label).length > 1 ? c : f.label; };
  function writeOne(c, bare) {
    const st = c.st, get = Rules.valueOf(design(), st), L = Drawers.list(get), P = st.params, o = {}, done = ['grid_width', 'grid_depth', 'num_drawers', 'bin_units', 'drawer_bin_units', 'label_texts', 'drawer_bottom', 'drawer_bottoms', 'divider_layouts', 'drawer_slides', 'drawer_slides_each', 'handle_style', 'handle_style_each'], q0 = st.paint;
    if (c.name && !bare) o.name = c.name; if (c.who) o.by = c.who; if (st.chosen) o.printer = (Printers.get(st.bed) || {}).own ? st.bed : printerName(st.bed).split(' / ').pop(); if (st.use !== 'workshop') o.use = st.use; if (st.load !== 'medium') o.weight = nice(st.load); o.width = get('grid_width'); o.depth = get('grid_depth');
    const usual = get('handle_style'); if ('handle_style' in P) o.handle = HANDLE_NAMES[usual];
    o.drawers = L.map((d, k) => { const x = { height: d.low ? d.v : d.type === 'thin' ? 'thin' : d.type === 'slim' ? 'slim' : d.u }, f = q0.piece[Paint.front(k)] || {}; if (d.text) x.label = d.text; if (d.bottom !== (d.type === 'bins' || d.low ? 'gridfinity' : laneOf(d.text, d.type === 'thin') || 'pencils')) x.bottom = d.bottom === 'dividers' ? d.layout.length ? layoutText(d.layout) : 'compartments' : BOTTOM_NAMES[d.bottom];
      if (d.v !== Drawers.SLIM && d.slides !== (d.type === 'thin' && !d.low ? 'simple' : 'sliders')) x.sliders = d.slides === 'sliders'; if (d.type === 'bins' && d.wish !== usual) x.handle = HANDLE_NAMES[d.wish]; if (f.body) x.color = colorName(f.body, st); if (f.text) x.text_color = colorName(f.text, st); { const h = { apart: 'handles', case: 'handles', front: 'pull' }[Drawers.grip(d)] || Drawers.held(get, d) && 'one_pull', c = h && (q0.piece[Paint.each(h, k)] || {}).body; if (c) x.handle_color = colorName(c, st); } if (d.things.length) x.bins = BinWords.say(d.things, Things.drawer(get, k, d), get('bin_label_style')); return Object.keys(x).length === 1 ? x.height : x; });
    for (const [k, n] of [['drawer_lock', 'lock'], ['carry_handle', 'carry_handle'], ['covered_drawers', 'covered'], ['safe_edges', 'rounded'], ['label_holder', 'labels']]) if (k in P) { o[n] = k === 'drawer_lock' ? P[k] !== 'none' : P[k]; done.push(k); }
    if ('floor_base' in P) { o.stands = { none: 'table', low: 'floor', high: 'floor high' }[P.floor_base]; done.push('floor_base'); }
    if (st.use === 'carry') { if (!('lock' in o) && get('drawer_lock') === 'none') o.lock = false; if (!('carry_handle' in o) && !get('carry_handle')) o.carry_handle = false; }
    if (st.join) o.joining_keys = true; done.push('drawer_things');
    if (get('only_bins')) {      // (the cabinet that is not made is only said if it is another one than the first)
      const usual = design().look({ ...st, params: { only_bins: true } }); for (const [k, n] of [['grid_width', 'width'], ['grid_depth', 'depth']]) if (get(k) === usual(k)) delete o[n]; if (same(o.drawers, [6, 6, 6])) delete o.drawers;
      const inner = ['width', 'depth', 'height'].map(k => get('own_drawer_inside_' + k)), trueSize = inner[0] && inner[1] && Things.squaresIn(inner[0]) === get('own_drawer_width') && Things.squaresIn(inner[1]) === get('own_drawer_depth');
      o.own_drawer = trueSize ? inner.filter(x => x > 0).join('x') + 'mm' : `${get('own_drawer_width')}x${get('own_drawer_depth')}`; if (trueSize) done.push('own_drawer_inside_width', 'own_drawer_inside_depth', 'own_drawer_inside_height'); if ('own_drawer_spare' in P) { o.own_drawer_space = get('own_drawer_spare'); done.push('own_drawer_spare'); } if (get('own_drawer_things').length) o.bins = BinWords.say(get('own_drawer_things'), Things.drawer(get, 0), get('bin_label_style')); done.push('only_bins', 'own_drawer_width', 'own_drawer_depth', 'own_drawer_things'); }
    for (const [k, v] of Object.entries(P)) if (!done.includes(k) && def(k) && Labels.of(def(k)).group !== 'view') o[k] = k === 'simple_drawer_build' ? get(k) : v;
    const col = {}, G = { drawer: 'drawers', slider: 'sliders', label: 'labels', lock_bar: 'lock bar', lock_portal: 'lock frame', ch_dowel: 'handle pins', carry_handle: 'carry handle', joining: 'joining keys', all: '', pull: 'handles on the fronts', handles: q0.body.handles && q0.body.handles === q0.body.pull ? 'handles' : 'fold-out handles' }, g1 = k => G[k] ?? k;
    for (const [w, t] of [['body', ''], ['text', 'text'], ['use', 'symbols']]) for (const [k, v] of Object.entries(q0[w] || {})) if (!(w === 'body' && k === 'pull' && v === q0.body.handles)) col[`${g1(k)} ${t}`.trim()] = colorName(v, st);
    for (const [k, p] of Object.entries(q0.piece || {})) for (const [w, v] of Object.entries(p)) if (!(/^drawer_face_\d+$/.test(k) && w !== 'use') && !L.some((d, n) => k === Paint.each({ apart: 'handles', case: 'handles', front: 'pull' }[Drawers.grip(d)] || Drawers.held(get, d) && 'one_pull', n))) col[`${k === 'drawer_face' ? 'fronts' : Paint.piece(k).name}${{ body: '', text: ' text', use: ' symbols' }[w]}`] = colorName(v, st);
    if (Object.keys(col).length) o.colors = col; return o;
  }
  // r: from read() or open()
  function write(r) {
    if (!r.set) return writeOne(r.cabs[0]); const o = r.set.name ? { name: r.set.name } : {}, names = [], used = new Map();
    const C = r.cabs.map((c, i) => { let n = c.name || `Cabinet ${i + 1}`; while (names.some(x => canon(x) === canon(n))) { const k = (used.get(c.name) || 1) + 1; used.set(c.name, k); n = `${c.name} ${k}`; } names.push(n); const x = writeOne(c, true); return n === c.name ? x : { name: c.name, ...x }; });
    for (const k of ['by', 'printer', 'use', 'weight', 'width', 'depth', 'handle', 'colors']) if (C.length > 1 && C.every(c => k in c && same(c[k], C[0][k]))) { o[k] = C[0][k]; for (const c of C) delete c[k]; }
    // like: the one before that spares the most. It gives all its settings, so it must have none that this one does not have
    const long = x => text(x).length, brief = C.map((c, i) => {
      let best = c; for (let j = 0; j < i; j++) {
        const b = C[j], x = { ...(c.name ? { name: c.name } : {}), like: names[j] }; if (Object.keys(b).some(k => k !== 'name' && !(k in c)) || (b.colors && Object.keys(b.colors).some(k => !(k in c.colors)))) continue;
        for (const [k, v] of Object.entries(c)) if (k === 'colors' && b.colors) { const l = Object.entries(v).filter(([g, f]) => b.colors[g] !== f); if (l.length) x.colors = Object.fromEntries(l); } else if (k !== 'name' && !same(v, b[k])) x[k] = v;
        if (long(x) + 8 < long(best)) best = x;
      } return best;
    });
    o.cabinets = Object.fromEntries(brief.map((c, i) => [names[i], c])); o.stacks = r.set.cols.map(c => c.map(i => names[i])); return o;
  }
  // plain settings as the part of a link behind the #. (With one separator that is not encoded, the encoded ones are part of the names: that is what single ; and : at the end are for)
  function text(o) {
    const esc = t => encodeURIComponent(String(t)).replace(/%20/g, '+').replace(/[!'()*~]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()), val = v => v === true ? 'yes' : v === false ? 'no' : Array.isArray(v) && v.some(Array.isArray) ? esc(JSON.stringify(v)) : Array.isArray(v) ? v.map(esc).join(',') : esc(v);
    const bin = b => typeof b === 'string' ? esc(b).replace(/%3D/g, '=').replace(/%2A/g, '*') : esc(JSON.stringify(b));       // (= and * can stay)
    const dr = d => { if (!obj(d)) return esc(d); const x = [esc(d.height ?? 6), esc(d.label || '')]; if (d.bottom !== undefined) x.push(esc(typeof d.bottom === 'string' ? d.bottom : layoutText(layout(d.bottom) || [1, 1, '']))); if (d.sliders !== undefined) x.push(d.sliders ? 'sliders' : 'no+sliders'); if (d.handle) x.push(`handle=${esc(d.handle)}`); if (d.color) x.push(`color=${esc(d.color)}`); if (d.text_color) x.push(`text+color=${esc(d.text_color)}`); if (d.handle_color) x.push(`handle+color=${esc(d.handle_color)}`); if (d.bins) x.push(...d.bins.map(b => (typeof b === 'string' && get0(BOTTOMS, canon(b)) ? 'bins=' : '') + bin(b))); while (x[x.length - 1] === '') x.pop(); return x.join(':'); };
    const pair = ([k, v]) => { if (k === 'drawers') { if (!Array.isArray(v)) return `drawers=${val(v)}`; const l = v.map(dr); return `drawers=${l.join(',')}${l.length === 1 && !l[0].includes(':') ? ':' : ''}`; } if (k === 'colors' && obj(v)) return `colors=${Object.entries(v).map(([a, b]) => `${esc(a)}:${esc(b)}`).join(',')}`; if (k === 'bins') { const l = v.map(bin); return `bins=${v.every(b => typeof b === 'string') && (l.length > 1 || !/%(2C|3A|3B)/.test(l[0])) ? l.join(',') : esc(JSON.stringify(v))}`; } return `${k}=${val(v)}`; };
    const { cabinets, stacks, ...rest } = o, out = Object.entries(rest).map(pair); if (cabinets) for (const [n, c] of Object.entries(cabinets)) out.push(`cabinet=${esc(n)}`, ...Object.entries(c).map(pair)); if (stacks) out.push(`stacks=${stacks.map(c => c.map(esc).join(',')).join(';')}${stacks.length === 1 && stacks[0].length === 1 ? ';' : ''}`); return out.join('&');
  }

  // ---------------------------------------------------------------- what is possible on a printer, without a design. v: plain settings (printer, weight, lock, ...)
  function possible(input) {
    const S0 = split(typeof input === 'string' ? find(input, true) || '' : input), c = cabinet([S0.shared], ''), bed = Fit.BEDS[c.st.bed], out = [];
    const get = (w, d, more) => { const st = { ...c.st, params: { ...c.asked.params, grid_width: w, grid_depth: d, num_drawers: 1, bin_units: 6, drawer_bin_units: [], drawer_bottoms: [], divider_layouts: [], drawer_slides_each: [], handle_style_each: [], ...more } }; return Rules.valueOf(design(), st); };
    for (let w = 1; w <= 8; w++) for (let d = 2; d <= 8; d++) {
      const Q = c.asked.params, bar = Q.drawer_lock && Q.drawer_lock !== 'none'; if (bar && w < 3 || Q.carry_handle && w < 4) continue;       // (they need that much)
      const g = get(w, d), z = Fit.sizes(g, w, d, 1, 4); if (!Fit.fits(bed, z.panel) || Fit.limits(bed, g).width < w || Fit.limits(bed, g).depth < d) continue; const panels = 2 * (g('panel_thickness') || g('wall_thickness')), foot = g('feet') ? g('foot_protrude') : 0;
      let h = 0; for (let x = 60; x <= 420; x = round(x + 0.1)) if (Fit.fits(bed, [z.back[0], x]) && Fit.fits(bed, [x - 0.6, z.side[1]])) h = x; if (!h) continue; const o = Rules.outside(g), cov = get(w, d, { covered_drawers: true }), cl = Fit.limits(bed, cov), covered = cl.width >= w && cl.depth >= d, low = Fit.limits(bed, get(w, d, { bin_units: 4 })).drawers;
      out.push({ width: w, depth: d, size_mm: { ...box([o[0], o[1]]), depth_without_handles: round(o[1] - Rules.pull(g)) }, drawer_inside_mm: box([w * 42, d * 42]), most_height_mm: round(h + foot), most_drawers_of_4: low, ordinary_adds_mm: { open: round(Drawers.binPitch(g, 0), 2), covered: round(Drawers.binPitch(cov, 0), 2) }, fixed_mm: { open: round(panels + foot, 2), covered: round(panels + foot + cov('cover_gap'), 2) }, covered_drawers: covered, thin_drawers: covered && w >= Drawers.NEEDS.width && w <= Drawers.NEEDS.most && d >= Drawers.NEEDS.depth && Fit.limits(bed, get(w, d, { num_drawers: 2, drawer_bin_units: [4, Drawers.ONE] })).depth >= d });
    }
    const gap = get(4, 4, { covered_drawers: true })('cover_gap');
    return { printer: c.st.chosen ? printerName(c.st.bed) : null, bed_mm: { width: bed.w, depth: bed.d }, weight: nice(c.st.load), max_kg: Fit.LOADS[c.st.load].kg, changed: c.asked.told, notes: c.notes.filter(t => !/number of drawers/.test(t)), sizes: out, drawers: {
      ordinary: { heights: `${Rules.lowest(get(4, 4))} to 20`, adds_mm: '7 x height + ordinary_adds_mm of the size', inside_height_mm: `7 x height${get(4, 4)('bin_stacking_lip') ? ' + 4.4' : ''}`, max_kg_without_sliders: 3 },
      slim: { adds_mm: { open: round(23.2 + get(4, 4)('drawer_face_clearance'), 1), covered: round(23.2 + gap, 1) }, highest_or_lowest_adds_mm: 3, sliders: true, needs: `a width of ${Drawers.LOW_WIDTH} or more`, takes: Object.fromEntries(Drawers.SLIMS.map(k => [BOTTOM_NAMES[k], { thickest_mm: Bottoms.LANES[k].d }])) },
      low: { units: [2, 3], write: Drawers.LOW, holds: 'Gridfinity bins of 2 or 3 units; the floor of the drawer above is their lid', experimental: true, adds_mm: { with_sliders: [2, 3].map(low => round(Drawers.lowHigh(get(4, 4), { low, type: 'slim' }) + gap, 1)), without_sliders: [2, 3].map(low => round(Drawers.lowHigh(get(4, 4), { low, type: 'thin' }) + gap, 1)) }, needs: `with sliders a width of ${Drawers.LOW_WIDTH} or more; without them the same as thin drawers` },
      thin: { needs: `covered drawers, width ${Drawers.NEEDS.width} to ${Drawers.NEEDS.most}, depth ${Drawers.NEEDS.depth} or more, and an ordinary drawer unless there are many`, takes: Object.fromEntries(Object.keys(Drawers.THIN).map(k => [BOTTOM_NAMES[k], { thickest_mm: Bottoms.LANES[k].d, adds_mm: round(Drawers.THIN[k].h + gap, 1) }])) } },
      how: 'outside height = fixed_mm + what every drawer adds. The lowest and the highest drawer and neighbors of different kinds can add up to 3 mm more, so check the design in the end.' };
  }
  // for the page: a text with plain settings as an ordinary link. null: there are none in it. -> { hash: '#d-...' | '#s-...' | '', told, why }
  function compact(t, isAddress) { let b; try { b = find(t, isAddress); if (b === null) return null; const r = read(b, { address: isAddress }); return { hash: '#' + hash(r), told: [...r.told, ...(r.space ? check(b).problems.filter(p => /than the space/.test(p)) : [])] }; } catch (e) { if (!e.plain) console.error(e); return { hash: '', told: [], why: e.plain ? e.message : 'The settings in this link do not work together.' }; } }
  return { find, read, open, check, write, text, hash, compact, possible, sets: S };
}
Object.assign(Plain, { KEYS, WHOLE, DRAWER, BOTTOM_NAMES, HANDLE_NAMES, LONGEST, canon, filament, layout, printerName });
if (node) { module.exports = Plain; return; }
root.Plain = Plain({ design: () => root.gfd.design, defs: () => root.gfd.params, looks: () => root.Looks, address: () => root.Host.address });
})(typeof self !== 'undefined' ? self : this);
