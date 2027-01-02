"""B74. Chop the existing ground faces on the field lines. No floating layers."""
from pack74 import *
from earth73 import delta
from shapely.geometry import shape
import streets73 as s
import time
uses=['market garden','orchard','barley','wheat','hay','ditch grass','verge','transport reservation',
      'park','school','court','yard','beds','pasture','works','glade','heath','wood','scrub','stone','gate','dry grass']
palette={k:i+38 for i,k in enumerate(uses)}
def clean(geom):
 if geom.is_empty:return sh.Polygon()
 if not geom.is_valid:geom=sh.make_valid(geom)
 if geom.geom_type not in ('Polygon','MultiPolygon'):
  geom=sh.union_all(b.pieces(sh.get_parts(geom)))
 return geom
def gather():
 z=b.z;layers=[]
 def add(use,items,exact=True):
  items=[clean(g)for g in items if not g.is_empty]
  if not items:return
  tree=sh.STRtree(items)
  layers.append((use,tree,exact))
 def layer(k,v):add(k,[shape(x) for x in v])
 layer('school',[a['yard']for a in z['school66']])
 layer('court',[a['land']for a in z['school66']]+list(z['openGround'].values())+[z['wallPlan']['walk']])
 layer('orchard',[z['wallPlan']['orchard']])
 for k in ['Court','Practice','Tram court','Estate green','Kitchen gardens','Growing beds']:
  layer('court' if k in ('Court','Tram court')else 'park' if k in ('Estate green','Practice')else 'beds',
        [d[k]for d in z['grounds'].values()if k in d])
 # Arrival spaces cover the accessible side of the gate-to-door lines only.
 add('court',[sh.LineString([a['gate'],a['door']]).buffer(.014,quad_segs=4)for a in b.rows[41850:41859]])
 layer('park',[z['park']])
 layer('glade',[a['outline']for a in z['glades']])
 for crop in uses[:8]:
  layer(crop,[z['plantable'][q['id']] for q in z['fieldUse66'] if q['use']==crop])
 layer('beds',z['allotments'])
 groups=defaultdict(list)
 for v in z['holdings']:
  d=v['use']
  tag={'Road verge':'verge','Coppice edge':'heath','Garden plots':'beds','Hay meadow':'hay',
       'Bank grass':'ditch grass','Orchard':'orchard','River park':'park','Pasture':'pasture',
       'Basin water':'ditch grass','Wet shelf':'ditch grass','Overflow meadow':'hay','Sports ground':'school',
       'Scrub':'heath','Rail garden':'park','Forecourt':'court','Burial ground':'park','Vacant lot':'dry grass'}.get(d,'works')
  groups[tag].append(v['geometry'])
 for tag,items in groups.items():layer(tag,items)
 layer('works',[z['pit'],z['clearSites']['Works']])
 layer('court',[v for k,v in z['clearSites'].items()if k!='Works'])
 # The remaining rear spaces follow the street blocks. Classify their
 # existing triangles directly to avoid invisible cuts inside foundations.
 add('yard',[shape(z['dense'])],False)
 add('pasture',[shape(z['built'])],False)
 add('verge',[shape(z['verge']),shape(z['junctionLand'])],False)
 add('heath',[shape(z['wood']),shape(z['scrub'])],False)
 return layers
