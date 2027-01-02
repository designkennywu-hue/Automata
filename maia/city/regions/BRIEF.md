# Region builders: what to do and when it is done

You own one region of Maia. The automatic dressing already works for it: every building has a front, a use, a roof and a street. That is the floor, not the goal. Your job is to make it a real, memorable part of a city.

Kenny's words: "it needs to match or even better in terms of spatial complexity in both interior, outdoor, and semi outdoor, the diversity in space in scale, diversity in asset and biome area based signature, key is to not feel like its repetitive at all, like in real world every corner every building is recognisable and distinct in some way"; "trees, cars, street signal lights"; "AAA game quality". You have full power to change anything: "current layout is only a draft not hard coded". Move, remove, enlarge or join buildings and blocks where it makes a better place, and redesign around it so it blends.

Read first: `maia/city/CONTRACT.md`, `maia/city/dress/GUIDE.md`, then your reference pictures (below, in your task). Look at the pictures yourself and write down in `regions/<r>/NOTES.md` (short) what makes that place that place: building widths, heights, roof forms, colours, signs, trees, clutter, how the ground floor meets the street, slopes, what stands at corners. Then make the region show it. Never copy real shop names, logos, people, number plates; never use a picture as a texture.

## Yours
- Folder `maia/city/regions/<r>/` : `build.py` (your only build script, same input same result), `NOTES.md`, helper files, `views.json` (your 8 best places: `{"name":[x,y,tox,toy,up,pitch]}`).
- New pieces: one file `maia/city/kit/<r>.kit.mjs` (every piece name starts with `<r>-`; look at the existing kit files for the way of working). `node maia/city/kit/build.mjs <r>` rebuilds the shared kit; faulty pieces are left out. Keep pieces light and give each a far version.
- Nothing else. Do not edit dress/, the shared kit files, the page or other regions. If shared code is wrong or lacks something, work round it in your build.py and tell me at the end.

## See it
`sh maia/city/try.sh <r>` runs your build and makes your own test copy in about 40 s (`... <r> see` skips build.py). Open `http://localhost:8810/r/<r>/` in YOUR OWN tab of the built-in browser (tabs_create once, pass its tabId every time, close it at the end). The server is already running; do not start, stop or restart any server. Loading takes up to 20 s. In the page: `shot(x,y,toX,toY,up=1.8,pitch=0)` puts the camera at plan x,y (metres, x east, y north) `up` metres over the ground, looking at a point (negative pitch looks up); wait 3 to 4 s, then take a screenshot; `state()` gives errors, pieces and milliseconds a frame. Save tokens: batch several shots in one browser_batch, use scale 0.5 to 0.6, look at 4 to 6 pictures per round and about 6 to 8 rounds in all.
While trying one place, use a small test area (`Region('<r>',area=...)` saves under the same name, so finish with a full run).

## Done means
1. The region's rules (families, colours, roofs, shops, trees, street things) are tuned to its references so that it could not be mistaken for another region, and its quarters differ from each other: split it into 3 to 6 quarters with their own character, and say which streets are the main ones.
2. At least **six signature places made by hand**, at different scales, among them: two you can enter (a drone flies or drives in through an opening at least 2.6 m wide and 2.8 m high; floor, walls, ceiling, light, furniture; walls and floor in the base world so they stop a drone), two semi-outdoor (arcade, covered market, gallery, deck, station canopy, undercroft, roof terrace), two outdoor (square, court, garden, stairs, waterside). Put them where streets meet or end, so that you come upon them.
3. Main corners: at least 20 corner buildings or junctions given their own treatment (a round corner, a turret, a big sign, a clock, a tree, a kiosk, a cut-off corner with a cafe).
4. Ground levels look right: no floating or buried doors, plants or cars, no bays sticking out, nothing standing in a lane, no gaps between ground and wall.
5. No two neighbours alike; no street where one piece repeats enough to notice. Look down at least eight streets to check.
6. Backs, yards and roofs are furnished too, since drones fly.
7. `check.check(R)` clean or explained; no tile over 25,000 pieces or 60,000 special triangles; `state()` under 12 ms at street level; no errors.
8. Compare at the end, side by side, three of your views with three reference pictures and fix the biggest difference each time.

Work straight through without asking questions. No commits, no downloads, no publishing. Stop only programs you started. Avoid running the full build more than needed: seven builders share this computer.
Final report, short: what the quarters are, the signature places with plan coordinates, the numbers from `check`, `state()` at three places, known flaws, and shared problems I should fix.

Reference pictures: `maia/city/regions/references.jpg` is a numbered sheet of Kenny's `Ref/Google streets/` (file names in `references.txt`); `Ref/Maia-streets/<hongdae|taichung|chicago|california>/` with a README that says what to take from each; `Ref/Maia-blocks/` (blocks from above); `Ref/Maia-render-target/1-street-corner.webp` (the finish). Open only the ones for your region.
The finished pieces of Kenny's own world are good sources of ideas for space: `capital/src/chunk/*.js` (canal, market, arcades, rooms, towers) and `prototype/`. Read a file only if you take something from it.
Names of roads and places: `maia/lots/places.json` and `maia/lots/minimap-names.json`.
