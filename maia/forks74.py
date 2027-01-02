"""Priority at shallow forks. Cut the paint at the through-road edge.
Do not change the street profile, its physical boundary or the lane width."""
from streets73 import *
import streets73 as s,fit73 as f,itertools
from earth73 import delta
def find():
 nodes=defaultdict(list)
 for i,u,v,k,mode in b.z['links67']:
  if mode=='walk' or v-u<.000002:continue
  g=b.streets[i]
  for d,sign in ((u,1),(v,-1)):
   at=np.array(g.interpolate(d).coords[0]);p=np.array(g.interpolate(max(0.,d+sign*min(.005,v-u))).coords[0]);vec=p-at
   if np.linalg.norm(vec)<1.e-9:continue
   nodes[tuple(at.round(5))].append((i,k,d,sign,vec/np.linalg.norm(vec),mode))
 out=[]
 for key,arms in nodes.items():
  for a,c in itertools.combinations(arms,2):
   if a[0]==c[0]:continue
   angle=np.degrees(np.arccos(np.clip(a[4]@c[4],-1,1)))
   if angle>=30 or angle<.00001:continue
   def priority(z):return (s.bands[z[1],0],sum(k[0]==z[0]for k in arms),-z[0])
   main,branch=sorted((a,c),key=priority,reverse=True)
   out.append(dict(point=list(key),angle=angle,primary=main[:4],branch=branch[:4],drive=bool(a[5]==c[5]=='drive'),classes=bool(b.kinds[a[0]]!=b.kinds[c[0]])))
 return out
def prepare():
 global forks
 forks=[]
 records=find()
 for rec in records:
  i,k,d,sign=rec['primary'];j,h,at,step=rec['branch']
  g=f.metres(b.streets[i]);side=f.metres(b.streets[j])
  width=bands[k,0];other=bands[h,0]
  def samples(g,a,dirn):return np.clip(a*1000+dirn*np.arange(0.,401.,1.),0,g.length)
  dist=samples(side,at,step);pts=f.station(side,dist)
  dif=sh.distance(sh.points(pts),g)
  sep=np.flatnonzero(dif>width+other+.5);end=int(sep[0]) if len(sep)else len(dist)-1
  start=np.clip(d*1000-sign*4,0,g.length)
  a=substring(g,start,np.clip(d*1000+sign*(end+8),0,g.length))
  minor=substring(side,at*1000,dist[end])
  if not isinstance(a,LineString)or not isinstance(minor,LineString):continue
  core=a.buffer(width,join_style='mitre',cap_style='flat')
  fork=minor.buffer(other+.04,join_style='mitre',cap_style='flat')
  forks.append((core,fork.difference(core),g,side,k,h))
  rec['lengthM']=end
 drive=[x for x in records if x['drive'] and x['classes']]
 (r.out/'forks.json').write_text(json.dumps(dict(total=len(records),driveDifferentClasses=len(drive),drivePlaces=len(set(tuple(x['point'])for x in drive)),differentTypes=sum(x['primary'][1]!=x['branch'][1]for x in records),forks=records),indent=1))
 print('shallow forks',len(records),len(forks),flush=True)
def relevant(t):
 p=t[:,:,[0,2]]*[1.,-1.]
 tile=box(*p.min((0,1)),*p.max((0,1)))
 return [q for q in forks if q[0].intersects(tile) or q[1].intersects(tile)]
def cut(t):
 # Use the original triangle plane on both sides of every paint seam.
 for core,arm,*_ in relevant(t):
  for shape in (core,arm):
   if shape.is_empty:continue
   x,y,X,Y=shape.bounds
   p=t[:,:,[0,2]]*[1.,-1.]
   ix=np.flatnonzero((p[:,:,0].min(1)<=X)&(p[:,:,0].max(1)>=x)&(p[:,:,1].min(1)<=Y)&(p[:,:,1].max(1)>=y))
   if not len(ix):continue
   tri=sh.polygons(p[ix])
   hit=sh.intersects(tri,shape.boundary)&(sh.area(tri)>1.e-7)
   if not hit.any():continue
   ix=ix[hit];tri=tri[hit];parts=[]
   for split in [sh.intersection(tri,shape),sh.difference(tri,shape)]:
    pg,k=sh.get_parts(split,return_index=True);sel=(sh.get_type_id(pg)==3)&(sh.area(pg)>1.e-8)
    cells,u=sh.get_parts(sh.constrained_delaunay_triangles(pg[sel]),return_index=True)
    ok=sh.area(cells)>1.e-8
    if not ok.any():continue
    xy=sh.get_coordinates(sh.orient_polygons(cells[ok])).reshape(-1,4,2)[:,:3]
    v=np.zeros((len(xy),3,3));v[:,:,[0,2]]=xy*[1,-1]
    v[:,:,1]=-delta(t[ix[k[sel][u[ok]]]].astype(float),v)
    parts.append(v.astype('f4'))
   if parts:t=np.concatenate([np.delete(t,ix,axis=0),*parts])
 return t
def paint(t,a):
 p=t[:,:,[0,2]]*[1.,-1.];q=p.mean(1)
 for core,arm,g,side,k,h in relevant(t):
  for mask,axis,cat in [(arm,side,h),(core,g,k)]:
   ids=np.flatnonzero(sh.contains_xy(mask,*q.T))
   if not len(ids):continue
   pts=p[ids].reshape(-1,2);d=f.project(axis,pts)
   pos=f.station(axis,d);lat=((pts-pos)*f.normal(axis,d)).sum(1)
   a[ids,:,0]=20+cat
   a[ids,:,1]=-lat.reshape(-1,3)
   a[ids,:,2]=d.reshape(-1,3)
if __name__=='__main__':s.read();prepare()
