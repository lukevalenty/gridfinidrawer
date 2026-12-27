# What check.py and look.py share: reading files, simple solids, height maps. Needs numpy, scipy, manifold3d, pillow.
import json, math, os, struct, numpy as np, manifold3d as M
from PIL import Image, ImageDraw
def soup(f):
    """points and triangles of a file, as they are written there"""
    if f.lower().endswith('.off'):
        w = [l for l in open(f).read().split('\n') if l.strip() and not l.startswith('#')]; i = 1 if w[0].strip() == 'OFF' else 0; nv, nf = [int(x) for x in w[i].replace('OFF', '').split()[:2]]; w = w[i + 1:]
        V = np.array([l.split()[:3] for l in w[:nv]], float); F = np.array([[int(r[1]), int(r[k]), int(r[k + 1])] for r in (l.split() for l in w[nv:nv + nf]) for k in range(2, int(r[0]))], np.uint64)
    else:
        b = open(f, 'rb').read(); n = struct.unpack('<I', b[80:84])[0] if len(b) > 84 else -1
        if len(b) == 84 + 50 * n: V = np.frombuffer(b[84:], np.dtype([('n', '<3f4'), ('v', '<9f4'), ('a', '<u2')]))['v'].reshape(-1, 3).astype(float)
        else: V = np.array([l.split()[1:4] for l in b.decode('ascii', 'ignore').split('\n') if l.strip().startswith('vertex')], float)
        F = np.arange(len(V), dtype=np.uint64).reshape(-1, 3)
    return V, F
def read(f):
    V, F = soup(f)
    if not f.lower().endswith('.off'): V, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); F = inv.reshape(-1, 3).astype(np.uint64)
    try: m = M.Mesh64(V, F); m.merge(); s = M.Manifold(m); why = '' if s.status() == M.Error.NoError else s.status()
    except Exception as x: why = x
    if why: raise SystemExit('%s is not a closed solid: %s' % (f, why))
    return s
def rrect(b): return M.Manifold.cube((b[2] - b[0], b[3] - b[1], 1)).translate((b[0], b[1], 0))
def cyl(h, d, n=48):
    a = np.arange(n) * 2 * math.pi / n; return M.CrossSection([np.c_[np.cos(a), np.sin(a)] * d / 2]).extrude(h)
def solid(p):
    k = p[0]; t = lambda a: math.tan(math.radians(a))
    if k == 'box' and len(p) > 5 and p[5]: x0, y0, x1, y1 = p[1]; return M.Manifold.cube((x1 - x0, y1 - y0, p[3])).translate((x0, y0 - y1, 0)).rotate((-p[4], 0, 0)).translate((0, y1, p[2]))      # turned about its lower back edge
    if k == 'box': x0, y0, x1, y1 = p[1]; return M.Manifold.cube((x1 - x0, y1 - y0, p[3])).transform(np.array([[1, 0, 0, x0], [0, 1, t(p[4]) if len(p) > 4 else 0, y0], [0, 0, 1, p[2]]], float))
    if k == 'cyl':
        d, h, v = p[4], p[5], p[6] if len(p) > 6 else 0
        c = M.Manifold.cube((d, d, h)).translate((-d / 2, -d / 2, 0)) if v == 4 else cyl(h, 2 * d / math.sqrt(3), 6).rotate((0, 0, 30)) if v == 6 else cyl(h, d)
        if len(p) > 7 and p[7] > 0: c = c - cyl(h + 2, p[7]).translate((0, 0, -1))
        return c.translate((p[1], p[2], p[3]))
    if k == 'ycyl': return cyl(p[3] - p[2], p[5]).rotate((-90, 0, 0)).translate((p[1], p[2], p[4]))
    if k == 'xcyl': return (cyl(p[2] - p[1], p[5]) - cyl(p[2] - p[1] + 2, p[6]).translate((0, 0, -1)) if len(p) > 6 and p[6] > 0 else cyl(p[2] - p[1], p[5])).rotate((0, 90, 0)).translate((p[1], p[3], p[4]))
    if k == 'tilt': return M.Manifold.cube((p[5], p[3] - p[2], p[6])).translate((-p[5] / 2, 0, p[8])).rotate((0, p[7], 0)).rotate((0, 0, p[9] if len(p) > 9 else 0)).translate((p[1], p[2], p[4]))
    if k == 'poly': return M.CrossSection([np.array(p[1], float)]).extrude(p[3]).translate((0, 0, p[2]))
    if k == 'rod': _, x, y0, z0, y1, z1, d = p; n = 48; a = np.arange(n) * 2 * math.pi / n; return M.Manifold.hull_points(np.array([[x + d / 2 * math.cos(q), y, z + d / 2 * math.sin(q)] for y, z in ((y0, z0), (y1, z1)) for q in a]))
    if k == 'lkey':       # a hex key: x, y (both axes at the bend), z, thickness, size, long, short, lean, side. Its bend is round inside with the key's own size, 1.5 at least (ISO 2936)
        x, y, z, d, s, L, S, a, v = p[1:10]; r = d / 2; R = max(1.5, s) + r; a = math.radians(a); U = np.array([v * math.cos(a), 0, math.sin(a)]); Y = np.array([0, 1., 0]); N = np.cross(U, Y); w = np.arange(24) * math.pi / 12
        ring = lambda c, e: np.array([np.array([x, y, z]) + c + r * (math.cos(i) * N + math.sin(i) * e) for i in w]); P = [ring((L - r) * Y, U), ring(R * Y, U)]
        for f in np.linspace(0, math.pi / 2, 9)[1:-1]: P.append(ring(R * (1 - math.sin(f)) * Y + R * (1 - math.cos(f)) * U, math.cos(f) * U + math.sin(f) * Y))
        P += [ring(R * U, Y), ring((S - r) * U, Y)]; return M.Manifold.batch_boolean([M.Manifold.hull_points(np.r_[A, B]) for A, B in zip(P, P[1:])], M.OpType.Add)
    raise SystemExit('unknown part ' + str(k))
