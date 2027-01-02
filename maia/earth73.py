"""Cut a relief triangle only where its plane penetrates the underside
of an actual ramp or rail triangle. Keep soil under free spans."""
from edges73 import *
def delta(t,p):
 a=t[:,0];u=t[:,1]-a;v=t[:,2]-a
 n=np.cross(u,v)
 pos=p-a[:,None]
 ny=n[:,1]
 return np.sum(pos*n[:,None],2)/np.where(abs(ny)<1.e-10,1,ny)[:,None]
def cutmask(t,p):
 # Negative separation means the ground is above the soffit.
 d=delta(t,p)
 inside=d<=0
 count=inside.sum(1)
 good=count>0
 xy=p[:,:,[0,2]]
 out=sh.polygons(xy)
 for c in [1,2]:
  ix=np.flatnonzero(count==c)
  if not len(ix):continue
  v=inside[ix] if c==1 else ~inside[ix]
  i=np.argmax(v,axis=1)
  a,b,k=[(ix,(i+j)%3)for j in range(3)]
  def meet(u):return xy[a]+(xy[u]-xy[a])*(d[a]/(d[a]-d[u]))[:,None]
  q=np.stack([xy[a],meet(b),meet(k)]if c==1 else [meet(b),xy[b],xy[k],meet(k)],1)
  out[ix]=sh.polygons(q)
 return good,out
def excavate(m):
 roof=walls(m,{k.split('_')[0]for k in m if k.startswith(('underramp','underrail'))}).astype(float)
 flat=sh.polygons(roof[:,:,[0,2]])
 tree=sh.STRtree(flat)
 changed=0
 for key,T in list(m.items()):
  if key.split('_')[0]not in land:continue
  t=T.astype(float);xy=t[:,:,[0,2]]
  surface=sh.polygons(xy)
  i,j=tree.query(surface,predicate='intersects')
  if not len(i):continue
  ok,cut=cutmask(t[i],roof[j])
  ok&=sh.area(cut)>1.e-9
  i=i[ok];cut=cut[ok]
  if not len(i):continue
  order=i.argsort();idx,first,n=np.unique(i[order],return_index=True,return_counts=True)
  pieces=cut[order];masks=pieces[first].copy()
  for h in np.flatnonzero(n>1):
   masks[h]=sh.union_all(pieces[first[h]:first[h]+n[h]],grid_size=.000001)
  parts=sh.difference(surface[idx],masks,grid_size=.000001)
  poly,g=sh.get_parts(parts,return_index=True)
  sel=(sh.get_type_id(poly)==3)&(sh.area(poly)>1.e-7)
  cells,g=poly[sel],g[sel]
  v,u=sh.get_parts(sh.constrained_delaunay_triangles(cells),return_index=True)
  keep=(sh.get_type_id(v)==3)&(sh.area(v)>1.e-8)
  v=v[keep];u=u[keep]
  p=sh.get_coordinates(sh.orient_polygons(v,exterior_cw=True)).reshape(-1,4,2)[:,:3]
  q=np.zeros((len(p),3,3))
  q[:,:,[0,2]]=p;q[:,:,1]=-delta(t[idx[g[u]]],q)
  m[key]=np.concatenate([np.delete(T,idx,axis=0),q.astype('f4')])
  changed+=len(idx)
 print('soil faces at or above the deck underside',changed,flush=True)
