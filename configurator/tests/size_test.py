#!/usr/bin/env python3
"""The sizes by which the page decides what fits a printer (fit.js: sizes) against the real parts, in the position they print in.

  python3 tests/size_test.py [N] [SEED] [MODEL.scad]      needs OpenSCAD (OPENSCAD=...) and node. Nothing may be larger than the page says; more than 2 mm smaller is reported too
"""
import json, os, subprocess, sys, tempfile, random
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); N = int(sys.argv[1]) if len(sys.argv) > 1 else 40; random.seed(int(sys.argv[2]) if len(sys.argv) > 2 else 1)
MODEL = sys.argv[3] if len(sys.argv) > 3 else os.path.normpath(os.path.join(HERE, '../../model/gridfinidrawer.scad')); SCAD = os.environ.get('OPENSCAD', '/opt/homebrew/bin/openscad')
def design():
    r = random.random; n = random.choice([1, 2, 3, 5, 8]); cov = r() < .5; s = {'grid_width': random.randint(2, 6), 'grid_depth': random.randint(3, 6), 'num_drawers': n, 'covered_drawers': cov}
    s['drawer_bin_units'] = [random.choice([4, 5, 6, 9, 14, 'slim', 'low 2'] + (['one layer', 'one layer', 'low 3'] if cov else [])) for _ in range(n)]
    if cov and all(x == 'one layer' or str(x)[:3] == 'low' for x in s['drawer_bin_units']): s['drawer_bin_units'][0] = 6
    if cov: s['drawer_slides_each'] = [random.choice(['sliders', 'simple']) if x == 'one layer' or str(x)[:3] == 'low' else '' for x in s['drawer_bin_units']]
    if s['grid_width'] >= 4 and s['grid_depth'] >= 4 and r() < .5: s.update(carry_handle=True, carry_handle_raised=True)
    if s['grid_width'] >= 4 and r() < .4: s.update(drawer_lock='blade', grid_extra_thickness=5)
    for k, v, p in (('feet_style', ['push_in', 'solid', 'printed'], .7), ('safe_edges', [True], .4), ('wall_thickness', [7, 9], .25), ('rail_thickness', [6.5, 8.5], .15), ('panel_thickness', [6.5, 8.5], .15), ('drawer_back_thickness', [6.5, 8.5], .15), ('face_thickness', [9, 11], .15),
                    ('panel_overhang', [0, 3], .15), ('cover_gap', [2.5], .1), ('slide_gap', [1.0], .1), ('low_drawers', [not cov and s.get('drawer_lock') is None], .2), ('sbs_enable', [False], .2), ('bin_headroom', [3], .1), ('one_layer_pull', ['push_button', 'folding'], .4)):
        if r() < p: s[k] = random.choice(v)
    if 'drawer_lock' in s or 'low' in str(s['drawer_bin_units']):                      # (what the lock needs: app.js applyFit)
        for k, least in (('wall_thickness', 7.5), ('rail_thickness', 7.3), ('panel_thickness', 7.2)):
            if s.get(k, 99) < least: del s[k]
    side, back = s.get('rail_thickness', s.get('wall_thickness', 7.5) - .2), s.get('drawer_back_thickness', s.get('wall_thickness', 7.5))
    if back < side - 1.7: s['drawer_back_thickness'] = round(side - 1.7, 1)
    return s
PARTS = {'cabinet_top': 'panel', 'cabinet_bottom': 'panel', 'cabinet_back': 'back', 'cabinet_side_left': 'side', 'cabinet_side_right': 'side'}
def box(s, part, k=0):
    with tempfile.TemporaryDirectory() as t:
        o = f'{t}/a.off'; q = subprocess.run([SCAD, '--backend=manifold', *[x for a, v in {**s, 'part': part, 'export_drawer': k + 1 if part == 'x' else k}.items() for x in ('-D', f'{a}={json.dumps(v)}')], '-o', o, MODEL], capture_output=True, text=True)
        if q.returncode or not os.path.exists(o): return None
        L = open(o).read().split(); n = int(L[1]); V = [float(x) for x in L[4:4 + 3 * n]]; return max(V[0::3]) - min(V[0::3]), max(V[1::3]) - min(V[1::3])
def one(s):
    thin = [k for k, x in enumerate(s['drawer_bin_units']) if x == 'one layer' or str(x)[:3] == 'low' and s.get('drawer_slides_each', [''] * 99)[k] == 'simple']
    return {**{p: box(s, p) for p in PARTS}, **({'drawer_floor': box(s, 'drawer_floor', thin[0])} if thin else {})}
if __name__ == '__main__':
    D = [design() for _ in range(N)]
    js = "const A=process.argv[1];global.window=global;require(A+'customizer.js');const F=require(A+'fit.js'),d=Customizer.parse(JSON.parse(require('fs').readFileSync(A+'scad.json')).files,'gridfinidrawer.scad').params,D=Object.fromEntries(d.map(p=>[p.name,p.value]));console.log(JSON.stringify(JSON.parse(require('fs').readFileSync(0)).map(s=>{const g=k=>k in s?s[k]:D[k];return F.sizes(g,g('grid_width'),g('grid_depth'),g('num_drawers'),g('bin_units'))})))"
    P = json.loads(subprocess.run(['node', '-e', js, HERE + '/../'], input=json.dumps(D), capture_output=True, text=True, check=True).stdout); bad = 0; most = {}
    with ThreadPoolExecutor(int(os.environ.get('JOBS', '2'))) as ex:
        for s, z, B in zip(D, P, ex.map(one, D)):
            for p, b in B.items():
                if not b: print('does not build:', p, s); bad += 1; continue
                w = z['one' if p == 'drawer_floor' else PARTS[p]]; fit = [sorted((b[0] - w[i], b[1] - w[1 - i])) for i in (0, 1)]; d = min(fit, key=lambda x: max(abs(v) for v in x)); raw = [round(x, 2) for x in b]
                if max(d) > .05 or (min(d) < -2 and p != 'drawer_floor'): bad += 1; print(f'{p}: real {raw}, page {[round(x, 2) for x in w]}', {k: v for k, v in s.items() if k not in ('carry_handle_raised',)})
                a = most.setdefault(p, [9, -9]); a[0] = min(a[0], d[0]); a[1] = max(a[1], d[1])
    print('real minus page, least and most:', {k: [round(x, 2) for x in v] for k, v in most.items()}); print(f'{N} designs, {bad} sizes wrong'); sys.exit(bool(bad))
