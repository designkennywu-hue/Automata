extends CharacterBody3D
# The Scout, flying by the same rules as drone/src/sim.js, with the same sticks and camera as capital/src/drone.js.
const G := 9.81; const CLEAR := .5; const BOUNCE := .35
var city: Node3D; var body: Node3D; var gimbal: Node3D; var rotors := []; var v := Vector3.ZERO; var yaw := 0.0; var pitch := 0.0; var roll := 0.0; var vp := 0.0; var vr := 0.0; var yaw_v := 0.0; var ground := 0.0; var landed := true; var power := 0.0; var off := false; var hold = null; var hit := 0.0
var look := 0.0; var tilt := -.16; var dist := 4.6; var open := 4.6; var sport := false; var fpv := false; var spin := 0.0; var swing := 0.0; var nod := 0.0; var shake := 0.0; var bend := 0.0; var rush := 0.0; var pull := 0.0; var trail := Vector3.ZERO; var tap := -1e9
func _ready() -> void:
	var c := CollisionShape3D.new(); var s := CylinderShape3D.new(); s.radius = .85; s.height = .63; c.shape = s; add_child(c); body = Node3D.new(); body.top_level = true; add_child(body)
	var D: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/scout.json"))
	for k in D:
		var e: Dictionary = D[k]; var a := []; a.resize(Mesh.ARRAY_MAX); var P := PackedVector3Array(); var N := PackedVector3Array(); var C := PackedColorArray(); var U := PackedVector2Array(); for i in e.p.size() / 3: P.append(Vector3(e.p[i * 3], e.p[i * 3 + 1], e.p[i * 3 + 2])); N.append(Vector3(e.n[i * 3], e.n[i * 3 + 1], e.n[i * 3 + 2])); C.append(Color(e.c[i * 4], e.c[i * 4 + 1], e.c[i * 4 + 2])); U.append(Vector2(e.c[i * 4 + 3], 0))
		a[Mesh.ARRAY_VERTEX] = P; a[Mesh.ARRAY_NORMAL] = N; a[Mesh.ARRAY_COLOR] = C; a[Mesh.ARRAY_TEX_UV] = U; var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a); var n := MeshInstance3D.new(); n.mesh = m; n.material_override = city.mats.scout; n.position = Vector3(e.at[0], e.at[1], e.at[2])
		if k == "gimbal":
			gimbal = Node3D.new(); gimbal.top_level = true; add_child(gimbal); gimbal.add_child(n)
		else:
			body.add_child(n)
			if k.begins_with("rotor"): rotors.append([n, e.way])
	restart()
func restart() -> void:
	var h: Dictionary = city.J.home; position = Vector3(h.p[0], h.p[1] + 1.2, h.p[2]); city.solids.around(position, true); v = Vector3.ZERO; look = h.yaw; yaw = look; tilt = -.16; pitch = 0; roll = 0; landed = true; off = false; power = 0; hold = null; trail = position; await get_tree().physics_frame; ground = under(); position.y = ground + CLEAR; trail = position
func ray(a: Vector3, b: Vector3) -> Dictionary: var q := PhysicsRayQueryParameters3D.create(a, b); q.exclude = [get_rid()]; return get_world_3d().direct_space_state.intersect_ray(q)
func under() -> float:
	var g := -999.0
	for o in [Vector3.ZERO, Vector3(.6, 0, 0), Vector3(-.6, 0, 0), Vector3(0, 0, .6), Vector3(0, 0, -.6)]: var r := ray(position + o + Vector3(0, .25, 0), position + o - Vector3(0, 80, 0)); if r: g = maxf(g, r.position.y)
	return g
