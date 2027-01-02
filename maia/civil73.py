"""Road structures. Keep alignments and charted stations. Trim the
intersecting decks only at planned merges and street terminals."""
import streets73 as s, surface73 as surf, region73 as r, blocks as b
from streets73 import np,sh,box,Polygon,Point,LineString,substring,defaultdict,Path,time
import json,fit73 as f
def prepare(src,original=False):
 global masks,maskTree,profiles,width,ribbons,trim,cutters,cutTree,galleries,bridge,banks
 masks=[]
 for file in sorted(src.glob('*.npz')):
  with np.load(file)as data:masks.append(sh.from_wkb(data['full'].tobytes()))
 maskTree=sh.STRtree(masks)
 profiles=[np.array(v).T for v in b.z['motorProfiles']['profiles']+b.z['railProfiles']['grades']]
 f.read(original=original);f.apply()
 for i,(d,z)in enumerate(f.profiles):profiles[i]=[d*.001,z]
 width=np.array([.0055]*4+[.003]*48+[.006]*3)
 ribbons=[g.buffer(w,cap_style='flat',join_style='mitre',mitre_limit=1.5)for g,w in zip(s.high,width)]
 ribbons[:52]=f.surfaces.copy()
 trim=defaultdict(list)
 for i,j,x,y,k,*_ in s.events:
  if k not in ('merge','terminal','signal'):continue
  mid=Point(x*1.15,y*1.15)
  # Only the overlap containing this junction belongs to the shared face.
  if k=='merge':
   other=ribbons[j]
   u=s.high[i]
   mid=Point(u.coords[0] if u.project(mid)<u.length*.5 else u.coords[-1])
  else:other=reserve(mid.buffer(.07))
  p=b.pieces(ribbons[i].intersection(other))
  p=s.join(p[sh.distance(p,mid)<.0001])
  if p.is_empty:continue
  ribbons[i]=s.poly(ribbons[i].difference(p))
  trim[i].append((j if k=='merge' else -1,p))
 # Only the pedestrian galleries require a plan cut. Ramps and rail
 # are intersected with the final graded ground in earth73.excavate.
 cutters=[];banks=[]
 galleries=[]
 for q in s.closed.values():
  g=b.streets[q['street']];lo,hi=[e['at']*1.15 for e in q['ends']]
  axis=substring(g,lo,hi)
  rg=axis.buffer(.002,cap_style='flat',join_style='mitre')
  rg=s.poly(rg.difference(reserve(rg)))
  galleries.append((q,axis,rg))
  cutters.append(rg)
 cutTree=sh.STRtree(cutters)
 bridge=s.wet.buffer(.009,quad_segs=2)
def reserve(g):
 return s.join([masks[i].intersection(g) for i in maskTree.query(g,predicate='intersects')])
def grade(i,xy):
 g=s.high[i];d=sh.line_locate_point(g,sh.points(xy))
 x,y=profiles[i]
 h=np.interp(d,x,y)
 if i in f.ends:
  row=f.ends[i]
  u=(d if row['start']else g.length-d)*1000
  correction=np.clip((row['flat']+20-u)/20,0,1)
  near=correction>0
  if near.any():
   on=sh.get_coordinates(sh.line_interpolate_point(g,d[near]))
   h[near]+=correction[near]*(b.level(xy[near],1)-b.level(on,1))
   flat=u<=row['flat']
   if flat.any():h[flat]=b.level(xy[flat],1)
 if i>=52:
  for k,diff in zip(x[1:-1],np.diff(np.diff(y)/np.diff(x))):
   h+=diff*np.maximum(0,.092-abs(d-k))**2/.368
  # At rail/road controls the B64 solver used the gridded centre height.
  for a,j,u,v,role,_,stage,*rest in s.events:
   if role!='rail' or j!=i-52:continue
   chain=g.project(Point(u*1.15,v*1.15))
   nominal=np.interp(chain,x,y)+sum(slope*max(0,.092-abs(chain-k))**2/.368 for k,slope in zip(x[1:-1],np.diff(np.diff(y)/np.diff(x))))
   h+=(stage-nominal)*np.clip(1-abs(d-chain)/.03,0,1)
 return h
def at(i,xy):
 h=grade(i,xy)
 if i not in trim:return h
 for j,p in trim[i]:
  dist=sh.distance(p,sh.points(xy))
  if j<0:continue
  length=.001
  keep=dist<length
  if not keep.any():continue
  target=grade(j,xy[keep]) if j>=0 else b.level(xy[keep],1)
  h[keep]+=np.clip(1-dist[keep]/length,0,1)*(target-h[keep])
 return h
