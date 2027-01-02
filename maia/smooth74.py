"""Ease merger bends in arclength. Preserve pinned crossings, taper ends
and untouched alignments. Use only the planned and generated B73 data."""
import gzip,json,sys
from pathlib import Path
import numpy as np,shapely as sh
import fit73 as f,streets73 as s,blocks as b,region73 as r
from turn73 import curvature
def holds():
 import surface73
 wet=s.wet;areas=[s.wet,*[g.buffer(.006)for g in s.rail]]
 for path in sorted(Path(sys.argv[1]).glob('*.npz')):
  with np.load(path)as data:areas.append(sh.from_wkb(data['full'].tobytes()))
 tree=sh.STRtree(areas);result={}
 for merge in f.info:
  i=merge['ramp'];g=f.fit[i];L=g.length;start=merge['start'];shape=f.surfaces[i]
  ids=tree.query(shape,predicate='intersects')
  pieces=sh.intersection(tree.geometries[ids],shape)
  coords=sh.get_coordinates(pieces)*1000;d=f.project(g,coords)
  x=d if start else L-d
  result[i,start]=float(min(x,default=L+10))-10
  if i==42:result[i,start]=L-150
  if result[i,start]<merge['extension']+merge['sharedToM']+40:print('constrained',i,start,round(merge['extension']+merge['sharedToM'],1),round(result[i,start],2))
 return result
def ease(a):
 a=np.clip(a,0,1)
 return a*a*(3-2*a)
def soften(i,spread):
 row=f.rows[i];xyz=np.asarray(row['xyz'])
 p=xyz[:,:2];a=np.array(row['sourceM']);d=f.distances(p)
 lo,hi=row['cut'];end=len(p)-hi;u=np.r_[np.zeros(lo),a,np.full(hi,a[-1])]
 mask=np.zeros(len(d))
 for merge in f.info:
  if merge['ramp']!=i:continue
  q=d if merge['start'] else d[-1]-d
  centre=merge['extension']+merge['sharedToM']
  reach=limit[i,merge['start']]
  if i in (8,11):
   x=[f.fit[i].project(f.old[i].interpolate(pos))for pos,k,*_ in f.controls[i]if k=='water']
   reach=max(x) if merge['start']else d[-1]-min(x)
  extent=min(centre+64,reach)
  m=ease((q-(centre-32))/20)*ease((extent-q)/min(21.,max(5.,extent-centre-16)))
  mask=np.maximum(mask,m)
 for pin,role,*_ in f.controls[i]:
  if role in ('terminal','signal')or role=='water' and i in (8,11):continue
  mask*=ease((abs(u-pin)-.4)/15)
 # Convolve equally spaced arclength stations, independent of the
 # irregular source samples. Cubic taper to the untouched path.
 h=np.arange(-4*spread,4*spread+.125,.25)
 w=np.exp(-.5*(h/spread)**2);w/=sum(w)
 ids=np.flatnonzero(mask>0)
 pos=d[ids,None]+h[None]
 avg=np.column_stack([np.interp(pos,d,v)@w for v in p.T])
 move=(avg-p[ids])*mask[ids,None]
 new=p.copy();new[ids]+=move
 # Where two stack pins lie less than 0.5 m apart, preserve both.
 # Use a Hermite arc to carry their common tangent past the last pin.
 if i==48:
  stack=sorted([np.argmin(abs(u-pos))for pos,k,*_ in f.controls[i]if k=='stack'])
  for a0,b0 in zip(stack,stack[1:]):
   if d[b0]-d[a0]>=.5:continue
   c0=np.searchsorted(d,d[b0]+6.)
   from scipy.interpolate import CubicHermiteSpline
   t0=(p[b0]-p[a0])/(d[b0]-d[a0]);t1=(p[c0+1]-p[c0])/(d[c0+1]-d[c0])
   spline=CubicHermiteSpline(d[[b0,c0]],p[[b0,c0]],np.array([t0,t1]))
   new[b0+1:c0]=spline(d[b0+1:c0])
 arc=f.distances(new);length=arc[end-1]-arc[lo]
 err=np.linalg.norm(new[lo:end]-f.station(f.old[i],a),axis=1).max()
 k=abs(curvature(new));j=np.argmax(k)
 return dict(p=new,d=d,arc=arc,offset=err,length=length,radius=1/k[j],at=d[j+1],move=np.linalg.norm(move,axis=1).max(initial=0),mask=mask)
