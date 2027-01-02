"""Lane-centre guidance for the car. Only the controller supplies motion."""
import fit73 as f,streets73 as s,blocks as b,region73 as r
from streets73 import np,sh,json,Point,LineString,substring
import networkx as nx
def node(p):return tuple(np.round(p,5))
def streetgraph():
 global G
 G=nx.Graph()
 for i,u,v,t,mode in b.z['links67']:
  if mode=='walk' or i in s.closed and u<s.closed[i]['km']*1.15<v:continue
  g=substring(b.streets[i],u,v)
  if not g.length:continue
  a,d=[node(g.coords[k])for k in [0,-1]]
  G.add_edge(a,d,i=i,g=g,weight=g.length*[1,1.25,1.7,4.5][int(i>=10)+int(i>=49)+int(i>=1325)])
def street(i,pt):
 g=b.streets[i];d=g.project(Point(pt));p=node(g.interpolate(d).coords[0])
 if p in G:return p
 for a,e,h in list(G.edges(data=True)):
  if h['i']!=i or h['g'].distance(Point(p))>.000008:continue
  G.remove_edge(a,e)
  for u in (a,e):
   l=substring(g,g.project(Point(u)),d);G.add_edge(u,p,g=l,i=i,weight=l.length)
  return p
 raise ValueError((i,p))
def chain(points):
 p=[];names=[]
 for u,v in zip(points,points[1:]):
  path=nx.shortest_path(G,u,v,weight='weight')
  for a,e in zip(path,path[1:]):
   edge=G[a][e];g=edge['g']
   if not names or names[-1]!=edge['i']:names.append(edge['i'])
   p.extend(list(g.coords)if node(g.coords[0])==a else list(g.coords)[::-1])
 print('roads',names)
 return np.array(p)*1000
def motor(i,beg,end):return sh.get_coordinates(substring(f.fit[i],beg,end))
def approach(i):
 out=[]
 for m,first in f.links[i]:
  h=f.fit[i];d=f.fit[m].project(Point(h.coords[0 if first else -1]))
  out.append((m,d,first))
 return out
def itinerary():
 streetgraph();a=street(363,[.811024,-1.295078]);old=street(0,b.z['town'])
 # Northern pass on the road east of the range. Continue to the
 # north entrance of H2. Circle back via H1 and a western exit.
 passes=json.load(__import__('gzip').open(b.here/'plan-67.json.gz'))['passes']['lookouts']
 via=next(x for x in passes if x['road']==19)
 hill=street(19,np.array(via['xy'])*1.15)
 def entry(i):
  _,j,x,y,*_=next(e for e in s.events if e[0]==i and e[4]=='terminal')
  return street(j,[x*1.15,y*1.15])
 ramp=entry(29);west=entry(10);back=entry(9)
 run=chain([a,old,hill,ramp]);print('waypoints',a,old,hill,ramp)
 def route(i):return sh.get_coordinates(f.fit[i])
 def connect(i,j):
  m,start,_=next(row for row in approach(i)if not row[2])
  n,end,_=next(row for row in approach(j)if row[2])
  assert m==n and end>start,(i,j,m,n,start,end)
  return motor(m,start,end)
 whole=np.vstack([run,route(29),connect(29,49),route(49),connect(49,10),route(10),chain([west,back]),route(9),connect(9,44),route(44)])
 save('tour',whole,'car',None,{'station':a,'oldTown':old,'pass':hill})
 for k in range(4):
  d=f.widths[k][0];shift=f.slides[k]
  ix=np.flatnonzero(abs(shift)>.00001)
  lo=max(0,d[ix[0]]-145);hi=min(d[-1],d[ix[-1]]+145)
  a=np.arange(lo,hi,1)
  p=f.station(f.main[k],a)+f.normal(f.main[k],a)*np.interp(a,d,shift)[:,None]
  save('motor'+str(k),p,'car',f.profile(k,lo),{})
 for i in sorted(f.inside|{36,49}):
  q=route(i);origin=0
  for m,t,first in approach(i):
   if first:
    origin=t-100;q=np.vstack([motor(m,origin,t),q]);y=f.profile(m,origin)
   else:q=np.vstack([q,motor(m,t,t+130)])
  if i not in f.inside:save('car'+str(i),q,'car',y,{})
  else:
   save('rover'+str(i),q,'rover',y,{})
   if i==51:save('car51',q,'car',y,{})
def save(name,q,kind,y,targets):
 # Smooth corners of the steering guide only. The surveyed street and
 # every physics surface retain their positions.
 from scipy.ndimage import gaussian_filter1d
 q=q[np.r_[True,np.linalg.norm(np.diff(q,axis=0),axis=1)>.04]]
 length=f.distances(q)
 print(name,round(length[-1]),'largest link',np.diff(length).max())
 a=np.arange(0,length[-1],.8)
 p=np.stack([np.interp(a,length,z)for z in q.T],axis=1)
 p=gaussian_filter1d(p,6.6 if name=='tour'else 3,axis=0,mode='nearest')
 u=np.gradient(p,axis=0);angle=np.unwrap(np.arctan2(u[:,1],u[:,0]))
 curvature=abs(np.gradient(angle,axis=0))/.8
 speed=np.clip(np.sqrt(6/np.maximum(.0001,curvature)),4.8,17)
 speed=np.sqrt(np.minimum.accumulate((speed**2+np.arange(len(p))*10)[::-1])[::-1]-np.arange(len(p))*10)
 if y is None:y=b.level(p[:1]/1000,1)[0]
 print('turn',round(float(abs(np.gradient(angle)).max()),3),'slow',np.sum(speed<6))
 rec=dict(name=name,kind=kind,y=float(y),targets=targets,points=np.c_[p*[1,-1],speed].round(3).tolist())
 (r.out/'guides').mkdir(exist_ok=True)
 (r.out/'guides'/(name+'.json')).write_text(json.dumps(rec,separators=(',',':')))
if __name__=='__main__':
 s.read();f.read();itinerary()