static func ease_(r: float, dt: float) -> float: return 1.0 - exp(-r * dt)
func wind(t: float) -> Vector3: var p := position; var g := 1.0 + .6 * (sin(t * .8 + p.x * .02) * .6 + sin(t * 1.9 + p.z * .03 + 1) * .4); var a := .6 + .3 * sin(t * .11); var k := 3.5 * g * minf(1, .25 + p.y / 25); return Vector3(sin(a) * k, sin(t * 1.3 + p.x * .05) * .5 * g * minf(1, p.y / 10), cos(a) * k)
func step(f: float, r: float, up: float, dt: float, t: float) -> void:
	var top := 28.0 if sport else 14.0; var lean := deg_to_rad(48.0 if sport else 35.0); var climb := 10.0 if sport else 6.0; var sink := 8.0 if sport else 5.0; var drag := minf(.2, .55 * G * tan(lean) / top); var w := wind(t); hit = 0
	if off:
		power *= exp(-dt * 5); hold = null; yaw_v *= exp(-dt); if landed: v = Vector3.ZERO; pitch *= exp(-dt * 10); roll *= exp(-dt * 10); return
		v.x -= (v.x - w.x) * drag * dt; v.z -= (v.z - w.z) * drag * dt; v.y = maxf(minf(v.y, 0) - G * dt, -110); pitch = clampf(pitch + vp * dt, -1.2, 1.2); roll = clampf(roll + vr * dt, -1.2, 1.2); yaw += yaw_v * dt; travel(dt); if position.y <= ground + CLEAR + .01: position.y = maxf(position.y, ground + CLEAR); v = Vector3.ZERO; landed = true
		return
	if landed: power += ((1.0 if up > 0 else .22) - power) * ease_(4, dt); v = Vector3.ZERO; pitch *= exp(-dt * 10); roll *= exp(-dt * 10); vp = 0; vr = 0; if up > 0 and power > .7: landed = false; v.y = .5
	if landed: return
	var l := maxf(1, Vector2(f, r).length()); var idle := Vector2(f, r).length() < .05; var tx := (-sin(look) * f + cos(look) * r) / l * top; var tz := (-cos(look) * f - sin(look) * r) / l * top
	if not idle: hold = null
	elif hold == null and Vector2(v.x, v.z).length() < 1.2: hold = Vector2(position.x + v.x * .3, position.z + v.z * .3)
	if idle and hold != null: tx = clampf((hold.x - position.x) * .9, -2, 2); tz = clampf((hold.y - position.z) * .9, -2, 2)
	var a := Vector2((tx - v.x) * 2.0 + v.x * drag, (tz - v.z) * 2.0 + v.z * drag).limit_length(G * tan(lean)); var c := cos(yaw); var n := sin(yaw); var wp := -atan((-a.x * n - a.y * c) / G); var wr := -atan((a.x * c - a.y * n) / G)
	vp += ((wp - pitch) * 81 - vp * 12.96) * dt; vr += ((wr - roll) * 81 - vr * 12.96) * dt; pitch += vp * dt; roll += vr * dt; var ff := G * tan(clampf(-pitch, -1.1, 1.1)); var fr := G * tan(clampf(-roll, -1.1, 1.1)); v.x += (-n * ff + c * fr - (v.x - w.x) * drag) * dt; v.z += (-c * ff - n * fr - (v.z - w.z) * drag) * dt
	var ay := clampf(((up * climb if up > 0 else up * sink) - v.y) * 4, -9, 70.0 if v.y < -12 else 14.0); v.y += (ay + w.y) * dt; if position.y > 3000: v.y = minf(v.y, 0)
	yaw_v += (clampf(wrapf(look - yaw, -PI, PI) * 7, -deg_to_rad(170), deg_to_rad(170)) - yaw_v) * ease_(12, dt); yaw += yaw_v * dt; power += (clampf(.55 + ay * .03 + Vector2(ff, fr).length() * .025, .35, 1) - power) * ease_(10, dt); travel(dt)
	if position.y < ground + CLEAR: position.y = ground + CLEAR; var fall := -v.y; v.y = 0; if fall > 0 and up < 0 and Vector2(v.x, v.z).length() < 3: landed = true; hold = null
func travel(dt: float) -> void:
	var m := v * dt
	for i in 4:
		var k := move_and_collide(m); if k == null: break
		var n := k.get_normal(); var s := v.dot(n); m = k.get_remainder().slide(n)
		if s < 0: hit = maxf(hit, -s); var side := absf(n.y) < .7; v -= n * s * (1.0 + BOUNCE if side else 1.0); if side: hold = null; vp += (n.x * sin(yaw) + n.z * cos(yaw)) * s * .35; vr += (n.x * cos(yaw) - n.z * sin(yaw)) * s * .35
	ground = under()
