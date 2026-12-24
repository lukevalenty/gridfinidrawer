#!/bin/sh
# Search every wrong way two parts can hook together, then list them.   sh pose_search.sh drawer|cabinet SET "a,b c,d ..."      (MODEL=.../gridfinidrawer.scad: another model)
#    sh pose_search.sh drawer two "floor,left floor,back"          sh pose_search.sh cabinet min "bottom,left bottom,back"
# Other settings go in front: FAT=-0.15 (parts printed thin), TILT=5 (parts leaned over), GRID=0.4 (mm between the offsets tried; 0.25 if left out), J=4 (processes).
cd "$(dirname "$0")" || exit 2
R=${RESULTS:-results/poses}; mkdir -p "$R"; export ONLY=$1 RESULTS="$R" J=${J:-4}
exec nice ${PYTHON:-python3} poses.py "$2" $3 </dev/null
