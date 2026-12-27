"""Bambu Studio's own presets for filaments of other makers, for Bambu Lab's printers: configurator/profiles/more/<id>.json. The page loads one only when such a filament is used.
Like make_filaments.py: each stored as its differences from the printer's PLA Basic preset. Needs an installed Bambu Studio.  python3 tools/make_other_presets.py"""
import json, os, re
from bambu_presets import P, I, flat, strip
HERE = os.path.dirname(os.path.abspath(__file__)); DIR = os.path.join(HERE, '..', 'configurator', 'profiles', ''); os.makedirs(DIR + 'more', exist_ok=True)
facts = json.load(open(HERE + '/filament_facts.json')); FAMILY = {f: f'Generic {f}' for f in ('PLA', 'PETG', 'ABS', 'ASA', 'TPU')}
lines = sorted({re.sub(r'\s*@.*', '', l['orca']) for m in facts.values() for l in m['lines'] if l.get('orca')})
for i, (m, s) in P.items():
    mn = f'Bambu Lab {m} 0.4 nozzle'; base = json.load(open(f'{DIR}{i}.json'))['filaments']['GFA00']; F = {}; fam = {}; line = {}
    good = {n: d for n in I['filament'] for d in [flat('filament', n)] if mn in d.get('compatible_printers', [])}
    def take(a): return next((n for n in sorted(good, key=len) if n == a or n.startswith(a + ' @')), None)
    for f, a in FAMILY.items():
        n = take(a)
        if n: fam[f] = n; F[n] = 1
    for a in lines:
        n = take(a)
        if n: line[a] = n; F[n] = 1
    for n in F: d = {'name': n, **strip(good[n])}; F[n] = {k: d.get(k) for k in {**base, **d} if d.get(k) != base.get(k)}
    json.dump({'families': fam, 'lines': line, 'filaments': F}, open(f'{DIR}more/{i}.json', 'w'), separators=(',', ':')); print(i, len(F), list(line), [f for f in FAMILY if f not in fam], os.path.getsize(f'{DIR}more/{i}.json') // 1000, 'kB')
