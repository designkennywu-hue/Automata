extends Node3D
# The City biome, loaded from the files our own engine exported. Nothing in it is remade: same shapes, same places, same surface rules.
const MOODS := {
	"day": {sun=6.6, angle=-128.0, height=34.0, sky=1.75, fog=.06, fog_h=260.0, windows=.06, exposure=.80, bloom=.05, clear=1.0, snow=.4, pillars=.4},
	"night": {sun=.35, angle=-62.0, height=21.0, sky=.55, fog=.6, fog_h=150.0, windows=1.0, exposure=1.0, bloom=.10, clear=0.0, snow=.45, pillars=3.0}}
var J: Dictionary; var inst: PackedFloat32Array; var meshes: Array[ArrayMesh] = []; var items := []; var keep := []
var pos_all: PackedByteArray; var idx_all: PackedByteArray
var mats := {}; var cam: Camera3D; var sunlight: DirectionalLight3D; var env: Environment; var mood := "day"; var clock := 0.0; var solids: Node3D; var scout: Node3D; var label: Label; var view := -1; var shots: Array = []; var bench := ""; var ranged := 0.0; var acc := 0.0; var frames := 0; var only: PackedStringArray = []; var quick := false; var flight := ""; var script_keys = null; var tweak := {bounce=.3, ao=3.0, aor=4.0, aop=1.5, splits=2.0, far=900.0}; var without: PackedStringArray = []; var everything := false; var fps := 0.0

func bytes(f: String) -> PackedByteArray: return FileAccess.get_file_as_bytes("res://data/" + f)
func _ready() -> void:
	var t0 := Time.get_ticks_msec()
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--bench="): bench = a.substr(8)
		if a.begins_with("--only="): only = a.substr(7).split(",")
		if a == "--quick": quick = true
		if a == "--all": everything = true
		if a.begins_with("--set="): for k in a.substr(6).split(","): tweak[k.split(":")[0]] = float(k.split(":")[1])
		if a.begins_with("--fly="): flight = a.substr(6)
		if a.begins_with("--no="): without = a.substr(5).split(",")
	if bench: DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	elif not flight: DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN)
	J = JSON.parse_string(FileAccess.get_file_as_string("res://data/city.json")); shots = JSON.parse_string(FileAccess.get_file_as_string("res://data/shots.json")); inst = bytes("inst.bin").to_float32_array()
	_materials(); _shapes(); _city(); _sky(); print("city built in ", Time.get_ticks_msec() - t0, " ms")
	solids = preload("res://solids.gd").new(); solids.city = self; add_child(solids)
	scout = preload("res://scout.gd").new(); scout.city = self; add_child(scout)
	if without.has("ssao"): env.ssao_enabled = false
	if without.has("shadow"): sunlight.shadow_enabled = false
	if without.has("taa"): get_viewport().use_taa = false
	if tweak.has("msaa"): get_viewport().msaa_3d = Viewport.MSAA_2X
	if tweak.has("fxaa"): get_viewport().screen_space_aa = Viewport.SCREEN_SPACE_AA_FXAA
	if tweak.has("smap"): RenderingServer.directional_shadow_atlas_set_size(int(tweak.smap), true)
	if without.has("film"): cam.get_child(0).visible = false
	_hud(); set_mood("day"); if bench: _bench()
	if flight: _flight()

func _image3d(d: PackedByteArray, n: int) -> ImageTexture3D:
	var l: Array[Image] = []; var im: Array[Image] = []
	for z in n: im.append(Image.create_from_data(n, n, false, Image.FORMAT_RGBA8, d.slice(z * n * n * 4, (z + 1) * n * n * 4)))
	l.append_array(im); var s := n
	while s > 1: # smaller copies, each the average of two layers of the last
		var nx: Array[Image] = []
		for z in range(0, s, 2):
			var a: Image = im[z].duplicate(); a.convert(Image.FORMAT_RGBAF); var b: Image = im[z + 1].duplicate(); b.convert(Image.FORMAT_RGBAF); a.resize(s / 2, s / 2, Image.INTERPOLATE_BILINEAR); b.resize(s / 2, s / 2, Image.INTERPOLATE_BILINEAR)
			for y in s / 2: for x in s / 2: a.set_pixel(x, y, (a.get_pixel(x, y) + b.get_pixel(x, y)) * .5)
			a.convert(Image.FORMAT_RGBA8); nx.append(a)
		im = nx; l.append_array(im); s /= 2
	var t := ImageTexture3D.new(); t.create(Image.FORMAT_RGBA8, n, n, n, true, l); return t
