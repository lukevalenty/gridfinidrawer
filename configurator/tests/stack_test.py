#!/usr/bin/env python3
"""Does every kind of drawer fit over and under every other kind?  Puts whole cabinets together, pulls each drawer out, and reports any two parts in the same place.

  python3 tests/stack_test.py [MODEL.scad] [part of a name]      needs OpenSCAD (OPENSCAD=...), numpy and manifold3d. About 10 minutes; JOBS=2: two at a time

Kinds: ordinary (4 and 6 units; with sliders, five parts without, body and front, one piece), 24.2 mm, thin with and without sliders for pencils, thin markers, markers.
Covered simple ones in one piece too, over and under every kind.
Cabinets: tall ones in which every kind stands right over every other one, and small ones with each kind lowest and highest; without and with the drawer lock.
"""
import itertools, json, os, re, struct, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np, manifold3d as m3
HERE = os.path.dirname(os.path.abspath(__file__)); arg = sys.argv[1:]
MODEL = arg.pop(0) if arg and arg[0].endswith('.scad') else os.path.normpath(os.path.join(HERE, '../../model/gridfinidrawer.scad')); ONLY = arg[0] if arg else ''
SCAD = os.environ.get('OPENSCAD', '/opt/homebrew/bin/openscad'); CELL, ROW = 1000, 8
# kind: height, slides, bottom
KINDS = {'ord6': (6, 'sliders', ''), 'ord4': (4, 'sliders', ''), 'simple6': (6, 'simple', ''), 'simple4': (4, 'simple', ''), 'slim': ('slim', 'sliders', 'pencils'),
         'thinS': ('one layer', 'sliders', 'pencils'), 'thin': ('one layer', 'simple', 'pencils'), 'tmarkS': ('one layer', 'sliders', 'thin_markers'), 'tmark': ('one layer', 'simple', 'thin_markers'),
         'markS': ('one layer', 'sliders', 'markers'), 'mark': ('one layer', 'simple', 'markers')}
thin = lambda k: KINDS[k][0] == 'one layer'
def chain(kinds):          # a list in which every ordered pair of kinds, equal ones too, stands next to each other once (an Euler circuit)
    left = {a: list(kinds) for a in kinds}; path, out = [kinds[0]], []
    while path:
        a = path[-1]
        if left[a]: path.append(left[a].pop())
        else: out.append(path.pop())
    return out[::-1]
def cabinets():
    for lock in ('none', 'blade'):
        for made in ('body_front', 'parts', 'one_piece'):      # (one_piece: those that may be one, lib/one_piece.scad op_one; the others get a front)
            K = [k for k in KINDS if made != 'parts' or k in ('ord6', 'simple6', 'simple4', 'thinS', 'thin', 'slim')]; C = chain(K); step = 13      # (one drawer over: the pair across the cut)
            # (the lowest drawer is never in one piece: there one more goes under them)
            for i in range(0, len(C) - 1, step): yield f'{lock}-{made}-pairs{i}', (['ord6'] if made == 'one_piece' else []) + C[i:i + step + 1], lock, made, True
        for a, b in itertools.product(('ord6', 'ord4', 'simple6', 'slim', 'thinS', 'thin', 'tmarkS', 'markS'), repeat=2):
            if thin(a) or thin(b): yield f'{lock}-ends-{a}-{b}', [a, b] + (['ord6', a, b] if thin(a) and thin(b) else []), lock, 'body_front', True
        for made in ('one_piece', 'body_front', 'parts'):
            C = chain(['ord6', 'ord4', 'simple6', 'simple4', 'slim'])
            for i in range(0, len(C) - 1, 9): yield f'{lock}-open-{made}{i}', C[i:i + 10], lock, made, False
def man(v):
    u, i = np.unique(np.round(v.reshape(-1, 3), 4), axis=0, return_inverse=True); i = i.reshape(-1, 3); i = i[(i[:, 0] != i[:, 1]) & (i[:, 1] != i[:, 2]) & (i[:, 0] != i[:, 2])]
    return m3.Manifold(m3.Mesh64(u, i.astype(np.uint64)))
