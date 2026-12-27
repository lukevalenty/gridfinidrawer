"""Names that lie under their things (check.py: name_under): python3 names_under_test.py. A plate with two blocks; a name is right only if it can be read with its own thing out and all others in"""
import os, sys, numpy as np, manifold3d as M
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check as C
box = lambda x0, y0, x1, y1, z0, z1: M.Manifold.cube((x1 - x0, y1 - y0, z1 - z0)).translate((x0, y0, z0))
def names(blocks, at, wall=None, **letters):
    b = box(0, 0, 84, 84, 0, 6); b = b + wall if wall else b; mp = C.Map((-14, -14, 98, 98), .8); T = [dict(name='thing %d' % i, solid=box(*q)) for i, q in enumerate(blocks)]
    near = mp.top(b, 0, 40); HT = [mp.top(t['solid'], t['solid'].bounding_box()[2], t['solid'].bounding_box()[5]) for t in T]
    r = dict(text='Name', **C.name_under(dict(at=at, room=[20, 6], under=0), T, HT, near, mp)); r.update(dict(letter_mm=5, line_mm=1.) | letters)
    R = dict(labels=[r], things=[], all_the_same=False, print=dict(pieces=1, starts_in_air=[], overhangs=[], longest_bridge=0), foot_error=0, sticks_out=[], edges=dict(sharp_mm=0, rims_mm=1)); C.gates(R, {}); return R['gates']['labels seen']
A, B = (10, 10, 40, 70, 6.1, 20), (50, 10, 74, 70, 6.1, 20); fails = 0
for what, got, bad in (('its own thing hides it only while it is there', names([A, B], [25, 40, 6]), ''), ('another thing lies on it', names([A, (10, 30, 40, 50, 21, 30)], [25, 40, 6]), 'hidden'), ('a part of the bin is over it', names([A, B], [25, 40, 6], box(10, 30, 40, 50, 6, 9)), 'hidden'),
                       ('two things look alike', names([A, (50, 10, 80, 70, 6.1, 20)], [25, 40, 6]), 'looks like'), ('small letters', names([A, B], [25, 40, 6], letter_mm=3.3), '4 is the least'), ('thin lines', names([A, B], [25, 40, 6], line_mm=.6), '0.8 is the least')):
    ok = not got if not bad else any(bad in m for m in got); fails += not ok; print('ok  ' if ok else 'FAIL', what, '' if ok else got)
sys.exit(fails > 0)
