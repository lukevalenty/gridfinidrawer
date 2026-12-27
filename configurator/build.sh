#!/bin/sh
# Make the configurator's data from the current model files: scad.json, units.json and units_more.json, and test it. The first time takes some minutes; what was built or tested before with the same files is not done again (enginecache.js, tests/run.js).
# Then serve this folder with any web server, for example:  python3 -m http.server -d configurator 8000
set -e
cd "$(dirname "$0")"
for f in wasm/openscad.js wasm/openscad.wasm fonts/LiberationSans-Bold.ttf fonts/LiberationSans-Regular.ttf; do
  [ -f "$f" ] || { echo "missing $f (see wasm/README.txt)"; exit 1; }
done
# where things go in a bin, for the page and for scripts: from the model's own file
node scad2js.mjs
python3 bundle.py
# the guide for AI assistants (llms.txt, llms-full.txt, organize.txt) and the tool in one file (cabinet.js)
node agents.mjs
# the pieces of the first pictures, built with the page's own engine
node prebuild.mjs
# the pieces of the introduction that are not among those
node intro_build.mjs
# links people have sent must open forever, no part may get lost in a print plan, the page works in a browser: the tests that what changed can affect (tests/run.js). TESTS=0 leaves them out, BROWSER=0 those in a browser
[ "${TESTS:-1}" = 0 ] || exec node tests/run.js quick
