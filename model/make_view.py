#!/usr/bin/env python3
"""One small source for the live 3D view: make_view.py [OUT]   (default: view/view.scad beside this file)

All files in one, without comments and spare space, for `use` instead of `include`: the engine then keeps the parsed file
from one run to the next (it parses again only when the file's time or size changes). A run is a little file of its own:

    use <view.scad>
    $s_grid_width=4;$s_grid_depth=4; ...            every setting `name` as $s_name; one that is left out has its default
    $view_apart=1000;                               (for STL) see view_apart in gridfinidrawer.scad; $view_steps likewise
    gd_view("drawer_floor",0);                      unit, drawer
    gd_checks();                                    (optional) the asserts and echoes of the settings

view_light is on. The settings are those of the customizer's sections, as in gridfinidrawer.scad; nothing here is ever printed.
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))


def blank(s, keep):
    """comments out; keep: spaces in their place"""
    out, i, n = [], 0, len(s)
    while i < n:
        if s[i] == '"':
            j = i + 1
            while s[j] != '"': j += 2 if s[j] == '\\' else 1
            j += 1; out.append(s[i:j])
        elif s.startswith('//', i) or s.startswith('/*', i):
            line = s[i + 1] == '/'
            j = s.find('\n' if line else '*/', i); j = n if j < 0 else j if line else j + 2
            out.append(' ' * (j - i) if keep else ' ')
        else:
            j = i + 1; out.append(s[i])
        i = j
    return ''.join(out)


def small(s):
    out = []
    for p in re.split(r'("(?:\\.|[^"\\])*")', blank(s, False)):
        out.append(p if p.startswith('"') else re.sub(r' ?([^\w$"<>. ]) ?', r'\1', re.sub(r'\s+', ' ', p)))
    return ''.join(out)


def statements(s):
    """top-level statements of a file: (kind, name, from, to)"""
    t, i, R = blank(s, True), 0, []
    n = len(t)
    word = re.compile(r'(include|use)\s*<[^>]*>'); decl = re.compile(r'(function|module)\s+(\w+)'); els = re.compile(r'\s*else\b')
    while True:
        while i < n and t[i].isspace(): i += 1
        if i >= n: return R
        a, m = i, word.match(t, i)
        if m: R.append(('include', t[i:m.end()], a, m.end())); i = m.end(); continue
        m = decl.match(t, i)
        kind = m.group(1) if m else 'assign' if re.compile(r'[$\w]+\s*=[^=]').match(t, i) else 'call'
        name = m.group(2) if m else re.compile(r'[$\w]*').match(t, i).group(0)
        d = 0
        while i < n:
            c = t[i]
            if c == '"':
                i += 1
                while t[i] != '"': i += 2 if t[i] == '\\' else 1
            elif c in '([{': d += 1
            elif c in ')]}':
                d -= 1
                if c == '}' and d == 0 and not els.match(t, i + 1): i += 1; break
            elif c == ';' and d == 0 and (kind in ('assign', 'function') or not els.match(t, i + 1)): i += 1; break
            i += 1
        R.append((kind, name, a, i))


def build(root=HERE):
    body, checks, dollar, names = [], [], [], []
    literal = re.compile(r'^(true|false|"[^"]*"|-?[\d.]+|\[[-\d.,\s"\w#]*\])$')

    def add(path):
        s = open(path).read()
        first = re.search(r'/\*\s*\[(?!Hidden)[^\]]*\]\s*\*/', s); first = first.end() if first else len(s)
        last = re.search(r'/\*\s*\[Hidden\]\s*\*/', s); last = last.start() if last else len(s)
        for kind, name, a, b in statements(s):
            t = s[a:b]
            if kind == 'include': add(os.path.join(os.path.dirname(path), re.search(r'<(.*)>', name).group(1)))
            elif kind == 'call':
                if re.match(r'if\s*\(part\s*==', t): continue          # the output itself
                checks.append(small(t))
            elif kind == 'assign' and name[0] == '$': dollar.append(small(t))
            elif kind == 'assign':
                v = small(t[t.index('=') + 1:t.rindex(';')]).strip()
                if name == 'part': v = '"assembly"'
                elif name == 'view_unit': v = '"unit"'
                elif name == 'view_light': v = 'is_undef($s_view_light)?true:$s_view_light'
                elif name == 'view_apart': v = 'is_undef($view_apart)?0:$view_apart'
                elif name == 'bin_no': v = 'is_undef($s_bin_no)?0:$s_bin_no'      # which bin of its drawer
                elif name in ('back_code_rows', 'back_code_size'): v = f'is_undef($s_{name})?{v}:$s_{name}'      # from the page (backcode.js)
                elif name == 'view_steps': v = 'is_undef($view_steps)?1:$view_steps'
                elif first < a < last and literal.match(v): names.append(name); v = f'is_undef($s_{name})?{v}:$s_{name}'
                body.append(f'{name}={v};')
            else: body.append(small(t).strip())
    add(os.path.join(root, 'gridfinidrawer.scad'))
    d = ''.join(x.strip() for x in dollar)
    # (a `for` over the drawers may stand among the checks: a module takes it as it is)
    body.append('module gd_view(n,k=0){' + d + 'in_drawer(k)view_unit(n);}')
    body.append('module gd_checks(){' + d + ''.join(c.strip() for c in checks) + '}')
    return '\n'.join(body) + '\n', names


def cover(root=HERE):
    """What roll_cover.scad (the drawer with the sliding cover) adds. Put after view.scad it makes a second source: gd_cover("drawer_side_left"); its settings are $s_ like the others.
    Its own values for the model's settings count, because the last value of a name does, in the place of the first."""
    out, asked = [], {'bin_units', 'grid_extra_thickness', 'groove_z0', 'bin_headroom'}      # units.js: COVER
    def add(file):
        s = open(os.path.join(root, file)).read()
        for kind, name, a, b in statements(s):
            t = s[a:b]
            if kind == 'include':      # (the model itself is in view.scad; the files that belong to the cover alone come along)
                f = re.search(r'<([^>]+)>', t).group(1)
                if f != 'gridfinidrawer.scad': add(f)
                continue
            if kind == 'call' or name in ('rc_part', 'part'): continue
            if kind == 'assign' and name in asked: t = f'{name}=is_undef($s_{name})?({small(t[t.index("=") + 1:t.rindex(";")]).strip()}):$s_{name};'
            out.append(small(t).strip())
    add('roll_cover.scad')
    return '\n'.join(out) + '\nmodule gd_cover(n){rc_unit(n);}\n'


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'view', 'view.scad')
    s, names = build(); os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'w').write(s); open(os.path.join(os.path.dirname(out), 'cover.scad'), 'w').write(cover())
    print(out, len(s), 'bytes,', len(names), 'settings')
