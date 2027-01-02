# Suburbs and villages

What makes the place, from the California pictures (sheets 2, 4, 52, 53, 59 to 62 and the aerial):
- Low pitched brown, grey and clay roofs over one or two floors; the garage and its wide drive face the street, the door sits beside it.
- Wide pale roads, pale walks, open front lawns. Fences start behind the front of the house.
- Tall thin fan palms standing far above the roofs, in rows or in clumps of three to seven; big shade trees on older streets.
- Behind the houses: pools, sheds, trampolines, vegetable beds, board fences.
- Shops are low and set back behind parking, with a covered walk and one tall sign at the street.

Quarters (each street has one mood, about six in ten that of its quarter):
- **Palm Flats**, south: fan and date palms, plaster and clay tile, flat-roofed modern houses, dry gardens, most pools.
- **Oak Side**, north-east: oaks and planes, painted boards, long ranch houses, open lawns.
- **Hedge Rise**, west: hedges along every front, brick and steep roofs, clipped shrubs.
- **New Ridge**, east: two floors with the garage in front, staked young trees, no wires, here and there a house still in bare timber.
- **Cottage Lanes**, old inner parts: verandas, pickets, strong paint, small flowering trees.
- **Villages**: stone and plaster farmhouses, cottage rows, stone walls, orchards; the middle block is a green, pond, mill, market hall or farmyard.

Files: `build.py` runs everything; `house.py` shapes and roofs; `types_.py` the 18 house types; `gardens.py` the plots; `plots.py` the moods and the cutting of blocks; `spots.py` the handmade places and corners. Kit pieces: `maia/city/kit/suburbs.kit.mjs`.
Tests: `build.py x0 y0 x1 y1` for a small area, `QUICK=1` for the handmade places only, `STOP=1` to stop at the first fault.
