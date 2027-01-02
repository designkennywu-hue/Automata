"""One original tea merchant for the isolated City import trial.

From capital:
 /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P tools/blender/make_shop.py -- --style ximen --size 5.2 12 7.2 --tier 0 --seed 8
Standalone fallback after three background Metal initialisation failures, using
the same vertex source with NumPy and a separate uncompressed GLB writer:
 /Applications/Blender.app/Contents/Resources/5.2/python/bin/python3.13 tools/blender/make_shop.py --native
Coordinates below are glTF metres. The front faces +Z and the flat roof is clear.
A separate proxy omits trim and preserves the same structural openings.
"""
import argparse
import json
import math
from pathlib import Path
import random
import struct
import sys
import tempfile
import zlib

import numpy as np

parser = argparse.ArgumentParser()
parser.add_argument("--native", action="store_true", help="Use the Python exporter instead of bpy.")
parser.add_argument("--size", nargs=3, type=float, default=(5.2, 12, 7.2), metavar=("WIDTH", "DEPTH", "ROOF"))
parser.add_argument("--scale", type=float, default=1.0)
parser.add_argument("--tier", type=int, choices=[0, 1, 2], default=0)
parser.add_argument("--style", choices=["ximen", "ginza"], default="ximen")
parser.add_argument("--seed", type=int, default=8)
parser.add_argument("--output", type=Path, default=None)
args = parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv
                         else sys.argv[1:] if "--native" in sys.argv else [])
width, depth, roof = args.size
if not (4.7 <= width <= 7 and 9 <= depth <= 18 and 6.9 <= roof <= 8.2 and .1 <= args.scale <= 10):
    parser.error("Expected 4.7–7 m width, 9–18 m depth, 6.9–8.2 m roof and 0.1–10 scale.")
out = (args.output or Path(__file__).resolve().parents[2] / "assets" / "city" /
       f"probe_shop_01_lod{args.tier}.glb").resolve()
out.parent.mkdir(parents=True, exist_ok=True)
rng = random.Random(args.seed)
fine, middle = args.tier == 0, args.tier < 2
if not args.native:
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.scene.unit_settings.scale_length = 1.0


def mat(name, color, roughness, metal=0.0):
    if args.native:
        return dict(name=name, pbrMetallicRoughness=dict(baseColorFactor=[*color, 1.0],
                    roughnessFactor=roughness, metallicFactor=metal))
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = (*color, 1.0)
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color, 1.0)
    p.inputs["Roughness"].default_value = roughness
    p.inputs["Metallic"].default_value = metal
    return m


cool = args.style == "ginza"
materials = {
    "plaster": mat("plaster", (1.0, 1.0, 1.0), .78),
    "brick": mat("brick", (.22, .095, .052) if not cool else (.155, .12, .09), .82),
    "concrete": mat("concrete", (.34, .34, .30), .76),
    "metal": mat("metal", (.042, .126, .113) if not cool else (.064, .083, .091), .43, .54),
    "glass": mat("glass", (.049, .125, .154), .19, .24),
    "wood": mat("wood", (.42, .20, .059) if not cool else (.37, .25, .12), .59)
}