func _array(f: String, w: int, n: int, format: int, size: int) -> Texture2DArray:
	var d := bytes(f); var l: Array[Image] = []
	for i in n: var m := Image.create_from_data(w, w, false, format, d.slice(i * w * w * size, (i + 1) * w * w * size)); m.generate_mipmaps(); l.append(m)
	var t := Texture2DArray.new(); t.create_from_images(l); return t
func _materials() -> void:
	var nt := _image3d(bytes("tex0.bin"), 64); var ta := _array("tex1.bin", 512, 8, Image.FORMAT_RGBA8, 4); var tb := _array("tex2.bin", 512, 8, Image.FORMAT_RG8, 2); var leaves := _array("tex3.bin", 256, 27, Image.FORMAT_RGBA8, 4)
	var sg := Image.create_from_data(1024, 2304, false, Image.FORMAT_R8, bytes("tex4.bin")); sg.generate_mipmaps(); var signs := ImageTexture.create_from_image(sg)
	var rt := ImageTexture.create_from_image(Image.create_from_data(int(J.routes[0]), int(J.routes[1]), false, Image.FORMAT_RGBAF, bytes("routes.bin")))
	var lamps := PackedVector4Array(); for i in range(0, J.lights.size(), 4): lamps.append(Vector4(J.lights[i], J.lights[i + 1], J.lights[i + 2], J.lights[i + 3]))
	lamps.resize(132)
	for n in ["solid", "mover", "mover_far", "leaf", "scout", "sky", "film"]:
		var m := ShaderMaterial.new(); m.shader = load("res://shaders/" + n.replace("_far", "") + ".gdshader"); mats[n] = m; m.set_shader_parameter("nt", nt); m.set_shader_parameter("ta", ta); m.set_shader_parameter("tb", tb); m.set_shader_parameter("signs", signs); m.set_shader_parameter("leaves", leaves); m.set_shader_parameter("routes", rt); m.set_shader_parameter("lamps", lamps); m.set_shader_parameter("BOUNCE", Vector3(.030, .027, .023) * tweak.bounce); m.set_shader_parameter("far_ones", n == "mover_far")
	mats.film.render_priority = 127
func _shapes() -> void:
	pos_all = bytes("mesh_pos.bin"); idx_all = bytes("mesh_idx.bin"); var nrm := bytes("mesh_nrm.bin")
	for m in J.meshes:
		var v := int(m.v) * 12; var e := v + int(m.nv) * 12; var a := []; a.resize(Mesh.ARRAY_MAX); a[Mesh.ARRAY_VERTEX] = pos_all.slice(v, e).to_vector3_array(); a[Mesh.ARRAY_CUSTOM0] = nrm.slice(v, e).to_float32_array(); a[Mesh.ARRAY_INDEX] = idx_all.slice(int(m.i) * 4, (int(m.i) + int(m.ni)) * 4).to_int32_array()
		var am := ArrayMesh.new(); am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, Mesh.ARRAY_CUSTOM_RGB_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT); meshes.append(am)
func _put(mesh: int, data: PackedFloat32Array, box: AABB, mat: Material, shadow: bool) -> RID:
	var mm := RenderingServer.multimesh_create(); RenderingServer.multimesh_allocate_data(mm, data.size() / 12, RenderingServer.MULTIMESH_TRANSFORM_3D); RenderingServer.multimesh_set_mesh(mm, meshes[mesh].get_rid()); RenderingServer.multimesh_set_custom_aabb(mm, box); RenderingServer.multimesh_set_buffer(mm, data)
	var r := RenderingServer.instance_create2(mm, get_world_3d().scenario); RenderingServer.instance_set_custom_aabb(r, box); RenderingServer.instance_geometry_set_material_override(r, mat.get_rid()); RenderingServer.instance_geometry_set_cast_shadows_setting(r, RenderingServer.SHADOW_CASTING_SETTING_ON if shadow else RenderingServer.SHADOW_CASTING_SETTING_OFF); keep.append(mm); keep.append(r); return r
