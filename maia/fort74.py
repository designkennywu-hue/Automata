"""Plain blocks for the approved stair, gallery, two landings and lift."""
from pack74 import *
from earth73 import delta
from shapely.geometry import Polygon
def frame():
 global gate,v,n,L,base,top,door
 q=b.rows[41849];gate=np.array(q['gate'])*1000;door=np.array(q['door'])*1000
 L=np.linalg.norm(door-gate);v=(door-gate)/L;n=v[::-1]*[1,-1]
 top=q['base'];base=319.07
def xy(d,x):return gate+v*d+n*x
def rect(a,c,l,h):return Polygon([xy(a,l),xy(a,h),xy(c,h),xy(c,l)])
def cut(t,shape):
 # Split only triangles that intersect the mouth or shaft. Interpolate
 # every new corner on its original plane and return its exact cut edge.
 p=t[:,:,[0,2]].astype(float)*[1,-1]
 lo=np.array(shape.bounds[:2]);hi=np.array(shape.bounds[2:])
 ix=np.flatnonzero(((p.max(1)>=lo)&(p.min(1)<=hi)).all(1))
 if not len(ix):return t,[]
 src=sh.polygons(p[ix]);ok=sh.intersects(src,shape);src=src[ok];ix=ix[ok]
 if not len(ix):return t,[]
 parts,u=sh.get_parts(sh.difference(src,shape),return_index=True)
 sel=(sh.get_type_id(parts)==3)&(sh.area(parts)>1e-8)
 pieces,k=sh.get_parts(sh.constrained_delaunay_triangles(parts[sel]),return_index=True)
 a=sh.get_coordinates(sh.orient_polygons(pieces)).reshape(-1,4,2)[:,:3]
 q=np.zeros((len(k),3,3));q[:,:,[0,2]]=a*[1,-1]
 q[:,:,1]=-delta(t[ix[u[sel][k]]].astype(float),q)
 e=np.stack([q,np.roll(q,1,1)],2).reshape(-1,2,3)
 test=sh.dwithin(shape.boundary,sh.points(e.mean(1)[:,[0,2]]*[1,-1]),1.e-6)
 return np.concatenate([np.delete(t,ix,axis=0),q.astype('f4')]),e[test]
