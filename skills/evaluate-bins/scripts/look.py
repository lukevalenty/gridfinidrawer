#!/usr/bin/env python3
"""Pictures for judging a bin: python3 look.py FOLDER [FOLDER ...]   (after case.mjs and check.py)
Writes into FOLDER: sheet.png with eight views: 1 the drawer view (a person in front looking down), 2 straight above, 3 empty, 4 one thing half out (or its end pressed, if it tips), 5 close to the front edge, 6 cut through the middle,
7 fingers (red) at the best grip that check.py found, 8 from below. Needs OpenSCAD (OPENSCAD=...) and what check.py needs. If a solid is missing in a picture it stops with an error."""
import sys, os, json, math, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from binlab import load, write
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
SCAD = os.environ.get('OPENSCAD') or next((f for f in ('/opt/homebrew/bin/openscad', '/Applications/OpenSCAD.app/Contents/MacOS/OpenSCAD') if os.path.exists(f)), 'openscad')
def run(F):
    F = os.path.abspath(F); c = load(F); R = json.load(open(F + '/check.json')) if os.path.exists(F + '/check.json') else {}; w, d = c['squares']; W, D = 42 * w, 42 * d; H = R.get('high_with_things', 40); own = [i for i, t in enumerate(c['things']) if not t.get('fixed')]; mid = own[len(own) // 2] if own else -1
    # the same solids that check.py measures, written anew
    tmp = []
    def put(m, n): f = '%s/look_%s.off' % (F, n); write(m, f); tmp.append(f); return 'import("%s");' % f
    solids = [put(t['solid'], 'thing%d' % i) for i, t in enumerate(c['things'])]
    def thing(i, up=0):
        t = c['things'][i]; o = t.get('out', [0, 0, 1]); s = solids[i]
        if up and i == mid and 'tip' in t: q = t['tip']; a = q['about']; v = {'x': [1, 0, 0], 'y': [0, 1, 0]}.get(q.get('axis', 'x')) if isinstance(q.get('axis', 'x'), str) else q['axis']; s = 'translate(%s) rotate(a=%f, v=%s) translate(%s) {%s}' % (a, q['angle'], v, [-k for k in a], s); o = [0, 0, 0]
        return 'color("%s") translate([%f,%f,%f]) {%s}\n' % ('#8f9aa6' if i != mid or not up else '#d9822b', o[0] * up, o[1] * up, o[2] * up, s)
    body = 'color("#ece7da") %s\n' % put(c['solid'], 'bin'); words = 'color("#1f4e80") %s\n' % put(c['text'], 'words') if c['text'] is not None else ''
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
        if not os.path.exists(o) or 'NotManifold' in r.stderr or 'not closed' in r.stderr or 'ERROR' in r.stderr: raise SystemExit('%s, %s: a solid is missing in the picture\n%s' % (F, n, r.stderr[-600:]))
        im = Image.open(o).convert('RGB').resize((640, 512)); ImageDraw.Draw(im).text((10, 8), n, fill=(20, 20, 20), font_size=22); os.remove(o); return im
    try:
        with ThreadPoolExecutor(3) as ex: I = list(ex.map(shot, enumerate(V)))
    finally:
        for f in tmp: os.remove(f)
    S = Image.new('RGB', (640 * 4, 512 * 2), 'white')
    for i, im in enumerate(I): S.paste(im, (640 * (i % 4), 512 * (i // 4)))
    S.save(F + '/sheet.png'); print(F + '/sheet.png')
if __name__ == '__main__':
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    for f in sys.argv[1:]: run(f)
