# City in two engines

The same City biome, packaged two ways, to choose the engine for Steam.

Apps (in `builds/`): `electron-mac`, `godot-mac`, and `electron-win`, `godot-win`. Copy a whole Windows folder to a PC and open the `.exe` in it. They are not signed, so Windows will warn: More info, then Run anyway.

Keys in the Godot one are shown on screen. F10 quits both, F11 leaves full screen.

Timing on a PC, from a terminal inside the folder. Each writes pictures and a `.json` with the numbers into `C:\bench`:

    "Automata City Test.exe" --bench=C:\bench --nosync
    "Automata City Test (Godot).exe" --windowed --resolution 1920x1080 -- --bench=C:\bench

Rebuild: `tools/export` (reads the City page) → `node tools/bake.mjs` → `python3 tools/shaders.py` → export from Godot 4.8; `tools/pack-electron.sh <downloads>` for Electron.
`node tools/compare.mjs street-day` measures how far apart the two pictures are.

Not in the Godot one: the map, the other vehicles, damage, sound, mirror reflections of the street, see-through window screens, and our real bounce light (a plain estimate stands in).
