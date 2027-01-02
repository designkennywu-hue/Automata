#!/bin/zsh
# quick look: tools/try.sh street-day,above
cd ${0:A:h}/..; python3 tools/shaders.py >/dev/null; G=${GODOT:-/private/tmp/claude-502/s/427720693759/scratchpad/dl/x-gd/Godot.app/Contents/MacOS/Godot}
timeout ${T:-55} $G --path godot --windowed --resolution 1920x1080 -- --bench=$PWD/results --quick ${1:+--only=$1} ${@:2} 2>&1 | grep -vE '^\s*$|^ *[0-9]+ \||backtrace|Leaked|at: ~|^ +\[[0-9]' | cut -c1-330 | head -${L:-24}
