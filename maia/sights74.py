"""Trace to real triangles at each landmark from the B77 eyes."""
from mass74 import *
def first(tri,o,p):
 d=p-o
 a,e,f=tri.transpose(1,0,2);e=e-a;f=f-a;w=np.cross(d,f)
 det=(e*w).sum(1);v=o-a;t=np.cross(v,e)
 with np.errstate(divide='ignore',invalid='ignore'):
  u=(v*w).sum(1)/det;k=(d*t).sum(1)/det;r=(f*t).sum(1)/det
 return np.min(r[(abs(det)>1.e-9)&(u>=-1e-8)&(k>=-1e-8)&(u+k<=1.00000001)&(r>1.e-6)],initial=np.inf)
def vec(p,z):return np.array([p[0]*1000,z,-p[1]*1000])
def survey(label):
 b.read();m,meta=pack.load(b.here/'world.bin.gz')
 # Keep full silhouettes for all landmark and tower cells, as the renderer does.
 names=[k for k in m if not (k.startswith('f') and k.split('_')[0][1:].isdigit())]
 groups={k:(v.min((0,1)),v.max((0,1)))for k in names if len(v:=m[k])}
 def candidates(o,p,spread):
  out=[]
  v=p-o;d=v[[0,2]];d/=np.linalg.norm(d)
  a=np.minimum(o,p)-spread;z=np.maximum(o,p)+spread
  for k,(lo,hi) in groups.items():
   if (lo>z).any()or(hi<a).any():continue
   t=m[k]
   w=(t[:,:,0]-o[0])*d[1]-(t[:,:,2]-o[2])*d[0]
   mask=(w.min(1)<spread)&(w.max(1)>-spread)&(t[:,:,1].max(1)>a[1])
   if mask.any():out.append(t[mask])
  return np.concatenate(out).astype(float)
 rows=[]
 for v in b.z['views66']+[v for v in b.z['lookouts66']if not v.get('rest')]:
  i=v['index'];_,key,off,n,base,h,*_=meta['buildings'][i]
  t=m[key][off:off+n].astype(float)
  o=vec(v['start'],v['eye']);target=vec(v['end'],base+h)
  side=np.ptp(t[:,:,[0,2]],axis=(0,1)).max()
  cloud=candidates(o,target,side+3)
  means=t.mean(1)
  visible=[]
  for j in np.argsort(-means[:,1]):
   x=means[j];u=first(t,o,x);a=first(cloud,o,x)
   if np.isfinite(u) and a>=u-.002/np.linalg.norm(x-o):
    visible.append([int(j),float(x[1])]);break
  rows.append(dict(target=i,name=v['name'],planVisibleM=v.get('visibleM'),eye=o.tolist(),visible=bool(visible),sample=visible))
  print(v['name'],bool(visible),flush=True)
 # A 3 m central strip from the head of street 565 to the open shed.
 i=41852;g=b.fp[i];p=np.array(b.rows[i]['door']);road=b.streets[565]
 src=road.interpolate(road.project(Point(p)))
 walk=sh.LineString([src,Point(p)])
 ix=sh.STRtree(b.fp).query(walk,predicate='dwithin',distance=.025);ix=ix[ix!=i]
 dist=sh.distance(b.fp[ix],walk)*1000
 gap=dict(street=565,approachM=walk.length*1000,closestM=float(np.min(dist)),neighbours=[int(i) for i in ix],frontSlotsM=[float(g.distance(b.fp[j])*1000)for j in range(2938,2942)])
 print('gap',gap)
 (r.out/('sights-'+label+'.json')).write_text(json.dumps(dict(views=rows,gap=gap),indent=1))
if __name__=='__main__':survey(sys.argv[1])
