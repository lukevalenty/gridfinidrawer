#!/bin/sh
# The built page, ready for a web server, in an empty folder: tools/page_files.sh FOLDER VERSION     (after configurator/build.sh)
# Used by tools/publish_page.sh and by the workflow on GitHub (.github/workflows/ci.yml), so that both publish the same.
set -e
out=$1; rev=$2; cd "$(dirname "$0")/.."
[ -n "$rev" ] && [ -d "$out" ] && [ -z "$(ls -A "$out")" ] || { echo "page_files.sh FOLDER VERSION: the folder has to be there and empty"; exit 1; }
for f in scad.json units.json units_more.json cabinet.js bins_layout.js; do [ -f configurator/$f ] || { echo "configurator/$f is missing. Run configurator/build.sh first."; exit 1; }; done
(cd configurator && tar cf - --exclude tests --exclude build.sh --exclude '*.py' --exclude '*.mjs' --exclude __pycache__ .) | tar xf - -C "$out"
cp -R LICENSE LICENSES THIRD_PARTY.md "$out"; touch "$out/.nojekyll"
# Browsers keep files for a while. With the version in every address, a page never runs with files of another version.
python3 -I - "$out" "$rev" <<'END'
import glob, re, sys
out, rev = sys.argv[1:]
def stamp(path, pattern, least):
    text, n = re.subn(pattern, lambda m: f'{m[1]}?v={rev}{m[2]}', open(path, encoding='utf-8').read())
    if n < least: sys.exit(f'{path}: {n} addresses found, expected at least {least}')
    open(path, 'w', encoding='utf-8').write(text)
stamp(out + '/index.html', r'((?:src|href)="[\w/]+\.(?:js|css))(")', 20)
for f in glob.glob(out + '/*.js'): stamp(f, r"('(?:(?:scad|presets|units|units_more|intro|intro_more|drawer_pieces|fit_board)\.json|intro_scene\.js|measure_\w+\.js|measure\.css))(')", 2 if f.endswith('/app.js') else 0)
END