def bake_wall(folder):
    """Bake a seamless 3.2 m ceramic-faced plaster module with recessed mortar."""
    n = 1024
    y, x = np.indices((n, n), np.int32)
    np_rng = np.random.default_rng(args.seed % (2**32))
    # 200 × 100 mm tiles with occasional stained joints and a gently uneven glaze.
    dx, dy = np.minimum(x % 64, 63-x % 64), np.minimum(y % 32, 31-y % 32)
    grout = np.minimum(dx, dy)
    face = np.clip(grout / 2., 0, 1)
    tint = np_rng.integers(-6, 6, size=(32, 16))[y//32, x//64]
    grain = np_rng.integers(-2, 3, size=(128, 128))[y % 128, x % 128]
    patch = np.rint(3*np.sin(x*math.tau/512) * np.cos(y*math.tau/256))
    albedo = tint + grain + patch - (1-face)*38
    rgb = np.stack([albedo+v for v in ((208, 207, 194) if cool else (223, 207, 172))], -1)
    rough = (177 + 42*(1-face) + 3*grain + tint).astype(np.uint8)
    relief = .00087 * face + .000016 * grain
    dd = lambda axis: (np.roll(relief, 1, axis)-np.roll(relief, -1, axis))/(6.4/n)
    normal = np.stack([dd(1), -dd(0), np.ones_like(face)], -1)
    normal = 127.5 + 127.5*normal/np.linalg.norm(normal, axis=-1, keepdims=True)
    # RGB PNGs only. Keep roughness in G and the dielectric metallic value in B.
    orm = np.stack([np.full_like(rough, 255), rough, np.zeros_like(rough)], -1)
    def texture(suffix, image):
        def block(name, data):
            return struct.pack(">I", len(data))+name+data+struct.pack(">I", zlib.crc32(name+data))
        scan = b"".join(b"\0"+row.tobytes() for row in np.rint(image).clip(0, 255).astype(np.uint8))
        png = b"\x89PNG\r\n\x1a\n" + block(b"IHDR", struct.pack(">IIBBBBB", n, n, 8, 2, 0, 0, 0))
        png += block(b"IDAT", zlib.compress(scan, 9))+block(b"IEND", b"")
        if args.native:
            return png
        file = folder / ("porcelain_"+suffix+".png")
        file.write_bytes(png)
        tex = tree.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(str(file))
        if suffix != "albedo":
            tex.image.colorspace_settings.name = "Non-Color"
        tex.image.pack()
        return tex.outputs["Color"]

    if args.native:
        return [texture("albedo", rgb), texture("normal", normal), texture("orm", orm)]
    tree = materials["plaster"].node_tree
    shader = tree.nodes.get("Principled BSDF")
    link = tree.links.new
    link(texture("albedo", rgb), shader.inputs["Base Color"])
    norm = tree.nodes.new("ShaderNodeNormalMap")
    link(texture("normal", normal), norm.inputs["Color"])
    link(norm.outputs["Normal"], shader.inputs["Normal"])
    split = tree.nodes.new("ShaderNodeSeparateColor")
    link(texture("orm", orm), split.inputs["Color"])
    link(split.outputs["Green"], shader.inputs["Roughness"])
    link(split.outputs["Blue"], shader.inputs["Metallic"])


class Mesh:
    def __init__(self):
        self.verts, self.faces, self.mats = [], [], []

    def solid(self, material, points, faces):
        first = len(self.verts)
        self.verts.extend((args.scale*x, -args.scale*z, args.scale*y) for x, y, z in points)
        for face in faces:
            self.faces.append(tuple(first+i for i in face))
            self.mats.append(material)

    def box(self, material, x0, x1, y0, y1, z0, z1):
        assert x0 < x1 and y0 < y1 and z0 < z1, (material, x0, x1, y0, y1, z0, z1)
        self.solid(material, [(x, y, z) for z in (z0, z1) for x, y in
                             ((x0, y0), (x1, y0), (x1, y1), (x0, y1))],
                   [(4, 5, 6, 7), (3, 2, 1, 0), (0, 4, 7, 3),
                    (1, 2, 6, 5), (0, 1, 5, 4), (3, 7, 6, 2)])

    def prism(self, material, contour, z0, z1):
        # Counterclockwise XY contour seen from the street.
        n = len(contour)
        self.solid(material, [(x, y, z) for z in (z0, z1) for x, y in contour],
                   [tuple(reversed(range(n))), tuple(range(n, 2*n))] +
                   [(i, (i+1) % n, (i+1) % n+n, i+n) for i in range(n)])

    def create(self, name):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.verts, [], self.faces)
        mesh.update()
        order = list(dict.fromkeys(self.mats))
        for k in order:
            mesh.materials.append(materials[k])
        uv = mesh.uv_layers.new(name="UVMap")
        for f, key in zip(mesh.polygons, self.mats):
            f.material_index = order.index(key)
            # Tangent axes give a consistent real-world repeat length on each face.
            axis = max(range(3), key=lambda i: abs(f.normal[i]))
            for j in f.loop_indices:
                p = mesh.vertices[mesh.loops[j].vertex_index].co
                u, v = ((p.y, p.z), (p.x, p.z), (p.x, p.y))[axis]
                uv.data[j].uv = (u/3.2, v/3.2)
        ob = bpy.data.objects.new(name, mesh)
        bpy.context.scene.collection.objects.link(ob)
        mesh.calc_loop_triangles()
        return ob, len(mesh.loop_triangles)


