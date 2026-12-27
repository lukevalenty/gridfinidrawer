#!/usr/bin/env python3
"""Tests the instruments with shapes whose answers can be worked out by hand: python3 tests/run.py [--quick: without OpenSCAD and Node] [--repo FOLDER: the project whose bins case.mjs reads]
Under a minute. Each line says what is known and what was found. Ends with an error if anything is wrong."""
import sys, os, json, math, subprocess, tempfile, io, contextlib
HERE = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(HERE, '../scripts'); sys.path.insert(0, S)
import numpy as np, manifold3d as M, check as C
from binlab import Map, solid, write
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('ok  ' if ok else 'FAIL', what, '->', got, flush=True)
def about(what, got, lo, hi): say(got is not None and lo <= got <= hi, '%s: %s' % (what, lo if lo == hi else '%s to %s' % (lo, hi)), got)
box = lambda x0, y0, z0, x1, y1, z1: M.Manifold.cube((x1 - x0, y1 - y0, z1 - z0)).translate((x0, y0, z0))
rod = lambda x, y, d, h, z=0, hole=0: solid(['cyl', x, y, z, d, h, 0] + ([hole] if hole else []))
tmp = tempfile.mkdtemp()

print('\n1. The file is closed and one solid')
def off(name, V, F):
    f = os.path.join(tmp, name + '.off'); open(f, 'w').write('OFF\n%d %d 0\n' % (len(V), len(F)) + ''.join('%r %r %r\n' % tuple(map(float, v)) for v in V) + ''.join('3 %d %d %d\n' % tuple(t) for t in F)); return f
def stl(name, V, F):
    f = os.path.join(tmp, name + '.stl'); open(f, 'w').write('solid x\n' + ''.join('facet normal 0 0 0\nouter loop\n' + ''.join('vertex %r %r %r\n' % tuple(map(float, V[i])) for i in t) + 'endloop\nendfacet\n' for t in F) + 'endsolid x\n'); return f
V0 = np.array([[x, y, z] for z in (0, 10) for y in (0, 10) for x in (0, 10)], float); F0 = [(0, 2, 3), (0, 3, 1), (4, 5, 7), (4, 7, 6), (0, 1, 5), (0, 5, 4), (2, 6, 7), (2, 7, 3), (0, 4, 6), (0, 6, 2), (1, 3, 7), (1, 7, 5)]
two = lambda dx, dy: (np.r_[V0, V0 + (dx, dy, 0)], F0 + [tuple(i + 8 for i in t) for t in F0])
for what, (V, F), word in (('a cube', (V0, F0), ''), ('a cube with a triangle without area', (np.r_[V0, [[0, 0, 0]]], F0 + [(0, 8, 1)]), ''), ('a cube without one triangle', (V0, F0[1:]), '3 open edges'), ('one triangle the wrong way round', (V0, [F0[0][::-1]] + F0[1:]), 'wrong way round'),
                           ('two cubes that share only an edge', two(10, 10), 'touches itself in 1 edges'), ('two cubes apart', two(20, 0), '2 solids'), ('two cubes 0.00003 apart, one edge in the page\'s file', two(10.00003, 10), 'touches itself in 1 edges'), ('inside out', (V0, [t[::-1] for t in F0]), 'inside out')):
    for w in (off, stl): r = C.closed(w('c', V, F), '0.00003' not in what); say(any(word in m for m in r) if word else not r, what + (': ' + word if word else ': nothing wrong'), r)

print('\n2. The covered drawer: a bin ends at 7 n + 4.4 at the most, things at 7 n + 4.5; the drawer above is at 7 n + 5.4')
for b_, h, n in ((18.4, 18.4, 2), (25.4, 25.4, 3), (32.4, 32.4, 4), (32.6, 32.6, 5), (45.8, 52.8, 7), (22, 60.47, 8), (22, 60.7, 9)): about('bin %s, things %s high' % (b_, h), C.drawer(b_, h), n, n)
about('no room for stacking: things only 0.1 over 7 n', C.drawer(18, 56.1, False), 8, 8); about('... 60.47 then needs', C.drawer(18, 60.47, False), 9, 9); about('a gap of 2 instead of 1: 5.5 over', C.drawer(22, 61.4, True, 2.), 8, 8)