def generate(dst):
 b.read();frame()
 meta,data=raw(dst/'built.bin.gz');blobs=[]
 start=25.55;mouth=67.;rear=L-5.1;shaft=rear-4.8
 x0=.15;x1=4.35;left=-3.35;right=-.25;roof=base+3.65
 land=rect(start,30,left,x1)
 trench=sh.union_all([land,rect(30,mouth,x0,x1)])
 hole=rect(shaft,rear,x0,x1);opening=sh.union_all([trench,hole]);edges=[]
 mesh=defaultdict(list)
 pos=0;rows=meta['meshes'];meta['meshes']=[];st=meta['stats']
 for name,nv,ni,parts in rows:
  a=pos;pos+=nv*24+ni*4
  pts=np.frombuffer(data,'<f4',nv*6,a).reshape(-1,6)
  if not name.startswith('ground_') or not sh.box(pts[:,0].min(),-pts[:,2].max(),pts[:,0].max(),-pts[:,2].min()).intersects(opening):
   blobs.append(memoryview(data)[a:pos]);meta['meshes'].append([name,nv,ni,parts]);continue
  ids=np.frombuffer(data,'<u4',ni,a+nv*24).reshape(-1,3)
  vertices=[];indices=[];count=0;records=[];offset=0
  for src,size in parts:
   tri=pts[ids[offset:offset+size]];offset+=size
   if src in ('soil','clay'):
    t,e=cut(tri[:,:,:3],opening)
    edges.extend(e)
    rgb=tri[0,0,3:]
    tri=np.concatenate([t,np.broadcast_to(rgb,t.shape)],axis=2)
    st['byKind'][src]+=len(tri)-size
   rawp=tri.reshape(-1,6).copy()
   _,keep,inv=np.unique(rawp.view('V24').reshape(-1),return_index=True,return_inverse=True)
   vertices.append(rawp[keep]);indices.append(inv.astype('<u4')+count)
   records.append([src,len(tri)]);count+=len(keep)
  a=np.concatenate(vertices);c=np.concatenate(indices);blobs.extend([a,c])
  meta['meshes'].append([name,len(a),len(c),records])
 assert pos==len(data) and len(edges)>0
 def flat(key,g,h,under=False):
  t=b.xyz(b.tri(g)*.001,h);mesh[key].append(t[:,::-1] if under else t)
 def face(key,p,q,z,h,both=True):
  a=b.wall(np.array([[p,q]])*.001,z,h)
  mesh[key].append(a)
  if both:mesh[key].append(a[:,::-1])
 def box(key,g,z,h):
  mesh[key].append(b.wall(b.sides(g)*.001,z,h));flat(key,g,h);flat(key,g,z,True)
 # Rock cut. The only missing side is the through opening below the lintel.
 for e in edges:
  p,q=e[:,[0,2]]*[1,-1];a=(p+q)/2-gate;along=a@v;across=a@n
  h=e[:,1]
  if along>shaft-.01:continue
  z=roof if abs(along-mouth)<.002 else base
  if abs(along-start)<.002 and max(abs(h-z))<.15:pass
  face('retaining',p,q,z,h)
 flat('landing',land,base)
 flat('tunnel',rect(30,shaft,x0,x1),base)
 flat('tunnel',rect(mouth,shaft,x0,x1),roof,True)
 for side in [x0,x1]:face('tunnel',xy(mouth,side),xy(shaft,side),base,roof)
 # Unobstructed shaft and cab. The lower door faces the tunnel, and the
 # upper opening faces the fort. The cab stays below for this batch.
 for side in [x0,x1]:face('shaft',xy(shaft,side),xy(rear,side),base,top+3.35)
 face('shaft',xy(shaft,x0),xy(shaft,x1),roof,top+3.35)
 face('shaft',xy(rear,x1),xy(rear,x0),base,top)
 box('shaft',hole,top+3.35,top+3.57)
 flat('cab',hole,base);flat('cab',hole,base+3.12,True)
 for side in [x0+.18,x1-.18]:face('cab',xy(shaft,side),xy(rear,side),base,base+3.12)
 face('cab',xy(rear-.16,x0+.18),xy(rear-.16,x1-.18),base,base+3.12)
 box('upper',rect(rear,L-.002,left,x1),top-.48,top)
 # Two plain abutments snug against the plinth.
 for side in [left+.45,x1-.45]:box('pier',rect(L-3.7,L-.45,side-.34,side+.34),top-12,top-.48)
 count=round((top-base)/.17);rests=(count-1)//18;step=(rear-30-rests*1.5)/count;rise=(top-base)/count
 d=30.;stair=[]
 # A thin continuous folded stair on piers leaves the steep spur visible.
 for i in range(count):
  a=d;d=a+step+(1.5 if (i+1)%18==0 and i<count-1 else 0)
  h=base+(i+1)*rise;prev=h-rise
  flat('stair',rect(a,d,left,right),h)
  face('stair',xy(a,left),xy(a,right),prev,h)
  flat('stair',rect(a,d,left,right),prev-.36,True)
  face('stair',xy(d,left),xy(d,right),prev-.36,h-.36)
  for side in [left,right]:face('stair',xy(a,side),xy(d,side),prev-.36,h)
  stair.append([a,d,h])
  if (i+1)%18==0 or i==count-1:
   mid=(a+d)/2;cx=(left+right)/2
   h0=float(b.level(xy(mid,cx)*.001)[0])
   if h0<prev-.36:box('pier',rect(mid-.29,mid+.29,cx-.68,cx+.68),h0-2,prev-.36)
 assert abs(d-rear)<1.e-7
 info=dict(origin=gate.tolist(),along=v.tolist(),side=n.tolist(),start=start,mouth=mouth,shaft=shaft,exit=rear,end=L,left=x0,right=x1,floor=base,roof=roof,top=top,steps=count,rise=rise,tread=step,rests=rests)
 meta['fortAccess']=info
 # Single collision shell, with the original labels still recoverable.
 append(meta,blobs,'access',90001,[(key,9 if key in ('shaft','retaining','pier')else 8,np.concatenate(chunks).astype('<f4'))for key,chunks in mesh.items()])
 print('access',info,'cut edges',len(edges),flush=True)
 finish(meta,[np.frombuffer(a,'u1')if isinstance(a,memoryview)else a for a in blobs],b.here/'world.bin.gz','fort')
 out=r.out/'guides';out.mkdir(exist_ok=True)
 for name,kind,first,end,x,h,speed in [('galleryBot','rover',1.,rear-2.25,2.25,318.16,4.),('fortSteps','crawl',23.,L-1.,-1.8,319.,3.),('upperBot','rover',rear+1.24,L-.92,1.,top,2.)]:
  pts=[list(xy(q,x)*[1,-1])+[speed]for q in np.linspace(first,end,max(12,round((end-first)/.6)+1))]
  (out/(name+'.json')).write_text(json.dumps(dict(name=name,kind=kind,y=h,targets={'door':(door*.001).tolist()},points=pts)))
 (r.out/'fort-stairs.json').write_text(json.dumps(dict(info=info,profile=stair)))
if __name__=='__main__':generate(Path(sys.argv[1]))
