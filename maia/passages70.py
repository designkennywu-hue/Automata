"""Small through passages at real block depths in the six study districts."""
from part70 import *
from window70 import centres
def small(v,e,n):
 # Two of the courts behind the track face share a single service lane.
 for group in combs(v):
  mouth=P(group['mouths'][1]);g=next(h for h in v['lane'] if h.distance(mouth)<.00001 and key(P(h.coords[-1]))in e)
  v['lane'].remove(g);e.pop(key(P(g.coords[-1])))
  if group['size']>3:
   mouth=P(group['mouths'][2])
   g=next(h for h in v['lane'] if h.distance(mouth)<.00001 and key(P(h.coords[-1]))in e)
   v['lane'].remove(g);e.pop(key(P(g.coords[-1])))
 # Place one alley between two side streets of the block, parallel to its short face.
 a=surf(v);gs=[g for c,g in a]
 tree=sh.STRtree(gs);net=census.graph(a)
 nodes=cKDTree(np.array(list(net))/1e6);extra=[];ops=[]
 flist=rings(v);block=sh.STRtree(flist)
 no=join([W,prohibit,pit,r['sub'],*[polygon(t) for _,t in squares]])
 sh.prepare(no)
 for i in [18,3,7,12,14,8]:
  d=sixData[names69[i]];q=P(centres[i]);choice=[];target=d['range'][0]
  arr=r['ds'][i]
  for k in block.query(arr):
   h=flist[k]
   if h.area<.0024 or h.area>.03 or not arr.contains(h.representative_point()) or h.distance(q)>.56 or len(h.interiors):continue
   ring=h.exterior;points=sh.get_coordinates(h.simplify(.004).exterior)
   for b,t in zip(points,points[1:]):
    w=np.linalg.norm(b-t)
    if w<.025 or w>.086:continue
    s=ring.project(P(b));z=ring.project(P(t))
    if s>z and z>.00001:s,z=z,s
    # Ring follows its own winding. Cut to the two neighbouring sides.
    if (z-s)%ring.length>w*1.4:continue
    for depth in [max(.023,min(.043,target*1e-6/w)),.028,.035]:
     p0=ring.interpolate((s-depth)%ring.length);p1=ring.interpolate((z+depth)%ring.length);l=L([p0,p1])
     u=(pair(p1)-pair(p0))/max(l.length,1e-8)
     if l.length<.023 or abs(u@(t-b)/w)<.86 or not h.buffer(.000004).covers(l)or no.intersects(l):continue
     js=[tree.nearest(p)for p in [p0,p1]]
     if any(a[j][0]in ['collector','avenue']for j in js):continue
     if any(p.distance(gs[j])>.000003 or abs(vec(gs[j],gs[j].project(p))@u)>.45 for p,j in zip([p0,p1],js)):continue
     if nodes.query(sh.get_coordinates(l))[0].min()<.016:continue
     core=substring(l,.008,l.length-.008)
     candidates=tree.query(l,predicate='dwithin',distance=.021)
     if any(core.distance(gs[j])<.019 for j in candidates if j not in js):continue
     area0=sh.Polygon([p0.coords[0],b,t,p1.coords[0]]).area*1e6
     if not 650<area0<target*1.36 or h.area*1e6-area0<1250:continue
     score=abs(np.log(area0/target))+.2*q.distance(l)
     choice.append((score,k,l,area0))
  used=set()
  for _,k,l,ar in sorted(choice,key=lambda x:x[0]):
   if k in used or any(l.distance(u)<.062 for u in extra):continue
   v['lane'].append(l);extra.append(l);used.add(k);ops.append((i,round(ar),l))
   if len(used)>={18:5,3:6,7:6,12:3,14:3,8:4}[i]:break
  print('passages',names69[i],len(used),flush=True)
 save70('passages',ops)
 splitroads(v,[(census.pt(k),t)for k,t in e.items()])
 # Match surviving names to the drawing after splitting. Do not export a retired line.
 tree=sh.STRtree([g for c,g in surf(v)])
 n=[(t,c,tree.geometries[j])for t,c,g in n for j in tree.query(g.buffer(.0001))if tree.geometries[j].hausdorff_distance(g)<.00004]
 return v,e,n
if __name__=='__main__':
 a=small(*load70('trade'));save70('joined',a);report2(a)
