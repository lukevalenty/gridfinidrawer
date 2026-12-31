#!/usr/bin/env python3
# tidy.py [BASE]: nothing goes into the project that does not belong there. BASE: the commit before this change (without it only the files are looked at)
#   nothing private: no path of somebody's own folder, no e-mail address, neither in the files nor in the messages of new commits. A branch of this repository has only commits with a noreply address
#   nothing built: no file that .gitignore names, no 3D or print file, no new file of more than 8 MB
#   links open forever: no line of old_links.json and short_links.json is changed or gone
import os, re, subprocess, sys
git = lambda *a: subprocess.run(['git', *a], capture_output=True, check=True).stdout
base = sys.argv[1] if len(sys.argv) > 1 and set(sys.argv[1]) != {'0'} else ''; new = f'{base}..{sys.argv[2] if len(sys.argv) > 2 else "HEAD"}'; own = os.environ.get('OWN_BRANCH') == 'true'; bad = []
def wrong(f, line, t):
    bad.append(t); print(f'::error file={f},line={line}::{t}' if f else f'::error::{t}')
# examples in tests use Ann's computer; the others are the machines of GitHub and of the program that made openscad.js
PLACE = re.compile(rb'(?:/Users/(?!ann/|runner/|you/)[A-Za-z][\w.-]*/|/home/(?!runner/|you/|web_user\b)[a-z][\w.-]*/|/private/(?:tmp|var)/\w|/var/folders/\w|C:\\+Users\\+(?!ann\\)\w)')
MAIL = re.compile(rb'(?<![\w.+-])[A-Za-z0-9][\w.+-]*@(?:[A-Za-z0-9-]+\.)+(?:com|org|net|edu|gov|io|me|dev|app|info|local|eu|de|at|ch|fr|nl|uk|us|ca|au|jp|it|es|se|pl)(?![\w(.-])')
FINE = re.compile(rb'@users\.noreply\.github\.com$|^noreply@|^(?:git|support)@github\.com$|@example\.(?:com|org|net)$')
def private(b): return [m[0] for m in PLACE.finditer(b)] + [m[0] for m in MAIL.finditer(b) if not FINE.search(m[0])]
files = [f for f in git('ls-files', '-z').decode().split('\0') if f and os.path.isfile(f)]
for f in files:
    b = open(f, 'rb').read()
    if f == '.github/ci/tidy.py' or b'\0' in b[:4096] or f.startswith('LICENSE'): continue
    for m in list(PLACE.finditer(b)) + [m for m in MAIL.finditer(b) if not FINE.search(m[0])]: wrong(f, b.count(b'\n', 0, m.start()) + 1, 'a path of somebody\'s own computer, or an e-mail address')
for f in git('ls-files', '-ci', '--exclude-standard').decode().split('\n'):
    if f: wrong(f, 1, f'{f} is made by the build and does not belong into git')
if base:
    added = [f for f in git('diff', '--name-only', '--no-renames', '--diff-filter=A', '-z', base, 'HEAD').decode().split('\0') if f and os.path.isfile(f)]
    for f in added:
        if re.search(r'\.(stl|3mf|gcode|step|zip|dmg|appimage)$', f, re.I) or os.path.getsize(f) > 8e6: wrong(f, 1, f'{f}: print files and files of more than 8 MB do not belong into git')
    for f in ('configurator/tests/old_links.json', 'configurator/tests/short_links.json'):
        lines = lambda b: {l.strip().rstrip(b',') for l in b.split(b'\n') if l[:1] == b'{'}
        gone = lines(git('show', f'{base}:{f}')) - lines(open(f, 'rb').read())
        if gone: wrong(f, 1, f'{len(gone)} links of {f} are gone or changed. Links that people have sent must open forever: lines are only added')
    for c in git('log', '--format=%h%x00%ae%x00%ce%x00%B%x01', new).split(b'\x01'):
        if len(c.strip().split(b'\0')) < 4: continue
        h, author, committer, text = c.strip().split(b'\0')[:4]; h = h.decode()
        if any(not FINE.search(a) for a in (author, committer)):
            if own: wrong('', 0, f'commit {h} does not have a noreply address')
            else: print(f'::notice::commit {h} shows an e-mail address of its author. If that is not wanted: https://github.com/settings/emails')
        if private(text) and own: wrong('', 0, f'the message of commit {h} has a path of somebody\'s own computer, or an e-mail address')
print(f'{len(files)} files' + (f', {len(added)} new' if base else '') + f': {len(bad)} wrong'); sys.exit(1 if bad else 0)
