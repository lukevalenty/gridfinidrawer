// The problem report (report.js) and the table of what is test-printed (experimental.js), without a browser:  node tests/report_test.js
'use strict';
const path = require('path'), up = f => require(path.join(__dirname, '..', f)), R = up('report.js'), X = up('experimental.js');
const wrong = [], has = (ok, text) => { if (!ok) wrong.push(text); }, many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const facts = o => ({ title: 'Problem on the Print tab (4×4, 3 drawers)', link: 'https://lukevalenty.github.io/gridfinidrawer/#d-abc123', steps: ['Go to the **Print** tab.'], trail: ['Print tab'], about: ['4 wide'], changed: [], experimental: [], tech: [['Page version', 'abc']], errors: [], ...o });
const read = u => { const q = new URL(u).searchParams; return { title: q.get('title'), body: q.get('body') }; };
// ---- the address holds the whole text, unless that is too long
{ const f = facts(), c = R.compose(f), q = read(c.url); has(c.shortened === 0 && q.body === c.text && q.title === f.title, 'a short report does not arrive whole'); for (const h of ['## What happened', '## What did you expect?', '## Steps to reproduce', '## Page and device']) has(q.body.includes(h), `no heading ${h}`); }
for (const n of [100, 1000, 3000, 4500, 20000]) {
  const f = facts({ link: 'https://lukevalenty.github.io/gridfinidrawer/#d-' + 'x'.repeat(n), errors: many(12, i => `${i} s: ` + 'é<&# '.repeat(300)), changed: many(80, i => `Setting ${i}: 5`), about: many(29, i => `Drawer ${i}: 6 units, sliders, Gridfinity bottom, handle`), experimental: Object.values(X.FEATURES).map(x => x.name), trail: many(12, i => `Button ${i}`), tech: [['Browser', 'x'.repeat(300)]] });
  const c = R.compose(f), b = read(c.url).body; has(c.url.length <= R.MOST, `a link of ${n}: the address has ${c.url.length} characters`); has(c.text.includes(f.link), `a link of ${n}: not in the text to copy`);
  has(n > 6000 ? b.includes('Its link did not fit') : b.includes(f.link), `a link of ${n}: wrong first step`); has((b.match(/```/g) || []).length % 2 === 0, 'the box with errors is not closed');
}
// ---- nothing private in errors
const dirty = 'at f (file:///Users/ann/My stuff/app.js:3:4)\nC:\\Users\\ann\\x.js /Users/ann/secret/app.js:9 http://localhost:8000/app.js?v=1#d-SECRET:12:3 https://example.org/a.js?token=SECRET ann@example.org ```', tidy = R.clean(dirty);
has(!/ann|secret|localhost|```/i.test(tidy), 'left in an error: ' + tidy); has(/app\.js/.test(tidy), 'the name of the file is gone: ' + tidy);
// ---- the table
for (const [k, x] of Object.entries(X.FEATURES)) { has(['tested', 'experimental'].includes(x.status), `${k}: no status`); if (x.status === 'experimental') has(x.why && x.used, `${k}: no reason or no way to find it in a design`); }
const base = { drawer_bin_units: [], label_texts: [], num_drawers: 3, bin_units: 6, drawer_bottom: 'gridfinity', drawer_bottoms: [], drawer_slides: 'sliders', drawer_slides_each: [], handle_style: 'original', handle_style_each: [], divider_layouts: [], drawer_lock: 'blade', carry_handle: true, carry_handle_pin: 'printed dowel', feet: true, feet_style: 'printed' };
const THIN = { drawer_bin_units: [6, 6, 'one layer'], drawer_bottoms: ['', '', 'pencils'], drawer_slides_each: ['', '', 'simple'], drawer_lock: 'none', one_layer_groove: 'round', one_layer_pull: 'push_button', one_layer_stop: true, one_layer_keys: true };
const used = (o, join) => X.used(k => ({ ...base, ...o })[k], join).map(x => x.k).sort().join();
for (const [o, want, join] of [[{}, ''], [{ feet_style: 'solid' }, 'solid_feet'], [{ feet_style: 'push_in' }, 'push_feet'], [{ feet_style: 'solid', feet: false }, ''], [{}, 'join', true], [{ drawer_bin_units: ['one layer', 6, 6], drawer_slides_each: ['simple'], drawer_lock: 'none' }, ''], [{ drawer_bin_units: [6, 6, 'one layer'] }, 'thin_lock'], [{ drawer_bin_units: [6, 6, 'one layer'], drawer_bottoms: ['', '', 'pens'], drawer_lock: 'none' }, 'thin_lanes'],
  [{ drawer_bin_units: [6, 'slim', 6], drawer_lock: 'none' }, 'slim'], [{ drawer_slides_each: ['', 'simple'], simple_drawer_build: 'body_front' }, 'body_front,thin_lock'], [{ drawer_slides_each: ['', 'simple'], simple_drawer_build: 'body_front', simple_stop: true }, 'body_front,squeeze_clips,thin_lock'],
  [{ drawer_slides_each: ['simple', 'simple'], simple_drawer_build: 'one_piece' }, 'body_front,one_piece,thin_lock'], [{ drawer_slides_each: ['simple', 'simple'], simple_drawer_build: 'one_piece', covered_drawers: true }, 'body_front,one_piece,thin_lock'], [{ drawer_bottoms: ['flat', 'pencils', 'dividers'] }, 'dividers,flat,lanes'], [{ firm_corners: true }, 'firm_corners'], [{ firm_corners: true, drawer_slides: 'simple', simple_drawer_build: 'body_front' }, 'body_front,thin_lock'], [{ one_layer_pull: 'push_button', one_layer_stop: true, one_layer_keys: true }, ''],
  [{ ...THIN, grid_width: 4 }, 'thin_button,thin_keys,thin_stop'], [{ ...THIN, grid_width: 3, one_layer_groove: 'ridges' }, 'thin_grip,thin_stop'], [{ ...THIN, grid_width: 4, drawer_slides_each: [] }, 'thin_button,thin_keys'], [{ carry_handle_pin: 'M3 screw' }, 'metal_pin'], [{ carry_handle: false, carry_handle_pin: 'M3 screw' }, '']])
  { const got = used(o, join); has(got === want.split(',').filter(k => X.is(k)).join(), `${JSON.stringify(o)}: ${got || 'nothing'} instead of ${want || 'nothing'}`); }
if (wrong.length) { console.error('PROBLEM REPORT:\n  ' + wrong.join('\n  ')); process.exit(1); }
console.log(`Problem report: every address up to ${R.MOST} characters; ${Object.values(X.FEATURES).filter(x => x.status === 'experimental').length} experimental features.`);
