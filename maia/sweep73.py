"""Sweep the full running width under a 5 m ceiling. Intersect actual
triangles with a series of sloping rectangular prisms by separating axes."""
from streets73 import np,sh,b,r,defaultdict,Counter,json
import fit73 as f,streets73 as s,pack73 as pack
def test(v,half):
 ok=np.ones(len(v),bool)
 edge=np.roll(v,-1,axis=1)-v
 # Triangle normal plus the nine crossed box and triangle edges.
 def check(axis):
  a=(v*axis[:,None,:]).sum(2)
  size=np.sum(half*abs(axis),axis=1)
  ok[:]&=(a.min(1)<=size+1e-9)&(a.max(1)>=-size-1e-9)
 check(np.cross(edge[:,0],edge[:,1]))
 for j in range(3):
  for e in np.eye(3):check(np.cross(edge[:,j],e))
 return ok
def scan(m,ids=range(52)):
 names=list(m)
 # Broad phase on a 1150 m bucket, then exact triangle bounds.
 triangles=np.concatenate([m[k]for k in names])
 groups=np.repeat(np.arange(len(m)),[len(m[k]) for k in names])
 lo=triangles.min(1);hi=triangles.max(1)
 boxes=sh.box(lo[:,0],lo[:,2],hi[:,0],hi[:,2])
 tree=sh.STRtree(boxes)
 answer=[];issues=[]
 for i in ids:
  g=f.fit[i];w=3.3 if i<4 else 1.8
  d,z=f.profiles[i];p=sh.get_coordinates(g)
  u=np.unique(np.r_[d,np.arange(0,g.length,2.),f.distances(p)])
  u=u[np.r_[True,np.diff(u)>.03]];u[-1]=g.length
  pt=f.station(g,u)
  if i<4:pt+=f.normal(g,u)*np.interp(u,f.widths[i][0],f.slides[i])[:,None]
  pt*=[1,-1]
  z=np.interp(u,d,z)
  v=pt[1:]-pt[:-1];ds=np.linalg.norm(v,axis=1);v/=ds[:,None];n=v[:,::-1]*[-1,1]
  mid=(pt[1:]+pt[:-1])*.5
  half=abs(v)*ds[:,None]*.5+abs(n)*w
  a,t=tree.query(sh.box(*(mid-half).T,*(mid+half).T))
  # 15 cm step limit and 5 m headroom. Slightly shrink the two side
  # faces to avoid counting a common edge with a retaining wall as a cut.
  hit=(hi[t,1]>np.minimum(z[a],z[a+1])+.15)&(lo[t,1]<np.maximum(z[a],z[a+1])+5)
  a,t=a[hit],t[hit]
  diff=triangles[t][:,:,[0,2]]-mid[a,None]
  along=(diff*v[a,None]).sum(2)
  across=(diff*n[a,None]).sum(2)
  level=triangles[t,:,1]-z[a,None]-(along/ds[a,None]+.5)*np.diff(z)[a,None]
  loc=np.stack([along,across,level-2.575],axis=2)
  extent=np.c_[ds[a]/2,np.full(len(a),w-.002),np.full(len(a),2.425)]
  ok=(loc.min(1)<=extent).all(1)&(loc.max(1)>=-extent).all(1)
  if ok.any():ok[ok]=test(loc[ok],extent[ok])
  a,t=a[ok],t[ok]
  summary=Counter(names[k].split('_')[0]for k in groups[t])
  answer.append(dict(axis=i,panels=len(mid),length=g.length,width=w*2,strikes=len(t),kinds=summary))
  if len(a):
   for cause in summary:
    sub=np.flatnonzero([names[k].split('_')[0]==cause for k in groups[t]])
    k=sub[0];chain=u[a[sub]]
    issues.append(dict(axis=i,obstacle=cause,triangles=len(sub),chain=[float(chain.min()),float(chain.max())],xy=mid[a[k]].tolist(),height=z[a[k]],triangle=triangles[t[k]].tolist()))
   print(i,len(t),dict(summary),flush=True)
 return dict(routes=answer,hits=issues)
if __name__=='__main__':
 s.read();f.read();m,_=pack.load(b.here/'world.bin.gz')
 data=scan(m)
 print('issues',len(data['hits']))
 (r.out/'sweep.json').write_text(json.dumps(data,indent=2))
