# Maia in detail (Exchange first)
Test copy only, at localhost:8807/new/ (simple blocks at /before/). The real game (`maia/world.bin.gz`, `maia/maia.html`) is unchanged until Kenny approves the look.
- Build: `node maia/detail/bundle.mjs` and `sh maia/preview80/run.sh maia/detail/build.py` (20 s).
- Check: `sh maia/preview80/run.sh maia/detail/routes.py`, then `DIR=detail node maia/whole/drive.mjs`; `DIR=detail ... blame.py` names what was hit.
- `houses.py` fronts and roofs by zone, `street.py` paint and furniture by road, `parts.py` the things, `front.wgsl` windows, shops and paving drawn by the shader.
- 1 Jan 2027: 44 of 44 drives clean, 4.4-7 ms a frame in nine views, all twelve vehicles move.
- New pieces come from the street photos. They have not been matched to the City or Monument biomes (`capital/src/chunk`).
