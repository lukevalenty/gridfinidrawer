# Can every step be done that the instructions and "Something broke?" show?     check_steps.py [NAME ...]      the designs of configurator/tests/instructions_cases.js
# The real parts go along the very ways the page draws (configurator/tests/steps_dump.js writes them down), together and apart, past everything that stands there. What they share with it on the way may only be what
# springs aside: the list below. Needs Chrome, see configurator/tests/chrome.js. Nothing bends here: a click counts as overlap. DIR=folder: dumped already.
#     PLANT=1: the cabinet's bottom comes off after 3 mm instead of 6, and the top too; both have to be found.     TABLE=1: says what overlaps how much
import json, os, re, struct, subprocess, sys, tempfile
import numpy as np, manifold3d as m3
HERE = os.path.dirname(os.path.abspath(__file__)); PLANT = os.environ.get('PLANT'); STEP = 4.
# pairs of parts, and how much of them (mm3) may be in each other on the way, because it springs, or is soft
SPRINGS = [('cabinet_side', 'cabinet_bottom', 9), ('cabinet_side', 'cabinet_top', 9), ('cabinet_back', 'cabinet_bottom', 9), ('cabinet_side', 'lock_portal', 60), ('foot', 'cabinet_bottom', 90), ('base_foot', 'floor_base', 75), ('base_foot', 'base_shim', 75),
    ('lock_bar', 'lock_spring', 110), ('lock_cover', 'cabinet_top', 26), ('lock_cover', 'lock_spring', 12), ('lock_bar', 'cabinet_top', 12), ('lock_bar', 'lock_portal', 6), ('pin', 'cabinet_top', 16), ('pin', 'carry_handle', 16),
    ('slider', 'cabinet_side', 150), ('slider', 'drawer_', 150), ('slider', 'case_', 150), ('drawer_body', 'cabinet_side', 12), ('drawer_floor', 'cabinet_side', 12), ('drawer_side', 'cabinet_side', 12),
    ('front_pin', 'drawer_', 13), ('case_pin', 'case_', 13), ('case_front', 'case_', 4), ('handle', 'drawer_', 24), ('case_handle', 'case_front', 110), ('label', 'drawer_', 8), ('label', 'case_front', 8),
    ('drawer_side', 'drawer_floor', 48), ('case_slats', 'case_', 2400), ('case_open', 'case_', 2400), ('binlabel', 'bin', 9), ('slider', 'lock_portal', 4), ('foot', 'floor_base', 3), ('arm', 'drawer_', 2), ('lock_cover', 'cabinet_side', 1.5), ('lock_portal', 'drawer_', 12), ('lock_portal', 'cabinet_bottom', 4), ('case_open', 'cabinet_back', 480)]
# (front pins: the block of their catch, 1.7 high, is bent down all the way in, and the soft leaf near the long prong's end rubs: that is 11 to 12 mm3. check_front_pins.py looks at how far they bend)
# (a locked drawer: the sides lean apart by 1.6 mm with the slider between side and drawer; spread over its whole length that is 0.1 mm, sides and slider give way. Not measured on a print)
# (slats: the sliding cover is a soft band; it moves as one stiff piece here. case_open: its tabs lean forward when it is open, the picture shows them upright. slim drawers: sides and bottom click)
def allowed(a, b): return max([q[2] for q in SPRINGS if a.startswith(q[0]) and b.startswith(q[1]) or b.startswith(q[0]) and a.startswith(q[1])], default=.6)
def load(f):
    b = open(f, 'rb').read(); o = 0; M = {}
    while o < len(b):
        n, v, t = struct.unpack_from('<III', b, o); o += 12; name = b[o:o + n].decode().strip(); o += n; V = np.frombuffer(b, np.float32, 3 * v, o).reshape(-1, 3); o += 12 * v; T = np.frombuffer(b, np.uint32, 3 * t, o).reshape(-1, 3); o += 12 * t
        U, inv = np.unique(V, axis=0, return_inverse=True); F = inv.reshape(-1)[T].astype(np.uint32); F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; g = m3.Mesh(U.astype(np.float32), F); m = m3.Manifold(g)
        if m.status() != m3.Error.NoError or m.is_empty(): g.merge(); m = m3.Manifold(g)
        M[name] = None if m.status() != m3.Error.NoError or m.is_empty() else m
    return M
