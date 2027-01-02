"""B69 review, part one. Re-seat the road meeting and survey the two junction lands."""
from land69 import *
def first69():
 return [pickle.loads((cache/(k+'69-first')).read_bytes())for k in ['roads','land']]
bounds69=[B(-3.96,-2.63,-2.06,-1.25),B(3.46,-1.876,4.67,-.654)]
def repair(R):
 def replace(j,a,b,guide,stop=False):
  g=roads[j];x,y=g.project(P(a)),g.project(P(b))
  h=bend([pair(g.interpolate(x)),*seq(guide),pair(g.interpolate(y))]if not stop else [pair(g.interpolate(x)),*seq(guide)])
  t=L([*substring(g,0,x).coords,*list(h.coords)[1:],*(list(substring(g,y,g.length).coords)[1:]if not stop else [])])
  c='avenue'if j==7 else 'collector';i=min(range(len(R[c])),key=lambda i:R[c][i].hausdorff_distance(g))
  R[c][i]=t
  return t
 a=replace(7,(-3.493,-2.231),(-3.005,-1.947),'-3.443,-2.112 -3.277,-1.904 -3.167,-1.913 -3.063,-1.952')
 b=replace(13,(-3.45,-1.82),(-2.941,-2.26),'-3.401,-1.817 -3.277,-1.904 -3.162,-2.062')
 c=replace(16,(-3.196,-1.668),(-3.19,-2.01),'-3.255,-1.725 -3.401,-1.817',True)
 return [a.intersection(b),c.intersection(b)]
def junctionland(r):
 # Replace cut-off ramp parcels with one coherent lease at each landing.
 e=r['es']
 e[33]=threshold(polygon('-3.02,-1.91 -2.921,-1.864 -2.75,-1.953 -2.631,-1.818 -2.524,-1.846 -2.519,-1.98 -2.76,-2.067 -2.864,-2.04').difference(join([water.buffer(.02),freeway])),.002)
 e[41]=threshold(e[41].union(polygon('3.942,-1.327 4.131,-1.287 4.266,-1.391 4.269,-1.617 3.996,-1.679 3.90,-1.581')).difference(join([freeway,tracks,water,r['dense'],*e[:41],*e[42:]])),.001)
 r['sub']=sealed(join(e));r['built']=sealed(join([r['dense'],r['sub'],r['rural']]))
 # No earlier road voids here. Explicit hill cover and service ground run
 # right to the revised cutting. The old forest outside these holdings stays.
 x,y=bounds69
 forest=polygon('-3.478,-1.99 -3.519,-1.806 -3.274,-1.707 -3.102,-1.68 -2.919,-1.701 -2.575,-1.823 -2.468,-2.024 -2.666,-2.112 -2.972,-2.132 -3.195,-2.091')
 strip=join([g.buffer(.025) for g in motor]+[g.buffer(.009)for g in slips])
 valley=polygon('-3.706,-2.143 -3.66,-2.304 -3.4,-2.406 -3.225,-2.216 -2.913,-2.044 -2.532,-2.026 -2.282,-2.248 -2.226,-1.987 -2.75,-1.699 -3.358,-1.539 -3.7,-1.763')
 right=polygon('3.815,-.70 4.3,-.658 4.524,-1.405 4.335,-1.682 4.02,-1.873 3.716,-1.754 3.716,-.842')
 area=join([valley,right,cut.intersection(join([x,y])).buffer(.055)])
 cover=join([b68['wood'],forest]).difference(join([r['built'],water.buffer(.021),tracks,strip,park]))
 r['wood']=join([b68['wood'].difference(area),cover.intersection(area)])
 r['scrub']=b68['scrub'].difference(area)
 r['newground']=area.difference(join([strip,tracks,water,r['wood'],r['built']]))
 r['verge']=strip.intersection(area)
 r['junctionLand']=area
def export():
 (R,E,paths,rec),r=first69()
 junctionland(r)
 points=repair(R)
 print([(sh.to_wkt(p,rounding_precision=3),round(p.distance(water)*1000))for p in points])
 print('forest',change(b68['wood'],r['wood']))
 (cache/'banks69').write_bytes(pickle.dumps((R,E,paths,rec,r)))
def banks():return pickle.loads((cache/'banks69').read_bytes())
if __name__=='__main__':export()