func _city() -> void:
	for t in J.items:
		var h := Vector3(t[6], t[7], t[8]); var r := _put(int(t[0]), inst.slice(int(t[1]) * 12, (int(t[1]) + int(t[2])) * 12), AABB(Vector3(t[3], t[4], t[5]) - h, h * 2.0), mats.leaf if t[12] > 0 else mats.solid, t[11] > 0)
		items.append([r, h.length(), t[9], t[10], t[12], t[13], t[14]])
	var all := AABB(Vector3(-9000, -100, -9000), Vector3(18000, 1200, 26000))
	for n in J.movers: var m: Dictionary = J.movers[n]; var d := bytes("mover_" + n + ".bin").to_float32_array(); _put(int(m.mesh), d, all, mats.mover, true); _put(int(m.far) if m.far >= 0 else int(m.mesh), d, all, mats.mover_far, false)
# how far away each level of detail is used: the same distances as our engine, which depend on the lens
func _ranges(fov: float) -> void:
	if absf(fov - ranged) < .5: return
	ranged = fov
	if everything: return
	var th := tan(deg_to_rad(fov) * .5); var reach := maxf(.6, .36 / th); var K := 540.0 / th; var turf := clampf(.36 / th, .6, 1.1)
	for t in items:
		var a := 0.0; var b := 0.0; var R: float = t[1]; var from: float = t[2]; var to: float = t[3]
		match t[4]:
			0.0, 1.5: a = from * reach + R if from > 0 else 0.0; b = to * reach + R if to > 0 else 0.0
			2.0: a = from * turf + R if from > 0 else 0.0; b = to * turf + R
			1.0: # trees: by how tall they stand in the picture
				if from == -2: b = t[5] * K / 164.0 + R
				elif from == 190: a = maxf(0, t[6] * K / 218.0 - R); b = t[5] * K / 52.0 + R
				else: a = maxf(0, t[6] * K / 78.0 - R); b = to * reach + R if to > 0 else 0.0
		RenderingServer.instance_geometry_set_visibility_range(t[0], a, b, 0, 0, RenderingServer.VISIBILITY_RANGE_FADE_DISABLED)
func _sky() -> void:
	cam = Camera3D.new(); cam.near = .08; cam.far = 14000; add_child(cam); cam.make_current()
	var s := Sky.new(); s.sky_material = mats.sky; s.radiance_size = Sky.RADIANCE_SIZE_32; s.process_mode = Sky.PROCESS_MODE_QUALITY; env = Environment.new(); env.background_mode = Environment.BG_SKY; env.sky = s; env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; env.ambient_light_color = Color.BLACK; env.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED; env.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	env.fog_enabled = false; env.ssao_enabled = true; env.ssao_radius = tweak.aor; env.ssao_intensity = tweak.ao; env.ssao_power = tweak.aop; var we := WorldEnvironment.new(); we.environment = env; add_child(we)
	sunlight = DirectionalLight3D.new(); sunlight.shadow_enabled = true; sunlight.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS if tweak.splits > 2 else DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS; sunlight.directional_shadow_max_distance = tweak.far; sunlight.directional_shadow_split_1 = .03 if tweak.splits > 2 else .08; sunlight.directional_shadow_split_2 = .11; sunlight.directional_shadow_split_3 = .36; sunlight.directional_shadow_blend_splits = true; sunlight.directional_shadow_fade_start = .92; sunlight.shadow_normal_bias = 1.2; sunlight.shadow_bias = .04; sunlight.sky_mode = DirectionalLight3D.SKY_MODE_LIGHT_ONLY; add_child(sunlight)
	var q := MeshInstance3D.new(); var quad := QuadMesh.new(); quad.size = Vector2(2, 2); q.mesh = quad; q.material_override = mats.film; q.extra_cull_margin = 16384; q.position = Vector3(0, 0, -1); q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; cam.add_child(q)
