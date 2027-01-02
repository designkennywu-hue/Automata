# Garden Town and East Halt

`build.py` runs everything. `quarters.py` the six quarters, `fronts_own.py` what is added to automatic buildings and the corners, `garden_places.py` the handmade places, `mason.py` small building tools. Pieces: `maia/city/kit/garden.kit.mjs`.

Quarters: **Linden Squares** (cream terraces, slate mansards, front steps), **Villas** (painted boards, hedges, porches), **Canon Rows** in the west (pastel bay windows), **Brick Hill** in the north (brick, clay tiles, allotments), **Orchard Rows** in the east (ochre walls, arcades), **East Halt estates** (tile slabs and towers in gardens).
Main streets: Steps Avenue, West Bridge Road, North Road, Old Bridge Road, Weavers Road.

- A deck must lie above the highest ground under it; `mason` prints "place fault" if not.
- `mass(..., floor=True)` for anything things stand on, or the check calls them floating.
- `prune()` in `build.py` takes out stray automatic things only. Garden pieces are never pruned, so faults in them still show.
- Glass cannot be seen through, so the palm house is bars only.
