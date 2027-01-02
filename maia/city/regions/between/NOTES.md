# Between the regions: railway, big sites, parks, green land, woods
- Order of work: `sh maia/city/regions/between/try.sh` plans the ground (between_plan.py, between_sites.py → sites.pkl), then the plain world, then the near detail (build.py), then joins. `try.sh see` only joins again. `FULL=1` makes the ground of the whole map for the test page.
- `sites.pkl`, `woods.npz`, `trees.npz` and `world_part.py` are read by `maia/city/world.py`: new streets and paving of the sites, plain shapes to leave out, tree shapes seen from afar.
- Trees: call `tree()` from between_parts.py. It makes a grove tree (drawn to 600 m) and a plain shape for far away. Town kit trees are always in memory and that list is full.
- Paving numbers: 27 asphalt, 4 pale walk, 26 brick, 48 plaza, 46 park grass, 38 lawn. 24 comes out yellow.
- `commons()` in between_sites.py turns every empty strip inside the city green, with a path when it is over 1.6 ha.
- Nothing solid stands on highways or ramps (`off_highway` in build.py). Trains, masts and sleepers over streets are on bridges or level crossings.
- Files: between_yard (station, goods yard), between_rail (31 km of track), between_works, between_mall, between_hospital, between_campus (Academy, College), between_prison, between_parks, between_lone (fort, weir house, arch, lantern canopy), between_groves (woods), between_parts and between_lib (tools).
