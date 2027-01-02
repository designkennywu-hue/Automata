"""Maia B71 (T-150). Dead ends with one square corner are redrawn, each by what lies in front of it.
Real squares have 11% of them (15 of 141 ends), B70 had 37%. Reads the B70 plan, never writes it.
Every other street, main road and land use stays as it is. Units are km."""
from audit70 import *
from coverage69 import cover
SHARE=.11
def turn(c):
 c=np.array(L(c).simplify(.002).coords)
 if len(c)<3:return 0.,None
 v=np.diff(c,axis=0);a=np.degrees(np.arctan2(v[:,1],v[:,0]));t=np.abs((np.diff(a)+180)%360-180);i=int(t.argmax())
 return float(t[i]),c[i+1]
def closed(v,e):
 """Every dead end as a path from its junction to its tip."""
 G=census.graph(surf(v));out=[]
 for k in G:
  if G.degree(k)!=1 or k not in e or not frame.contains(census.pt(k)):continue
  path=[k];a=k;b=next(iter(G[k]))
  while G.degree(b)==2:path.append(b);a,b=b,next(i for i in G[b]if i!=a)
  path.append(b);out.append((k,path[::-1],G.degree(b)))
 return out
def trace(v,path,tree,lines):
 """Real centreline between the path nodes, with the features that carry it."""
 pts=[census.pt(k)for k in path];ids=set()
 for a,b in zip(pts,pts[1:]):
  js=[j for j in tree.query(a,predicate='dwithin',distance=3e-6)if lines[j][1].distance(b)<3e-6]
  if not js:return None,None
  def along(j):
   g=lines[j][1];s,t=g.project(a),g.project(b);return abs(t-s)
  ids.add(int(min(js,key=along)))
 out=[]
 for a,b in zip(pts,pts[1:]):
  j=min([j for j in ids if lines[j][1].distance(a)<3e-6 and lines[j][1].distance(b)<3e-6],key=lambda j:abs(lines[j][1].project(a)-lines[j][1].project(b)))
  g=lines[j][1];s,t=g.project(a),g.project(b);q=substring(g,s,t)
  c=list(q.coords)if q.geom_type=='LineString'else[pair(a),pair(b)]
  out+=c if not out else c[1:]
 return sh.remove_repeated_points(L(out),1e-7),ids
def hooks(v,e,area=None):
 lines=surf(v);tree=sh.STRtree([g for c,g in lines]);h=[];n=0
 for k,path,deg in closed(v,e):
  g,ids=trace(v,path,tree,lines)
  if g is None or area is not None and not area.contains(g.interpolate(.5,normalized=True)):continue
  n+=1;t,c=turn(g.coords)
  if 55<t<125:h.append((k,g,ids,c,deg))
 return n,h
def cut(v,g,ids,lines):
 a,b=P(g.coords[0]),P(g.coords[-1])
 for j in ids:
  c,h=lines[j]
  s=sorted(h.project(P(q))for q in g.coords if h.distance(P(q))<3e-6)
  v[c].remove(h)
  if s[0]>1e-5:v[c].append(substring(h,0,s[0]))
  if h.length-s[-1]>1e-5:v[c].append(substring(h,s[-1],h.length))
 return lines[min(ids)][0]
