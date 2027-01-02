"""Measure gaps across projected intervals on the underside triangles."""
from edges73 import *
def gaps(E,labels,m):
 src={k.split('_')[0]for k in m if k.startswith(('underramp','underrail','underbridge','undermotor','gallery'))}
 # Every point is interpolated on its span face. Store endpoints of
 # each interval separately so outlying corners cannot hide in averages.
 out=[[]for _ in E];tree=sh.STRtree(sh.linestrings(E[:,:,[0,2]]))
 for name in sorted(src):
  t=walls(m,{name});p=t[:,:,[0,2]]
  lo=p.min((0,1))-.005;hi=p.max((0,1))+.005
  sub=tree.query(sh.box(*lo,*hi))
  if not len(sub):continue
  a,l,h,A,B=contact(E[sub],t,flat=True)
  for k,u,v,d,g in zip(sub[a],l,h,A,B):
   if v-u>1e-6:out[k].append([name,*np.round([u,v,d,g],6).tolist()])
 return [dict(layer=str(label),edge=edge.round(6).tolist(),spans=spans,maxAbsM=max((abs(h)for q in spans for h in q[3:]),default=None))for edge,label,spans in zip(E,labels,out)]
