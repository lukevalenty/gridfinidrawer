#!/bin/sh
# OpenSCAD for the tests (run.js): the one in OPENSCAD_REAL, and once more when it crashed. On a Mac one start in some 3000 ends with "Segmentation fault" before it has read anything: two of its threads
# set up the language at the same moment. It leaves no file and says nothing, so a test only saw that a part was missing. Only a crash (signal 11) is tried again, never an error, and it is said
for n in 1 2 3; do
  "$OPENSCAD_REAL" "$@"; r=$?; [ $r = 139 ] || exit $r
  echo "OpenSCAD crashed (signal 11), time $n" >&2
done
exit $r
