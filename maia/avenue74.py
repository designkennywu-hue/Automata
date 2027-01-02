"""T-178. Preserve original road planes when partitioning the paint.
One corridor gets one owner. The wider through street wins on overlap."""
from landscape74 import *
import fit73 as f
def configure():
 global masks,roads,widths,priority,tree,ids,nodes,cats
 s.read()
 widths=s.bands[:,0]
 roads=sh.transform(s.lines,lambda p:p*1000.)
 ids=s.ids;cats=s.category
 priority=widths[cats]
 # The street mesh was cut with these same half sections.
 masks=sh.buffer(roads,priority,quad_segs=3,join_style='mitre',mitre_limit=1.5)
 tree=sh.STRtree(masks)
 arms=defaultdict(list)
 for i,x,y,kind,mode in b.z['links67']:
  if mode=='walk' or y-x<.000002:continue
  for c in (x,y):
   u=tuple(np.round(np.asarray(b.streets[i].interpolate(c).coords[0])*1000,2))
   arms[u].append((float(widths[kind]),int(i),kind))
 nodes=[]
 for p,ends in arms.items():
  if len({k[0]for k in ends})<2 or len({k[1]for k in ends})<2:continue
  w,street,kind=max(ends,key=lambda k:(k[0],sum(q[1]==k[1]for q in ends),-k[1]))
  nodes.append(dict(point=p,street=street,width=w,sides=sorted({q[1]for q in ends if q[0]<w})))
 print('junctions',len(nodes),flush=True)
def tint(t,idx):
 # Use a consistent chainage on each source street. It continues across
 # node splits, including changes of the cross section along an avenue.
 g=f.metres(b.streets[ids[idx]]);xy=t[:,:,[0,2]].astype(float)*[1,-1]
 p=xy.reshape(-1,2);d=f.project(g,p)
 center=f.station(g,d);u=f.normal(g,d)
 t[:,:,3]=20+int(cats[idx])
 t[:,:,4]=-((p-center)*u).sum(1).reshape(-1,3)
 t[:,:,5]=d.reshape(-1,3)
 return t
def pieces_split(g):
 a,i=sh.get_parts(g,return_index=True);sel=(sh.get_type_id(a)==3)&(sh.area(a)>1e-9)
 return a[sel],i[sel]
def subdivide(t):
 # Split only faces with a material conflict. Retain unchanged faces
 # on the original coordinates, including the thin road-edge slivers.
 xy=t[:,:,[0,2]].astype(float)*[1.,-1.]
 g=sh.polygons(xy)
 i,j=tree.query(g,predicate='intersects')
 typ=t[:,0,3].astype(int)-20
 small=widths[typ[i]]<priority[j]
 if not small.any():return t
 a=i[small];c=j[small]
 # Ignore boundary contact of zero area.
 v=sh.area(sh.intersection(g[a],masks[c]))>1e-7
 a=a[v];c=c[v]
 if not len(a):return t
 target=np.unique(a)
 change=[];owner=[];parent=[]
 # Work in descending width, then choose a through street by length.
 ids0=defaultdict(list)
 for ii,jj in zip(a,c):ids0[int(ii)].append(int(jj))
 size=sh.length(roads)
 for row,choices in ids0.items():
  part=g[row]
  for k in sorted(choices,key=lambda k:(-priority[k],-size[k],ids[k])):
   if part.is_empty:break
   hit=part.intersection(masks[k])
   if hit.area<1e-9:continue
   change.append(hit);owner.append(k);parent.append(row)
   part=part.difference(masks[k])
  if not part.is_empty and part.area>1e-9:
   change.append(part);owner.append(-1);parent.append(row)
 polys,i=pieces_split(np.asarray(change));out,q=sh.get_parts(sh.constrained_delaunay_triangles(polys),return_index=True)
 pick=i[q];off=np.asarray(parent)[pick];tags=np.asarray(owner)[pick]
 p=sh.get_coordinates(sh.orient_polygons(out)).reshape(-1,4,2)[:,:3]
 orig=t[off].astype(float)
 v=np.zeros((len(p),3,6),dtype='<f4')
 v[:,:,[0,2]]=p*[1,-1]
 v[:,:,1]=-delta(orig[:,:,:3],v[:,:,:3].astype(float))
 # Carry the previous UV coordinates by affine interpolation on the
 # piece that remains on the minor road.
 old=xy[off];a0=old[:,0];e=old[:,1]-a0;d=old[:,2]-a0
 def cross(a,b):return a[...,0]*b[...,1]-a[...,1]*b[...,0]
 det=cross(e,d)
 s1=cross(p-a0[:,None],d[:,None])/det[:,None]
 s2=cross(e[:,None],p-a0[:,None])/det[:,None]
 x=orig[:,:,3:]
 v[:,:,3:]=x[:,0,None]+s1[:,:,None]*(x[:,1,None]-x[:,0,None])+s2[:,:,None]*(x[:,2,None]-x[:,0,None])
 for k in np.unique(tags):
  if k<0:continue
  take=tags==k;v[take]=tint(v[take],k)
 normal=np.cross(v[:,1,:3]-v[:,0,:3],v[:,2,:3]-v[:,0,:3])[:,1]
 return np.concatenate([np.delete(t,target,axis=0),v[normal>0]])
