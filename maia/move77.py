"""Widen by moving blocks, with rigid party-wall runs at reentrant corners.
Coordinates in km; half-plane distances and solver variables in metres."""
import numpy as np, shapely as sh
from scipy.sparse import coo_matrix,eye
from scipy.sparse.csgraph import connected_components
from shapely.geometry import shape
from pathlib import Path
import sys
sys.path.append('/tmp/m77/lib')
import clarabel
F=1.15
def move(B,t):
 return sh.set_coordinates(B.copy(),sh.get_coordinates(B)+np.repeat(t,sh.get_num_coordinates(B),axis=0))
def dot(a,b):return (a*b).sum(1)
def fit(B,K,walls,S,kinds,fn):
 n=len(B);c=sh.get_coordinates(sh.centroid(B))
 own=np.full(n,-1);i,j=sh.STRtree(K).query(sh.point_on_surface(B),predicate='intersects');own[i]=j
 good=own>=0;target=c.copy();target[good]=sh.get_coordinates(sh.centroid(K))[own[good]]
 a,b=np.array(walls).T
 size,run=connected_components(coo_matrix((np.ones(len(a)),(a,b)),shape=(n,n)),directed=False)
 # Shared lanes stay narrow in pre-industrial centres and the outer settlements.
 district=np.array([r['district'] for r in fn])
 street=np.array([r['street'] for r in fn])
 tight=((district>=100)|np.isin(district,[1,2,3,4,5,6,7,18]))&(kinds[street]=='lane')
 # Shift each compact block a little toward its quiet back if the main
 # frontage is under the intended half-section. Use the same vector at
 # every house on the block. Preserve the unsmoothed centrelines.
 shifted=move(B,target*.15)
 for name,half,cap in [('collector',19.4,3.1),('avenue',23,2.1)]:
  axes=sh.transform(S[kinds==name],lambda x:x*F)
  i,j=sh.STRtree(axes).query(shifted,predicate='dwithin',distance=half*.001)
  hit=good[i];i,j=i[hit],j[hit]
  a0,b0=sh.get_coordinates(sh.shortest_line(shifted[i],axes[j])).reshape(-1,2,2).transpose(1,0,2)
  v=a0-b0;d=np.linalg.norm(v,axis=1)*1000
  delta=v*(np.minimum(cap,half-d)/np.maximum(d,.001))[:,None]
  n0=np.bincount(own[i],minlength=len(K))
  shift=np.array([np.bincount(own[i],weights=col,minlength=len(K))/np.maximum(1,n0) for col in delta.T]).T
  target[good]+=shift[own[good]]/.15
 lane=kinds[street]=='lane'
 door=np.array([r['door'] for r in fn])
 target[lane]=.34*target[lane]+.66*door[lane]
 target[tight]=door[tight]
 # Keep the 112 designated sites on their own centres.
 target[41849:]=c[41849:]
 counts=np.bincount(run)
 desired=np.array([np.bincount(run,weights=150*p)/counts for p in target.T]).T
 # Generate separating planes only for actual conflicts. The objective is the
 # least total squared departure from rigid translation. No vertices move locally.
 xy,row=sh.get_coordinates(S,return_index=True);ok=np.diff(row)==0
 edges=sh.linestrings(np.stack([xy[:-1],xy[1:]],1)[ok]);k=kinds[row[:-1][ok]]
 w=np.array([dict(avenue=12.15,collector=8.1,local=4.56,lane=2.51,motor=18,ramp=9,rail=12)[s] for s in k])
 large=sh.transform(edges,lambda x:x*F);tree=sh.STRtree(large)
 t=desired[run]/1000
 def planes(P,Q):
  p,q=sh.get_coordinates(sh.shortest_line(P,Q)).reshape(-1,2,2).transpose(1,0,2)
  d=np.linalg.norm(p-q,axis=1)
  return (p-q)/np.maximum(d,1e-12)[:,None],d*1000,q
 constraints={}
 for it in range(40):
  N=move(B,t)
  l,r=sh.STRtree(N).query(N,predicate='dwithin',distance=.00151)
  ok=(l<r)&(run[l]!=run[r]);l=l[ok];r=r[ok]
  need=np.minimum(sh.distance(B[l],B[r])*970,1.5)
  bad=sh.distance(N[l],N[r])*1000<need-1e-4
  l,r,need=l[bad],r[bad],need[bad]
  i,j=tree.query(N,predicate='dwithin',distance=.01805)
  hit=sh.distance(N[i],large[j])*1000<w[j]-1e-4
  i,j=i[hit],j[hit]
  print('iteration',it,'below preferred setback',len(l),len(i),'planes',len(constraints),flush=True)
  if not len(i)+len(l):break
  # Closest features in the source retain their order, even for a full crossing.
  def pieces(ids):
   triangles,ref=sh.get_parts(sh.constrained_delaunay_triangles(B[ids]),return_index=True)
   return triangles,ref
  def fine(i,j,need,road):
   u,x=pieces(i)
   if road:
    y=x;v=edges[j[x]]
    V=large[j[x]]
   else:
    v,y=pieces(j[x]);u=u[y];x=x[y]
    V=move(v,t[j[x]])
   bad=sh.distance(move(u,t[i[x]]),V)*1000<need[x]-.0001
   return i[x[bad]],j[x[bad]],need[x[bad]],planes(u[bad],v[bad])
  i,j,_,(n1,d1,q1)=fine(i,j,w[j],True)
  l,r,need,(n2,d2,q2)=fine(l,r,need,False)
  for p,v,h in zip(i,n1,w[j]+.001-d1+dot(n1,q1*150)-dot(n1,desired[run[i]])):
   constraints[run[p],-1,*v]=max(h,constraints.get((run[p],-1,*v),-1e8))
  for p,q,v,h in zip(l,r,n2,need+.0001-d2-dot(n2,desired[run[l]]-desired[run[r]])):
   constraints[run[p],run[q],*v]=max(h,constraints.get((run[p],run[q],*v),-1e8))
  V=np.array(list(constraints));left,right=V[:,:2].astype(int).T;both=right>=0
  ids,idx=np.unique(np.r_[left,right[both]],return_inverse=True)
  rid=np.arange(len(V));rowids=np.r_[rid,rid[both]]
  normals=np.r_[V[:,2:],-V[both,2:]]
  A=coo_matrix((normals.ravel(),(np.repeat(rowids,2),(2*idx[:,None]+[0,1]).ravel())),shape=(len(V),2*len(ids)))
  from scipy.sparse import diags
  weights=counts.astype(float);weights[run[41849:]]=300
  cfg=clarabel.DefaultSettings();cfg.verbose=False;cfg.max_threads=1
  from scipy.sparse import hstack
  penalty=1e5
  prob=clarabel.DefaultSolver(diags(np.r_[np.repeat(weights[ids],2),np.full(len(V),penalty)],format='csc'),np.zeros(2*len(ids)+len(V)),hstack([-A, -eye(len(V))],format='csc'),-np.array(list(constraints.values())),[clarabel.NonnegativeConeT(len(V))],cfg)
  sol=prob.solve()
  if 'Solved' not in str(sol.status):
   print('infeasible',sol.status,V[np.abs(sol.z)>1.e-4][:10]);break
  ans=desired.copy();ans[ids]+=np.array(sol.x[:2*len(ids)]).reshape(-1,2);nt=ans[run]/1000
  if np.max(abs(t-nt))<1e-4:
   t=nt;break
  t=nt
 assert np.max(abs(t[a]-t[b]))<1e-12
 return t,own,np.unique(own[np.linalg.norm(t-target*.15,axis=1)>1e-7])