def when(path): return [p.get('at', i / (len(path) - 1)) for i, p in enumerate(path)]
def pose(path, t):
    T = when(path); i = 0
    while i < len(path) - 2 and t > T[i + 1]: i += 1
    a, b = path[i], path[i + 1]; f = min(1, max(0, (t - T[i]) / (T[i + 1] - T[i]))) if T[i + 1] > T[i] else 1; s = np.array(a['t'], float) * (1 - f) + np.array(b['t'], float) * f; r = a.get('r') or b.get('r'); A = np.eye(4); A[:3, 3] = s
    if r:
        c = np.array(a.get('c') or b.get('c'), float); g = np.radians((a['r'][3] if a.get('r') else 0) * (1 - f) + (b['r'][3] if b.get('r') else 0) * f); u = np.array(r[:3], float); u /= np.linalg.norm(u); K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]])
        R = np.eye(3) + np.sin(g) * K + (1 - np.cos(g)) * K @ K; A[:3, :3] = R; A[:3, 3] = s + c - R @ c
    return A
def places(path):          # a few mm apart, closer at the corners of the way
    T = when(path); out = {0., 1.}
    for i in range(len(path) - 1):
        L = np.linalg.norm(np.array(path[i + 1]['t'], float) - np.array(path[i]['t'], float)); g = abs(((path[i].get('r') or [0] * 4)[3]) - ((path[i + 1].get('r') or [0] * 4)[3])); k = max(2, int(min(40, max(L / STEP, g / 6)))); d = T[i + 1] - T[i]; out |= {T[i] + d * j / k for j in range(k + 1)}
        if L: out |= {t for x in (.5, 1, 2, 3, 5) if x < L for t in (T[i + 1] - d * x / L, T[i] + d * x / L)}
    return sorted(out)
def step(M, s):
    W = {}; put = lambda q, A=None: (q['m'], (lambda m: m if A is None else m.transform(A[:3]))(M[q['m']].translate(tuple(q['at'])))); ok = lambda q: M.get(q['m']) is not None
    still = [put(q) for q in s['done'] + s['still'] if ok(q)]
    for tn in sorted({m['turn'] for m in s['move']}):
        now = [m for m in s['move'] if m['turn'] == tn]; there = still + [put(q, pose(m['path'], 1)) for m in s['move'] if m['turn'] < tn for q in m['pieces'] if ok(q)]
        for t in sorted({t for m in now for t in places(m['path'])}):
            mv = [[put(q, pose(m['path'], t)) for q in m['pieces'] if ok(q)] for m in now]
            for i, g in enumerate(mv):
                for n, a in g:
                    x = a.bounding_box()
                    for n2, b in there + [q for h in mv[i + 1:] for q in h]:
                        y = b.bounding_box()
                        if any(x[j] >= y[j + 3] or y[j] >= x[j + 3] for j in range(3)): continue
                        v = (a ^ b).volume()
                        if v > W.get((n, n2), (0,))[0]: W[n, n2] = (v, t)
    return W
def main():
    D = os.environ.get('DIR') or tempfile.mkdtemp(prefix='gfd-steps-'); bad = n = 0; most = {}
    if not os.environ.get('DIR') and subprocess.run(['node', os.path.join(HERE, '../configurator/tests/steps_dump.js'), D, *sys.argv[1:]]).returncode: print('the steps could not be written down  BAD'); return 1
    for f in sorted((f for f in os.listdir(D) if f.endswith('.json')), key=lambda f: int(f[:-5])):
        I = json.load(open(os.path.join(D, f))); M = load(os.path.join(D, f[:-5] + '.bin')); open_ = [k for k, m in M.items() if m is None]; here = 0
        if open_: print(f"{I['name']}: not closed: {' '.join(open_)}")
        for s in I['steps']:
            if PLANT:
                for m in s['move']:
                    if re.search(r'(bottom|top)_off$', s['id']): m['path'][1]['t'][1] /= 2; m['path'][-1]['t'][1] /= 2
            n += 1
            for (a, b), (v, t) in step(M, s).items():
                k = tuple(sorted(re.sub(r'[@#].*|_(left|right|shut|open)(?=@|#|$)', '', x) for x in (a, b))); most[k] = max(most.get(k, (0,)), (round(v, 1), I['name'], s['id']))
                if v > (260 if s['id'].endswith(': spread') and 'slider' in a + b else allowed(a, b)): here += 1; print(f"{I['name']}, {s['id']}: {a} goes {v:.1f} mm3 through {b}, {100 * t:.0f} % on its way  BAD")
        bad += here; print(f"{I['name']}: {len(I['steps'])} steps, {here} wrong", flush=True)
    if os.environ.get('TABLE'):
        for k, q in sorted(most.items()): print(*k, *q)
    print(f"steps: {n} different ones, {bad} where something goes through something{'  BAD' if bad else ''}"); return 1 if bad else 0
if __name__ == '__main__': sys.exit(main())