def floor_gallery(q,axis,xy):
 d=sh.line_locate_point(axis,sh.points(xy))
 f=np.full(len(d),q['gallery'])
 for u in [d,axis.length-d]:
  sel=u<.026
  f[sel]+=(b.level(xy[sel],1)-f[sel])*np.clip((.026-u[sel])/.009,0,1)
 return f
def tess(g,step=.008):
 if g.is_empty:return np.empty((0,3,2))
 # Clip at every height break along a regular grid. Intersect only
 # squares within the profile's envelope, even for a long diagonal.
 m=sh.get_coordinates(sh.segmentize(g.boundary,step*.6))
 ix=np.floor(m/step).astype(int)
 q=np.unique((ix[:,None,:]+np.indices((3,3)).reshape(2,-1).T-1).reshape(-1,2),axis=0)*step
 cells=sh.box(*q.T,*(q+step).T)
 # Include interior cells on the wide bridge approaches.
 if step<.007 or g.area>.0008 and g.area/g.length>step*.55:
  a,c,u,v=g.bounds
  if (v-c)*(u-a)<1:
   p=np.mgrid[np.floor(a/step):np.ceil(u/step),np.floor(c/step):np.ceil(v/step)].reshape(2,-1)*step
   cells=sh.box(*p,*(p+step))
 return surf.cut(g,cells,sh.STRtree(cells))
def border(t):
 q=np.round(t,9)
 edges=np.stack([q,np.roll(q,-1,axis=1)],2).reshape(-1,2,2)
 order=(edges[:,0,0]>edges[:,1,0])|((edges[:,0,0]==edges[:,1,0])&(edges[:,0,1]>edges[:,1,1]))
 pairs=edges.copy();pairs[order]=pairs[order,::-1]
 _,ix,count=np.unique(pairs.reshape(-1,4),axis=0,return_index=True,return_counts=True)
 return edges[ix[count==1]]
def thickness(name,p,depth):
 if name=='ramp42':
  d=f.fit[42].length-f.project(f.fit[42],p*1000)
  return .52+.10*np.clip(np.maximum((101.-d)/26.,(d-174.)/26.),0,1)
 if name!='rail52':return np.full(len(p),depth)
 # Shallow box section on the two ramp crossings at the west junction.
 offset=np.full(len(p),10.)
 for _,j,x,y,role,above,below,*_ in s.events:
  if role=='rail'and j==0 and above<below:
   offset=np.minimum(offset,np.linalg.norm(p-[x*1.15,y*1.15],axis=1))
 return .68+1.12*np.clip((offset-.035)/.018,0,1)
def extrude(result,name,t,h,depth,abut=None):
 if not len(t):return
 top=b.xyz(t,h(t.reshape(-1,2)).reshape(-1,3))
 r.emit(result,name,top)
 if not depth:return
 e=border(t);ht=h(e.reshape(-1,2)).reshape(-1,2)
 base=ht-thickness(name,e.reshape(-1,2),depth).reshape(-1,2)
 if abut is not None:
  close=sh.distance(abut,sh.points(e.mean(axis=1)))<1.e-6
  base[close]=np.minimum(base[close],b.level(e[close]).reshape(-1,2)-.4)
 r.emit(result,'deck',b.wall(e,base,ht))
 low=top.copy();low[:,:,1]-=thickness(name,t.reshape(-1,2),depth).reshape(-1,3)
 r.emit(result,'under'+name,low[:,::-1])
def spans(result):
 # Build only the underside and the edge band. The carriageway, walking
 # courses and tram are already a single continuous top over the river.
 pieces=[]
 for m in masks:
  if m.intersects(bridge):pieces.append(s.poly(m.intersection(bridge)))
 for g in b.pieces(s.join(pieces)):
  if g.area<1e-10:continue
  t=tess(g,.0115)
  if not len(t):continue
  z=b.level(t,1).reshape(-1,3)
  r.emit(result,'underbridge',b.xyz(t,z-1.12)[:,::-1])
  e=border(t)
  h=b.level(e,1).reshape(-1,2)
  distance=sh.distance(s.wet,sh.points(e.reshape(-1,2))).reshape(-1,2)
  # Solid abutments where the banks are dry. Cover the full vertical
  # interval, including where soil stands higher than the street.
  base=h-1.12
  ground=b.level(e).reshape(-1,2)
  dry=distance>.0001
  base[dry]=np.minimum(base[dry],ground[dry]-.45)
  r.emit(result,'deck',b.wall(e,base,h))
 # Rectangular supports at regular stations, except where they would
 # obstruct water, a street, a building or another structure.
 obstacles=sh.STRtree(np.r_[s.high,b.fp])
 for i,g in enumerate(s.high):
  d=np.arange(.018,g.length,.036);p=sh.line_interpolate_point(g,d)
  if not len(p):continue
  a,j=obstacles.query(p,predicate='dwithin',distance=.009)
  hit=maskTree.query(p,predicate='dwithin',distance=.004)[0]
  skip=np.unique(np.r_[a[j!=i],hit,np.flatnonzero(sh.dwithin(s.wet,p,.002))])
  if i==42:supports=np.delete(d,skip)
  p=np.delete(p,skip)
  if not len(p):continue
  xy=sh.get_coordinates(p);h=at(i,xy);ground=b.level(xy)
  ok=h-ground>2.2
  if i==42:
   stations=np.sort((g.length-supports[ok])*1000)
   intervals=np.r_[0.,stations,g.length*1000]
   gaps=np.diff(intervals)
   idx=np.argmax(np.where((intervals[:-1]<174)&(intervals[1:]>101),gaps,-1.))
   (r.out/'supports42.json').write_text(json.dumps(dict(stationsM=stations.tolist(),unsupportedM=gaps[idx],limitsM=intervals[idx:idx+2].tolist()),indent=2))
  if not ok.any():continue
  xy=xy[ok];h=h[ok];ground=ground[ok]
  poly=sh.box(*(xy-.00085).T,*(xy+.00085).T)
  e=b.sides(poly)
  r.emit(result,'deck',b.wall(e,np.repeat(ground-1,4)[:,None],np.repeat(h-.5,4)[:,None]))
