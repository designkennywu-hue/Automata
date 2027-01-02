from survey66 import *
import networkx as nx
from scipy.sparse.csgraph import dijkstra
from scipy.sparse import csr_matrix
def attach(p):
 # Join a building to its own road. Keep turns and actual lengths, including bends between nodes.
 z=p.z;road=[];gates=[];inside={r['building']:r['road']for r in z['interiors65']}
 for j,q in enumerate(p.rows):
  if j<p.limit:
   a=p.m[p.lot[q['id']]];g=a[3:5];i=int(a[2])
  else:g=q['gate'];i=int(p.stree.nearest(P(g)))
  road.append(inside.get(j,i));gates.append(g)
 p.rd=np.array(road);p.doors=np.array([q['door']for q in p.rows]);p.gates=np.array(gates)
 for r in z['interiors65']:
  j=r['building'];p.doors[j]=r['doors'][0];p.gates[j]=G(r['path']).coords[0]
 s=p.st[p.rd];p.ch=sh.line_locate_point(s,sh.points(p.gates));p.entry=sh.get_coordinates(sh.line_interpolate_point(s,p.ch))
 p.walk=(np.linalg.norm(p.doors-p.gates,axis=1)+np.linalg.norm(p.gates-p.entry,axis=1))*1000
def streets(p,drive=False):
 attach(p)
 links,_=pickle.load(open(cache/'net64','rb'));g=nx.Graph()
 foot=defaultdict(list)
 for q in p.z['crossings64']:
  if q['role']=='foot':foot[q['street']].append(q)
 def node(x):return tuple(round(float(a),6)for a in x)
 roadpoints=defaultdict(list)
 for j,(i,t,x)in enumerate(zip(p.rd,p.ch,p.entry)):roadpoints[i].append((t,node(x),j))
 for i,a,b,k,h in links:
  if drive and i in (750,1233):continue
  vs=[(a,node(h.coords[0]),None),(b,node(h.coords[-1]),None)]
  vs.extend((max(a,min(t,b)),u,j) for t,u,j in roadpoints[i]if a-.00000002<=t<=b+.00000002)
  vs.sort(key=lambda x:x[0])
  for (lo,u,j),(hi,v,l) in zip(vs,vs[1:]):
   if u==v:continue
   c=next((q for q in foot[i]if lo<=q['km']<hi),None)
   if c and drive:continue
   m=max(.001,(hi-lo)*1000)
   if g.has_edge(u,v) and g[u][v]['m']<=m:continue
   g.add_edge(u,v,m=m,i=i,a=lo,b=hi,start=u,lift=c['id']if c else None)
 p.on=[node(x)for x in p.entry];p.g=g
 if drive:return
 for j,u in enumerate(p.on):g.add_edge(u,j,m=max(.001,p.walk[j]))
 n=len(p.rows);order=list(range(n))+[u for u in g if isinstance(u,tuple)]
 p.mx=csr_matrix(nx.to_scipy_sparse_array(g,nodelist=order,weight='m'),dtype=float);p.mx.indices=p.mx.indices.astype('i');p.mx.indptr=p.mx.indptr.astype('i')
 print('graph',len(g),nx.number_connected_components(g),len(set(p.on)-set(g)),flush=True)
 assert nx.is_connected(g)
def dist(p,sites):
 d,_,which=dijkstra(p.mx,indices=list(sites),min_only=True,return_predecessors=True)
 return d[:len(p.rows)],which[:len(p.rows)]
def along(p,u,v):
 d=p.g[u][v];l=substring(p.st[d['i']],d['a'],d['b'])
 if l.geom_type=='Point':return [u,v]
 return [u,*list(l.coords)[1:-1][::1 if d['start']==u else -1],v]

