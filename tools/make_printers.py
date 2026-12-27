#!/usr/bin/env python3
"""Printers of other makers for the configurator: configurator/printers_data.js and configurator/profiles/orca/*.json.
From printer_facts.json (read on the makers' pages, see the "src" of every printer) and the presets of an installed OrcaSlicer.
    python3 tools/make_printers.py              all printers, from OrcaSlicer
    python3 tools/make_printers.py snapmaker    the settings alone for Snapmaker's printers, from Snapmaker Orca, whose presets have other names (configurator/profiles/snapmaker/)
Keys and the order in printer_facts.json only grow: links count on them (sharecode.js BRANDS)."""
import json, os, re, sys, glob
SNAP = sys.argv[1:] == ['snapmaker']
if SNAP: os.environ.setdefault('ORCA_PROFILES', '/Applications/Snapmaker Orca.app/Contents/Resources/profiles'); os.environ.setdefault('ORCA_APP', '/Applications/Snapmaker Orca.app/Contents/MacOS/Snapmaker_Orca')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from orca_presets import Vendor, LIB, SKIP, first, number, points, settled, ROOT
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'configurator', ''); DIR = OUT + f"profiles/{'snapmaker' if SNAP else 'orca'}/"
facts = [q for q in json.load(open(HERE + '/printer_facts.json')) if not SNAP or q['brand'] == 'Snapmaker' and q.get('orca')]; lines = json.load(open(HERE + '/filament_facts.json'))
wanted = {re.sub(r'\s*@.*', '', l['orca']) for m in lines.values() for l in m['lines'] if l.get('orca')}
os.makedirs(DIR, exist_ok=True)
for f in glob.glob(DIR + '*.json'): os.remove(f)
V = {}
def r(v, n=1): v = round(v, n); return int(v) if v == int(v) else v

def process_of(v, machine, m):
    """the 0.2 mm process this printer starts with, else its closest"""
    p = first(m.get('default_print_profile')); use = v.usable('process', machine); at = lambda n: number(v.flat('process', n).get('layer_height'))
    if p and v.raw('process', p) and at(p) == 0.2 and (p in use or not use): return p
    good = [n for n in use if at(n) == 0.2]
    if not good: return p if p and v.raw('process', p) and at(p) == 0.2 else None
    rank = lambda n: (not re.search(r'standard', n, re.I), not re.search(r'normal|optimal|speed', n, re.I), bool(re.search(r'support|strength|benchy|quality', n, re.I)), len(n))
    return sorted(good, key=rank)[0]

FAMILY = {'PLA': ['Generic PLA'], 'PETG': ['Generic PETG'], 'ABS': ['Generic ABS'], 'ASA': ['Generic ASA'], 'TPU': ['Generic TPU', 'Generic FLEX', 'TPU 95A']}
BAD = re.compile(r'silk|matte|high.?speed|\bHF\b|CF|GF|dual|support|wood|64D|for ACE|Basic|PRO', re.I)
def filaments_of(v, machine, m):
    """family -> preset name (None: OrcaSlicer's general one), line name -> preset name"""
    use = v.usable('filament', machine); kind = {n: first(v.flat('filament', n).get('filament_type')) for n in use}; fam, line = {}, {}
    if first(m.get('default_filament_profile')) in v.of['filament'] and not use: use = []
    for f, words in FAMILY.items():
        c = [n for n in use if kind[n] == f or (f == 'TPU' and str(kind[n]).startswith('TPU'))]
        g = [n for w in words for n in c if w in n and not BAD.search(n.split('@')[0].replace(w, ''))] or ([n for n in c if not BAD.search(n.split('@')[0]) and f != 'TPU'])
        d = first(m.get('default_filament_profile'))
        fam[f] = d if f == 'PLA' and d in c and not g else sorted(g, key=lambda n: ([w in n for w in words].index(True) if any(w in n for w in words) else 9, len(n)))[0] if g else None
    for n in use:
        a = re.sub(r'\s*@.*', '', n)
        if a in wanted and a not in line: line[a] = n
    return fam, line

def clean(d, kind): return {k: v for k, v in d.items() if k not in SKIP | {'name', 'inherits', 'compatible_printers', 'compatible_printers_condition', 'compatible_prints', 'compatible_prints_condition', 'version'} and not (kind == 'filament' and k in ('filament_settings_id', 'filament_vendor_id'))}
def plain(x): return '' if x is None else x[1:-1] if isinstance(x, str) and len(x) > 1 and x[0] == x[-1] == '"' else x      # (some presets hold a text with its quotes)
def one(v): return [plain(x) for x in v[:1]] if isinstance(v, list) else [plain(v)]
def filament(v, name):
    f = clean(v.flat('filament', name), 'filament'); return {'name': name, **{k: one(x) for k, x in f.items() if not (isinstance(x, list) and not x)}}