def load(folder):
    c = json.load(open(os.path.join(folder, 'case.json'))); c['folder'] = folder; c['solid'] = read(os.path.join(folder, c['bin']))
    w = c.get('words'); c['text'] = read(os.path.join(folder, w)) if w and os.path.exists(os.path.join(folder, w)) else None
    for t in c['things']:
        t['solid'] = read(os.path.join(folder, t['file'])) if 'file' in t else M.Manifold.batch_boolean([solid(p) for p in t['parts']], M.OpType.Add); t.setdefault('out', [0, 0, 1]); t.setdefault('density', 2)
    return c
def write(m, f):
    """for OpenSCAD: it joins points that are closer than a thousandth and then leaves the solid out of the picture, so without such points"""
    m = m.simplify(.0005).to_mesh(); V, T = np.array(m.vert_properties)[:, :3], np.array(m.tri_verts)
    with open(f, 'w') as o: o.write('OFF\n%d %d 0\n' % (len(V), len(T)) + ''.join('%.9g %.9g %.9g\n' % tuple(v) for v in V) + ''.join('3 %d %d %d\n' % tuple(t) for t in T))
def hits(a, b): return (a ^ b).volume()
class Map:      # pictures of solids from above. px: mm per pixel
    def __init__(s, box, px): s.x0, s.y0, s.px = box[0], box[1], px; s.w = int(math.ceil((box[2] - box[0]) / px)); s.h = int(math.ceil((box[3] - box[1]) / px))
    def mask(s, section):
        im = Image.new('1', (s.w, s.h)); d = ImageDraw.Draw(im); P = section.to_polygons()
        R = [(np.sum(r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1]), r) for r in map(np.asarray, P)]
        for a, r in sorted(R, key=lambda q: -abs(q[0])):      # the biggest outline first: islands stand in holes
            if len(r) > 2: d.polygon([((x - s.x0) / s.px - .5, (y - s.y0) / s.px - .5) for x, y in r], fill=int(a > 0))
        return np.asarray(im, bool)
    def top(s, m, z0, z1, dz=.8):      # height of the highest material over every pixel, -99: nothing
        H = np.full((s.h, s.w), -99.)
        if m.is_empty(): return H
        for z in np.arange(z0 + dz / 2, z1 + dz, dz):
            c = m.slice(z)
            if not c.is_empty(): H[s.mask(c)] = z + dz / 2
        return H
    def at(s, x, y): return int((x - s.x0) / s.px), int((y - s.y0) / s.px)
