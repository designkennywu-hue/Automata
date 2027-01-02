"""Door links and walk catchments, measured on the B77 plan."""
import numpy as np, shapely as sh
from scipy.sparse.csgraph import dijkstra
from scipy.sparse import csr_matrix
from collections import defaultdict

class Paths:
 def __init__(self,fp):
  self.fp=fp
  # Tiny inward tolerance only for coincidence of path endpoints with a wall.
  self.solid=sh.buffer(fp,-1e-8,join_style='mitre')
  self.tree=sh.STRtree(self.solid)
 def connect(self,a,b):
  # Add only corners of buildings actually blocking the current best path.
  vertices=np.array([a,b]);seen=set()
  for _ in range(30):
   l,r=np.triu_indices(len(vertices),1)
   seg=sh.linestrings(np.stack([vertices[l],vertices[r]],axis=1))
   i,j=self.tree.query(seg,predicate='intersects')
   deny=np.isin(j,list(seen));length=sh.length(seg)
   length[i[deny]]=0
   g=csr_matrix((length,(l,r)),shape=(len(vertices),)*2)
   g.eliminate_zeros()
   dist,prev=dijkstra(g,directed=False,indices=0,return_predecessors=True)
   if not np.isfinite(dist[1]):return None
   path=[1]
   while path[-1]:path.append(prev[path[-1]])
   line=sh.LineString(vertices[path[::-1]])
   more=set(self.tree.query(line,predicate='intersects'))-seen
   if not more:return line
   seen|=more
   if len(seen)>48:return None
   vertices=np.vstack(([a,b],np.unique(sh.get_coordinates(self.fp[sorted(seen)]),axis=0)))
 def doors(self,fn,S,t):
  a=np.array([r['door'] for r in fn])+t
  sid=np.array([r['street'] for r in fn])
  # Project onto the same street. Retain fixed meeting points for special sites.
  entry=sh.get_coordinates(sh.line_interpolate_point(S[sid],sh.line_locate_point(S[sid],sh.points(a))))
  entry[41849:]=np.array([q['entry'] for q in fn[41849:]])*1.15
  paths=sh.linestrings(np.stack([a,entry],1))
  i,j=self.tree.query(paths,predicate='intersects')
  print('doors needing a bend',len(set(i)),len(np.unique(i[i==j])),flush=True)
  for k in np.unique(i):
   l=self.connect(a[k],entry[k])
   if l is None:print('closed',k,flush=True);continue
   paths[k]=l
  i,j=self.tree.query(paths,predicate='intersects')
  print('bad approaches',len(i),i[:10],flush=True)
  assert len(i)==0
  assert sh.distance(sh.boundary(self.fp),sh.points(a)).max()<1e-8
  assert sh.distance(S[sid],sh.points(entry)).max()<1e-8
  return a,entry,paths
if __name__=='__main__':
 import pickle
 from move77 import move
 B,S,K,kinds,fn,walls=pickle.load(open('/tmp/m77/inputs','rb'))
 t=np.load('/tmp/m77/t.npz')['t']
 Paths(move(B,t)).doors(fn,sh.transform(S,lambda x:x*1.15),t)

def reach(z,S,entry,paths,stations):
 import networkx as nx
 fn=z['functions66'];n=len(fn);points=defaultdict(list);graph=nx.Graph()
 for i,(q,e,l) in enumerate(zip(fn,entry,paths)):
  k=q['street'];points[k].append((S[k].project(sh.Point(e)),i,l.length*1000))
 for i,p in enumerate(stations):
  x=sh.Point(p.coords[-1]);k=int(sh.STRtree(S).nearest(x))
  points[k].append((S[k].project(x),i+n,(p.length+x.distance(S[k]))*1000))
 def node(x):return tuple(np.round(np.array(x)/1.15,6))
 touch=z['touch67'][0]
 points[touch['along']].append((touch['chain'],node(touch['point']),0))
 for i,a,b,_,_ in z['links67']:
  def along(t):return node(S[i].interpolate(t).coords[0])
  stops=[(a,along(a)),(b,along(b))]
  for t,k,l in points[i]:
   if a-2e-8<=t<=b+2e-8:
    stops.append((t,along(t)))
    if k!=along(t):graph.add_edge(k,along(t),m=max(.001,l))
  stops.sort()
  for (p,x),(q,y) in zip(stops,stops[1:]):
   if x!=y:graph.add_edge(x,y,m=min(max(.001,(q-p)*1000),graph.get_edge_data(x,y,default={'m':np.inf})['m']))
 count=nx.number_connected_components(graph)
 print('foot graph',count,len(graph),'missing',len(set(range(n+8))-set(graph)),flush=True)
 assert count==1 and all(i in graph for i in range(n+8))
 mx=nx.to_scipy_sparse_array(graph,nodelist=list(range(n+8))+[k for k in graph if type(k)==tuple],weight='m',format='csr',dtype=float)
 mx.indices=mx.indices.astype('i');mx.indptr=mx.indptr.astype('i')
 pop=np.array([q['homes'] for q in fn]);results={}
 for q in fn:q['walk']={}
 for name,limit in [('Primary school',1000),('Middle school',1500),('Central',1500),('Fire station',1500),('Station',1500),('Supermarket',2000),('Clinic',1500),('Convenience',500),('Food within 200 m',200)]:
  ids=[q['gate'] for q in z['school66'] if q['stage']==name] or [i for i,q in enumerate(fn) if q['ground']==name]
  if name=='Station':ids=list(range(n,n+8))
  if limit==200:ids=[i for i,q in enumerate(fn) if q['ground'] in ['Convenience','Supermarket','Restaurant','Tea counter','Lantern stall','Farm store','Bakery','Food counter']]
  if not ids:continue
  d,_,near=dijkstra(mx,indices=ids,min_only=True,return_predecessors=True)
  d=d[:n];assert np.isfinite(d).all()
  for q,x,k in zip(fn,d,near):q['walk'][name]=[int(k),round(float(x),1)]
  results[name]=dict(sources=len(ids),withinM=limit,homesPercent=round(100*pop[d<=limit].sum()/pop.sum(),3),homeMetres=np.percentile(np.repeat(d,pop),[50,90,100]).round(1).tolist())
  if name.endswith('school'):
   mat=dijkstra(mx,indices=ids)[:,ids];np.fill_diagonal(mat,np.inf)
   for q in z['school66']:
    if q['stage']!=name:continue
    row=mat[ids.index(q['gate'])];q.update(nextGate=ids[np.argmin(row)],nextWalkM=round(float(min(row)),1))
 return results