def speeds(m, p, fl):
    """what timemodel.js needs: [speed, acceleration, line width] of every kind of line, then the seconds of a filament change"""
    acc = number(p.get('default_acceleration')) or number(m.get('machine_max_acceleration_extruding')) or 1000
    top = min([x for x in (number(m.get('machine_max_acceleration_extruding')), number(m.get('machine_max_acceleration_x'))) if x] or [1e9]); fast = number(m.get('machine_max_speed_x')) or 1e9
    w0 = number(p.get('line_width'), 0.4) or 0.45
    out = {}
    for k, sp, ac, w, d in (('outer', 'outer_wall', 'outer_wall', 'outer_wall', 60), ('inner', 'inner_wall', 'inner_wall', 'inner_wall', 80), ('solid', 'internal_solid_infill', 'internal_solid_infill', 'internal_solid_infill', 80), ('sparse', 'sparse_infill', 'sparse_infill', 'sparse_infill', 80),
                            ('top', 'top_surface', 'top_surface', 'top_surface', 50), ('first', 'initial_layer_infill', 'initial_layer', 'initial_layer', 40), ('bridge', 'bridge', 'bridge', None, 30), ('gap', 'gap_infill', 'internal_solid_infill', 'internal_solid_infill', 40)):
        s = number(p.get(sp + '_speed'), number(p.get('inner_wall_speed')) or 0) or d; a = number(p.get(ac + '_acceleration'), acc) or acc
        wd = number(p.get(w + '_line_width'), 0.4) if w else 0.4; wd = wd if wd and 0.3 < wd < 0.9 else w0
        out[k] = [r(min(s, fast)), r(min(a, top)), r(wd, 2)]
    out['wall1'] = r(number(p.get('initial_layer_speed')) or 30); out['flow'] = r(number(fl.get('filament_max_volumetric_speed')) or 12)
    for k, n in (('load', 'machine_load_filament_time'), ('unload', 'machine_unload_filament_time'), ('swap', 'machine_tool_change_time')):
        x = number(m.get(n)); out[k] = r(x) if x and x < 200 else 0
    return out

rows, shared, said, todo = [], {}, [], []
# OrcaSlicer's own defaults, and which settings are there once for every filament
MIN = ('M', {'printable_area': ['0x0', '200x0', '200x200', '0x200'], 'printable_height': '200', 'nozzle_diameter': ['0.4'], 'printer_model': 'M', 'printer_variant': '0.4', 'layer_change_gcode': 'G92 E0'}), ('P', {'compatible_printers': ['M']}), [('F', {'compatible_printers': ['M'], 'filament_type': ['PLA'], 'filament_id': 'GFL99'})]
DEFAULTS = settled(*MIN); assert isinstance(DEFAULTS, dict), DEFAULTS
USED = {k for f in glob.glob(ROOT + '*/filament/**/*.json', recursive=True) for k in json.load(open(f))}      # (what stands in a filament preset of any maker)
EACH = {'filament_colour', 'filament_settings_id', 'filament_ids', 'curr_bed_type', 'different_settings_to_system', 'inherits_group', 'flush_volumes_matrix', 'flush_volumes_vector', 'wipe_tower_x', 'wipe_tower_y', 'printer_settings_id', 'print_settings_id', 'from', 'name', 'version', 'filament_multi_colour', 'filament_colour_type', 'filament_self_index'}      # written by slicers.js
FILAMENT = {k for k, v in settled(MIN[0], MIN[1], [('F', {**{k: v for k, v in DEFAULTS.items() if isinstance(v, list) and len(v) == 1 and k not in ('nozzle_diameter', 'filament_settings_id', 'filament_ids', 'filament_colour')}, **MIN[2][0][1]})] * 3).items() if isinstance(v, list) and len(v) == 3 and (k in USED or k.startswith('filament_') or k.startswith(('activate_air', 'chamber_')))} | {k for k, v in DEFAULTS.items() if k.startswith('filament_') and isinstance(v, list)} - {'filament_map'} | {k for k in USED if k.startswith('filament_')} - EACH - {'filament_notes', 'filament_map', 'filament_id'} | {'filament_retraction_length', 'filament_z_hop', 'filament_z_hop_types', 'filament_retraction_speed', 'filament_deretraction_speed', 'filament_retract_restart_extra', 'filament_retraction_minimum_travel', 'filament_retract_when_changing_layer', 'filament_wipe', 'filament_wipe_distance', 'filament_retract_before_wipe'}
IDENTITY = {'printable_area', 'printable_height', 'printer_model', 'printer_variant', 'layer_change_gcode', 'print_compatible_printers'}
def rest(d): return {k: v for k, v in d.items() if k not in FILAMENT and k not in EACH}
DEFAULTS = {**{k: v for k, v in rest(DEFAULTS).items() if k not in IDENTITY}, **{k: DEFAULTS[k] for k in FILAMENT if k in DEFAULTS and k not in EACH}}
def share(name):
    if name in LIB and name not in shared: shared[name] = filament(Vendor0, name)
