// Random bins for check_bins.py: node bins_cases.mjs HOW_MANY [SEED] > cases.json. KINDS=lanes,scissors: only these. Every kind in turn, answers over the whole range that the page allows
import { createRequire } from 'node:module';
const B = createRequire(import.meta.url)('../configurator/bins_layout.js'), n = +process.argv[2] || 500; let s = +process.argv[3] || 1;
const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, num = (a, b, step = 1) => a + step * Math.floor(rnd() * ((b - a) / step + 1)), pick = l => l[Math.floor(rnd() * l.length)], fix = x => +x.toFixed(3), some = (l, least) => { const o = l.filter(() => rnd() < 0.6); return o.length < least ? l.slice(0, least) : o; }, words = ['Screws', 'Nuts', 'AA', 'spoon|Spoons', 'star|', 'M3 x 12', 'M6', 'M8', '', 'Very long name of a thing', 'gäéß'];
const MAKE = {
  plain: () => [['nx', num(1, 4)], ['ny', num(1, 3)], ['curve', pick([0, 17, 25])], ['ledge', num(0, 1)], ['pour', num(0, 1)], ['thread', pick([0, 0, 2, 2.5, 3, 4, 5, 6, 8])], ['sample', num(0, 1)], ['rise', num(0, 1)], ...(rnd() < 0.4 ? [['sizes', some([5, 7, 8, 12, 14, 20, 25, 35, 40], 1)]] : []), ...(rnd() < 0.2 ? [['join', [[0, 0, 1, 0]]]] : [])], parts: () => [['nx', num(1, 3)], ['ny', num(1, 3)], ['round', num(6, 30)], ['ledge', num(0, 1)], ['pour', num(0, 1)], ['waves', num(0, 1)], ['sample', num(0, 1)], ['thread', pick([0, 0, 0, 2, 3, 5])], ['rise', num(0, 1)], ['deep', num(0, 1)], ['whole', pick([0, 0, 1, 2])]],
  drills: () => [['sizes', some([13, 12, 11, 10, 9.5, 9, 8, 7, 6.5, 6, 5.5, 5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1], 1)], ['what', num(0, 5)], ['longest', rnd() < 0.3 ? num(60, 250) : 0]],
  pens: () => [['count', num(1, 14)], ['d', num(5, 40, 0.5)], ['length', num(60, 320)], ['head', pick([0, 0, num(8, 45)])]],
  scissors: () => [['items', Array.from({ length: num(1, 3) }, () => [pick(words), num(1, 2), num(90, 300), num(40, 110), num(6, 22), 0])]],
  lanes: () => [['items', Array.from({ length: num(1, 5) }, () => [pick(words), num(1, 12), num(90, 300), num(12, 95), num(4, 25), num(2, 6)])], ['dip', num(0, 1)], ['lift', num(0, 1)], ['people', pick([0, 0, 4, 12])], ['longest', pick([0, 0, 200, 300])], ['handle', pick([0, 0, 6, 13])], ['drawer', pick([0, 0, 5, 7])]],
  tools: () => { const l = num(100, 310); return [['count', num(1, 8)], ['handle', num(8, 40)], ['length', l], ['shortest', Math.max(80, l - num(0, 90))], ['way', pick(['round', 'edge'])], ['high', num(30, 70)]]; },
  wrenches: () => [['sizes', some([24, 22, 19, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6], 2)], ['way', pick(['edge', 'edge', 'flat'])], ['make', pick(['usual', 'ratchet', 'long', 'longratchet', 'short'])]],
  knives: () => { const l = num(180, 315); return [['count', num(1, 7)], ['length', l], ['shortest', Math.max(180, l - num(0, 100))], ['handle', num(12, 26)], ['blade', num(25, 65)], ['lean', pick([0, 0, 25, 38])], ['hand', num(0, 1)]]; },
  hexkeys: () => [['sizes', some([10, 8, 7, 6, 5, 4, 3, 2.5, 2, 1.5], 3)], ['arm', num(0, 2)], ['up', num(0, 2)], ['sleeve', num(0, 2)], ['close', num(0, 1)]],
  grooves: () => rnd() < 0.5 ? [['sizes', some([13, 12, 10, 9, 8, 7, 6.5, 6, 5.5, 5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1], 3)]] : [['count', num(2, 14)], ['d', num(6, 22, 0.5)], ['length', num(60, 200)]],
  sizes: () => rnd() < 0.7 ? [['drive', pick([0.25, 0.375, 0.5])], ['sizes', some(pick([[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 19, 21, 24], [4, 5, 5.5, 6, 7, 8, 10, 13], [4.763, 6.35, 7.938, 9.525, 11.113, 12.7, 15.875, 19.05]]), 2)], ['post', num(0, 2)], ['deep', num(0, 3)], ['bar', pick([0, 0, 155])], ['neck', num(0, 1)]] : [['items', Array.from({ length: num(1, 9) }, (_, i) => [pick(['A', 'B 2', '10.5']), num(5, 40, 0.5), num(15, 80), pick([0, 4, 6])])]],
  rounds: () => [['d', num(5, 60, 0.5)], ['high', num(15, 120)], ['count', num(1, 24)], ['sides', pick([0, 0, 4, 6])], ['way', pick(['stand', 'lie', 'auto'])], ['gap', num(1.4, 4, 0.2)], ['room', pick([0, 1, 1])], ['each', pick([0, 0, 1])], ['cap', pick([0, 0, 15])]],
  upright: () => [['wide', num(11, 120)], ['high', num(15, 130)], ['thick', num(1, 40, 0.5)], ['count', num(1, 12)], ['lean', pick([0, 10, 15])], ['way', pick(['stand', 'lie', 'flat', 'auto', 'auto', 'auto'])]],
  rolls: () => [['d', num(20, 110)], ['wide', num(8, 50)], ['count', num(1, 9)], ['way', pick(['auto', 'auto', 'stand', 'flat', 'pile'])], ['core', pick([0, 0, 14, 25, 30])], ['ends', num(0, 1)], ['narrow', pick([0, 0, num(1, 4)])], ['thin', pick([0, 0, num(8, 30)])]],
  trace: () => [['shapes', Array.from({ length: num(1, 6) }, () => pick([() => ['rect', num(10, 90), num(10, 150), num(4, 25), pick(words)], () => ['profile', [[0, 60, 36], [30, 60, 36], [38, 30, 15], [80, 30, 15], [84, 14, 4], [num(120, 180), 14, 4]], num(4, 40)], () => ['round', num(8, 70), num(4, 25)], () => ['profile', [[0, num(10, 30)], [60, num(10, 30)], [80, 10], [150, 10]], num(5, 20), 'Tool']])())], ['fingers', num(0, 1)]],
};
const out = [];
for (let i = 0; out.length < n && i < 40 * n; i++) {
  const kinds = process.env.KINDS ? process.env.KINDS.split(',') : B.kinds, kind = kinds[out.length % kinds.length],      // (KINDS=plain,rolls: only these)
    P = [...MAKE[kind](), ['labels', Array.from({ length: 6 }, () => pick(words))], ...(rnd() < 0.15 ? [['strip', 0]] : []), ...(rnd() < 0.1 ? [['play', 0.3]] : []), ...(rnd() < 0.3 ? [['light', num(0, 1)]] : [])].map(([k, v]) => [k, typeof v === 'number' ? fix(v) : v]);
  const style = pick(['raised', 'raised', 'engraved', 'color', 'none', 'click']), lip = rnd() < 0.2, low = kind === 'rolls' && rnd() < 0.6 ? num(4, 14) : kind === 'upright' && rnd() < 0.7 ? num(2, 14) : 0;
  let [w, d] = B.least(kind, B.answers(kind, P, style, lip), low ? B.high(kind, B.answers(kind, P, style, lip), low) : 200); if (!w) continue;                    // too big for 8 x 8 squares
  if (rnd() < 0.3) { w = Math.min(8, w + num(0, 1)); d = Math.min(8, d + num(0, 1)); }
  const u = kind === 'plain' || kind === 'parts' ? num(2, 10) : low, edge = Array.from({ length: 4 }, () => rnd() < 0.5 ? 1.5 : 0);
  out.push({ kind, P, w, d, u, style, lip, edge, plan: B.plan(kind, B.answers(kind, P, style, lip), B.room(w, d), ['rolls', 'drills'].includes(kind) && u ? B.high(kind, B.answers(kind, P, style, lip), u) : u ? u * 7 - 5.8 : kind === 'plain' ? 22.2 : 200) });
}
console.log(JSON.stringify(out));
