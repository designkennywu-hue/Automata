"""Detect box chains in the projected road drawing without using the builder's tags."""
from infill69 import *
def rows(R):
 # Geometric faces, including tapered four-sided cells.
 guides=R['avenue']+R['collector']
 rings=pieces(sh.polygonize(sh.get_parts(join([t for _,t in surf(R)]))))
 g=rings[(sh.area(rings)>.0009)&(sh.area(rings)<.036)]
 simple=sh.simplify(g,.008)
 g=g[(sh.get_num_coordinates(simple)<=7)&(sh.area(g)/sh.area(sh.minimum_rotated_rectangle(g))>.62)]
 chains=[];tree=sh.STRtree(g)
 for i,l in enumerate(guides):
  front=defaultdict(list)
  ids=tree.query(l,predicate='dwithin',distance=.001)
  for j in ids:
   u=g[j];edge=u.intersection(l.buffer(.0015))
   if edge.area<.000047:continue
   p=u.centroid;d=l.project(p)
   s=vec(l,d)@((pair(p)-pair(l.interpolate(d)))[::-1]*[1,-1])
   front[int(s>0)].append((d,j))
  for v in front.values():
   v.sort();chain=[]
   for d,j in v:
    if chain and g[j].boundary.intersection(g[chain[-1]].boundary).length<.018:
     if len(chain)>=3:chains.append((i,chain))
     chain=[]
    chain.append(j)
   if len(chain)>=3:chains.append((i,chain))
 return sorted([dict(guide=i,count=len(q),centres=[list(np.round(pair(g[k].centroid),4))for k in q])for i,q in chains],key=lambda t:-t['count'])
def quick(R):
 q=rows(R);print('chains',len(q),sum(t['count']for t in q),[(t['guide'],t['count'],[float(a)for a in t['centres'][0]])for t in q[:6]])
if __name__=='__main__':quick(first69()[0][0])
