"""Maia B70 (T-146). Small streets for the dense city, made by splitting blocks.
B69 grew each small street out from one road, so many stopped short: rows of
stubs outside, empty land inside. Here every block between main roads is cut by
streets that run from one street to another, again and again, until the pieces
reach a real block size. Dead ends are added last, one to a block at most.
Units are km. Reads the B69 caches, never writes them.
"""
from land69 import *
from shapely.ops import nearest_points
# mean block m2, length to width, bend, chance to line up with a street opposite, chance of a court
kinds={
 'Exchange':(6800,1.5,.012,.62,.16),'Lantern Market':(2300,1.6,.07,.2,.42),'High Court':(3000,1.7,.07,.2,.25),
 'Paper Street':(3700,2.7,.03,.25,.26),'West Mill':(3600,2.6,.04,.25,.15),'Garden Town':(4600,1.6,.06,.15,.35),
 'North Steps':(3000,2.2,.06,.15,.30),'East Weir':(3800,1.7,.06,.2,.2),'Lime Wharf':(4200,2.2,.03,.25,.2),
 'Central':(4000,1.8,.035,.3,.34),'Copper Row':(8000,2.0,.015,.3,.15),'Scales':(4300,1.8,.03,.35,.15),
 'Switchback':(3800,2.1,.08,.12,.35),'Kiln Yards':(4300,1.5,.04,.25,.2),'South Common':(4500,2.4,.03,.35,.24),
 'Glasshouse':(5400,1.5,.05,.2,.42),'Freight Gate':(5200,1.7,.02,.35,.12),'Spindle':(3700,1.8,.06,.15,.35),
 'Ink Court':(2700,1.4,.07,.18,.42),'East Halt':(3700,2.6,.03,.2,.2)}
suburb=(4300,1.9,.05,.15,.30)
# Named B69 streets with a history of their own. They stay and cut the blocks like main roads.
stay=['Old Wharf','Fish quay','Bank steps','Exchange wharf','Writers','Bourse','Portico','Paper dock']
# Lines older than the blocks around them. They cross later streets at odd angles.
older=[
 ('Drovers','local','.69,-.655 .56,-.735 .405,-.80 .27,-.90 .17,-.925'),
 ('Culvert','local','.02,-.20 -.045,-.30 -.03,-.39 -.10,-.47 -.125,-.56'),
 ('Tenters','local','.72,-1.55 .60,-1.62 .52,-1.72 .44,-1.75')]
# Open squares, each with a street on every side.
squares=[('Forecourt','.812,-.884 1.05,-.974 1.038,-1.03 .815,-.968')]
def kind(p,ds):
 for i,g in enumerate(ds):
  if g.distance(p)<.0005:return kinds[names69[i]]
 return suburb