def clear_bends(B,S,kinds,t,walls):
 # Concave backs can make the separating planes disagree, even though
 # there is a feasible rigid translation. Search exact distances at 5 cm.
 a,b=np.array(walls).T;n=len(B)
 _,run=connected_components(coo_matrix((np.ones(len(a)),(a,b)),shape=(n,n)),directed=False)
 N=move(B,t);W=sh.transform(S,lambda x:x*F)
 w=np.array([dict(avenue=12,collector=8,local=4.5,lane=2.5,motor=17,ramp=9,rail=10)[k] for k in kinds])
 i,j=sh.STRtree(N).query(W,predicate='dwithin',distance=.0171)
 for group in np.unique(run[j[sh.distance(W[i],N[j])*1000<w[i]]]):
  ids=np.flatnonzero(run==group)
  footprint=sh.union_all(N[ids])
  offsets=np.mgrid[-25:26,-25:26].reshape(2,-1).T*.00005
  near=sorted(set(sh.STRtree(N).query(footprint,predicate='dwithin',distance=.003))-set(ids))
  ix=np.flatnonzero(sh.distance(footprint,W)*1000<w+2)
  options=move(np.repeat(footprint,len(offsets)),offsets)
  valid=(sh.distance(options[:,None],W[ix])*1000>=w[ix]+.01).all(1)&(sh.distance(options[:,None],N[near])>.0003).all(1)
  assert valid.any()
  delta=offsets[valid][np.argmin(np.linalg.norm(offsets[valid],axis=1))]
  t[ids]+=delta;N[ids]=move(B[ids],t[ids])
  print('bend correction',ids,delta*1000)
 return t

def check(B,S,kinds,t):
 N=move(B,t)
 a,b=sh.STRtree(N).query(N,predicate='intersects');ok=a<b;a=a[ok];b=b[ok]
 area=sh.area(sh.intersection(N[a],N[b]))*1e6;bad=area>1e-7
 print('overlap',bad.sum(),list(zip(a[bad],b[bad],area[bad]))[:8])
 W=sh.transform(S,lambda x:x*F)
 L=sh.STRtree(N)
 for name,p in zip(('avenue','collector','local','lane'),(12,8,4.5,2.5)):
  ix=np.flatnonzero(kinds==name);i,j=L.query(W[ix],predicate='dwithin',distance=.025)
  d=sh.distance(N[j],W[ix[i]])*1000;print(name,np.percentile(d,[0,1,5,50]),sum(d<p),j[d<p][:20])
 return N
if __name__=='__main__':
 import json,gzip
 z=json.load(gzip.open(Path(__file__).with_name('plan-67.json.gz')))
 B=np.array([shape(r['geometry'])for r in z['shells']+z['special65']])
 K=np.array(list(map(shape,z['blocks'])))
 axes={**z['network'],'rail':z['rail']}
 S=np.array([shape(g)for a in axes.values()for g in a])
 kinds=np.array([k for k,a in axes.items()for _ in a])
 t,own,hard=fit(B,K,[q[:2]for q in z['walls65']],S,kinds,z['functions66'])
 t=clear_bends(B,S,kinds,t,[q[:2]for q in z['walls65']])
 np.savez('/tmp/m77/t.npz',t=t,own=own,hard=hard)
 check(B,S,kinds,t)