print('\n3. Fingers')
def field(T, i, who='adult', wall=0):
    X = np.array([t.bounding_box() for t in T]); mp = Map((X[:, 0].min() - 45, X[:, 1].min() - 45, X[:, 3].max() + 45, X[:, 4].max() + 45), .8); H = np.maximum.reduce([mp.top(t, 0, t.bounding_box()[5]) for k, t in enumerate(T) if k != i] + [np.full((mp.h, mp.w), float(wall))]); return C.pinch(T[i], H, mp, 0, who)
def room(P, d, i):      # two round fingertips, one on each side, through the middle: the widest pair, every degree, 0.6 of play as in check.py
    best = 0
    for a in np.radians(np.arange(0, 180, 1)):
        for w in range(8, 25):
            e = (d / 2 + w / 2 + .6) * np.array([math.cos(a), math.sin(a)])
            if all(np.hypot(*(np.array(P[i]) + s * e - q)) >= d / 2 + w / 2 for s in (1, -1) for k, q in enumerate(np.array(P, float)) if k != i): best = max(best, w)
    return best
grid = lambda n, m, a, b, half=0: [(x * a + (y % 2) * half * a, y * b) for y in range(m) for x in range(n)]
for name, P, d, h, i, hole in (('AA, the middle one of a square field', grid(5, 5, 21, 21), 14.5, 50, 12, 0), ('AA, rows moved by half', grid(5, 5, 24, 20, .5), 14.5, 50, 12, 0), ('sockets in one line', grid(7, 1, 25, 0), 20, 31, 3, 12), ('hollow as solid', grid(5, 5, 24, 20, .5), 14.5, 50, 12, 10), ('no room at all', grid(5, 5, 16, 16), 14.5, 50, 12, 0)):
    g = field([rod(x, y, d, h, 0, hole) for x, y in P], i); w = min(24, room(P, d, i)); about(name, g['finger'], max(0, w - 3.2), w + 1)
    if g['finger']: about('... taken through its middle, %s thick' % d, g['across'], d - 1.7, d + 1.7)
lie = lambda x, l=120, d=27: solid(['ycyl', x, 0, l, 14, d])
about('three rods of 120 side by side: longer than a hand, not taken at the two ends', field([lie(-29), lie(0), lie(29)], 1)['finger'], 0, 0); about('one rod of 120 alone', field([lie(0)], 0)['finger'], 24, 24)
short = field([lie(-29, 60), lie(0, 60), lie(29, 60)], 1); about('three rods of 60: at the two ends, yes', short['finger'], 24, 24); about('... 60 across', short['across'], 57, 62)
bottle = lambda x, y, cap=20, up=33: box(x - 17.5, y - 17.5, 0, x + 17.5, y + 17.5, 50) + rod(x, y, cap, up, 49.9); P = grid(3, 3, 40, 40)
about('bottles 35 square, 5 apart, with caps of 20: by the cap, as if there were only the caps', field([bottle(*p) for p in P], 4)['finger'], min(24, room(P, 20, 4)) - 3.2, 24); about('... with caps of 28', field([bottle(*p, 28) for p in P], 4)['finger'], room(P, 28, 4) - 3.2, room(P, 28, 4) + 1); about('... 20 across', field([bottle(*p) for p in P], 4)['across'], 18.4, 22.6)
about('the same with caps only 6 high: nothing to hold', field([bottle(*p, 20, 6) for p in P], 4)['finger'], 0, 0)
cone = lambda x, y: M.Manifold.cylinder(50, 17.5, 2, 64).translate((x, y, 0)); about('cones: no part keeps its width, so only the foot counts, where the neighbours are', field([cone(*p) for p in grid(3, 3, 36, 36)], 4)['finger'], 0, room(grid(3, 3, 36, 36), 32, 4) + 1)
key = lambda x: solid(['ycyl', x, 0, 90, 3, 3]) + rod(x, 1.5, 3, 25, 1.5); g = field([key(-22), key(0), key(22)], 1, 'adult', 12); about('a hex key, 12 deep in the bin, its short arm stands at the very end, free from front and back', g['finger'], 24, 24)
ring = lambda y, x=0: ['xcyl', x - 7.5, x + 7.5, y, 22.1, 44, 30]; Q = [(x, y) for x in (-32.4, -16.2, 0, 16.2, 32.4) for y in (0, 57.7)]; i = Q.index((0, 0)); a, b_ = (field([solid(ring(y, x)[:n]) for x, y in Q], i, 'adult')['finger'] for n in (7, 6)); say(a == b_ <= 16, 'standing rolls: a finger from above does not get into the hole, as if they were discs', (a, b_))
about('a flat roll, 90 wide with a hole of 40: one finger goes into the hole', field([rod(0, 0, 90, 19, 0, 40)], 0)['finger'], 24, 24); r90, r96, r108 = (field([rod(0, 0, d, 19, 0, 6)], 0) for d in (88, 96, 108)); say(r90['finger'] == 24 and not r90.get('wide'), 'a disc of 88 with a hole of 6: held across', r90)
say(r96['finger'] >= 20 and r96.get('wide'), 'a disc of 96: only with the hand spread, a note', r96); about('a disc of 108: wider than a hand', r108['finger'], 0, 0)
g = C.under_head((0, 0, 10.1), rod(0, 6, 12, 4, 10.1), box(-20, 3, 0, 20, 20, 10)); say(all(2.7 <= v <= 3.05 for v in g.values()), 'a head that sticks out 3 over its step: a fingertip gets 3 under it', g)
g = C.under_head((0, 0, 10.1), rod(0, 6, 12, 4, 10.1), box(-20, -30, 0, 20, 20, 10)); say(all(v == 0 for v in g.values()), 'a head that lies on its step: 0', g)