func _global(n: String, a: float, b: float, c: float, d: float) -> void: RenderingServer.global_shader_parameter_set("g_" + n, Vector4(a, b, c, d))
func set_mood(m: String) -> void:
	mood = m; var S: Dictionary = MOODS[m]; var az := deg_to_rad(S.angle); var el := deg_to_rad(S.height); var s := Vector3(sin(az) * cos(el), sin(el), cos(az) * cos(el)); var day := clampf((S.sky - .6) / .6, 0, 1); sunlight.basis = Basis.looking_at(-s)
	_global("sun", s.x, s.y, s.z, S.sun); _global("sunc", .95 + .12 * day, .80 - .05 * day, .66 - .15 * day, S.sky); _global("fog", S.fog / 1000.0, S.fog_h, .5, S.snow); _global("look", S.exposure, S.bloom, .028, .5); _global("ship", 0, 0, 0, 0); _global("misc", J.lights.size() / 12.0, 0, S.windows, 0); _global("pil", S.pillars, 3, 430, .02); _global("art", 0, 1, .145, 1.115); _global("tex", 1, .9, .8, 1)
func look_from(s: Dictionary) -> void:
	var a := deg_to_rad(s.yaw); var p := deg_to_rad(s.pitch); var f := Vector3(-sin(a) * cos(p), -sin(p), -cos(a) * cos(p)); cam.fov = s.fov; cam.global_transform = Transform3D(Basis(Vector3(cos(a), 0, -sin(a)), Vector3(cos(a), 0, -sin(a)).cross(f), -f), Vector3(s.x, s.y, s.z) - f * float(s.dist)); sunlight.directional_shadow_max_distance = clampf(float(s.dist) * 2.6, tweak.far, 8200)
	if mood != s.mood: set_mood(s.mood)
func _exit_tree() -> void:
	keep.reverse()
	for r in keep: RenderingServer.free_rid(r)
func _process(dt: float) -> void:
	clock += dt; if view < 0 and not bench: scout.fly(dt, clock)
	var b := cam.global_transform.basis; var e := cam.global_position; var th := tan(deg_to_rad(cam.fov) * .5); var sz := get_viewport().get_visible_rect().size; var r := b.x * th * sz.x / sz.y; var u := b.y * th; var f := -b.z
	_global("eye", e.x, e.y, e.z, clock); _global("right", r.x, r.y, r.z, 0); _global("up", u.x, u.y, u.z, 200); _global("fwd", f.x, f.y, f.z, MOODS[mood].clear); _global("res", sz.x, sz.y, Engine.get_process_frames() % 4096, .08); if absf(cam.fov - ranged) > 5.0 or view >= 0 or bench: _ranges(cam.fov)
	acc += dt; frames += 1
	if acc > .5: fps = frames / acc; acc = 0; frames = 0; label.text = "%d fps   graphics card %.1f ms\n%s" % [fps, RenderingServer.viewport_get_measured_render_time_gpu(get_viewport().get_viewport_rid()), scout.read() if view < 0 else "View: " + str(shots[view].name)]
