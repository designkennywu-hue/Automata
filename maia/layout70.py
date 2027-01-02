"""Extend the frozen trial across the remaining dense neighbourhoods only."""
from base70 import *
from scipy.spatial import cKDTree
def load70(t='draft'):return pickle.loads((cache/(t+'70')).read_bytes())
def save70(t,data):(cache/(t+'70')).write_bytes(pickle.dumps(data))
def ease(g):
 # Ease the turn just south of the crossing over a 90 m tangent.
 p=P(-3.492,-2.232);d=g.project(p);h=g.interpolate(d)
 x=pair(g.interpolate(d-.044));y=pair(h);z=pair(g.interpolate(d+.044))
 q=[(1-t)**2*x+2*t*(1-t)*y+t*t*z for t in np.linspace(0,1,21)[1:-1]]
 return L([*substring(g,0,d-.044).coords,*q,*substring(g,d+.044,g.length).coords])
def choose():
 R1={k:list(v)for k,v in U.items()}
 names=sh.STRtree([h for _,_,h in N])
 orig=sh.STRtree([v for c in ['local','lane']for v in R[c]])
 record=[];lost=[]
 historic=set(stay+['Hill','Garden row','Long orchard','South allotments','Firing road','Stalls','Balance','Carts','Barge','Old quays','Printers','Mill race','Leat','Loom','Upland','Ridge','Hops','Upper estate','Lock','Rail terrace','Abbey','Slip quay','Paper mill','Founders','Brick pit','Turners','Depot'])
 for c,g in surf(U):
  n=next((N[i][0]for i in names.query(g) if N[i][1]==c and g.hausdorff_distance(N[i][2])<.000025),None)
  if c=='avenue'and g.distance(P(-3.492,-2.232))<.001:
   j=R1[c].index(g);g=R1[c][j]=ease(g)
  if c in ('local','lane'):
   if n=='Union':
    # Leave the old pit via the existing west access and meet the same collector farther west.
    j=R1[c].index(g)
    b=next(v for v in U['collector']if v.distance(P(g.coords[-1]))<.00001)
    u=substring(g,0,g.project(P(2.536,-2.172)))
    g=R1[c][j]=L([*u.coords,*list(bend([u.coords[-1],(2.592,-2.215),(2.624,-2.316),(2.610,-2.427),pair(about(b,2.588,-2.55))]).coords)[1:]])
   elif g.intersects(W) or g.intersection(r['sub']).length>.0003 or n in historic or not present(g,orig):pass
   elif g.intersection(dense).length>.012 and g.difference(dense.buffer(.003)).length<.022:
    R1[c].remove(g);lost.append(g);continue
  if n:record.append((n,c,g))
 # Keep existing suburban approaches right through their receiving junction.
 for c,g in surf(R):
  if c not in ('local','lane') or g.intersects(W) or not g.intersects(r['sub']) or present(g,sh.STRtree(U[c])):continue
  if g.intersection(r['sub']).length>.025 and g.distance(qschool)<.75:R1[c].append(g)
 parent=sh.STRtree(lost)
 for j in range(10):
  lines=[g for c,g in surf(R1)];tree=sh.STRtree(lines);add=set()
  for ix,g in enumerate(lines):
   if not (g.intersects(W) or r['sub'].intersects(g)or j>0 and ix in extra):continue
   for end in (P(g.coords[0]),P(g.coords[-1])):
    if key(end)in F or len(tree.query(end,predicate='dwithin',distance=.000004))>1:continue
    candidates=parent.query(end,predicate='dwithin',distance=.000004)
    if len(candidates):add.add(int(candidates[0]))
  if not add:break
  for i in sorted(add):R1['local' if lost[i]in U['local']else 'lane'].append(lost[i])
  extra={i for i,(c,g) in enumerate(surf(R1))if g in [lost[j] for j in add]}
 return R1,record,lost
