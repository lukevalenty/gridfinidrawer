// Things that do not belong into an open bin, and what is better for them. One list for the search for bins, the words on bins, designs in words and the skill for photos.
//   Careful.of(text) -> null or { id, never, say }: the most dangerous thing the words name. never: no bin at all. Careful.all(text): every one of them.
// The words have to name the thing itself: "clothespins", "pin headers", "needle files" and "coin cell holders" are nothing to worry about. Tests: tests/careful_test.js
(function (root) {
'use strict';
const SIZE = '(?:10|11|12|14|16|20|23|24|27|30|32)\\d\\d';                                       // CR2032: 20 mm across, 3.2 high. CR123A, CR14250 and CR2 are no coins, LR6 is an AA battery
const WATCH = '(?:9|4[1-8]|5[4-9]|6[03-9]|70|[4-9][0-9]{2}|1[01][0-9]{2})';
const COIN = [
  /(?<!\w)(?:coin|button|watch|hearing aid|key ?fob)(?: type| style)? ?(?:cell|batter(?:y|ie))s?(?! ?(?:holder|socket|tester|charger|opener|clip|cover|door|tool)s?\b)\b/,
  /\b(?:cell|batter(?:y|ie))s?,? \(?(?:coin|button|for (?:my |the |a )?(?:watch(?:es)?|hearing aids?))\b/, /\bknopf(?:zell|batteri)/,
  new RegExp(`\\b(?:cr|br|dl|ecr|lir|vl) ?${SIZE}[a-z]{0,3}\\b(?! ?(?:holder|socket|charger)s?\\b)`), /\bml(?:2032|2020|2016|2430|1220|621|614|414)\b/,
  new RegExp(`\\b(?:(?:lr|sr) ?${WATCH}(?:sw|w|h|f|l)?|l ?(?:736|1131|1142|1144|1154)[fc]?)\\b(?! ?(?:holder|socket)s?\\b)`), /\bag ?(?:0?[1-9]|1[0-3])\b(?! ?(?:g|gr|oz|mm|awg)\b)/, /\bpr ?(?:41|44|48|70|536)\b/, /\b(?:a76|lr1154|sg13|sr44sw)\b/,
  /\b(?:3(?:0[139]|1[5-9]|2[19]|3[5-9]|4[16]|57|6[124]|7[0137]|79|8[146]|89|9[0-79])|2032|2025|2016|2450|2430|1632|1620|1616|1220|1216) ?(?:watch |lithium )?(?:cell|batter(?:y|ie))s?\b/, /\bsize (?:10|13|312|675) ?(?:cell|batter(?:y|ie))s?\b/ ];
const POINT = 'a|an|the|my|our|of|for|some|any|loose|small|tiny|little|big|large|long|short|thin|fine|sharp|old|new|used|spare|extra|assorted|mixed|colou?red|metal|steel|brass|glass|plastic|various|misc|box|pack|other|more|with|heads?|round|flat|\\d+(?:[.,x]\\d+)*|mm|cm|inch(?:es)?|pcs|pieces';
const alone = (word, text) => text.split(/[,;:&+|()\n]|\b(?:and|or)\b/).some(s => s.replace(new RegExp(`\\b(?:${POINT})\\b`, 'g'), ' ').trim() === word);
const LIST = [
  { id: 'coin battery', never: true, say: 'Coin batteries do not go into an open bin. A small child can swallow one, and it can burn their throat within two hours. Keep them in their child-resistant pack, locked away.', is: t => COIN.some(r => r.test(t)) },
  { id: 'medicine', say: 'Medicines stay in their own pack with the leaflet, locked away where children cannot reach them. A bin is no safe place for them.',
    is: t => /\b(?:medicines?|medications?|meds|painkillers?|pain killers?|ibuprofen|paracetamol|acetaminophen|aspirin|tylenol|advil|antibiotics?|antidepressants?|opioids?|iron (?:pills|tablets|supplements)|sleeping (?:pills|tablets)|(?:headache|pain|allergy|prescription|vitamin|medicine) (?:pills|tablets|drugs))\b(?! ?(?:balls?|cups?|spoons?|droppers?|box(?:es)?|labels?))/.test(t) || alone('pills', t) || alone('prescriptions', t) || /\bmedikamente?\b/.test(t) },
  { id: 'magnet', say: 'Small strong magnets are dangerous to swallow: two of them can clamp together inside the body. Keep them in a box that closes, out of the reach of children.',
    is: t => /\b(?:neodymium|rare earth|ndfeb|magnetic (?:balls?|beads|spheres?|cubes?)|buckyballs)\b/.test(t) || /(?<!\b(?:fridge|refrigerator|kitchen|whiteboard|white board|souvenir|letter|horseshoe|speaker|welding|lifting|pick ?up|cow|photo|curtain|car|flexible|planner|calendar|big|large) )\bmagnets\b/.test(t) },
  { id: 'medical needle', say: 'Needles and lancets for medicine stay in their pack, locked away. Used ones go into a sharps container, never into a bin.',
    is: t => /\b(?:lancets?|(?:insulin|hypodermic|syringe|injection|pen|acupuncture|tattoo) needles?|insulin (?:pens?|syringes?))\b(?! ?(?:case|box)\b)/.test(t) },
  { id: 'blade', say: 'Loose blades cut the finger that looks for them. Keep them in their dispenser or a case that closes. Used ones go into a blade bank or a closed tin.',
    is: t => /\b(?:razor|scalpel|utility(?: knife)?|snap ?off|break ?off|hobby(?: knife)?|x ?acto|craft(?: knife)?|stanley(?: knife)?|rotary(?: cutter)?|box cutter|cutter|olfa|knife|loose|spare|carpet knife|exacto|replacement) blades?\b(?! ?(?:holder|dispenser|bank|case|fuse|sharpener)s?\b)/.test(t) || alone('blades', t) },
  { id: 'pin', say: 'Pins, needles, and tacks prick the finger that feels for them. A pincushion or a small box that closes is better.',
    is: t => /\b(?:push|sewing|straight|safety|map|dress(?:maker(?:s| s)?)?|drawing|t|ball ?(?:point|head)?|glass ?head|pearl ?head|quilt(?:er s|ers|ing)?|applique|upholstery|insect|cork ?board|notice ?board|bulletin ?board|marking|hat|corsage) ?pins?\b(?! ?(?:header|cushion|connector|box|case|punch)s?\b)/.test(t) || /\bpins? for (?:sewing|quilting|maps?|cork ?boards?|notice ?boards?|insects)\b/.test(t) || alone('pins', t) || alone('pins needles', t)
      || /\b(?:sewing(?: machine)?|hand(?: sewing)?|machine|embroidery|darning|quilting|tapestry|cross ?stitch|beading|leather|upholstery|felting|curved|chenille|sharps|jeans|sewing kit) needles?\b(?! ?(?:threader|case|book|minder|file|box|plate|holder)s?\b)/.test(t) || alone('needles', t) || /\bthumb ?tacks?\b/.test(t) || /(?<!\b(?:horse|riding|saddle|hard|soft|sticky|hook and) )\btacks\b/.test(t) },
];
// hyphens, dots and case make no difference; letters and digits that belong together may be written apart
const plain = text => String(text === undefined || text === null ? '' : text).slice(0, 2000).toLowerCase().replace(/^[a-z]+\|/, '').replace(/[-_–—/.’'"]+/g, ' ').replace(/\s+/g, ' ').trim();
const all = text => { const t = plain(text); return t ? LIST.filter(x => x.is(t)).map(({ id, never, say }) => ({ id, never: !!never, say })) : []; };
const api = { of: text => all(text)[0] || null, all, IDS: LIST.map(x => x.id) };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Careful = api;
})(typeof self !== 'undefined' ? self : this);