def rewrite(dst):
 dataPath=dst/'woods.bin.gz'
 meta,data=raw(dataPath)
 pos=0;rows=meta['meshes'];meta['meshes']=[];blobs=[]
 for name,nv,ni,parts in rows:
  start=pos;pos+=nv*24+ni*4
  if not any(k=='asphalt'for k,_ in parts):
   blobs.append(memoryview(data)[start:pos]);meta['meshes'].append([name,nv,ni,parts]);continue
  p=np.frombuffer(data,'<f4',nv*6,start).reshape(-1,6)
  ix=np.frombuffer(data,'<u4',ni,start+nv*24).reshape(-1,3)
  verts=[];indices=[];records=[];offset=0;count=0
  for src,size in parts:
   tri=p[ix[offset:offset+size]];offset+=size
   if src=='asphalt':
    tri=subdivide(tri)
    meta['stats']['byKind']['asphalt']+=len(tri)-size
   points=tri.reshape(-1,6).copy()
   _,keep,inv=np.unique(points.view('V24').reshape(-1),return_index=True,return_inverse=True)
   verts.append(points[keep]);indices.append(inv.astype('<u4')+count)
   records.append([src,len(tri)]);count+=len(keep)
  v=np.concatenate(verts);j=np.concatenate(indices);blobs.extend([v,j])
  meta['meshes'].append([name,len(v),len(j),records])
 assert pos==len(data)
 finish(meta,blobs,b.here/'world.bin.gz','junctions')
def get_asphalt(path):
 meta,data=raw(path);pos=0;a=[]
 for name,nv,ni,parts in meta['meshes']:
  start=pos;pos+=nv*24+ni*4
  if not any(k=='asphalt'for k,_ in parts):continue
  p=np.frombuffer(data,'<f4',nv*6,start).reshape(-1,6)
  ix=np.frombuffer(data,'<u4',ni,start+nv*24).reshape(-1,3)
  offset=0
  for k,n in parts:
   if k=='asphalt':a.append(p[ix[offset:offset+n]])
   offset+=n
 return np.concatenate(a)
def audit(path,fault=False):
 t=get_asphalt(path)
 xy=t[:,:,[0,2]].astype(float)*[1.,-1.]
 tri=sh.polygons(xy)
 # Use an independent, inset right of way for the scan. A 1 mm
 # allowance covers the float32 rounding at the far edge of the map.
 # Inset the final polygon itself. Rebuilding a narrower centreline
 # buffer leaves the end caps in place at some shallow joins.
 centre=sh.buffer(masks,-.001,quad_segs=4,join_style='mitre')
 ct=sh.STRtree(centre)
 i,j=ct.query(tri,predicate='intersects')
 planted=None
 if fault:
  pit=next(q for q in nodes if q['width']>10 and q['point'][0]>1000 and q['point'][1]<-500)
  d=sh.distance(sh.centroid(tri),Point(pit['point']))
  matches=(d<8)&(sh.area(tri)>.1)&(widths[np.rint(t[:,0,3]-20).astype(int)]>10)
  candidate=np.flatnonzero(matches)
  k=int(candidate[sh.area(tri[candidate]).argmax()])
  t[k,:,3]=27
  planted=dict(face=k,street=pit['street'],point=pit['point'])
 minor=widths[np.rint(t[i,0,3]-20).astype(int)]<priority[j]
 i=i[minor];j=j[minor]
 shapes=sh.intersection(tri[i],centre[j])
 keep=sh.area(shapes)>1e-6
 shapes=shapes[keep];j=j[keep];i=i[keep]
 places=set()
 if len(shapes):
  a,c=sh.STRtree(shapes).query(sh.points([q['point']for q in nodes]),predicate='dwithin',distance=np.array([2.25*q['width']for q in nodes]))
  places={int(m)for m,n in zip(a,c)if ids[j[n]]==nodes[m]['street']}
 xy=sh.get_coordinates(sh.centroid(shapes))
 records=[dict(street=int(ids[k]),face=int(row),where=point.tolist(),areaM2=float(x.area))for row,k,point,x in zip(i,j,xy,shapes)]
 if planted is not None:
  planted['caught']=bool(planted['face']in i)
  assert planted['caught']
 return dict(testedJunctions=len(nodes),affectedJunctions=len(places),affectedFaces=len(set(i)),areaM2=float(sh.area(shapes).sum()),planted=planted,places=[nodes[k]for k in sorted(places)],fragments=records)
def run(dst):
 configure()
 before=audit(dst/'woods.bin.gz');print('before',before['affectedJunctions'],before['affectedFaces'],flush=True)
 if '--audit-only' not in sys.argv:rewrite(dst)
 after=audit(b.here/'world.bin.gz')
 planted=audit(b.here/'world.bin.gz',True)['planted']
 print('after',after['affectedJunctions'],after['affectedFaces'],planted,flush=True)
 (r.out/'avenues.json').write_text(json.dumps(dict(before=before,after=after,planted=planted),indent=1))
 assert not after['affectedFaces']
if __name__=='__main__':run(Path(sys.argv[1]))