func key(a: int, b := 0) -> float: return 1.0 if Input.is_physical_key_pressed(a) or b and Input.is_physical_key_pressed(b) else 0.0
func fly(dt: float, t: float) -> void:
	dt = minf(dt, .1); city.solids.around(position); var f := key(KEY_W) - key(KEY_S); var r := key(KEY_D) - key(KEY_A); var up := key(KEY_SPACE) - key(KEY_SHIFT); var y := key(KEY_Q, KEY_LEFT) - key(KEY_E, KEY_RIGHT); var ax := func(i): var q := Input.get_joy_axis(0, i); return 0.0 if absf(q) < .1 else q
	if Input.get_connected_joypads(): up = clampf(up - ax.call(1), -1, 1); y -= ax.call(0); r = clampf(r + ax.call(2), -1, 1); f = clampf(f - ax.call(3), -1, 1)
	if city.get("script_keys"): f = city.script_keys[0]; r = city.script_keys[1]; up = city.script_keys[2]
	swing += (y - swing) * ease_(10, dt); look += swing * 1.9 * dt; nod += (key(KEY_UP) - key(KEY_DOWN) - nod) * ease_(10, dt); tilt = clampf(tilt + nod * 1.1 * dt, -1.3, .5); var n := maxi(1, ceili(dt * 60)); for i in n: step(f, r, up, dt / n, t - dt + dt * (i + 1) / n); if hit > 1: shake = minf(1, shake + hit * .06)
	spin += power * 46 * dt; trail += (position - trail) * ease_(9, dt); shake *= exp(-dt * 6); bend += (roll * .18 - bend) * ease_(5, dt); rush = clampf(Vector2(v.x, v.z).length() / 28.0, 0, 1); var to := .2 * rush * rush * (3 - 2 * rush); pull += (to - pull) * ease_(2.2 if to > pull else 1.4, dt)
	var back := Vector3(sin(look) * cos(tilt), -sin(tilt), cos(look) * cos(tilt)); var at := trail + Vector3(0, .55, 0); var far := dist * (1 + pull); var q := ray(at, at + back * (far + .3)); var room := maxf(.4, at.distance_to(q.position) - .3) if q else far; open += (room - open) * (1.0 if room < open else ease_(4, dt))
	body.global_transform = Transform3D(Basis(Vector3.UP, yaw) * Basis(Vector3.RIGHT, pitch) * Basis(Vector3.BACK, roll), position); body.visible = not fpv; gimbal.visible = not fpv; gimbal.global_transform = Transform3D(Basis(Vector3.UP, yaw), position); for k in rotors: k[0].rotation.y = spin * k[1]
	var A := yaw if fpv else look; var p := tilt + sin(t * 57) * shake * .02; var fw := Vector3(-sin(A) * cos(p), sin(p), -cos(A) * cos(p)); var rt := Vector3(cos(A), 0, -sin(A)); var u := rt.cross(fw); var b := (0.0 if fpv else bend) + sin(t * 71) * shake * .03; var R := rt * cos(b) + u * sin(b); var U := u * cos(b) - rt * sin(b); var eye := position + Basis(Vector3.UP, yaw) * Vector3(0, -.27, -.75) if fpv else at - fw * open
	city.cam.global_transform = Transform3D(Basis(R, U, -fw), eye); city.cam.fov = (74.0 if fpv else 58.0) + rush * 16
func input(e: InputEvent) -> void:
	if e is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED: look -= e.screen_relative.x * .0026; tilt = clampf(tilt - e.screen_relative.y * .0022, -1.3, .5)
	if e is InputEventMouseButton and e.pressed:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP: dist = clampf(dist * .9, 2.6, 14)
		if e.button_index == MOUSE_BUTTON_WHEEL_DOWN: dist = clampf(dist * 1.1, 2.6, 14)
	if e is InputEventKey and e.pressed and not e.echo:
		if e.physical_keycode == KEY_F: sport = not sport
		if e.physical_keycode == KEY_C: fpv = not fpv
		if e.physical_keycode == KEY_R: restart()
		if e.physical_keycode == KEY_SPACE:
			var t := Time.get_ticks_msec()
			if off:
				off = false; landed = position.y < ground + CLEAR + .05; tap = -1e9
			elif t - tap < 320:
				off = true; tap = -1e9; vp += randf() - .5; vr += randf() - .5
			else: tap = t
func read() -> String: return "Power off, press Space to start" if off else "%s, %d km/h" % ["Sport" if sport else "Normal", roundi(v.length() * 3.6)]
