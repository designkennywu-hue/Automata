"""Test drives for the detailed area: every street and lane both ways, in the right-hand lane, plus the main roads round it."""
import sys;sys.path[:0]=['maia/detail']
import json,numpy as np,build as B
from shapely.geometry import LineString as LS
import shapely as sh
E=B.E;g=E.Ground(B.M.fixer(E.P));o=[]
def add(n,l,off,w):
 if l.length<40:return
 for d,z in((1,l),(-1,l.reverse())):
  q=z.parallel_offset(off,'right')if off else z;q=q if q.geom_type=='LineString'else max(q.geoms,key=lambda t:t.length)
  if B.Pt(q.coords[0]).distance(B.Pt(z.coords[0]))>20:q=q.reverse()
  t=np.arange(3,q.length-3,.8);a=sh.get_coordinates(sh.line_interpolate_point(q,t));b=sh.get_coordinates(sh.line_interpolate_point(q,np.minimum(t+6,q.length)));c=sh.get_coordinates(sh.line_interpolate_point(q,np.maximum(t-6,0)));u,v=b-a,a-c;k=abs(np.arctan2(u[:,0]*v[:,1]-u[:,1]*v[:,0],(u*v).sum(1)));s=np.clip(np.sqrt(3./np.maximum(k/6,1e-4)),4,w);s=np.array([s[max(0,i-4):i+30].min()for i in range(len(s))]);y=g.H([a[0][0]],[a[0][1]])[0]if E.P.contains(B.Pt(a[0]))else B.M.H(*a[0]);o.append(dict(name=n+(' up'if d>0 else' back'),kind='car',y=float(y),targets={},points=np.round(np.c_[a[:,0],-a[:,1],s],2).tolist()))
for n,h,c,l,nl,pk in B.RD:
 for i,z in enumerate(B.lines(l.intersection(B.ZONE.buffer(60)),40)):add(f'{n} {i}',z,{3:5.,2:4.2}.get(nl,(1.6 if h>5 else 0.)+(0 if h!=4 else .3)),12)
for i,(n,w,r,k,l)in enumerate(E.X.ST):
 if k=='lane':add(f'{n} {i}',l,0,8)
json.dump(o,open('maia/detail/drives.json','w'));print(len(o),'drives')