class Cutter:
 def __init__(self,main,ds,seed):
  self.rng=np.random.default_rng(seed);self.ds=ds;self.new=[];self.courts=[];self.edges=[]
  self.xy=np.zeros((60000,2));self.to=np.zeros((60000,2));self.n=0;self.main=main
  for g in sh.get_parts(sh.union_all(main,grid_size=1e-6)):
   for q in (g.coords[0],g.coords[-1]):self.mark(q,(0,0))
  self.net=sh.union_all(main);sh.prepare(self.net);self.free=None
 def mark(self,q,v):self.xy[self.n]=q[:2];self.to[self.n]=v;self.n+=1
 def onroad(self,p):return self.free is None or self.free.is_empty or self.free.distance(p)>4e-6
 def add(self,c,g):
  self.new.append((c,g));a=sh.get_coordinates(g)
  for q,z in ((a[0],a[1]),(a[-1],a[-2])):self.mark(q,(z-q)/max(1e-9,np.linalg.norm(z-q)))
 def gap(self,p):
  d=np.hypot(self.xy[:self.n,0]-p[0],self.xy[:self.n,1]-p[1]);i=int(d.argmin());return d[i],self.xy[i]
 def across(self,q):
  """The one small street that ends at q, if a street may carry straight on from it."""
  h=np.hypot(self.xy[:self.n,0]-q[0],self.xy[:self.n,1]-q[1])<3e-6
  v=self.to[:self.n][h]
  return -v[0] if len(v)==1 and abs(v[0]).sum()>.5 else None
 def front(self,f,depth):
  """A street along each river, rail or field edge, one plot in from it."""
  free=f.boundary.difference(self.net.buffer(6e-6))
  runs=[g for g in sh.get_parts(sh.line_merge(free)if free.geom_type!='LineString' else free)if g.length>.10]
  todo=[f]
  for run in runs:
   nxt=[]
   for q in todo:
    band=run.buffer(depth*self.rng.uniform(.85,1.2),quad_segs=3)
    if not q.boundary.intersects(run) or q.intersection(band).area<.0008:nxt.append(q);continue
    rest=pieces(q.difference(band));rest=[a for a in rest if a.area>.0012]
    if not rest:nxt.append(q);continue
    for a in rest:
     line=a.boundary.intersection(band.boundary.buffer(1e-7)).simplify(.004)
     line=sh.line_merge(line)if line.geom_type!='LineString' else line
     for l in sh.get_parts(line):
      if l.geom_type=='LineString' and l.length>.03:self.edges.append(l)
    nxt+=rest
   todo=nxt
  return bool(runs)
 def options(self,p,k,n=34):
  T,asp,bend,line,_=k;line*=.6;ring=p.exterior;A=p.area;rng=self.rng;out=[]
  box0=np.array(p.minimum_rotated_rectangle.exterior.coords);e=np.linalg.norm(np.diff(box0,axis=0)[:2],axis=1)
  reach=e.max()*1.6
  a=sh.get_coordinates(ring)
  starts=list(rng.uniform(0,ring.length,n))
  # Streets already met on the far side of this boundary, to carry straight across.
  if rng.random()<line:
   x,y,X,Y=p.bounds;v=self.xy[:self.n];v=v[(v[:,0]>x-1e-5)&(v[:,0]<X+1e-5)&(v[:,1]>y-1e-5)&(v[:,1]<Y+1e-5)]
   ok=sh.distance(sh.points(v),ring)<2e-6
   starts+=[ring.project(P(q))for q in v[ok]]*2
  for d in starts:
   s=ring.interpolate(d);v=np.array(pair(ring.interpolate((d+.002)%ring.length)))-np.array(pair(ring.interpolate((d-.002)%ring.length)))
   v/=max(1e-9,np.linalg.norm(v));w=np.array([-v[1],v[0]]);s0=np.array(pair(s))
   if not p.contains(P(s0+w*.002)):w=-w
   if not p.contains(P(s0+w*.002)):continue
   g0,q=self.gap(s0)
   t=rng.normal(0,.05+bend)
   if g0<.004:
    u0=self.across(q)
    if u0 is None or u0@w<.86:continue
    s0=np.array(q);w=u0;t*=.4;v=np.array([-w[1],w[0]])
   elif g0<.021:continue
   w=w*np.cos(t)+v*np.sin(t)
   hit=L([s0+w*.0015,s0+w*reach]).intersection(ring)
   if hit.is_empty:continue
   pts=[np.array(c)for c in sh.get_coordinates(hit)];z=min(pts,key=lambda c:np.linalg.norm(c-s0))
   g1,q=self.gap(z)
   if g1<.012:
    u0=self.across(q);a=q-s0;a/=max(1e-9,np.linalg.norm(a))
    if u0 is None or u0@a>-.9 or ring.distance(P(q))>3e-6 or rng.random()>line:continue
    z=np.array(q)
   elif g1<.021:continue
   if not self.onroad(P(z)) or not self.onroad(P(s0)):continue
   u=z-s0;m=np.linalg.norm(u)
   if m<.024:continue
   u/=m;zz=ring.project(P(z));tv=np.array(pair(ring.interpolate((zz+.002)%ring.length)))-np.array(pair(ring.interpolate((zz-.002)%ring.length)));tv/=max(1e-9,np.linalg.norm(tv))
   square=abs(u@tv)
   if square>.55:continue
   c=.5*(s0+z)+np.array([-u[1],u[0]])*rng.normal(0,bend)*m
   g=L([s0,s0+(c-s0)*1.0,z])if bend>.02 and m>.045 else L([s0,z])
   if g.crosses(ring) and g.intersection(ring).length<1e-9 and len(sh.get_coordinates(g.intersection(ring)))>2:continue
   if not p.buffer(2e-6).covers(g):continue
   parts=[x for x in sh.get_parts(sh.polygonize(sh.get_parts(sh.union_all([ring,g],grid_size=1e-7))))]
   if len(parts)!=2:continue
   lo=min(x.area for x in parts)
   if lo<min(T*.33e-6,.055*e.min()):continue
   score=1.1*abs(.5-lo/A)+.9*square
   for x in parts:
    r0=sh.get_coordinates(x.minimum_rotated_rectangle);l=np.linalg.norm(np.diff(r0,axis=0)[:2],axis=1);ratio=l.max()/max(1e-6,l.min())
    fill=x.area/max(1e-9,l.prod())
    want=asp if x.area<4e-6*T else 1.3
    score+=.34*abs(np.log(ratio/want))*(1.6 if ratio>want else .7)+.55*(1-fill)
    if l.min()<.021:score+=1.5
   if g0<.006:score-=.16
   if g1<.011:score-=.10
   out.append((score+rng.uniform(0,.16),g,parts))
  return sorted(out,key=lambda q:q[0])
 def work(self,p):
  stack=[p]
  while stack:
   q=stack.pop();c=q.representative_point();k=kind(c,self.ds);T=k[0]*1e-6
   a=np.linalg.norm(np.diff(sh.get_coordinates(q.minimum_rotated_rectangle),axis=0)[:2],axis=1)
   strip=a.max()>.15 and a.max()>3.1*a.min()
   if not strip and q.area<T*float(np.clip(self.rng.lognormal(.72,.62),.9,6.5)):self.leaf(q,k);continue
   if len(q.interiors):continue
   o=self.options(q,k)
   if (not o or o[0][0]>2.6)and q.area>2.5*T:o=self.options(q,k,160)
   if not o or o[0][0]>(2.6 if q.area<5*T else 3.6):self.leaf(q,k);continue
   _,g,parts=o[0];self.add('local' if q.area>3.4*T or g.length>.16 else 'lane',g);stack+=parts
 def leaf(self,p,k):
  """Dead ends inside one finished block. Each comes off a different side."""
  T=k[0]*1e-6;rng=self.rng;ring=p.exterior
  w=np.linalg.norm(np.diff(sh.get_coordinates(p.minimum_rotated_rectangle),axis=0)[:2],axis=1).min()
  if w<.045 or p.area<1.05*T:return
  count=int(rng.random()<min(.95,k[4]*(1.5+p.area/T*.55)))+int(p.area>2.6*T and rng.random()<.7)+int(p.area>4.2*T and rng.random()<.7)
  mine=[]
  for _ in range(count):
   best=None
   for d in rng.uniform(0,ring.length,34):
    s=np.array(pair(ring.interpolate(d)));g,_q=self.gap(s)
    if g<.019 or not self.onroad(P(s)):continue
    v=np.array(pair(ring.interpolate((d+.002)%ring.length)))-np.array(pair(ring.interpolate((d-.002)%ring.length)));v/=max(1e-9,np.linalg.norm(v))
    u=np.array([-v[1],v[0]])
    if not p.contains(P(s+u*.003)):u=-u
    t=rng.normal(0,.13);u=u*np.cos(t)+v*np.sin(t)
    hit=L([s+u*.002,s+u*.6]).intersection(ring)
    if hit.is_empty:continue
    m=P(s).distance(hit);
    if m<.042:continue
    # Not beside, and not parallel to, a court already in this block.
    if any(abs(u@b)>.8 and np.linalg.norm(s-a)<.09 for a,b in mine):continue
    e=s+u*min(m*rng.uniform(.45,.72),.115);pts=[s,e]
    if rng.random()<.42:
     n=np.array([-u[1],u[0]])*rng.choice([-1,1]);pts.append(e+n*rng.uniform(.022,.05)+u*rng.uniform(-.008,.008))
    g=L(pts);edge=min(ring.distance(P(q))for q in pts[1:])
    if edge<.014 or not p.contains(g.interpolate(.5,normalized=True)) or len(sh.get_coordinates(g.intersection(ring)))>1:continue
    if any(g.distance(x)<.024 for x in [y for _,y in self.new[-3:]] if len(mine)and x.within(p.buffer(1e-5))):continue
    if any(P(pts[-1]).distance(x)<.032 for x in self.courts[-60:]):continue
    sc=-g.length+rng.uniform(0,.05)
    if best is None or sc<best[0]:best=(sc,s,u,g)
   if best is None:return
   _,s,u,g=best;mine.append((s,u));self.add('lane',g);self.courts.append(P(g.coords[-1]))
