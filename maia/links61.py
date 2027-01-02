from fabric import *
from scipy.sparse.csgraph import connected_components
from scipy.sparse import csr_matrix
from shapely.ops import nearest_points
def groups(r):
 all1=[*r['roads'],*r['spurs'],*r['local'],*r['walks']]
 a,b=sh.STRtree(all1).query(all1,predicate='dwithin',distance=.0001)
 n,lab=connected_components(csr_matrix((np.ones(len(a)),(a,b)),shape=(len(all1),len(all1))),directed=False)
 return [sh.MultiLineString([g for i,g in enumerate(all1)if lab[i]==j])for j in range(n)]
def join(r):
 orphan=groups(r);extra=[]
 for s in orphan[1:]:
  # Station passage continues across the two platforms. Other separated groups have a farm underpass.
  if s.distance(r['station'])<.15:a,b=nearest_points(s,r['station'])
  else:a,b=nearest_points(s,orphan[0])
  extra.append(line([a,b]))
 r['crossings']=extra;r['spurs']+=extra
 return r
def steep(r):
 k=r['k'];pieces=[]
 for j,l in enumerate(r['roads']+[r['railway'],r['hw']]):
  l=l.intersection(bounds)
  steps=np.linspace(0,l.length,240)
  h=z(k,*sh.get_coordinates(sh.line_interpolate_point(l,steps)).T)
  ix=np.where(abs(np.diff(h)/np.diff(steps))>(28 if j==5 else 68))[0]
  if len(ix):
   for part in np.split(ix,np.where(np.diff(ix)>5)[0]+1):
    pieces.append((j,substring(l,max(0,steps[part[0]]-.055),min(l.length,steps[part[-1]+1]+.055))))
 return pieces
