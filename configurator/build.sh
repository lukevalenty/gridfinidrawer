#!/bin/sh
# Make the configurator's data from the current model files.
#   configurator/build.sh            bundle the sources and render the preset meshes (needs the desktop OpenSCAD, as OPENSCAD or on the PATH)
#   configurator/build.sh --fast     bundle the sources only. The page works without the preset meshes; its first picture comes a few seconds later.
# Then serve this folder with any web server, for example:  python3 -m http.server -d configurator 8000
set -e
cd "$(dirname "$0")"
if [ "$1" = "--fast" ]; then python3 prerender.py --no-presets; else python3 prerender.py; fi
# links people have sent must open forever: this stops the build if one does not
node tests/old_links.js
for f in wasm/openscad.js wasm/openscad.wasm fonts/LiberationSans-Bold.ttf fonts/LiberationSans-Regular.ttf; do
  [ -f "$f" ] || { echo "missing $f (see wasm/README.txt)"; exit 1; }
done
