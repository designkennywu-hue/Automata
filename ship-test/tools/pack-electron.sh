#!/bin/bash
# Puts the app folder into Electron's own Mac and Windows shells.
set -e; cd "$(dirname "$0")/.."; X=$1; N="Automata City Test (Electron)"
rm -rf "builds/electron-mac" "builds/electron-win"; mkdir -p builds/electron-mac builds/electron-win
ditto "$X/x-el/Electron.app" "builds/electron-mac/$N.app"; rm -f "builds/electron-mac/$N.app/Contents/Resources/default_app.asar"
cp -R electron/app "builds/electron-mac/$N.app/Contents/Resources/app"
P="builds/electron-mac/$N.app/Contents/Info.plist"; plutil -replace CFBundleName -string "$N" "$P"; plutil -replace CFBundleDisplayName -string "$N" "$P"; plutil -replace CFBundleIdentifier -string "test.automata.electron" "$P"
codesign --force --deep -s - "builds/electron-mac/$N.app" 2>&1 | tail -1
cp -R "$X/x-win/." builds/electron-win/; rm -f builds/electron-win/resources/default_app.asar; cp -R electron/app builds/electron-win/resources/app; mv builds/electron-win/electron.exe "builds/electron-win/Automata City Test.exe"
du -sh builds/electron-*