def arm(lean, along): return M.Manifold.hull(rod(0, 0, 5, .1, 10) + rod(0, 40 * math.sin(math.radians(lean)), 5, .1, 10 + 40 * math.cos(math.radians(lean)))) + box(-2.5, -90 if along else -2.5, 7, 2.5, 2.5, 11)
wall_ = lambda x0, y0, x1, y1: box(x0, y0, 0, x1, y1, 45); A_ = arm(45, True); top_y = 40 * math.sin(math.radians(45))
g = field([wall_(-60, top_y + 7, 60, top_y + 12), wall_(-60, -9, -20, 0), A_], 2); about('an arm that leans by 45, free on both sides: taken straight across', g['finger'], 20, 24); say(g['finger'] and abs((g['turn'] % 180 + 90) % 180 - 90) <= 32, '... not along the lean', g.get('turn'))
g = field([wall_(-13, -100, -8, 60), wall_(8, -100, 13, 60), A_], 2); about('walls 5 beside it, free before and behind: there fingers slip off', g['finger'], 0, 8)

def turns(P, d, walls): T = [dict(name='cell %d' % (k + 1), solid=rod(x, y, d, 45)) for k, (x, y) in enumerate(P)]; mp = Map((-60, -60, 160, 160), .8); return C.in_order(list(range(len(P))), T, [mp.top(t['solid'], 0, 45) for t in T], np.maximum.reduce([np.zeros((mp.h, mp.w))] + [mp.top(w, 0, 99) for w in walls]), mp, 0)
P = grid(3, 5, 14, 14); g = turns(P, 10, []); about('cells of 10, 4 apart in both directions: straight through the middle 9.8, but at an outer corner 270 degrees are free, so two fingers up to 18 hold it from outside, each 15 degrees off square', g['least_finger'], 14, 18)
about('... the middle one, all others there: 9.8 on the diagonals', field([rod(x, y, 10, 45) for x, y in P], 7)['finger'], 0, 10)
g = turns(P, 10, [box(-13, -13, 0, -9, 69, 60), box(37, -13, 0, 41, 69, 60), box(-13, -13, 0, 41, -9, 60), box(-13, 65, 0, 41, 69, 60)]); say(g['least_finger'] < 13 and g['at_step'] == 1, '... with walls 4 beside them all round: stuck at the first', g)
P = grid(3, 5, 20, 20); g = turns(P, 10, []); f_ = field([rod(x, y, 10, 45) for x, y in P], 7)['finger']; say(g['least_finger'] >= 14 and g['count'] == 15, '20 apart: every step has the 17 of the diagonal at least; the middle one alone is asked nothing (%s)' % f_, g)
P = grid(5, 1, 13, 0); g = turns(P, 10, []); say(g['least_finger'] >= 20, 'one row, 3 apart, free before and behind: 20 and more at every step', g)
P = grid(1, 5, 0, 12.); g = turns(P, 10, [box(-13, -40, 0, -9, 90, 60), box(9, -40, 0, 13, 90, 60)]); say(g['least_finger'] < 13 and g['at_step'] == 1, 'one row between walls 4 beside it: stuck at the first', g)

