# Bundle the .scad sources into scad.json and pre-render the presets with the native OpenSCAD,
# so the page shows a finished cabinet at once while the in-browser engine loads.
# Both outputs are made, not kept in git: configurator/scad.json and configurator/presets/.
#
# Mesh file format (.json), the same data the in-browser engine gets from its OFF export:
#   {"colours": [[r,g,b,a], ...], "vertices": base64 f32 x,y,z..., "faces": base64 u32 a,b,c..., "faceColours": base64 u8}
#   (little-endian typed arrays, base64 so any web server can serve them as JSON)
import base64, json, os, struct, subprocess, sys, time, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = os.path.join(os.path.dirname(HERE), 'model')
OPENSCAD = os.environ.get('OPENSCAD', 'openscad')


def scad_literal(v):
    if isinstance(v, bool):
        return 'true' if v else 'false'
    if isinstance(v, (int, float)):
        return repr(v)
    if isinstance(v, str):
        return json.dumps(v)
    if isinstance(v, list):
        return '[' + ', '.join(scad_literal(x) for x in v) + ']'
    raise ValueError(v)


def bundle_sources():
    files = {'gridfinidrawer.scad': open(os.path.join(MODEL, 'gridfinidrawer.scad')).read()}
    for f in sorted(os.listdir(os.path.join(MODEL, 'lib'))):
        if f.endswith('.scad'):
            files['lib/' + f] = open(os.path.join(MODEL, 'lib', f)).read()
    json.dump({'built': time.strftime('%Y-%m-%d %H:%M'), 'files': files}, open(os.path.join(HERE, 'scad.json'), 'w'))
    print('scad.json:', ', '.join(files))


def read_off(path):
    lines = [l for l in open(path).read().split('\n') if l.strip() and not l.startswith('#')]
    assert lines[0].strip() == 'OFF', 'not an OFF file'
    nv, nf = map(int, lines[1].split()[:2])
    verts = []
    for l in lines[2:2 + nv]:
        verts += map(float, l.split()[:3])
    faces, fcol, cols = [], [], {}
    for l in lines[2 + nv:2 + nv + nf]:
        p = l.split()
        n = int(p[0])
        idx = list(map(int, p[1:1 + n]))
        c = [int(float(x)) for x in p[1 + n:1 + n + 4]] or [249, 215, 44]
        c = tuple(c + [255] * (4 - len(c)))
        ci = cols.setdefault(c, len(cols))
        for j in range(1, n - 1):      # fan-triangulate polygons
            faces += [idx[0], idx[j], idx[j + 1]]
            fcol.append(ci)
    return verts, faces, fcol, list(cols)


def write_mesh(path, verts, faces, fcol, cols):
    # vertices and faces: byte planes (all first bytes, all second bytes ...), deflated: about a quarter of the size
    def b64(b, planes=1):
        z = zlib.compressobj(9, zlib.DEFLATED, -15)
        return base64.b64encode(z.compress(b''.join(b[i::planes] for i in range(planes))) + z.flush()).decode('ascii')
    json.dump({'z': 4, 'colours': [list(c) for c in cols],
               'vertices': b64(struct.pack('<%df' % len(verts), *verts), 4),
               'faces': b64(struct.pack('<%dI' % len(faces), *faces), 4),
               'faceColours': b64(bytes(fcol))}, open(path, 'w'))


def render_presets():
    presets = json.load(open(os.path.join(HERE, 'presets.json')))
    os.makedirs(os.path.join(HERE, 'presets'), exist_ok=True)
    tmp = os.path.join(HERE, 'presets', '_tmp.off')
    for p in presets:
        args = [OPENSCAD, '--backend=manifold', '-D', 'part="assembly"']
        for k, v in p['params'].items():
            args += ['-D', f'{k}={scad_literal(v)}']
        args += ['-o', tmp, os.path.join(MODEL, 'gridfinidrawer.scad')]
        t = time.time()
        r = subprocess.run(args, capture_output=True, text=True)
        dt = time.time() - t
        if r.returncode != 0:
            print(r.stderr)
            sys.exit(f'preset {p["id"]} failed')
        v, f, fc, cols = read_off(tmp)
        out = os.path.join(HERE, 'presets', p['id'] + '.json')
        write_mesh(out, v, f, fc, cols)
        print(f'{p["id"]:10s} {dt:5.2f} s native  {len(f)//3:7d} triangles  {len(cols)} colours  {os.path.getsize(out)/1e6:.2f} MB')
    os.remove(tmp)


if __name__ == '__main__':
    bundle_sources()
    if '--no-presets' not in sys.argv:
        render_presets()
