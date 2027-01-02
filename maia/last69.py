"""Last service streets on the outer holdings, then consolidate very close meetings."""
from trades69 import *
def outer(R,E,rec,r):
 book={n:g for n,k,g in rec}
 prevent=join([freeway,tracks,water.buffer(.007),*sites.values(),*grounds,park])
 def arm(name,use,start,t,end=None):
  a=seq(t)
  for j,k in [(0,start),(-1,end)]:
   if k!=None:
    l=roads[k]if type(k)==int else book[k];a[j]=pair(about(l,*a[j]))
  g=bend(a)
  if g.intersects(prevent)or (end==None and min(g.boundary.geoms[-1].distance(u)for c,u in surf(R))<.018):
   print('omit',name,'blocked',g.intersects(prevent));return
  if end==None:E[key(P(g.coords[-1]))]=use
  k='lane' if end==None else 'local'
  rec.append((name,k,g));R[k].append(g);book[name]=g
  print(name,round(g.intersection(r['built']).length/g.length,2))
 arm('Gauges','west timber gate','Tithe','-4.86,-2.167 -5.036,-2.258 -5.174,-2.3 -5.264,-2.342')
 arm('Rows','allotment garden',3,'-1.324,-2.313 -1.455,-2.344 -1.559,-2.313')
 arm('Willows','osier bed',11,'-1.045,-2.282 -0.909,-2.203 -0.866,-2.079')
 arm('Hay barns','barn court',3,'-1.254,-2.637 -1.343,-2.698 -1.365,-2.777')
 arm('Furrow','pasture gate',0,'-.18,-4.051 -.151,-4.106 -.128,-4.197')
 arm('Lodge gardens','kitchen garden','Lodge','-.299,-4.004 -.37,-4.072 -.377,-4.17')
 arm('Library walk','library court','West wing','1.47,-3.61 1.539,-3.746 1.525,-3.931')
 arm('Guest house','visiting faculty','Dons','1.726,-3.57 1.81,-3.563 1.813,-3.493')
 arm('Halls','residence court','South hall','1.714,-3.951 1.775,-3.908 1.777,-3.797')
 arm('Printer','school press','Scholars','.485,2.032 .392,2.102 .268,2.142 .203,2.156')
 arm('Rail terrace','freight court','Parcels','4.477,-1.57 4.611,-1.588 4.723,-1.608')
 arm('Stone','repair yard',1,'-4.81,-1.592 -4.728,-1.506 -4.506,-1.45 -4.411,-1.403')
 arm('Weststores','timber yard',1,'-4.967,-1.624 -5.029,-1.561 -5.192,-1.59')
 # Reserve the safety aprons either side of slip roads. The detached
 # parcels between ramps cannot support houses with proper driveways.
 es=r['es'];aprons=join([v.buffer(.046) for v in slips])
 for j in [33,34,36,37,41]:
  es[j]=threshold(es[j].difference(aprons),.0006)
 r['sub']=sealed(join(es));r['built']=sealed(join([r['dense'],r['sub'],r['rural']]))
 r['newground']=join([r['newground'],aprons.difference(join([r['built'],freeway,tracks,r['wood'],water])) .intersection(r['junctionLand'])])
def merge(R,E,rec):
 # Collapse sub-8 m junction pairs to the higher-order street. Leave trunk
 # geometry, surveyed ends and slip landings in place.
 for it in range(4):
  G=census.graph(surf(R));q=nx.Graph()
  for a,b,d in G.edges(data='length'):
   if d<.008:q.add_edge(a,b)
  if not q:break
  lines=surf(R);tree=sh.STRtree([g for c,g in lines])
  edits=defaultdict(list)
  for cluster in nx.connected_components(q):
   def score(k):
    p=census.pt(k)
    return (int(k not in E),int(min(p.distance(P(g.coords[-1])) for g in slips)>.000002),min(tree.query(p,predicate='dwithin',distance=.000002),default=99999),-G.degree(k),k)
   root=min(cluster,key=score)
   dest=pair(census.pt(root))
   touched=defaultdict(list)
   for k in cluster:
    p=census.pt(k)
    for i in tree.query(p,predicate='dwithin',distance=.000002):touched[i].append(lines[i][1].project(p))
   for i,ds in touched.items():
    edits[i].append((min(ds),max(ds),dest))
  for i,runs in edits.items():
   c,g=lines[i];pts=sh.get_coordinates(g)
   v=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
   for a,b,p in sorted(runs,reverse=True):
    before=v<a-.000003;after=v>b+.000003
    pts=np.vstack([pts[before],p,pts[after]]);v=np.r_[v[before],a,v[after]]
   idx=R[c].index(g)
   if len(pts)<2:R[c].pop(idx);continue
   l=L(pts);R[c][idx]=l
   for j,(n,k,h)in enumerate(rec):
    if k==c and h.hausdorff_distance(g)<.00002:rec[j]=(n,k,l)
  print('junction groups',nx.number_connected_components(q))
def last():
 R,E,paths,rec,r=streets2()
 outer(R,E,rec,r);merge(R,E,rec)
 G=census.graph(surf(R))
 print(report(R,E),'shortest',min(d for a,b,d in G.edges(data='length')))
 return R,E,paths,rec,r
if __name__=='__main__':last()
