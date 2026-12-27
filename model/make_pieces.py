# makes configurator/drawer_pieces.json from drawer_markers.scad: the pieces that measure a drawer, ready for the page.   python3 make_pieces.py [openscad]
import base64, json, os, subprocess, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__)); APP = sys.argv[1] if len(sys.argv) > 1 else 'openscad'; T = tempfile.mkdtemp()
def stl(one, part, style):
    f = os.path.join(T, 'x.stl'); r = subprocess.run([APP, '--backend=manifold', '--export-format=binstl', '-o', f, '-D', f'one={one}', '-D', f'part="{part}"', '-D', f'style="{style}"', os.path.join(H, 'drawer_markers.scad')], capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stderr)
    b = bytearray(open(f, 'rb').read()); b[:80] = bytes(80)
    for i in range(int.from_bytes(b[80:84], 'little')): b[84 + 50 * i:96 + 50 * i] = bytes(12)      # (directions of the faces: nobody needs them)
    return base64.b64encode(bytes(b)).decode()
N = [f'Corner piece {i + 1}' for i in range(4)] + ['Height wedge', 'Wedge foot']
d = {'flush': [{'name': n, 'white': stl(i, 'white', 'flush'), **({'black': stl(i, 'black', 'flush')} if i < 5 else {})} for i, n in enumerate(N)], 'raised': [{'name': n, 'white': stl(i, 'all', 'raised')} for i, n in enumerate(N)]}
f = os.path.join(H, '..', 'configurator', 'drawer_pieces.json'); json.dump(d, open(f, 'w'), separators=(',', ':')); print(os.path.getsize(f) // 1024, 'kB')
