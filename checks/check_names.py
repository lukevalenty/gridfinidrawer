#!/usr/bin/env python3
# Is every function and module that the model calls there? OpenSCAD only warns about one that is missing, and the part comes out without it.     check_names.py
import re, os, sys, glob
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'model'); F = sorted(glob.glob(M + '/*.scad') + glob.glob(M + '/lib/*.scad'))
BUILT = set('''let for each if else assert echo function module include use abs sign sin cos tan acos asin atan atan2 floor round ceil ln log pow sqrt exp min max norm cross rands len str chr ord concat lookup search version is_undef is_bool is_num is_string is_list
 is_function dxf_dim dxf_cross children parent_module cube sphere cylinder polyhedron square circle polygon text import surface projection linear_extrude rotate_extrude scale resize rotate translate mirror multmatrix color offset hull minkowski union difference
 intersection intersection_for render group textmetrics fontmetrics'''.split())
clean = lambda t: re.sub(r'"(?:\\.|[^"\\])*"|//[^\n]*|/\*.*?\*/', lambda m: '""' if m.group(0)[0] == '"' else re.sub(r'[^\n]', ' ', m.group(0)), t, flags=re.S)
T = {f: clean(open(f).read()) for f in F}; there = set(BUILT); GONE = {'sc_tongue'} if os.environ.get('PLANT') else set()          # (check_all.sh -t: one name is taken away and has to be missed)
for t in T.values(): there |= set(re.findall(r'\b(?:function|module)\s+(\w+)', t)) | set(re.findall(r'\b(\w+)\s*=\s*function\b', t))
there -= GONE; bad = 0
for f, t in T.items():
    for m in re.finditer(r'(?<![\w$.])([A-Za-z_]\w*)\s*\(', t):
        if m.group(1) not in there and not re.search(r'[(,]\s*' + m.group(1) + r'\s*[,)=]', t): bad += 1; print(f'{os.path.relpath(f, M)}:{t.count(chr(10), 0, m.start()) + 1}: {m.group(1)} is not there BAD')
print(f'check_names: {bad} BAD' if bad else 'check_names: all OK'); sys.exit(bad > 0)