Vendor0 = Vendor('Snapmaker' if SNAP else 'Prusa')
for q in facts:
    col = q['colors']; way = col['way']; w, d = map(int, q['bed']); heads = way == 'heads'; known = not heads or bool(q.get('all'))
    if heads and q.get('all'): w, d = min(w, int(q['all'][0])), min(d, int(q['all'][1]))
    if q.get('round'): w = d = int(q['round'] / 2 ** 0.5)
    o = {'k': q['key'], 'b': q['brand'], 'n': q['name'], 'w': w, 'd': d, 'h': int(q['h'])}
    blocks = [list(map(float, b[:4])) for b in q.get('blocked', [])]; plate = [w, d]; at = [0, 0]; prof = None
    if q.get('orca'):
        ven, name = q['orca']; v = V.setdefault(ven, Vendor(ven)); m = v.flat('machine', name)
        if SNAP and not m: said.append(q['key'] + ': not in Snapmaker Orca'); continue
        pts = points(m['printable_area'])
        X0, X1, Y0, Y1 = min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts); plate = [r(X1 - X0, 1), r(Y1 - Y0, 1)]
        ex = points(m.get('bed_exclude_area') or []); ex = [] if len(ex) < 3 else [min(p[0] for p in ex) - X0, min(p[1] for p in ex) - Y0, max(p[0] for p in ex) - X0, max(p[1] for p in ex) - Y0]
        room = [0, 0, X1 - X0, Y1 - Y0]
        if ex and ex[2] - ex[0] >= plate[0] - 1 and ex[1] > plate[1] / 2: room[3] = ex[1]                    # a strip along the whole back or right edge
        if ex and ex[3] - ex[1] >= plate[1] - 1 and ex[0] > plate[0] / 2: room[2] = ex[0]
        w, d = min(w, int(room[2])), min(d, int(room[3])); o['w'], o['d'] = w, d
        dx, dy = (0 if heads else (room[2] - w) / 2), (0 if heads else (room[3] - d) / 2); at = [r(X0 + dx, 2), r(Y0 + dy, 2)]
        blocks = [[b[0] - dx, b[1] - dy, b[2] - dx, b[3] - dy] for b in blocks]
        if ex and ex[2] > ex[0] and (ex[2] - ex[0]) * (ex[3] - ex[1]) < plate[0] * plate[1] * 0.9 and not any(b[0] <= ex[0] - dx + 1 and b[1] <= ex[1] - dy + 1 and b[2] >= ex[2] - dx - 1 and b[3] >= ex[3] - dy - 1 for b in blocks) and ex[1] - dy < d and ex[0] - dx < w and q['key'] not in ('q1pro', 'plus4', 'max4', 'kobra3', 'kobra3max'): said.append(f"{q['key']}: excluded area {ex} is not in blocked {blocks}")
        pr = process_of(v, name, m)
        if not pr: said.append(f"{q['key']}: no 0.2 mm process, so no settings")
        elif '0.4' not in m['nozzle_diameter']: said.append(f"{q['key']}: no 0.4 nozzle")
        else:
            P = v.flat('process', pr); fam, line = filaments_of(v, name, m); F = {k: n or f'Generic {k} @System' for k, n in fam.items()}
            for n in F.values(): share(n)
            model = v.raw('model', m.get('printer_model')) or {}; bt = str(first(m.get('default_bed_type')) or model.get('default_bed_type') or '')
            beds = {'1': 'Cool Plate', '2': 'Engineering Plate', '3': 'High Temp Plate', '4': 'Textured PEI Plate'}; bt = beds.get(bt, bt) or 'High Temp Plate'
            own = {n: filament(v, n) for n in {*[x for x in F.values() if x not in LIB], *line.values()}}; base = own.get(F['PLA']) or shared[F['PLA']]
            less = lambda f: f if f is base else {k: x for k, x in {**{k: None for k in base if k not in f}, **f}.items() if base.get(k) != x}
            prof = {'machine': name, 'process': pr, 'vendor': ven, 'bed_type': bt, 'nozzles': len(m['nozzle_diameter']), 'single': str(first(m.get('single_extruder_multi_material', '1'))) == '1', 'families': F, 'lines': line, 'base': (name, {**m}), 'like': F['PLA'], 'filaments': {n: less(f) for n, f in own.items()}}
            todo.append((q['key'], prof, (name, m), (pr, P), v.flat('filament', F['PLA'])))
            o['orca'] = name; o['t'] = speeds(m, P, {k: x for k, x in {**(shared.get(F['PLA']) or {}), **base}.items()})
    blocks = [[r(max(0, b[0])), r(max(0, b[1])), r(min(w, b[2])), r(min(d, b[3]))] for b in blocks]; blocks = [b for b in blocks if b[2] - b[0] > 0.3 and b[3] - b[1] > 0.3]
    if blocks: o['no'] = blocks
    if plate != [w, d] or at != [0, 0]: o['plate'] = plate; o['at'] = at
    if q.get('round'): o['round'] = q['round']
    o['way'] = way; o['places'] = col.get('n', 1); o['most'] = col.get('most', col.get('n', 1))
    if col.get('name'): o['unit'] = col['name']
    if col.get('sold', 'in') != 'in': o['sold'] = col['sold']
    if q.get('tpu') == 'yes' and known: o['mix'] = 1
    if heads and not known: o['part'] = 1
    if q.get('closed') is True: o['closed'] = 1
    o['slicers'] = q['slicers']; o['rank'] = q['rank']; o['also'] = q.get('also', []) + [s for s in q.get('same', []) if s.lower() not in q.get('also', [])]
    if q.get('same'): o['same'] = q['same']
    rows.append(o)
