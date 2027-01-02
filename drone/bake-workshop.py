# run by bake-workshop.mjs inside Blender: lights the room with Cycles and saves the light on every patch as one picture
import bpy, sys, json, time
import numpy as np
D, S, N = sys.argv[sys.argv.index('--') + 1:][0], *[int(v) for v in sys.argv[sys.argv.index('--') + 2:]]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; info = json.load(open(D + '/room.json'))
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences
try:
    pr.compute_device_type = 'METAL'; pr.get_devices()
    for d in pr.devices: d.use = d.type != 'CPU'
    sc.cycles.device = 'GPU'
except Exception as e: print('no graphics card:', e)
c = sc.cycles; c.samples = N; c.use_adaptive_sampling = False; c.max_bounces = 8; c.diffuse_bounces = 8; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
img = bpy.data.images.new('light', S, S, alpha=True, float_buffer=True); img.colorspace_settings.name = 'Non-Color'
up = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1)
made = {}
for name, q in info['parts'].items():
    P = up(np.fromfile(f'{D}/{name}.p', np.float32).reshape(-1, 3)); I = np.fromfile(f'{D}/{name}.i', np.uint32); U = np.fromfile(f'{D}/{name}.u', np.float32).reshape(-1, 2); C = np.fromfile(f'{D}/{name}.c', np.uint8).reshape(-1, 4) / 255
    F = I.reshape(-1, 3); glow = C[F[:, 0], 3] > .5; F = F[~glow]; I = F.reshape(-1); t = len(F)
    m = bpy.data.meshes.new(name); m.vertices.add(len(P)); m.vertices.foreach_set('co', P.ravel()); m.loops.add(len(I)); m.loops.foreach_set('vertex_index', I.astype(np.int32)); m.polygons.add(t); m.polygons.foreach_set('loop_start', np.arange(0, t * 3, 3, dtype=np.int32)); m.polygons.foreach_set('loop_total', np.full(t, 3, np.int32)); m.update(calc_edges=True)
    uv = m.uv_layers.new(name='light'); uv.data.foreach_set('uv', (U[I] * [1, -1] + [0, 1]).astype(np.float32).ravel())
    a = m.color_attributes.new('tone', 'FLOAT_COLOR', 'POINT'); L = np.ones((len(P), 4), np.float32); L[:, :3] = C[:, :3] ** 2.2 * .94; a.data.foreach_set('color', L.ravel())
    k = bpy.data.materials.new(name); k.use_nodes = True; T = k.node_tree; T.nodes.clear(); o = T.nodes.new('ShaderNodeOutputMaterial'); b = T.nodes.new('ShaderNodeBsdfDiffuse'); v = T.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'tone'; x = T.nodes.new('ShaderNodeTexImage'); x.image = img; T.links.new(v.outputs[0], b.inputs[0]); T.links.new(b.outputs[0], o.inputs[0]); T.nodes.active = x; x.select = True
    m.materials.append(k); ob = bpy.data.objects.new(name, m); sc.collection.objects.link(ob); made[name] = ob
# the lift is worked on standing up; the floor is lit as if it were down
made['lift'].location.z = info['lift']; 
if 'lift_label' in made: made['lift_label'].location.z = info['lift']
from mathutils import Vector, Matrix
for l in info['lamps']:
    o, a, b = [Vector((v[0], -v[2], v[1])) for v in (l['o'], l['a'], l['b'])]; d = bpy.data.lights.new('l', 'AREA'); d.shape = 'RECTANGLE'; d.size = a.length; d.size_y = b.length; d.energy = l['k'] * a.length * b.length * 40; d.color = l.get('c', (1, .985, .97)); ob = bpy.data.objects.new('l', d); x = a.normalized(); y = b.normalized(); z = Vector((0, 0, 1)); y = z.cross(x); ob.matrix_world = Matrix.Translation(o + a / 2 + b / 2) @ Matrix((x, y, z)).transposed().to_4x4(); sc.collection.objects.link(ob)
bk = sc.render.bake; bk.use_pass_direct = bk.use_pass_indirect = True; bk.use_pass_color = False; bk.margin = 2; bk.margin_type = 'EXTEND'; bk.use_clear = False; bk.use_selected_to_active = False
def bake(names, hide):
    for n, o in made.items(): o.hide_render = n in hide
    for n in names:
        t = time.time(); bpy.ops.object.select_all(action='DESELECT'); made[n].select_set(True); bpy.context.view_layer.objects.active = made[n]; bpy.ops.object.bake(type='DIFFUSE', save_mode='INTERNAL'); print('baked', n, round(time.time() - t, 1), flush=True)
