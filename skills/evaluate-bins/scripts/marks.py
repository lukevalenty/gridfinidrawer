"""Second color: is every word and every marking of a bin a body of its own, flush with what it is on? For that case.mjs makes the bin once more, with words and marks in a second color
(marks: the bin, its marks, and where the plan wants a word). The shape itself is asked, not the plan, so a marking that somebody forgot is found too."""
import os, math
import manifold3d as M
from binlab import read
R = M.JoinType.Round
def wide(p): return next((w for w in (.6, 1, 1.5, 2, 3, 4) if p.offset(-w / 2, R).area() < .02), 9)      # how wide a flat shape is where it is widest, about
def flats(m):      # heights of the level faces that look up: [z, ...], those with more than 2 mm2
    g = m.to_mesh(); V, T = g.vert_properties[:, :3], g.tri_verts; import numpy as np; a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; n = np.cross(b - a, c - a); l = np.linalg.norm(n, axis=1); up = (l > 1e-9) & (n[:, 2] > .9999 * l); H = {}
    for z, s in zip(np.round(a[up, 2], 2), l[up] / 2): H[float(z)] = H.get(float(z), 0) + float(s)
    return [z for z, s in sorted(H.items()) if s > 2]
def only_cut(m):
    """narrow grooves with upright sides, 0.3 to 1.1 deep, and narrow lines as much higher than the flat round them: [what, z, x, y, mm2]"""
    F = flats(m); out = []; at = {}; sl = lambda z: at.setdefault(round(z, 3), m.slice(z))
    for i, z in enumerate(F):
        for t in F[i + 1:]:
            if not .28 <= t - z <= 1.12: continue
            low = (sl(z - .04) - sl(z + .04)) - sl(t - .04); high = sl(t - .04) - sl(t + .04); up = high - (high - sl(z + .04))      # the level faces at z and at t
            for what, a, b in (('cut in', low, up), ('raised', up, low)):
                for q in a.offset(-.12, R).offset(.12, R).decompose():
                    if q.area() < .5 or wide(q) > 2: continue      # (a marking is a line. Whatever is wider is a step, a rest or a pocket)
                    r = q.offset(.25, R) - q.offset(.05, R)
                    if (r ^ b).area() > .8 * r.area(): x = q.bounds(); out.append([what, round(z if what == 'cut in' else t, 2), round((x[0] + x[2]) / 2, 1), round((x[1] + x[3]) / 2, 1), round(q.area(), 1)])
    return out
def marks(folder, c):
    k = c.get('marks')
    if not k: return None
    f = lambda n: os.path.join(folder, k[n]); body = read(f('body')); ink = read(f('ink')) if k.get('ink') and os.path.exists(f('ink')) else M.Manifold(); bad = []; near = lambda x, y, z, r: (ink ^ M.Manifold.cube((2 * r, 2 * r, 2 * r), True).translate((x, y, z))).volume()
    for t in k['texts']:
        if near(*t['at'], 3) < .05: bad.append('the word "%s" has no body in the second color' % t['text'])
    if k.get('front') and (ink ^ M.Manifold.cube((999, 1.2, 99)).translate((-99, 0, 0))).volume() < .05: bad.append('the words on the front side have no body in the second color')
    if not ink.is_empty():
        if (body ^ ink).volume() > .05: bad.append('the second color and the bin share %.2f mm3' % (body ^ ink).volume())
        air = [p for p in ink.decompose() if p.volume() > .02 and (p.translate((0, 0, -.05)) + p.translate((0, .05, 0)) ^ body).volume() < .01 * p.volume()]
        if air: x = air[0].bounding_box(); bad.append('%d marks hang in the air, the first at x %.1f, y %.1f, z %.1f' % (len(air), x[0], x[1], x[2]))
        # flush: just under the top of a mark the bin has to be beside it. Not all round: a mark may go round a dish, or end at an edge; one that stands out has nothing beside it
        for z in flats(ink):
            a = ink.slice(z - .04) - ink.slice(z + .04); r = a.offset(.3, R) - a.offset(.03, R)
            if a.area() > .3 and (r ^ body.slice(z - .04)).area() < .35 * r.area(): bad.append('marks at height %.2f stand out, they are not flush' % z)
    whole = body + ink; left = only_cut(whole); bad += ['a marking %s is not in the second color: at height %s, x %s, y %s, %s mm2' % tuple(q) for q in left]; return dict(found=len(ink.decompose()) if not ink.is_empty() else 0, bad=bad)