def held(r):return join([*sites.values(),*grounds,park,water,tracks,freeway])
def snap(g,main):
 """Seat both ends of a drawn line on the nearest road."""
 a=sh.get_coordinates(g)
 for j in (0,-1):a[j]=pair(near(main,P(a[j])))
 return L(a)
def redraw(R,E,rec,r,area,seed=70,want=None):
 """New small streets inside every main-road block that touches area."""
 R={c:list(v)for c,v in R.items()}
 main=[g for c in('avenue','collector')for g in R[c]]
 keep=[(n,c,g)for n,c,g in rec if n in stay]
 old=[(n,c,snap(bend(seq(t)),main))for n,c,t in older]
 old=[t for t in old if t[2].intersects(area)]
 spine=main+[g for _,_,g in keep+old]
 dom=r['built'].difference(held(r))
 yard=[polygon(t)for n,t in squares if polygon(t).intersects(area)]
 dom=dom.union(join(yard).buffer(.03).intersection(r['built'].convex_hull)).difference(join(yard))if yard else dom
 # Land closed to streets that lies inside a block gets a street round it and
 # links out to the block's own streets. Nothing is then drawn across it.
 islands=yard+[g for g in grounds if g.intersects(area)]
 for i,q in enumerate(islands):
  gap0=.004 if i<len(yard) else .016
  ring=q.convex_hull.buffer(gap0,join_style='mitre').simplify(.004)
  if not dom.union(q.buffer(.001)).buffer(2e-5).contains(ring):print('no ring',i,ring.difference(dom.union(q.buffer(.001))).area*1e6);continue
  if sh.union_all(spine).intersects(ring):print('ring meets road',i);continue
  c=list(ring.exterior.coords)[:-1];mid=np.array(pair(ring.centroid));base=join(spine);spokes=[]
  far=sorted(c,key=lambda a:P(a).distance(base))
  for a in far:
   if len(spokes)==3:break
   u0=np.array(a)-mid;u0/=np.linalg.norm(u0)
   for t in (0,.3,-.3,.6,-.6):
    u=u0*np.cos(t)+np.array([-u0[1],u0[0]])*np.sin(t)
    hit=L([np.array(a)+u*1e-4,np.array(a)+u*.4]).intersection(base)
    if hit.is_empty:continue
    z=min(sh.get_coordinates(hit),key=lambda z:np.linalg.norm(z-a));g=L([a,z])
    if g.crosses(ring) or any(g.intersects(x)for x in spokes) or not dom.buffer(1e-4).contains(g):continue
    spokes.append(g);break
  if len(spokes)<2:print('no way out of island',i);continue
  for k0,g in enumerate([L(c+[c[0]])]+spokes):spine.append(g);old.append((f'Round {i+1} {k0+1}','local',g))
 f=sh.get_parts(sh.polygonize(sh.get_parts(sh.union_all([*spine,dom.boundary],grid_size=1e-7))))
 f=[g for g in f if g.area>.0004 and g.intersection(area).area>.12*min(g.area,.02)and dom.contains(g.representative_point())]
 zone=join(f);wide=zone.buffer(2e-5);mine={id(g)for _,_,g in keep}
 kept=sh.STRtree([g for _,_,g in keep])
 def stays(g):return any(g.hausdorff_distance(kept.geometries[i])<2e-5 for i in kept.query(g))
 for c in('local','lane'):R[c]=[g for g in R[c]if stays(g)or g.intersection(wide).length<.5*g.length]
 for n,c,g in old:R[c].append(g);rec=rec+[(n,c,g)]
 k=Cutter(spine,r['ds'],seed)
 for g in f:k.front(g,.030)
 # Edge streets first, then the blocks they leave behind.
 # An edge street that stops at the end of its field turns out to the nearest road.
 base=join(spine);done=[];open_=dom.buffer(1e-5)
 for e in k.edges:
  a=list(e.coords)
  for j in (0,-1):
   p=P(a[j]);others=join([base,*done])
   if others.distance(p)<4e-6:continue
   near0=nearest_points(p,others)[1];link=L([p,near0])
   if .002<link.length<.35 and open_.contains(link):a=[near0.coords[0]]+a if j==0 else a+[near0.coords[0]]
  done.append(L(a))
 k.edges=done
 for e in k.edges:k.add('local',e)
 k.free=dom.boundary.difference(sh.union_all([*spine,*k.edges]).buffer(6e-6));sh.prepare(k.free)
 ff=sh.get_parts(sh.polygonize(sh.get_parts(sh.union_all([*spine,dom.boundary,*k.edges],grid_size=1e-7))))
 for g in sorted((g for g in ff if g.area>.0004 and zone.contains(g.representative_point())and dom.contains(g.representative_point())),key=lambda g:-g.area):k.work(g)
 for c,g in k.new:R[c].append(g)
 return R,k,zone,rec
