#!/bin/sh
# Puts the built city into maia/live, which the game opens from Deploy. The version before it stays in maia/live-before.
# To undo: swap the two folders.  The old simple-block map is still maia/maia.html with maia/world.bin.gz.
set -e; cd "$(dirname "$0")/.."; rm -rf live-new; mkdir -p live-new/kit
cp -c city/maia.html city/world.bin.gz live-new/; cp -c city/kit/kit.json city/kit/kit.bin live-new/kit/; cp -Rc city/tiles live-new/tiles
rm -rf live-before; [ -d live ] && mv live live-before; mv live-new live; du -sh live
