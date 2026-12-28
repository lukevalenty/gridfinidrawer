#!/bin/sh
# All assembly checks, one after the other; results/summary.txt gets the last lines and every BAD.
#   sh check_all.sh [SET ...]        no name: all set-ups in bld.py. Finished pieces are kept by model version, so a second run is quick.
#   sh check_all.sh -t [SET ...]     first the planted faults: every one must give BAD, or the tool is broken
# It ends with 1 if anything is BAD.
# Needs: OpenSCAD (OPENSCAD=...), python3 with the packages in requirements.txt (PYTHON=...), node; a C compiler for check_voids.py.
cd "$(dirname "$0")" || exit 2
R=${RESULTS:-results}; mkdir -p "$R"; S="$R/summary.txt"
py() { ${PYTHON:-python3} "$@" </dev/null; }
bad=0
if [ "$1" = "-t" ]; then
    shift; : > "$R/planted.txt"
    for t in "PLANT=1 check_bodies.py two" "PLANT=bridge check_hooks.py two" "PLANT=old check_hooks.py two" "PLANT=1 check_orders.py two" "PLANT=1 check_marks.py two" "PLANT=1 check_small.py two" "PLANT=flat check_slope.py two" "PLANT=1 check_room.py two"; do
        l=$(env ${t%% *} sh -c 'exec ${PYTHON:-python3} "$@" </dev/null' x ${t#* } | tail -1)
        case "$l" in *BAD*) echo "found: $t: $l";; *) echo "NOT FOUND, THE TOOL IS BROKEN: $t: $l"; bad=1;; esac | tee -a "$R/planted.txt"
    done
fi
echo "# assembly checks $(date '+%d %b %H:%M'), set-ups: ${*:-all}" > "$S"
# Not in this list: wrong poses (pose_search.sh, then pose_grip.py; pose_lean.py with leaned parts), drawer heights against each other (check_heights.py, half an hour), the dots and bars (check_marks.py, off by default),
# and three that only report: check_push.py, check_lean.py, check_wobble.py.
L="print bodies necks islands overhang hooks slope slope_stl room load orders lock finger small seams fit"          # (fit is slow: always its own four cabinets)
for c in $L; do
    if [ $c = fit ]; then py check_fit.py; elif [ $c = finger ]; then py check_finger.py; elif [ $c = slope_stl ] && [ $# -eq 0 ]; then py check_slope_stl.py twoS stdS cov3 carryL; else py "check_$c.py" "$@"; fi > "$R/.check_$c.log" 2>&1; e=$?
    l=$(tail -1 "$R/.check_$c.log"); echo "$l"; echo "$l" >> "$S"; [ $e -ne 0 ] && bad=1
done

{ echo; echo "# every BAD line, shortened"; for c in $L; do grep 'BAD$' "$R/.check_$c.log" | cut -c1-320 | sed "s/^/$c | /"; done; } >> "$S"
rm -f "$R"/.check_*.log
exit $bad