print('\n4. When a thing is out of its place')
def fence(t, wall, half, y=(0, -1, 0)):
    x = t.bounding_box(); leave = x[4] + 1; rest = C.free(t, wall, y, leave, .5); v = np.array(y); return C.fence_of(lambda up, go: C.free(t.translate((0, 0, up)), wall, y, go, 1), rest, x[5] - x[2], leave, half, lambda up, go: C.free(t.translate(tuple(v * go + (0, 0, up))), wall, (0, 0, -1), up, .5) > up - .35)
def pocket(what, wall, slack, slope, lo, hi):      # a thing 10 deep and 40 high touches the back wall of its pocket, `slack` is free before it, its floor rises by `slope` to the front
    k = math.tan(math.radians(slope)); b = box(0, 0, 0, 60, 90, 5 + wall) - box(5, 40 - slack, 5, 55, 50, 99)
    if k: b += M.Manifold.hull_points([(5, 40 - slack, 4), (55, 40 - slack, 4), (5, 50, 4), (55, 50, 4), (5, 40 - slack, 5 + (slack + 10) * k), (55, 40 - slack, 5 + (slack + 10) * k), (5, 50, 5), (55, 50, 5)])
    about(what, fence(box(10, 40, 5.05 + 10 * k, 50, 49.9, 45), b, 5), lo, hi)
pocket('tight pocket, wall 12', 12, .5, 0, 11, 13); pocket('12 of room in it, wall 12', 12, 12, 0, 11, 13); pocket('25 of room in it, wall 16', 16, 25, 0, 15, 17); pocket('sloped floor and room, wall 16', 16, 14, 10, 13, 17); pocket('wall 3', 3, 1, 0, 2, 4)
about('no wall', fence(box(10, 40, 5.05, 50, 49.9, 45), box(0, 0, 0, 60, 90, 5), 5), 0, 0)
roll = solid(['xcyl', 5, 55, 60, 25.05, 40]); about('a worn roll of 40 before a rail 17 high: its lowest point has to come over it', fence(roll, box(0, 0, 0, 60, 90, 5) + box(0, 30, 0, 60, 38, 22), 20), 17, 17.5)
about('a rail of 2 and a wall of 12 further on: out of its place at 2', fence(box(10, 60, 5.05, 50, 70, 30), box(0, 0, 0, 60, 90, 5) + box(0, 55, 0, 60, 58, 7) + box(0, 10, 0, 60, 13, 17), 5), 2, 2.5)

k_ = [('disc of 40 and 12, with an opening to each side, moved by parts of a pixel', [field([rod(dx, dx / 3, 40, 12, 5), box(-60, 9 + 11, 0, 60, 26, 40), box(-60, -26, 0, 60, -20, 40)], 0)['finger'] for dx in (0, .13, .27, .41, .55, .69)])]
for what, got in k_: say(min(got) >= 20, what + ': 20 and more each time', got)
Y_ = M.Manifold.batch_boolean([box(-27, 0, 5, 27, 60, 17)] + [M.Manifold.hull(rod(s * 4, -5, 10, 12, 5) + rod(s * 22, -70, 10, 12, 5)) for s in (1, -1)], M.OpType.Add); wa = lambda g: [box(27 + g, -80, 0, 30 + g, 70, 30), box(-30 - g, -80, 0, -27 - g, 70, 30)]
g = field([Y_] + wa(20), 0); say(g['finger'] >= 20 and g['across'] < 25, 'pliers that stand open: a finger in the gap, the thumb outside, round one arm of 10', g)
g = field([Y_ + box(-27, -75, 5, 27, 1, 17)] + wa(2), 0); say(g['finger'] <= 8, 'the same without a gap and with walls 2 beside it: nothing', g)

