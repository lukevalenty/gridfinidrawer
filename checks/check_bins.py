# Checks the bins (model/lib/bins.scad): python3 check_bins.py [HOW_MANY] [SEED] [FIRST] [EVERY]. Needs numpy, manifold3d, node and openscad (OPENSCAD=...).
#   foot     the standard profile, measured on the finished part at many heights, and a seat in the drawer's own Gridfinity floor without touching it
#   layout   OpenSCAD and configurator/bins_layout.js give the same plan
#   things   the things' own volumes go in and touch nothing; they can be lifted straight out
#   printing one solid piece, nothing starts in the air, nothing thinner than two lines ends in the air, no upward step wider than its layer below allows
import sys, os, json, subprocess, tempfile, numpy as np, manifold3d as M
HERE = os.path.dirname(os.path.abspath(__file__)); MODEL = os.path.join(HERE, '..', 'model'); SCAD = os.environ.get('OPENSCAD', '/opt/homebrew/bin/openscad')
N, SEED, FIRST, EVERY = [int(x) for x in (sys.argv[1:] + ['60', '1', '0', '1'][len(sys.argv) - 1:])]
tmp = tempfile.mkdtemp()
q = lambda v: '[' + ','.join(q(x) for x in v) + ']' if isinstance(v, list) else json.dumps(v, ensure_ascii=False)
def build(code):
    f = os.path.join(tmp, 'x.scad'); o = os.path.join(tmp, 'x.off'); open(f, 'w').write('include <%s/lib/labels_alone.scad>\ninclude <%s/lib/bins.scad>\n$fn=32;\n' % (MODEL, MODEL) + code)
    if os.path.exists(o): os.remove(o)
    r = subprocess.run([SCAD, '--backend=manifold', '-o', o, f], capture_output=True, text=True)
    if 'top level object is empty' in r.stderr: return M.Manifold()
    if 'ERROR' in r.stderr or 'WARNING' in r.stderr: raise Exception(r.stderr[:400])
    if not os.path.exists(o): return M.Manifold()
    return read(o)
def read(o):
    w = open(o).read().split('\n'); i = 1 if w[0].strip() == 'OFF' else 0; nv, nf = [int(x) for x in w[i].replace('OFF', '').split()[:2]]; w = [l for l in w[i + 1:] if l.strip()]
    F = [[int(x) for x in l.split()] for l in w[nv:nv + nf]]; m = M.Mesh64(np.array([l.split()[:3] for l in w[:nv]], np.float64), np.array([[f[1], f[k], f[k + 1]] for f in F for k in range(2, f[0])], np.uint64)); m.merge(); return M.Manifold(m)
def air(m, feet=False):      # what starts in the air (layers of 0.2, cut in their middles), and flat undersides wider than a bridge
    b = m.bounding_box(); prev = m.slice(b[2] + .1); bad = []; h = b[2] + .3
    while h < b[5]:
        cur = m.slice(h)
        for p in cur.decompose():
            if p.area() > .05 and (p ^ prev).area() < .01: bad.append(('starts in the air', round(h, 1), round(p.area(), 2)))
        over = (cur - prev.offset(.45, M.JoinType.Round)).offset(-.3, M.JoinType.Round)      # more than 0.45 beyond the layer below
        for p in ([] if feet and 4.7 < h < 5.1 else over.decompose()):      # (between the feet: 0.5 wide, the standard's own)
            if p.area() > .3: x = p.bounds(); bad.append(('hangs', round(h, 1), [round(v, 1) for v in x]))
        prev = cur; h += .2
    return bad
fails = 0
def say(ok, what):
    global fails
    if not ok: fails += 1; print('FAIL', what, flush=True)
