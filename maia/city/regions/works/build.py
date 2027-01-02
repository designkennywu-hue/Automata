"""Mills, works and wharves.  sh maia/preview80/run.sh maia/city/regions/works/build.py   (AREA='x0,y0,x1,y1' tries a part)"""
import sys,os,json,math;sys.path[:0]=['maia/city/dress','maia/city/regions/works']
import numpy as np,shapely as sh
from shapely.geometry import box,Point as Pt,Polygon as PG,LineString as LS
from shapely.ops import unary_union
import region,check,fronts as F,streets as S,roofs as RF
from book import yaw
import works_quarters as Q,works_places as P,works_lib as L
AR=os.environ.get('AREA');R=region.Region('works',area=box(*map(float,AR.split(',')))if AR else None);R._ground();OLD=Q.setup(R)
rng=lambda *k:np.random.default_rng([11,region.zhash(*k)])
P.prepare(R)
for x,y in((3605,-761),(2996,821),(-1972,-990),(-2280,630),(-2300,640),(-2290,612),(-2460,-708)): # splinters left in the plan by the lot cutter
 b=R.find(x,y);g=b['p'].buffer(-1.,join_style='mitre').buffer(1.,join_style='mitre').simplify(.25)
 if g.geom_type=='Polygon'and g.area>.9*b['area']:b['p']=sh.geometry.polygon.orient(g);R.changed.add(b['piece'])
R._tree=None
SITE=unary_union([g for g in R.holes]) # ground taken by the hand-made places
R.style([b for b in R.near(-2285,621,6)],fam='mill',roof='flat')
# ------------------------------------------------ corners: one building at each main crossing gets its own head
roads=[dict(r)for r in R._roads()];main=[r for r in roads if r['cls']in S.LANES and r['own']];T=sh.STRtree([r['line']for r in roads]);J=[]
for r in main:
 for j in T.query(r['line'],predicate='dwithin',distance=14):
  o=roads[int(j)]
  if o['name']==r['name']:continue
  g=r['line'].intersection(o['line']);g=[x for x in sh.get_parts(g)if x.geom_type=='Point']or[Pt(sh.shortest_line(r['line'],o['line']).coords[0])]
  for g in g:
   J.append((o['cls']not in S.LANES,g.x,g.y))
CO=[];J=sorted(set((a,round(x,1),round(y,1))for a,x,y in J));print('junctions',len(J))
for side,x,y in J:
 if len(CO)>=72:break
 if sum(math.hypot(x-c['x'],y-c['y'])<(130 if side else 45)for c in CO)or SITE.distance(Pt(x,y))<14:continue
 best=None
 for b in R.near(x,y,34):
  if b.get('low')or b['area']<90 or b.get('tiers'):continue
  c=np.array(sh.geometry.polygon.orient(b['p']).exterior.coords)[:-1];d=np.hypot(*(c-[x,y]).T);i=int(d.argmin());p,q,r_=c[i-1],c[i],c[(i+1)%len(c)];e,f=p-q,r_-q;le,lf=np.hypot(*e),np.hypot(*f)
  if le<7 or lf<7:continue
  e,f=e/le,f/lf
  if abs(e@f)>.5 or e[0]*f[1]-e[1]*f[0]>0:continue
  n=-(e+f);n/=np.hypot(*n);v=np.array([x,y])-q;v/=np.hypot(*v)
  if n@v<.6:continue
  s=d[i]-b['h']*.25
  if best is None or s<best[0]:best=(s,b,q,e,f,n)
 if best:_,b,q,e,f,n=best;CO.append(dict(x=x,y=y,b=b,q=q,e=e,f=f,n=n,k=0))