lift = [n for n in made if n.startswith('lift')]
stuck = [n for n in made if n.endswith('_label')]  # labels must not shade what they are stuck on
bake([n for n in made if n not in lift and n not in stuck], lift + stuck); bake(['lift'], stuck); bake([n for n in stuck if n not in lift], lift); bake([n for n in stuck if n in lift], [])
A = np.empty(S * S * 4, np.float32); img.pixels.foreach_get(A); A = A.reshape(S, S, 4)[::-1]; np.save(D + '/light.npy', A)
have = A[:, :, 3] > 0; E = A[:, :, :3] * have[:, :, None]
x, y, w, h = info['floor']; f = E[y + h * 2 // 5:y + h * 3 // 5, x + w * 3 // 10:x + w // 2]; mid = float(np.median(f.mean(2))); E = E / mid; print('middle of the floor', mid)
# fill the gaps between patches from their neighbours, so the picture can be shown small
L = [(E, have.astype(np.float32))]
while L[-1][0].shape[0] > 1:
    e, k = L[-1]; q = lambda v: v[::2, ::2] + v[1::2, ::2] + v[::2, 1::2] + v[1::2, 1::2]; s = q(k); L.append((q(e * k[:, :, None]) / np.maximum(s, 1e-6)[:, :, None], (s > 0).astype(np.float32)))
B = L[-1][0]
for e, k in reversed(L[:-1]): B = np.where(k[:, :, None] > 0, e, np.repeat(np.repeat(B, 2, 0), 2, 1))
# take the last speckle out with Blender's own denoiser
t = time.time(); raw = bpy.data.images.new('raw', S, S, alpha=False, float_buffer=True); raw.colorspace_settings.name = 'Non-Color'; R = np.ones((S, S, 4), np.float32); R[:, :, :3] = B[::-1]; raw.pixels.foreach_set(R.ravel()); raw.update(); raw.pack()
g = bpy.data.node_groups.new('clean', 'CompositorNodeTree'); g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); n1 = g.nodes.new('CompositorNodeImage'); n1.image = raw; n2 = g.nodes.new('CompositorNodeDenoise'); n3 = g.nodes.new('NodeGroupOutput'); g.links.new(n1.outputs[0], n2.inputs[0]); g.links.new(n2.outputs[0], n3.inputs[0])
s2 = bpy.data.scenes.new('clean'); s2.compositing_node_group = g; s2.render.use_compositing = True; s2.render.resolution_x = s2.render.resolution_y = S; s2.render.resolution_percentage = 100; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s2.collection.objects.link(cam); s2.camera = cam; s2.view_settings.view_transform = 'Raw'; s2.render.engine = 'CYCLES'; s2.cycles.samples = 1; s2.render.image_settings.file_format = 'OPEN_EXR'; s2.render.image_settings.color_depth = '32'; s2.render.filepath = D + '/clean.exr'
bpy.ops.render.render(write_still=True, scene='clean'); cl = bpy.data.images.load(D + '/clean.exr'); cl.colorspace_settings.name = 'Non-Color'; Q = np.empty(S * S * cl.channels, np.float32); cl.pixels.foreach_get(Q); Q = Q.reshape(S, S, cl.channels)[::-1, :, :3]; print('denoise: mean before and after', float(B.mean()), float(Q.mean()), 'change', float(np.abs(Q - B).mean()), round(time.time() - t, 1)); B = np.maximum(Q, 0) if abs(Q.mean() / B.mean() - 1) < .05 else B
# square root of the light, up to 3 times the middle of the floor
B = np.sqrt(np.clip(B / 3, 0, 1)); O = np.ones((S, S, 4), np.float32); O[:, :, :3] = B[::-1]
out = bpy.data.images.new('out', S, S, alpha=False); out.colorspace_settings.name = 'Non-Color'; out.pixels.foreach_set(O.ravel()); out.file_format = 'WEBP'; sc.render.image_settings.file_format = 'WEBP'; out.filepath_raw = D + '/light.webp'; out.save(quality=88); print('done')
