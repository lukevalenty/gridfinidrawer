#!/usr/bin/env python3
"""Measures a bin with its things: python3 check.py FOLDER [FOLDER ...]   (each with a case.json, see references/case.md)
Writes FOLDER/check.json and prints it in short. Everything is computed from the shapes: it does not replace a print.
Needs numpy, scipy, manifold3d, pillow (requirements.txt). About 10 to 60 seconds for a bin."""
import sys, os, re, json, math, time, copy, heapq, numpy as np, manifold3d as M
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from binlab import *
from marks import marks
G = 9.81
LAYER, LINE = .2, .42
ADULT, CHILD = 20, 12           # width of a fingertip with room for its nail: a large man's index finger, a five-year-old's (references/numbers.md)
SPAN = {'adult': 90, 'child': 50}; WIDE = 100    # widest flat thing taken between thumb and fingers of one hand. Small hands reach about 85; up to WIDE a grown hand still can: a note, no fault
r1 = lambda v, n=1: None if v is None else round(float(v), n)

UNIT, RIM, AIR = 7, 4.4, .9
def over(stacking_room=True, gap=1.):
    """how far loose things may reach over n x 7 in a drawer of n steps with a covered drawer above: the room for the edge other bins stand in (bin_stacking_lip), the gap over it (cover_gap), and 0.9 of air that has to stay. 4.5 as the project is set"""
    return (RIM if stacking_room else 0) + gap - AIR
def drawer(bin_high, high, stacking_room=True, gap=1.):
    """the lowest covered drawer: the bin may be n x 7 + 4.4 high at the most (n x 7 without room for stacking), things may reach n x 7 + over()"""
    return max(1, *(math.ceil((h - r - .05) / UNIT) for h, r in ((bin_high, RIM if stacking_room else 0), (high, over(stacking_room, gap)))))

def closed(f, single):
    """reads a file back, twice: points that are the same to 8 digits are one point (as trimesh and slicers do), and points that are the same to 0.0001 mm (as the page does, configurator/plater.js, when it writes the file to print).
    Then every edge has to belong to two triangles that run the same way round, manifold3d has to take it as it is, and it has to be one solid. (Triangles without any area do no harm: they are left out)"""
    V, F0 = soup(f)
    for digits, how in ((1e8, 'as it is'), (1e4, 'as the page writes it')):
        U, at = np.unique(np.floor(V.astype(np.float32).astype(float) * digits + .5), axis=0, return_inverse=True); U = U / digits; F = at.reshape(-1)[F0.astype(int)]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; bad = []; name = '%s, %s' % (os.path.basename(f), how)
        if len(F) == 0: return ['%s is empty' % name]
        E = np.r_[F[:, :2], F[:, 1:], F[:, ::2][:, ::-1]]; key, n = np.unique(np.sort(E, 1), axis=0, return_counts=True); one, more = int((n % 2 == 1).sum()), int(((n % 2 == 0) & (n > 2)).sum())
        if one: bad.append('%s: not closed, %d open edges, the first at %s' % (name, one, [r1(v) for v in U[key[np.argmax(n % 2 == 1)]].mean(0)]))
        if more: bad.append('%s: touches itself in %d edges, the first at %s' % (name, more, [r1(v) for v in U[key[np.argmax((n > 2) & (n % 2 == 0))]].mean(0)]))
        if not one and not more and len(np.unique(E, axis=0)) != len(E): bad.append('%s: some triangles are the wrong way round' % name)
        try: m = M.Manifold(M.Mesh64(U, F.astype(np.uint64))); why = '' if m.status() == M.Error.NoError else m.status()
        except Exception as x: why = x
        if why: bad += [] if bad else ['%s: not a solid for manifold3d, %s' % (name, why)]
        elif m.volume() <= 0: bad.append('%s: inside out' % name)
        elif single:
            k = len([p for p in m.decompose() if p.volume() > .01])
            if k != 1: bad.append('%s: %d solids, not one' % (name, k))
        if bad: return bad
    return []

def stacks(low, high_at, up=None):
    """a bin on top of this one, high_at over it: how far it goes down between the slopes of the rim until it rests (0.35 is right), and whether it rests on all four sides, not on a word or a ledge"""
    up = up or low; lo, hi = -1.5, 1.5
    while hi - lo > .005:
        m = (lo + hi) / 2
        if hits(up.translate((0, 0, high_at - m)), low) > .02: hi = m
        else: lo = m
    t, o = (up.translate((0, 0, high_at - hi - .05)) ^ low).bounding_box(), low.bounding_box(); return dict(goes_down_mm=r1(lo, 2), on_all_sides=bool(t[0] < 5 and t[1] < 5 and o[3] - t[3] < 5 and o[4] - t[4] < 5))

def printing(b, sq, floor=5.8):
    """what a slicer would meet: starts in the air, overhangs, bridges, thin walls, plastic, a rough time"""
    bb = b.bounding_box(); prev = b.slice(bb[2] + .1); air, hang, bridge = [], [], []; z = bb[2] + .3; A, P, S = [prev.area()], [], []; thin = 0; thin_at = None; secs = [prev]
    while z < bb[5]: secs.append(b.slice(z)); z += LAYER
    for i, c in enumerate(secs):
        z = bb[2] + .1 + i * LAYER
        P.append(sum(float(np.sum(np.hypot(*(np.asarray(r) - np.roll(np.asarray(r), -1, 0)).T))) for r in c.to_polygons()))
        t = c - c.offset(-.36, M.JoinType.Round).offset(.40, M.JoinType.Round); a = sum(p.area() for p in t.decompose() if p.area() > .6)      # narrower than two lines
        if a > .6 and z - bb[2] > .5: thin += a * LAYER; thin_at = thin_at or r1(z)
        if i == 0: continue
        for p in c.decompose():
            if p.area() > .05 and (p ^ prev).area() < .01: air.append([r1(z), r1(p.area(), 2)])
        feet = 4.6 < z < 5.2
        for p in [] if feet else (c - prev.offset(.45, M.JoinType.Round)).offset(-.3, M.JoinType.Round).decompose():
            if p.area() > .3:
                x = p.bounds(); s = min(x[2] - x[0], x[3] - x[1]) + 1.5
                # held on both sides: a bridge. on one side only: an overhang
                ring = p.offset(1.2, M.JoinType.Round) ^ prev; n = len([q for q in ring.decompose() if q.area() > .2]); (bridge if n >= 2 or n == 1 and ring.area() > 1.1 * p.area() ** .5 * 2.4 else hang).append([r1(z), r1(s), [r1(v) for v in x]])
        prev = c
    # plastic: two walls, four full layers under and over every surface, 15 percent inside
    g = walls = 0; n = len(secs)
    for i, c in enumerate(secs):
        shell = c - c.offset(-.84, M.JoinType.Round); inner = c - shell; core = inner
        for k in (-4, 4): core = core ^ secs[i + k] if 0 <= i + k < n else M.CrossSection()
        a = (shell.area() + (inner.area() - core.area()) + .15 * core.area()) * LAYER; g += a; walls += a * (bb[2] + .1 + i * LAYER > floor)
    g *= .00124; h = g / 1.24 * 1000 / 11 / 3600 + n * 3.5 / 3600      # 11 mm3 a second on average, 3.5 s lost in each layer: a rough guess, only good for comparing bins
    return dict(pieces=len([p for p in b.decompose() if p.volume() > .01]), starts_in_air=air[:5], overhangs=hang[:5], longest_bridge=max([q[1] for q in bridge], default=0), bridges=len(bridge), thin_walls_mm3=r1(thin), thin_from=thin_at, plastic_g=r1(g), over_the_floor_g=r1(walls * .00124), hours=r1(h), g_per_square=r1(g / sq))

