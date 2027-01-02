#!/bin/sh
# All assembly checks, one after the other; results/summary.txt gets the last lines and every BAD.
#   sh check_all.sh -t               only the planted faults: every one must give BAD, or the tool is broken
#   sh check_all.sh [SET ...]        no name: all set-ups in bld.py. Finished pieces are kept by model version, so a second run is quick.
# It ends with 1 if anything is BAD.
# Needs: OpenSCAD (OPENSCAD=...), python3 with the packages in requirements.txt (PYTHON=...), node; a C compiler for check_voids.py.
cd "$(dirname "$0")" || exit 2
R=${RESULTS:-results}; mkdir -p "$R"; S="$R/summary.txt"
py() { ${PYTHON:-python3} "$@" </dev/null; }
bad=0
if [ "$1" = "-t" ]; then
    : > "$R/planted.txt"
    for t in "PLANT=1 check_cover.py 5" "PLANT=2 check_cover.py 5" "PLANT=strip check_bed.py" "PLANT=slope check_cover_latch.py" "PLANT=mouth check_cover_latch.py" "PLANT=1 check_names.py" "PLANT=gap check_together.py 2x2" "PLANT=lump check_together.py 2x2" "PLANT=spring check_together.py 2x2" "PLANT=cover check_together.py lock" "PLANT=1 check_front_pins.py" "PLANT=1 check_strength.py" "PLANT=teeth check_strength.py" "PLANT=teeth check_hang.py" "PLANT=teeth check_stays.py" "PLANT=1 check_load.py 2x2" "PLANT=1 check_wrong.py" "PLANT=1 check_errors.py" "PLANT=groove check_stays.py" "PLANT=click check_stays.py" "PLANT=nub check_stays.py" "PLANT=stiff check_hands.py" "PLANT=room check_hands.py" "PLANT=1 check_hollows.py" "PLANT=slope check_hands.py" "PLANT=rim check_play.py" "PLANT=aside check_top_drawer.py" "PLANT=low check_top_drawer.py" "PLANT=1 check_bodies.py two" "PLANT=1 check_small.py two" "PLANT=1 check_islands.py two"; do
        l=$(env ${t%% *} sh -c 'exec ${PYTHON:-python3} "$@" </dev/null' x ${t#* } 2>&1 | tail -1)
        case "$l" in *BAD*) echo "found: $t: $l";; *) echo "NOT FOUND, THE TOOL IS BROKEN: $t: $l";; esac | tee -a "$R/planted.txt"
    done
    ! grep -q "NOT FOUND" "$R/planted.txt"; exit
fi
echo "# assembly checks $(date '+%d %b %H:%M'), set-ups: ${*:-all}" > "$S"
# (together, stays, hang, play, hands, load, wrong, errors, front_pins, top_drawer, cover, cover_latch, bed and hollows have their own lists of cabinets)
L="names together front_pins stays hang play hands strength load wrong errors top_drawer cover cover_latch bed print bodies islands overhang hollows lock finger small seams"
for c in $L; do
    case $c in names|together|front_pins|stays|hang|play|hands|strength|load|wrong|errors|top_drawer|cover|cover_latch|bed|finger|hollows) py "check_$c.py";; *) py "check_$c.py" "$@";; esac > "$R/.check_$c.log" 2>&1; e=$?
    l=$(tail -1 "$R/.check_$c.log"); echo "$l"; echo "$l" >> "$S"; [ $e -ne 0 ] && bad=1
done

{ echo; echo "# every BAD line, shortened"; for c in $L; do grep 'BAD$' "$R/.check_$c.log" | cut -c1-320 | sed "s/^/$c | /"; done; } >> "$S"
rm -f "$R"/.check_*.log
exit $bad
