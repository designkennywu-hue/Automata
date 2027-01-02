"""Sample the shipped triangles in the same east / minus north frame as the fleet."""
import region73 as r,blocks as b, numpy as np, shapely as sh, json
from shapely.geometry import shape
from pathlib import Path
def sample(world,q,names):
 q=np.asarray(q)*1000;key=np.floor(q*[1,-1]/1150).astype(int)+50
 key=key[:,0]*100+key[:,1];result=np.full(len(q),np.nan)
 ind=np.argsort(key);codes,starts=np.unique(key[ind],return_index=True)
 for k,sites in zip(codes,np.split(ind,starts[1:])):
  keys=[n+'_'+str(k) for n in names if n+'_'+str(k) in world]
  if not keys:continue
  t=np.concatenate([world[n]for n in keys]).astype(float)
  v=t[:,:,[0,2]]*[1,-1]
  i,j=sh.STRtree(sh.polygons(v)).query(sh.points(q[sites]),predicate='intersects')
  a=v[j,0];u=v[j,1]-a;w=v[j,2]-a;m=q[sites[i]]-a
  def cr(x,y):return x[:,0]*y[:,1]-x[:,1]*y[:,0]
  det=cr(u,w);sel=det>1e-10
  y=t[j,:,1]
  result[sites[i[sel]]]=y[sel,0]+(cr(m,w)[sel]*(y[sel,1]-y[sel,0])+cr(u,m)[sel]*(y[sel,2]-y[sel,0]))/det[sel]
 return result
def quantify(a):
 return dict(n=len(a),p95=float(np.percentile(a,95)),peak=float(np.max(a)))
def audit(world):
 wet=shape(b.z['water']);shore=wet.boundary;sh.prepare(shore)
 q=np.random.default_rng(167).uniform(-8.049,8.049,(100000,2))
 y=sample(world,q,['soil','clay','water']);w=sh.contains_xy(wet,*q.T)
 near=sh.dwithin(shore,sh.points(q),.033)&~w
 err=np.abs(y-np.where(w,r.gridheight(q,3),r.gridheight(q)))
 stats=dict(missing=int(np.isnan(y).sum()),bareM=quantify(err[~near&~w]),wetM=quantify(err[w]),bankTransitionM=quantify(err[near]))
 print(stats,flush=True)
 wrong=np.flatnonzero((err>.13)&~near&~w);print('outside tolerance',len(wrong),q[wrong[:5]],flush=True)
 axes=[]
 for g in b.z['streams']:
  a=shape(g);axes.append(sh.get_coordinates(sh.line_interpolate_point(a,np.arange(0,a.length,.001))))
 s=sample(world,np.concatenate(axes),['water'])
 stats['upstream']=[]
 for i,arr in enumerate(np.split(s,np.cumsum(list(map(len,axes)))[:-1])):
  delta=np.diff(arr)
  stretches=np.split(arr,np.flatnonzero(~np.isfinite(arr))+1)
  inv=max(np.max(np.maximum.accumulate(x)-x)for a in stretches if len(x:=a[np.isfinite(a)]))
  stats['upstream'].append(dict(axis=i,metres=int(np.isfinite(delta).sum()),worstBackwardsMM=round(float(inv*1000),5),fallM=float(np.nanmax(arr)-np.nanmin(arr))))
 print('reversals mm',[a['worstBackwardsMM']for a in stats['upstream']],flush=True)
 stats['horizons']=[]
 # Sample all 2,161 azimuths on the original B63 radial intervals.
 for pr in json.loads((r.out.parent/'B63'/'hills.json').read_text())['profiles']:
  x,y,eye=pr['eye'];bearing,old,_,_=np.array(pr['samples']).T
  ray=np.linspace(.05,14,699)*1.15;rad=np.deg2rad(bearing)
  xy=np.stack([x*1.15+np.outer(np.sin(rad),ray),y*1.15+np.outer(np.cos(rad),ray)],-1)
  mask=np.max(abs(xy),axis=2)<8.05
  ground=np.full(mask.shape,-np.inf)
  ground[mask]=sample(world,xy[mask],['soil','clay','water'])
  elev=np.nanmax(np.rad2deg(np.arctan2(ground-eye,ray*1000)),axis=1)
  stats['horizons'].append(dict(site=pr['name'],b63Peak=float(old.max()),b63At=float(bearing[np.argmax(old)]),packedPeak=float(elev.max()),at=float(bearing[np.argmax(elev)]),changeFromStretchedDegrees=quantify(np.abs(elev-np.rad2deg(np.arctan(np.tan(np.deg2rad(old))/1.15))))))
 print(stats['horizons'],flush=True)
 return stats
def geometry(world,ties):
 rows=[]
 for k,t in world.items():
  if k.startswith('rim'):continue
  q=t.reshape(-1,3)
  xy=q[:,[0,2]]*[.001,-.001]
  expected=r.gridheight(xy,3 if k.startswith('water')else 0)
  bad=np.flatnonzero(abs(q[:,1]-expected)>.002)
  if not k.startswith('water')and len(bad):bad=bad[abs(q[bad,1]-r.gridheight(xy[bad],3))>.002]
  if len(bad):bad=[i for i in bad if ties.get(tuple(q[i,[0,2]]))!=q[i,1]]
  if len(bad):rows.append([k,len(bad),int(bad[0])])
 return rows
if __name__=='__main__':
 import sys
 b.read();world,manifest=r.load(Path(sys.argv[1])if len(sys.argv)>1 else b.here/'world.bin.gz')
 ties={(x,z):h for x,z,old,h in manifest['stats'].get('waterTies',[])}
 result=audit(world);result['badVertices']=geometry(world,ties)
 keys=sorted(k for k in world if k.startswith('soil'));key=keys[len(keys)*2//3]
 orig=world[key];world[key]=orig.copy();world[key][len(orig)//2,1,1]+=7
 fault=geometry(world,ties);world[key]=orig
 result['corruptionTest']={'raiseByM':7,'found':fault,'restored':world[key]is orig}
 print(result['badVertices'][:3],fault[:3])
 (r.out/'land-check.json').write_text(json.dumps(result,indent=2,allow_nan=False))
 assert not result['badVertices'] and len(fault)==1 and fault[0][0]==key and not result['missing'] and result['bareM']['peak']<=.13
 assert all(a['worstBackwardsMM']<=.001 for a in result['upstream'])