def foot(b, sq):
    """the standard's foot, measured in the first square"""
    c = M.Manifold.cube((42, 42, 4.7)); f = b ^ c; e = 0
    want = lambda z: 41.5 - 2 * (2.95 - min(z, .8) if z < .8 else 2.15 if z < 2.6 else 2.15 - (z - 2.6))
    for z in np.arange(.05, 4.6, .3):
        s = f.slice(z)
        if s.is_empty(): return 99
        x = s.bounds(); e = max(e, abs(x[2] - x[0] - want(z)))
    return r1(e, 3)

def edges(b, sq_w, sq_d, floor):
    """edges a finger meets from above. At every rim (a drop of 1.5 mm or more) it measures how far in from the wall the surface reaches its full height: 0 is a raw edge"""
    px = .2; bb = b.bounding_box(); mp = Map((-1, -1, 42 * sq_w + 1, 42 * sq_d + 1), px); H = mp.top(b, floor, bb[5], .1 if bb[5] < 30 else .2); H[H < 0] = floor - 3
    low = nd.minimum_filter(H, 3); full = nd.maximum_filter(H, 11); rim = (H - low > 1.5) & (H > floor + 1) & (full - H < 1.7); n = rim.sum() * px / 1.15; soft = np.zeros(H.shape)      # (what rises 1.7 or more above a rim is a wall beside it)
    for r in range(1, 6): soft = np.where((soft == 0) & (full - H > .06) & (full - nd.maximum_filter(H, 2 * r + 1) < .06), r * px, soft)
    v = soft[rim]; hs = H[rim & (soft == 0)]; u, k = np.unique(np.round(hs, 1), return_counts=True); o = np.argsort(-k)[:3]
    return dict(rims_mm=r1(n, 0), sharp_mm=r1((v == 0).sum() * px / 1.15, 0), broken_by_mm=r1(np.median(v[v > 0]) if (v > 0).any() else 0, 1), at_heights={str(u[i]): r1(k[i] * px / 1.15, 0) for i in o})

def free(t, block, d, far, step=None):
    """how far solid t can go along d before it touches (by halving; the way is tried in small steps so that nothing is jumped over)"""
    d = np.asarray(d, float); step = step or max(.5, far / 24); a = 0
    while a < far:
        b = min(far, a + step)
        if hits(t.translate(tuple(d * b)), block) > .05:
            for _ in range(5):
                m = (a + b) / 2
                if hits(t.translate(tuple(d * m)), block) > .05: b = m
                else: a = m
            return a
        a = b
    return far

def ball(w, px):
    """a fingertip from above: w wide, its end 0.6 of a half ball"""
    r = w / 2; n = int(r / px); y, x = np.mgrid[-n:n + 1, -n:n + 1] * px; q = x * x + y * y; f = q <= r * r; return f, np.where(f, -.6 * (r - np.sqrt(np.maximum(0, r * r - q))), 0)

def turn(s, at, ax, deg):
    a = math.radians(deg); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); Q = np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K
    return s.transform(np.c_[Q, at - Q @ at])

def balance(s):
    m = s.to_mesh(); V = np.asarray(m.vert_properties, float)[:, :3]; a, b, c = (V[np.asarray(m.tri_verts)[:, k]] for k in range(3)); v = np.einsum('ij,ij->i', a, np.cross(b, c)); return (v[:, None] * (a + b + c)).sum(0) / (4 * v.sum())

def pinch(t, H, mp, z0, who, neighbours=True):
    """the widest fingers that can take thing t. Only when 13 does not fit it is tried once more with the hand spread as wide as it goes"""
    q = pinch_at(t, H, mp, z0, who, SPAN[who])
    if who == 'adult' and q['finger'] < 13 and max(np.subtract(t.bounding_box()[3:5], t.bounding_box()[:2])) > SPAN[who]:
        k = pinch_at(t, H, mp, z0, who, WIDE)
        if k['finger'] >= 13: return dict(k, wide=True)
    return q

def pinch_at(t, H, mp, z0, who, span):
    """the widest fingers that can take thing t between them from above: tried across many points and directions. H: height of everything else"""
    none = dict(finger=0); bb = t.bounding_box(); px = mp.px; q = copy.copy(mp); i, j = [max(0, int((v - o) / px) - int(32 / px)) for v, o in ((bb[0], mp.x0), (bb[1], mp.y0))]; q.w, q.h = min(mp.w, int((bb[3] - mp.x0) / px) + int(32 / px)) - i, min(mp.h, int((bb[4] - mp.y0) / px) + int(32 / px)) - j; q.x0, q.y0 = mp.x0 + i * px, mp.y0 + j * px; H = H[j:j + q.h, i:i + q.w]; mp = q; dz = min(1., (bb[5] - bb[2]) / 6); Z = np.arange(bb[2] + dz / 2, bb[5], dz); S = np.array([mp.mask(t.slice(z)) for z in Z]); sizes = [24, 20, 18, 16, 14, 12, 10, 8] if who == 'adult' else [16, 14, 12, 10, 8, 6]
    if not S.any(): return none
    post = S.sum(0) * dz >= 9      # solid for the 9 mm that pads need in height: 6 of grip and 3 below it
    # a finger from above does not get into a hole that is open to the side (a standing ring), nor into one it does not fit in (a socket): there the thing counts as solid
    S = np.maximum.accumulate(S, 0) & np.maximum.accumulate(S[::-1], 0)[::-1]; any_ = S.any(0); full = nd.binary_fill_holes(any_); lab, k = nd.label(full & ~any_); wide = nd.distance_transform_edt(~any_) * 2 * px if k else None; big = np.zeros(any_.shape)
    for j in range(1, k + 1):
        w = wide[lab == j].max() - px
        if w >= (16 if who == 'adult' else 12) + 1.2: big[lab == j] = w      # a hole that a usual finger goes into, and how wide a finger
    S = np.array([nd.binary_fill_holes(m) for m in S]); reach = {}
    for w in sizes: f, s = ball(w, px); reach[w] = nd.grey_dilation(H, footprint=f, structure=s, mode='constant', cval=-99)
    ways = [grips(S, np.zeros(big.shape), post, Z, dz, bb, reach, sizes, mp, who, span)] + ([grips(S & (big == 0), big, post, Z, dz, bb, reach, sizes, mp, who, span)] if big.any() else []); best = max(ways, key=lambda q: q['finger'])
    if best.pop('slants', 0) or best['finger'] >= 13: return best
    more = everywhere(S & (big == 0), Z, dz, bb, H, [w for w in sizes if w > best['finger']], mp, span); return more if more['finger'] > best['finger'] else best      # before it is called too tight: every place, every direction