KIND=['cut','oriel','letters','tank','stack','blade','lantern','clock'];NAMES=dict(wmill=['SHUTTLE','LOOM & CO','RED MILL','BOBBIN'],wcopper=['COPPER ROW','SMELT','GREEN ROOF','INGOT'],wtank=['TANK 9','DRUM','DEPOT'],wkiln=['KILN ROAD','CLAY','OCHRE','TILE WORKS'],wloft=['LOFT 7','DYE HOUSE','PALE MILL','INDIGO'],wquay=['LIME WHARF','SALT','QUAY 3'],whill=['SCALES'],wsail=['SAIL LOFT'])
for i,c in enumerate(CO):
 b=c['b'];c['k']=KIND[i%8];c['st']=Q.OF.get(b['piece'],'wmill');nm=NAMES[c['st']];c['name']=nm[(i//2)%len(nm)]
 if c['k']=='cut':
  q,e,f=c['q'],c['e'],c['f'];g=b['p'].difference(PG([q+(-e-f)*.5,q+e*4.8-f*.5,q+e*4.8,q+f*4.8,q+f*4.8-e*.5]))
  if g.geom_type=='Polygon'and g.area>60:b['p']=sh.geometry.polygon.orient(g);b['f']=tuple(q+c['n']*3);R.changed.add(b['piece']);R.style(b,shops=True,cafe=True,use='flats',awning=1.)
 elif c['k']in('letters','tank','stack','lantern'):R.style(b,roof='flat')
 elif c['k']=='oriel':R.style(b,roof='flat',fam='mill')
 if b['h']<7.2 and not AR:b['h']=7.6+i%3
R._tree=None
def corner(out,c,G):
 b=c['b'];top=b.get('top');st=c['st']
 if top is None:return
 q,e,f,n=c['q'],c['e'],c['f'],c['n'];s=L.Site(out,q,math.degrees(yaw(n)),float(G(*(q+n))),G);h=top-s.z;k=c['k'];tint=b['spec']['tint'];me=dict(wcopper='6fa090',wkiln='a0523a',wmill='4c6f66',wloft='8fa39a',wquay='3f6f8c').get(st,'b0593c')
 if k=='oriel': # a round tower growing out of the corner, with a cone on top
  s.lathe(0,.3,[(.25,3.3),(2.,4.7),(2.,h+2.2)],'brick_t',tint,20);s.lathe(0,.3,[(2.35,h+2.1),(2.35,h+2.3),(.05,h+6.4)],'sheet_t',me,20)
  for z in np.arange(5.3,h+.4,3.6):
   for a in(-75,-25,25,75):
    t=math.radians(a-90);d=np.array([math.cos(t),math.sin(t)]);m=d*2.0+[0,.3];u=np.array([-d[1],d[0]])*.55;p=[(*(m-u),z),(*(m+u),z),(*(m+u),z+2.),(*(m-u),z+2.)];g=[(x+d[0]*.05,y+d[1]*.05,z_)for x,y,z_ in p];s.raw([[g[0],g[1],g[2]],[g[0],g[2],g[3]]],'glass',base=False)
  s.lathe(0,.3,[(2.02,h-.1),(2.25,h),(2.25,h+.3),(2.02,h+.4)],'concrete',n=20,base=False);s.beam((0,.3,h+6.2),(0,.3,h+8),.08,.08,'iron')
 elif k=='letters':
  y=2.6;s.word(c['name'],0,y,h+2.5,0,9,1.7,'f1e6cc')
  for x in(-4,-1.4,1.4,4):s.beam((x,y+.25,h-.6),(x,y+.25,h+3.3),.14,.14,'steel',base=True);s.beam((x,y+2,h-.5),(x,y+.3,h+2.8),.1,.1,'steel')
  for z in(1.6,3.3):s.beam((-4.6,y+.22,h+z),(4.6,y+.22,h+z),.12,.12,'steel',base=True)
 elif k=='tank':
  for x in(-1.5,1.5):
   for y in(3.,6.):s.beam((x*1.15,y,h-.7),(x,y+(4.5-y)*.1,h+4.2),.2,.2,'steel',base=True)
  s.lathe(0,4.5,[(2.3,h+4.),(2.3,h+8.2)],'sheet_t',me,20);s.lathe(0,4.5,[(0.05,h+4.),(2.3,h+4.01)],'steel',n=20);s.lathe(0,4.5,[(2.5,h+8.2),(.1,h+9.7)],'sheet_t','4d5358',20);s.word(c['name'][:8],0,2.1,h+6.1,0,3.1,.8,'f1e6cc')
 elif k=='stack':
  s.block(-1.5,1.5,2.4,5.4,h-1.,h+11,'brick_t',tint);s.block(-1.75,1.75,2.15,5.65,h+9.6,h+10.3,'brick_t',me if st=='wcopper'else'8a4638');s.block(-1.6,1.6,2.3,5.5,h+11,h+11.3,'concrete');t=c['name'].replace(' ','')[:6]
  for i,a in enumerate(t):s.word(a,0,2.38,h+8.7-i*1.35,0,1.5,1.05,'f1e6cc')
 elif k=='blade':
  z1=min(h+3.,16.);z0=max(4.6,z1-9);s.block(-.18,.18,-1.9,-.3,z0,z1,'paint_t',me)
  for a in(-90,90):s.word(c['name'].replace(' ','')[:7],.19*(1 if a>0 else-1),-1.1,(z0+z1)/2,a,1.1,z1-z0-.8,'f1e6cc',.03,True)
  for z in(z0+.6,min(z1-.6,h-.5)):s.beam((0,-.5,z),(0,.6,z),.12,.12,'iron')
 elif k=='lantern': # a glass room on the roof
  a,d=3.2,6.4;s.block(-a,a,2.6,2.6+d,h-.9,h-.25,'concrete')
  for x in(-a,0,a):
   for y in(2.6,2.6+d/2,2.6+d):s.block(x-.08,x+.08,y-.08,y+.08,h-.3,h+3.1,'paint_t',me)
  for y in(2.65,2.55+d):s.block(-a,a,y-.02,y+.02,h-.25,h+3.,'frosted')
  for x in(-a+.05,a-.05):s.block(x-.02,x+.02,2.6,2.6+d,h-.25,h+3.,'frosted')
  s.slab([[(-a-.3,2.3,h+3),(a+.3,2.3,h+3),(a+.3,2.6+d/2,h+4.6),(-a-.3,2.6+d/2,h+4.6)],[(-a-.3,2.6+d/2,h+4.6),(a+.3,2.6+d/2,h+4.6),(a+.3,2.9+d,h+3),(-a-.3,2.9+d,h+3)]],.12,'sheet_t',me)
 elif k=='clock': # a clock house over the corner
  s.block(-1.7,1.7,1.4,4.8,h-1,h+4.6,'brick_t',tint);s.block(-1.95,1.95,1.15,5.05,h+4.6,h+4.9,'concrete');s.slab([[(-2,1.1,h+4.9),(2,1.1,h+4.9),(0,3.1,h+7.4)],[(2,1.1,h+4.9),(2,5.1,h+4.9),(0,3.1,h+7.4)],[(2,5.1,h+4.9),(-2,5.1,h+4.9),(0,3.1,h+7.4)],[(-2,5.1,h+4.9),(-2,1.1,h+4.9),(0,3.1,h+7.4)]],.1,'sheet_t',me)
  for a in(0,90,-90):
   t=math.radians(a);d=np.array([math.sin(t),-math.cos(t)]);u=np.array([math.cos(t),math.sin(t)]);o=np.array([0,3.1])+d*1.74;z=h+2.8;C=[(*(o+u*1.25*math.cos(w)),z+1.25*math.sin(w))for w in np.linspace(0,2*math.pi,25)];s.raw([[(*o,z),C[i],C[i+1]]for i in range(24)],'lampWhite',base=False)
   o2=o+d*.05
   for w,ln in((.9,.75),(2.6,1.05)):
    v=np.array([math.cos(w),math.sin(w)]);t_=np.array([-v[1],v[0]])*.06;A=[(*(o2+u*q_[0]),z+q_[1])for q_ in(-t_,v*ln-t_,v*ln+t_,t_)];A=A if u[0]*0+1 else A;s.raw([[A[0],A[1],A[2]],[A[0],A[2],A[3]]],'iron',base=False)
# ------------------------------------------------ yards: each trade stacks its own goods in rows along the walls
SM=dict(wkiln='brickstack brickstack claypipes claypile pots sacks sandpile slabs brickstack',wmill='bales timber crates reel bales loom slabs',wcopper='coils beams tubes scrap ladle mould drums coils',wtank='drums-many scrap bullet bulkbags drums scrap tubes',wloft='timber crates reel crates slabs',wquay='container crates nets container timber reel container pots-crab',wsail='timber nets reel crates bales',whill='timber sacks crates')
BG=dict(wkiln='hopper silo silo',wmill='cyclone',wcopper='cyclone vat',wtank='vat vat silo',wloft='',wquay='jib container-long container-long',wsail='',whill='')
COL=dict(wkiln=['a5563e','b9764e','c9a070','d8c4a0'],wquay=['b5482f','2f5d7c','3e6b4f','d6d2c4','c98a2b'])
LOW={'works-brickstack','works-crates','works-drums-many','works-coils','works-beams','works-timber','works-bales','works-bullet','works-loom','works-tubes','works-claypipes','works-slabs'}
def yard(out,y,g):
 A=g.area;st=y.st if y.st in SM else'wkiln';r=y.R;K=y.K
 if A<30:return y.well(g)
 W=RF.Spots(g,r,.9);w=W.hi-W.lo;n=0;sm=['works-'+a for a in SM[st].split()];lim=int(min(70,3+A/48));c0=COL.get(st,['ffffff']);run=sm[int(r.integers(len(sm)))]
 def place(nm,c,al,chk=.8):
  """al: the long side of the piece lies along u."""
  nonlocal n
  b=K.box(nm);a,d=b[3]-b[0],b[5]-b[2];t=(a>=d)==al;q=W.rect(c,a if t else d,d if t else a)
  if not W.in_.contains(q)or any(q.dwithin(z,.45)for z in W.busy)or not y.C.ok(c[None],max(.6,min(a,d)/2),wall=.25)[0]:return False
  W.busy.append(q);f=(W.v if t else W.u)*(1 if r.random()<.5 else-1);h=float(y.G(*c));tint=c0[int(r.integers(len(c0)))]if st in COL else'ffffff';out.put(nm,*c,h,yaw(f),1.,1.,1.,tint,int(r.integers(4096)));n+=1;x,z=float(c[0]),float(c[1]);ya=yaw(f)
  if 'container'in nm:L.solid_box(out,y.G,x,z,ya,a/2,d/2,h-.2,h+2.55,tint if tint!='ffffff'else'96664f')
  elif nm=='works-vat':L.solid_round(out,x,z,4.9,h-.3,h+8.3,'e0dfda',n=14)
  elif nm=='works-silo':L.solid_round(out,x,z,1.75,h-.3,h+14,'cfc8b8',n=10)
  elif nm in('works-hopper','works-cyclone'):L.solid_box(out,y.G,x,z,ya,a/2-.2,d/2-.2,h-.3,h+(b[4])*.85,'8b969e')
  elif nm in LOW:L.solid_box(out,y.G,x,z,ya,a/2-.15,d/2-.15,h-.2,h+b[4]*.85,'a19f99'if'timber'not in nm else'7d4a3f')
  if nm=='works-container'and r.random()<.3:out.put(nm,x,z,h+2.59,ya,1,1,1,c0[int(r.integers(len(c0)))],3);L.solid_box(out,y.G,x,z,ya,a/2,d/2,h+2.5,h+5.1,'27506b')
  return True
 SH=dict(wmill=['7a3a30','8fa3ad','4c6f66'],wcopper=['6fa090','8a5a3c','8fa3ad'],wtank=['b0593c','bcc8c4','d8a02c'],wkiln=['c98a4b','b0593c','bcc8c4'],wquay=['4f9a96','e0e4e0','3f6f8c','d6553c'],wloft=['8fa39a','d6cdbc'],wsail=['9fb8bc','d8cdb0'],whill=['8a4638','7fa39a'])[st]
 if A>130: # lean-to sheds grown against the edges of the yard, each in its own sheet
  for _ in range(int(min(7,1+A/420))):
   a,d=float(r.uniform(5,10)),float(r.uniform(3.4,5));e=1 if r.random()<.5 else-1
   for _ in range(4):
    c=W.u*r.uniform(W.lo[0]+a/2,max(W.lo[0]+a/2+.1,W.hi[0]-a/2))+W.v*(W.hi[1]-d/2-.05 if e>0 else W.lo[1]+d/2+.05);q=W.rect(c,a,d)
    if not W.in_.buffer(.3).contains(q)or byroad(q)or any(q.dwithin(z,.5)for z in W.busy)or not y.C.ok(np.array(q.exterior.coords)[:4],.3,wall=.05)[0:4].all():continue
    W.busy.append(W.rect(c-W.v*e*.8,a,d+1.6));f=-W.v*e;s=L.Site(out,c,math.degrees(yaw(f)),None,y.G);s.z=max(s.g(x,z)+s.z for x in(-a/2,a/2)for z in(-d/2,d/2));t1,t2=SH[int(r.integers(len(SH)))],SH[int(r.integers(len(SH)))];h0,h1=2.9,3.9
    for x in(-a/2,a/2-.1):s.block(x,x+.1,-d/2+.3,d/2,-.8,2.9,'sheet_t',t1)
    s.block(-a/2,a/2,d/2-.1,d/2,-.8,3.8,'sheet_t',t1)
    if r.random()<.55:k=r.uniform(.25,.5)*a;s.block(-a/2+k,a/2,-d/2+.3,-d/2+.4,-.8,2.85,'sheet_t',t1)
    else:
     for x in(-a/2+.1,0,a/2-.1):s.block(x-.06,x+.06,-d/2+.3,-d/2+.42,-.5,2.85,'steel',base=False)
    s.slab([[(-a/2-.25,-d/2-.1,h0),(a/2+.25,-d/2-.1,h0),(a/2+.25,d/2+.1,h1),(-a/2-.25,d/2+.1,h1)]],.09,'sheet_t',t2);out.put(sm[int(r.integers(len(sm)))]if st!='wquay'else'works-crates',*s.P(-a/4,.5),float(y.G(*s.P(-a/4,.5))),yaw(f),.75,.75,.75);break
 if A>150 and r.random()<.6:
  for _ in range(6):
   t=r.uniform(W.lo,W.hi);c=W.u*t[0]+W.v*t[1];q=Pt(c).buffer(1.6)
   if W.in_.contains(q)and not any(q.intersects(z)for z in W.busy)and y.C.ok(c[None],1.,wall=2.2)[0]:W.busy.append(q);S.put_trees(out,c[:1],c[1:],y.G(c[:1],c[1:]),float(r.uniform(4,6)),[S_T['oak'],S_T['plane'],S_T['birch']][int(r.integers(3))],r);break
 if A>420 and BG[st]:
  bg=BG[st].split()
  for _ in range(1+int(A/1300)):
   nm='works-'+bg[int(r.integers(len(bg)))]
   for _ in range(8):
    t=r.uniform(W.lo,W.hi)
    if place(nm,W.u*t[0]+W.v*t[1],True):break
 rows=[W.lo[1]+1.7,W.hi[1]-1.7]if w[1]>7 else[W.lo[1]+1.7]
 if w[1]>22:rows+=list(np.arange(W.lo[1]+12.5,W.hi[1]-9,11.5))
 for v in rows:
  u=W.lo[0]+1.6;run=sm[int(r.integers(len(sm)))]
  while u<W.hi[0]-1 and n<lim:
   if r.random()<.25:run=sm[int(r.integers(len(sm)))]
   b=K.box(run);a=max(b[3]-b[0],b[5]-b[2]);ok=place(run,W.u*(u+a/2)+W.v*v,True);u+=a+(.5 if ok else 1.);u+=5.5 if r.random()<.16 else 0
 if A>140:
  for nm,p in(('works-bottles',.35),('works-fork',.45),('works-trolley',.3)):
   if r.random()<p:
    for _ in range(5):
     t=r.uniform(W.lo,W.hi)
     if place(nm,W.u*t[0]+W.v*t[1],bool(r.integers(2))):break
  for _ in range(int(A/1800)):y.spot(W,'truck',tries=6,gap=.9)
  if r.random()<.6:y.spot(W,'truck',tries=6,gap=.9)
  if r.random()<.4:y.spot(W,'van',tries=6,gap=.9)
 y.spot(W,'bin',tries=4);y.put('grass',Y_.along(g,r,3.2,.45)[::2],scale=(.5,.9),r=.2)
 if A>300:y.put('lamp',Y_.along(g,r,26,1.),scale=(1,1),words=y.ru['lamp'])
import yards as Y_
from rules import T as S_T
RT_=sh.STRtree([r['line']for r in roads]);RW_=np.array([r['wall']for r in roads])
def byroad(q):
 i=RT_.query(q,predicate='dwithin',distance=19.);return any(q.distance(RT_.geometries[k])<RW_[k]+3.5 for k in i)
R.on_lot['yard']=yard
def parking(out,y,g):
 """A third of the bare car parks of the works quarters are really yards."""
 st=y.st;c=g.centroid;q=rng(c.x,c.y).random()
 if st in('wkiln','wcopper','wtank','wquay','wmill')and g.area>160 and q<dict(wtank=.7,wquay=.6,wkiln=.5,wcopper=.5,wmill=.3)[st]:yard(out,y,g)
 else:y.parking(g)
R.on_lot['parking']=parking
# ------------------------------------------------ on walls and roofs
def trades(out,b,bx,G):
 if b.get('low')or not bx or b['area']<170:return
 st=Q.OF.get(b['piece']);sp=b['spec'];r=np.random.default_rng([b['seed'],3]);top=bx[0]['hi']-bx[0]['par'];g=b['p'];c=np.array(sh.geometry.polygon.orient(g).exterior.coords);e=np.hypot(*np.diff(c,axis=0).T);f=np.array(b['f'])
 if sp['fam']not in('mill','shed','walk'):return
 done=0
 for i in np.argsort(-e):
  if e[i]<9 or done>1:break
  p,q=c[i],c[i+1];d=(q-p)/e[i];n=np.array([d[1],-d[0]]);m=(p+q)/2
  if n@(f-m)>1. or any(R.box[k]['b']is not b and R.box[k]['p'].intersects(LS([p+n*.6+d,q+n*.6-d]))for k in R.town.T.query(LS([p+n*.6+d,q+n*.6-d]))):continue
  o=p+d*.55+n*.02;h=float(G(*(o+n*.4)))
  if h<-1e5:continue
  if r.random()<.55:out.put('works-wallpipe',*o,h,yaw(n),1,min(2.2,(top-h)/8),1,'ffffff',int(r.integers(99)))
  done+=1
 if sp['roof']=='flat'and not b.get('tiers'): # roofs are patched: white, silver, black and red coats side by side
  q=g.buffer(-(.55 if bx[0]['par']>.3 else .1));co=['e6e6e0','d6d8d6','aab0b2','4a4c4e','8a5a48','c8c4b8'][int(r.choice(6,p=[.27,.2,.18,.15,.08,.12]))]
  for g_ in Y_.polys(q,20):
   t=F.flat(g_);z=top+.022;v=np.stack([t[...,0],np.full(t.shape[:2],z),-t[...,1]],-1);k_=F.skin(F.PLAIN,F.tint_of(co));tt=RF.code(v,k_);out.base('city','b0',tt);out.base('distant','f0',tt);v2=v.copy();v2[...,1]+=.012;out.tris(v2,'paint_t',co)
   if r.random()<.4:
    e0=g_.minimum_rotated_rectangle;c4=np.array(e0.exterior.coords);m=(c4[0]+c4[1])/2;w4=PG([c4[0],c4[1],(c4[1]+c4[2])/2,(c4[0]+c4[3])/2]);t=[x for h in Y_.polys(g_.intersection(w4),5)for x in F.flat(h)]
    if t:t=np.array(t);v=np.stack([t[...,0],np.full(t.shape[:2],z+.02),-t[...,1]],-1);out.tris(v,'paint_t',['d6d8d6','55585a','8a5a48'][int(r.integers(3))])
 if sp['roof']=='flat'and b['area']>420 and r.random()<.5:
  S_=RF.Spots(g,r,2.5);t=S_.find(3.4,3.4,12)
  if t is not None:out.put('works-flue'if r.random()<.45 else'works-cyclone',*t,top,float(r.uniform(0,6)),.8,.62,.8)
R.on_building(trades)
# ------------------------------------------------ last: stacks, bridges, corners, the made places
def last(out,C,G,R):
 B=[b for b in R.buildings if not b.get('low')and'top'in b and'spec'in b];T=sh.STRtree([b['p']for b in B]);roadT=sh.STRtree([r['line']for r in R.roads]);r=np.random.default_rng(77);st_=[];br=[]
 for q in sorted((q for q in R.yl if q['st']in('wmill','wcopper','wkiln','wsail','wloft')),key=lambda q:-q['p'].area):
  if q['p'].area<160 or len(st_)>=46:continue
  for g in Y_.polys(q['p'].buffer(-2.6),4):
   p=np.array(g.representative_point().coords[0])
   if any(np.hypot(*(p-o))<150 for o in st_)or not C.ok(p[None],2.3,wall=.1)[0]:continue
   h=float(G(*p))
   if h<-1e5:continue
   big=len(st_)%3==0;out.put('works-stack-b'if big else'works-stack-a',*p,h-.15,float(r.uniform(0,6)),1,1,1,dict(wkiln='c9a070',wcopper='5d4038').get(q['st'],'8a4a3c'));L.solid_round(out,*p,1.9,h-1,h+(39.8 if big else 29.8),'96664f',1.25);st_.append(p);break
 for i,b in enumerate(B): # iron bridges over the gaps between tall mills
  if len(br)>=26 or Q.OF.get(b['piece'])not in('wmill','wcopper','wloft','wkiln')or b['top']-float(G(*b['f']))<9.5:continue
  c=np.array(sh.geometry.polygon.orient(b['p']).exterior.coords)
  for p,q in zip(c[:-1],c[1:]):
   e=np.hypot(*(q-p))
   if e<8:continue
   d=(q-p)/e;n=np.array([d[1],-d[0]]);m=(p+q)/2+d*float(r.uniform(-.25,.25))*e*.6;l=LS([m+n*.15,m+n*12.5]);hit=[(Pt(m).distance(B[int(k)]['p'].intersection(l)),int(k))for k in T.query(l,predicate='intersects')if int(k)!=i]
   if not hit:continue
   w,k=min(hit);o=B[k];h=max(float(G(*(m+n*t)))for t in(.5,w/2,max(.6,w-.5)))
   if not 4<w<12 or h<-1e5 or o['top']-h<9 or b['top']-h<9 or any(np.hypot(*(m-x))<85 for x in br)or SITE.distance(Pt(m))<6:continue
   x=m+n*w;ed=o['p'].exterior;t=ed.project(Pt(x));a_,b_=np.array(ed.interpolate(max(0,t-1.3)).coords[0]),np.array(ed.interpolate(min(ed.length,t+1.3)).coords[0]);v=(b_-a_)/max(.01,np.hypot(*(b_-a_)))
   if abs(v@n)>.12:continue
   s=L.Site(out,m,math.degrees(math.atan2(n[1],n[0]))-90,h,G);z=6.4 if min(o['top'],b['top'])-h>9.6 else 5.9;P.bridge(s,0,0,w,z,['3d4a45','7a2f28','5f7f78','31363a'][len(br)%4]);br.append(m);break
 for c in CO:corner(out,c,G)
 P.build(out,C,G,R,None if not AR else[k for k,v in P.SITES.items()if isinstance(v,tuple)and R.area.contains(Pt(v[0]))])
 from collections import Counter
 print('stacks',len(st_),'bridges',len(br),'corners',len(CO),Counter(c['k']for c in CO),[tuple(map(round,b))for b in br[:6]])
 if R.log:print(R.log)
R.also(last)
R.run({'sub':dict(fams='walk:4 clap:3 rend:2',roofs='gable:6 hip:1',tints=dict(walk=['a5563e','8c4438','b9764e','c9a070']),chimney=.85,hedge=.1)},save=False)
D=check.check(R)
from collections import Counter
for k in('floating over 0.3 m','past a corner or off its wall'):
 v=D.get(k,[]);print(k,'outside my places:',[(a,x,y,h)for a,x,y,h in v if SITE.distance(Pt(x,y))>3 and math.hypot(x-2850,y-830)>90 and math.hypot(x-4035,y+640)>45][:14],'kinds',Counter((round(x/12),round(y/12))for a,x,y,h in v if SITE.distance(Pt(x,y))>3).most_common(8))
Q.undo(R,OLD);R.save()
