"""Reads OrcaSlicer's own system presets and flattens their inheritance. Used by make_printers.py.
ORCA_PROFILES=folder: where the presets are, if not in the Mac's Applications folder (it holds Prusa.json, Prusa/, Creality.json ...)."""
import json, os, glob, shutil, struct, subprocess, tempfile, zipfile
ROOT = os.path.join(os.environ.get('ORCA_PROFILES', '/Applications/OrcaSlicer.app/Contents/Resources/profiles'), '')
SKIP = {'type', 'setting_id', 'from', 'instantiation', 'renamed_from', 'include', 'description', 'url'}
LIB = {}
for f in glob.glob(ROOT + 'OrcaFilamentLibrary/filament/**/*.json', recursive=True):
    d = json.load(open(f)); LIB[d.get('name')] = d
class Vendor:
    def __init__(s, vendor):
        s.version = json.load(open(ROOT + vendor + '.json')).get('version', ''); s.of = {}
        idx = json.load(open(ROOT + vendor + '.json'))
        for kind, l in (('model', 'machine_model_list'), ('machine', 'machine_list'), ('process', 'process_list'), ('filament', 'filament_list')):
            s.of[kind] = {}
            for e in idx.get(l, []):
                try: s.of[kind][e['name']] = json.load(open(ROOT + vendor + '/' + e['sub_path']))
                except (OSError, ValueError): pass
        s.done = {}
    def raw(s, kind, name): return s.of[kind].get(name) or (LIB.get(name) if kind == 'filament' else None)
    def flat(s, kind, name):
        if (kind, name) in s.done: return dict(s.done[kind, name])
        d = s.raw(kind, name)
        if d is None: return {}
        b = s.flat(kind, d['inherits']) if d.get('inherits') else {}
        for i in d.get('include', []): b.update(s.flat(kind, i))
        b.update({k: v for k, v in d.items() if k not in SKIP}); s.done[kind, name] = b; return dict(b)
    # the presets of a kind that one can choose, for this machine
    def usable(s, kind, machine):
        return [n for n, d in s.of[kind].items() if str(d.get('instantiation', '')).lower() == 'true' and machine in s.flat(kind, n).get('compatible_printers', [])]
def first(v): return v[0] if isinstance(v, list) and v else v if not isinstance(v, list) else None
def number(v, base=0):
    v = first(v)
    if v in (None, '', 'nil'): return None
    v = str(v)
    try: return float(v[:-1]) / 100 * base if v.endswith('%') else float(v)
    except ValueError: return None
def points(v):
    out = []
    for p in (v if isinstance(v, list) else [v]):
        for q in str(p).split(','):
            if 'x' in q: out.append(tuple(map(float, q.strip().split('x'))))
    return out
# ---- what OrcaSlicer itself makes of presets: every setting under its present name and with its present type, old ones renamed. It slices a cube on its command line with a data folder of its own
APP = os.environ.get('ORCA_APP', '/Applications/OrcaSlicer.app/Contents/MacOS/OrcaSlicer')
def cube(path):
    v = [(x, y, z) for z in (0, 4) for x, y in ((0, 0), (12, 0), (12, 12), (0, 12))]; f = [(0, 2, 1), (0, 3, 2), (4, 5, 6), (4, 6, 7), (0, 1, 5), (0, 5, 4), (1, 2, 6), (1, 6, 5), (2, 3, 7), (2, 7, 6), (3, 0, 4), (3, 4, 7)]
    open(path, 'wb').write(b'\0' * 80 + struct.pack('<I', 12) + b''.join(struct.pack('<12fH', 0, 0, 0, *[c for i in t for c in v[i]], 0) for t in f))
LIMITS = {'retraction_distances_when_cut': (10, 18)}      # some presets go beyond what OrcaSlicer itself allows. It is not used there (no long_retractions_when_cut)
def settled(machine, process, filaments, plate='High Temp Plate'):
    """the project settings OrcaSlicer writes for these flat presets [(name, dict)], or an error text"""
    d = tempfile.mkdtemp(); L = []
    try:
        for i, (kind, (name, x)) in enumerate([('machine', machine), ('process', process)] + [('filament', f) for f in filaments]):
            L.append(f'{d}/{i}.json'); x = {k: v for k, v in x.items() if k not in ('compatible_printers_condition', 'compatible_prints', 'compatible_prints_condition')}
            x = {k: v for k, v in x.items() if v != [] and (k, v) != ('wipe_tower_filament', '0')}      # (0 is what it is anyway, and Snapmaker Orca's command line crashes on reading it)
            if kind != 'machine': x['compatible_printers'] = [machine[0]]
            if kind == 'process': x['curr_bed_type'] = plate
            for k, (lo, hi) in LIMITS.items():
                if k in x: x[k] = [q if q in ('nil', '') or lo <= float(q) <= hi else str(lo if float(q) < lo else hi) for q in (x[k] if isinstance(x[k], list) else [x[k]])]
            json.dump({**x, 'type': kind, 'name': name, 'from': 'system'}, open(L[-1], 'w'))
        cube(d + '/cube.stl'); os.mkdir(d + '/data')
        # no network (Snapmaker Orca sends reports of its crashes) and a home folder of its own: the slicers on this computer stay as they are
        off = ['/usr/bin/sandbox-exec', '-p', '(version 1)(allow default)(deny network*)'] if os.path.exists('/usr/bin/sandbox-exec') else []; home = {**os.environ, 'HOME': d + '/data', 'CFFIXED_USER_HOME': d + '/data'}; os.makedirs(d + '/data/Library/Application Support')
        r = subprocess.run([*off, APP, '--datadir', d + '/data', '--slice', '1', '--load-settings', ';'.join(L[:2]), '--load-filaments', ';'.join(L[2:]), '--outputdir', d, '--export-3mf', 'p.3mf', d + '/cube.stl'], capture_output=True, text=True, env=home, cwd=d)
        return json.loads(zipfile.ZipFile(d + '/p.3mf').read('Metadata/project_settings.config')) if os.path.exists(d + '/p.3mf') else f'{r.returncode} ' + (r.stdout + r.stderr).strip()[-300:]
    finally: shutil.rmtree(d, ignore_errors=True)
