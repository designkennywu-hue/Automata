"""Keep the suburban part of each approach in its recorded B69 position."""
from polish70 import *
def retain(v,e,n):
 def old(p):return min(R['local']+R['lane'],key=lambda g:g.distance(P(p)))
 def replace(c,g,h):
  if g not in v[c]:g=min(v[c],key=lambda b:g.hausdorff_distance(b))
  v[c][v[c].index(g)]=h
  for j,(t,k,b)in enumerate(n):
   if b.equals(g):n[j]=t,k,h
 # A former yard gate dropped out when cleaning the doubled return at Lime Wharf.
 yard=old((2.962,.267))
 if min(g.hausdorff_distance(yard) for g in v['lane'])>.01:v['lane'].append(yard);e[key(P(yard.coords[-1]))]=E[key(P(yard.coords[-1]))]
 # Restore each side up to the boundary. Take the last few metres to the shared node.
 for p,j,d in [((.113,1.252),0,.022),((3.045,.769),0,.040),((-2.507,-.832),-1,.032)]:
  b=old(p);c='lane'if b in R['lane']else 'local';g=min(v[c],key=lambda l:l.hausdorff_distance(b))
  if g.hausdorff_distance(b)<.00001 or g.hausdorff_distance(b)>.01:continue
  coords=([g.coords[0],*substring(b,d,b.length).coords]if j==0 else [*substring(b,0,b.length-d).coords,g.coords[-1]])
  replace(c,g,L(coords))
 # Union follows the earlier alignment past the last suburban plot before turning.
 b=old((2.546,-2.178));g=next(l for t,c,l in n if t=='Union')
 x=substring(b,0,b.project(P(2.559,-2.183)));y=substring(g,g.project(P(2.593,-2.216)),g.length)
 z=[*x.coords];p=pair(P(z[-1]));q=pair(P(y.coords[0]));k=np.array([2.579,-2.191])
 z.extend((1-t)**2*p+2*t*(1-t)*k+t*t*q for t in np.linspace(0,1,11)[1:-1])
 replace('local',g,L(z+list(y.coords)))
 # Take the end of Mill quay down the east side of the last field.
 c='local';g=next(g for t,_,g in n if t=='Mill quay')
 base=next(h for t,_,h in n if t=='Press')
 end=nearest_points(P(-1.007,-.459),base)[1]
 replace(c,g,L([*g.coords[:-1],end.coords[0]]))
 # End the quay cross street on the existing suburban approach.
 g=next(g for t,_,g in n if t=='Upper wharf')
 h=old((3.045,.769));p=near([g],P(3.095314,.723047))
 if p.distance(h)<.01:replace('local',g,substring(g,0,g.project(p)))
 for gate in [(-.4621,-1.5047),(-.5112,-1.5126)]:
  g=min(v['lane'],key=lambda l:l.distance(P(gate)))
  assert not g.intersects(W) and g.length<.04
  v['lane'].remove(g)
 return v,e,n
if __name__=='__main__':
 v,e,n=retain(*load70('joined'));splitroads(v,[(census.pt(k),t)for k,t in e.items()])
 print(check(v,e,dense));print(combs(v));print('pit',[(t,g.intersection(pit).length)for t,c,g in n if t=='Union'])