shop, proxy = Mesh(), Mesh()
detail = shop.box


def physical(m, *bounds):
    detail(m, *bounds)
    proxy.box("concrete", *bounds)


w, d = width / 2, depth / 2
wall, front, rear, sill = w-.15, d-1.4, -d+.2, .04
# Shell and four roof upstands. No central floor joint or overlapping threshold.
physical("concrete", -w, w, 0, sill, -d, d)
physical("concrete", -wall, wall, 3.48, 3.68, rear, d-.05)
physical("concrete", -w, w, roof-.22, roof, -d, d)
for side in (-1, 1):
    edge = lambda a, b: sorted((side*a, side*b))
    physical("plaster", *edge(wall-.18, wall), sill, 3.48, rear, front-.15)
    physical("plaster", *edge(wall-.18, wall), 3.68, roof-.22, rear, d-.54)
    physical("concrete", *edge(w-.12, w), roof, roof+.35, -d, d)
    # Street arcade has separate stone feet beneath the tiled blades.
    foot = edge(w-.47, w-.05)
    physical("brick", *foot, sill, .53, d-.55, d-.07)
    physical("plaster", *edge(w-.42, w-.10), .53, 3.48, d-.50, d-.12)
    if middle:
        detail("concrete", *foot, .53, .60, d-.55, d-.07)
        detail("metal", *foot, 3.28, 3.48, d-.55, d-.07)
    detail("brick", *edge(wall, wall+.05), sill, .48, rear, front)
    if fine:
        for j in range(4):
            z = rear+1.45+j*(depth-4.6)/3
            detail("metal", *edge(wall, wall+.032), 4.21, 5.05, z-.33, z+.33)
            for k in range(5):
                y = 4.29+k*.15
                detail("concrete", *edge(wall+.032, wall+.075), y, y+.041, z-.32, z+.32)
for z in (-d, d-.12):
    proxy.box("concrete", -w+.12, w-.12, roof, roof+.35, z, z+.12)
    detail("concrete", -w+.12, w-.12, roof, roof+(.315 if middle else .35), z, z+.12)
    if middle:
        detail("metal", -w+.12, w-.12, roof+.315, roof+.35, z-.011 if z>0 else z,
               z+.12 if z>0 else z+.131)
# Back service wall with bronze louvres and an insulated utility riser.
physical("plaster", -wall+.18, wall-.18, sill, 3.48, rear, rear+.18)
physical("plaster", -wall+.18, wall-.18, 3.68, roof-.22, rear, rear+.18)
if middle:
    for y in (1.25, 4.65):
        for x in (-.98, .98):
            detail("glass", x-.65, x+.65, y, y+1.32, rear-.042, rear)
            for a in (-.63, 0, .63):
                detail("metal", x+a-.022, x+a+.022, y, y+1.32, rear-.086, rear-.042)
            detail("concrete", x-.72, x+.72, y-.072, y, -d+.03, rear)
            if fine:
                for k in range(3):
                    detail("wood", x-.65, x+.65, y+.91+k*.13, y+.96+k*.13, rear-.124, rear-.09)
    detail("metal", wall-.29, wall-.19, sill, roof-.22, -d+.01, -d+.12)
    for k in range(5):
        y = .47+k*1.47
        detail("concrete", wall-.32, wall-.16, y, y+.044, -d+.01, rear)
# Recessed tea counter. Clear aperture is 1.60 m by 2.60 m.
for side in (-1, 1):
    edge = lambda a, b: sorted((side*a, side*b))
    a, b = .80, wall
    proxy.box("concrete", *edge(a, b), sill, 2.64, front-.15, front)
    detail("brick", *edge(a, b), sill, .68, front-.15, front)
    detail("wood", *edge(a, a+.105), .68, 2.64, front-.15, front)
    detail("wood", *edge(b-.105, b), .68, 2.64, front-.15, front)
    detail("glass", *edge(a+.105, b-.105), .68, 2.64, front-.145, front-.118)
    if middle:
        detail("wood", *edge(a+.105, b-.105), .68, .758, front-.118, front)
        detail("wood", *edge(a+.105, b-.105), 2.18, 2.25, front-.118, front)
        detail("wood", *edge(a+.105, b-.105), 2.56, 2.64, front-.118, front)
        detail("concrete", *edge(a, b), .60, .68, front, front+.08)
        for j in range(1, 4):
            x = a+.105+(b-a-.21)*j/4
            detail("metal", *edge(x-.016, x+.016), 2.25, 2.56, front-.118, front-.042)
    if fine:
        for j in range(3):
            y = .17+j*.145
            detail("concrete", *edge(a, b), y, y+.012, front, front+.005)
