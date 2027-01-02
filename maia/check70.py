"""Checks on the B70 trial streets. Prints faults and draws nothing.
For the whole city, pass the new streets, ends and area to check()."""
from trial70 import *
def check(R1,E1,area,titles=None):
 old=sh.STRtree(R['local']+R['lane'])
 fresh=[(c,g)for c in('local','lane')for g in R1[c]if not any(g.hausdorff_distance(old.geometries[i])<2e-5 for i in old.query(g))]
 out=dict(newStreets=len(fresh),cross={})
 for n,a in dict(water=water,tracks=tracks,freeway=freeway,park=park,grounds=join(grounds),**sites).items():
  b=a.buffer(-.0005);h=[np.round(pair(g.interpolate(.5,normalized=True)),2).tolist()for c,g in fresh if g.intersection(b).length>.001]
  if h:out['cross'][n]=h[:10]
 out['mainRoadsSame']=all(len(R[c])==len(R1[c])and all(a.hausdorff_distance(b)<.008 for a,b in zip(R[c],R1[c]))for c in('motor','ramp','avenue','collector'))
 out['net']=report(R1,E1)
 out['equalRows']=[x for x in repeated(R1)if area.contains(P(x[0],x[1]))]
 bl=[g for g in sh.get_parts(sh.polygonize(sh.get_parts(sh.union_all([g for _,g in surf(R1)],grid_size=1e-6))))if area.contains(g.representative_point())]
 at=lambda g:(round(g.area*1e6),np.round(pair(g.representative_point()),2).tolist())
 out['blocks']=len(bl);out['slivers']=[at(g)for g in bl if g.area<350e-6]
 out['largest']=sorted(map(at,bl),reverse=True)[:12]
 G=census.graph(surf(R1));out['shortLinks']=sum(area.contains(census.pt(a))and census.pt(a).distance(census.pt(b))<.008 for a,b in G.edges)
 return out
if __name__=='__main__':
 R1,E1,*_=pickle.loads((cache/'trial70-70').read_bytes())
 for k,v in check(R1,E1,W).items():print(k,v)