def blend(world):
 # All vertices that share a position must receive the same grade.
 # Taper to the survey outside the lip and leave the river bed alone.
 edges=np.concatenate([b.sides(g)for g in masks])
 # Tile cuts are interior to the reservation and have no visible side.
 tree=sh.STRtree(sh.linestrings(edges))
 shore=sh.STRtree(sh.linestrings(b.sides(s.wet)))
 for name,t in world.items():
  if not name.startswith(('soil_','clay_')):continue
  a=t.reshape(-1,3)
  xy,inv=np.unique(a[:,[0,2]],axis=0,return_inverse=True)
  xy=xy*[.001,-.001]
  points=sh.points(xy)
  (k,j),d=tree.query_nearest(points,all_matches=False,max_distance=.020,return_distance=True)
  if not len(k):continue
  near=np.full(len(xy),.04)
  (u,_),dist=shore.query_nearest(points,all_matches=False,max_distance=.025,return_distance=True)
  near[u]=dist
  # Vertices under a span stay on the bank, including the open water's edge.
  f=np.zeros(len(xy))
  f[k]=np.clip((.020-d)/.015,0,1)*np.clip((near[k]-.002)/.007,0,1)
  ix=np.flatnonzero(f>0)
  if not len(ix):continue
  earth=b.level(xy[ix]);z=earth+f[ix]*(b.level(xy[ix],1)-earth)
  new=np.zeros(len(xy));new[ix]=z
  sel=f[inv]>0
  a[sel,1]=new[inv[sel]]
def beam(i):
 g=f.fit[i]
 if i in f.widths:d,l,w=f.widths[i]
 else:d=f.profiles[i][0];l=w=np.full_like(d,3.)
 if i==42 and r.out.name=='B74':
  # Split the steel taper at the design stations. Otherwise the panel
  # spanning 200 m interpolates a shallower underside at the break.
  stations=np.unique(np.r_[d,g.length-np.array([75.,101.,174.,200.])])
  l,w=np.interp(stations,d,l),np.interp(stations,d,w)
  d=stations
 p=f.station(g,d);n=f.normal(g,d)
 strips=[]
 for u,v in [(p+n*l[:,None],p),(p,p-n*w[:,None])]:
  # Left edge first, counter-clockwise top in the east/north drawing.
  strips.append(np.stack([u[:-1],v[:-1],v[1:],u[1:]],axis=1))
 panels=np.concatenate(strips)*.001
 out=[]
 if i in trim:
  clip=s.join([region for j,region in trim[i]]);sh.prepare(clip)
  q=sh.polygons(panels)
  hit=sh.intersects(clip,q)
  if hit.any():
   out.append(r.triangles(sh.difference(sh.make_valid(q[hit]),clip)))
  panels=panels[~hit]
 t=panels[:,[0,1,2,0,2,3]].reshape(-1,3,2)
 area=f.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
 t=t[area>1.e-13]
 out.append(t)
 result=np.concatenate(out)
 if r.out.name=='B74':
  # A clipped tip thinner than one float32 unit can reverse only
  # on packing. Keep the outward boundary of the surviving faces.
  q=(result*1000).astype('f4').astype(float)
  area=f.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])
  if np.any(area<=0):
   w=q[area<=0];span=np.linalg.norm(w-np.roll(w,1,1),axis=2).max(1)
   assert np.max(abs(area[area<=0])/span.clip(1.e-8))<.001
  result=result[area>0]
 return result
