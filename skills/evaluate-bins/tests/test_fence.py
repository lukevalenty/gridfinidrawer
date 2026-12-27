#!/usr/bin/env python3
"""When is a thing out of its place? python3 test_fence.py   Boxes in pockets, tight and roomy, flat and sloped floors: it is out when it is over the wall, not after 8 mm of free way."""
import sys, os, math; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../scripts'))
import manifold3d as M
from check import fence_of, free
box = lambda a, b: M.Manifold.cube([q - p for p, q in zip(a, b)]).translate(a); bad = 0
def case(what, wall, slack, slope, want, block=None):
    """a thing 10 deep and 40 high in a pocket: it touches the back wall, `slack` is free before it, its floor falls by `slope` to the back"""
    global bad
    bin_ = box((0, 0, 0), (60, 90, 5 + wall)) - box((5, 40 - slack, 5), (55, 50, 99)) if block is None else block; k = math.tan(math.radians(slope))
    if k: bin_ += M.Manifold.hull_points([(5, 40 - slack, 4), (55, 40 - slack, 4), (5, 50, 4), (55, 50, 4), (5, 40 - slack, 5 + (slack + 10) * k), (55, 40 - slack, 5 + (slack + 10) * k), (5, 50, 5), (55, 50, 5)])
    t = box((10, 40, 5.05 + 10 * k), (50, 49.9, 45)); x = t.bounding_box(); rest = free(t, bin_, (0, -1, 0), 400, 5)
    got = fence_of(lambda up, go: free(t.translate((0, 0, up)), bin_, (0, -1, 0), go, 2), rest, x[5] - x[2], x[4] + 1); ok = want[0] <= got <= want[1]; bad += not ok
    print('ok  ' if ok else 'FAIL', what, got, 'wanted', want)
case('tight pocket', 12, .5, 0, (11, 13)); case('roomy pocket', 12, 12, 0, (11, 13)); case('very roomy pocket', 16, 25, 0, (15, 17))
case('sloped floor, roomy', 16, 14, 10, (13, 17)); case('low wall', 3, 1, 0, (2, 4)); case('no wall', 0, 0, 0, (0, 1), box((0, 0, 0), (60, 90, 5)))
sys.exit(bad > 0)
