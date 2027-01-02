"""What stands on every lot that is not building: gardens, patios, parking, light wells, courts, plazas, works yards, drives, parks, and the fences between them."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS
from book import yaw
from roofs import Spots
from streets import put_trees,cars
from fronts import polys,skin,strip,solid,STONE,PLAIN
def scatter(g,R,n,pad=.4):
 """Up to n random points inside a shape, at least pad from its edge."""
 g=g.buffer(-pad)if pad else g
 if g.is_empty or n<1:return np.zeros((0,2))
 a=g.bounds;q=np.c_[R.uniform(a[0],a[2],int(n*2.2)+4),R.uniform(a[1],a[3],int(n*2.2)+4)];return q[sh.contains_xy(g,q)][:n]
def along(g,R,gap,pad):
 """Points round the inside of a shape, e.g. for a planted border, with the way they face."""
 o=[]
 for q in polys(g.buffer(-pad),.5):
  L=q.exterior.length;s=np.arange(R.uniform(0,gap),L,gap);c=sh.get_coordinates(sh.line_interpolate_point(q.exterior,s));o.append(c+R.uniform(-.15,.15,c.shape))
 return np.concatenate(o)if o else np.zeros((0,2))
class Yard:
 def __init__(s,out,C,G,R,ru,st):s.o,s.C,s.G,s.R,s.ru,s.st,s.K=out,C,G,R,ru,st,out.K
 def put(s,role,q,a=None,scale=(.85,1.15),r=.35,words=None,tint='ffffff',door=True):
  K=s.K;n=K.like(role,words)if words else K.role(role);q=np.atleast_2d(q)
  if not n or not len(q)or not q.size:return 0
  ok=s.C.ok(q,r,True,wall=.38,door=door);q=q[ok]
  if not len(q):return 0
  if a is not None and np.size(a)>1:a=np.asarray(a)[ok]
  z=s.G(q[:,0],q[:,1]);k=s.R.integers(0,len(n),len(q));sc=s.R.uniform(*scale,len(q));a=s.R.uniform(0,6.28,len(q))if a is None else np.broadcast_to(a,(len(q),))
  for j in np.unique(k):m=k==j;out=s.o;out.put(n[j],q[m,0],q[m,1],z[m],a[m],sc[m],sc[m],sc[m],tint,s.R.integers(0,4096,m.sum()))
  return len(q)
 def spot(s,S,role,near=None,tries=8,face=None,tint='ffffff',gap=.5,words=None):
  K=s.K;n=K.like(role,words)if words else K.role(role)
  if not n:return
  nm=n[int(s.R.integers(len(n)))];b=K.box(nm);w,d=b[3]-b[0],b[5]-b[2];t=s.R.random()<.5;c=S.find(w if t else d,d if t else w,tries,near,gap)
  if c is None or not s.C.ok(c[None],.5)[0]:
   if c is not None:S.busy.pop()
   return
  f=S.v if t else S.u;f=f if s.R.random()<.5 else-f;s.o.put(nm,*c,s.G(*c),yaw(f),seed=int(s.R.integers(4096)),tint=tint);return c
 def border(s,g,gap=1.15,share=.7,pad=.6):
  q=along(g,s.R,gap,pad)
  if not len(q):return
  v=s.R.random(len(q));s.put('shrub',q[v<share*.55]);s.put('flower',q[(v>=share*.55)&(v<share*.8)]);s.put('grass',q[(v>=share*.8)&(v<share)])
 # ---- one function for each use of a lot
 def garden(s,g,k):
  A=g.area;R=s.R
  if A<3:return
  w=2*sh.maximum_inscribed_circle(g).length
  if w<1.6:s.put('shrub',scatter(g,R,int(A/3),.3),scale=(.6,.9),r=.25);return
  s.border(g,1.25 if k!='C'else .95,.5 if k=='B'else .7)
  if w<4:return
  S=Spots(g,R,.9)
  if k=='A':
   s.spot(S,'gtable')
   if R.random()<.35:s.spot(S,'shed')
   if R.random()<.25:s.spot(S,'line')
   if R.random()<.18:s.spot(S,'play')
   if R.random()<.3:s.spot(S,'bench')
  elif k=='B': # vegetables in rows, a shed
   s.spot(S,'shed')
   if w>5:
    c=S.find(4,3,8)
    if c is not None:i,j=np.meshgrid(np.arange(6)*.7-1.75,np.arange(4)*.8-1.2);s.spot(S,'allot');q=c+np.outer(i.ravel(),S.u)+np.outer(j.ravel(),S.v);s.put('grass'if R.random()<.5 else'cover',q,scale=(.45,.65),r=.1)
   if R.random()<.4:s.spot(S,'line')
  else:s.put('grass',scatter(g,R,int(A/7),.8));s.put('flower',scatter(g,R,int(A/14),.8));s.spot(S,'bench')
 def patio(s,g):
  A=g.area;R=s.R
  if A<4:return
  w=2*sh.maximum_inscribed_circle(g).length;q=along(g,R,1.9,.55);s.put('planter',q[R.random(len(q))<.38],scale=(.7,1.),r=.3)
  if w<2.6:
   if R.random()<.4:s.put('wheelie',scatter(g,R,1,.5),r=.3)
   return
  S=Spots(g,R,.7)
  for role,p in(('gtable',.7),('parasol',.25),('rack',.2),('wheelie',.35),('bbq',.15),('lounger',.2),('line',.15),('pallets',.12)):
   if R.random()<p:s.spot(S,role)
 def well(s,g):
  A=g.area;R=s.R
  if A>5:s.put('wheelie',scatter(g,R,int(R.integers(0,3)),.6),r=.3);s.put('pot',scatter(g,R,int(min(5,A/12)),.6),scale=(.6,.9),r=.25)
  if A>30:
   S=Spots(g,R,.8)
   for role in('rack','skip','pallets'):
    if R.random()<.3:s.spot(S,role)
 def parking(s,g,yard=False):
  """Rows of bays with a way between them; marked bays, cars in most."""
  A=g.area;R=s.R
  if A<14:return
  S=Spots(g,R,.3);lo,hi=S.lo,S.hi;W=hi[1]-lo[1];q=[];f=[];P=[]
  rows=[lo[1]+2.6]if W<11 else[lo[1]+2.6,hi[1]-2.6];y=lo[1]+2.6+16.5
  while W>27 and y<hi[1]-12:rows+=[y-2.5,y+2.5];y+=16.5
  for r in rows:
   for x in np.arange(lo[0]+1.5,hi[0]-1.2,2.65):
    c=S.u*x+S.v*r
    if S.in_.contains(S.rect(c,2.3,4.7)):P.append(c);q.append(c);f.append(S.v*(1 if R.random()<.5 else-1))
  if not P:return s.well(g)
  q,f=np.array(q),np.array(f);ok=s.C.ok(q,1.5,False,wall=.2);q,f=q[ok],f[ok];P=q
  if not len(q):return
  for c in P:
   for e in(-1.32,1.32):a,b=c+S.u*e-S.v*2.35,c+S.u*e+S.v*2.35;n=S.u*.05;s.o.N.append(('line',a-n,a+n,b+n,b-n))
  k=R.random(len(q))<(.62 if not yard else .35);q,f=q[k],f[k]
  if len(q):cars(s.o,q,f,s.G(q[:,0],q[:,1]),R,s.ru)
  if A>200:e=along(g,R,14,.8);s.put('lamp',e,scale=(1.,1.),r=.3,words=s.ru['lamp']);s.put('shrub',along(g,R,2.4,.7),scale=(.7,1.))
 def court(s,g):
  A=g.area;R=s.R;s.border(g,1.1,.75,1.)
  if A<30:return
  S=Spots(g,R,1.8)
  if A>250 and R.random()<.5:s.spot(S,'fountain',near=(np.array(g.centroid.coords[0]),3.))
  for _ in range(min(8,1+int(A/90))):s.spot(S,'bench')
  for _ in range(min(5,int(A/160))):s.spot(S,'planter')
  if A>120:s.spot(S,'gtable');s.spot(S,'rack');s.put('lamp',scatter(g,R,1+int(A/260),2.),scale=(1,1),words=s.ru['lamp_yard'])
  if A>180 and R.random()<.4:s.spot(S,'play')
 def plaza(s,g):
  A=g.area;R=s.R;c=np.array(g.centroid.coords[0]);S=Spots(g,R,1.5)
  if A>220:
   t=s.spot(S,'fountain'if R.random()<.6 else'statue',near=(c,2.5))
  for _ in range(min(12,2+int(A/70))):s.spot(S,'bench')
  for _ in range(min(10,1+int(A/90))):s.spot(S,'planter')
  if R.random()<.35:
   for _ in range(min(8,int(A/80))):s.spot(S,'stall')
  s.put('lamp',along(g,R,15,2.2),scale=(1,1),words=s.ru['lamp_yard']);s.spot(S,'bin');s.spot(S,'rack')
  for _ in range(min(6,int(A/130))):s.spot(S,'cafe')
 def yard(s,g):
  A=g.area;R=s.R
  if A<12:return
  S=Spots(g,R,1.)
  for role,p,n in(('container',.6,1+A/900),('pallets',.9,2+A/160),('truck',.55,1+A/1300),('skip',.5,1),('gas',.4,1+A/500),('forklift',.3,1),('van',.5,1+A/1100),('bin',.5,2)):
   for _ in range(int(min(8,n))):
    if R.random()<p:s.spot(S,role,tries=6,gap=.9)
  if A>300:s.put('lamp',along(g,R,26,1.),scale=(1,1),words=s.ru['lamp'])
 def drive(s,g):
  A=g.area
  if A<12 or s.R.random()>.62:return
  S=Spots(g,s.R,.1);c=S.find(4.7,2.,14)
  if c is not None and s.C.ok(c[None],1.,False,wall=.3,door=False)[0]:f=S.u if s.R.random()<.6 else-S.u;cars(s.o,c[None],f[None],s.G(c[:1],c[1:]),s.R,s.ru)
 def park(s,g):
  A=g.area;R=s.R;w=2*sh.maximum_inscribed_circle(g).length;s.border(g,1.7,.45,1.1);n=int(A/s.ru['park_trees']);q=scatter(g,R,n,2.5)
  if len(q):
   k=[]
   for i,p in enumerate(q):
    if all(np.hypot(*(p-q[j]))>5.5 for j in k):k.append(i)
   q=q[k];q=q[s.C.ok(q,.6,wall=1.2)]
   if len(q):put_trees(s.o,q[:,0],q[:,1],s.G(q[:,0],q[:,1]),7.5 if w>25 else 5.,s.ru['park_species'],R)
  S=Spots(g,R,2.,[Pt(p).buffer(.7)for p in q])
  for role,n in(('bench',1+A/170),('fountain',A/1500),('play',A/900),('gtable',A/600),('bin',1+A/900),('statue',A/2500)):
   for _ in range(int(min(12,n))):s.spot(S,role)
  s.put('flower',scatter(g,R,int(A/45),1.5));s.put('grass',scatter(g,R,int(A/35),1.5));s.put('lamp',along(g,R,24,2.4),scale=(1,1),words=s.ru['lamp_yard'])
 def path(s,g):pass
 def run(s,use,g):
  for q in polys(g,.5):
   if use[:6]=='garden':s.garden(q,use[6:]or'A')
   else:getattr(s,use,s.patio)(q)
SEE={'picket','chain','railing'} # fences you can see through: the base world keeps only a low kerb for them
def fence(out,l,role,h,G,R,ti,seed,C,tint):
 """One fence: kit panels, and in the base world a thin wall (or a low kerb under open fences)."""
 K=out.K;a=K.role(role);L=l.length
 if L<.8:return
 nm=a[seed%len(a)]if a else None;w=K.tag(nm,'w')or max(.8,K.wide(nm))if nm else 3.2;gt=K.role('gate')if role!='chain'else[];c=sh.get_coordinates(l.simplify(.05));O=[]
 for p,q in zip(c[:-1],c[1:]):
  e=np.hypot(*(q-p))
  if e<.5:continue
  d=(q-p)/e;n=np.array([d[1],-d[0]]);k=max(1,round(e/w));t=np.linspace(0,e,k+1);x=p+np.outer(t,d);z=G(x[:,0],x[:,1])
  if z.min()<-1e8:continue
  m=(x[:-1]+x[1:])/2;zl=np.minimum(z[:-1],z[1:]);zt=(z[:-1]+z[1:])/2
  keep=np.ones(k,bool)
  if C is not None and C.dk is not None:dd_,ii_=C.dk.query(m);keep&=dd_>1.15+e/k*.3
  if C is not None:keep&=~C.near(C.r,m,.15)
  kept=keep.copy()
  if gt and k>3 and R.random()<.3:
   g_=int(R.integers(1,k-1));ok_=bool(keep[g_]);keep[g_]=False;q_=gt[0]
   if ok_:out.put(q_,*m[g_],zt[g_],yaw(n),e/k/K.wide(q_),1.,1.,'ffffff',int(R.integers(4096)))
  if nm:hk=K.tag(nm,'h',K.high(nm));sy=min(1.25,max(.8,h/hk));h_=hk*sy;out.put(nm,m[keep,0],m[keep,1],(zl+(zt-zl)*.5)[keep],yaw(n if R.random()<.5 else-n),e/k/w,sy,1.,tint if K.tone(nm,0,'')==''else K.tone(nm,seed),seed%4096)
  else:h_=h
  top=.12 if role in SEE and nm else h_*.97
  for i in np.flatnonzero(keep):
   u,v=x[i],x[i+1];o=n*.05
   for a_,b_,s in((u+o,v+o,1),(v-o,u-o,1)):
    za,zb=(z[i],z[i+1])if a_ is not None and np.allclose(a_,u+o)else(z[i+1],z[i]);t0=strip(a_,b_,0,1,skin(PLAIN if role in('wall_brick','wall_stone')else 22,ti,seed),t[i],t[i+1],0,top);Y=t0[:,:,1];left=np.isclose(t0[:,:,0],a_[0])&np.isclose(t0[:,:,2],-a_[1]);zz=np.where(left,za,zb);t0[:,:,1]=np.where(Y<.5,zz-.35,zz+top);O.append(t0)
   A,B,Cc,D=u+o,v+o,v-o,u-o;q4=[(A[0],z[i]+top,-A[1]),(D[0],z[i]+top,-D[1]),(Cc[0],z[i+1]+top,-Cc[1]),(B[0],z[i+1]+top,-B[1])][::-1];t1=np.zeros((2,3,6));t1[:,:,:3]=[[q4[0],q4[1],q4[2]],[q4[0],q4[2],q4[3]]];t1[:,:,3]=skin(STONE,ti,seed);O.append(t1)
 if O:out.base('near','fence',np.concatenate(O))
