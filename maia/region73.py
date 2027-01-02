"""Whole B77 relief. Heights in metres, input coordinates in km E/N.
Keep the level samples intact. Add vertices only where bilinear twist,
shore geometry or another cut requires more than two triangles."""
from collections import defaultdict
import numpy as np, shapely as sh, os
from shapely.geometry import shape,box
from pathlib import Path
import blocks as b
import gzip,struct,json,hashlib,time
from scipy.ndimage import map_coordinates
out=b.here.parent/'capital/chunk/shots/maia'/os.environ.get('MAIA_BATCH','B73')
pitch=.023
extent=8.05
def gridheight(xy,layer=0):
 return map_coordinates(b.grid[layer],(np.asarray(xy).reshape(-1,2)[:,::-1]/pitch+350).T,order=1,mode='nearest').astype(float)
def write(world,stats,path,extra=None):
 stats.update(triangles=sum(len(v)for v in world.values()),meshCount=len(world))
 data=dict(stats=stats,meshes=[[k,len(v)]for k,v in world.items()],buildings=[],roads=[])
 if extra:data.update(extra)
 desc=json.dumps(data,separators=(',',':'),allow_nan=False).encode()
 with gzip.GzipFile(path.with_suffix('.tmp'),'wb',mtime=0,compresslevel=3)as f:
  f.write(struct.pack('<I',len(desc)));f.write(desc);f.write(b' '*(-len(desc)%4))
  for t in world.values():f.write(t.astype('<f4',copy=False).tobytes())
 path.with_suffix('.tmp').replace(path)
def load(path):
 buf=gzip.decompress(path.read_bytes())
 n=struct.unpack('<I',buf[:4])[0];meta=json.loads(buf[4:4+n]);pos=(7+n)&~3
 m={}
 for key,count in meta['meshes']:
  m[key]=np.frombuffer(buf,'<f4',count*9,pos).reshape(-1,3,3);pos+=count*36
 assert pos==len(buf)
 return m,meta
def regular(x,y,d):
 p=np.stack([x,y],1)
 return np.stack([p,p+[d,0],p+d,p+[0,d]],1)
def split(w):
 # One sample at the saddle keeps the two diagonals from making a saw tooth.
 mid=w.mean(axis=1)
 return np.stack([w,np.roll(w,-1,axis=1),np.broadcast_to(mid[:,None],w.shape)],2).reshape(-1,3,2)
def triangles(geom):
 p=sh.get_parts(sh.get_parts(geom))
 return b.tri(p[(sh.get_type_id(p)==3)&(sh.area(p)>1.e-15)])
def height3(t,k):
 return b.xyz(t,gridheight(t,k).reshape(-1,3))
def emit(result,name,t,chunk=1150):
 if not len(t):return
 # Group in render tiles, independently of the runtime floor lookup.
 t=t.astype('<f4')
 assert np.isfinite(t).all()
 ij=np.floor(t[:,:,[0,2]].mean(1)/chunk).astype(int)+50
 code=ij[:,0]*100+ij[:,1]
 order=np.argsort(code,kind='stable');v=t[order];keys,ix=np.unique(code[order],return_index=True)
 for k,part in zip(keys,np.split(v,ix[1:])):result[name+'_'+str(k)].append(part)
def seal(result):
 return {k:np.concatenate(v) for k,v in result.items()}
def rim():
 # Extrapolate a low apron beyond the authored buffer. Its inner ring
 # is exactly the 2,800 outer segments of the height survey.
 a=np.arange(-350,350)*pitch
 p=np.c_[a,np.full_like(a,-extent)]
 inner=np.concatenate([p,p[:,::-1]*[-1,1],-p,p[:,::-1]*[1,-1]])
 h=gridheight(inner)
 g=b.xyz(inner,h);strips=[]
 # Continue existing contours and progressively lose relief in the distance.
 for r in [.12,.35,.8,1.5,2.5,4,7,11,18,30,52,80]:
  q=inner*(1+r/extent)
  z=295+(h-295)*np.exp(-r*.58)
  j=b.xyz(q,z);v=np.stack([g,j,np.roll(j,-1,axis=0),np.roll(g,-1,axis=0)],1)
  strips.append(v[:,[0,1,2,0,2,3]].reshape(-1,3,3));g=j
 return np.concatenate(strips)
