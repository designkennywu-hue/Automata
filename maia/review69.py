"""Adversarial checks on geometry and on its noded street graph."""
from land69 import *
import copy, gzip
def before():
 return dict(motor=express,ramp=ramps,avenue=[g for i,g in enumerate(roads)if i in [0,1,3,4,5,6,7,9,11,15]],collector=[g for i,g in enumerate(roads)if i not in [0,1,3,4,5,6,7,9,11,15]],local=byways+b68['local'],lane=b68['access'])
def report(R,E):
 G=census.graph(surf(R));inside=[p for p in G if frame.contains(census.pt(p))and G.degree(p)==1]
 loose=[p for p in inside if p not in E]
 return dict(components=nx.number_connected_components(G),nodes=len(G),ends=len(inside),unassigned=len(loose),first=loose[:8])
def repeated(R):
 # Find a run of five or more cross streets at equal pitch. No fixed
 # direction or scale. Look along every surface line, not only in estates.
 small=R['local']+R['lane'];tree=sh.STRtree(small);hits=[]
 for c,l in surf(R):
  if l.length<.17:continue
  near=tree.query(l,predicate='dwithin',distance=.00002)
  data=[]
  for j in near:
   g=small[j]
   if g==l:continue
   p,t=nearest_points(l,g);a=l.project(p);b=g.project(t)
   v=vec(g,b);u=vec(l,a)
   if abs(u@v)>.57:continue
   data.append((a,v))
  data.sort(key=lambda t:t[0])
  for i in range(len(data)-4):
   batch=data[i:i+5];d=np.diff([v for v,a in batch])
   if d.mean()<.036 or np.std(d)/d.mean()>.036:continue
   if min(abs(a@batch[0][1])for v,a in batch)<.996:continue
   hits.append([*np.round(pair(l.interpolate(batch[2][0])),4).tolist(),round(d.mean()*1000,1)])
 return hits
def estate_test(R):
 # Count separate side street mouths on both distributors through Reservoir,
 # including approaches from the opposite side. A narrow verge means one gate.
 vals=[]
 for j in [4,12]:
  l=roads[j];g=b68['es'][24].buffer(.025)
  pts=[]
  for q in R['local']+R['lane']:
   if q.distance(l)>.00003 or q.distance(g)>.001:continue
   s=q.intersection(l)
   p=sh.get_parts(s)if not s.is_empty else [nearest_points(q,l)[1]]
   pts.extend([l.project(a)for a in p if a.geom_type=='Point' and g.contains(a)])
  x=np.sort(pts)
  vals.append(dict(road=j+1,mouths=int((np.diff(x)>.018).sum()+bool(len(x))),km=round(l.intersection(g).length,3)))
 return vals
def rim(R):
 G=census.graph(surf(R))
 return [sum(G.degree(u)==1 and census.pt(u).distance(b68['es'][j].boundary)<.011 for u in G)for j in [21,24,37]]
def tests(R,E):
 a=report(R,E);s=repeated(R);t=estate_test(R)
 fringe=rim(R)
 return dict(net=a,stamps=s,estate=t,rim=fringe,checks=dict(connected=a['components']==1,purpose=a['unassigned']==0,noStamp=len(s)==0,limited=sum(v['mouths']for v in t)+fringe[1]<=13))
def planted(R,E):
 a=copy.deepcopy(R)
 a['local']+=[L([(4.68,-.58),(5.33,-.72)])]+[L([(4.74+.092*j,-.45),(4.77+.092*j,-.88)])for j in range(6)]
 b=copy.deepcopy(R)
 g=max((g for g in b['local'] if g.distance(P(market))<.16 and g.length>.07),key=lambda g:g.length)
 b['local'].remove(g);b['local'].append(substring(g,0,g.length-.029))
 c=copy.deepcopy(R)
 for j,base in [(4,(1.796,2.58)),(12,(1.95,3.019))]:
  l=roads[j];d=l.project(P(base))
  for a0 in np.arange(-.192,.2,.064):
   p=pair(l.interpolate(d+a0));u=vec(l,d+a0)[::-1]*[1,-1]
   c['local'].append(L([p-.218*u,p+.215*u]))
 return dict(stamp=repeated(a),severed=report(b,E),open=estate_test(c))
if __name__=='__main__':
 R,E,paths,rec=through69()
 for K,F in [(R,E),(before(),{})]:
  d=tests(K,F)
  print('stamps',len(d['stamps']),d.pop('stamps')[:4],d,flush=True)
 print(planted(R,E))

