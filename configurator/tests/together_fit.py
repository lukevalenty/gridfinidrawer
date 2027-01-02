#!/usr/bin/env python3
"""Is together.js right?  Builds the real parts of random pairs of cabinets, puts them on and beside each other where together.js says, and compares.

  python3 tests/together_fit.py [PAIRS] [SEED] [mode]              needs node, OpenSCAD (OPENSCAD=...), numpy and manifold3d. JOBS=3: three at a time. About 10 s a pair on one processor
  python3 tests/together_fit.py [PAIRS] [SEED] [mode] numbers      the short run, in tests/run.js: builds nothing and needs only node and OpenSCAD. Where the feet, the hollows, the handle's opening and the
                                                                   key pockets of every cabinet are, by together.js and by the model: both have the same sums, and nobody may change one alone

mode: near (default: two cabinets of one size that differ in a few settings), wild (any two designs of one size), old (ordinary settings only),
      spring (the lock with a spring, 3 to 7 wide),
      fixed (pairs that did not fit, after one of the changes that together.js offers).
Reports for every pair: a miss (together.js says it fits, the parts do not), a false alarm (it says they do not fit, but they do), and keys that do not go in.
"""
import json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
NUMBERS = sys.argv[4:5] == ['numbers']; del sys.argv[4:]
if not NUMBERS: import numpy as np, manifold3d as m3
HERE = os.path.dirname(os.path.abspath(__file__)); N, SEED, MODE = (sys.argv[1:] + ['20', '1', 'near'][len(sys.argv) - 1:])[:3]
MODEL = os.environ.get('MODEL', os.path.normpath(os.path.join(HERE, '../../model/gridfinidrawer.scad'))); SCAD = os.environ.get('OPENSCAD', '/opt/homebrew/bin/openscad'); CELL = 1000
PARTS = ['part_asm("cabinet_bottom");', 'part_asm("cabinet_top");', 'feet_assembly();', 'if(lk_on()&&lock_type=="spring"){sl_bar(0);sl_bar(sl_S);sl_frame();translate([0,0,sl_up(sl_S)])sl_frame();sl_cover();}else if(lk_on()){lb_bar(0);lb_bar(lb_S);lp_portal();translate([0,0,lb_L])lp_portal();}', 'if(carry_handle)ch_place(false)carry_handle();',
         'in_drawer(0)translate([0,0,drawer_z(0)])drawer();', 'sbs_key();', 'sbs_tall_key();']
NAMES = 'bottom top feet lock handle drawer key tall'.split()
def man(v):
    u, i = np.unique(np.round(v.reshape(-1, 3), 4), axis=0, return_inverse=True); i = i.reshape(-1, 3); i = i[(i[:, 0] != i[:, 1]) & (i[:, 1] != i[:, 2]) & (i[:, 0] != i[:, 2])]
    m = m3.Manifold(m3.Mesh64(u, i.astype(np.uint64))); return m
NUM = 'echo(str("NUM",[panel_x0,panel_y0,cab_z0-panel_t,panel_x1,panel_y1,cab_z1+panel_t],"|",sbs_enable?sbs_key_y():[],"|",ft_big()?[for(p=ft_pads())for(c=p[0])[c[0],c[1],c[2],c[3],c[4]]]:[for(f=ft_feet())[f[0]-foot_d/2,f[0]+foot_d/2,f[1]-foot_d/2,f[1]+foot_d/2]],"|",ch_slot?ch_open_rect:[],"|",sbs_depth,"|",[len(sd_bottom),len(sd_top)]));'
def build(s):
    code = 'zz=1;' + NUM + ''.join(f'translate([{i * CELL},0,0]){{{c}}}' for i, c in enumerate(PARTS))
    with tempfile.TemporaryDirectory() as t:
        for _ in range(3):
            r = subprocess.run([SCAD, '--backend=manifold', *[x for k, v in s.items() for x in ('-D', f'{k}={json.dumps(v)}')], '-D', 'part="none"', '-D', code, '--export-format', 'binstl', '-o', f'{t}/a.stl', MODEL], capture_output=True, text=True)
            if not r.returncode and os.path.exists(f'{t}/a.stl'): break
        else: raise RuntimeError(r.stderr[-300:])
        b = open(f'{t}/a.stl', 'rb').read()
    V = np.frombuffer(b, dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]), offset=84)['v'].astype(float); C = np.floor((V[:, 0, 0] + 300) / CELL); M = {}
    for i, n in enumerate(NAMES):
        t = V[C == i]
        if len(t): M[n] = man(t - np.array([i * CELL, 0, 0]))
        if n in M and M[n].status() != m3.Error.NoError: raise RuntimeError(f'{n}: {M[n].status()}')
    M['num'] = [json.loads(x) for x in re.search(r'NUM(.*?)"?\n', r.stderr)[1].split('|')]; return M