func _hud() -> void:
	RenderingServer.viewport_set_measure_render_time(get_viewport().get_viewport_rid(), true); var c := CanvasLayer.new(); add_child(c); label = Label.new(); label.position = Vector2(24, 20); label.add_theme_font_size_override("font_size", 26); c.add_child(label); var h := Label.new(); h.text = "W A S D fly    Space up    Shift down    mouse look    wheel zoom    F sport    C drone's eye    N day or night    V fixed views    R restart    Esc free the mouse    F10 quit"; h.add_theme_font_size_override("font_size", 20); h.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT, Control.PRESET_MODE_MINSIZE, 24); h.modulate.a = .75; c.add_child(h); c.visible = not bench
	if not bench: Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and Input.mouse_mode != Input.MOUSE_MODE_CAPTURED: Input.mouse_mode = Input.MOUSE_MODE_CAPTURED; return
	if e is InputEventKey and e.pressed and not e.echo:
		match e.physical_keycode:
			KEY_ESCAPE: Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
			KEY_F10: get_tree().quit()
			KEY_F11: DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if DisplayServer.window_get_mode() != DisplayServer.WINDOW_MODE_WINDOWED else DisplayServer.WINDOW_MODE_FULLSCREEN)
			KEY_N: set_mood("night" if mood == "day" else "day")
			KEY_V: view = view + 1 if view + 1 < shots.size() else -1; if view >= 0: look_from(shots[view])
	if view < 0:
		sunlight.directional_shadow_max_distance = tweak.far
		scout.input(e)
func _bench() -> void:
	DirAccess.make_dir_recursive_absolute(bench); var out := {engine="godot", gpu=RenderingServer.get_video_adapter_name(), views={}}; var vp := get_viewport().get_viewport_rid(); scout.visible = false
	var N := 100 if quick else 600
	for s in shots:
		if only.size() and not only.has(s.name): continue
		look_from(s); await get_tree().create_timer(1.2 if quick else 5.0).timeout; var t := []; var g := 0.0; var c := 0.0; var last := Time.get_ticks_usec()
		for i in N: await get_tree().process_frame; var n := Time.get_ticks_usec(); t.append((n - last) / 1000.0); last = n; g += RenderingServer.viewport_get_measured_render_time_gpu(vp); c += RenderingServer.viewport_get_measured_render_time_cpu(vp)
		var sum := 0.0; for x in t: sum += x
		t.sort(); out.views[s.name] = {fps=snappedf(1000.0 * N / sum, .1), median=snappedf(t[N / 2], .01), p95=snappedf(t[N * 95 / 100], .01), gpuMs=snappedf(g / N, .01), cpuMs=snappedf(c / N, .01), out=[get_viewport().size.x, get_viewport().size.y], tris=RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), calls=RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)}
		get_viewport().get_texture().get_image().save_png(bench + "/godot-" + s.name + ".png"); print(s.name, " ", JSON.stringify(out.views[s.name]))
	var fl := FileAccess.open(bench + "/godot.json", FileAccess.WRITE); fl.store_string(JSON.stringify(out, " ")); fl.close(); print("DONE"); get_tree().quit()

# flies a fixed set of stick moves, to check the Scout, the camera and the walls without anyone at the keys
func _flight() -> void:
	DirAccess.make_dir_recursive_absolute(flight); await get_tree().create_timer(1.0).timeout; var n := 0
	for m in [["rest", 0, 0, 0, 1.0], ["up", 0, 0, 1, 2.5], ["forward", 1, 0, 0, 3.0], ["sport", 1, 0, 0, 4.0], ["let go", 0, 0, 0, 2.5], ["side", 0, 1, 0, 4.0], ["down", 0, 0, -1, 8.0]]:
		scout.sport = m[0] == "sport"; script_keys = [m[1], m[2], m[3]]; await get_tree().process_frame; await get_tree().process_frame; await get_tree().process_frame; var top := 0.0; var bump := 0.0; var slow := 0.0; var c := 0.0; var most := 0
		while c < m[4]: await get_tree().process_frame; var d := get_process_delta_time(); c += d; slow = maxf(slow, d); top = maxf(top, scout.v.length()); bump = maxf(bump, scout.hit); most = maxi(most, solids.live.size())
		var p: Vector3 = scout.position; print("%-8s at %.1f %.1f %.1f  ground %.2f  top speed %.1f m/s  hardest hit %.1f  landed %s  solids %d  slowest frame %.0f ms" % [m[0], p.x, p.y, p.z, scout.ground, top, bump, scout.landed, most, slow * 1000]); n += 1; get_viewport().get_texture().get_image().save_png("%s/fly-%d.png" % [flight, n])
	print("FLIGHT DONE"); get_tree().quit()
