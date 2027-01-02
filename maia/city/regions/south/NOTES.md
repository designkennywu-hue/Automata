# The South
What makes it: covered pavements that run on from house to house, tiled fronts with cages and plants, sheet-metal roofs, signs across the pavement, avenues with planted middles.

Seven quarters (south_quarters.py):
- **Riverside** (south of North Bank Road): white and pale blue tile, slim towers, palms, food shops.
- **North grid**: pink, mint and cream render, balconies, cherry trees, small local shops.
- **Drapers** (along South Station Street): grey tile, mills and brick, most signs, nearly every side covered.
- **South Common**: peach and cream tile, lanterns, covered lanes, the night market.
- **Glasshouse**: low, green and white, climbers, roof gardens, ginkgo.
- **Copper Row**: brown brick, workshops, shutters, metal roofs.
- **West triangle**: taller, grey and glass, palms, offices.

Places by hand (south_places.py): winter garden, night market, temple, market hall, two schools, two parking decks with ramps, lake park, flats on a podium, three covered crossings, filling stations, small temples.

Rules to keep: a house on a chosen block side gives up 3.5 m of its ground floor (south_arcades.py), and fences and front gardens stop there. Colours with a code above 65536 are plain colours. AREA='x0,y0,x1,y1' builds a part only; always finish with a full run.