def numbers(s, a):      # the model's numbers for cabinet s, without building it, beside those of together.js: what is different
    with tempfile.TemporaryDirectory() as t:
        for _ in range(4):      # (on a busy computer OpenSCAD now and then ends without an answer: ask again)
            r = subprocess.run([SCAD, '--backend=manifold', *[x for k, v in s.items() for x in ('-D', f'{k}={json.dumps(v)}')], '-D', 'part="none"', '-D', 'zz=1;' + NUM, '--export-format', 'echo', '-o', f'{t}/a.echo', MODEL], capture_output=True, text=True)
            if os.path.exists(f'{t}/a.echo'): break
        else: return [f'OpenSCAD gave no answer: {r.stderr[-300:]}']
        said = open(f'{t}/a.echo').read() + r.stderr
    m = re.search(r'NUM(.*?)"?\n', said)
    # (these designs did not go through the page's rules, so the model does not take every one. What it says about feet and handle together.js has to know: refused)
    no = re.search(r'ERROR.*', said); known = bool(no and re.search('"(feet|carry handle):', no[0]))
    if no and (a['refused'] or not known): return None
    if no or not m or a['refused']: return [f'together.js says the model {"refuses" if a["refused"] else "takes"} it; the model: {(no or [said[-300:] if not m else "takes it"])[0][:300]}']
    box, keys, feet, room, depth, walls = [json.loads(x) for x in m[1].split('|')]; flat = lambda l: [q for p in l for q in p] if l and isinstance(l[0], list) else l; same = lambda x, y: len(flat(x)) == len(flat(y)) and all(abs(p - q) < .02 for p, q in zip(flat(x), flat(y)))
    both = [('outside', a['box'], box), ('key pockets at', a['keys'], keys), ('feet at', sorted([round(v, 2) for v in p[:4]] for p in a['pads']), sorted([round(v, 2) for v in p[:4]] for p in feet)), ('opening for the handle', a['open'] or [], room), ('pockets this deep', [a['depth']], [depth]), ('feet of a side in bottom and top', a['walls'] or walls, walls)]
    return [f'{what}: {x} in together.js, {y} in the model' for what, x, y in both if not same(x, y)]
def vol(a, b): return max(0, (a ^ b).volume()) if a and b else 0
def stack(U, L, p, q, solid):      # (it finds its place: up to 0.3 to the front or the back)
    a = stack_at(U, L, p, q, solid)
    if a[0] and set(a[0]) <= {'top', 'feet'} and max(a[0].values()) < 60:
        for y in (.15, -.15, .3, -.3):
            b = stack_at(U, L, (p[0], p[1] + y, p[2]), q, solid)
            if not b[0] and b[1] > a[1] - 1: return b
    return a