physical("plaster", -wall, wall, 2.64, 3.48, front-.15, front)
# Deep street fascia. An original carved three-leaf mark sits over the entrance.
physical("metal", -w, w, 2.89, 3.48, d-.23, d-.05)
detail("wood", -w+.13, w-.13, 2.955, 3.416, d-.05, d-.023)
detail("metal", -w+.16, w-.16, 2.976, 3.395, d-.023, d-.016)
if middle:
    for side in (-1, 1):
        edge = lambda a, b: sorted((side*a, side*b))
        for y in (3.115, 3.244):
            detail("wood", *edge(.39, w-.36), y, y+.022, d-.016, d-.009)
    for a in (-.89, 0, .89):
        blade = [(0, -.12), (.055, -.015), (.038, .125), (0, .18), (-.047, .064), (-.06, -.03)]
        shop.prism("wood", [(math.cos(a)*x-math.sin(a)*(y+.11),
                             3.08+math.sin(a)*x+math.cos(a)*(y+.11)) for x, y in blade],
                   d-.016, d-.006)
# Upper living room, inset glazing on either side of a tiled central mullion.
z = d-.36
low, high = 4.42, roof-.82
physical("plaster", -wall, wall, 3.68, low, z-.18, z)
physical("plaster", -wall, wall, high, roof-.22, z-.18, z)
physical("plaster", -.16, .16, low, high, z-.18, z)
for side in (-1, 1):
    edge = lambda a, b: sorted((side*a, side*b))
    a, b = .16, wall-.33
    physical("plaster", *edge(b, wall), low, high, z-.18, z)
    physical("glass", *edge(a, b), low, high, z-.159, z-.12)
    detail("brick", *edge(.09, b+.07), low-.11, low, z, z+.19)
    detail("metal", *edge(.08, b+.08), high, high+.085, z, d-.03)
    if middle:
        for j in range(4):
            x = a+.03+(b-a-.06)*j/3
            detail("metal", *edge(x-.03, x+.03), low, high, z-.12, z+.02)
        for y in (low, low+.44, high-.39, high-.065):
            detail("metal", *edge(a, b), y, y+.065, z-.12, z+.018)
    if fine:
        for j in range(rng.randrange(4, 8)):
            x = b-.063-j*.087
            detail("wood", *edge(x-.020, x+.020), low, high, z+.06, z+.125)
        for y in (low+.02, high-.06):
            detail("wood", *edge(a, b), y, y+.04, z+.03, z+.06)
        for x in (a+.045, b-.045):
            detail("metal", *edge(x-.016, x+.016), high-.2, high, z, z+.285)
        for y in (3.81, 4.03):
            detail("brick", *edge(a, b), y, y+.022, z, z+.02)
# A simple stone coping catches the late light over the ceramic face.
detail("concrete", -w, w, roof-.31, roof-.22, z, d)
if middle:
    detail("metal", -w, w, 3.60, 3.68, d-.05, d)
    detail("wood", -wall, wall, 3.48, 3.60, d-.05, d-.025)
    for x in (-1.32, 1.32):
        detail("metal", x-.032, x+.032, 2.98, 3.48, front+.44, front+.49)
        detail("wood", x-.128, x+.128, 2.83, 3.00, front+.335, front+.59)