def fingers(R1,record):
 # New anchors between older streets. The school ring in the saved plan
 # touches the collector at its southwest corner only.
 def lane(n,x,y,data,k='local'):
  raw=[v for _,v in surf(R1)];a=seq(data)
  for j,h in [(0,x),(-1,y)]:
   p=P(a[j]);choices=[v for v in raw if v.distance(p)<.09] if h==None else [g for t,c,g in record if t==h]
   if not choices:print('missing',n,h);return
   a[j]=pair(near(choices,p))
  g=L(a)
  if g.intersects(prohibit) or g.intersects(W):print('skip',n);return
  R1[k].append(g);record.append((n,k,g))
 lane('School west',None,None,'1.29,-1.916 1.357,-1.946')
 lane('School north',None,None,'1.445,-1.934 1.530,-1.923 1.644,-1.945')
 lane('School east',None,None,'1.477,-2.03 1.548,-2.046 1.649,-2.084')
 lane('School lane',None,None,'1.612,-1.942 1.603,-1.779')
 lane('School fields',None,None,'1.529,-1.923 1.546,-2.044')
 lane('North nursery',None,None,'1.306,-2.144 1.38,-2.176 1.464,-2.19')
 lane('West nursery',None,None,'1.252,-2.273 1.295,-2.195 1.37,-2.161')
 lane('Spindle green',None,None,'-2.04,.374 -1.986,.415 -1.922,.434 -1.906,.457 -1.826,.478 -1.782,.502')
 lane('Garden court',None,None,'-1.981,.419 -1.993,.337 -1.977,.263')
 lane('Kitchen passage',None,None,'-1.917,.441 -1.901,.379 -1.873,.288')
 lane('Grove',None,None,'2.359,1.303 2.413,1.263 2.445,1.142 2.449,1.056')
 lane('School road',None,None,'2.552,1.266 2.564,1.152 2.56,1.038')
 lane('Upper wharf',None,None,'3.149,.594 3.097,.717 3.068,.821 3.001,.916')
 lane('Leat bypass','Leat',None,'1.731,.615 1.892,.684 2.017,.691 2.126,.664')
 lane('Wharf arcade',None,None,'3.169,.6 3.122,.713 3.173,.819')
 lane('Copper street',None,None,'-2.55,-.901 -2.39,-.93 -2.229,-.903 -2.058,-.897')
 lane('Mill quay','Mill race',None,'-.792,-.31 -.856,-.243 -.934,-.259 -1.006,-.385 -1.045,-.485')
 lane('Delivery road',None,None,'2.65,-.356 2.724,-.43 2.882,-.41 3.073,-.396')
 lane('Press approach',None,'Mill race','-.919,-.458 -.864,-.39 -.779,-.354 -.713,-.29')
 # Keep generous access along the hospital and an enclosed booksellers' court.
 for name,g,gap in [('Hospital drive',sites['Hospital'],.020),('Booksellers',polygon('-.849,-.609 -.81,-.59 -.79,-.55 -.83,-.557 -.861,-.586'),.01)]:
  ring=g.convex_hull.buffer(gap,join_style='bevel').simplify(.009).exterior
  old=sh.union_all([v for c,v in surf(R1)])
  if ring.intersects(prohibit) or ring.intersects(old):
   print('blocked',name,sh.to_wkt(ring.intersection(old),rounding_precision=3)[:200]);continue
  t=L(ring.coords);p=pair(t.centroid);arms=[]
  for z in list(t.coords)[:-1]:
   if any(P(z).distance(s)<.045 for s in arms):continue
   a=np.array(z)-p;a/=np.linalg.norm(a)
   for rot in [0,.46,-.46,.88,-.88]:
    d=a*np.cos(rot)+np.array([-a[1],a[0]])*np.sin(rot)
    h=L([z+d*.001,z+d*.45]).intersection(old)
    if h.is_empty:continue
    m0=nearest_points(P(z),h)[1];s=L([z,m0])
    if s.length<.018 or s.intersects(prohibit) or s.crosses(t) or s.intersects(W) or any(s.intersects(v)for v in arms):continue
    arms.append(s);break
   if len(arms)>=4:break
  if len(arms)>=2:
   for i,v in enumerate([t]+arms):R1['local'].append(v);record.append((name+' '+str(i),'local',v))

