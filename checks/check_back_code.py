#!/usr/bin/env python3
"""The QR code and words on the outside of the cabinet's back (model/lib/back_code.scad), for backs of many sizes:
  1. the back with them is the back without them, plus solid ground behind them, with other braces in its window, minus what is cut into the outside; nothing sticks out, the joints and the side
     that prints on the bed stay as they are; in two colors body and second color fill the same room exactly
  2. what is cut leaves 2.9 mm of plastic behind it, or, in the second color, ends 0.6 deep; nothing starts in the air
  3. a decoder reads the outermost layer of the parts themselves (macOS only: Vision)
usage: check_back_code.py [N | I/M]      (only the first N sizes; or the Ith of M parts, to run them side by side)      Needs numpy, manifold3d, pillow; openscad and node"""
import json, os, struct, subprocess, sys, tempfile
import numpy as np, manifold3d as M
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); T = tempfile.mkdtemp(prefix='gfd-back-'); SCAD = os.environ.get('OPENSCAD', 'openscad')
THIN = 'covered_drawers=true;drawer_bin_units=["one layer","one layer",%s]'
SIZES = {'1x2x1': 'grid_width=1;grid_depth=2;num_drawers=1;bin_units=4', '4x4x3': '', '2x2x1': 'grid_width=2;grid_depth=2;num_drawers=1;bin_units=4', '1x3x3': 'grid_width=1;grid_depth=3', '3x3x2 safe': 'grid_width=3;grid_depth=3;num_drawers=2;safe_edges=true',
         '4x4x2 carry': 'num_drawers=2;carry_handle=true;drawer_lock="blade";covered_drawers=true;safe_edges=true', '4 thin and 6': THIN % '6', '2 thin and 8': 'grid_width=2;' + THIN % '8', '3 thin': 'grid_width=3;' + THIN % '"one layer"', '1 slim': 'grid_width=1;num_drawers=1;drawer_bin_units=["slim"]',
         '8x2x4 stack': 'grid_width=8;grid_depth=2;num_drawers=4;stack_any=true;feet_style="solid"', '6x4x5': 'grid_width=6;num_drawers=5;panel_overhang=2', '5x4x1': 'grid_width=5;num_drawers=2;bin_units=4', '2x4x5': 'grid_width=2;num_drawers=5', 'thin on top': 'covered_drawers=true;num_drawers=5;drawer_bin_units=[6,6,"one layer","one layer","one layer"]', 'no windows': 'lighten_panels=false', 'thin panels': 'panel_thickness=6.5'}
LINK = 'https://lukevalenty.github.io/gridfinidrawer/#d-1xZbKfwubsZYUehB6MyUTq0A7'
rows = subprocess.run(['node', '-e', f"const Q=require('{ROOT}/configurator/qr.js');console.log(JSON.stringify(['M','L'].map(l=>Q.make('{LINK}',l).map(r=>r.map(Number).join('')))))"], capture_output=True, text=True, check=True).stdout.strip()
bad = 0
def wrong(t):
    global bad; bad += 1; print('   WRONG', t)
def part(name, size, extra):
    f = f'{T}/o.stl'
    if os.path.exists(f): os.remove(f)
    r = subprocess.run([SCAD, '--backend=manifold', '--export-format=binstl', '-o', f] + [y for x in [f'part="{name}"', *(q for q in size.split(';') if q), *extra] for y in ('-D', x)] + [ROOT + '/model/gridfinidrawer.scad'], capture_output=True, text=True)
    said = [l.split('BACK_CODE ')[1].strip('"') for l in r.stderr.splitlines() if 'BACK_CODE' in l]
    said += [l.split('hollows of the back at ')[1].strip('"').replace(' ', '') for l in r.stderr.splitlines() if 'hollows of the back at ' in l]
    if [l for l in r.stderr.splitlines() if 'WARNING: ' in l and '"' not in l[:8]]: wrong(r.stderr[:300])
    if not os.path.exists(f): return None, said
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[80:84])[0]
    v = np.frombuffer(b[84:], dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]), count=n)['v'].reshape(-1, 3); u, i = np.unique(np.round(v, 4), axis=0, return_inverse=True)
    m = M.Manifold(M.Mesh(u.astype(np.float32), i.reshape(-1, 3).astype(np.uint32)))
    if m.status() != M.Error.NoError: wrong(f'{name}: {m.status()}')
    return m, said
def picture(light, box, f, px=8):       # light: cross-section that is light, the rest is dark
    w, h = [int((box[k + 2] - box[k]) * px) for k in (0, 1)]; a = np.zeros((h, w), bool)
    for p in light.to_polygons():
        im = Image.new('1', (w, h)); ImageDraw.Draw(im).polygon([((x - box[0]) * px, (box[3] - y) * px) for x, y in p], fill=1); a ^= np.array(im)
    Image.fromarray(np.where(a, 225, 40).astype(np.uint8)).save(f)