def everywhere(S, Z, dz, bb, H, sizes, mp, span):
    """the careful search: for some heights, every place where a finger touches the thing without going into it, a neighbour or the bin. Two of them hold it if each presses within 15 degrees of square on what it touches, straight towards the other, and if the sides there are upright (a cone slips out)"""
    px = mp.px; up = np.where(S.any(0), Z[len(Z) - 1 - np.argmax(S[::-1], 0)] + dz / 2, -99); need = min(6, .4 * (bb[5] - bb[2])); best = dict(finger=0); lim = math.cos(math.radians(13))      # (15, less the 2 to 4 degrees by which the raster can be wrong)
    levels = [i for i in range(len(Z)) if Z[i] <= bb[5] - need + dz]; levels = levels[::-1][::max(1, int(round(3 / dz)))][:8]
    for w in sizes:
        f, st = ball(w, px); reach = nd.grey_dilation(H, footprint=f, structure=st, mode='constant', cval=-99); f, st = ball(w - 3.2, px); own = nd.grey_dilation(up, footprint=f, structure=st, mode='constant', cval=-99)
        for i in levels:
            m = S[i] & (up >= Z[i] + need - 1.5 * dz)
            if not m.any(): continue
            tip = Z[i] - min(3, max(0, Z[i] - bb[2] - .3)); dist = nd.distance_transform_edt(~m) * px - px / 2; gy, gx = np.gradient(nd.gaussian_filter(dist, 3.5));      # (towards the thing: down the smoothed distance. The nearest pixel would be up to 25 degrees off, less smoothing up to 7)
            y, x = np.nonzero((reach <= tip) & (own <= tip) & (dist >= w / 2) & (dist <= w / 2 + 1.6))
            o = np.argmin(abs(Z - max(Z[0], Z[i] - 3))); low = S[o]; wider = nd.distance_transform_edt(~low) * px - px / 2; k = dist[y, x] - wider[y, x] <= .15 * (need - 1.5 * dz + Z[i] - Z[o]); y, x = y[k], x[k]
            if len(x) < 2: continue
            k = slice(None, None, max(1, len(x) // 600)); y, x = y[k], x[k]; P = np.c_[x, y] * px; n = -np.c_[gx[y, x], gy[y, x]]; n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; Q = P + n * dist[y, x][:, None]; dx, dy = (P[None, :, a] - P[:, None, a] for a in (0, 1)); d = np.hypot(dx, dy) + 1e-9; c1 = (dx * n[:, None, 0] + dy * n[:, None, 1]) / d; ok = (c1 >= lim) & (c1.T >= lim)      # (c1.T: the same from the other side)
            g = np.hypot(Q[None, :, 0] - Q[:, None, 0], Q[None, :, 1] - Q[:, None, 1]); ok &= (g <= span) & (d > w)
            if ok.any(): a, b = np.unravel_index(np.argmax(np.where(ok, c1 + c1.T, -9)), ok.shape); return dict(finger=w, across=r1(g[a, b]), off_middle=None, at=[r1(mp.x0 + (Q[a, 0] + Q[b, 0]) / 2), r1(mp.y0 + (Q[a, 1] + Q[b, 1]) / 2)], turn=r1(math.degrees(math.atan2(*(P[b] - P[a])[::-1])), 0), grip_z=r1(Z[i]), sides=[r1(g[a, b] / 2)] * 2, searched=True, centers=[[r1(mp.x0 + P[k, 0]), r1(mp.y0 + P[k, 1])] for k in (a, b)])
    return best

def grips(S, big, post, Z, dz, bb, reach, sizes, mp, who, span):
    """the search of pinch(): S: the thing in layers, big: holes a finger goes into"""
    none = dict(finger=0); px = mp.px; any_ = S.any(0); up = np.where(any_, Z[len(Z) - 1 - np.argmax(S[::-1], 0)] + dz / 2, -99); ys, xs = np.nonzero(any_); own = {}
    for w in sizes: f, s = ball(w - 3.2, px); own[w] = nd.grey_dilation(up, footprint=f, structure=s, mode='constant', cval=-99)      # its own other parts are in the way of a finger too: the handles beside the neck of pliers, the second arm
    cx, cy = xs.mean(), ys.mean(); long = (max(np.ptp(xs), np.ptp(ys)) + 1) * px; C = {(int(round(cx)), int(round(cy)))}; n = max(1, int(long / 7)); Q = np.c_[xs - cx, ys - cy]; sv, v = (lambda q: (q[1], q[2][0]))(np.linalg.svd(Q[:: max(1, len(xs) // 4000)], full_matrices=False)); half = max(abs(Q @ v))
    for k in np.linspace(-.94, .94, 2 * n + 1): C.add((int(round(cx + v[0] * k * half)), int(round(cy + v[1] * k * half))))
    lab, k = nd.label(post & (up > bb[5] - 1))      # an upright post (the short arm of a hex key) may stand at the very end, which the steps above miss
    for j in range(1, min(k, 8) + 1): py, qx = np.nonzero(lab == j); i = np.argmin((qx - qx.mean()) ** 2 + (py - py.mean()) ** 2); C.add((int(qx[i]), int(py[i])))
    # what stands up at a slant over the rest (the short arm of a hex key in a fir tree) is a handle too, and the steps above can miss it. Its own directions: across the way it leans, and up to 30 degrees from that
    slant = {}; arm = None; cuts = [np.nonzero(S[np.argmin(abs(Z - (bb[5] - h)))]) for h in (4, 6.5, 9)]      # how it leans: the middle of its cuts 4, 6.5 and 9 under the top. (Higher up the slanting end of a rod would mislead)
    if bb[5] - bb[2] > 10 and min(len(k[0]) for k in cuts) > 0 and len(cuts[2][0]) < 1.6 * len(cuts[0][0]) + 6:
        g = np.array([cuts[0][k].mean() - cuts[2][k].mean() for k in (1, 0)]) * px / 5
        if np.hypot(*g) > .3:
            lab, k = nd.label(up > bb[5] - 6); py, qx = np.nonzero(lab == lab[np.unravel_index(np.argmax(up), up.shape)]); cell = {}
            if (np.ptp(qx) + 1) * px <= 40 and (np.ptp(py) + 1) * px <= 40:
                arm = lab == lab[py[0], qx[0]]; across = math.degrees(math.atan2(g[1], g[0])) + 90
                for X, Y in zip(qx, py): cell.setdefault((int(X * px / 3), int(Y * px / 3)), []).append((X, Y))
                for l in cell.values(): m = np.mean(l, 0); slant[tuple(int(v) for v in min(l, key=lambda q: np.hypot(*(q - m))))] = math.degrees(math.atan2(g[1], g[0])) + 90
    # two arms with a gap between them (pliers that spring open, tongs): one arm can be taken, a finger in the gap. The middle of each arm, every 7 mm along the thing
    if sv[1] < .7 * sv[0]:
        T_, w_ = Q @ v, Q @ np.array([-v[1], v[0]]); m = S[min(len(Z) - 1, int(np.searchsorted(Z, bb[5] - min(6, .4 * (bb[5] - bb[2])))))][ys, xs]
        for k in np.linspace(-.94, .94, 2 * n + 1):
            r = np.sort(w_[m & (abs(T_ - k * half) < 1)]); cut = np.nonzero(np.diff(r) > 8 / px)[0]      # (a gap a finger could think of)
            if len(cut) == 1:
                for g in (r[:cut[0] + 1], r[cut[0] + 1:]): p = (g[0] + g[-1]) / 2; C.add((int(round(cx + v[0] * k * half - v[1] * p)), int(round(cy + v[1] * k * half + v[0] * p))))
    base = 0 if sv[1] > .93 * sv[0] else math.degrees(math.atan2(v[1], v[0]))      # a round or square thing has no long side of its own: straight from front, back and the sides
    round_ = sv[1] > .97 * sv[0] and abs(any_.sum() * px * px / (math.pi / 4 * long * long) - 1) < .12 and not big.any(); dirs = (90, 0, 45, 135, 60, 120)
    if round_: C, dirs = {(int(round(cx)), int(round(cy)))}, [90 + (k + 1) // 2 * (10 if k % 2 else -10) for k in range(18)]      # a round thing is taken through its middle, from any side
    C = [(x, y) for x, y in C if 0 <= x < mp.w and 0 <= y < mp.h and any_[y, x]]; best = none; R = np.arange(0, int(np.hypot(np.ptp(xs), np.ptp(ys))) + 3)      # (the whole thing is measured: a thing longer than a hand is not taken at its two ends)
    for x, y in sorted(C, key=lambda q: abs((q[0] - cx) * v[0] + (q[1] - cy) * v[1])) + list(slant):
        off = abs((x - cx) * v[0] + (y - cy) * v[1]) / max(half, 1)
        for th in dirs if (x, y) in C else [slant[x, y] - base + k for k in (0, 15, -15, 30, -30)]:
            if arm is not None and arm[y, x] and abs((base + th - across + 90) % 180 - 90) > 31: continue      # along the lean one finger is under the tip and one on top of it: they slip
            a = math.radians(base + th); u = np.array([math.cos(a), math.sin(a)])
            def ray(sg):
                X = np.clip((x + sg * u[0] * R).astype(int), 0, mp.w - 1); Y = np.clip((y + sg * u[1] * R).astype(int), 0, mp.h - 1); L = S[:, Y, X]; return np.where(L.all(1), len(R), np.argmin(L, 1)) * px     # length inside the thing at every height
            A, B_ = ray(1), ray(-1); W = A + B_; ok = W > 0
            if not ok.any(): continue
            col = np.nonzero(ok)[0]; hold = []; h = Z[col[-1]] - Z[col[0]] + dz; need = min(6, .4 * h)
            if W.max() <= span: hold += [i for i in col if W[i] >= .9 * W.max() and Z[i] <= Z[col[-1]] - need + dz][-1:]            # high enough to take it, low enough not to slip off a round top
            # a cap, a neck, a post on something wider: any part that keeps its width for 10 mm or more
            for i in col[::-1]:
                lo = i - int(round(10 / dz)) + 1
                if lo < 0 or not ok[lo:i + 1].all() or W[i] > span or W[i] >= .9 * W.max(): continue
                q = W[lo:i + 1]
                if q.max() - q.min() <= min(3, .1 * q.max() + px): hold.append(i - int(round((6 - dz) / dz))); break
            for i in hold:
                j = [k for k in range(max(0, i - int(round(3 / dz))), min(len(Z), i + int(round(3 / dz)) + 1)) if ok[k]]      # both sides lean the same way along the grip, by more than 19 degrees: the fingers slip along it
                if len(j) > 1 and abs((A[j[-1]] - B_[j[-1]]) - (A[j[0]] - B_[j[0]])) / 2 > .35 * (Z[j[-1]] - Z[j[0]]) + px / 2: continue
                tip = Z[i] - min(3, max(0, Z[i] - bb[2] - .3))
                def fits(w, sg, l):
                    r = w / 2 + .6; X, Y = int(x + sg * u[0] * (l + r) / px), int(y + sg * u[1] * (l + r) / px); in_ = big[min(max(int(y + sg * u[1] * (l / px + 1.5)), 0), mp.h - 1), min(max(int(x + sg * u[0] * (l / px + 1.5)), 0), mp.w - 1)]      # in_: this side of it is a hole
                    if 0 < in_ < w + 1.2: return False
                    return max(reach[w][Y, X], own[w][Y, X]) <= tip if 0 <= X < mp.w and 0 <= Y < mp.h else True
                for w in sizes:
                    if w <= best['finger']: break
                    if fits(w, 1, A[i]) and fits(w, -1, B_[i]): best = dict(finger=w, across=r1(W[i]), off_middle=r1(off, 2), at=[r1(mp.x0 + x * px, 1), r1(mp.y0 + y * px, 1)], turn=r1(base + th, 0), grip_z=r1(Z[i]), sides=[r1(A[i]), r1(B_[i])]); break
        if best['finger'] >= sizes[0] or best['finger'] >= 20 and off > .3: break
    if arm is not None: best = dict(best, slants=1)
    return best

def pulled_out(s, others, pull, top, most=35):
    """a way out for things whose far end lies under something (scissors under a roof): the near end is lifted, the thing turns about its far end and is pulled along `pull`. Looked for step by step (1 degree, 3 along, 1.5 up, each without touching anything) until it can be lifted straight up.
    Returns the last place of the way: degrees, pulled, raised. None: there is no such way"""
    d = np.append(np.asarray(pull[:2], float), 0); d /= np.linalg.norm(d); x = s.bounding_box(); far = np.array([x[0] if d[0] > 0 else x[3], x[1] if d[1] > 0 else x[4], x[2]]); long = abs(np.dot(d, [x[3] - x[0], x[4] - x[1], 0])); ax = np.cross(d, [0, 0, 1.])
    at = lambda a, p, u: turn(s, far, ax, a).translate(tuple(d * p * 3 + np.array([0, 0, u * 1.5]))); clear = lambda t: hits(t, others) < .3; Q = [(0, 0, 0, 0)]; seen_ = {(0, 0, 0)}; tests = 0
    if np.dot(turn(s, far, ax, 5).bounding_box()[5] - x[5], 1) < 0 or balance(turn(s, far, ax, 5))[2] < balance(s)[2]: ax = -ax
    while Q and tests < 4000:
        _, a, p, u = heapq.heappop(Q); t = at(a, p, u); low = t.bounding_box()[2]; up = 1.
        if p:      # from here straight up?
            while low + up < top + 1 and clear(t.translate((0, 0, up))): up += 2
            if low + up >= top + 1: return dict(turned_deg=a, pulled_mm=p * 3, raised_mm=u * 1.5)
        for q in ((a + 1, p, u), (a, p + 1, u), (a, p, u + 1), (a + 1, p + 1, u), (a - 1, p, u), (a - 1, p + 1, u), (a, p + 1, u + 1), (a, p, u - 1)):
            if q in seen_ or not (0 <= q[0] <= most and 0 <= q[1] * 3 <= long + 10 and 0 <= q[2] * 1.5 <= 60): continue
            seen_.add(q); tests += 1
            if clear(at(*q)): heapq.heappush(Q, (q[0] + q[2] - 2 * q[1], *q))
    return None

def under_head(at, head, rest):
    """a head that sticks out in front: thumb on top, a fingertip from the front under it. How far under it gets (the end of the finger 14 or 10 wide and 3 thick, 4 behind that 10 thick). at: the front edge of the head, below; rest: everything else"""
    x, y, z = at; sec = head.slice(z + .2); out = {}
    for w in (14, 10):
        most = 0; r = w / 2; a = np.arange(48) * math.pi / 24; disc = M.CrossSection([np.c_[np.cos(a), np.sin(a)] * r])
        for o in range(-4, 9, 2):
            for d in np.arange(0, 8, .25):
                tip = cyl(2.9, w).translate((x + o, y + d - r, z - 3)) + M.Manifold.cube((w, 12, 10)).translate((x + o - r, y + d - 4 - r - 12, z - 10.1))
                if hits(tip, rest) > .5: break
                e = disc.translate((x + o, y + d - r)) ^ sec; q = e.bounds() if not e.is_empty() else None; most = max(most, q[3] - q[1] if q and q[2] - q[0] > 2.5 else 0)
        out[w] = r1(most)
    return out

def fence_of(way, rest, high, leave, half=0, sinks=lambda up, go: False):
    """how high a thing has to rise before nothing holds it any more on one side. way(up, go): how far it gets there, lifted by up, at most go; rest: the same where it lies; leave: so far until it is beside the bin; half: from its middle to its side.
    Its place can be roomy, or its floor slope: then it goes some way without being out. So that way counts from the wall it meets when it is lifted by 1 to 3, just off its floor, unless it hopped over something low and could lie down behind it (sinks).
    It is out when its middle is over that wall: a roll that is only 8 mm further still rolls back"""
    if rest >= leave: return 0
    inner = max([rest] + [v for up in (1., 2., 3.) for v in [way(up, leave)] if v < leave and not (v > rest + 1 and sinks(up, v))]); go = min(leave, inner + max(8, half + 1))
    for up in np.arange(1, high + 25, 1.):
        if way(up, go) >= go: return up
    return 99.

def seen(at, room, H, mp, z):
    """how much of a label is seen: from straight above, and by a person in front who looks down at 30 and 50 degrees from the vertical"""
    out = []
    for deg in (0, 30, 50):
        n = hit = 0; s = math.tan(math.radians(deg))
        for x in np.linspace(at[0] - room[0] * .4, at[0] + room[0] * .4, 7):
            for y in np.linspace(at[1] - room[1] * .35, at[1] + room[1] * .35, 5):
                n += 1; k = np.arange(1, 90, 1.) if deg == 0 else np.arange(.8, 90, .8); 
                if deg == 0: X, Y = mp.at(x, y); hit += not (0 <= X < mp.w and 0 <= Y < mp.h and H[Y, X] > z + 1)
                else:
                    X = np.full(len(k), int((x - mp.x0) / mp.px)); Y = ((y - k * s - mp.y0) / mp.px).astype(int); ok = (Y >= 0) & (X >= 0) & (X < mp.w) & (Y < mp.h); hit += not (H[Y[ok], X[ok]] > z + k[ok] + .5).any()
        out.append(round(hit / n, 2))
    return dict(above=out[0], from30=out[1], from50=out[2])

def topples(s, HB, mp, axis, most=30):
    """does a thing that stands fall over in its place, with nothing beside it? Its side view is turned step by step, and for every turn and shift the lowest place over the bin (HB: heights) is found. How high its balance point has to rise on the easiest way
    to a tilt of `most` degrees more than now is the energy it takes: as speed of a sudden stop, in m/s. Friction is not counted, so the truth is a little better. axis: 0 falls to the left or right, 1 to the front or back. None: it is held"""
    c = balance(s); o = 1 - axis; bb = s.bounding_box(); a, b = bb[o], bb[o + 3]; n = min(60, max(5, math.ceil((b - a) / 1.5))); w = (b - a) / n      # strips across, thin enough for the upright arm of a small hex key; in each the thing's side view, and the bin's highest points
    m = np.zeros((3, 4)); m[0, axis] = 1; m[1, 2] = 1; m[2, o] = 1; sg = np.sign(np.linalg.det(m[:, :3])); m[2, o] = sg; t = s.transform(m); org = (mp.x0, mp.y0); H = HB if axis else HB.T
    P = [t.slice(sg * (a + (i + .5) * w)).simplify(.05).to_polygons() for i in range(n)]; G = [H[:, max(0, int(math.ceil((a + i * w - org[o]) / mp.px + .3))):max(1, int((a + (i + 1) * w - org[o]) / mp.px - .3) + 1)] for i in range(n)]; G = [g.max(1) if g.shape[1] else None for g in G]
    N = H.shape[0]; at = org[axis] + (np.arange(N) + .5) * mp.px; K = np.arange(-int(45 / mp.px), int(45 / mp.px) + 1); half = most // 2
    def lifts(deg):      # how high the balance point has to be over where it is now, for every shift
        r = math.radians(deg); E = np.full(len(K), -99.)
        for polys, g in zip(P, G):
            if g is None or not polys: continue
            low = np.full(N, 999.)
            for q in polys:
                q = np.asarray(q) - (c[axis], c[2]); q = np.c_[q[:, 0] * math.cos(r) - q[:, 1] * math.sin(r) + c[axis], q[:, 0] * math.sin(r) + q[:, 1] * math.cos(r) + c[2]]
                for u, v in zip(q, np.roll(q, -1, 0)):
                    if u[0] > v[0]: u, v = v, u
                    i, j = np.searchsorted(at, (u[0], v[0]))
                    if j > i: low[i:j] = np.minimum(low[i:j], u[1] + (v[1] - u[1]) * (at[i:j] - u[0]) / (v[0] - u[0]))
            i = np.nonzero(low < 900)[0]
            if len(i) == 0: continue
            J = i[None] + K[:, None]; h = np.where((J >= 0) & (J < N), g[np.clip(J, 0, N - 1)], g[0]); E = np.maximum(E, (h - low[i]).max(1))
        return E
    mid = len(K) // 2; now = lifts(0); best = None; lean = 0      # lean: how far it goes by itself, its foot free to slide: its balance point rises by no more than 0.1
    if now[mid] > 1.5: return None      # something of the bin is over it: it is held there
    for way in (-1, 1):
        E = np.array([now] + [lifts(way * 2 * k) for k in range(1, half + 1)]) - now[mid]; B = np.full(E.shape, 1e9); B[0, mid] = 0; Q = [(0., 0, mid)]
        while Q:
            e, i, j = heapq.heappop(Q)
            if e > B[i, j]: continue
            if e <= .1: lean = max(lean, 2 * i)
            if i == half: best = min(best, (e, way)) if best else (e, way); break
            for y in (i - 1, i, i + 1):
                for x in (j - 1, j, j + 1):
                    if 0 <= y <= half and 0 <= x < len(K):
                        f = max(e, E[y, x])
                        if f < B[y, x] - 1e-9: B[y, x] = f; heapq.heappush(Q, (f, y, x))
    return dict(m_s=r1(math.sqrt(2 * 9.81 * max(0, best[0]) / 1000), 2), rises_mm=r1(best[0]), to=(('right', 'left') if axis == 0 else ('back', 'front'))[best[1] > 0], leans_deg=lean)

def base_name(t):
    """the name without a number at its end: things that share it, and their size, are alike"""
    return re.sub(r'\s+\d+$', '', t['name']) or t['name']

def in_order(L, T, HT, near, mp, z0):
    """takes things that are all alike (L: their numbers) out of the full bin as one does: always the easiest one first, then the next with those gone, down to the last. Gives the narrowest step: the widest fingers there, and at which one. Stops at the first step without room for fingers of 13"""
    left = list(L); gone = set(); known = {}; least = (99, 0); box_ = {i: T[i]['solid'].bounding_box() for i in L}; H = lambda i: np.maximum.reduce([near] + [h for k, h in enumerate(HT) if k != i and k not in gone])
    while left:
        for i in left:
            if i not in known: known[i] = pinch(T[i]['solid'], H(i), mp, z0, 'adult')['finger']
            if known[i] >= 24: break      # nothing is easier
        i = max((k for k in left if k in known), key=lambda k: known[k]); step = len(L) - len(left) + 1; least = min(least, (known[i], step))
        if known[i] < 13: break
        left.remove(i); gone.add(i); x = box_[i]
        for k in left:      # only those near by have more room now
            y = box_[k]
            if known.get(k, 0) < 24 and max(x[0] - y[3], y[0] - x[3], x[1] - y[4], y[1] - x[4]) < 30: known.pop(k, None)
    return dict(name=base_name(T[L[0]]), count=len(L), least_finger=least[0], at_step=least[1])

def thinner(t, part):
    """what is left of a pack that gets used up (tea bags, notes, cards): the first `part` of it, against the rest behind it"""
    p = [list(q) for q in t['parts']]; x0, y0, x1, y1 = p[0][1]; k = p[0][5] if len(p[0]) > 5 else 0; p[0][1] = [x0, y1 - (y1 - y0) * part, x1, y1]; s = solid(p[0]); return s

def falls(f):
    """a drawer stops to the front and back: 0.3 m/s is the least a thing has to bear, as in the gate "stays in". To the left and right only what falls nearly by itself counts"""
    return bool(f) and f['m_s'] < (.3 if f['to'] in ('front', 'back') else .1)

def name_under(l, T, HT, near, mp):
    """a name that lies under its own thing (label "under": the thing's number), as on a shadow board: read when the thing is gone. The other things are in"""
    i = l['under']; H = np.maximum.reduce([near] + [h for k, h in enumerate(HT) if k != i]); r = seen(l['at'], l['room'], H, mp, l['at'][2]); r['under'] = True
    if i < len(T):
        size = lambda t: (lambda b: sorted((b[3] - b[0], b[4] - b[1])) + [b[5] - b[2]])(t['solid'].bounding_box()); own = HT[i] > 0
        r['thing_seen'] = round(float((HT[i][own] >= H[own]).mean()), 2) if own.any() else 0      # the thing says itself what it is: it has to lie open
        r['twins'] = [t['name'] for k, t in enumerate(T) if k != i and not t.get('fixed') and max(abs(a - b) for a, b in zip(size(t), size(T[i]))) < 3]
    return r

def run(folder):
    t0 = time.time(); c = load(folder); b = c['bin_solid'] = c['solid']; w, d = c['squares']; sq = w * d; fl = c.get('floor', 5.8); T = c['things']; bb = b.bounding_box(); R = dict(name=c['name'], squares=[w, d], bin_high=r1(bb[5]))
    own = [t for t in T if not t.get('fixed') and not t.get('sample')]; high = max([bb[5]] + [t['solid'].bounding_box()[5] for t in T]); R['high_with_things'] = r1(high); room_, gap = c.get('stacking_room', True), c.get('cover_gap', 1.); n = R['drawer_units'] = drawer(bb[5], high, room_, gap); R['air_under_cover'] = r1(n * UNIT + (RIM if room_ else 0) + gap - high)
    R['closed'] = sum((closed(os.path.join(folder, f), f == c['bin'] or f.startswith('bin.')) for f in dict.fromkeys([c['bin'], c.get('words')] + c.get('files', [])) if f and os.path.exists(os.path.join(folder, f))), [])
    if c.get('stacks_at'):
        k = R['stacks'] = stacks(b if c['text'] is None else b + c['text'], c['stacks_at'], b)
        if c['text'] is not None and abs(k['goes_down_mm'] - .35) > .05: k['without_words_mm'] = stacks(b, c['stacks_at'], b)['goes_down_mm']
    R['print'] = printing(b if c['text'] is None else b + c['text'], sq, fl); R['foot_error'] = foot(b, sq); R['edges'] = edges(b, w, d, fl)
    mp = Map((-14, -14, 42 * w + 14, 42 * d + 14), .8); HB = mp.top(b, 0, bb[5]); HB[HB < 0] = -4                      # around the bin: the next bins may be as high as this one
    edge = np.full(HB.shape, True); e = int(14 / .8); edge[e:-e, e:-e] = False; near = HB.copy(); near[edge] = bb[5]
    for t in T:      # what lies about loose rests on the round floor of a bowl: raised until it is free
        for _ in range(16):
            if not t.get('loose') or hits(t['solid'], b) < .05: break
            t['solid'] = t['solid'].translate((0, 0, .5))
    HT = [mp.top(t['solid'], t['solid'].bounding_box()[2], t['solid'].bounding_box()[5]) for t in T]
    allH = np.maximum.reduce([near] + HT) if T else near
    # which things to look at closely: every different one, else the first, a middle one and the last
    key = {}
    for i, t in enumerate(T):
        if t.get('fixed'): continue
        if t.get('sample'): key[('sample', i)] = [i]; continue
        x = t['solid'].bounding_box(); key.setdefault((round(x[3] - x[0], 1), round(x[4] - x[1], 1), round(x[5] - x[2], 1), bool(t.get('corner'))), []).append(i)
    R['all_the_same'] = len(key) == 1 and len(own) > 1 and not c.get('label_per_thing'); pick = sorted({i for l in key.values() for i in (l if len(key) > 5 else [l[0], l[len(l) // 2], l[-1]])})[:14]; R['things'] = []
    fine = Map((-50, -50, 42 * w + 50, 42 * d + 50), .4); HF = fine.top(b, 0, bb[5], .4); e = int(50 / .4); HF[HF < 0] = 0; edge = np.full(HF.shape, True); edge[e:-e, e:-e] = False; HF[edge] = bb[5]      # with the next bins, as high as this one
    for i in pick:
        t = T[i]; s = t['solid']; x = s.bounding_box(); q = dict(name=t['name'], loose=bool(t.get('loose')), sample=bool(t.get('sample')), size=[r1(x[k + 3] - x[k]) for k in range(3)], g=r1(s.volume() * t['density'] / 1000, 0)); others = M.Manifold.batch_boolean([o['solid'] for k, o in enumerate(T) if k != i] + [b], M.OpType.Add)
        q['touches_mm3'] = r1(hits(s, b), 2); q['touches_others_mm3'] = r1(sum(hits(s, o['solid']) for k, o in enumerate(T) if k != i and not (o.get('loose') and not t.get('loose'))), 2)
        if q['touches_mm3'] < .5:
            ways = dict(left=(-1, 0, 0), right=(1, 0, 0), front=(0, -1, 0), back=(0, 1, 0)); e = [x[3] - x[0], x[3] - x[0], x[4] - x[1], x[4] - x[1]]; leave = dict(left=x[3] + 1, right=bb[3] - x[0] + 1, front=x[4] + 1, back=bb[4] - x[1] + 1); tr = {n: free(s, b, v, leave[n], min(2, .3 * w_)) for (n, v), w_ in zip(ways.items(), e)}; room = lambda a, k: max(free(s.translate((0, 0, u)), b, ways[a], 8) + free(s.translate((0, 0, u)), b, ways[k], 8) for u in (0, .5, 1) if hits(s.translate((0, 0, u)), b) < .05 or u == 0)      # room: also a little lifted, because a round thing in a cradle always sits tight at its lowest point
            q['room_x'], q['room_y'] = r1(room('left', 'right'), 2), r1(room('front', 'back'), 2); q['play_x'] = r1(tr['left'] + tr['right'], 2); q['play_y'] = r1(tr['front'] + tr['back'], 2)
            # how high it has to rise before nothing in the bin stops it any more, for each way
            def fence(n):
                v = np.array(ways[n]); return fence_of(lambda up, go: free(s.translate((0, 0, up)), b, v, go, 2), tr[n], x[5] - x[2], leave[n], e[list(ways).index(n)] / 2, lambda up, go: free(s.translate(tuple(v * go + (0, 0, up))), b, (0, 0, -1), up, .5) > up - .35)
            F = {n: fence(n) for n in ways}; q['fence'] = {k: r1(v, 0) for k, v in F.items()}; q['leaves_at_m_s'] = r1(math.sqrt(2 * G * min(F['front'], F['back']) / 1000), 2)
            q['lean_deg'] = r1(math.degrees(math.atan(max(min(q['play_x'], q['play_y'], 30), 0) / max(4, min(bb[5], x[5]) - x[2]))), 1) if x[5] - x[2] > 1.3 * min(x[3] - x[0], x[4] - x[1]) else None
            if not q['loose'] and not q['sample']:
                f = [topples(s, HF, fine, a) for a in (0, 1) if x[5] - x[2] > 1.3 * (x[a + 3] - x[a])]; q['falls_over'] = min((k for k in f if k), key=lambda k: k['m_s'] / (3 if k['to'] in ('front', 'back') else 1), default=None)
                if q['falls_over'] and q['lean_deg'] is not None: q['lean_deg'] = max(q['lean_deg'], max(k['leans_deg'] for k in f if k))      # (the slide alone says too little: a thing also turns while its foot slides)
                if t.get('used_up') and t['parts'][0][0] == 'box': q['falls_over_used'] = {str(u): topples(thinner(t, u), HF, fine, 1) for u in (.5, .25)}
        out = np.asarray(t['out'], float); lift = [up for up in (1, 2, 4, 7, 11, 16, 23, 32, 45, 60) if up < bb[5] - x[2] + 3 and hits(s.translate(tuple(out * up)), others) > .5]; q['blocked_when_lifted_mm'] = lift[:4]
        if lift and 'pull' in t: q['pulled_out'] = pulled_out(s, others, t['pull'], bb[5])
        if 'under' in t: q['under_mm'] = under_head(t['under'], s, others)      # (needs the head's own solid: s)
        if 'tip' in t:
            p = t['tip']; at = np.array(p['about'], float); bad = []; ax = np.array({'x': (1, 0, 0), 'y': (0, 1, 0)}.get(p.get('axis', 'x')) if isinstance(p.get('axis', 'x'), str) else p['axis'], float); ax /= np.linalg.norm(ax)
            for k in range(1, 6):
                s2 = turn(s, at, ax, p['angle'] * k / 5); v = hits(s2, others)
                if v > .5: bad.append([r1(p['angle'] * k / 5), r1(v)])
            X, Y = mp.at(*p['press']); f, st = ball(ADULT, .8); H = np.maximum.reduce([near] + [h for k, h in enumerate(HT) if k != i]); zz = nd.grey_dilation(H, footprint=f, structure=st, mode='constant', cval=-99)[Y, X]; side = np.cross(ax, [0, 0, 1.]); lever = lambda P: float(np.dot(np.asarray(P, float)[:2] - at[:2], side[:2])); lb, lp = lever(balance(s)), lever(p['press']); needs = abs(lp) * math.sin(math.radians(abs(p['angle']))); q['tip'] = dict(touches=bad, rises_mm=r1(s2.bounding_box()[5] - s.bounding_box()[5]), balance_behind_mm=r1(-lb if lp > 0 else lb), press_needs_mm=r1(needs), finger_reaches_press=bool(zz <= HT[i][Y, X]), press_goes_down_mm=r1((HT[i][Y, X] - zz))); s = s2
        zt = s.bounding_box(); H = np.maximum.reduce([near] + [h for k, h in enumerate(HT) if k != i]); q['adult'] = pinch(s, H, mp, fl, 'adult'); q['child'] = pinch(s, H, mp, fl, 'child')
        q['adult_neighbours_gone'] = pinch(s, near, mp, fl, 'adult')['finger'] if q['adult']['finger'] < ADULT else q['adult']['finger']; R['things'].append(q)
    # things that are all alike are taken in turn, nobody wants one from the middle
    alike = []
    for i, t in enumerate(T):
        if t.get('fixed') or t.get('sample') or t.get('loose') or 'tip' in t or 'under' in t or c.get('label_per_thing'): continue
        x = t['solid'].bounding_box(); x = [x[k + 3] - x[k] for k in range(3)]; g = next((g for g in alike if g[0] == base_name(t) and max(abs(a - b) for a, b in zip(x, g[1])) < 1), None)      # (one name with a count. The size is only a guard: rolls of two sizes under one name are two groups)
        if g: g[2].append(i)
        else: alike.append((base_name(t), x, [i]))
    alike = [g[2] for g in alike]
    R['in_order'] = [in_order(L, T, HT, near, mp, fl) for L in alike if len(L) > 1]; R['alike'] = sorted(T[i]['name'] for L in alike if len(L) > 1 for i in L)
    # what leans or sticks out over the next bin's squares, higher than 1 mm over this bin's own foot
    out_ = []
    for t in own:
        if t.get('loose'): continue
        x = t['solid'].bounding_box(); o = {'left': -x[0], 'front': -x[1], 'right': x[3] - 42 * w, 'back': x[4] - 42 * d}; k = max(o, key=o.get)
        if o[k] > .3: out_.append([t['name'], k, r1(o[k])])
    R['sticks_out'] = out_
    # does the next bigger thing also go into a place? then the place does not tell its size
    if c.get('label_per_thing') and len(own) > 2:
        S = sorted(own, key=lambda t: t['solid'].volume()); same = []
        for a, big in zip(S, S[1:]):
            A, Q = a['solid'].bounding_box(), big['solid'].bounding_box()
            for fy in (.5, 0): 
                mv = ((A[0] + A[3] - Q[0] - Q[3]) / 2, (A[1] - Q[1]) * (1 - fy) + (A[4] - Q[4]) * fy, A[2] - Q[2] + .2)
                if hits(big['solid'].translate(mv), b) < .5: same.append('%s in the place of %s' % (big['name'], a['name'])); break
        R['bigger_also_fits'] = same
    # labels
    R['labels'] = [dict(text=l['text'], **name_under(l, T, HT, near, mp)) if 'under' in l else dict(text=l['text'], **seen(l['at'], l['room'], allH, mp, l['at'][2])) for l in c.get('labels', [])]
    if c['text'] is not None and c.get('labels'):
        z = {round(l['at'][2], 2) for l in c['labels']}; hs = []; st = []
        for l, out in zip(c['labels'], R['labels']):
            x, y, zz = l['at']; a, k = l['room']; k2 = max(k, 5); s = (c['text'] ^ M.Manifold.cube((a + 2, k2 + 2, 2)).translate((x - a / 2 - 1, y - k2 / 2 - 1, zz - .5))); s = s.slice(zz + .2)
            if s.is_empty(): continue
            g = s.decompose(); side = l.get('turn', 0) % 180 == 90; h = max(p.bounds()[2] - p.bounds()[0] if side else p.bounds()[3] - p.bounds()[1] for p in g); hs.append(h); lost = next((v for v in (.3, .4, .5, .6, .8, 1.) if s.offset(-v / 2, M.JoinType.Round).area() < .12 * s.area()), 1.2); st.append(lost); out['letter_mm'] = r1(h, 1); out['line_mm'] = lost
        R['letters'] = dict(lowest_mm=r1(min(hs), 1), thinnest_line_mm=r1(min(st), 2)) if hs else None
    # places a cloth over a finger does not reach
    f, st = ball(16, .8); zz = nd.grey_dilation(HB, footprint=f, structure=st, mode='constant', cval=-99); in_ = nd.binary_erosion(HB > 0, iterations=3); low = in_ & (HB < bb[5] - 2); cl = nd.grey_erosion(zz, footprint=f, structure=-st * 0 + st, mode='nearest') if low.any() else zz
    R['cleaning'] = dict(floor_share=r1(low.sum() / max(1, in_.sum()), 2), not_reached=r1((low & (cl > HB + 1.5)).sum() / max(1, low.sum()), 2))
    # space
    area = sum((t['solid'].bounding_box()[3] - t['solid'].bounding_box()[0]) * (t['solid'].bounding_box()[4] - t['solid'].bounding_box()[1]) for t in T if not (t.get('fixed'))); R['space'] = dict(things=len(own), per_square=r1(len(own) / sq, 2), ground_used=r1(area / (sq * 42 * 42), 2))
    # the whole bin: does it tip over its foot when the drawer stops?
    m = R['print']['plastic_g']; bv = [(b.volume() and m, bb[5] * .4)] + [(t['solid'].volume() * t['density'] / 1000, (t['solid'].bounding_box()[2] + t['solid'].bounding_box()[5]) / 2) for t in T]; mass = sum(q[0] for q in bv); hz = sum(q[0] * q[1] for q in bv) / mass
    R['weight_full_g'] = r1(mass, 0); R['tips_at_g'] = r1((42 * d / 2 - 3) / max(1, hz - 2.6), 2)
    R['marks'] = marks(folder, c); gates(R, c); R['seconds'] = r1(time.time() - t0); json.dump(R, open(os.path.join(folder, 'check.json'), 'w'), indent=1); short(R); return R

def gates(R, c):
    g = {}; p = R['print']; T = R['things']
    g['prints'] = [] if p['pieces'] == 1 and not p['starts_in_air'] and not p['overhangs'] and p['longest_bridge'] <= 15 else ['%d pieces, in the air %s, overhangs %s, longest bridge %s mm' % (p['pieces'], p['starts_in_air'], p['overhangs'], p['longest_bridge'])]
    g['closed'] = R['closed']
    if R.get('marks'): g['second color'] = R['marks']['bad']
    g['standard foot'] = [] if R['foot_error'] <= .05 else ['foot is off by %s mm' % R['foot_error']]
    if 'stacks' in R: k = R['stacks']; g['stacks'] = ['a bin on top goes %s down, not 0.35%s' % (k['goes_down_mm'], ': it rests on the words' if abs(k.get('without_words_mm', 9) - .35) <= .05 else '')] * (abs(k['goes_down_mm'] - .35) > .05) + ['a bin on top does not rest on all four sides'] * (not k['on_all_sides'])
    L = [q for q in T if not q['loose']]; g['fits'] = ['%s touches the bin by %s mm3' % (q['name'], q['touches_mm3']) for q in L if q['touches_mm3'] >= .5] + ['%s: only %s mm of room in all, 0.3 is the printer\'s error alone' % (q['name'], min(q['room_x'], q['room_y'])) for q in L if 'room_x' in q and min(q['room_x'], q['room_y']) < .3] + ['%s touches its neighbour' % q['name'] for q in L if q['touches_others_mm3'] >= .5]
    L = [q for q in L if not q.get('sample')]      # (a screw that is only there to be looked at has to fit; how well it can be taken is printed, but no gate)
    g['comes out'] = ['%s is blocked %s mm up' % (q['name'], q['blocked_when_lifted_mm'][0]) for q in L if q['blocked_when_lifted_mm'] and 'tip' not in q and not q.get('pulled_out')] + ['%s: only fingers up to %s mm can take it, 13 is the least' % (q['name'], q['adult']['finger']) for q in L if q['adult']['finger'] < 13 and min(q.get('under_mm', {0: 0}).values()) < 1.5 and q['name'] not in R['alike']]      # (round every single one only where things differ)
    g['comes out'] += ['%s, taken in turn, the easiest first: at number %d of %d only fingers up to %s mm have room, 13 is the least' % (o['name'], o['at_step'], o['count'], o['least_finger']) for o in R['in_order'] if o['least_finger'] < 13]
    g['comes out'] += ['%s falls over by itself when those beside it are taken' % q['name'] for q in L if q['name'] in R['alike'] and (q.get('falls_over') or {}).get('rises_mm', 9) <= .1]
    for q in T:
        t = q.get('tip')
        if t: g['comes out'] += [q['name'] + ': ' + m for bad, m in ((t['touches'], 'touches something on its way up'), (t['balance_behind_mm'] < 3, 'stands up by itself, the balance point is only %s mm behind the ridge' % t['balance_behind_mm']), (not t['finger_reaches_press'] or t['press_goes_down_mm'] < t['press_needs_mm'], 'a finger 20 wide gets %s mm down, it has to press %s' % (t['press_goes_down_mm'], t['press_needs_mm']))) if bad]
    g['stays in'] = ['%s gets out at %s m/s, when it has risen %s mm' % (q['name'], q['leaves_at_m_s'], min(q['fence']['front'], q['fence']['back'])) for q in L if 'fence' in q and q['leaves_at_m_s'] < .3]
    g['stays over its squares'] = ['%s sticks out %s mm at the %s' % (n, v, k) for n, k, v in R['sticks_out']]
    e, top = R['edges'], R['bin_high']; rim = sum(v for k, v in e['at_heights'].items() if c.get('stacks_at') and abs(float(k) - top) < .3)      # (the edge other bins stand in ends in a point, on every Gridfinity bin)
    g['no sharp edges'] = [] if e['sharp_mm'] - rim < max(20, .05 * e['rims_mm']) else ['%s mm of unbroken edge, at heights %s' % (e['sharp_mm'] - rim, e['at_heights'])]
    g['labels seen'] = ['"%s" is hidden: %d %% seen from above, %d %% from the front' % (l['text'], 100 * l['above'], 100 * l['from30']) for l in R['labels'] if max(l['above'], l['from30']) < .6] + ['"%s" lies under its thing: %s' % (l['text'], m) for l in R['labels'] if l.get('under') for bad, m in ((l.get('thing_seen', 1) < .6, 'the thing itself is hidden'), (l.get('twins'), 'it looks like %s, only a name that is always seen tells them apart' % ', '.join(l.get('twins') or [])), (l.get('letter_mm', 9) < 3.95, 'letters only %s mm high, 4 is the least' % l.get('letter_mm')), (l.get('line_mm', 9) < .8, 'lines only %s mm wide, 0.8 is the least' % l.get('line_mm'))) if bad]
    R['not_judged'] = {}      # an empty gate is no pass
    if not R['labels']: R['not_judged']['labels seen'] = 'there is no label. Can one tell without it what is where?'
    if T and not L: R['not_judged']['comes out'] = 'only loose things: they are pushed up a slope, not pinched. Judge it in the picture'
    if T and not L: R['not_judged']['stays in'] = 'only loose things: nothing here has a place of its own'
    R['gates'] = {k: v[:4] + (['and %d more' % (len(v) - 4)] if len(v) > 4 else []) for k, v in g.items()}

def short(R):
    p = R['print']; print('\n%s: %d x %d squares, %s mm high (%s with the things), covered drawer of %d (%s of air). About %s g (%s over the floor), %s h (rough). Longest bridge %s, thin walls %s mm3, edges broken by %s mm, not broken %s mm, tips over at %s g' % (R['name'], *R['squares'], R['bin_high'], R['high_with_things'], R['drawer_units'], R['air_under_cover'], p['plastic_g'], p['over_the_floor_g'], p['hours'], p['longest_bridge'], p['thin_walls_mm3'], R['edges']['broken_by_mm'], R['edges']['sharp_mm'], R['tips_at_g']))
    for q in R['things']: print('  %-26s room x %-5s y %-5s  slides %-5s fence f/b %s/%s  leans %-5s fingers %s%s child %s' % (q['name'][:26], q.get('room_x'), q.get('room_y'), q.get('play_y'), q.get('fence', {}).get('front'), q.get('fence', {}).get('back'), q.get('lean_deg'), q['adult']['finger'], (' (alone %s)' % q['adult_neighbours_gone'] if q['adult']['finger'] < ADULT else '') + ' at %s' % q['adult'].get('off_middle'), q['child']['finger']) + ('  FALLS OVER to the %s at a stop from %s m/s, when nothing is beside it' % (q['falls_over']['to'], q['falls_over']['m_s']) if falls(q.get('falls_over')) else ''.join('  FALLS OVER to the %s when only %d %% of it is left, at a stop from %s m/s' % (f['to'], 100 * float(u), f['m_s']) for u, f in list((q.get('falls_over_used') or {}).items()) if falls(f))) + (('  lifted at one end by %(turned_deg)s degrees and pulled %(pulled_mm)s it comes out' % q['pulled_out']) if q.get('pulled_out') else '') + (' under its head %s' % q['under_mm'] if 'under_mm' in q else '') + (' tip %s' % q['tip'] if 'tip' in q else ''))
    for o in R['in_order']: print('  taken in turn: %d x %s, never less than %s for the fingers (at number %d)' % (o['count'], o['name'], o['least_finger'], o['at_step']))
    if R['labels']: print('  labels: letters %s; least seen from above %s, 30 deg %s, 50 deg %s' % (R.get('letters'), *(min(l[k] for l in R['labels']) for k in ('above', 'from30', 'from50'))))
    if R.get('bigger_also_fits'): print('  the next bigger one also goes in: ' + '; '.join(R['bigger_also_fits']))
    print('  cleaning %s  space %s' % (R['cleaning'], R['space']))
    for q in R['things']:
        if q['adult'].get('wide'): print('  NOTE: %s is %s wide where it is held. Up to 90 is fine, up to 100 a grown hand can, small hands cannot' % (q['name'], q['adult']['across']))
    for k, v in R['gates'].items(): print('  gate %-15s %s' % (k, 'FAILED: ' + '; '.join(v) if v else 'NOT JUDGED: ' + R['not_judged'][k] if k in R['not_judged'] else 'ok'))
    print('  (%s s)' % R.get('seconds'), flush=True)

if __name__ == '__main__':
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    bad = 0
    for f in sys.argv[1:]:
        try: run(f)
        except (Exception, SystemExit) as x:
            import traceback; traceback.print_exc(); print('NOT CHECKED: %s: %s' % (f, x)); bad = 1
    sys.exit(bad)
