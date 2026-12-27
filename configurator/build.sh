#!/bin/sh
# Make the configurator's data from the current model files: scad.json, units.json and units_more.json. Takes about half a minute.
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
# links people have sent must open forever: this stops the build if one does not
node tests/old_links.js
# bins: what can be picked fits, and comes back from a link
node tests/things_test.js
node tests/old_bins.js
node tests/plain_test.js
# from a picture to a link: what an assistant in a chat reads
node tests/organize_test.js
# drawers measured from a photo of printed cards or pieces
node tests/measure_test.js
node tests/short_links.js
node tests/report_test.js
node tests/feet_test.js
node tests/base_test.js
node tests/copy_test.js
node tests/order_test.js
# low drawers with a flat bottom or compartments
node tests/low_test.js
node tests/floors_test.js
# several cabinets: what fits, and that no part is lost in a print plan
node tests/together_test.js
node tests/set_test.js
# which parts share a plate: by their filament changes
node tests/share_test.js
# what is printed, and when somebody is at the printers
node tests/printsched_test.js
node tests/printed_test.js
# one drawer at a time: every part in one step, and each step can be used
node tests/steps_test.js 25
# plates for the times when somebody is there (dayplan.js): nothing lost, nothing overlaps, starts only when somebody is there
node tests/day_test.js 20
# other makers' printers and filaments, and a print file for every slicer
node tests/printers_test.js
# the settings on a phone, and the print view, in a real browser, as on a computer and as on a phone and the page at the printer (about seven minutes; needs Google Chrome, Node 22 and, for three.js, the internet). BROWSER=0 sh build.sh leaves it out
if [ "${BROWSER:-1}" = 0 ]; then echo "The browser test of the print view was left out: node tests/printroom_test.js, node tests/atprinter_test.js";
elif [ -n "$CHROME" ] || [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ] || command -v google-chrome > /dev/null; then node tests/phone_test.js 390 844; node tests/phone_test.js 320 568; node tests/printroom_test.js 1440 900; node tests/printroom_test.js 390 844; node tests/atprinter_test.js;
else echo "No Chrome here: the browser test of the print view was not run (node tests/printroom_test.js)"; fi