def split(t,layers,banks):
 # Spatial index at tile level, only use GEOS overlays for crossed faces.
 xy=t[:,:,[0,2]].astype(float)*[.001,-.001]
 x,y=xy.min((0,1))-.00001;u,v=xy.max((0,1))+.00001
 box=sh.box(x,y,u,v);idx=np.arange(len(t))
 shapes=sh.polygons(xy);srcs=[];codes=[];used=[];n0=len(t)
 # A cadastral line cannot reliably split a near-vertical bank at
 # float32 precision. Carry one colour across these original faces.
 w=t[:,:,:3].astype(float);normal=np.cross(w[:,1]-w[:,0],w[:,2]-w[:,0])
 span=np.linalg.norm(xy-np.roll(xy,1,1),axis=2).max(1)*1000
 splittable=(normal[:,1]>span*.004)&(np.linalg.norm(normal[:,[0,2]],axis=1)<normal[:,1]*.55)
 if banks is not None:
  splittable[np.unique(banks.query(shapes,predicate='dwithin',distance=.000005)[0])]=False
 def take(a,i,code):
  if not len(a):return
  srcs.append(a);used.append(i);codes.append(np.full(len(i),palette[code],dtype='i4'))
 def select(a,i):
  g,j=sh.get_parts(a,return_index=True)
  ok=(sh.get_type_id(g)==3)&(sh.area(g)>1e-15)
  return g[ok],i[j[ok]]
 for name,tree,exact in layers:
  if not len(idx):break
  where=tree.query(box)
  if not len(where):continue
  local=tree.geometries[where]
  local=sh.clip_by_rect(local,x,y,u,v)
  local=[clean(q)for q in local if q.area>1e-14]
  if not local:continue
  g=sh.union_all(local) if len(local)>1 else local[0]
  sh.prepare(g)
  inside=sh.covers(g,shapes)if exact else sh.contains(g,sh.centroid(shapes))
  take(shapes[inside],idx[inside],name)
  cut=sh.intersects(g,shapes)&~inside&splittable[idx] if exact else np.zeros(len(inside),bool)
  keep=~inside&~cut
  if cut.any():
   sub=shapes[cut];j=idx[cut]
   # Relate only to nearby components for the expensive polygon cuts.
   tree2=sh.STRtree(sh.get_parts(g))
   a,c=tree2.query(sub,predicate='intersects')
   mask=np.bincount(a,minlength=len(sub))>1
   operands=np.full(len(sub),sh.Polygon(),dtype=object);operands[a]=tree2.geometries[c]
   for m in np.where(mask)[0]:operands[m]=sh.union_all(tree2.geometries[c[a==m]])
   take(*select(sh.intersection(sub,operands),j),name)
   rest,q=select(sh.difference(sub,operands),j)
   shapes=np.concatenate([shapes[keep],rest]);idx=np.r_[idx[keep],q]
  else:shapes=shapes[keep];idx=idx[keep]
 take(shapes,idx,'dry grass')
 p=np.concatenate(srcs);ii=np.concatenate(used);colour=np.concatenate(codes)
 # Keep uncut faces byte-for-byte, even at the graded banks.
 same=(sh.get_num_coordinates(p)==4)&(np.bincount(ii,minlength=n0)[ii]==1)
 ans=t[ii[same]].copy();ans[:,:,3]=colour[same,None]
 if same.all():return ans,0.
 out,k=sh.get_parts(sh.constrained_delaunay_triangles(p[~same]),return_index=True)
 pts=sh.get_coordinates(sh.orient_polygons(out)).reshape(-1,4,2)[:,:3]
 orig=ii[~same][k]
 q=b.xyz(pts,0.)
 q[:,:,1]=-delta(t[orig,:,:3].astype(float),q)
 nt=np.zeros((len(q),3,6),dtype='<f4');nt[:,:,:3]=q;nt[:,:,3]=colour[~same][k,None]
 # At survey extremes a sliver can collapse to a line in float32.
 cross=np.cross(nt[:,1,:3]-nt[:,0,:3],nt[:,2,:3]-nt[:,0,:3])[:,1]
 nt=nt[cross>0]
 res=np.concatenate([ans,nt])
 def area(t):
  a=t[:,:,:3].astype(float);return np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])[:,1].sum()*.5
 return res,float(area(res)-area(t))
def surface(dst):
 b.read();layers=gather()
 meta,data=raw(dst/'fort.bin.gz');pos=0;rows=meta['meshes'];meta['meshes']=[];blobs=[]
 st=meta['stats'];areas=Counter();diff=[];tic=time.time()
 for name,nv,ni,parts in rows:
  start=pos;pos+=nv*24+ni*4
  if not name.startswith('ground_'):
   blobs.append(memoryview(data)[start:pos]);meta['meshes'].append([name,nv,ni,parts]);continue
  pts=np.frombuffer(data,'<f4',nv*6,start).reshape(-1,6)
  ids=np.frombuffer(data,'<u4',ni,start+nv*24).reshape(-1,3)
  # Protect both sides of each near-vertical bank. A new breakpoint
  # makes the two different elevations line up inside the 1 mm
  # matching tolerance, despite the lip between them.
  a=pts[ids,:3].astype(float);n=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])
  steep=a[np.linalg.norm(n[:,[0,2]],axis=1)>np.abs(n[:,1])*.55]
  banks=sh.STRtree(sh.polygons(steep[:,:,[0,2]]*[.001,-.001]))if len(steep)else None
  verts=[];indices=[];records=[];offset=0;count=0
  for src,size in parts:
   tri=pts[ids[offset:offset+size]];offset+=size
   if src in ('soil','clay'):
    tri,change=split(tri,layers,banks);diff.append(change);st['byKind'][src]+=len(tri)-size
    a=tri[:,:,:3].astype(float);area=.5*np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])[:,1]
    for i,v in enumerate(np.bincount(tri[:,0,3].astype(int),weights=area)):
     if v:areas[uses[i-38]]+=float(v)
   rawp=tri.reshape(-1,6).copy()
   _,ix,inv=np.unique(rawp.view('V24').reshape(-1),return_index=True,return_inverse=True)
   verts.append(rawp[ix]);indices.append(inv.astype('<u4')+count)
   records.append([src,len(tri)]);count+=len(ix)
  a=np.concatenate(verts);c=np.concatenate(indices);blobs.extend([a,c])
  meta['meshes'].append([name,len(a),len(c),records])
  if len(diff)%20==0:print('surface',name,len(diff),round(time.time()-tic,1),flush=True)
 assert pos==len(data)
 st['landCoverM2']=dict(areas);st['areaChangeM2']=[sum(diff),min(diff),max(diff)]
 print(areas,st['areaChangeM2'],flush=True)
 finish(meta,blobs,dst/'field.bin.gz','fields')
if __name__=='__main__':surface(Path(sys.argv[1]))