def terrain():
 result=defaultdict(list)
 wet=shape(b.z['water']);pit=shape(b.z['pit']).difference(wet)
 sh.prepare(wet);sh.prepare(pit)
 # 14 by 14 broad-phase tiles. Disjoint uncut cells go straight into arrays.
 h=b.grid[0].astype(float);twist=np.abs(np.diff(np.diff(h,axis=1),axis=0))*.25
 x,y=np.meshgrid(np.arange(700),np.arange(700))
 x=x.ravel();y=y.ravel();tl=twist.ravel()
 cell=regular((x-350)*pitch,(y-350)*pitch,pitch)
 centres=cell.mean(axis=1)
 boxes=sh.box(*cell[:,0].T,*cell[:,2].T)
 tree=sh.STRtree(boxes)
 shore=sh.boundary(wet);sh.prepare(shore)
 cut=np.zeros(len(x),bool)
 for g in [wet,pit]:
  cut[tree.query(sh.boundary(g),predicate='intersects')]=True
 w=sh.contains_xy(wet,*centres.T)&~cut
 clay=sh.contains_xy(pit,*centres.T)&~cut
 land=~(w|clay|cut)
 print('cells',sum(land),sum(w),sum(cut),flush=True)
 def plain(name,m,k):
  a=cell[m]
  if len(a):emit(result,name,height3(a[:,[0,1,2,0,2,3]].reshape(-1,3,2),k))
 plain('water',w,3)
 for name,material in [('soil',land),('clay',clay)]:
  plain(name,material&(tl<=.127),0)
  for n,lo,hi in [(1,.127,.505),(2,.505,2),(4,2,8),(8,8,32),(16,32,np.inf)]:
   mask=material&(tl>lo)&(tl<=hi);p=cell[mask,0]
   off=np.indices((n,n)).reshape(2,-1).T*pitch/n
   s=(p[:,None]+off[None]).reshape(-1,2)
   emit(result,name,height3(split(regular(*s.T,pitch/n)),0))
 chunks=defaultdict(list)
 for i in np.unique((x[cut]//50)*100+y[cut]//50):
  a,c=divmod(int(i),100);ix=np.flatnonzero(cut&(x//50==a)&(y//50==c))
  clip=box(*((np.array([a,c])*50-350)*pitch-.001),*((np.array([a,c])*50-300)*pitch+.001))
  water=wet.intersection(clip);red=pit.intersection(clip)
  # Keep the pit lip on the same tolerance as the uncut slopes.
  finer=np.ceil(np.sqrt(tl[ix]/.125)).astype(int).clip(1)
  cells=boxes[ix[finer==1]]
  for n in np.unique(finer[finer>1]):
   p=cell[ix[finer==n],0]
   off=np.indices((n,n)).reshape(2,-1).T*pitch/n
   s=(p[:,None]+off[None]).reshape(-1,2)
   cells=np.concatenate([cells,sh.box(*s.T,*(s+pitch/n).T)])
  chunks['water'].append(triangles(sh.intersection(cells,water,grid_size=1e-9)))
  chunks['clay'].append(triangles(sh.intersection(cells,red,grid_size=1e-9)))
  chunks['soil'].append(triangles(sh.difference(cells,water.union(red),grid_size=1e-9)))
 for name,seq in chunks.items():
  t=np.concatenate(seq)
  if not len(t):continue
  v=height3(t,3 if name=='water'else 0)
  if name!='water':
   p=t.reshape(-1,2);on=sh.dwithin(shore,sh.points(p),2e-9)
   v.reshape(-1,3)[on,1]=gridheight(p[on],3)
  emit(result,name,v)
 result['rim_0'].append(rim().astype('<f4'))
 return seal(result)
def drainage(world):
 # In a few cells at a confluence the bilinear sample and either plane of
 # a triangle can have opposite longitudinal slopes. Impose a downstream
 # fall on exactly the triangles the stream traverses, using shared nodes.
 from scipy.sparse import csr_matrix
 from scipy.optimize import linprog
 names=[k for k in world if k.startswith('water_')]
 packed=np.concatenate([world[k] for k in names])
 xz=packed[:,:,[0,2]].reshape(-1,2)
 pts,idx,inv=np.unique(xz,axis=0,return_index=True,return_inverse=True)
 inv=inv.reshape(-1,3)
 initial=packed[:,:,1].ravel()[idx].astype(float)
 edges=[]
 for stream in b.z['streams']:
  p=sh.get_coordinates(shape(stream))*[1000,-1000]
  edges.append(np.stack([p[:-1],p[1:]],axis=1))
 axes=sh.linestrings(np.concatenate(edges))
 faces=sh.polygons(pts[inv])
 i,j=sh.STRtree(faces).query(axes,predicate='intersects')
 take=sh.length(sh.intersection(axes[i],faces[j]))>.0005
 i,j=i[take],j[take]
 d=np.diff(np.concatenate(edges)[i],axis=1)[:,0]
 d/=np.linalg.norm(d,axis=1)[:,None]
 ids=inv[j];xyz=pts[ids].astype(float)
 u=xyz[:,1]-xyz[:,0];v=xyz[:,2]-xyz[:,0]
 cross=lambda u,v:u[:,0]*v[:,1]-u[:,1]*v[:,0]
 area=cross(u,v);ok=abs(area)>1e-8
 ds=cross(d[ok],v[ok])/area[ok];dt=cross(u[ok],d[ok])/area[ok]
 grad=np.stack([-ds-dt,ds,dt],axis=1)
 A=csr_matrix((grad.ravel(),ids[ok].ravel(),np.arange(len(grad)+1)*3),shape=(len(grad),len(pts)))
 # Minimise total change. Grow the adjustable nodes only when a neighbour
 # would otherwise lose its fall. Test after float32 rounding.
 from scipy.sparse import hstack
 bound=np.full(A.shape[0],.00007)
 bad=A@initial<bound
 affected=bad.copy()
 for iteration in range(20):
  mask=np.unique(A[affected].indices)
  if not len(mask):return []
  C=A[:,mask]
  touching=C.getnnz(axis=1)>0
  D=C[touching];L=len(mask)
  res=linprog(np.ones(L*2),A_ub=hstack([-D,D]),b_ub=(A@initial)[touching]-bound[touching],bounds=(0,.15),method='highs')
  if res.success:
   final=initial.copy()
   final[mask]+=res.x[:L]-res.x[L:]
   final=final.astype('f4').astype(float)
   if min(A@final)>=-1e-8:break
   # For slivers, one float increment of height can dominate the slope.
   fail=A@final<0
   bound[fail]+=np.abs(grad[fail]).max(axis=1)*np.spacing(np.float32(304.))
  affected|=touching
 else:raise ValueError('Unresolved confluence')
 moved=np.flatnonzero(final!=initial)
 from scipy.spatial import cKDTree
 tree=cKDTree(pts[moved])
 for k,t in world.items():
  if k.startswith('rim'):continue
  q=t.reshape(-1,3)
  dist,m=tree.query(q[:,[0,2]],distance_upper_bound=.0001)
  hit=np.isfinite(dist)
  q[hit,1]=final[moved[m[hit]]]
 print('drainage',int(sum(bad)),len(moved),max(abs(initial-final)),min(A@final),flush=True)
 return [[*pts[i].astype(float),initial[i],final[i]]for i in moved]
def overview():
 z=b.z
 views=[]
 for i,q in enumerate(z['lookouts66']):
  x,y=q['start'];v=dict(x=x*1000,z=-y*1000,y=q['eye'],dist=0,yaw=-q['bearing'],pitch=3,fov=66)
  views.append(v)
 return dict(source=hashlib.sha256(b.source.read_bytes()).hexdigest(),heath=z['lookouts66'][4],outlooks=views,
   bounds=[-8.05,-8.05,8.05,8.05],pitchM=23,channels=len(z['streams']),islands=len(shape(z['water']).interiors))
if __name__=='__main__':
 b.read();world=terrain();stats=overview();stats['phase']='land';stats['waterTies']=drainage(world)
 import sys
 write(world,stats,Path(sys.argv[1]) if len(sys.argv)>1 else b.here/'world.bin.gz')
 (out/'terrain.json').write_text(json.dumps(stats,indent=2))
 print(stats['triangles'],stats['meshCount'],flush=True)

