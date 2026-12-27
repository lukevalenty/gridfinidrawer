#!/usr/bin/env python3
"""Measures a bin with its things: python3 check.py FOLDER [FOLDER ...]   (each with a case.json, see references/case.md)
Writes FOLDER/check.json and prints it in short. Everything is computed from the shapes: it does not replace a print.
Needs numpy, scipy, manifold3d, pillow (requirements.txt). About 10 to 60 seconds for a bin."""
import sys, os, json, math, time, numpy as np, manifold3d as M
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from binlab import *
G = 9.81
LAYER, LINE = .2, .42
ADULT, CHILD = 20, 12           # width of a fingertip with room for its nail: a large man's index finger, a five-year-old's (references/numbers.md)
SPAN = {'adult': 75, 'child': 50}    # widest thing taken between thumb and fingers of one hand
r1 = lambda v, n=1: None if v is None else round(float(v), n)

def printing(b, sq):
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
    g = 0; n = len(secs)
    for i, c in enumerate(secs):
        shell = c - c.offset(-.84, M.JoinType.Round); inner = c - shell; core = inner
        for k in (-4, 4): core = core ^ secs[i + k] if 0 <= i + k < n else M.CrossSection()
        g += (shell.area() + (inner.area() - core.area()) + .15 * core.area()) * LAYER
    g *= .00124; h = g / 1.24 * 1000 / 11 / 3600 + n * 3.5 / 3600      # 11 mm3 a second on average, 3.5 s lost in each layer: a rough guess, only good for comparing bins
    return dict(pieces=len([p for p in b.decompose() if p.volume() > .01]), starts_in_air=air[:5], overhangs=hang[:5], longest_bridge=max([q[1] for q in bridge], default=0), bridges=len(bridge), thin_walls_mm3=r1(thin), thin_from=thin_at, plastic_g=r1(g), hours=r1(h), g_per_square=r1(g / sq))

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
    """the widest fingers that can take thing t between them from above: tried across many points and directions. H: height of everything else"""
    bb = t.bounding_box(); px = mp.px; dz = min(1., (bb[5] - bb[2]) / 6); Z = np.arange(bb[2] + dz / 2, bb[5], dz); K = [mp.mask(t.slice(z)) for z in Z]; S = np.array(K); up = np.where(S.any(0), Z[len(Z) - 1 - np.argmax(S[::-1], 0)] + dz / 2, -99)
    any_ = S.any(0); ys, xs = np.nonzero(any_)
    if len(xs) == 0: return dict(finger=0)
    cx, cy = xs.mean(), ys.mean(); long = max(np.ptp(xs), np.ptp(ys)) * px; C = {(int(round(cx)), int(round(cy)))}
    n = max(1, int(long / 7)); v = np.linalg.svd(np.c_[xs - cx, ys - cy][:: max(1, len(xs) // 4000)], full_matrices=False)[2][0]; half = max(abs((np.c_[xs - cx, ys - cy] @ v)))
    for k in np.linspace(-.94, .94, 2 * n + 1): C.add((int(round(cx + v[0] * k * half)), int(round(cy + v[1] * k * half))))
    C = [(x, y) for x, y in C if 0 <= x < mp.w and 0 <= y < mp.h and any_[y, x]]; best = dict(finger=0); sizes = [24, 20, 18, 16, 14, 12, 10, 8] if who == 'adult' else [16, 14, 12, 10, 8, 6]
    reach = {}
    for w in sizes: f, s = ball(w, px); reach[w] = nd.grey_dilation(H, footprint=f, structure=s, mode='constant', cval=-99)
    base = math.degrees(math.atan2(v[1], v[0]))
    for x, y in sorted(C, key=lambda q: abs((q[0] - cx) * v[0] + (q[1] - cy) * v[1])):
        off = abs((x - cx) * v[0] + (y - cy) * v[1]) / max(half, 1); top = up[y, x]
        for th in (90, 0, 45, 135, 60, 120):
            a = math.radians(base + th); u = np.array([math.cos(a), math.sin(a)]); R = np.arange(0, 60 / px)
            def ray(sg):
                X = np.clip((x + sg * u[0] * R).astype(int), 0, mp.w - 1); Y = np.clip((y + sg * u[1] * R).astype(int), 0, mp.h - 1); L = S[:, Y, X]; return np.where(L.all(1), len(R), np.argmin(L, 1)) * px     # length inside the thing at every height
            A, B_ = ray(1), ray(-1); W = A + B_; ok = W > 0
            if not ok.any() or W.max() > SPAN[who]: continue
            col = np.nonzero(ok)[0]; h = Z[col[-1]] - Z[col[0]] + dz; need = min(6, .4 * h)
            g = [i for i in col if W[i] >= .9 * W.max() and Z[i] <= Z[col[-1]] - need + dz]            # high enough to take it, low enough not to slip off a round top
            if not g: continue
            i = g[-1]; tip = Z[i] - min(3, max(0, Z[i] - bb[2] - .3)) 
            def fits(w, sg, l):
                r = w / 2 + .6; X, Y = int(x + sg * u[0] * (l + r) / px), int(y + sg * u[1] * (l + r) / px)
                return reach[w][Y, X] <= tip if 0 <= X < mp.w and 0 <= Y < mp.h else True
            for w in sizes:
                if w <= best['finger']: break
                if fits(w, 1, A[i]) and fits(w, -1, B_[i]): best = dict(finger=w, across=r1(W[i]), off_middle=r1(off, 2), at=[r1(mp.x0 + x * px, 1), r1(mp.y0 + y * px, 1)], turn=r1(base + th, 0), grip_z=r1(Z[i]), sides=[r1(A[i]), r1(B_[i])]); break
        if best['finger'] >= sizes[0] or best['finger'] >= 20 and off > .3: break
    return best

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
    own = [t for t in T if not t.get('fixed')]; high = max([bb[5]] + [t['solid'].bounding_box()[5] for t in T]); R['high_with_things'] = r1(high); R['drawer_units'] = math.ceil((high - 4.4) / 7 - .001)      # with a cover over it, a drawer of u units leaves 7 u + 5.4 over its floor: the cover is 1 mm over a bin of 7 u + 4.4
    R['print'] = printing(b if c['text'] is None else b + c['text'], sq); R['foot_error'] = foot(b, sq); R['edges'] = edges(b, w, d, fl)
    mp = Map((-14, -14, 42 * w + 14, 42 * d + 14), .8); HB = mp.top(b, 0, bb[5]); HB[HB < 0] = -4                      # around the bin: the next bins may be as high as this one
    edge = np.full(HB.shape, True); e = int(14 / .8); edge[e:-e, e:-e] = False; near = HB.copy(); near[edge] = bb[5]
    HT = [mp.top(t['solid'], t['solid'].bounding_box()[2], t['solid'].bounding_box()[5]) for t in T]
    allH = np.maximum.reduce([near] + HT) if T else near
    # which things to look at closely: every different one, else the first, a middle one and the last
    key = {}
    for i, t in enumerate(T):
        if t.get('fixed'): continue
        x = t['solid'].bounding_box(); key.setdefault((round(x[3] - x[0], 1), round(x[4] - x[1], 1), round(x[5] - x[2], 1), bool(t.get('corner'))), []).append(i)
    R['all_the_same'] = len(key) == 1 and len(own) > 1 and not c.get('label_per_thing'); pick = sorted({i for l in key.values() for i in (l if len(key) > 5 else [l[0], l[len(l) // 2], l[-1]])})[:14]; R['things'] = []
    rest = M.Manifold.batch_boolean([t['solid'] for t in T], M.OpType.Add) if T else M.Manifold()
    for i in pick:
        t = T[i]; s = t['solid']; x = s.bounding_box(); q = dict(name=t['name'], loose=bool(t.get('loose')), size=[r1(x[k + 3] - x[k]) for k in range(3)], g=r1(s.volume() * t['density'] / 1000, 0)); others = M.Manifold.batch_boolean([o['solid'] for k, o in enumerate(T) if k != i] + [b], M.OpType.Add)
        q['touches_mm3'] = r1(hits(s, b), 2); q['touches_others_mm3'] = r1(sum(hits(s, o['solid']) for k, o in enumerate(T) if k != i), 2)
        if q['touches_mm3'] < .5:
            ways = dict(left=(-1, 0, 0), right=(1, 0, 0), front=(0, -1, 0), back=(0, 1, 0)); e = [x[3] - x[0], x[3] - x[0], x[4] - x[1], x[4] - x[1]]; tr = {n: free(s, b, v, 400, min(10, .6 * w_)) for (n, v), w_ in zip(ways.items(), e)}; room = lambda a, k: max(free(s.translate((0, 0, u)), b, ways[a], 8) + free(s.translate((0, 0, u)), b, ways[k], 8) for u in (0, .5, 1) if hits(s.translate((0, 0, u)), b) < .05 or u == 0)      # room: also a little lifted, because a round thing in a cradle always sits tight at its lowest point
            q['room_x'], q['room_y'] = r1(room('left', 'right'), 2), r1(room('front', 'back'), 2); q['play_x'] = r1(tr['left'] + tr['right'], 2); q['play_y'] = r1(tr['front'] + tr['back'], 2)
            # how high it has to rise before nothing in the bin stops it any more, for each way
            def fence(n):
                go = tr[n] + 8
                if tr[n] >= 400: return 0
                for up in np.arange(1, x[5] - x[2] + 25, 1.):
                    if free(s.translate((0, 0, up)), b, ways[n], go, 2) >= go: return up
                return 99.
            F = {n: fence(n) for n in ways}; q['fence'] = {k: r1(v, 0) for k, v in F.items()}; q['leaves_at_m_s'] = r1(math.sqrt(2 * G * min(F['front'], F['back']) / 1000), 2)
            q['lean_deg'] = r1(math.degrees(math.atan(max(min(q['play_x'], q['play_y'], 30), 0) / max(4, min(bb[5], x[5]) - x[2]))), 1) if x[5] - x[2] > 1.3 * min(x[3] - x[0], x[4] - x[1]) else None
        out = np.asarray(t['out'], float); lift = [up for up in (1, 2, 4, 7, 11, 16, 23, 32, 45, 60) if up < bb[5] - x[2] + 3 and hits(s.translate(tuple(out * up)), others) > .5]; q['blocked_when_lifted_mm'] = lift[:4]
        if 'under' in t:      # a head that sticks out in front: thumb on top, a fingertip from the front under it. How far under it gets (the end of the finger 14 or 10 wide and 3 thick, 4 behind that 7 thick; 8 farther on it is bent up)
            ux, uy, uz = t['under']; head = s.slice(uz + .2); q['under_mm'] = {}
            for w in (14, 10):
                most = 0
                for o in range(-4, 9, 2):
                    for y in np.arange(0, 8, .25):
                        r = w / 2; tipf = cyl(2.9, w).translate((ux + o, uy + y - r, uz - 3)) + M.Manifold.cube((w, 8, 7)).translate((ux + o - r, uy + y - 12, uz - 7.1))
                        if (tipf ^ c['solid']).volume() > .5: break
                        e = (M.CrossSection([np.c_[np.cos(np.arange(48) * math.pi / 24), np.sin(np.arange(48) * math.pi / 24)] * r]).translate((ux + o, uy + y - r)) ^ head); b_ = e.bounds() if not e.is_empty() else None; most = max(most, b_[3] - b_[1] if b_ and b_[2] - b_[0] > 2.5 else 0)
                q['under_mm'][w] = r1(most)
        if 'tip' in t:
            p = t['tip']; at = np.array(p['about'], float); bad = []; ax = np.array({'x': (1, 0, 0), 'y': (0, 1, 0)}.get(p.get('axis', 'x')) if isinstance(p.get('axis', 'x'), str) else p['axis'], float); ax /= np.linalg.norm(ax)
            for k in range(1, 6):
                s2 = turn(s, at, ax, p['angle'] * k / 5); v = hits(s2, others)
                if v > .5: bad.append([r1(p['angle'] * k / 5), r1(v)])
            X, Y = mp.at(*p['press']); f, st = ball(ADULT, .8); H = np.maximum.reduce([near] + [h for k, h in enumerate(HT) if k != i]); zz = nd.grey_dilation(H, footprint=f, structure=st, mode='constant', cval=-99)[Y, X]; side = np.cross(ax, [0, 0, 1.]); lever = lambda P: float(np.dot(np.asarray(P, float)[:2] - at[:2], side[:2])); lb, lp = lever(balance(s)), lever(p['press']); needs = abs(lp) * math.sin(math.radians(abs(p['angle']))); q['tip'] = dict(touches=bad, rises_mm=r1(s2.bounding_box()[5] - s.bounding_box()[5]), balance_behind_mm=r1(-lb if lp > 0 else lb), press_needs_mm=r1(needs), finger_reaches_press=bool(zz <= HT[i][Y, X]), press_goes_down_mm=r1((HT[i][Y, X] - zz))); s = s2
        zt = s.bounding_box(); H = np.maximum.reduce([near] + [h for k, h in enumerate(HT) if k != i]); q['adult'] = pinch(s, H, mp, fl, 'adult'); q['child'] = pinch(s, H, mp, fl, 'child')
        q['adult_neighbours_gone'] = pinch(s, near, mp, fl, 'adult')['finger'] if q['adult']['finger'] < ADULT else q['adult']['finger']; R['things'].append(q)
    # what leans or sticks out over the next bin's squares, higher than 1 mm over this bin's own foot
    out_ = []
    for t in own:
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
    gates(R, c); R['seconds'] = r1(time.time() - t0); json.dump(R, open(os.path.join(folder, 'check.json'), 'w'), indent=1); short(R); return R

def gates(R, c):
    g = {}; p = R['print']; T = R['things']
    g['prints'] = [] if p['pieces'] == 1 and not p['starts_in_air'] and not p['overhangs'] and p['longest_bridge'] <= 15 else ['%d pieces, in the air %s, overhangs %s, longest bridge %s mm' % (p['pieces'], p['starts_in_air'], p['overhangs'], p['longest_bridge'])]
    g['standard foot'] = [] if R['foot_error'] <= .05 else ['foot is off by %s mm' % R['foot_error']]
    L = [q for q in T if not q['loose']]; g['fits'] = ['%s touches the bin by %s mm3' % (q['name'], q['touches_mm3']) for q in L if q['touches_mm3'] >= .5] + ['%s: only %s mm of room in all, 0.3 is the printer\'s error alone' % (q['name'], min(q['room_x'], q['room_y'])) for q in L if 'room_x' in q and min(q['room_x'], q['room_y']) < .3] + ['%s touches its neighbour' % q['name'] for q in L if q['touches_others_mm3'] >= .5]
    g['comes out'] = ['%s is blocked %s mm up' % (q['name'], q['blocked_when_lifted_mm'][0]) for q in L if q['blocked_when_lifted_mm'] and 'tip' not in q] + ['%s: only fingers up to %s mm can take it, 13 is the least' % (q['name'], q['adult']['finger']) for q in L if q['adult']['finger'] < 13 and min(q.get('under_mm', {0: 0}).values()) < 1.5 and not (R['all_the_same'] and max(o['adult']['finger'] for o in T) >= 13)]      # of many equal things only the next one has to be easy
    for q in T:
        t = q.get('tip')
        if t: g['comes out'] += [q['name'] + ': ' + m for bad, m in ((t['touches'], 'touches something on its way up'), (t['balance_behind_mm'] < 3, 'stands up by itself, the balance point is only %s mm behind the ridge' % t['balance_behind_mm']), (not t['finger_reaches_press'] or t['press_goes_down_mm'] < t['press_needs_mm'], 'a finger 20 wide gets %s mm down, it has to press %s' % (t['press_goes_down_mm'], t['press_needs_mm']))) if bad]
    g['stays in'] = ['%s gets out at %s m/s, when it has risen %s mm' % (q['name'], q['leaves_at_m_s'], min(q['fence']['front'], q['fence']['back'])) for q in L if 'fence' in q and q['leaves_at_m_s'] < .3]
    g['stays over its squares'] = ['%s sticks out %s mm at the %s' % (n, v, k) for n, k, v in R['sticks_out']]
    g['no sharp edges'] = [] if R['edges']['sharp_mm'] < max(20, .05 * R['edges']['rims_mm']) else ['%s mm of unbroken edge, at heights %s' % (R['edges']['sharp_mm'], R['edges']['at_heights'])]
    g['labels seen'] = ['"%s" is hidden: %d %% seen from above, %d %% from the front' % (l['text'], 100 * l['above'], 100 * l['from30']) for l in R['labels'] if max(l['above'], l['from30']) < .6] + ['"%s" lies under its thing: %s' % (l['text'], m) for l in R['labels'] if l.get('under') for bad, m in ((l.get('thing_seen', 1) < .6, 'the thing itself is hidden'), (l.get('twins'), 'it looks like %s, only a name that is always seen tells them apart' % ', '.join(l.get('twins') or [])), (l.get('letter_mm', 9) < 3.95, 'letters only %s mm high, 4 is the least' % l.get('letter_mm')), (l.get('line_mm', 9) < .8, 'lines only %s mm wide, 0.8 is the least' % l.get('line_mm'))) if bad]
    R['gates'] = {k: v[:4] + (['and %d more' % (len(v) - 4)] if len(v) > 4 else []) for k, v in g.items()}

def short(R):
    p = R['print']; print('\n%s: %d x %d squares, %s mm high (%s with the things), drawer of %d. About %s g, %s h (rough). Longest bridge %s, thin walls %s mm3, edges broken by %s mm, not broken %s mm, tips over at %s g' % (R['name'], *R['squares'], R['bin_high'], R['high_with_things'], R['drawer_units'], p['plastic_g'], p['hours'], p['longest_bridge'], p['thin_walls_mm3'], R['edges']['broken_by_mm'], R['edges']['sharp_mm'], R['tips_at_g']))
    for q in R['things']: print('  %-26s room x %-5s y %-5s  slides %-5s fence f/b %s/%s  leans %-5s fingers %s%s child %s' % (q['name'][:26], q.get('room_x'), q.get('room_y'), q.get('play_y'), q.get('fence', {}).get('front'), q.get('fence', {}).get('back'), q.get('lean_deg'), q['adult']['finger'], (' (alone %s)' % q['adult_neighbours_gone'] if q['adult']['finger'] < ADULT else '') + ' at %s' % q['adult'].get('off_middle'), q['child']['finger']) + (' under the head %s' % q['under_mm'] if 'under_mm' in q else '') + (' tip %s' % q['tip'] if 'tip' in q else ''))
    if R['labels']: print('  labels: letters %s; least seen from above %s, 30 deg %s, 50 deg %s' % (R.get('letters'), *(min(l[k] for l in R['labels']) for k in ('above', 'from30', 'from50'))))
    if R.get('bigger_also_fits'): print('  the next bigger one also goes in: ' + '; '.join(R['bigger_also_fits']))
    print('  cleaning %s  space %s' % (R['cleaning'], R['space']))
    for k, v in R['gates'].items(): print('  gate %-15s %s' % (k, 'ok' if not v else 'FAILED: ' + '; '.join(v)))
    print('  (%s s)' % R.get('seconds'), flush=True)

if __name__ == '__main__':
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    for f in sys.argv[1:]:
        try: run(f)
        except Exception as x:
            import traceback; traceback.print_exc(); print('NOT CHECKED: %s: %s' % (f, x))