def write(t):
    key, prof, m, p, f = t; g = settled(m, p, [(prof['like'], f)], prof['bed_type'])
    if not isinstance(g, dict): return f'{key}: OrcaSlicer does not slice with its own presets: {g}'
    prof['base'] = {k: v for k, v in rest(g).items() if DEFAULTS.get(k) != v and (k, v) != ('wipe_tower_filament', '0')}; gone = [k for k in rest(DEFAULTS) if k not in g]
    if gone: prof['base'].update({k: None for k in gone})
    for x in prof['filaments'].values():
        for k in [k for k in x if k not in FILAMENT and k != 'filament_id']: del x[k]
    json.dump(prof, open(DIR + key + '.json', 'w'), separators=(',', ':'), ensure_ascii=False)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(3) as pool: said += [x for x in pool.map(write, todo) if x]
bad = {x.split(':')[0] for x in said if 'does not slice' in x}
for o in rows:
    if o['k'] in bad: o.pop('orca')
for m in lines.values():
    for l in m['lines']: share(l.get('orca') or '')
for t in json.loads('[' + re.search(r'const TYPES = \[\n(.*?),\n\];', open(OUT + 'filaments.js').read(), re.S).group(1) + ']'): share(f"Bambu {t['name']} @System")      # Bambu Lab's filaments on other printers
if SNAP: DEFAULTS.pop('wipe_tower_filament', 0)
base = shared['Generic PLA @System']
for x in shared.values():
    for k in [k for k in x if k not in FILAMENT and k not in ('filament_id', 'name')]: del x[k]
json.dump({'like': 'Generic PLA @System', 'defaults': DEFAULTS, 'each': sorted(FILAMENT - EACH), 'filaments': {n: f if f is base else {k: x for k, x in {**{k: None for k in base if k not in f}, **f}.items() if base.get(k) != x} for n, f in sorted(shared.items())}}, open(DIR + 'general.json', 'w'), separators=(',', ':'), ensure_ascii=False)
if not SNAP: open(OUT + 'printers_data.js', 'w').write('// Printers of other makers than Bambu Lab. Made by tools/make_printers.py from tools/printer_facts.json (which says where every number was read) and OrcaSlicer\'s presets; do not edit by hand.\n// k: key, never changes; b, n: maker and name; w, d, h: what can be used, mm; no: areas that must stay free [x0, y0, x1, y1]; plate, at: the slicer\'s plate and where the usable area starts on it;\n// way: how colors change (hand, changer: one nozzle, heads: several); unit: its name; sold: combo or extra, if it is not always there; places, most: spools; mix: prints PLA and soft TPU in one part;\n// part: where all its nozzles reach is not known; t: speeds for timemodel.js.\n(function (root) {\n\'use strict\';\nconst LIST = [\n' + ''.join('  ' + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + ',\n' for o in rows) + '];\nif (typeof module !== \'undefined\' && module.exports) module.exports = LIST; else root.PrintersData = LIST;\n})(typeof self !== \'undefined\' ? self : this);\n')
print(len(rows), 'printers,', sum('orca' in o for o in rows), 'with settings,', len(shared), 'general filaments'); print('\n'.join(said))
