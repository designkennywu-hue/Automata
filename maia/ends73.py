"""Join each outside ramp to the existing street height. All distances
measure from the street end. The motorway end and pinned spans stay fixed."""
import fit73 as f,streets73 as s,blocks as b,region73 as r
from streets73 import sh,np,Point,json
def terminals(c):
 data={};summary=[]
 for i,rows in c.trim.items():
  for j,p in rows:
   if j>=0:continue
   axis=f.fit[i];L=axis.length
   xy=sh.get_coordinates(sh.segmentize(p,.0008))*1000
   x=f.project(axis,xy);start=bool(np.median(x)<L/2)
   d=x if start else L-x
   D=float(d.max())+.2
   if i==5:D=max(D,26.)
   if i==42:D=max(D,46.86)
   oldX,oldY=f.profiles[i];oldU=oldX if start else L-oldX
   y0=b.level(f.station(axis,np.array([D if start else L-D]))*.001,1)[0]
   end=min(L,D+180.)
   X=np.unique(np.r_[oldX, D if start else L-D])
   if i==42:X=np.unique(np.r_[X,L-np.array([75.,101.,174.,200.])])
   u=X if start else L-X;old=np.interp(X,oldX,oldY)
   centre=b.level(f.station(axis,X)*.001,1)
   rise=.06425*np.maximum(0,u-D)
   Z=np.where(u<D,centre,np.clip(old,y0-rise,y0+rise))
   if i==5:
    # A higher span at the shifted crossing. Bring the level back
    # to the unaffected approach before the motorway merge.
    pin=f.streetFit5['atM'];high=f.streetFit5['streetM']+7.12
    Z=np.where(u<D,centre,np.where(u<pin,np.minimum(y0+rise,high),
               old+(high-np.interp(pin,oldX,oldY))*np.clip(1-(u-pin)/50,0,1)))
   if i==42:
    # Rise from the outer edge of avenue 6. Cap the profile relative
    # to the unadjusted plan, and meet the motorway join from below.
    plan=f.profile(i,np.interp(X,oldX[f.rows[i]['cut'][0]:],f.rows[i]['sourceM']))
    # Leave allowance for float32 across the shortest station pairs.
    crest=np.minimum.reduce([y0+.06484*np.maximum(0,u-D),plan+1.94,np.full_like(u,y0+6.34)])
    Z=np.where(u<D,centre,np.maximum(Z,crest))
   # Where the original profile is within reach, keep it exactly.
   changed=abs(Z-old)>1.e-6
   fail=[]
   for d0,kind,height,other,k in f.controls[i]:
    if kind in ('terminal','signal'):continue
    if i==5 and kind=='street':
     if np.interp(pin,X,Z)<high-.001:fail.append(['street',pin])
     continue
    p0=f.station(f.old[i],np.array([d0]))
    k0=f.project(axis,p0)[0]
    gap=np.interp(k0,X,Z)-np.interp(k0,oldX,oldY)
    if abs(gap)>.001:fail.append([kind,round(k0,2),round(gap,4)])
   m=f.links[i][0][0]
   shared=next(v for v in f.info if v['ramp']==i)
   if np.any(changed&(u>L-shared['extension']-shared['sharedToM'])):fail.append(['motor'])
   grade=100*np.abs(np.diff(Z)/np.diff(X)).max()
   rec=dict(ramp=i,start=start,flatM=D,maximumChangeM=float(abs(old-Z).max()),toM=float(u[changed].max(initial=0)),peakPct=float(grade),pins=fail)
   data[int(i)]=dict(u=X.tolist(),z=Z.tolist(),start=start,flat=D)
   summary.append(rec)
   if fail or grade>6.5 or rec['maximumChangeM']>2:print('check',rec,flush=True)
 return data,summary
if __name__=='__main__':
 import civil73 as c,sys,gzip
 from pathlib import Path
 s.read();c.prepare(Path(sys.argv[1])/'roads',original=True)
 payload,stats=terminals(c)
 (r.out/'approach-heights.json').write_text(json.dumps(stats,indent=2))
 with gzip.GzipFile(b.here/'ends-73.json.gz','wb',mtime=0)as file:file.write(json.dumps(payload,separators=(',',':')).encode())
 print('ends',len(payload))
