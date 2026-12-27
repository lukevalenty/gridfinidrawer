#!/usr/bin/env python3
"""Do ordinary combination wrenches fit whose ring is turned 15 degrees and set off to one side? The cases of the evaluate-bins skill have straight rings.
check_wrench_rings.py FOLDER ... : folders written by skills/evaluate-bins/scripts/case.mjs for wrenches on edge. scale=0.9 in front: nine tenths of the case's length (0.96 is Facom's).
Shape after the data sheets of Facom 440 and Stahlwille Open-Box 13. All one way round, all the other way, and neighbours turned against each other. Each has to find its place, turn as far as planned while its
front end is pressed, stay over its own bin's squares, and touch no neighbour."""
import sys, os, math, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'skills', 'evaluate-bins', 'scripts'))
from binlab import *
import check as K
import manifold3d as M
import numpy as np
ip = lambda q, v: float(np.interp(q, [6, 8, 15, 19, 27], v))
def facom(q): return dict(open=ip(q, [14.8, 19.2, 32.6, 41.2, 58]), jaw=ip(q, [4, 4.7, 6.8, 8.3, 11]), ring=ip(q, [10, 12.8, 22.2, 27.8, 39]), thick=ip(q, [5.6, 6.7, 10, 11.9, 15.8]), off=ip(q, [2.9, 3.5, 5.9, 7.2, 10]))
def cyl(d, h): return M.Manifold.cylinder(h, d / 2, d / 2, 64)
def wrench(q, way, length):
    """front of the ring at y = 0, on edge along y, the shank's lower edge at z = 0"""
    f = facom(q); f['L'] = length; sw, st, D, B, t = .8 * q + 1, .36 * q + .6, f['ring'], f['open'], f['thick']; a = math.radians(15)
    ring = (cyl(D, t) - cyl(1.15 * q, t + 9).translate((0, 0, -4))).rotate((0, 90, 0)).translate((-t / 2, 0, 0)).rotate((0, 0, 15)).translate((-(st / 2 + f['off']) + t / 2 * math.cos(a) + D / 2 * math.sin(a), D / 2, 0))
    if way < 0: ring = ring.mirror((1, 0, 0))
    shank = M.Manifold.cube((st, f['L'] - B * .8 - D * .9, sw)).translate((-st / 2, D * .9, -sw / 2))
    jaw = cyl(B, f['jaw']).rotate((0, 90, 0)).translate((-f['jaw'] / 2, 0, 0)) - M.Manifold.cube((f['jaw'] + 4, B, q)).translate((-f['jaw'] / 2 - 2, -q * .25, -q / 2)).rotate((15, 0, 0))
    return (ring + shank + jaw.translate((0, f['L'] - B / 2, 0))).translate((0, 0, sw / 2))
def size(n):
    n = n.replace('"', ''); return float(n) if '/' not in n else 25.4 * float(n.split('/')[0]) / float(n.split('/')[1])
def run(folder, scale=0.96):
    c = K.load(folder); b = c['solid']; W = 42 * c['squares'][0]; bad = []
    for name, ways in (('all one way', lambda i: 1), ('all the other way', lambda i: -1), ('turned against each other', lambda i: 1 - 2 * (i % 2)), ('... and the other two sides', lambda i: 2 * (i % 2) - 1)):
        P, line = [], []
        for i, t in enumerate(c['things']):
            q = size(t['name']); T = t['tip']; ax, ay, az = T['about']; p0, p3 = t['parts'][0], t['parts'][-1]; w = wrench(q, ways(i), scale * (p3[1][3] - p0[3] + p0[5] / 2)); s1, s2 = [p[1:] for p in t['parts'] if p[0] == 'box'][:2]; m = lambda s: (s[0][1] + s[0][3]) / 2
            tilt = math.atan((s2[1] - s1[1]) / (1.25 * (m(s2) - m(s1))))      # the shank's slope from the front to the back rail
            w = w.rotate((math.degrees(tilt), 0, 0)); y0 = t['parts'][0][3] - t['parts'][0][5] / 2; ok = []
            for y in np.arange(y0 - 1, y0 + 9, .5):
                for dx in (0, -.4, .4):
                    for l in (.1, .4, .8):
                        k = w.translate((ax + dx, y, az + l - math.tan(tilt) * (ay - y)))
                        if K.hits(k, b) < .7: ok.append((y, k)); break
                    else: continue
                    break
            if not ok: bad.append('%s, %s: no place' % (name, t['name'])); P.append(None); line.append(t['name'] + ' NO PLACE'); continue
            turn = 0
            for g in np.arange(1, 25, 1.):
                if not any(K.hits(K.turn(k, np.array([ax, ay, az + .1]), np.array([1., 0, 0]), g), b) < .7 for y, k in ok): break
                turn = g
            need = T['angle']; bb = ok[len(ok) // 2][1].bounding_box(); out = max(-bb[0], bb[3] - W)
            if turn + 1 < need: bad.append('%s, %s: turns %d of %.1f' % (name, t['name'], turn, need))
            if out > -.1: bad.append('%s, %s: %.1f over the squares' % (name, t['name'], out))
            P.append(ok); line.append('%s: %.1f long, turns %d (%.1f)' % (t['name'], ok[-1][0] - ok[0][0], turn, need))
        for pick in (0, .5, .999):
            S = [p[int(pick * len(p))][1] if p else None for p in P]
            for i in range(len(S) - 1):
                v = K.hits(S[i], S[i + 1]) if S[i] and S[i + 1] else 0
                if v > .7: bad.append('%s: %s and %s touch by %.0f mm3' % (name, c['things'][i]['name'], c['things'][i + 1]['name'], v))
        print('  ', name, '|', ' | '.join(line), flush=True)
    return bad
if __name__ == '__main__':
    n = 0; sc = 0.96
    for f in sys.argv[1:]:
        if f.startswith('scale='): sc = float(f[6:]); continue
        print(f, flush=True); bad = run(f.rstrip('/'), sc); n += len(bad); print('   FAILED: ' + '; '.join(bad) if bad else '   all fit')
    sys.exit(n > 0)