def divider(result):
 for i,g in f.dividers:
  e=b.sides(g)
  if not len(e):continue
  h=grade(i,e.reshape(-1,2)).reshape(-1,2)
  r.emit(result,'deck',b.wall(e,h-.2,h+.64))
  t=b.tri(g);r.emit(result,'deck',b.xyz(t,.64+grade(i,t.reshape(-1,2)).reshape(-1,3)))
def civil():
 result=defaultdict(list)
 for i,g in enumerate(ribbons):
  name=('motor'if i<4 else 'ramp' if i<52 else 'rail')+str(i)
  depth=1.8 if i>=52 else (.62 if i<4 or i==42 or i in f.inside else 1.0)
  t=tess(g) if i>=52 else beam(i);extrude(result,name,t,lambda p:at(i,p),depth)
 # Ground edges above the deck use the actual final cut lip. There is
 # no bank strip across the exposed side wall or underside of a deck.
 for q,axis,g in galleries:
  t=tess(g,.001)
  h=lambda p:floor_gallery(q,axis,p)
  extrude(result,'gallery',t,h,0)
  e=border(t)
  e=e[sh.distance(axis,sh.points(e.mean(1)))>.00195]
  if len(e):
   a=h(e.reshape(-1,2)).reshape(-1,2);v=b.level(e).reshape(-1,2)
   walls=b.wall(e,np.minimum(a,v-.3),np.maximum(a,v+.05))
   r.emit(result,'bank',walls);r.emit(result,'bank',walls[:,::-1])
 spans(result);divider(result)
 return r.seal(result)
def carve(land):
 # Tile by the original B77 cells, preserving every unaffected triangle.
 result=defaultdict(list)
 for name,t in land.items():
  mat,k=name.split('_')
  if mat not in ('soil','clay'):
   result[name].append(t);continue
  i,j=divmod(int(k),100);i-=50;j=49-j
  rect=box(i*1.15,j*1.15,(i+1)*1.15,(j+1)*1.15)
  ids=maskTree.query(rect,predicate='intersects')
  road=s.join([masks[n]for n in ids])
  cuts=s.join(cutTree.geometries[cutTree.query(rect,predicate='intersects')])
  if road.is_empty and cuts.is_empty:
   result[name].append(t);continue
  # Preserve the banks and water under the crossing, including the
  # 9 m approach. The bridge abutments close its two ends below.
  deck=Polygon()
  if bridge.intersects(rect)and not road.is_empty:
   deck=s.poly(road.intersection(bridge))
  dry_road=s.poly(road.difference(deck));sh.prepare(dry_road)
  cutter=s.poly(dry_road.union(cuts))
  if cutter.is_empty:result[name].append(t);continue
  # Clip groups of five cells to avoid intersecting each triangle with
  # street rings that may be a kilometre away.
  p=t[:,:,[0,2]].astype(float)*[.001,-.001]
  code=np.floor(p.mean(1)/.115).astype(int)
  tag=code[:,0]*1000+code[:,1]
  perm=tag.argsort();_,start=np.unique(tag[perm],return_index=True)
  for group in np.split(perm,start[1:]):
   u=p[group];x,y=code[group[0]]*.115
   window=box(x-.001,y-.001,x+.116,y+.116)
   if not cutter.intersects(window):result[name].append(t[group]);continue
   try:shape=s.poly(sh.clip_by_rect(cutter,*window.bounds))
   except sh.errors.GEOSException:shape=s.poly(cutter.intersection(window))
   if shape.is_empty:result[name].append(t[group]);continue
   tris=sh.polygons(u);sh.prepare(shape)
   change=sh.intersects(shape,tris)
   result[name].append(t[group[~change]])
   if not change.any():continue
   clipped=r.triangles(sh.difference(tris[change],shape))
   if not len(clipped):continue
   xy=clipped.reshape(-1,2)
   h=b.level(xy);points=sh.points(xy)
   on=sh.dwithin(dry_road,points,1.e-8)
   h[on]=b.level(xy[on],1)
   if s.wet.intersects(window):
    wet=sh.dwithin(s.wet,points,.000001)
    h[wet]=b.level(xy[wet],3)
   result[name].append(b.xyz(clipped,h.reshape(-1,3)).astype('f4'))
 return r.seal(result)
if __name__=='__main__':
 import sys
 dst=Path(sys.argv[1]);s.read();prepare(dst/'roads')
 start=time.time()
 print('prepared',len(banks),flush=True)
 m=civil();np.savez(dst/'structures.npz',**m)
 print('structures',sum(map(len,m.values())),time.time()-start,flush=True)
 land,_=r.load(dst/'checked-land.bin.gz')
 v=carve(land);blend(v);np.savez(dst/'carved.npz',**v)
 print('terrain',sum(map(len,v.values())),time.time()-start,flush=True)
