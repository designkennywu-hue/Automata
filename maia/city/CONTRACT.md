# Maia in full detail: how the pieces fit

Everything new lives in `maia/city/`. Nobody writes outside their own folder. Never touch the live game
(`maia/world.bin.gz`, `maia/maia.html`, `maia/map.js`, `maia/main.js`), `maia/lots`, `maia/whole`, `maia/detail`, `maia/render-test` or `capital/`: read and copy from them only.
No commits, nothing published, no paid services, no downloads. Python: `sh maia/preview80/run.sh <script>` (numpy, scipy, shapely, PIL). Node: esbuild is in `capital/node_modules`.
Stop only programs you started.

## The look
Target: `Ref/Maia-render-target/1-street-corner.webp` (carved stone, deep windows, real leaves, sun and shade, planting everywhere, a level change, a cafe). Kenny: "every corner, every building is recognisable and distinct in some way", "not repetitive at all", indoor, outdoor and semi-outdoor spaces at different scales, street lights, signals and signs, AAA quality. The present layout is only a draft: anything may be moved, added or removed if the surroundings are redesigned to blend.
Reference pictures teach layout, slope, material and furniture. Never copy real shop names, logos, people or number plates, and never use the pictures as textures.

## Two layers
1. **Base world**: the whole map, always there. Plain boxes whose walls carry a front code, so windows are drawn by the page from far away. Drones collide with this layer. Anything you drive on, climb or enter (floors, steps, room walls, arcades) must be in it.
2. **Near detail**: kit pieces and special shapes in 128 m tiles, loaded around the camera and dropped behind it. Visual only.

## Coordinates
Metres. Plans: x east, y north. 3D: x east, y up, z = -north.
A kit piece: local x runs along the wall (to the right seen from the street), y up from its foot, **+z points out of the wall, towards the street**. Origin: middle of the foot, on the wall face. Free-standing things: origin at the middle of the foot, +z is their front.
Turning: world = (x c + z s, y, z c - x s) with c, s of yaw. For a wall whose outward direction on the plan is (nx, ny): `yaw = atan2(nx, -ny)`.

## Kit: `maia/city/kit/`
- `materials.js` holds the surfaces: name, layer (picture), metres per repeat, colour, roughness change, metal, kind (0 solid, 1 leaf, 2 window glass, 3 light, 4 water), own (1 = the piece brings texture coordinates, 0 = laid on by world position). Starts from `maia/render-test/kit.js` and `textures.js`.
- Each `*.kit.mjs` file exports `default (K) => {}` and calls `K.piece(name, {lods:[[builder, drawTo], ...], tint, tags, solid})`. A builder returns a Shape. `drawTo` is metres at normal zoom. `tint: true` lets a placement colour the surfaces marked as tintable. `solid: [halfWidth, halfDepth, height]` for things that stop a vehicle.
- `node maia/city/kit/build.mjs` reads every `*.kit.mjs` and writes `kit.bin` and `kit.json`:
  - `kit.bin`: vertices of 36 bytes (position 3, normal 3, uv 2, material number as float; little-endian f32), then u32 indices.
  - `kit.json`: `{vertices, indices, materials:[{name,layer,scale,rough,metal,color:[r,g,b],kind,own}], pieces:{name:{id, lods:[{first,count,to}], box:[x0,y0,z0,x1,y1,z1], tint, tags, solid}}}`. `first` and `count` are in indices. Ids follow sorted names.
- `node maia/city/kit/view.mjs` serves a page that shows pieces by name, for checking by eye.
- Budget for the nearest version: window bay 150 to 500 triangles, shop bay 800, lamp 400, car 2,500, large tree 6,000, shrub 400. Each needs a far version at about a fifth of that. No flat cards except leaves.

## Near detail tiles
Python: `from tiles import Tiles` (in `maia/city/`).
- `t = Tiles(region)`; `t.put(piece, x, y, h, yaw, sx=1, sy=1, sz=1, tint='rrggbb', seed=0)` takes plan coordinates and height.
- `t.tris(array, material)` for special shapes: (n, 3, 3) in 3D metres, or (n, 3, 8) with normals and uv. Use pieces wherever something repeats.
- `t.save()` writes `maia/city/regions/<region>/near.npz`. Joining the regions is one shared step.

## Fronts
A building near you wears **bay pieces**: each is a full wall panel, one bay wide and one storey high, with a real opening, reveal, frame, sill and glass. They stand up to 0.35 m in front of the base wall and are stretched at most 12% to fit. Brick and stone are laid by world position, so joints run on. Corners, bands, cornices, parapets, doors, shopfronts, awnings, balconies and signs are further pieces.

## Regions
One folder each in `maia/city/regions/<region>/`. A region owns the pieces of `maia/lots/town.pkl` listed for it in `regions.json`, including lots, yards, lanes and streets inside. The road between two regions belongs to the one listed first.