dec = None
if sys.platform == 'darwin':
    open(T + '/d.swift', 'w').write('import Vision; import AppKit\nfor p in CommandLine.arguments.dropFirst() { let r = VNDetectBarcodesRequest(); r.symbologies = [.qr]; try? VNImageRequestHandler(cgImage: NSImage(contentsOfFile: p)!.cgImage(forProposedRect: nil, context: nil, hints: nil)!).perform([r]); print((r.results ?? []).compactMap { $0.payloadStringValue }.first ?? "-") }\n')
    if subprocess.run(['swiftc', '-O', T + '/d.swift', '-o', T + '/d'], capture_output=True).returncode == 0: dec = T + '/d'
read = asked = 0
A = sys.argv[1] if len(sys.argv) > 1 else ''; i0, n0 = map(int, A.split('/')) if '/' in A else (0, 1)
for k, size in list(SIZES.items())[i0::n0] if '/' in A else list(SIZES.items())[:int(A) if A else None]:
    _, at = part('cabinet_back', size, ['back_code="code"', 'back_code_rows=' + rows, 'joint_marks="color"']); at = ['bk_hollow_at=' + at[-1]]          # (the thumb hollows keep clear of the code: here the plain back gets them at the same places)
    plain, _ = part('cabinet_back', size, at + ['joint_marks="color"', 'bc_plain=true']); ink0, _ = part('cabinet_back_jmarks', size, at + ['joint_marks="color"', 'bc_plain=true']); cut, _ = part('cabinet_back', size, at + ['joint_marks="engraved"', 'bc_plain=true']); b0 = plain.bounding_box(); top = b0[5]; win = M.Manifold.cube([b0[3] - b0[0] - 36, b0[4] - b0[1] - 34, 99]).translate([b0[0] + 18, b0[1] + 16, -9]); lost = lambda m: (m - win).volume()      # (the braces may differ, the border not)
    for how in ('light', 'dark', 'engraved'):
        two = how != 'engraved'; E = ['back_code="code"', 'back_code_rows=' + rows, 'joint_marks="%s"' % ('color' if two else 'engraved')] + ([f'back_code_ink="{how}"'] if two else [])
        m, said = part('cabinet_back', size, E); was = plain if two else cut; full = m
        if two:
            i, _ = part('cabinet_back_jmarks', size, E); full = m + i
            if (m ^ i).volume() > .5: wrong('body and second color overlap')
            top_i = i - (ink0 or M.Manifold()); tb = top_i.trim_by_plane((0, 0, 1), top - 3).bounding_box()
            if tb[2] < top - .65 or tb[5] > top + .001: wrong(f'second color from {tb[2]:.2f} to {tb[5]:.2f}, the face is at {top:.2f}')
            was = plain + ink0
            if lost(was - full) > .5: wrong(f'{lost(was - full):.1f} mm3 of the border are gone')
        else:
            gone = (was - full).trim_by_plane((0, 0, 1), 0); low = gone.trim_by_plane((0, 0, -1), -max(2.85, top - 3.65))
            if lost(low) > .5: wrong(f'{lost(low):.2f} mm3 cut away below the code, from {low.bounding_box()[2]:.2f}')
        more = full - was; grown = [round(full.bounding_box()[j] - b0[j], 3) for j in range(6)]
        if any(abs(x) > .002 for x in grown): wrong(f'size changed {grown}')
        if len(full.decompose()) != 1: wrong(f'{len(full.decompose())} pieces')
        prev = full.slice(.1); air = 0
        for z in np.arange(.3, top, .2):
            c = full.slice(float(z)); air += sum(1 for q in c.decompose() if q.area() > .05 and (q ^ prev).area() < .01); prev = c
        prev = was.slice(.1); air0 = 0
        for z in np.arange(.3, top, .2):
            c = was.slice(float(z)); air0 += sum(1 for q in c.decompose() if q.area() > .05 and (q ^ prev).area() < .01); prev = c
        if air > air0: wrong(f'{air} islands over air, without the code {air0}')
        got = ''
        if said and said[0].split()[0] != 'none' and dec:
            f = f'{T}/p.png'; box = (b0[0], b0[1], b0[3], b0[4]); s = i.slice(top - .1) if two else m.slice(top - .1); picture(s if how != 'dark' else m.slice(top - .1), box, f)
            got = subprocess.run([dec, f], capture_output=True, text=True).stdout.strip(); asked += 1; want = LINK if said[0].startswith('design') else LINK.split('#')[0]
            if got == want: read += 1
            else: wrong(f'reads as {got}')
        print(k.ljust(14), how.ljust(9), 'more plastic %5.1f cm3' % (more.volume() / 1000), '|', said[0] if said else '', '|', 'reads' if got and got != '-' else '', flush=True)
print(f'{read} of {asked} codes read, {bad} things wrong'); sys.exit(bad > 0)
