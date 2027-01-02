"""Conform the finished road and relief triangulations before indexing."""
import numpy as np
from scipy.spatial import cKDTree
from collections import defaultdict
import edges73 as ed
def packed(p):
 return np.ascontiguousarray(p,dtype='f4').view('uint64').ravel()
def stitch(m):
 # Only triangles that survive packing may contribute an edge.
 for key,t in m.items():
  if key.split('_')[0]not in ed.land|ed.paved:continue
  u=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
  m[key]=t[(u*u).sum(1)>1.e-12]
 names,k,src,e,total=ed.boundary(dict(sorted(m.items())))
 i,j,u,v=ed.pairs(e)
 road=np.array([s.split('_')[0]in ed.paved for s in names])[k]
 # Collect the end points along both sides of each coincident interval.
 # A point inside the opposite segment becomes a node in that triangle.
 row=np.r_[i,j];twin=np.r_[j,i]
 d=e[row,1]-e[row,0];d[:,1]=0
 length=np.linalg.norm(d,axis=1)
 t=((e[twin]-e[row,0,None])*d[:,None]).sum(2)/length[:,None]**2
 edge,side=np.nonzero((t*length[:,None]>.0007)&((1-t)*length[:,None]>.0007))
 a=row[edge];other=twin[edge];along=t[edge,side]
 # Resolve submillimetre rounding at large world coordinates only at
 # endpoints of matching segments. Never weld separate road levels.
 xy=e[:,:,[0,2]].reshape(-1,2)
 verts,inverse=np.unique(packed(xy),return_inverse=True)
 coords=verts.view('f4').reshape(-1,2)
 inverse=inverse.reshape(-1,2)
 isroad=np.zeros(len(verts),bool);isroad[inverse[road]]=True
 parent=np.arange(len(verts))
 l,h=cKDTree(coords).query_pairs(.0007,output_type='ndarray').T
 sw=isroad[h]&~isroad[l];l[sw],h[sw]=h[sw],l[sw]
 for x,y in zip(l,h):
  while parent[x]!=x:x=parent[x]
  while parent[y]!=y:y=parent[y]
  if x!=y:parent[y]=x
 while np.any(parent[parent]!=parent):parent=parent[parent]
 node=parent[inverse];point=node[other,side]
 # Keep the surveyed pavement as the master, including the grade of a
 # newly split pavement edge. Soil follows the walk. At a river crossing
 # the deck and the abutment below stay separate.
 roadY=np.full(len(verts),np.nan)
 roadY[node[road]]=e[road,:,1]
 y=np.full(len(verts),np.nan)
 y[node[~road]]=e[~road,:,1]
 match=road[a]&~road[other]&np.isnan(roadY[point])
 jy=point[match];ia=a[match];ua=along[match]
 y[jy]=e[ia,0,1]+ua*(e[ia,1,1]-e[ia,0,1])
 # A dry boundary may be the shorter side of an interval.
 both=road[row]!=road[twin]
 tie=np.unique(np.r_[point[road[other]&~road[a]],node[twin[both]].ravel()[np.minimum(abs(t[both]),abs(1-t[both])).ravel()<1e-5]])
 common=tie[np.isfinite(roadY[tie])]
 y[common]=roadY[common]
 # Edge subdivisions reference identical 32-bit coordinates and heights
 # on both faces, independent of the order in which tiles were loaded.
 byTile=defaultdict(list)
 take=(point!=node[a,0])&(point!=node[a,1])
 for x,s,n in zip(a[take],along[take],point[take]):
  byTile[k[x]].append((src[x],s,n))
 added=0
 for n,key in enumerate(names):
  raw=m[key];flat=raw.reshape(-1,3)
  paved=key.split('_')[0]in ed.paved
  heights=roadY if paved else y
  ident=packed(flat[:,[0,2]])
  idx=verts.searchsorted(ident).clip(0,len(verts)-1)
  hits=np.flatnonzero(verts[idx]==ident);ids=parent[idx[hits]]
  hit=np.isfinite(heights[ids]);hits=hits[hit];ids=ids[hit]
  flat[hits,0]=coords[ids,0];flat[hits,2]=coords[ids,1];flat[hits,1]=heights[ids]
  if n not in byTile:continue
  # Vectorise a fan from the opposite corner for a single split side.
  # Only triangles with two or three such sides need an interior centre.
  data=byTile[n];r,t,ids=map(np.asarray,zip(*data))
  order=np.lexsort((t,r));r=r[order];ids=ids[order]
  sel=np.r_[True,(r[1:]!=r[:-1])|(ids[1:]!=ids[:-1])]
  r=r[sel];ids=ids[sel]
  split,count=np.unique(r,return_counts=True)
  multi=np.bincount(split//3,minlength=len(raw))
  many=multi[split//3]>1
  toe=split//3*3+(split+1)%3
  # Construct a stream of oriented edge intervals.
  h=np.where(np.isfinite(heights[ids]),heights[ids],y[ids])
  pts=np.c_[coords[ids,0],h,coords[ids,1]].astype('f4')
  start=np.r_[0,np.cumsum(count+1)[:-1]]
  r0=np.repeat(split,count+1);a0=np.empty((len(r0),3),'f4')
  take=np.ones(len(r0),bool);take[start]=False
  a0[take]=pts;a0[start]=flat[split]
  a1=np.roll(a0,-1,axis=0);a1[start+count]=flat[toe]
  mid=flat[r0//3*3+(r0+2)%3].copy()
  multiEdge=multi[r0//3]>1
  mid[multiEdge]=raw[r0[multiEdge]//3].mean(1)
  extra=np.stack([a0,a1,mid],1)
  rem=(np.flatnonzero(multi>1)[:,None]*3+np.arange(3)).ravel()
  rem=rem[~np.isin(rem,split)]
  last=np.stack([flat[rem],flat[rem//3*3+(rem+1)%3],raw[rem//3].mean(1)],1)
  m[key]=np.concatenate([raw[multi==0],extra,last])
  added+=len(m[key])-len(raw)
 print('stitch',len(verts),'boundary points',added,'extra faces',flush=True)

def lips(m,openEdges):
 # Complete the cut face between the final soil rim and the top of
 # its retaining wall. When no wall is present, stop at the rail or
 # ramp surface. Never carry a face through a running lane.
 if not len(openEdges):return
 a,lo,hi,A,B=ed.under(openEdges,m)
 # A path can be the higher side of a gallery exit. River-span
 # parapet edges must reach the underside as well.
 au,l0,h0,aa,bb=ed.contact(openEdges,ed.walls(m,{'underbridge'}),flat=True)
 only=~np.isin(au,a)
 a,lo,hi,A,B=[np.r_[u,v[only]] for u,v in zip((a,lo,hi,A,B),(au,l0,h0,aa,bb))]
 from shapely import STRtree,polygons,linestrings
 bank=ed.walls(m,{'bank'}).astype(float)
 tree=STRtree(polygons(bank[:,:,[0,2]]))
 extra=defaultdict(list)
 for n,p in enumerate(openEdges):
  # The floor is piecewise linear. Split at the ends of every
  # projected triangle and every change of retaining wall panel.
  region=tree.query(linestrings(p[:,[0,2]]),predicate='dwithin',distance=.001)
  v=p[1]-p[0];v[1]=0.;L=np.linalg.norm(v)
  if L<.00001:continue
  b=bank[region]
  proj=((b-p[0])*v).sum(2)/L**2
  side=abs((b[:,:,0]-p[0,0])*v[2]-(b[:,:,2]-p[0,2])*v[0])/L
  valid=side.max(1)<.001
  proj=proj[valid];b=b[valid]
  ids=np.flatnonzero(a==n)
  rise=len(ids)>0 and np.min(np.minimum(A[ids],B[ids]))>=0.
  if not rise:ids=ids[np.minimum(A[ids],B[ids])<0]
  if not len(ids):continue
  t=np.unique(np.clip(np.r_[lo[ids],hi[ids],proj.ravel(),0.,1.],0,1))
  t=t[np.r_[True,np.diff(t)*L>.00008]];t[-1]=1
  rim=p[0]+(p[1]-p[0])*t[:,None]
  base=rim.copy()
  for i,at in enumerate(t):
   dist=np.maximum(lo[ids]-at,at-hi[ids])
   j=ids[dist<=max(min(dist)+.00001,.0001)]
   r0=np.clip((at-lo[j])/(hi[j]-lo[j]),0,1)
   drops=A[j]+(B[j]-A[j])*r0
   if rise:
    base[i,1]+=max(0.,min(drops))
    continue
   height=rim[i,1]+min(0.,max(drops[drops<=0],default=0.))
   # Use the existing retaining wall where the gallery is much deeper.
   if len(b):
    u,w=proj.min(1),proj.max(1)
    hits=(at>=u-.00001)&(at<=w+.00001)&(w-u>1e-6)
    if hits.any():
     t0=np.clip((at-u[hits])/(w[hits]-u[hits]),0,1)
     h=b[hits,:,1];left=abs(proj[hits]-u[hits,None])<1.e-6
     x=np.where(left,h,-np.inf).max(1);y=np.where(~left,h,-np.inf).max(1)
     if np.isfinite(x+y).all():height=max(height,max(x*(1-t0)+y*t0))
   base[i,1]=min(height,rim[i,1])
  wall=np.stack([rim[:-1],base[:-1],rim[1:],base[:-1],base[1:],rim[1:]],1).reshape(-1,3,3)
  ed.r.emit(extra,'bank',wall)
  ed.r.emit(extra,'bank',wall[:,::-1])
 for key,t in ed.r.seal(extra).items():
  m[key]=np.concatenate([m[key],t]) if key in m else t

