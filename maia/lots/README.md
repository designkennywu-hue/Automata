Maia with every block divided into lots first (live in Deploy since 1 January 2027; building here does not change the live map, copying maia/lots/world.bin.gz over maia/world.bin.gz does). Page: node maia/lots/serve.mjs, localhost:8809 (/new/ and /before/).
Order: town.py (lots, 10 s) > build.py (3D, 40 s) > places.py > maps.py new, maps.py wide > DIR=lots node maia/whole/drive.mjs. All .py run through sh maia/preview80/run.sh. pic.py draws plan pictures.
Settings at the top of town.py: FIT block widths and lane widths, MIX block types per area, PARK share of pocket parks.
Not redone: the hand-made Exchange core, North Steps, Lantern Market, Old Town. maia/detail was built on the old blocks.
Undo: copy world.bin.gz, maia.html and map.js from maia/backup-before-lots back into maia/.
