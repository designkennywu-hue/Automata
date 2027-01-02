"""Check every triangle across the full street section, including outer lanes."""
from edges73 import *
import streets73 as s, fit73 as f,blocks as b
def inspect(m):
 rows={};flags=[];raised=[]
 for key,t in m.items():
  name=key.split('_')[0]
  if name not in paved or not len(t):continue
  T=t.astype(float);p=T[:,:,[0,2]]
  xy=np.concatenate([p,p.mean(1)[:,None],(p+np.roll(p,1,1))*.5],1)
  y=T[:,:,1];y=np.c_[y,y.mean(1),(y+np.roll(y,1,1))*.5]
  plan=b.level(xy*[.001,-.001],1).reshape(y.shape)
  errors=abs(y-plan);ix=np.argmax(errors,axis=1);h=errors.max(1)
  v=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])
  slope=np.linalg.norm(v[:,[0,2]],axis=1)*100/np.maximum(1.e-12,abs(v[:,1]))
  L=np.linalg.norm(p-np.roll(p,1,axis=1),axis=2)
  altitude=abs(v[:,1])/L.max(1).clip(1.e-9)
  record=rows.setdefault(name,dict(triangles=0,checks=0,over8=0,over2cm=0,over15cm=0,peakM=0,peakSlope=0))
  record['triangles']+=len(t);record['checks']+=y.size;record['over8']+=int(sum(slope>8))
  record['over2cm']+=int(sum(h>.02));record['over15cm']+=int(sum(h>.15))
  if record['peakM']<h.max():
   i=h.argmax();record.update(peakM=float(h[i]),where=xy[i,ix[i]].tolist())
  record['peakSlope']=max(record['peakSlope'],float(slope.max()))
  for k in np.where((slope>8)|(h>.02))[0]:
   item=dict(tile=key,triangle=int(k),at=p[k].mean(0).round(5).tolist(),deltaM=round(float(h[k]),6),pct=round(float(slope[k]),5),thinM=round(float(altitude[k]),6),riseM=round(float(np.ptp(y[k])),6),planePct=round(float(abs(plan[k,:3].max()-plan[k,:3].min())*100/L[k].max()),4))
   if slope[k]>8:
    item['shortRiseM']=round(float(slope[k]*altitude[k]/100),7)
    if altitude[k]<.001:item['reason']='Submillimetre sliver at a clipped edge. Heights stored as float32.'
    else:item['reason']='Narrow clipped face interpolates the plan grid. See rise across its shortest altitude and grade along its longest edge.'
    flags.append(item)
   elif h[k]>.02:item['reason']='Interior of a flat triangle compared to bilinear grid. Shared edges checked separately.'
   if h[k]>.02:raised.append(item)
 return dict(byStrip=rows,steep=flags,delta=raised)
def approaches(m):
 from checkroads73 import Probe,road
 v=Probe(m,road);result=[]
 # One lateral sample per lane, every metre through each at-grade junction.
 for i,j,x,y,role,*_ in s.events:
  if role not in ('signal','terminal') and (i,j,role)!=(5,19,'street'):continue
  g=f.metres(b.streets[j]);d=g.project(sh.Point(x*1150,y*1150))
  chain=np.arange(max(.01,d-170),min(g.length,d+170),1.)
  here=f.station(g,chain)
  width=s.types[np.where(s.ids==j)[0][0],0]
  count=int(round(width/3.3))
  for lane in range(-count,count):
   offset=(lane+.5)*width/count
   p=(here+f.normal(g,chain)*offset)*.001
   h=b.level(p,1);top=v.query(p,h)
   err=abs(top-h);k=np.nanargmax(err)
   result.append(dict(ramp=i,road=j,role=role,lateralM=offset,checks=len(h),missing=int(np.isnan(top).sum()),maximumM=float(err[k]),atM=float(chain[k])))
 return result

def lump(m):
 # Insert a real raised point in the *interior* of the outer lane.
 # Subdivide its containing triangle in memory, keeping the rim unchanged.
 g=f.metres(b.streets[19]);d=np.array([63.47])
 pos=(f.station(g,d)-4.95*f.normal(g,d))[0]*[1,-1]
 for name,t in m.items():
  if not name.startswith('asphalt_'):continue
  p=t[:,:,[0,2]].astype(float)
  ix=np.flatnonzero(((p.min(1)<=pos)&(p.max(1)>=pos)).all(1))
  if not len(ix):continue
  sel=ix[sh.covers(sh.polygons(p[ix]),sh.Point(pos))]
  if not len(sel):continue
  k=int(sel[0]);face=t[k]
  a=np.linalg.solve(np.c_[p[k],np.ones(3)].T,np.r_[pos,1.])
  point=a@face;point[1]+=.30
  try:
   test=np.stack([face,np.roll(face,-1,axis=0),np.tile(point,(3,1))],1)
   m[name]=np.r_[t[:k],test,t[k+1:]].astype('f4')
   hit=inspect(m)
   fail=next(q for q in hit['delta']if q['tile']==name and q['triangle']==k)
   fail['reason']='Planted test point raised by 0.30 m'
  finally:m[name]=t
  return dict(vertices=face.tolist(),lateralM=-4.95,stationM=d[0],upM=.3,detected=fail,restored=m[name]is t)
 raise AssertionError('no asphalt in outer lane')
if __name__=='__main__':
 import sys
 s.read();m,_=pack.load(Path(sys.argv[1]))
 report=inspect(m)
 report['approaches']=approaches(m)
 if 'after' in sys.argv[2]:report['planted']=lump(m)
 print('steep',len(report['steep']),'height',len(report['delta']))
 for k,x in report['byStrip'].items():print(k,x)
 (r.out/(sys.argv[2]+'.json')).write_text(json.dumps(report,separators=(',',':')))
