#!/usr/bin/env python3
"""Pictures for judging a bin: python3 look.py FOLDER [FOLDER ...]   (after case.mjs and check.py)
Writes into FOLDER: sheet.png with eight views: 1 the drawer view (a person in front looking down), 2 straight above, 3 empty, 4 one thing half out (or its end pressed, if it tips), 5 close to the front edge, 6 cut through the middle,
7 fingers (red) at the best grip that check.py found, 8 from below. Needs OpenSCAD (OPENSCAD=...) and pillow."""
import sys, os, json, math, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
SCAD = os.environ.get('OPENSCAD') or next((f for f in ('/opt/homebrew/bin/openscad', '/Applications/OpenSCAD.app/Contents/MacOS/OpenSCAD') if os.path.exists(f)), 'openscad')
def part(p):
    k = p[0]
    if k == 'box' and len(p) > 5 and p[5]: x0, y0, x1, y1 = p[1]; return 'translate([%f,%f,%f]) rotate([%f,0,0]) translate([0,%f,0]) cube([%f,%f,%f]);' % (x0, y1, p[2], -p[4], y0 - y1, x1 - x0, y1 - y0, p[3])
    if k == 'box': x0, y0, x1, y1 = p[1]; a = p[4] if len(p) > 4 else 0; return 'multmatrix([[1,0,0,%f],[0,1,tan(%f),%f],[0,0,1,%f],[0,0,0,1]]) cube([%f,%f,%f]);' % (x0, a, y0, p[2], x1 - x0, y1 - y0, p[3])
    if k == 'cyl': d, h, v = p[4], p[5], p[6] if len(p) > 6 else 0; return 'translate([%f,%f,%f]) %s' % (p[1], p[2], p[3], 'translate([%f,%f,0]) cube([%f,%f,%f]);' % (-d / 2, -d / 2, d, d, h) if v == 4 else 'rotate(30) cylinder(d=%f,h=%f,$fn=6);' % (d / math.cos(math.pi / 6), h) if v == 6 else 'difference() {cylinder(d=%f,h=%f,$fn=48); translate([0,0,-1]) cylinder(d=%f,h=%f,$fn=48);}' % (d, h, p[7], h + 2) if len(p) > 7 else 'cylinder(d=%f,h=%f,$fn=48);' % (d, h))
    if k == 'ycyl': return 'translate([%f,%f,%f]) rotate([90,0,0]) cylinder(d=%f,h=%f,$fn=48);' % (p[1], p[3], p[4], p[5], p[3] - p[2])
    if k == 'xcyl': return 'translate([%f,%f,%f]) rotate([0,90,0]) difference() {cylinder(d=%f,h=%f,$fn=64); translate([0,0,-1]) cylinder(d=%f,h=%f,$fn=48);}' % (p[1], p[3], p[4], p[5], p[2] - p[1], p[6] if len(p) > 6 else 0.001, p[2] - p[1] + 2)
    if k == 'poly': return 'translate([0,0,%f]) linear_extrude(%f) polygon(%s);' % (p[2], p[3], json.dumps(p[1]))
    return 'translate([%f,%f,%f]) rotate([0,%f,0]) translate([%f,0,%f]) cube([%f,%f,%f]);' % (p[1], p[2], p[4], p[7], -p[5] / 2, p[8], p[5], p[3] - p[2], p[6])
