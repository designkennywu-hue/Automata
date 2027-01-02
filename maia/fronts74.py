"""Measure the exposed cuts in walk triangles against the built walls."""
from pack74 import *
from edges73 import boundary
def audit():
 b.read();m,meta=pack.load(b.here/'world.bin.gz')
 _,_,_,edges,_=boundary(m,{'walk'})
 # A frontage notch is an outside edge shared with a footprint. Interior
 # changes of parking, pavement and planting are not frontage notches.
 edge=edges[:,:,[0,2]]*[.001,-.001]
 lens=np.linalg.norm(edge[:,1]-edge[:,0],axis=1)*1000
 tree=sh.STRtree(sh.boundary(b.fp))
 i,j=tree.query(sh.points(edge.mean(1)),predicate='dwithin',distance=.000001)
 cand=(lens[i]>.003)&sh.dwithin(sh.points(edge[i,0]),tree.geometries[j],.000001)&sh.dwithin(sh.points(edge[i,1]),tree.geometries[j],.000001)
 i=i[cand];j=j[cand];i,ix=np.unique(i,return_index=True);j=j[ix]
 # Sample the actual block shell at the pavement and in the first 3 m
 # above it. An open canopy or threshold is recorded separately below.
 n=np.ceil(lens[i]/.25).astype(int);k=np.repeat(np.arange(len(i)),n)
 d=(np.arange(len(k))-(np.cumsum(n)-n)[k]+.5)/n[k]
 pos=edges[i[k],0]*(1-d[:,None])+edges[i[k],1]*d[:,None]
 def missing(plant=None):
  arr=[]
  for name,t in m.items():
   if name.split('_')[0]not in {'b'+str(z)for z in range(7)}:continue
   if plant is not None and name==plant[0]:
    t=t.copy();t[plant[1]:plant[1]+plant[2],:,0]+=5
   # Project vertical faces to the longest horizontal edge.
   a=t[:,:,[0,2]];du=a-np.roll(a,1,axis=1);ds=(du**2).sum(2)
   pick=ds.argmin(1);row=np.arange(len(t));tall=(np.ptp(t[:,:,1],axis=1)>.05)&(ds[row,pick]<1e-8)
   arr.append(t[tall])
  v=np.concatenate(arr)
  a=v[:,:,[0,2]].astype(float);u=np.argmax(np.linalg.norm(a-np.roll(a,1,axis=1),axis=2),axis=1)
  h=np.arange(len(a));lines=sh.linestrings(np.stack([a[h,u],a[h,u-1]],1))
  p,q=sh.STRtree(lines).query(sh.points(pos[:,[0,2]]),predicate='dwithin',distance=.003)
  yes=(v[q,:,1].min(1)<pos[p,1]+3)&(v[q,:,1].max(1)>pos[p,1]+.04)
  return np.flatnonzero(~np.bincount(p[yes],minlength=len(k)).astype(bool))
 gaps=missing()
 records=meta['buildings']
 target=next(int(j[a]) for a in np.argsort(-lens[i])if 10000<j[a]<40000 and lens[i[a]]>3)
 _,key,off,num,*_=records[target]
 planted=missing((key,off,num));detected=np.sum(j[k[np.setdiff1d(planted,gaps)]]==target)
 assert detected>0
 seats=json.load(gzip.open(b.here/'building-fits-74.json.gz'))
 openCuts=[]
 for a,num in Counter(k[gaps]).items():
  ident=int(j[a]);q=seats[ident];roof=records[ident][-1]
  why='open span'if roof in ('arch','canopy','awning','vault')else 'bank lobby'if roof=='spire'else 'recessed steps' if q['builtM']-q['doorM']>.15 else 'unexplained'
  openCuts.append(dict(id=ident,reason=why,xyM=(edge[i[a]].mean(0)*1000).round(3).tolist(),lengthM=float(lens[i[a]]*num/n[a]),edge=edges[i[a]].tolist()))
 openCuts.sort(key=lambda v:-v['lengthM'])
 summary=dict(outerEdges=len(edge),notchEdges=len(i),sampleCount=len(k),buildings=len(set(j)),metres=float(lens[i].sum()),openMetres=sum(v['lengthM']for v in openCuts),reasons=Counter(v['reason']for v in openCuts),planted=dict(id=target,movedM=5,discovered=int(detected)))
 print(summary,openCuts[:1])
 (r.out/'fronts.json').write_text(json.dumps(dict(summary=summary,open=openCuts),indent=1))
if __name__=='__main__':audit()