def redraw(v,e,n,seed=71):
 rng=np.random.default_rng(seed);v={k:list(q)for k,q in v.items()};e=dict(e);log=Counter();moved=[]
 land=dense.union(r['sub']).buffer(1e-6);sh.prepare(land)
 stop=join([prohibit,pit,*[polygon(t).buffer(-1e-5)for _,t in squares]]);sh.prepare(stop)
 names=[g for t,c,g in n];nt=sh.STRtree(names)
 total,found=hooks(v,e)
 nodes=sh.STRtree([census.pt(k)for k in census.graph(surf(v))])
 keep={}
 for i,g in enumerate(r['ds']+[r['sub']]):
  m=[h for h in found if g.contains(h[1].interpolate(.5,normalized=True))]
  for h in m:keep[h[0]]=any(names[j].hausdorff_distance(h[1])<4e-5 for j in nt.query(h[1]))
  free=[h for h in m if not keep[h[0]]];rng.shuffle(m)
  want=max(0,int(round(SHARE*.75*sum(g.contains(census.pt(k))for k in e)))-sum(keep[h[0]]for h in m))
  for h in [h for h in m if not keep[h[0]]][:want]:keep[h[0]]=True
 order0=[h for h in found if h[0]in keep and not keep[h[0]]];rng.shuffle(order0)
 for k,g,_,corner,deg in order0:
  lines=surf(v);gs=[x for c,x in lines];tree=sh.STRtree(gs)
  js=[j for j in tree.query(P(g.coords[-1]),predicate='dwithin',distance=3e-6)]
  ids=[int(j)for j in tree.query(g)if gs[j].intersection(g.buffer(2e-6)).length>2e-5]
  if not ids or deg<3:log['skip']+=1;continue
  root=np.array(g.coords[0]);cp=np.array(corner);d=g.project(P(cp))
  stem=substring(g,0,d).simplify(.0005);cp=np.array(stem.coords[-1]);s0=np.array(stem.coords[-2]);u=(cp-s0)/np.linalg.norm(cp-s0)
  tail=substring(g,d,g.length).simplify(.0005);w=np.array(tail.coords[1])-cp;w/=np.linalg.norm(w)
  others=[j for j in range(len(gs))if j not in ids]
  near0=[gs[j]for j in tree.query(g.buffer(.2))if j not in ids]
  # The parts of the carrying features beyond the junction still block and still receive.
  for j in ids:
   rest=gs[j].difference(g.buffer(3e-6));near0+=[x for x in sh.get_parts(rest)if x.geom_type=='LineString'and x.length>1e-5]
  hit=next((q for x in near0 for q in x.coords if abs(q[0]-root[0])+abs(q[1]-root[1])<4e-6),None)
  if hit is not None and len(stem.coords)>1:stem=L([hit,*list(stem.coords)[1:]]);g0=L([hit,*list(g.coords)[1:]])
  else:g0=g
  net=sh.union_all(near0);ends=sh.points([q for x in near0 for q in (x.coords[0],x.coords[-1])])
  base=root
  def ok(l,through):
   if not land.covers(l)or stop.intersects(l):return False
   lo,hi=.022,l.length-(.022 if through else 0)
   if l.length<.026:return False
   return substring(l,min(lo,l.length*.6),max(hi,lo+.001)).distance(net)>(.0205)
  def ray(p,z):
   """First street met from p in direction z, if it can be joined cleanly there."""
   x=L([p+z*2e-5,p+z*.2]).intersection(net)
   if x.is_empty:return None,None
   q=min(sh.get_coordinates(x),key=lambda c:np.linalg.norm(c-p));m=np.linalg.norm(q-p)
   j=min(range(len(near0)),key=lambda i:near0[i].distance(P(q)));t=vec(near0[j],near0[j].project(P(q)))
   clean=abs(t@z)<.62 and not len(nodes.query(P(q),predicate='dwithin',distance=.0205))and sh.distance(ends,P(q)).min()>.021
   return m,(q if clean else None)
  made=None;roll=rng.random()
  m1,q1=ray(cp,u);m2,q2=ray(np.array(g.coords[-1]),w)
  stemc=list(stem.coords)
  ways=[]
  if q1 is not None and m1<.11:ways.append((.34,'through, straight on',stemc[:-1]+[tuple(q1)],True))
  if q2 is not None and m2<.055:ways.append((.22,'through, round the bend',list(g0.coords)[:-1]+[tuple(q2)],True))
  room=(m1 if m1 is not None else .2)-.024
  if room>.012:ways.append((.30,'straight, longer',stemc[:-1]+[tuple(cp+u*min(room,rng.uniform(.012,.045)))],False))
  ways.append((.20,'straight, shorter',stemc,False))
  sw=u*rng.uniform(.75,.95)+w*rng.uniform(.25,.6);sw/=np.linalg.norm(sw);m3,_=ray(cp,sw)
  room=(m3 if m3 is not None else .2)-.024
  if room>.018:ways.append((.24,'slow bend',stemc+[tuple(cp+sw*min(room,rng.uniform(.018,.045)))],False))
  ways.append((.0001,'shut',None,False))
  while ways:
   pr=np.array([x[0]for x in ways]);i=int(rng.choice(len(ways),p=pr/pr.sum()));_,name,c,thr=ways.pop(i)
   if c is None:made=(name,None,False);break
   l=sh.remove_repeated_points(L(c),1e-6)
   if ok(l,thr):made=(name,l,thr);break
  name,l,thr=made
  c0=cut(v,g,ids,lines);why=e.pop(k,'court');log[name]+=1
  if l is not None:
   v[c0].append(l);moved.append((name,g,l))
   if not thr:e[key(P(l.coords[-1]))]=why
  else:moved.append((name,g,None))
 return v,e,log,moved
def settle(v,e,n):
 # Drop register lines whose street was redrawn, then join as in B70.
 splitroads(v,[(census.pt(k),t)for k,t in e.items()])
 # Two spellings of one junction, a millimetre apart, become one.
 G=census.graph(surf(v));main0={key(P(q))for c in('avenue','collector')for g in v[c]for q in g.coords}
 for a,b,d in list(G.edges(data='length')):
  if d>1e-5:continue
  if b in main0:a,b=b,a
  if b in main0:continue
  p=tuple(pair(census.pt(a)))
  for c in('local','lane'):v[c]=[L([p if key(P(q))==b else q for q in g.coords])if g.distance(census.pt(b))<3e-6 else g for g in v[c]]
  for c in('local','lane'):v[c]=[sh.remove_repeated_points(g,1e-7)for g in v[c]if g.length>1e-5]
 v,e,c=tidy(v,e,[]);print('tidy',c)
 tree=sh.STRtree([g for c,g in surf(v)]);gs=tree.geometries
 n=[(t,c,gs[j])for t,c,g in n for j in tree.query(g.buffer(1e-4))if gs[j].hausdorff_distance(g)<4e-5]
 return v,e,n
if __name__=='__main__':
 v,e,n,hp,q=load70('plan')
 print('before',{k:(lambda a:(a[0],len(a[1])))(hooks(v,e,g))for k,g in [('dense',dense),('sub',r['sub']),('villages',r['rural'])]},'combs',[(t['size'],t['mouths'][1])for t in combs(v)])
 v1,e1,log,moved=redraw(v,e,n,int(sys.argv[1])if len(sys.argv)>1 else 73);print(log)
 v1,e1,n1=settle(v1,e1,n);print('named',len(n),len(n1))
 print('after',{k:(lambda a:(a[0],len(a[1])))(hooks(v1,e1,g))for k,g in [('dense',dense),('sub',r['sub'])]},'combs',[(t['size'],t['mouths'][1])for t in combs(v1)])
 print(check(v1,e1,dense));print(cover(v)(dense),cover(v1)(dense))
 (cache/('ends71'+(sys.argv[1]if len(sys.argv)>1 else ''))).write_bytes(pickle.dumps((v1,e1,n1,moved)))
