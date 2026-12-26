"""Tests pinch() of check.py with things whose room for fingers can be worked out by hand: python3 test_pinch.py. Needs the same as check.py"""
import math, numpy as np, manifold3d as M, check
from binlab import *
def cyl(x, y, d, h, hole=0): c = M.Manifold.cylinder(h, d / 2, d / 2, 64); return (c - M.Manifold.cylinder(h, hole / 2, hole / 2, 64) if hole else c).translate((x, y, 0))
def room(C, d, i):      # two round fingertips, one on each side, through the middle: the widest pair, every degree, 0.6 of play as in check.py
    best = 0
    for a in np.radians(np.arange(0, 180, 1)):
        for w in range(8, 25):
            r = w / 2; e = (d / 2 + r + .6) * np.array([math.cos(a), math.sin(a)])
            if all(np.hypot(*(np.array(C[i]) + s * e - q)) >= d / 2 + r for s in (1, -1) for k, q in enumerate(np.array(C, float)) if k != i): best = max(best, w)
    return best
bad = 0
def case(name, C, d, h, i, hole=0):
    global bad
    T = [cyl(x, y, d, h, hole) for x, y in C]; X = [p[0] for p in C]; Y = [p[1] for p in C]; mp = Map((min(X) - 45, min(Y) - 45, max(X) + 45, max(Y) + 45), .8); H = np.maximum.reduce([mp.top(t, 0, h) for k, t in enumerate(T) if k != i] + [np.zeros((mp.h, mp.w))])
    got = check.pinch(T[i], H, mp, 0, 'adult'); want = min(24, room(C, d, i)); ok = want - 3.2 <= got['finger'] <= want + 1; bad += not ok; print('ok  ' if ok else 'FAIL', name, 'found', got['finger'], 'by hand', want, 'across', got.get('across'))
    if got['finger'] and abs(got['across'] - d) > 1.7: bad += 1; print('FAIL', name, 'does not take it through the middle')
grid = lambda n, m, a, b, half=0: [(x * a + (y % 2) * half * a, y * b) for y in range(m) for x in range(n)]
case('AA, the middle one of a square field', grid(5, 5, 21, 21), 14.5, 50, 12)
case('AA, the middle one, rows moved by half', grid(5, 5, 24, 20, .5), 14.5, 50, 12)
case('sockets in one line', grid(7, 1, 25, 0), 20, 31, 3, 12)
case('hollow as solid', grid(5, 5, 24, 20, .5), 14.5, 50, 12, 10)
case('no room at all', grid(5, 5, 16, 16), 14.5, 50, 12)
print('%d wrong' % bad); raise SystemExit(bad > 0)