print('\n5. When a standing thing falls over, without anything beside it')
mp = Map((-50, -50, 92, 92), .4); inside = np.zeros((mp.h, mp.w), bool); e = int(round(50 / .4)); inside[e:-e, e:-e] = True
hm = lambda b: np.where(inside, np.maximum(mp.top(b, 0, b.bounding_box()[5], .4), 0), 30.); plate = box(0, 0, 0, 42, 42, 5); v = lambda h: math.sqrt(2 * 9.81 * h / 1000)
t = box(6, 16, 5, 36, 26, 45); f = C.topples(t, hm(plate), mp, 1); h = math.hypot(40, 10) / 2 - 20; about('a block 40 high and 10 thick on a plate: its middle rises %.2f over its edge' % h, f['m_s'], v(h) - .03, v(h) + .05)
f = C.topples(box(16, 6, 5, 26, 36, 45), hm(plate), mp, 0); about('the same, thin from left to right', f['m_s'], v(h) - .03, v(h) + .05)
wall = lambda hi, gap=.4: plate + box(0, 16 - gap - 3, 5, 42, 16 - gap, 5 + hi) + box(0, 26 + gap, 5, 42, 29 + gap, 5 + hi)
k = box(20, 3, 5.3, 22, 39, 7.3) + box(20, 37, 5.3, 22, 39, 25); slot = plate + box(0, 0, 5, 42, 42, 13) - box(19.7, 2, 5.2, 22.3, 40, 20); f = C.topples(k, hm(slot), mp, 0); say(f['m_s'] > .25, 'a hex key in a slot, only its thin short arm stands up: the slot holds it at that arm', f)
f = C.topples(t, hm(wall(26)), mp, 1); say(f['m_s'] >= .5, 'the same in a tight slot 26 deep, over its balance point: held', f)
lean = box(6, 21, 5, 36, 26, 45).translate((-21, -26, -5)).rotate((-10, 0, 0)).translate((21, 26, 5)); lean = lean.translate((0, 0, 5.05 - lean.bounding_box()[2])); back = lambda hi, y0: plate + box(0, 0, 5, 42, y0, 5 + hi) + box(0, 26 + hi * math.tan(math.radians(10)) + .6, 5, 42, 42, 5 + hi); y0 = lean.bounding_box()[1]
f = C.topples(lean, hm(back(12, 6)), mp, 1); say(f['m_s'] < .3 and f['to'] == 'back', 'a pack 5 thick leans by 10 on a wall of 12, with 9 of room before its foot: the foot slides, over it goes', f)
g = C.topples(lean, hm(back(26, y0 - .5)), mp, 1); say(g['m_s'] > .4, 'on a wall of 26, over its balance point, no room before its foot: held', g)

print('\n   Scissors: points under a roof'); s_ = box(18, 10, 5.1, 24, 80, 9); tray = box(0, 0, 0, 42, 84, 5) + box(0, 0, 0, 42, 2, 12) + box(0, 82, 0, 42, 84, 16) + box(0, 60, 14, 42, 84, 16)
f = C.pulled_out(s_, tray, (0, -1), 16); say(f and f['pulled_mm'] >= 18, 'its last 20 lie under a roof that is 5 higher: lifted and pulled by 20 it comes out', f); say(C.pulled_out(s_, tray - box(0, -1, 5, 42, 3, 20) + box(0, 58, 4, 42, 60, 16) - box(17.5, 57, 5, 24.5, 61, 9.4), (0, -1), 16) is not None, 'through a hole with 0.4 of air: straight to the front it still slides out, if nothing is in front', '')
f = C.pulled_out(s_, tray + box(0, 58, 4, 42, 60, 16) - box(17.5, 57, 5, 24.5, 61, 9.4), (0, -1), 16); say(f is None, '... with a wall in front: shut in, no way', f)

print('\n6. Names under their things')
def names(blocks, at, wall=None, **letters):
    b = box(0, 0, 0, 84, 84, 6); b = b + wall if wall else b; mp = Map((-14, -14, 98, 98), .8); T = [dict(name='thing %d' % i, solid=box(x0, y0, z0, x1, y1, z1)) for i, (x0, y0, x1, y1, z0, z1) in enumerate(blocks)]
    near = mp.top(b, 0, 40); HT = [mp.top(t['solid'], t['solid'].bounding_box()[2], t['solid'].bounding_box()[5]) for t in T]; r = dict(text='Name', **C.name_under(dict(at=at, room=[20, 6], under=0), T, HT, near, mp)); r.update(dict(letter_mm=5, line_mm=1.) | letters)
    R = dict(labels=[r], things=[], all_the_same=False, closed=[], print=dict(pieces=1, starts_in_air=[], overhangs=[], longest_bridge=0), bin_high=20, in_order=[], alike=[], foot_error=0, sticks_out=[], edges=dict(sharp_mm=0, rims_mm=1, at_heights={})); C.gates(R, {}); return R['gates']['labels seen']
