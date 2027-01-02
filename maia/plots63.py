"""Divide B71 street fronts in local tangent coordinates. Work in km."""
from survey63 import *
from shapely.geometry.polygon import orient
from shapely import Polygon
from collections import defaultdict
oldtown=112
widths=[26,8,12,14,18,13,14,13,31,12,24,16,10,23,15,17,35,11,9,13]
depths=[45,18,22,30,31,27,22,24,42,23,35,29,19,36,28,29,50,23,19,32]
def attach(p):
 p.units=np.r_[p.units,[p.wall]];p.names.append('Walled market');p.dtree=sh.STRtree(p.units)
 return p
def centres(p):
 result=[]
 # Pick a reachable focus around the most interior point. Prefer street meetings.
 links=sh.node(sh.MultiLineString(p.st.tolist()))
 xy0,cnt=np.unique(np.round(sh.get_coordinates(sh.get_parts(links)),6),axis=0,return_counts=True)
 nodes=sh.points(xy0[cnt>=3]);tree=sh.STRtree(nodes)
 for i,g in enumerate(p.units):
  if g.is_empty:continue
  m=sh.maximum_inscribed_circle(g,tolerance=.002);u=P(m.coords[0])
  v=nodes[tree.query(g,predicate='contains')]
  if i==1:u=P(p.z['centre'])
  if i==112:u=P(p.z['town'])
  picks=p.stree.query(g,predicate='intersects')
  if len(v):
   s=v[np.argmin(sh.distance(u,v))];k=p.stree.nearest(s)
  elif len(picks):
   k=min(picks,key=lambda j:u.distance(p.st[j].intersection(g)));s=nearest_points(u,p.st[k].intersection(g))[1]
  else:k=p.stree.nearest(u);s=nearest_points(u,p.st[k])[1]
  result.append(dict(id=i,name=p.names[i],focus=pt(s).tolist(),street=int(k),reachM=round(s.distance(g)*1000,1),area=round(1e6*g.area),origin=p.z['history'][i]['reason']if i<112 else 'Trading town above a tributary crossing'))
 return result
def rowcarve(t,idx,tree,zone,gen):
 block=orient(t,1);x=zone
 w=(widths[x] if x<20 else 8 if x==112 else 18 if x>=66 else 15.2)/1000
 depth=(depths[x] if x<20 else 21 if x==112 else 36 if x>=66 else 32)/1000
 street=tree.geometries
 d=block.exterior.simplify(.00165);ends=np.array(d.coords)
 diff=np.diff(ends,axis=0);span=np.linalg.norm(diff,axis=1)
 points0=sh.points((ends[1:]+ends[:-1])/2)
 pids=tree.nearest(points0);near=sh.distance(street[pids],points0)
 todo=np.where((near<.0145)&(span>.0055))[0];rank=todo[np.argsort(-span[todo])]
 candidates=[];used=[];rest=block
 for j in rank:
  l=span[j];ax=diff[j]/l;normal=np.array([-ax[1],ax[0]])
  c=ends[j];mid=c+ax*l*.5;road=street[pids[j]]
  v=pt(nearest_points(road,P(mid))[0])-mid
  if np.dot(v,normal)>-near[j]*.78:continue
  front=mid+normal*.003
  if not block.covers(P(front)):continue
  cut=L([mid+normal*.001,mid+normal*depth*2.25]).intersection(block)
  reaches=[g for g in sh.get_parts(cut)if g.distance(P(front))<.0001]
  if not reaches:continue
  g=reaches[0];d0=g.length+.001
  back=P(g.coords[-1])
  half=back.distance(street[tree.nearest(back)])<.014 and d0>depth*1.1
  reach=max(.008,min(d0/2 if half else d0+.002,depth*gen.uniform(.94,1.23)))
  l0=c-normal*.004;tip=c+normal*reach
  band=Polygon([l0,l0+ax*l,tip+ax*l,tip])
  avail=rest.intersection(band).buffer(0)
  if avail.area<.000055:continue
  n=max(1,round(l/(w*gen.uniform(.84,1.22))))
  shares=gen.uniform(.74,1.28,n)
  if n>2:shares[[0,-1]]*=1.17
  gaps=np.r_[0,np.cumsum(shares)*l/shares.sum()]
  edges=np.array([l0+ax*y for y in gaps])
  backs=edges+normal*(reach+.004)
  boxes=sh.polygons(np.stack([edges[:-1],edges[1:],backs[1:],backs[:-1]],axis=1))
  claim=[]
  for jj,slab in enumerate(sh.intersection(boxes,avail)):
   ff=L([edges[jj]+normal*.006,edges[jj+1]+normal*.006])
   if slab.area<.000049:continue
   for lot in poly(slab,49):
    a=lot.intersection(ff)
    if a.length<.0035:continue
    door=a.interpolate(.5,normalized=True)
    b=nearest_points(road,door)[0]
    if door.distance(b)>.017:continue
    link=L([door,b]);frontage=link.intersection(lot)
    if frontage.is_empty or lot.minimum_rotated_rectangle.area>lot.area*2:continue
    gate=nearest_points(b,frontage)[1]
    if gate.distance(b)<.001:continue
    candidates.append((lot,[idx,x,int(pids[j]),*pt(gate),round(float(np.arctan2(ax[1],ax[0])),6),round(a.length*1000,2),round(reach*1000,2),int(jj==0 or jj==n-1)]))
    claim.append(lot)
  if claim:
   rest=sh.difference(rest,sh.union_all(claim,grid_size=1e-8).buffer(0),grid_size=1e-8).buffer(0)
   if rest.area<.00006:break
 return candidates
def make():
 p=attach(init());c=centres(p);write(out/'centres.json',c)
 print('centres',len(c),[a['name']for a in c if a['reachM']>1],flush=True)
 rng=np.random.default_rng(63134);pr=[];rows=[];open0=[]
 ids=p.dtree.nearest(sh.point_on_surface(p.blocks))
 for i,g in enumerate(p.blocks):
  if i%300==0:print(i,len(rows),flush=True)
  picked=rowcarve(g,i,p.stree,int(ids[i]),rng)
  if picked:
   for h,meta in picked:pr.append(h);rows.append(meta)
   rear=sh.difference(g,uni([v[0] for v in picked]).buffer(0),grid_size=1e-7).buffer(0)
  else:rear=g
  for u in poly(rear,6):open0.append((i,u))
 print('plots',len(pr),round(sum(sh.area(pr)),2),'back',round(sum(u.area for i,u in open0),2))
 (cache/'front63').write_bytes(pickle.dumps((pr,rows,open0)))
if __name__=='__main__':make()