def run(F):
    F = os.path.abspath(F); c = json.load(open(F + '/case.json')); R = json.load(open(F + '/check.json')) if os.path.exists(F + '/check.json') else {}; w, d = c['squares']; W, D = 42 * w, 42 * d; H = R.get('high_with_things', 40); own = [i for i, t in enumerate(c['things']) if not t.get('fixed')]; mid = own[len(own) // 2] if own else -1
    def thing(i, up=0):
        t = c['things'][i]; o = t.get('out', [0, 0, 1]); s = ('import("%s/%s");' % (F, t['file'])) if 'file' in t else ' '.join(part(p) for p in t['parts'])
        if up and i == mid and 'tip' in t: q = t['tip']; a = q['about']; v = {'x': [1, 0, 0], 'y': [0, 1, 0]}.get(q.get('axis', 'x')) if isinstance(q.get('axis', 'x'), str) else q['axis']; s = 'translate(%s) rotate(a=%f, v=%s) translate(%s) {%s}' % (a, q['angle'], v, [-k for k in a], s); o = [0, 0, 0]
        return 'color("%s") translate([%f,%f,%f]) {%s}\n' % ('#8f9aa6' if i != mid or not up else '#d9822b', o[0] * up, o[1] * up, o[2] * up, s)
    body = 'color("#ece7da") import("%s/%s");\n' % (F, c['bin']); words = 'color("%s") ' % ('#1f4e80' if c.get('words_color') else '#ece7da') + 'import("%s/%s");\n' % (F, c['words']) if c.get('words') and os.path.exists('%s/%s' % (F, c['words'])) else ''
    # OpenSCAD joins points that are very close, and then leaves the solid out: files without such points
    try:
        import numpy as np, binlab
        def clean(n):
            m = binlab.read(F + '/' + n).simplify(.0005).to_mesh(); V, T = np.array(m.vert_properties)[:, :3], np.array(m.tri_verts); open(F + '/clean_' + n.rsplit('.', 1)[0] + '.off', 'w').write('OFF\n%d %d 0\n' % (len(V), len(T)) + ''.join('%.9g %.9g %.9g\n' % tuple(v) for v in V) + ''.join('3 %d %d %d\n' % tuple(f) for f in T)); return 'clean_' + n.rsplit('.', 1)[0] + '.off'
        body = body.replace(c['bin'], clean(c['bin'])); words = words.replace(c['words'], clean(c['words'])) if words else ''
    except ImportError: pass
    full = body + words + ''.join(thing(i) for i in range(len(c['things']))); up = 0.55 * (H - c.get('floor', 5.8)) + 8; tips = mid >= 0 and 'tip' in c['things'][mid]
    lifted = body + words + ''.join(thing(i, up if i == mid else 0) for i in range(len(c['things'])))
    fing = ''
    for q in R.get('things', []):
        g = q['adult']
        if not g.get('at') or q['name'] != c['things'][mid]['name']: continue
        r = min(g['finger'], 20) / 2
        for s, l in zip((1, -1), g['sides']): a = math.radians(g['turn']); fing += 'color("#d2574f") translate([%f,%f,%f]) {scale([1,1,.6]) sphere(r=%f,$fn=32); cylinder(r=%f,h=45,$fn=32);}\n' % (g['at'][0] + s * math.cos(a) * (l + r + .6), g['at'][1] + s * math.sin(a) * (l + r + .6), g['grip_z'] - 3 + .6 * r, r, r)
    big = max(W, D * .9, 60); cam = lambda x, y, z, rx, rz, dist: '%f,%f,%f,%f,0,%f,%f' % (x, y, z, rx, rz, dist); x, y = W / 2, D / 2
    V = [('1 drawer view', full, cam(x, y, 10, 35, 0, big * 2.9)), ('2 above', full, cam(x, y, 0, 0, 0, max(W * .8, D) * 3.1)), ('3 empty', body + words, cam(x, y, 5, 45, 25, big * 3)), ('4 end pressed' if tips else '4 one half out', lifted, cam(x, y, 15, 58, 25, big * 3)), ('5 front edge', full, cam(min(40, x), 8, R.get('bin_high', 20), 55, 15, 190)),
         ('6 cut', 'difference(){union(){%s} translate([-9,-9,-9]) cube([%f,999,999]);}' % (full, 9 + (c['cut'] if 'cut' in c else W * .27)), cam(x, y, 15, 80, -65, big * 3)), ('7 fingers', (lifted if tips else full) + fing, cam(x, y, 25, 55, 25, big * 3)), ('8 below', body, cam(x, y, 0, 145, 25, big * 3))]
    def shot(q):
        i, (n, code, cm) = q; s = '%s/v%d.scad' % (F, i); o = '%s/v%d.png' % (F, i); open(s, 'w').write(code); r = subprocess.run([SCAD, '--backend=manifold', '--render', '--imgsize=900,720', '--projection=p', '--colorscheme=Tomorrow', '--camera=' + cm, '-o', o, s], capture_output=True, text=True); os.remove(s)
        if not os.path.exists(o) or 'NotManifold' in r.stderr or 'not closed' in r.stderr: raise SystemExit('%s: a solid is missing in the picture\n%s' % (n, r.stderr[-600:]))
        im = Image.open(o).convert('RGB').resize((640, 512)); ImageDraw.Draw(im).text((10, 8), n, fill=(20, 20, 20), font_size=22); os.remove(o); return im
    with ThreadPoolExecutor(3) as ex: I = list(ex.map(shot, enumerate(V)))
    S = Image.new('RGB', (640 * 4, 512 * 2), 'white')
    for i, im in enumerate(I): S.paste(im, (640 * (i % 4), 512 * (i // 4)))
    S.save(F + '/sheet.png'); print(F + '/sheet.png')
if __name__ == '__main__':
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    for f in sys.argv[1:]: run(f)