A, B = (10, 10, 40, 70, 6.1, 20), (50, 10, 74, 70, 6.1, 20); at = [25, 40, 6]
for what, got, word in (('its own thing hides it only while it is there: seen', names([A, B], at), ''), ('another thing lies on it', names([A, (10, 30, 40, 50, 21, 30)], at), 'hidden'), ('a part of the bin is over it', names([A, B], at, box(10, 30, 6, 40, 50, 9)), 'hidden'), ('two things look alike', names([A, (50, 10, 80, 70, 6.1, 20)], at), 'looks like'), ('small letters', names([A, B], at, letter_mm=3.3), '4 is the least'), ('thin lines', names([A, B], at, line_mm=.6), '0.8 is the least')):
    say(any(word in m for m in got) if word else not got, what, got)

print('\n7. A bin on top of a bin')
fr = lambda a, z0, b, z1: M.Manifold.hull_points([(s * r, t * r, z) for r, z in ((a, z0), (b, z1)) for s in (-1, 1) for t in (-1, 1)]).translate((21, 21, 0)); low = box(.25, .25, 5, 41.75, 41.75, 24) - M.Manifold.hull_points([(21 + s * r, 21 + t * r, z) for r, z in ((18, 21), (21.1, 24.1)) for s in (-1, 1) for t in (-1, 1)]) - box(3, 3, 19, 39, 39, 21.1)      # a rim with slopes of 45 degrees, and a foot that is 0.35 smaller all round
up = fr(17.65, 0, 20.75, 3.1) + box(.25, .25, 3.1, 41.75, 41.75, 12); g = C.stacks(low, 21, up); say(abs(g['goes_down_mm'] - .35) < .02 and g['on_all_sides'], 'the foot is 0.35 smaller than the rim: it goes 0.35 down and rests all round', g)
g = C.stacks(low + box(15, 1, 20, 27, 4, 23.5), 21, up); say(g['goes_down_mm'] < .3 or not g['on_all_sides'], 'a word sticks out of the front rim: found', g)

print('\n8. A whole case: a ring on a thin peg, a screw to look at')
d = os.path.join(tmp, 'peg'); os.makedirs(d, exist_ok=True); peg = box(.25, .25, 0, 41.75, 41.75, 6) + rod(21, 21, 8, 12, 5.9) + (box(2, 2, 5.9, 8, 8, 14) - rod(5, 5, 3.4, 20, 7)); write(peg, d + '/bin.off')
json.dump(dict(name='peg', squares=[1, 1], floor=6, bin='bin.off', things=[dict(name='ring', parts=[['cyl', 21, 21, 6.1, 20, 20, 0, 12]]), dict(name='M3', sample=True, under=[5, 2, 14.1], parts=[['cyl', 5, 5, 8, 3, 6.2, 0], ['cyl', 5, 5, 14.1, 6, 3, 0]])]), open(d + '/case.json', 'w'))
with contextlib.redirect_stdout(io.StringIO()): R = C.run(d)
q = R['things'][0]; about('ring with a hole of 12 on a peg of 8: slides 4 in all (long steps jump over the peg)', q['play_x'], 3.8, 4.15); about('... it must rise over the peg, 17.9 - 6.1', q['fence']['front'], 11.5, 12.5); about('... leaves at sqrt(2 g h)', q['leaves_at_m_s'], .47, .5)
m = R['things'][1]; say(m['name'] == 'M3' and m['adult']['finger'] < 13 and not R['gates']['comes out'], 'the screw to look at is measured (%s), but it is no gate that fingers cannot take it' % m['adult']['finger'], R['gates']['comes out']); say(R['space']['things'] == 1, '... and it does not count as a thing kept', R['space']['things'])

print('\n8b. Words and marks in a second color: each a body of its own, flush, in the plate it belongs to')
import marks as K
plate = box(0, 0, 0, 40, 40, 6); line = box(5, 10, 5.6, 35, 10.8, 6); ring = rod(20, 25, 12, .4, 5.6) - rod(20, 25, 10.5, 1, 5); groove = box(5, 32, 5.2, 35, 33, 7)
def marked(name, body, ink, texts=(), front=''):
    e = os.path.join(tmp, name); os.makedirs(e, exist_ok=True); write(body, e + '/mark_body.off')
    if ink is not None: write(ink, e + '/mark_ink.off')
    return K.marks(e, dict(marks=dict(body='mark_body.off', ink='mark_ink.off' if ink is not None else '', texts=list(texts), front=front)))['bad']