if FIRST == 0:
    m = build('bn_bin("plain",[],1,1,3,true,"none");')
    want = lambda z: 41.5 - 2 * (2.95 - min(z, .8) if z < .8 else 2.15 if z < 2.6 else 2.15 - (z - 2.6)) if z < 4.75 else 41.5
    e = max(abs((lambda b: b[2] - b[0])(m.slice(z).bounds()) - want(z)) for z in np.arange(.05, 6, .1)); say(e < .03, 'foot %.3f' % e)
    lip = lambda z: 41.5 - 2 * (2.6 - z if z < .7 else 1.9 if z < 2.5 else 1.9 - (z - 2.5))
    e = max(abs((lambda s: min(np.ptp(np.array(r)[:, 0]) for r in s.to_polygons()))(m.slice(21 + z)) - lip(z)) for z in np.arange(.05, 4.05, .1)); say(e < .03, 'lip %.3f' % e)
    # a bin on top of a bin: it goes 0.35 down between the slopes of the rim and rests there on all four sides, not on words or a ledge
    def rests(low, up, what):
        lo, hi = -1.5, 1.5
        while hi - lo > .005: mid = (lo + hi) / 2; lo, hi = (lo, mid) if (up.translate((0, 0, 21 - mid)) ^ low).volume() > .02 else (mid, hi)
        b, o = (up.translate((0, 0, 21 - hi - .05)) ^ low).bounding_box(), low.bounding_box(); say(abs(lo - .35) <= .05, '%s: a bin on top goes %.2f down, not 0.35' % (what, lo)); say(b[0] < 5 and b[1] < 5 and o[3] - b[3] < 5 and o[4] - b[4] < 5, '%s: a bin on top does not rest on all four sides' % what)
    rests(m, m, 'empty'); two = build('bn_bin("plain",[["nx",2],["labels",["M3","M4"]]],2,1,3,true,"raised");'); rests(two, two, 'with words')
    subprocess.run([SCAD, '--backend=manifold', '-D', 'part="drawer_floor"', '-D', 'print_layout=false', '-D', 'num_drawers=1', '-D', 'grid_width=2', '-D', 'grid_depth=2', '-o', tmp + '/f.off', MODEL + '/gridfinidrawer.scad'], capture_output=True)
    f = read(tmp + '/f.off')
    two = build('bn_bin("plain",[],2,2,3,false,"none");').translate((0, 0, 5.0)); say(not f.is_empty() and (two ^ f).volume() < .01, 'bin in the drawer floor touches %.3f' % (two ^ f).volume())
    say(all((two.translate((x, y, 0)) ^ f).volume() < .5 for x, y in ((.2, 0), (-.2, .2), (0, -.2))), 'less than 0.2 mm of room in the drawer floor'); print('foot, lip and seat checked', flush=True)
# sockets that stand on something are hollow: drive end down over a square post (1), or drive end up over a round peg (2). Sizes from the standards as bins_layout.scad lists them (bn_nut: size, depth of
# the hexagon, free hole for the bolt; the drive's square at its least), never from the pegs themselves, or a peg that is too thick would go unnoticed
def sockets(c):
    A = dict(c['P']); T = c['plan'][4]; on = c['plan'][1][0][0]; v = [6.35, 9.53, 12.7][0 if A.get('drive', .25) < .3 else 1 if A.get('drive') < .45 else 2]; o = []; S = A.get('sizes') or []
    for i, t in enumerate(T):
        if t[0] != 'cyl' or i >= len(c['plan'][1][0][3]): continue           # (the ratchet in front is solid)
        x, y, z, D, H = t[1:6]
        if on == 'pegs': o.append('translate([%f,%f,%f]) difference() { cylinder(d=%f,h=%f,$fn=64); translate([0,0,-.01]) linear_extrude(%f) square(%f,center=true); }' % (x, y, z, D, H, v * 1.3, v)); continue
        n = S[i]; o.append('let(n=%f,k=%s,w=k>0?k:%f) translate([%f,%f,%f]) difference() { union() { cylinder(d=w,h=%f,$fn=64); translate([0,0,%f]) cylinder(d=%f,h=%f,$fn=64); } translate([0,0,-.01]) cylinder(d=(n+.02)/cos(30),h=bn_look(bn_nut,n,1)+.01,$fn=6); cylinder(d=bn_look(bn_nut,n,2),h=%f,$fn=48); }' % (n, 'n<6.9?(%s?0:bn_sock_neck(n,%d)):0' % (str(A.get('neck', 0) > 0).lower(), 0 if v < 7 else 1 if v < 10 else 2), D, x, y, z, H, .45 * H, D, .55 * H, H))
    rest = [t for i, t in enumerate(T) if t[0] != 'cyl' or i >= len(c['plan'][1][0][3])]
    return 'translate([0,0,bn_floor]) { %s bn_things([0,0,0,0,%s]); }' % (' '.join(o), q(rest))