def faces(lines,dom):
 q=sh.get_parts(sh.polygonize(sh.get_parts(sh.union_all([*lines,dom.boundary],grid_size=1e-7))))
 q=q[sh.area(q)>.0004]
 return list(q[sh.contains(dom,sh.point_on_surface(q))])
class District(split.Cutter):
 def __init__(self,*args):
  super().__init__(*args);self.indexed=0;self.used=[]
 def gap(self,p):
  if self.n>self.indexed+280:
   self.tree=cKDTree(self.xy[:self.n]);self.indexed=self.n
  if not self.indexed:return super().gap(p)
  d,i=self.tree.query(p)
  if self.n>self.indexed:
   q=self.xy[self.indexed:self.n]-p;l=np.sum(q*q,axis=1);j=int(l.argmin())
   if l[j]<d*d:return np.sqrt(l[j]),self.xy[self.indexed+j]
  return d,self.xy[i]
 def leaf(self,p,k):
  self.used.append((p,k))
def belongs(g):
 if g.intersection(W).area>.000015:return False
 if r['ds'][14].contains(g.representative_point()):return True
 return g.intersection(Z).area<g.area*.5 or g.distance(qschool)<.18 and g.area>.016
def draft(seed=146):
 import time
 t=time.time()
 R1,record,lost=choose()
 fingers(R1,record)
 spine=[v for c,v in surf(R1)]
 dom=dense.difference(prohibit)
 sh.prepare(dom)
 from rim70 import rim
 rim(R1,record)
 mains=[v for c,v in surf(R1)]
 k=District(mains,r['ds'],seed)
 # Mark all open edges and dangling ends. A division can only land on an actual street.
 k.free=dom.boundary.difference(sh.union_all(mains).buffer(.000006,quad_segs=2));sh.prepare(k.free)
 ff=faces(mains,dom)
 for i,g in enumerate(sorted([g for g in ff if belongs(g)],key=lambda p:-p.area)):
  if i%100==0:print(i,round(time.time()-t,1),len(k.new),flush=True)
  if len(g.interiors)and max(sh.Polygon(w).area for w in g.interiors)<.00025:g=sh.Polygon(g.exterior)
  k.work(g)
 # Dead ends last, dispersed among through lanes.
 for g,kind0 in k.used:split.Cutter.leaf(k,g,kind0)
 courted={key(p)for p in k.courts}
 for c,g in k.new:
  end=key(P(g.coords[-1]))
  if end in courted:
   i=next((j for j in [18,3,7,12,14,8]if r['ds'][j].contains(g.interpolate(.5,normalized=True))),None)
   if i==8:continue
   if i!=None and len(g.coords)>2 and k.rng.random()>sixData[names69[i]]['hooks']/max(sixData[names69[i]]['ends'],1):
    g=L(g.coords[:2]);k.courts.append(P(g.coords[-1]))
  if not g.intersects(W.buffer(-.000001)) and not prohibit.intersects(g):R1[c].append(g)
 print('new',len(k.new),'courts',len(k.courts),time.time()-t)
 save70('survey',(R1,k.courts,record))
 clean()
def clean():
 R1,courts,record=load70('survey')
 splitroads(R1,[])
 R1,E1,stat=tidy(R1,F,courts);print(stat)
 merge(R1,{},record)
 R1,E1,stat=tidy(R1,E1,courts);print(stat)
 save70('city',(R1,E1,record))
 print(check(R1,E1,dense))
if __name__=='__main__':draft(int(sys.argv[1])if len(sys.argv)>1 else 146)
