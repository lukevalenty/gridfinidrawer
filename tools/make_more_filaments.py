#!/usr/bin/env python3
"""Writes configurator/filaments_data.js: filaments of other makers than Bambu Lab, from filament_facts.json (which says where names, codes and colors were read).
Links count on the place of a color in its maker's list, so a maker's colors only grow at the end: new_colors() keeps the order of the file that is there and puts new ones behind."""
import json, os, re, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'configurator', 'filaments_data.js')
facts = json.load(open(HERE + '/filament_facts.json'))
FULL = {'Prusament': 'Prusament', 'Qidi': 'QIDI', 'Sunlu': 'SUNLU', 'Hatchbox': 'HATCHBOX'}
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', s.replace('+', ' plus ')).encode('ascii', 'ignore').decode().lower()).strip('-')
old = {}
if os.path.exists(OUT):
    for m in json.loads(re.search(r'const MAKERS = (\[.*?\n\]);', open(OUT).read(), re.S).group(1).replace(',\n]', '\n]')): old[m['id']] = m
out = []
for name, m in facts.items():
    lines = {}
    for l in m['lines']:
        k = slug(l['name']); assert k not in lines, k
        cols = {}
        for sku, n, hx, *a in l['colors']:
            c = slug(n); i = 2
            while c in cols: c = f'{slug(n)}-{i}'; i += 1
            cols[c] = [n, hx[1:].lower(), sku] + a
        lines[k] = {'k': k, 'n': l['name'], 'f': l['family'], 'l': l['finish'], 'note': l.get('note', ''), 'o': re.sub(r'\s*@.*', '', l.get('orca', '')), 'c': cols}
    row = []; had = old.get(m['id'], {'l': []})
    # what was there stays where it was; new lines and new colors come behind
    for x in had['l']:
        l = lines.get(x[0]); keep = []
        for c in x[6].split('|'):
            n = c.split('~')[0]; key = next((k for k, v in (l or {'c': {}})['c'].items() if v[0] == n), None)
            if key: v = l['c'].pop(key); keep.append(v)
            else: a = c.split('~'); keep.append([a[0], a[1], a[2] if len(a) > 2 else ''] + ([float(a[3])] if len(a) > 3 else []))
        row.append([x[0], *([l['n'], l['f'], l['l'], l['note'], l['o']] if l else x[1:6]), keep])
    for l in lines.values():
        if l['c']: row.append([l['k'], l['n'], l['f'], l['l'], l['note'], l['o'], list(l['c'].values())])
    pack = lambda v: '~'.join([v[0], v[1]] + ([v[2]] if v[2] or len(v) > 3 else []) + ([str(v[3])] if len(v) > 3 else []))
    out.append({'id': m['id'], 'b': FULL.get(name, name), 'l': [[*r[:6], '|'.join(map(pack, r[6]))] for r in row]})
assert not any(set('~|') & set(c[1]) for m in facts.values() for l in m['lines'] for c in l['colors'])
open(OUT, 'w').write('''// Filaments of other makers than Bambu Lab: [line's key, name, material, look, note, preset in OrcaSlicer, colors], a color is name~hex~product code~opacity. Made by tools/make_more_filaments.py from
// tools/filament_facts.json, which says where every list was read. A maker's colors keep their order for good (links count on it). Names and hex values partly from SpoolmanDB (Copyright (c) 2024 Donkie, MIT),
// the Open Filament Database (MIT) and filamentcolors.xyz (CC BY 4.0): see THIRD_PARTY.md.
(function (root) {
'use strict';
const MAKERS = [
''' + ''.join(json.dumps(m, ensure_ascii=False, separators=(',', ':')) + ',\n' for m in out) + '''];
if (typeof module !== 'undefined' && module.exports) module.exports = MAKERS; else root.FilamentsData = MAKERS;
})(typeof self !== 'undefined' ? self : this);
''')
print(len(out), 'makers', sum(len(m['l']) for m in out), 'lines', sum(len(l[6].split('|')) for m in out for l in m['l']), 'colors')
