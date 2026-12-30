#!/bin/sh
# Put the configurator on GitHub Pages: the built page becomes the only commit of the branch gh-pages.
#   configurator/build.sh && tools/publish_page.sh
set -e
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "Commit your changes first."; exit 1; }
[ -f configurator/scad.json ] && [ -f configurator/units_more.json ] || { echo "Run configurator/build.sh first."; exit 1; }
rev=$(git rev-parse --short HEAD); url=$(git remote get-url origin)
name=$(git config user.name); mail=$(git config user.email); helper=$(git config --get-all credential.helper | tail -1 || true)
out=$(mktemp -d); trap 'rm -rf "$out"' EXIT
(cd configurator && tar cf - --exclude tests --exclude build.sh --exclude '*.py' --exclude '*.mjs' --exclude __pycache__ .) | tar xf - -C "$out"
cp -R LICENSE LICENSES THIRD_PARTY.md "$out"; touch "$out/.nojekyll"
# Browsers keep files for a while. With the version in every address, a page never runs with files of another version.
python3 - "$out" "$rev" <<'END'
import glob, re, sys
out, rev = sys.argv[1:]
def stamp(path, pattern, least):
    text, n = re.subn(pattern, lambda m: f'{m[1]}?v={rev}{m[2]}', open(path, encoding='utf-8').read())
    if n < least: sys.exit(f'{path}: {n} addresses found, expected at least {least}')
    open(path, 'w', encoding='utf-8').write(text)
stamp(out + '/index.html', r'((?:src|href)="[\w/]+\.(?:js|css))(")', 20)
for f in glob.glob(out + '/*.js'): stamp(f, r"('(?:(?:scad|presets|units|units_more|intro|intro_more|drawer_pieces)\.json|intro_scene\.js|measure_\w+\.js|measure\.css))(')", 2 if f.endswith('/app.js') else 0)
END
cd "$out"; git init -q -b gh-pages; git add -A
git -c user.name="$name" -c user.email="$mail" commit -q -m "Configurator built from $rev"
git -c credential.helper="$helper" push -q --force "$url" gh-pages
echo "gh-pages updated from $rev"
