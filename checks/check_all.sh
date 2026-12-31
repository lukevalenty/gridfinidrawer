#!/bin/sh
# All assembly checks, one after the other; results/summary.txt gets the last lines and every BAD.
#   sh check_all.sh [SET ...]        no name: all set-ups in bld.py. Finished pieces are kept by model version, so a second run is quick.
# It ends with 1 if anything is BAD.
# Needs: OpenSCAD (OPENSCAD=...), python3 with the packages in requirements.txt (PYTHON=...), node; a C compiler for check_voids.py.
cd "$(dirname "$0")" || exit 2
R=${RESULTS:-results}; mkdir -p "$R"; S="$R/summary.txt"
py() { ${PYTHON:-python3} "$@" </dev/null; }
bad=0
echo "# assembly checks $(date '+%d %b %H:%M'), set-ups: ${*:-all}" > "$S"
# (together, wrong, errors and top_bar have their own lists of cabinets)
L="names together strength wrong errors top_bar print bodies islands overhang lock finger small seams"
for c in $L; do
    case $c in names|together|strength|wrong|errors|top_bar|finger) py "check_$c.py";; *) py "check_$c.py" "$@";; esac > "$R/.check_$c.log" 2>&1; e=$?
    l=$(tail -1 "$R/.check_$c.log"); echo "$l"; echo "$l" >> "$S"; [ $e -ne 0 ] && bad=1
done

{ echo; echo "# every BAD line, shortened"; for c in $L; do grep 'BAD$' "$R/.check_$c.log" | cut -c1-320 | sed "s/^/$c | /"; done; } >> "$S"
rm -f "$R"/.check_*.log
exit $bad
