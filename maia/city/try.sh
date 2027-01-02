#!/bin/sh
# One region, start to finish, as a test page:  sh maia/city/try.sh old   then open http://localhost:8810/r/old/
# Runs regions/<r>/build.py, then the base world and the tiles into regions/<r>/out. Add "see" to skip build.py.
set -e; cd "$(dirname "$0")/../.."; r=$1; O=maia/city/regions/$r/out/; mkdir -p $O
[ "$2" = see ] || { b=maia/city/regions/$r/build.py; if [ -f $b ]; then sh maia/preview80/run.sh $b; else sh maia/preview80/run.sh maia/city/regions/auto.py $r; fi; }
OUT=$O ONLY=$r sh maia/preview80/run.sh maia/city/world.py > $O/world.log 2>&1 || { tail -15 $O/world.log; exit 1; }
grep -i "failed" $O/world.log || true
OUT=$O sh maia/preview80/run.sh maia/city/join.py | cut -c1-300; echo "http://localhost:8810/r/$r/"
