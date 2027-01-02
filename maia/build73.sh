#!/bin/sh
# Recreate the land and streets batch. Run from the Automata project root.
# run70.sh selects the existing Maia Python environment.
set -eu
cd "$(dirname "$0")/.."
out=capital/chunk/shots/maia/B73
mkdir -p "$out"
dst=$(mktemp -d "${TMPDIR:-/tmp}/maia73.XXXXXXXX")
trap 'rm -rf "$dst"' EXIT
stage() {
    file=$1
    shift
    printf 'B73  %s\n' "$file"
    maia/run70.sh "maia/${file}73.py" "$@"
}
stage region "$dst/checked-land.bin.gz"
stage audit "$dst/checked-land.bin.gz"
stage streets "$dst/roads"
stage surface "$dst/roads" "$dst/decks"
stage fit
stage turn
stage ends "$dst"
stage civil "$dst"
stage pack "$dst"
stage edges
stage heights
stage views
stage trips
stage journeys
stage approaches
stage lanes maia/world.bin.gz lanes-after
stage over maia/world.bin.gz overhead-after
node maia/bundle.mjs
for task in checkroads clear sweep faults margins walk; do
    stage "$task"
done
python3 - "$out" <<'PY'
import json,sys
from pathlib import Path
def get(k):
    return json.loads((Path(sys.argv[1])/(k+'.json')).read_text())
lengths=get('lengths')
assert not lengths['problems'] and lengths['connected']['car']==lengths['connected']['foot']==1
assert not get('clearances')['fail']
assert lengths['categories']['ramp']['peakPct']<=6.5
assert not any(x['pins'] or x['peakPct']>6.5 for x in get('approach-heights'))
assert get('lanes-after')['planted']['detected']['deltaM']>.29
assert get('overhead-after')['planted']['after']['bad']
edges=get('edges-final')
assert not edges['unclosed'] and not edges['above5mm'] and edges['planted']['detected']
checks=get('sweep')
assert len(checks['routes'])==52 and not checks['hits']
joins=get('fit-report')['joins']
assert len(joins)==56 and all(not x['outsideConflict'] and x['edgeMismatchM'] is not None and x['edgeMismatchM']<=.02 for x in joins)
PY