def stack_at(U, L, p, q, solid):      # the upper cabinet at p on the lower at q: what is in the way, and how far it can slide
    d = np.array(p) - np.array(q); bot = U['bottom'].translate(tuple(d)); hit = {}
    for n in ('top', 'lock', 'handle'):
        if n in L: hit[n] = vol(bot, L[n])
    if 'handle' in L: hit['drawer'] = max(vol(U['drawer'].translate((d[0], d[1] - y, d[2])), L['handle']) for y in range(0, 300, 20))      # (also while it is pulled out)
    free = lambda dx, dy: vol(bot.translate((dx, dy, 0)), L['top']) < .05
    if solid: return {k: round(v, 2) for k, v in hit.items() if v > .05}, min([1.] + [g for g in (.1, .2, .3, .5) if not all(free(*x) for x in ((g, 0), (-g, 0), (0, g), (0, -g)))]), any(free(*x) and free(x[0] / 2, x[1] / 2) for x in ((2, 0), (-2, 0), (0, 2), (0, -2)))
    F = U.get('feet'); 
    if not F: return {k: round(v, 2) for k, v in hit.items() if v > .05}, 1, None
    # rubber gives: its outline, 0.5 smaller all round (0.2 is the click of every hollow), has to be free of the top at every height
    F = F.translate(tuple(d)); T = L['num'][0][5]; lo = F.bounding_box()[2]; worst = 0; slim = {}
    def out(g, dx=0, dy=0): return max(((slim.setdefault((z, g), F.slice(z).offset(-g, m3.JoinType.Round)).translate((dx, dy))) - (m3.CrossSection() if z >= T else gap(z))).area() for z in [*np.linspace(lo + .02, T - .05, 6), T - .79])
    box = m3.CrossSection.square((900, 900)).translate((-300, -300)); cuts = {}
    def gap(z):
        if z not in cuts: cuts[z] = box - L['top'].slice(z)
        return cuts[z]
    if out(.5) > .3: hit['feet'] = out(.5)
    for n in ('lock', 'handle'):
        if n in L: hit[n] = hit.get(n, 0) + vol(F, L[n])
    return {k: round(v, 2) for k, v in hit.items() if v > .05}, 1, any(out(.5, *x) < .3 and out(.5, x[0] / 2, x[1] / 2) < .3 for x in ((2, 0), (-2, 0), (0, 2), (0, -2)))
