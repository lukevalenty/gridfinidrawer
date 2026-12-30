#!/bin/bash
# openscad.sh FOLDER: one exact development version of OpenSCAD for Linux in FOLDER, checked by its hash every time (the workflow keeps the download). FOLDER/openscad runs it.
# For a newer one change VERSION and SHA256; the hash stands beside the file: https://files.openscad.org/snapshots/OpenSCAD-VERSION-x86_64.AppImage.sha256
# The site keeps these versions for about a year. When this one is gone, take a newer one, the one the maintainer uses too.
set -euo pipefail
VERSION=2026.12.19
SHA256=b14b70bd89e2fae2f58bd8855c21895d6789e09ea71fbec670419d938af93c05
mkdir -p "$1"; cd "$1"; file=OpenSCAD-$VERSION-x86_64.AppImage
right() { echo "$SHA256  $file" | sha256sum --check --status; }
if ! { [ -f "$file" ] && right; }; then
  curl -fsSL --retry 4 --retry-all-errors --connect-timeout 20 --max-time 300 -o "$file" "https://files.openscad.org/snapshots/$file" || { echo "::error::OpenSCAD $VERSION could not be downloaded. If it is gone for good, choose a newer one in .github/ci/openscad.sh"; exit 1; }
  right || { echo "::error::OpenSCAD $VERSION has another hash than expected: not used"; rm -f "$file"; exit 1; }
fi
rm -rf squashfs-root; chmod +x "$file"; "./$file" --appimage-extract > /dev/null
# It brings most of its libraries along, but not those for windows and pictures. Nothing is installed when all are there
program=$PWD/squashfs-root/usr/bin/openscad; [ -x "$program" ] || { echo "::error::no openscad in $file"; find squashfs-root -maxdepth 3; exit 1; }
lacks() { LD_LIBRARY_PATH=$PWD/squashfs-root/usr/lib ldd "$program" | grep 'not found' || true; }
if [ -n "$(lacks)" ]; then
  lacks; sudo apt-get update -q; sudo apt-get install -y -q --no-install-recommends libegl1 libgl1 libglu1-mesa libopengl0 libfontconfig1 libfreetype6 libharfbuzz0b libxkbcommon0 libxkbcommon-x11-0 libx11-xcb1 libxcb-cursor0 libfribidi0 libgmp10
  [ -z "$(lacks)" ] || { echo "::error::OpenSCAD still lacks libraries"; lacks; exit 1; }
fi
printf '#!/bin/sh\nexport QT_QPA_PLATFORM=offscreen\nexec "%s" "$@"\n' "$PWD/squashfs-root/AppRun" > openscad; chmod +x openscad
# It starts, it is this version, and it has the Manifold backend
./openscad --version 2>&1 | grep -F "$VERSION"
echo 'difference() { cube(10); sphere(5); }' > try.scad; ./openscad --backend=manifold --export-format=binstl -o try.stl try.scad; [ "$(wc -c < try.stl)" -gt 84 ]; rm try.scad try.stl