word = [dict(text='M3', at=[20, 10.4, 6])]; all_ = line + ring
for what, r, want in (('a line and a ring, flush', marked('m1', plate - all_, all_, word), ''), ('the ring is left out: only cut', marked('m2', plate - all_, line, word), 'marking cut in'), ('a groove nobody colored', marked('m3', plate - all_ - groove, all_, word), 'marking cut in'),
                      ('a line only raised', marked('m4', plate - ring + box(5, 10, 5.9, 35, 10.8, 6.4), ring), 'marking raised'), ('the word is left out', marked('m5', plate, None, word), 'word "M3" has no body'), ('no words on the front side', marked('m6', plate - all_, all_, word, 'Metric'), 'front side'),
                      ('0.4 above the plate', marked('m7', plate, line.translate((0, 0, .4))), 'stand out'), ('it hangs in the air', marked('m8', plate, line.translate((0, 0, 5))), 'in the air')): say(any(want in b for b in r) if want else not r, what + (': ' + want if want else ': nothing wrong'), r)

if '--quick' not in sys.argv:
    print('\n9. The pictures show the bin, or say that they do not')
    import look
    from PIL import Image
    near = V0 * 3 + (6, 6, 0); near = np.r_[near, [near[7] - (.0002, 0, 0)]]; F = [t for t in F0 if t != (4, 5, 7)] + [(4, 5, 8), (5, 7, 8), (4, 8, 7)]; e = os.path.join(tmp, 'pic'); os.makedirs(e, exist_ok=True); os.replace(off('pic', near, F), e + '/bin.off')      # a cube of 30 with two points 0.0002 apart, which OpenSCAD joins
    json.dump(dict(name='cube', squares=[1, 1], bin='bin.off', things=[]), open(e + '/case.json', 'w'))
    with contextlib.redirect_stdout(io.StringIO()): look.run(e)
    im = Image.open(e + '/sheet.png'); a = np.asarray(im, int)[:, 640:1280][:512]; corner, middle = a[500, 20], a[256, 320]; say(abs(corner - middle).max() > 8, 'two points 0.0002 apart: the cube is in the picture', (corner.tolist(), middle.tolist()))
    keep = look.write; look.write = lambda m, f: open(f, 'w').write('OFF\n4 3 0\n0 0 0\n30 0 0\n0 30 0\n0 0 30\n3 0 2 1\n3 0 1 3\n3 0 3 2\n')
    try: look.run(e); got = 'no error'
    except SystemExit as x: got = str(x).split('\n')[0]
    look.write = keep; say('missing' in got, 'a solid that OpenSCAD cannot read stops it', got.split(', ')[-1])

    print('\n10. case.mjs: as many things as were asked for, as high as the page says, none in another')
    repo = os.path.abspath(sys.argv[sys.argv.index('--repo') + 1] if '--repo' in sys.argv else os.environ.get('BINS_REPO') or os.path.join(HERE, '../../..')); run = lambda *a: subprocess.run(['node', S + '/case.mjs', *a, '--repo', repo], capture_output=True, text=True); sets = [l.split('\t') for l in run('--list').stdout.split('\n') if l]
    say(len(sets) > 0, 'the project has ready sets', len(sets)); seen = set()
    for kind, name in sets:
        if kind in seen or kind not in ('lanes', 'wrenches', 'knives', 'hexkeys', 'rounds', 'upright'): continue
        seen.add(kind); f = os.path.join(tmp, kind); r = run(kind, name, f)
        if r.returncode: say(False, '%s, %s' % (kind, name), r.stderr[-300:]); continue
        c = C.load(f); top = float(r.stdout.split('with things ')[1].split(' ')[0]); high = max([c['solid'].bounding_box()[5]] + [t['solid'].bounding_box()[5] for t in c['things']]); hit = max([C.hits(a['solid'], b['solid']) for i, a in enumerate(c['things']) for b in c['things'][:i]] or [0])
        say(abs(high - top) <= .75 and hit < .5, '%s, %s: %d things, %s high' % (kind, name, len(c['things']), top), 'high %.2f, into each other %.2f mm3' % (high, hit))
print('\n%s' % ('all right' if not bad else '%d WRONG' % bad)); sys.exit(bad > 0)