def build(L, lock, made, covered):
    P = [(n, f'part_asm("{n}");') for n in ('cabinet_side_left', 'cabinet_side_right', 'cabinet_back', 'cabinet_top', 'cabinet_bottom')]
    for k, q in enumerate(L):
        ind = lambda c: f'in_drawer({k})translate([0,0,drawer_z({k})]){{{c}}}'
        P += [(f'{n}@{k}', ind(f'part_asm("{n}");')) for n in (('drawer_floor',) if thin(q) else ('drawer_floor', 'drawer_side_left', 'drawer_side_right', 'drawer_back', 'drawer_face'))]
        if KINDS[q][1] == 'sliders':
            P += [(f'slider_{s}@{k}', ind(f'translate([{x}{"+-"[s == "right"] + "oz_lk" if thin(q) else ""},0,slide_z()])part_asm("slider_{s}");')) for s, x in (('left', '-dt-slide_gap/2'), ('right', 'gw+dt+slide_gap/2'))]
    if lock != 'none': P += [('frame@LOCKED', 'lp_portal();'), ('frame@OPEN', 'translate([0,0,lb_L])lp_portal();'), ('bar', 'lb_bar(0);')]
    s = {'num_drawers': len(L), 'drawer_bin_units': [KINDS[k][0] for k in L], 'drawer_slides_each': [KINDS[k][1] for k in L], 'drawer_bottoms': [KINDS[k][2] for k in L], 'grid_width': 4, 'grid_depth': 3,
         'covered_drawers': covered, 'drawer_lock': lock, 'simple_drawer_build': made, 'part': 'none'}
    code = 'zz=1;echo(str("DEPTH",drawer_len));' + ''.join(f'translate([{i % ROW * CELL},{i // ROW * CELL},0]){{{c}}}' for i, (_, c) in enumerate(P))
    with tempfile.TemporaryDirectory() as t:
        r = subprocess.run([SCAD, '--backend=manifold', *[x for k, v in s.items() for x in ('-D', f'{k}={json.dumps(v)}')], '-D', code, '--export-format', 'binstl', '-o', f'{t}/a.stl', MODEL], capture_output=True, text=True)
        if r.returncode or not os.path.exists(f'{t}/a.stl'): return None, r.stderr, 0
        b = open(f'{t}/a.stl', 'rb').read()
    V = np.frombuffer(b, dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]), offset=84)['v'].astype(float)
    C = np.floor((V[:, 0, 0] + 300) / CELL) + ROW * np.floor((V[:, 0, 1] + 300) / CELL); M = {}
    for i, (n, _) in enumerate(P):
        t = V[C == i]
        if len(t): M[n] = man(t - np.array([i % ROW * CELL, i // ROW * CELL, 0]))
    return M, r.stderr, float(re.search(r'DEPTH([\d.]+)', r.stderr)[1])
def cut(a, b):
    A, B = a.bounding_box(), b.bounding_box()
    if any(A[i] >= B[i + 3] or B[i] >= A[i + 3] for i in range(3)): return 0, None
    q = a ^ b; return q.volume(), q
def check(c):
    name, L, lock, made, covered = c; M, err, depth = build(L, lock, made, covered); out = []
    if M is None: return name, L, ['does not build: ' + next((l for l in err.split('\n') if 'ERROR' in l), err[-200:])[:200]]
    out += [l[:160] for l in err.split('\n') if 'WARNING' in l and 'joints' not in l]; num = lambda n: n.split('@')[1] if '@' in n and n.split('@')[1].isdigit() else ''
    seen = set()
    for n in M:
        k = num(n)
        if not k: continue
        k = int(k); slider = n.startswith('slider')
        for away in (0, 2, 5, 12, 30, 60, 90, 120, 150):
            # (the stop of a simple drawer: farther out it has to be let go. Sliders come along half the way)
            if KINDS[L[k]][1] == 'simple' and not thin(L[k]) and away > 60 or away > depth + 20: continue
            m = M[n].translate((0, -min(away, depth - 1) / 2 if slider else -away, 0))
            for o in M:
                j = num(o)
                if o == n or j and int(j) == k or o == 'frame@LOCKED' and away or (n, o) in seen: continue
                v, q = cut(m, M[o])
                if v > (.3 if o.startswith(('frame', 'bar')) else .05): seen.add((n, o)); b = q.bounding_box(); out.append(f'{L[k]} ({n}) and {(L[int(j)] + " (" + o + ")") if j else o}, {away} mm out: {v:.1f} mm3, x {b[0]:.1f} to {b[3]:.1f}, y {b[1]:.1f} to {b[4]:.1f}, z {b[2]:.1f} to {b[5]:.1f}')
    return name, L, out
if __name__ == '__main__':
    bad = n = 0
    with ThreadPoolExecutor(int(os.environ.get('JOBS', '1'))) as ex:
        for name, L, out in ex.map(check, [c for c in cabinets() if ONLY in c[0]]):
            n += 1; bad += bool(out); print('BAD ' if out else 'ok  ', name, ' '.join(L), *['\n      ' + x for x in out], flush=True)
    print(f'{n} cabinets, {bad} with a fault'); sys.exit(bool(bad))
