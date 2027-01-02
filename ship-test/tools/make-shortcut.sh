#!/bin/bash
# Makes the double-click apps at the top of the project folder:
#   make-shortcut.sh game    Automata.app, the main game: screens and Maia (ship-test/game-shortcut)
#   make-shortcut.sh biome   Biome.app, the biome library (ship-test/shortcut)
set -e; cd "$(dirname "$0")/../.."; FROM="ship-test/builds/electron-mac/Automata City Test (Electron).app"
case "$1" in game) N=Automata; SRC=ship-test/game-shortcut; ID=automata.game;; biome) N=Biome; SRC=ship-test/shortcut; ID=automata.library;; *) echo "say game or biome"; exit 1;; esac
A="$N.new.app"; rm -rf "$A"; cp -Rc "$FROM" "$A"; rm -rf "$A/Contents/Resources/app"; cp -R "$SRC" "$A/Contents/Resources/app"
P="$A/Contents/Info.plist"; for k in CFBundleName CFBundleDisplayName; do plutil -replace $k -string "$N" "$P"; done; plutil -replace CFBundleIdentifier -string $ID "$P"
codesign --force --deep -s - "$A" 2>&1 | tail -1
# swap in one step: a game that is open keeps running from its old copy
OLD="$(mktemp -d)"; [ -d "$N.app" ] && mv "$N.app" "$OLD/"; mv "$A" "$N.app"