def adjust(i,result):
 row=f.rows[i];a=np.asarray(row['sourceM'])
 d=result['d'];arc=result['arc'];p=result['p'];mask=result['mask']
 D,H=f.profiles[i];chain=np.interp(D,d,arc)
 # Project vertical constraints onto the new arclength. Preserve
 # plan heights and the entire shared motorway surface.
 z0=H.copy();lo=z0.copy();hi=z0.copy()
 src,end=row['cut'];stop=len(d)-end
 baseline=f.profile(i,np.interp(D,d[src:stop],a))
 active=np.interp(D,d,mask)>.00001
 for merge in f.info:
  if merge['ramp']!=i:continue
  q=D if merge['start']else d[-1]-D
  j=merge['motor']
  common=q<merge['extension']+merge['sharedToM']-1.8
  common&=active
  active[common]=False
  if not common.any():continue
  xyz=f.station(sh.LineString(p),chain[common])
  along=f.project(f.main[j],xyz)
  z0[common]=f.profile(j,along);lo[common]=hi[common]=z0[common]
 lo[active]=np.maximum(baseline[active]-1.998,H[active]-.5)
 hi[active]=np.minimum(baseline[active]+1.998,H[active]+.5)
 if i==42:hi[active]=np.minimum(hi[active],baseline[active]+1.94)
 # A very short rounding allowance is necessary around pinned rows.
 z=f.fair(chain,z0,lo,hi,.06484)
 if z is None:return None
 return chain,z,baseline
def make():
 global limit
 s.read();f.read(original=False)
 limit=holds()
 payload=json.load(gzip.open(b.here/'joins-73.json.gz'));ends=json.load(gzip.open(b.here/'ends-73.json.gz'))
 stats=[]
 for i in range(4,52):
  # Four opposed arms need 0.30 m beside a full 3.6 m lane.
  for sigma in ([2.5,2.,1.5] if i in f.inside else [6.,5.,4.,3.,2.,1.5]):
   fit=soften(i,sigma)
   if fit['offset']>9.5 or abs(fit['length']-f.old[i].length)>10:continue
   solved=adjust(i,fit)
   if solved is not None:break
  else:
   print('unsolved',i,fit['offset'],fit['length']-f.old[i].length);continue
  chain,z,base=solved
  p=fit['p'];arc=fit['arc'];d=fit['d']
  g=sh.LineString(p)
  row=payload['axes'][str(i)]
  row['xyz']=np.c_[p,np.interp(arc,chain,z)]
  if str(i) in ends:ends[str(i)].update(u=chain.tolist(),z=z.tolist())
  if i in f.widths:
   original,left,right=f.widths[i];w=np.interp(original,d,arc)
   payload['shoulders'][str(i)]=[w,left,right]
   shape=f.ribbon(g,w,left,right)
  else:shape=f.km(g).buffer(.003,cap_style='flat',join_style='mitre')
  payload['surfaces'][i]=sh.to_geojson(shape)
  lo,hi=row['cut'];keep=(chain>=arc[lo])&(chain<=arc[len(p)-hi-1])
  for entry in payload['merges']:
   if entry['ramp']==i:
    entry.update(afterM=fit['length'],changeM=fit['length']-f.old[i].length,offsetM=fit['offset'],gradePct=max(abs(np.diff(z)/np.diff(chain)))*100,verticalM=max(abs(z[keep]-base[keep])))
  stats.append(dict(ramp=i,spread=sigma,**{k:fit[k]for k in ('radius','at','move','offset','length')}))
 print('fits',len(stats),'min',sorted([(round(p['radius'],2),p['ramp'],round(p['at'],2))for p in stats])[:15])
 if len(stats)!=48:return
 # Rebuild dividers on the eased axes, not the B73 running lanes.
 for i in sorted(f.inside):
  p=np.asarray(payload['axes'][str(i)]['xyz'])
  f.fit[i]=sh.LineString(p[:,:2])
  f.profiles[i]=np.array([f.distances(p[:,:2]),p[:,2]])
  f.widths[i]=np.array(payload['shoulders'][str(i)])
 f.median_dividers()
 payload['dividers']=[(i,sh.to_geojson(g))for i,g in f.dividers]
 for path,data in [('joins',payload),('ends',ends)]:
  with gzip.GzipFile(b.here/(path+'-74.json.gz'),'wb',mtime=0)as out:out.write(json.dumps(data,separators=(',',':'),default=f.clean).encode())
 (r.out/'curves.json').write_text(json.dumps(stats,indent=1,default=f.clean))
if __name__=='__main__':make()
