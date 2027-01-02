#!/bin/sh
# Use the approved B77 survey and B73 alignments. Preserve the two source
# plans, the B73 join and end files, and the B73 review evidence.
set -eu
cd "$(dirname "$0")/.."
export MAIA_BATCH=B74
unset MAIA_JOIN_VERSION
out=capital/chunk/shots/maia/B74
mkdir -p "$out"
dst=$(mktemp -d "${TMPDIR:-/tmp}/maia74.XXXXXXXX")
trap 'rm -rf "$dst"' EXIT
stage() {
  file=$1
  shift
  printf 'B74  %s\n' "$file"
  maia/run70.sh "maia/$file.py" "$@"
}
snapshot() {
  cp maia/world.bin.gz "$dst/$1.bin.gz"
  if [ -n "${MAIA_TIMING_DIR:-}" ]; then
    mkdir -p "$MAIA_TIMING_DIR"
    cp "$dst/$1.bin.gz" "$MAIA_TIMING_DIR/"
    cp maia/maia.html "$MAIA_TIMING_DIR/$1.html"
  fi
}
stage region73 "$dst/checked-land.bin.gz"
stage audit73 "$dst/checked-land.bin.gz"
stage streets73 "$dst/roads"
stage surface73 "$dst/roads" "$dst/decks"
# The original street cuts remain. Rebuild only the solid structures
# after easing the ramps, to keep B73's excavation and shore samples.
stage civil73 "$dst"
stage smooth74 "$dst/roads"
export MAIA_JOIN_VERSION=74
maia/run70.sh - "$dst" <<'PY'
from civil73 import *
import sys
s.read();dst=Path(sys.argv[1]);prepare(dst/'roads')
np.savez(dst/'structures.npz',**civil())
PY
stage pack73 "$dst"
stage edges73
stage decks74 maia/world.bin.gz tops-after
stage over73 maia/world.bin.gz overhead-after
for t in checkroads clear sweep margins; do stage "${t}73"; done
stage check74 crossings
# The before table is the recorded B73 deck survey in the batch folder.
stage report74
stage check74 guides
node maia/bundle.mjs
snapshot roads
stage seat74 "$dst"
stage mass74 "$dst"
stage pack74 "$dst"
stage fort74 "$dst"
stage access74
snapshot fort
stage sights74 buildings
stage landscape74 "$dst"
stage groves74 "$dst"
cp maia/world.bin.gz "$dst/woods.bin.gz"
stage avenue74 "$dst"
stage paintcheck74 "$dst"
stage seams74 maia/world.bin.gz
stage verify74
stage fronts74
stage gardencheck74
stage sights74 landscape
node --max-old-space-size=7200 maia/solid74.mjs
node maia/bundle.mjs
python3 - "$out" <<'PY'
import json,sys
from pathlib import Path
def get(k):return json.loads((Path(sys.argv[1])/(k+'.json')).read_text())
assert not get('clearances')['fail'] and not get('sweep')['hits'] and len(get('sweep')['routes'])==52
assert not get('fronts')['summary']['reasons'].get('unexplained')
assert get('avenues')['planted']['caught'] and not get('avenues')['after']['affectedFaces']
assert get('collision')['northern']==331
for stage in ['buildings','landscape']:
 v=get('sights-'+stage)['views']
 assert len(v)==20 and all(q['visible'] for q in v)
PY