C = json.loads(subprocess.run(['node', HERE + '/bins_cases.mjs', str(N), str(SEED)], capture_output=True, text=True, check=True).stdout)
f = os.path.join(tmp, 'p.scad'); mine = [c for i, c in enumerate(C) if i % EVERY == FIRST]
open(f, 'w').write('include <%s/lib/bins.scad>\n' % MODEL + ''.join('echo(let(p=%s) [for(i=[0:4]) p[i]]);\necho(p5=%s);\n' % ((lambda s: (s, s))('bn_bin_plan("%s",bn_answers("%s",%s,"%s",%s),%d,%d,%d)' % (c['kind'], c['kind'], q(c['P']), c['style'], str(c['lip']).lower(), c['w'], c['d'], c['u']))) for c in mine))
subprocess.run([SCAD, '-o', tmp + '/p.echo', f], capture_output=True); P = [json.loads(l[6:]) for l in open(tmp + '/p.echo') if l.startswith('ECHO: [')]
def near(a, b): return len(a) == len(b) and all(near(x, y) for x, y in zip(a, b)) if isinstance(a, list) and isinstance(b, list) else abs(a - b) < 2e-3 * max(1, abs(a)) if isinstance(a, (int, float)) and isinstance(b, (int, float)) else a == b
say(len(P) == len(mine), 'layouts: %d of %d' % (len(P), len(mine)))
for c, p in zip(mine, P): say(near(p, c['plan'][:5]), 'layout differs: ' + c['kind'] + ' ' + q(c['P']))
for k, c in enumerate(mine):
    a = '"%s",%s,%d,%d,%d,%s,"%s"' % (c['kind'], q(c['P']), c['w'], c['d'], c['u'], str(c['lip']).lower(), c['style']); name = '%s %s' % (k * EVERY + FIRST, a)
    try:
        b = build('bn_bin(%s);' % a); say(b.status() == M.Error.NoError and not b.is_empty(), 'solid ' + name); say(len([x for x in b.decompose() if x.volume() > .01]) == 1, 'in %d pieces: %s' % (len(b.decompose()), name)); x = b.bounding_box(); say(x[0] > .24 and x[1] > .24 and x[3] < 42 * c['w'] - .24 and x[4] < 42 * c['d'] - .24 and abs(x[2]) < .001, 'outside ' + name)
        # a screw that is shown, standing (its head is as high as its thread is thick) or lying, stays under the rim: the drawer above is only 1 mm away
        for s in c['plan'][1]:
            if s[0] == 'hold': say(s[5] + s[6] <= c['plan'][0] + .01, 'the head of the shown screw is over the rim: %s' % name)
            if s[0] in ('stand', 'lie'): over = (s[5] + s[3] if s[0] == 'stand' else s[3] - .3 + s[6] / 2) - c['plan'][0]; say(over <= 0, 'the shown screw is %.1f over the rim: %s' % (over, name))
        bad = air(b, True); say(not bad, 'over air %s %s' % (bad[:4], name))
        t = build('translate([0,0,bn_floor]) bn_things(bn_bin_plan("%s",bn_answers("%s",%s,"%s",%s),%d,%d,%d));' % (c['kind'], c['kind'], q(c['P']), c['style'], str(c['lip']).lower(), c['w'], c['d'], c['u']))
        if c['kind'] == 'sizes' and c['plan'][1] and c['plan'][1][0][0] in ('pegs', 'nuts'): t = build(sockets(c))
        kn = c['plan'][4][0] if c['kind'] == 'knives' else [0] * 10; lx, ly = [np.tan(np.radians(kn[7])) * f(np.radians(kn[9])) for f in (np.cos, np.sin)]      # knives come out the way they lean, and that way is turned with them
        back = (c['plan'][8] if len(c['plan']) > 8 else dict(c['P']).get('lean', 10)) if c['kind'] == 'upright' else 0
        if c['kind'] == 'upright' and any(p[0] == 'tilt' for p in c['plan'][4]): lx, back = float(np.tan(np.radians(back))), 0      # packs side by side lean to the right
        if not t.is_empty():
            for up in (0, 1.5) if c['kind'] == 'scissors' else (0, 1.5, 6, 12): v = (t.translate((up * lx, up * (ly + np.tan(np.radians(back))), up)) ^ b).volume(); say(v < .5, 'things touch by %.1f mm3 at %s: %s' % (v, up, name))
        e = c['edge']; g = build('bn_fixed("%s",%s,%d,%d,%s,%s,[.3,.3,.3,.3],"%s");' % (c['kind'], q(c['P']), c['w'], c['d'], c['u'] * 7 - 5.8 if c['u'] else 120, q(e), 'raised' if c['style'] == 'click' else c['style'])); say(not g.is_empty() and g.status() == M.Error.NoError, 'fixed ' + name)
        bad = air(g); say(not bad, 'fixed, over air %s %s' % (bad[:3], name))
    except Exception as x: say(False, '%s: %s' % (name, x))
print('%d bins, %d failures' % (len(mine), fails), flush=True); sys.exit(fails > 0)
