#!/usr/bin/env python3
"""Drawers with the label at the left or right and the standard handle: the handle is never cut down to a stub or to nothing.
Where the side leaves it too little room, the label is in the middle.   python3 tests/label_side_test.py [MODEL.scad]   needs OpenSCAD (OPENSCAD=...)"""
import json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); MODEL = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(HERE, '../../model/gridfinidrawer.scad')); SCAD = os.environ.get('OPENSCAD', '/opt/homebrew/bin/openscad')
def face(c):
    w, at = c; s = {'part': 'drawer_face', 'grid_width': w, 'grid_depth': 3, 'num_drawers': 1, 'handle_style': 'original', 'label_position': at}
    with tempfile.TemporaryDirectory() as t:
        o = f'{t}/a.off'; q = subprocess.run([SCAD, '--backend=manifold', *[x for a, v in s.items() for x in ('-D', f'{a}={json.dumps(v)}')], '-o', o, MODEL], capture_output=True, text=True)
        if q.returncode or not os.path.exists(o): return None
        L = open(o).read().split(); n = int(L[1]); V = [float(x) for x in L[4:4 + 3 * n]]; P = list(zip(V[0::3], V[1::3], V[2::3])); far = max(p[2] for p in P); X = [p[0] for p in P if p[2] > far - 4]
        return round(max(X) - min(X), 1)       # how wide the handle is at its front edge
if __name__ == '__main__':
    A = [(w, at) for w in (2, 3, 4, 5, 6) for at in ('center', 'left', 'right')]
    with ThreadPoolExecutor(int(os.environ.get('JOBS', '3'))) as ex: R = dict(zip(A, ex.map(face, A)))
    bad = [f'{w} wide, {at}: {R[w, at]} mm, in the middle {R[w, "center"]} mm' for w, at in A if not R[w, at] or R[w, at] < min(20, R[w, 'center'])]
    for b in bad: print('BAD', b)
    print(R) if bad else print(f'all {len(A)} fronts have a whole handle'); sys.exit(bool(bad))
