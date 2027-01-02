"""Read-only audit on B67. Does not depend on any intermediate road cache."""
from proof67 import *
from scipy.sparse.csgraph import dijkstra as distance67
import networkx as nx
def network(p,drive):
 z=p.z;g=nx.Graph();end=z['touch67'][0]
 def node(q):return tuple(np.round(q,6))
 def edge(u,v,m):
  if u!=v:g.add_edge(u,v,m=min(m,g.get_edge_data(u,v,default={'m':np.inf})['m']))
 points=defaultdict(list)
 for j,(i,d,u)in enumerate(zip(p.rd,p.ch,p.entry)):points[i].append((d,node(u)))
 galleries=defaultdict(list)
 for r in z['crossings64']:
  if r['role']=='foot':galleries[r['street']].append(r['km'])
 points[end['along']].append((end['chain'],node(end['point'])))
 for i,a,b,_,_ in z['links67']:
  if drive and i in (750,1233):continue
  h=p.st[i]
  ends=[(a,node(h.interpolate(a).coords[0])),(b,node(h.interpolate(b).coords[0]))]
  ends+= [(max(a,min(t,b)),q)for t,q in points[i]if a-2e-8<=t<=b+2e-8];ends.sort()
  for (u,x),(v,y) in zip(ends,ends[1:]):
   if drive and any(u<=k<v for k in galleries[i]): continue
   edge(x,y,max(.001,(v-u)*1000))
 n=len(p.fp);loc=[node(u)for u in p.entry]
 misses=[i for i,u in enumerate(loc)if u not in g]
 print('roads',drive,nx.number_connected_components(g),'gates',len(misses),misses[:4],flush=True)
 transfers=[]
 for i,u in enumerate(loc):
  if u in g:edge(i,u,max(.001,p.walk[i]))
  elif drive and p.rd[i] in (750,1233):
   r=int(p.rd[i]);road=p.st[r];s0=p.ch[i];ends=set(t for a,lo,hi,*_ in z['links67']if a==r for t in [lo,hi])
   choices=[(abs(t-s0),t,node(road.interpolate(t).coords[0]))for t in ends if node(road.interpolate(t).coords[0]) in g]
   if not choices:continue
   _,t,vertex=min(choices);part=substring(road,s0,t);m=p.walk[i]+part.length*1000
   edge(i,vertex,m);transfers.append(dict(id=i,street=r,meet=vertex,door=p.doors[i],approach=p.walk[i],walk=m,line=geo(part)))
 if drive:write(out/'transfers.json',transfers);print('walk to car',len(transfers),[round(t['walk'],1)for t in transfers],flush=True)
 unresolved=[j for j in misses if j not in g]
 order=list(range(n))+[u for u in g if isinstance(u,tuple)]
 for i in misses:g.add_node(i)
 mx=nx.to_scipy_sparse_array(g,nodelist=order,weight='m',dtype=float,format='csr');mx.indices=mx.indices.astype('i');mx.indptr=mx.indptr.astype('i')
 f=z['functions66'];pop=np.array([r['homes']*ratio for r in f]);d=np.array([r['district']for r in f]);res={}
 for use,limit in [('Fire station',1500),('Supermarket',2000),('Food within 200 m',200)]:
  ids=[r['id']for r in f if (r['ground']in ['Convenience','Supermarket','Restaurant','Tea counter','Lantern stall','Farm store','Bakery','Food counter']if limit==200 else r['ground']==use)]
  ds,_,near=distance67(mx,indices=ids,min_only=True,return_predecessors=True);ds=ds[:n];group={}
  for tag,s in [('all',d>=0),('city',d<20),('old',d==112),('north halt',d==p.names.index('North halt')),('reservoir',d==p.names.index('Reservoir'))]:
   mask=s&(pop>0);j=np.argmax(np.where(mask,ds,-1));group[tag]=[round(100*sum(pop[mask&(ds<=limit)])/sum(pop[mask]),4),round(float(ds[j]),1)if np.isfinite(ds[j])else None,int(j),int(near[j])]
  res[use]=group
  print(use,group,flush=True)
 return dict(components=nx.number_connected_components(g)-len(unresolved),onFootOnly=misses,missing=unresolved,counts=res)
def check67(p):
 z=p.z;attach(p);original=loadplan(66)
 prev={k:z[k]==original[k]for k in ['network','school66','jobs66','wallPlan','jurisdictions','rail','stations'] if k in z}
 prev.update(B71=digest(base)==z['source71'],B66=digest(home/'plan-66.json.gz')==z['source66'],routes=[q['line']for q in z['player66']['routes']]==[q['line']for q in original['player66']['routes']],jobs=all(q['jobs']==f['jobs'] for q,f in zip(z['functions66'],original['functions66'])),uses=all(q['ground']==f['ground'] for q,f in zip(z['functions66'],original['functions66'])))
 print(prev,flush=True)
 write(out/'player.json',z['player66']);write(out/'balance.json',sorted(z['infill67'],key=lambda r:-r['m2'])[:10])
 k=z['streetKit67'];u=sh.points(k['lampXY']);r=np.array([z['links67'][j][0]for j in k['lampLink']]);ll=sh.distance(u,p.st[r])*1000
 print('lamps',min(ll),flush=True)
 sites=vec([q['site']for q in z['gateSites67']]);plant=vec(z['plantable']);print('plots',sum(sh.area(plant)>0))
 h=dict(provenance=prev,walk=network(p,False),drive=network(p,True),fieldRecords=int(sum(sh.area(plant)>0)),gateOverlapM2=float(sh.area(sh.intersection(plant,sh.union_all(sites))).sum()*1e6),lampMinM=min(ll),infillArea=sum(g['m2']for g in z['infill67']),empty=z['openBlocks67'],changes=z['changes'],touch=z['touch67'])
 write(out/'final.json',h)
if __name__=='__main__':check67(atlas(67))
