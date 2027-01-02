"""Clearance over the whole projected crossing, including the shoulders."""
from trips73 import *
import pack73 as pack
from edges73 import walls
from over73 import one,roadmesh
from checkroads73 import Probe
def guides():
 for i in [42,15,23,8,11,48,49]:
  g=f.fit[i];q=sh.get_coordinates(g);y=None
  for m,t,first in approach(i):
   if first:
    q=np.vstack([motor(m,t-130,t),q]);y=f.profile(m,t-130)
   else:q=np.vstack([q,motor(m,t,t+130)])
  save('car'+str(i),q,'car',y,{})
def overlap(m):
 stats=[]
 for upper,lower,limit in [('ramp8','water',6),('ramp11','water',6),('motor1','ramp48',7.35),('ramp47','ramp48',7.35),('undermotor1','ramp48',5),('underramp47','ramp48',5)]:
  x=one(*roadmesh(m,{lower}),walls(m,{upper}).astype(float))
  j=np.argmin(x[:,2])
  rec=dict(upper=upper,lower=lower,minimum=float(x[j,2]),corners=len(x),at=x[j,[0,3,1]].tolist())
  if limit!=7.35:rec['passed']=bool(x[j,2]>=limit)
  stats.append(rec);print(rec)
 centres=[]
 for i,j,x,y,k,h,other,need,*_ in s.events:
  if k!='stack'or i!=48:continue
  a=f.fit[i];otherAxis=f.fit[j]
  pin=Point(x*1150,y*1150)
  values=sh.get_parts(a.intersection(otherAxis))
  if not len(values):centres.append(dict(road=j,miss=True));continue
  hit=values[np.argmin(sh.distance(values,pin))]
  pos=np.array(hit.coords[:1])*.001
  def height(n,h):
   # The common surface is cut out of the ramp and belongs to
   # its parent motorway. Read it from that surface at the crossing.
   names=[('motor'if n<4 else 'ramp')+str(n)]
   if n>=4:names+=['motor'+str(k)for k,start in f.links[n]]
   return float(Probe(m,names).query(pos,np.array([h]))[0])
  z=height(48,h);w=height(j,other)
  centres.append(dict(road=j,position=pos.tolist(),moveM=pin.distance(hit),level=z,other=w,gap=abs(z-w)))
 print(centres)
 result=dict(whole=stats,centres=centres,excluded=[])
 (r.out/'overlaps.json').write_text(json.dumps(result,indent=1))
 assert all(q.get('passed',True) for q in stats) and all(q.get('gap',0)>=7.35 for q in centres)
if __name__=='__main__':
 s.read();f.read()
 import sys
 if sys.argv[1]=='guides':guides()
 else:overlap(pack.load(b.here/'world.bin.gz')[0])