def write_native(path):
    """The converter fixture is marked as a Python export in asset.generator."""
    binary = bytearray()
    g = dict(asset=dict(version="2.0", generator="City Python fallback (make_shop.py, no bpy)"),
             scene=0, scenes=[dict(nodes=[0, 1])], nodes=[], meshes=[], accessors=[],
             materials=list(materials.values()), textures=[], images=[], bufferViews=[])
    def view(raw, target=None):
        item = dict(buffer=0, byteOffset=len(binary), byteLength=len(raw))
        if target:
            item["target"] = target
        g["bufferViews"].append(item)
        binary.extend(raw)
        binary.extend(bytes(-len(binary) % 4))
        return len(g["bufferViews"])-1

    def attr(rows, dim, bounds=False):
        idx = dim == 1
        a = np.array(rows, dtype="<u2" if idx else "<f4")
        item = dict(bufferView=view(a.tobytes(), 34963 if idx else 34962),
                    componentType=5123 if idx else 5126, count=len(a),
                    type="SCALAR" if idx else "VEC"+str(dim))
        if bounds:
            item.update(min=a.min(axis=0).tolist(), max=a.max(axis=0).tolist())
        g["accessors"].append(item)
        return len(g["accessors"])-1

    for i, png in enumerate(bake_wall(None)):
        g["images"].append(dict(mimeType="image/png", bufferView=view(png)))
        g["textures"].append(dict(source=i))
    plaster = materials["plaster"]
    plaster["normalTexture"] = dict(index=1)
    plaster["pbrMetallicRoughness"].update(baseColorTexture=dict(index=0),
        metallicRoughnessTexture=dict(index=2), roughnessFactor=1.0, metallicFactor=1.0)
    def emit(m, name, extras):
        # Group by finish, splitting at sharp corners to retain flat normals.
        primitives = []
        positions = np.asarray([(x, z, -y) for x, y, z in m.verts])
        count = 0
        for key in dict.fromkeys(m.mats):
            pos, normals, uv, idx = [], [], [], []
            for face, role in zip(m.faces, m.mats):
                if role != key:
                    continue
                points = positions[list(face)]
                u, v = points[1]-points[0], points[2]-points[0]
                normal = np.cross(u, v)
                normal /= np.linalg.norm(normal)
                # Match the planar Blender projection with glTF's opposite V.
                axis = np.argmax(np.abs(normal))
                base = len(pos)
                for x, y, z in points:
                    pos.append((x, y, z))
                    normals.append(normal)
                    a, b = ((-z, y), (x, -z), (x, y))[axis]
                    uv.append((a/3.2, 1.-b/3.2))
                for j in range(1, len(face)-1):
                    assert np.dot(np.cross(points[j]-points[0], points[j+1]-points[0]), normal) > 0
                    idx.extend((base, base+j, base+j+1))
            count += len(idx)//3
            assert max(idx) < 65535
            attributes = dict(POSITION=attr(pos, 3, True), NORMAL=attr(normals, 3), TEXCOORD_0=attr(uv, 2))
            primitives.append(dict(attributes=attributes, indices=attr(idx, 1), material=list(materials).index(key)))
        g["nodes"].append(dict(mesh=len(g["meshes"]), name=name, extras=extras))
        g["meshes"].append(dict(name=name, primitives=primitives))
        return count
    visible = emit(shop, "TeaMerchant", metadata)
    collision = emit(proxy, "COLLISION_TeaMerchant", dict(role="collision"))
    assert visible <= 5756, visible
    g["buffers"] = [dict(byteLength=len(binary))]
    doc = json.dumps(g, separators=(",", ":"), allow_nan=False).encode()
    doc += b" " * (-len(doc) % 4)
    path.write_bytes(struct.pack("<4sIIII", b"glTF", 2, 28+len(doc)+len(binary),
                               len(doc), 0x4e4f534a)+doc+struct.pack("<II", len(binary), 0x004e4942)+binary)
    return visible, collision


metadata = dict(seed=args.seed, style=args.style, tier=args.tier, size_m=[args.scale*n for n in args.size],
                entry_min_m=[args.scale*n for n in (-.8, sill, front)],
                entry_max_m=[args.scale*n for n in (.8, 2.64, front)])
if args.native:
    visible, collision = write_native(out)
else:
    with tempfile.TemporaryDirectory(prefix="shop-textures-") as folder:
        bake_wall(Path(folder))
        ob, visible = shop.create("TeaMerchant")
        col, collision = proxy.create("COLLISION_TeaMerchant")
        for key, value in metadata.items():
            ob[key] = value
        col["role"] = "collision"
        assert visible <= 5756, visible
        done = bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", export_yup=True,
                                         export_extras=True, export_image_format="AUTO",
                                         export_animations=False, export_cameras=False, export_lights=False)
        assert "FINISHED" in done
print(json.dumps(dict(output=str(out), generator="native Python" if args.native else "Blender",
                      **metadata, scale=args.scale, triangles=visible,
                      proxyTriangles=collision, bytes=out.stat().st_size)))