def check(P):
    out = []; M = {}; lay = P['boards']
    try: M = {k: build(P[k]) for k in 'AB'}
    except Exception as e: return P, [('BUILD', str(e)[:300])]
    for k in 'AB':      # the numbers themselves
        a, b = P['shape'][k], M[k]['num']; f = lambda x: np.array(x, float).ravel()
        if np.abs(f(a['box']) - f(b[0])).max() > .02: out.append(('NUMBER', f'{k} box {np.round(a["box"], 2)} model {np.round(b[0], 2)}'))
        if a['keys'] != b[1]: out.append(('NUMBER', f'{k} pockets {a["keys"]} model {b[1]}'))
        x, y = sorted([list(np.round(p[:4], 2)) for p in a['pads']]), sorted([list(np.round(p[:4], 2)) for p in b[2]])
        if len(x) != len(y) or x and np.abs(np.array(x) - np.array(y)).max() > .02: out.append(('NUMBER', f'{k} feet {x} model {y}'))
    for l in lay:
        cols, B = l['cols'], l['board']
        if l['kind'] == 'on':
            lo, up = cols[0]; hit, tight, loose = stack(M[up], M[lo], B['place'][0][1], B['place'][0][0], P['solid'][up]); says = [i for i in B['issues'] if i['level'] == 'bad']; codes = [i['code'] for i in B['issues'] if i['level'] != 'info' and i['code'] != 'tip']; tag = f'{up} on {lo}'
            real = dict(hit)
            if tight < .2 and not hit: real['tight'] = tight
            miss = real and not says; false = says and not real and tight > .2      # (0.1 to 0.2 mm free: rightly said to be too little)
            if says and says[0]['code'] == 'size': false = False
            out.append(('MISS' if miss else 'FALSE' if false else 'bad' if says else 'ok', f'{tag}: says {codes}, parts {real}'))
            if not says and not hit and loose and 'loose' not in codes: out.append(('LOOSE', f'{tag}: says {codes}, parts can slide 2 mm: {loose}'))
        else:
            n = 0
            for j in B['joints']:
                c = B['from']['sbs_tall_key' if j['kind'] == 'tall' else 'sbs_key']; key = M[cols[c[0]][c[1]]]['tall' if j['kind'] == 'tall' else 'key']; t = P['shape'][cols[c[0]][c[1]]]
                # a key lies on the pocket's floor in the top, and hangs at the pocket's roof in the bottom panel (the rubs there press 0.15 into it: about 0.6 mm3 each)
                top = any(abs(B['place'][a][b][2] + M[cols[a][b]]['num'][0][5] - j['z']) < .3 for a, b in j['cells']); z = max(B['place'][a][b][2] + M[cols[a][b]]['num'][0][5] - P['shape'][cols[a][b]]['depth'] for a, b in j['cells'] if abs(B['place'][a][b][2] + M[cols[a][b]]['num'][0][5] - j['z']) < .3) if top else j['z'] + .3; k = key.translate((j['x'], j['y'], z))
                for a, b in j['cells']:
                    m = M[cols[a][b]]
                    for q in ('bottom', 'top', 'feet'):
                        if q in m:
                            v = vol(k, m[q].translate(tuple(B['place'][a][b])))
                            if v > (6 if q == 'bottom' else .05): out.append(('KEY', f'{cols} {j["kind"]} y {j["y"]:.0f} z {z:.1f}: {v:.2f} mm3 in {cols[a][b]} {q}'))
                    if vol(k.translate((0, 0, 0)), m['top' if top and abs(B['place'][a][b][2] + m['num'][0][5] - j['z']) < .3 else 'bottom'].translate(tuple(B['place'][a][b])).hull()) < 100: out.append(('KEY', f'{cols} {j["kind"]}: not in {cols[a][b]}'))
                n += 1
            m = [(M[cols[a][b]], B['place'][a][b]) for a in range(2) for b in range(len(cols[a]))]
            for i, (x, p) in enumerate(m):
                for y, q in m[i + 1:]:
                    if p[0] != q[0] and max(vol(x[a].translate(tuple(p)), y[b].translate(tuple(q))) for a in ('bottom', 'top') for b in ('bottom', 'top')) > .05: out.append(('PLACE', 'neighbours overlap'))
            out.append(('keys', f'{cols}: {n} keys'))
    return P, out
if __name__ == '__main__':
    pairs = json.loads(subprocess.run(['node', os.path.join(HERE, 'together_test.js'), 'pairs', N, SEED, MODE], capture_output=True, text=True, check=True).stdout); count = {}
    if NUMBERS:
        cabs = [(P[k], P['shape'][k]) for P in pairs for k in 'AB']
        with ThreadPoolExecutor(int(os.environ.get('JOBS', '4'))) as ex: said = list(ex.map(lambda c: numbers(*c), cabs)); bad = [(c, w) for (c, _), w in zip(cabs, said) if w]; out = said.count(None)
        for c, w in bad[:5]: print('WRONG', '\n      '.join(w), '\n     ', json.dumps(c))
        print(f'together.js and the model: {len(cabs)} cabinets, {sum(len(a["pads"]) for _, a in cabs)} pieces of feet, {sum(bool(a["open"]) for _, a in cabs)} with an opening for a handle, {out} that the model does not take, {len(bad)} with other numbers'); sys.exit(bool(bad) or out > len(cabs) / 10)
    with ThreadPoolExecutor(int(os.environ.get('JOBS', '1'))) as ex:
        for i, (P, out) in enumerate(ex.map(check, pairs)):
            for k, t in out:
                count[k] = count.get(k, 0) + 1
                if k.isupper() or os.environ.get('ALL'): print(i, k, t, *(['\n    A', json.dumps(P['A']), '\n    B', json.dumps(P['B'])] if k in ('BUILD', 'NUMBER', 'MISS', 'FALSE', 'KEY') and not os.environ.get('SHORT') else []), flush=True)
    print(count); sys.exit(any(count.get(k) for k in ('BUILD', 'NUMBER', 'MISS', 'KEY', 'PLACE')))
