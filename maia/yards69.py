"""Open former back links where a through run is implausible, retain selected inner courts."""
from rows69 import *
from review69 import report
def openbacks(R,E,rec,r):
 G,A,aims,_=grown()
 original={key(p):why for p,why in aims}
 z={name:sh.STRtree(g)for name,g in G.items()}
 protected=sh.STRtree([v for n,c,v in rec])
 rejected=[];trimmed=[];endUses={}
 for c in ['local','lane']:
  for g in R[c][:]:
   if g.length>.192 or sh.get_num_coordinates(g)>8:continue
   a,b=key(P(g.coords[0])),key(P(g.coords[-1]))
   if not (a in original and b in original):continue
   if min(v.hausdorff_distance(g)for v in protected.geometries[protected.query(g)])<.001 if len(protected.query(g))else False:continue
   if any(g.hausdorff_distance(v)<.0005 for v in z[c].geometries[z[c].query(g)]):continue
   u=g.centroid
   # Older shop courts remain porous. Retain doglegs to a more distant street.
   if u.within(wall)or u.distance(P(market))<.29 or u.within(r['ds'][17]):continue
   if u.within(r['sub']) and g.length>.126:continue
   if (u.distance(P(1.1,-.66))<.65 or u.within(r['ds'][19]))and g.length>.114:continue
   # A side entrance or station walk already requires the connecting lane.
   if any(substring(g,.006,g.length-.006).distance(h)<.00001 for h in protected.geometries[protected.query(g)]):continue
   R[c].remove(g);rejected.append(g);E[a]=original[a];E[b]=original[b]
 print('rear links omitted',len(rejected))
 return rejected
def inspect(R,E,rec,r):
 quick(R);print(report(R,E))
 for x,y in [(.57,-.89),(1.54,-.41),(2.652,-1.327),(1.696,2.728)]:print(x,census.sample(R,(x,y))['endPct'])
def test():
 R,E,paths,rec,r=front()
 openbacks(R,E,rec,r)
 inspect(R,E,rec,r)

def superblocks(R,E,rec,r):
 # Select minor cuts between neighbouring cells which can share one yard.
 # Never erase a carrier street, a named street or a line which feeds another.
 named=sh.STRtree([v for n,c,v in rec]);gs=surf(R);tree=sh.STRtree([v for c,v in gs]);seen=[]
 for t in rows(R):
  if t['count']<4:continue
  c=t['centres']
  for x,y in zip(c,c[1:]):
   h=L([x,y]);p=h.centroid
   if any(p.distance(q)<.166 for q in seen)or p.distance(P(market))<.34:continue
   for i in tree.query(h,predicate='crosses'):
    k,v=gs[i]
    if k not in ('local','lane')or v.length>.291 or v.length<.036 or v not in R[k]:continue
    if any(g.hausdorff_distance(v)<.0001 for g in named.geometries[named.query(v)]):continue
    core=substring(v,.003,v.length-.003)
    if len(tree.query(core,predicate='intersects'))>1:continue
    if any(key(P(v.coords[j])) in E for j in [0,-1]):continue
    if any(sum(1 for j in tree.query(P(v.coords[z]),predicate='dwithin',distance=.000002)if j!=i and min(P(tree.geometries[j].coords[y0]).distance(P(v.coords[z]))for y0 in (0,-1))>.003)==0 for z in (0,-1)):continue
    R[k].remove(v);seen.append(p);break
 print('merged courts',len(seen))
def work():
 R,E,paths,rec,r=front()
 openbacks(R,E,rec,r);superblocks(R,E,rec,r)
 inspect(R,E,rec,r)
 (cache/'yard69').write_bytes(pickle.dumps((R,E,paths,rec,r)))
def yards():return pickle.loads((cache/'yard69').read_bytes())
if __name__=='__main__':work()
