# The Exchange
Files: `build.py` (rules, setbacks, crowns, corners, avenue, bridges), `sites.py` (the handmade places), `ex.py` (tools: frames, walls with real openings, sloped beams, own buildings), `views.json`, kit pieces in `kit/exchange.kit.mjs`.
Try a part: `AREA='x0,y0,x1,y1' sh maia/preview80/run.sh maia/city/regions/exchange/build.py`, then always finish with a full `sh maia/city/try.sh exchange`.

Quarters: crown (hilltop and court), climb (Climb Street), spine (within 62 m of Exchange Avenue), loop (south and middle), print_ (west, old printers), quays, corn (east of x 2030).
Main streets: Exchange Avenue, Climb Street, Climb West (elevated line), Climb East, Market Street, Quay Street, Station Street.

Worth knowing
- `maia/whole/mesh.py` still puts three old landmarks in the base world: the crane at 1818,106, the column at 2158,-842 and the market roof on Corn Square. They are dressed here, so moving them breaks the market, the garden and the corn exchange.
- District names are changed only while building; `last()` puts the old ones back so town.pkl stays valid.
- The court uses its own levels (court.py), so check.py calls things there, on the market deck, on the quay and on the platforms "floating".
- Walls inside the glass passage do not touch a road, so shopfronts there are placed by hand in `passage()`.
