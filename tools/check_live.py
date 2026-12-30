#!/usr/bin/env python3
# check_live.py FOLDER ADDRESS [MINUTES]: is every file of the folder (tools/page_files.sh) on the web, exactly as it is here? Asks again until it is, 10 minutes at most: a new page needs a moment to be everywhere.
import hashlib, os, random, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
folder, address = sys.argv[1], sys.argv[2].rstrip('/') + '/'; end = time.time() + 60 * float(sys.argv[3] if len(sys.argv) > 3 else 10)
files = sorted(os.path.relpath(os.path.join(d, f), folder).replace(os.sep, '/') for d, _, l in os.walk(folder) for f in l if not f.startswith('.')); hash_ = lambda b: hashlib.sha256(b).hexdigest()
if 'index.html' not in files: sys.exit(f'no page in {folder}')
def differs(f):      # '' when it is the same. The number makes every question a new one, so that no old copy answers
    path = '' if f == 'index.html' else urllib.parse.quote(f)
    try:
        with urllib.request.urlopen(urllib.request.Request(f'{address}{path}?x={random.randrange(10**9)}', headers={'User-Agent': 'check_live', 'Cache-Control': 'no-cache'}), timeout=60) as r: return '' if hash_(r.read()) == hash_(open(os.path.join(folder, f), 'rb').read()) else 'another file'
    except (urllib.error.URLError, OSError) as e: return str(e)[:100]
left = ['index.html']; first = True
while left:
    with ThreadPoolExecutor(8) as p: said = {f: w for f, w in zip(left, p.map(differs, left)) if w}
    left = list(said)
    if not left and first: first = False; left = files; continue      # the page itself is new: now all of it
    if left and time.time() > end: print('\n'.join(f'{f}: {w}' for f, w in list(said.items())[:20])); sys.exit(f'NOT LIVE: {len(left)} files at {address} are not the ones that were published')
    if left: time.sleep(8)
print(f'LIVE FILES MATCH: {len(files)} files at {address}')
