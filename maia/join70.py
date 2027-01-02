"""Street survey cleanup. Remove redundant sides of tiny triangles outside the saved square."""
from layout70 import *
def rings(v):
 a=sh.get_parts(sh.polygonize(sh.get_parts(sh.union_all([g for c,g in surf(v)],grid_size=.000001))))
 return a[sh.contains(dense,sh.point_on_surface(a))]
def closeCorners(v):
 for turn in range(4):
  tiny=[g for g in rings(v)if g.area<.00035 and not g.intersects(W)]
  if not tiny:break
  edits=0
  for h in sorted(tiny,key=lambda h:h.area):
   # Each face has at least two ways around. Retire a single short side
   # between junctions, favouring secondary access over an older through road.
   a=surf(v);tree=sh.STRtree([g for c,g in a]);choices=[]
   for i in tree.query(h,predicate='dwithin',distance=.000002):
    c,g=a[i]
    if c not in ['lane','local']:continue
    js=tree.query(g,predicate='dwithin',distance=.000002)
    stops={0.,g.length}
    for j in js:
     if j==i:continue
     q=a[j][1]
     hits=sh.get_coordinates(g.intersection(q))
     for z in hits:stops.add(g.project(P(z)))
     for z in [P(q.coords[0]),P(q.coords[-1])]:
      if z.distance(g)<.000002:stops.add(g.project(z))
    s=sorted(stops)
    for l,b in zip(s,s[1:]):
     if b-l<.0001 or b-l>.115:continue
     bit=substring(g,l,b)
     if bit.distance(h)>.000003 or bit.intersects(W) or bit.intersection(r['sub']).length>.001:continue
     if bit.difference(h.boundary.buffer(.000005)).length>.00002:continue
     score=(b-l)*(.6 if c=='lane'else 1.)
     if g.length>1:score+=.12
     choices.append((score,c,g,l,b))
   if choices:
    _,c,g,l,b=min(choices,key=lambda x:x[0]);v[c].remove(g)
    if l>.00002:v[c].append(substring(g,0,l))
    if g.length-b>.00002:v[c].append(substring(g,b,g.length))
    edits+=1
  print('short sides taken out',edits)
  if not edits:break
def stationLinks(v):
 # Re-seat the footpath end at the current pavement. Station and bank anchors stay.
 a=sh.STRtree([g for c,g in surf(v)])
 hp=[]
 for g in paths[:8]:
  p=P(g.coords[-1]);q=nearest_points(p,a.geometries[a.nearest(p)])[1]
  hp.append(L([*g.coords,q.coords[0]])if p.distance(q)>.00001 else g)
 return hp+paths[8:]
def finish(v,e,n,tag='fit'):
 closeCorners(v)
 splitroads(v,[(census.pt(k),t)for k,t in e.items()])
 v,e,counts=tidy(v,e,[]);print('tidy',counts)
 merge(v,e,n)
 v,e,counts=tidy(v,e,[]);print(counts)
 tree=sh.STRtree([g for c,g in surf(v)])
 n=[(t,c,tree.geometries[i])for t,c,g in n for i in tree.query(g) if g.hausdorff_distance(tree.geometries[i])<.00004]
 save70(tag,(v,e,n))
 print(check(v,e,dense))
if __name__=='__main__':finish(*load70('city'))
