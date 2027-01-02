"""Regional width check. Build only the first course of wall triangles in
memory. The live trial measurements come separately from its packed meshes."""
import blocks as b, axes, numpy as np, shapely as sh, json
b.read()
# Same wall function and float precision used to emit the world.
rings,owners=sh.get_rings(sh.orient_polygons(b.fp),return_index=True)
xy,ring=sh.get_coordinates(rings,return_index=True)
ok=np.diff(ring)==0;idx=owners[ring[:-1][ok]]
assert len(set(idx))==len(b.fp)
base=np.array([q['base'] for q in b.rows])[idx,None]
pairs=np.stack([xy[:-1],xy[1:]],axis=1)[ok]
tri=b.wall(pairs,base-.25,base+2.5).astype('<f4')
walls=sh.linestrings(tri[::2,:2,:][:,:,[0,2]]*[.001,-.001])
answer=axes.wall_survey(walls,b.streets,b.kinds,sh.box(-8.05,-8.05,8.05,8.05))
print(answer)
(b.shots/'regional-widths.json').write_text(json.dumps(dict(walls=len(walls),buildings=len(b.fp),widths=answer),indent=2))

