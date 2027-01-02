#!/bin/sh
# Everything of this region, start to finish, as a test page at http://localhost:8810/r/between/ .  "see": skip the plan and build.
set -e; cd "$(dirname "$0")/../../../.."; D=maia/city/regions/between; O=$D/out/; P="sh maia/preview80/run.sh"; mkdir -p $O
world(){ W=maia/city/world.py; grep -q B_IN= $W || { python3 $D/patch_world.py $D/world_try.py; W=$D/world_try.py; }; [ -z "$FULL" ] || { sed "s/+700/+99999/g;s/-700/-99999/g;s/+250/+99999/g;s/-250/-99999/g" $W > $D/world_full.py; W=$D/world_full.py; }; OUT=$O ONLY=between $P $W > $O/world.log 2>&1 || { tail -15 $O/world.log; exit 1; }; grep -i "failed\|missing" $O/world.log || true; }
if [ "$1" != see ]; then
 cp $D/sites.pkl $O/before.pkl 2>/dev/null || true; [ -f $D/woods.npz ] || $P $D/between_groves.py; $P $D/between_plan.py | tail -1
 [ -f $D/base.pkl ] || python3 -c "import pickle;pickle.dump([],open('$D/base.pkl','wb'))"
 cmp -s $D/sites.pkl $O/before.pkl && [ -f $O/world.bin.gz ] || world
 $P $D/build.py
fi
world; OUT=$O $P maia/city/join.py | cut -c1-300
