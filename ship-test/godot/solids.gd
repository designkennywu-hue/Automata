extends Node3D
# Everything the drone can hit, made only near the drone, from the same list of solid things our engine uses.
const SOFT_TRUNK := {"leaf": .036, "pine": .041}
var city: Node3D; var from: PackedInt32Array; var list: PackedInt32Array; var kind: PackedByteArray; var shape_of: PackedInt32Array; var live := {}; var cells := {}; var queue := []; var cache := {}; var walls := []; var here := Vector2i(1 << 20, 0)
func _ready() -> void:
	from = city.bytes("solid_from.bin").to_int32_array(); list = city.bytes("solid_list.bin").to_int32_array(); kind = city.bytes("solid_kind.bin"); shape_of = city.bytes("inst_mesh.bin").to_int32_array()
	for s in city.J.soil: _add(int(s[1]), 8)
	for i in city.J.wide: _add(int(i), kind[int(i)])
	for b in city.J.barriers: # rails and kerbs beside the roads, some on a slope
		var y0: float = b[6]; var y1: float = b[7]; var s := BoxShape3D.new(); s.size = Vector3(b[4] * 2, maxf(.1, y1 - y0), b[5] * 2); walls.append([Vector3(b[0], (y0 + y1) / 2, b[1]), atan2(b[3], b[2]), s, null])
func _tris(mesh: int, sc: Vector3, trunk: float) -> PackedVector3Array:
	var m: Dictionary = city.J.meshes[mesh]; var v: PackedVector3Array = city.pos_all.slice(int(m.v) * 12, (int(m.v) + int(m.nv)) * 12).to_vector3_array(); var ix: PackedInt32Array = city.idx_all.slice(int(m.i) * 4, (int(m.i) + int(m.ni)) * 4).to_int32_array(); var o := PackedVector3Array()
	for i in range(0, ix.size(), 3):
		var a := v[ix[i]]; var b := v[ix[i + 1]]; var c := v[ix[i + 2]]
		if trunk > 0 and maxf(maxf(absf(a.x), absf(b.x)), maxf(maxf(absf(c.x), absf(a.z)), maxf(absf(b.z), absf(c.z)))) > trunk: continue
		o.append(a * sc); o.append(b * sc); o.append(c * sc)
	return o
func _add(id: int, k: int) -> void:
	var o := id * 12; var D: PackedFloat32Array = city.inst; var at := Vector3(D[o], D[o + 1], D[o + 2]); var w := D[o + 3]; var sc := Vector3(D[o + 4], D[o + 5], D[o + 6]); var f := int(D[o + 7]); var mesh := shape_of[id]; if mesh < 0 or f & 256: return
	var B := Basis(Vector3.UP, w); var name: String = city.J.meshes[mesh].name; var s: Shape3D
	if f & 1024:
		var p := int(w); var fine := f & 2048; var T := .024543693; var S := T / 16.0 if fine else T; var z0 := 128.0 if fine else 0.0; B = Basis(Vector3.UP, (p & 255) * T) * Basis(Vector3.RIGHT, (((p >> 8) & 255) - z0) * S) * Basis(Vector3.BACK, (((p >> 16) & 255) - z0) * S)
	elif f & 4194304: B = Basis(Vector3.UP, (int(w) & 1023) * .006135923)
	if name == "box": s = BoxShape3D.new(); s.size = sc.abs().max(Vector3.ONE * .01); at += B * Vector3(0, sc.y / 2, 0)
	else:
		var key := "%d|%.3f|%.3f|%.3f" % [mesh, sc.x, sc.y, sc.z]
		s = cache.get(key)
		if s == null:
			var t := _tris(mesh, sc, SOFT_TRUNK.get(name, 0.0))
			if t.is_empty(): return
			s = ConcavePolygonShape3D.new(); s.backface_collision = true; s.set_faces(t); cache[key] = s
	live[id] = _body(Transform3D(B, at), s)
func _body(t: Transform3D, s: Shape3D) -> StaticBody3D:
	var b := StaticBody3D.new(); var c := CollisionShape3D.new(); c.shape = s; b.add_child(c); b.transform = t; add_child(b); return b
func around(p: Vector3, all := false) -> void:
	var G: Dictionary = city.J.grid; var c := Vector2i(floori((p.x - G.X0) / G.C), floori((p.z - G.Z0) / G.C))
	if c != here:
		here = c
		for r in 3: # nearest squares first
			for i in range(-r, r + 1):
				for j in range(-r, r + 1):
					var q := c + Vector2i(i, j)
					if cells.has(q): continue
					cells[q] = 1
					if q.x < 0 or q.y < 0 or q.x >= G.NX or q.y >= G.NZ: continue
					var n: int = q.y * int(G.NX) + q.x
					for a in range(from[n], from[n + 1]): queue.append(list[a])
		for q in cells.keys():
			if absi(q.x - c.x) > 4 or absi(q.y - c.y) > 4: _leave(q, G)
		for w in walls:
			var near: bool = Vector2(w[0].x - p.x, w[0].z - p.z).length() < 90
			if near and w[3] == null and w[2].size.y < 4: w[3] = _body(Transform3D(Basis(Vector3.UP, w[1]), w[0]), w[2])
			elif not near and w[3] != null:
				w[3].queue_free()
				w[3] = null
	var t := Time.get_ticks_usec()
	while queue.size() and (all or Time.get_ticks_usec() - t < 1500):
		var id: int = queue.pop_back()
		if id >= 0 and not live.has(id): _add(id, kind[id])
func _leave(q: Vector2i, G: Dictionary) -> void:
	cells.erase(q); if q.x < 0 or q.y < 0 or q.x >= G.NX or q.y >= G.NZ: return
	var n: int = q.y * int(G.NX) + q.x
	for a in range(from[n], from[n + 1]):
		var id := list[a]
		if id < 0 or not live.has(id): continue
		var at: Vector3 = live[id].position
		if absf(at.x - city.scout.position.x) > 110 or absf(at.z - city.scout.position.z) > 110:
			live[id].queue_free()
			live.erase(id)
