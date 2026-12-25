#!/bin/sh
# Make the configurator's data from the current model files: scad.json, units.json and units_more.json. Takes about half a minute.
# Then serve this folder with any web server, for example:  python3 -m http.server -d configurator 8000
set -e
cd "$(dirname "$0")"
for f in wasm/openscad.js wasm/openscad.wasm fonts/LiberationSans-Bold.ttf fonts/LiberationSans-Regular.ttf; do
  [ -f "$f" ] || { echo "missing $f (see wasm/README.txt)"; exit 1; }
done
python3 bundle.py
# the pieces of the first pictures, built with the page's own engine
node prebuild.mjs
# the pieces of the introduction that are not among those
node intro_build.mjs
# links people have sent must open forever: this stops the build if one does not
node tests/old_links.js
node tests/report_test.js
node tests/feet_test.js
node tests/copy_test.js
node tests/order_test.js
