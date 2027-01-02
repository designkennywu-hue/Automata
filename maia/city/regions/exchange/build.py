"""The Exchange, downtown Maia. sh maia/preview80/run.sh maia/city/regions/exchange/build.py   (AREA='x0,y0,x1,y1' tries a part, PLACES=0 leaves the hand-made places out)"""
import sys,os;sys.path[:0]=['maia/city/dress','maia/city/regions/exchange','maia/exchange']
import numpy as np,shapely as sh
from shapely.geometry import box,Point as Pt,LineString as LS,Polygon as PG
import region,check,fronts as F,streets as S,rules as RU,uses as U,roofs as RF
from ex import *
import sites as PL
T=RU.T;AR=os.environ.get('AREA');HAND=os.environ.get('PLACES','1')!='0'
# ------------------------------------------------ 1. quarters: six, each with its own walls, roofs, colours and trees
CREAMS='f2ead8 e9dcc3 f6e6c8 e4d3b6 efe3cf'.split();TERRA='c98f6c b9795a d6a67e e7cba6 f0dfc0'.split()
NEW=dict(
 crown=dict(fams='stone:6 pier:4:hi arch:2:big curt:1:hi',tints=dict(stone=CREAMS,pier=CREAMS,arch=CREAMS),roofs='flat:3 garden:3 terrace:2 mansard:3:stone',arcade=.3,balcony=.2,escape=0.,pipe=.15,ac=.0,boards=.25,blade=.15,awning=.6,cafe=.9,wallsign=0.,climber=.03,taxis=.15,species=[T['plane'],T['ginkgo']],lamp=['lampGlobes'],gh=(4.6,5.2)),
 climb=dict(fams='stone:5 walk:3 bayw:1.5:lo arch:1.5:big rend:1:lo',roofs='mansard:5:stone flat:3 garden:2 terrace:2',arcade=.1,balcony=.45,escape=.03,pipe=.3,boards=.6,blade=.5,awning=.75,cafe=.95,window_box=.3,species=[T['cherry'],T['small']],lamp=['lampGlobes','lampIron']),
 spine=dict(fams='stone:6 pier:5:hi arch:4:big curt:2:hi grid:1:hi',tints=dict(stone=CREAMS+['d8cfc0'],arch=TERRA),roofs='flat:5 garden:3 terrace:2',arcade=.1,balcony=.08,escape=0.,pipe=.05,ac=.0,boards=.35,blade=.25,awning=.6,wallsign=.02,climber=0.,taxis=.2,gh=(4.9,5.6),species=[T['ginkgo'],T['plane']]),
 loop=dict(fams='pier:5:hi curt:4:hi grid:4:hi stone:3 walk:3 mill:1.5:lo arch:2:big',roofs='flat:7 garden:2 terrace:1',arcade=.16,balcony=.1,escape=.22,ac=.06,boards=.65,blade=.55,awning=.35,wallsign=.18,tank=.45,taxis=.2,species=[T['ginkgo'],T['birch']],lamp=['lampModern','lampIron']),
 print_=dict(fams='mill:4 arch:3:big walk:4 tile:2 stone:1.5 rend:1:lo',tints=dict(arch=TERRA),roofs='flat:6 terrace:2 garden:1 mansard:1:stone',arcade=.05,balcony=.25,escape=.3,pipe=.6,boards=.85,blade=.6,awning=.5,wallsign=.35,climber=.12,tank=.5,species=[T['small'],T['ginkgo'],T['cherry']],lamp=['lampIron','lampLane']),
 quays=dict(fams='mill:5 walk:2.5 stone:1.5 grid:1.5:hi curt:1:hi arch:1.5:big rend:1',roofs='flat:5 terrace:3 garden:2 saw:.6:big',arcade=.16,balcony=.3,escape=.18,boards=.7,blade=.4,awning=.55,wallsign=.3,climber=.14,tank=.35,species=[T['plane'],T['birch']],lamp=['lampIron','lampGlobes']),
 corn=dict(fams='stone:3 tile:3 walk:3 bayw:2:lo pier:2:hi grid:1:hi arch:1.5:big',roofs='flat:5 mansard:2:stone garden:2 terrace:2',arcade=.08,balcony=.5,blade=.6,boards=.6,awning=.6,window_box=.2,species=[T['cherry'],T['plane'],T['oak']],lamp=['lampGlobes','lampIron']))
FROM=dict(crown='exch',climb='exch',spine='exch',loop='exch',print_='exch',quays='quay',corn='hotel')
if'crown'not in RU.RULES:
 for k,v in NEW.items():RU.RULES[k]={**RU.RULES[FROM[k]],**v};U.MIX[k]={**U.MIX[FROM[k]]}
 S.URBAN|=set(NEW);U.MIX['climb'].update(s='flats:4 office:2 workshop:1',m='flats:4 hotel:1 office:3',shop=(.95,.8,1.),street='high');U.MIX['spine'].update(shop=(.95,.5,1.));U.MIX['print_'].update(s='office:3 workshop:3 flats:3',m='workshop:3 office:4 flats:3',street='busy',shop=(.9,.6,.95));U.MIX['crown'].update(shop=(.8,.6,.9))
if not AR:R=region.Region('exchange')
else:R=region.Region('exchange',area=box(*map(float,AR.split(','))))
R._ground();M=Make(R.out,R.G);FP=R.extra['first'];AVE=sh.union_all([l for k,n,l in R.M.GR if n=='Exchange Avenue']);old_z={}
def quarter(x,y,i):
 if x>2030:return'corn'
 if AVE.distance(Pt(x,y))<62:return'spine'
 if i==FP:return'crown'if y<-500 and x>1600 else'climb'if x>1640 and y>-500 else'spine'if y<-700 else'loop'
 if i in(73,81):return'quays'
 if i==104 or i==103 and x<1400:return'print_'
 return'loop'
old_st={}
for i,t in list(R.pieces.items()):
 c=t['b'].centroid;q=quarter(c.x,c.y,i)if i!=FP else'climb';old_st[i]=R.T[i];n={**t,'st':q};R.pieces[i]=n;R.T[i]=n
for b in R.buildings:old_z[b['id']]=b['z'];b['z']=b['z']if b['z']=='old'and b['area']<160 else quarter(*b['xy'],b['piece'])
# ------------------------------------------------ 2. the places made by hand
import traceback;R._roads()
def go(f):
 try:f(R,M)
 except Exception:print('FAILED place',f.__name__,traceback.format_exc()[-900:])
lim=R.area.buffer(30)if AR else None;at_=dict(tower=(1769,-662),hall=(1788,-738),court=(1757,-763),passage=(1500,-355),market=(1812,96),quay=(1778,271),ledger=(1605,-1064),scribes=(1175,-537),corn=(2441,-1119),belvedere=(2152,-846),barlane=(1684,-545),elevated=(1500,-700))
if HAND:
 for k,p in at_.items():
  if lim is None or lim.contains(Pt(p)):go(getattr(PL,k))
PLACED=sh.union_all([g for g in R.holes]or[PG()])
R.style([b for b in R.within(PL.E.COURT.buffer(9))if not b['over']],shops=True,cafe=True,awning=.8,boards=.4,blade=.1,balcony=False,escape=0,pipe=0)
# ------------------------------------------------ 3. big buildings step back; towers get a top
inr=lambda p:sh.maximum_inscribed_circle(p).length;rz=lambda b,k=0:np.random.default_rng([11,k,region.zhash(*(b['xy']*10))]);crowned=0
def most(g):g=polys(g,20);return max(g,key=lambda q:q.area)if g else None
for b in R.buildings:
 if b.get('low')or b['id']in R._rep:continue
 r=rz(b)
 if not b.get('tiers')and b['h']>27 and b['area']>520 and inr(b['p'])>9.5:
  h=b['h'];p=b['p'];base=float(r.choice([15.5,19.5,23.5]));d=float(r.uniform(2.4,4.2));g=most(p.buffer(-d,join_style='mitre').simplify(.2))
  if g is None or inr(g)<6.5:continue
  tt=[(g,base+(h-base)*.72)];g2=most(g.buffer(-float(r.uniform(2.,3.4)),join_style='mitre').simplify(.2))
  if g2 is not None and inr(g2)>5 and h>34:tt.append((g2,h*1.06))
  else:tt=[(g,h)]
  b['h']=base;b['tiers']=tt;R.changed.add(b['piece'])
 if b.get('tiers'):
  top=b['tiers'][-1];ir=inr(top[0])
  if top[1]>46 and ir>5.2 and r.random()<.8 or top[1]>80 and ir>5.2:b['crown']=int(r.integers(6));crowned+=1
  if b['area']>800 and r.random()<.4:b['podium']=1
_roof=RF.roof
def roof(x,out,G):
 """The shared roof, then what big downtown roofs carry besides: plant houses, skylights, ducts and tanks, solid enough to be seen from far up."""
 if x['b'].get('crown')is not None and x['tier']and x['tier']==len(x['b']['tiers']):return _roof({**x,'roof':'step'},out,G)
 if x['roof']not in('flat','mech','terrace','garden')or x['p'].area<330 or x['b'].get('low'):return _roof(x,out,G)
 if x['roof']in('garden','terrace')and x['p'].area>850 and rz(x['b'],3).random()<.65:x={**x,'roof':'flat'}
 rec=[];put,both=out.put,out.both
 def rput(n,px,py,*a,**k):rec.append(np.c_[np.atleast_1d(px),np.atleast_1d(py)].astype(float));return put(n,px,py,*a,**k)
 def rboth(t,*a,**k):
  q=np.asarray(t)
  if len(q)<60:rec.append(np.c_[q[:,:,0].ravel(),-q[:,:,2].ravel()][:60])
  return both(t,*a,**k)
 out.put,out.both=rput,rboth
 try:_roof(x,out,G)
 finally:del out.put,out.both
 p=x['p'];z=x['hi']-x['par'];A=p.area;in_=p.buffer(-2.4,join_style='mitre')
 if in_.is_empty:return
 P=np.concatenate(rec)if rec else np.zeros((0,2));edge=p.exterior;P=P[sh.contains_xy(in_,P)]if len(P)else P;kp=sh.MultiPoint(P).buffer(1.5)if len(P)else Pt(1e7,0);r=rz(x['b'],9+x['tier']);m=Make(out,G);e=np.array(p.minimum_rotated_rectangle.exterior.coords);d=max((e[1]-e[0],e[2]-e[1]),key=lambda v:np.hypot(*v));x0,y0,x1,y1=in_.bounds;done=[]
 def spot(w,l,tries=26):
  for _ in range(tries):
   c=np.array([r.uniform(x0,x1),r.uniform(y0,y1)])
   if not in_.contains(Pt(*c)):continue
   f=Frame(c,d);g=f.rect(-l/2,l/2,-w/2,w/2)
   if in_.contains(g)and not g.intersects(kp)and all(g.distance(q)>1.1 for q in done):done.append(g);return f
 t=x['s']['tint'];calm=x['roof']in('terrace','garden');n=1 if A<700 else 2 if A<1500 else 3 if A<2600 else 5
 for k in range(n if not calm else 1): # plant houses with louvres
  w,l=float(r.uniform(5,8)),float(r.uniform(8,15));f=spot(w,l)or spot(4,7)
  if f is None:continue
  g=done[-1];h=float(r.uniform(2.8,4.6));m.block(g,z,z+h,st(t)if k%2==0 else rgb('9a9e9c'));m.block(g.buffer(.18,join_style='mitre'),z+h,z+h+.25,rgb('7f8583'),under=True);c=f.o;L_=np.sqrt(g.area)
  if k==0 and r.random()<.5:m.block(g.buffer(-1.3,join_style='mitre'),z+h+.25,z+h+2.2,rgb('a9adab'))
  q=np.array(sh.geometry.polygon.orient(g).exterior.coords)
  for a,b_ in zip(q[:-1],q[1:]):
   u=(b_-a);L=np.hypot(*u);u=u/L;nn=np.array([u[1],-u[0]])
   for y in np.arange(.9,h-.5,.28):m.beam((*(a+u*.8+nn*.05),z+y),(*(b_-u*.8+nn*.05),z+y),.1,.12,mat='metal',tint='8b908e')
 for k in range((1 if A<900 else 2 if A<2200 else 4)*(not calm)): # skylights in a row
  w,l=2.6,float(r.uniform(7,13));f=spot(w,l,18)
  if f is None:continue
  m.block(done[-1],z,z+.5,rgb('8d9290'));T_=[]
  A0,A1,B0,B1=f.p(-l/2+.1,-1.2),f.p(l/2-.1,-1.2),f.p(-l/2+.1,1.2),f.p(l/2-.1,1.2);C0,C1=f.p(-l/2+.1),f.p(l/2-.1);v=lambda q,h:np.array([q[0],z+h,-q[1]]);up=(0,1,0)
  T_=np.concatenate([fix([[v(A0,.5),v(A1,.5),v(C1,1.5)],[v(A0,.5),v(C1,1.5),v(C0,1.5)]],up),fix([[v(B0,.5),v(B1,.5),v(C1,1.5)],[v(B0,.5),v(C1,1.5),v(C0,1.5)]],up),fix([[v(A0,.5),v(B0,.5),v(C0,1.5)]],(-d[0],0,d[1])),fix([[v(A1,.5),v(B1,.5),v(C1,1.5)]],(d[0],0,-d[1]))]);m.base(T_,GLASS,2)
  for s_ in np.linspace(-l/2+.1,l/2-.1,int(l/1.3)+1):
   for e_ in(-1.2,1.2):m.beam((*f.p(s_,e_),z+.56),(*f.p(s_,0),z+1.56),.07,.08,mat='metal')
 for k in range((2 if A<1200 else 5)*(not calm)): # ducts
  l=float(r.uniform(6,14));f=spot(1.1,l,14)
  if f is not None:m.beam((*f.p(-l/2),z+1.15),(*f.p(l/2),z+1.15),.9,.7,rgb('b4b9b7'),mat='metal');[m.beam((*f.p(s_-.06),z+.45),(*f.p(s_+.06),z+.45),.8,.45,mat='metal')for s_ in np.arange(-l/2+.6,l/2,2.4)]
RF.roof=roof
GLASS=rgb('8fb0b4')
def crown(out,b,B,G):
 k=b.get('crown')
 if k is None or not B:return
 x=B[-1];p=x['p'];m=Make(out,G);z=x['hi']-x['par'];zt=x['hi'];tint=x['s']['tint'];c=np.array(sh.maximum_inscribed_circle(p).coords[0]);ir=inr(p);glassy=x['s']['fam']in('curt','grid');k=(2 if k<3 else 3)if glassy else[0,1,4,0,5,3][k];cs=st(tint);inn=lambda d:most(p.buffer(-d,join_style='mitre').simplify(.15))
 if k==0: # steps, then a copper pyramid
  a=inn(1.4);a2=inn(3.)
  if a is None or a2 is None:return
  m.block(a,z,z+4.2,cs);m.block(a2,z+4.2,z+7.4,cs);a3=inn(3.3)or a2;rise=float(np.clip(ir*1.5,6,17));m.frustum(a3,z+7.4,Pt(*a3.centroid.coords[0]),z+7.4+rise,rgb('5f8f80'),'copper_t','8fb8a8');q=a3.centroid;m.put('exchange-spire',q.x,q.y,z+6.4+rise,sx=.55);
  for v in np.array(a.exterior.coords)[:-1][:6]:m.put('exchange-pinnacle',*v,z+4,sx=.8,tint=tint)
 elif k==1:
  a=inn(1.6)
  if a is None:return
  m.block(a,z,z+5,cs);s_=min(1.5,ir/6.2);m.put('exchange-tempietto',*c,z+5,sx=s_,tint=tint);m.turned([(3.5*s_,0),(3.5*s_,10.6*s_),(4.2*s_,10.8*s_),(4.2*s_,11.8*s_),(3.4*s_,12*s_)],*c,z+5,cs,16);m.turned([(3.4*s_,12*s_),(3.1*s_,13.6*s_),(2.3*s_,15*s_),(1.1*s_,15.9*s_),(.45*s_,16.2*s_),(.35*s_,18*s_),(.05,20*s_)],*c,z+5,rgb('5f8f80'),16)
 elif k==2: # a glass blade cut on the slant
  a=inn(1.2)
  if a is None:return
  e=np.array(a.exterior.coords);u=np.array([np.cos(b['seed']if 'seed'in b else 1.),np.sin(b.get('seed',1.))]);t=e@u;hh=3+(t-t.min())/max(1e-6,np.ptp(t))*min(14,ir*1.3);P=lambda v,h:np.array([v[0],h,-v[1]]);T_=[]
  e=e[::-1]if sh.LinearRing(e).is_ccw is False else e;t=e@u;hh=3+(t-t.min())/max(1e-6,np.ptp(t))*min(14,ir*1.3)
  for i in range(len(e)-1):d=e[i+1]-e[i];N=(d[1],0,d[0]);q=[P(e[i],z),P(e[i+1],z),P(e[i+1],z+hh[i+1]),P(e[i],z+hh[i])];T_+=[fix([[q[0],q[1],q[2]]],N),fix([[q[0],q[2],q[3]]],N)]
  f=F.flat(a);hf=3+((f@u)-t.min())/max(1e-6,np.ptp(t))*min(14,ir*1.3);T_.append(fix(np.stack([f[...,0],z+hf,-f[...,1]],-1),(0,1,0)));T_=np.concatenate(T_);m.base(T_,GLASS,2);out.tris(T_*1.0+np.array([0,.02,0]),'glass')
  for i in range(len(e)-1):
   L=np.hypot(*(e[i+1]-e[i]));n=max(1,int(L/1.6))
   for j in range(n):w=(j+.0)/n;v=e[i]+(e[i+1]-e[i])*w;h_=hh[i]+(hh[i+1]-hh[i])*w;d=(e[i+1]-e[i])/L;o=np.array([d[1],-d[0]])*.1;m.beam((*(v+o),z+h_),(*(v+o+d*.09),z+h_),.22,h_,mat='bronze')
   m.beam((*e[i],z+hh[i]+.1),(*e[i+1],z+hh[i+1]+.1),.35,.35,rgb('3a3f44'))
 elif k==3: # a round plant drum and masts
  rr=min(ir*.62,7);m.turned([(rr,0),(rr,4.2),(rr+.35,4.3),(rr+.35,4.8),(rr*.9,4.9)],*c,z,rgb('b9bdbb'),28,mat='metal');m.block(Pt(*c).buffer(rr*.9),z+4.7,z+4.9,rgb('8d9290'));m.put('exchange-mast',*c,z+4.9);m.put('exchange-mast',*(c+[rr*.5,rr*.3]),z+4.9,sx=.7)
 elif k==4: # a steep slate roof between stone pinnacles
  a=inn(1.1)
  if a is None:return
  h=most(a.buffer(-min(ir*.7,7),join_style='mitre'));m.block(a,z,z+2.6,cs);rise=min(12,ir*1.35);q=a.minimum_rotated_rectangle;w=sh.affinity.scale(q,.42,.42)if len(a.exterior.coords)!=5 else sh.affinity.scale(a,.42,.42);m.frustum(a if len(a.exterior.coords)==5 else q.intersection(q),z+2.6,w,z+2.6+rise,rgb('4d5358'),'slate','8f979c')
  for v in np.array(a.exterior.coords)[:-1][:8]:m.put('exchange-pinnacle',*v,z+2.4,sx=1.2,tint=tint)
  m.put('flagPole',*c,z+2.6+rise,sx=1.1,tint='7c1f22')
 elif k==5: # an open stone lantern, lit from inside
  a=inn(2.2);a2=inn(3.4)
  if a is None or a2 is None:return
  m.block(a,z,z+2,cs);m.block(a2,z+2,z+8,rgb('ffdc9c'),cs,m=3);e=np.array(a.exterior.coords)
  for v0,v1 in zip(e[:-1],e[1:]):
   L=np.hypot(*(v1-v0));n=max(1,int(L/2.4))
   for j in range(n):v=v0+(v1-v0)*j/n;m.block(Pt(*v).buffer(.5,quad_segs=1),z+2,z+8,cs)
  m.block(a.buffer(.6,join_style='mitre'),z+8,z+9.2,cs,under=True);m.frustum(a,z+9.2,sh.affinity.scale(a,.3,.3),z+13,rgb('5f8f80'),'copper_t','8fb8a8');m.put('exchange-spire',*np.array(a.centroid.coords[0]),z+12.8,sx=.4)
R.on_building(crown)
# podiums carry gardens
def podium(out,b,B,G):
 if not b.get('podium')or len(B)<2 or B[0]['roof']!='step'and B[-2]['roof']!='step':return
 i=next((i for i,x in enumerate(B)if x['tier']==0 and x['roof']=='step'),None)
 if i is None:return
 x=B[i];z=x['hi']-x['par'];ring=x['p'].buffer(-1.1,join_style='mitre').difference(B[i+1]['p'].buffer(1.5,join_style='mitre'));r=rz(b,5);m=Make(out,G)
 for g in polys(ring,12):
  m.carpet(g,'grass'if r.random()<.6 else'deckWood'if 0 else'slab',z=z+.02,up=.01);x0,y0,x1,y1=g.bounds;n=min(60,int(g.area/7));q=np.c_[r.uniform(x0,x1,n*4),r.uniform(y0,y1,n*4)];q=q[sh.contains_xy(g.buffer(-.7),q)][:n]
  for j,v in enumerate(q):m.put(['shrubBall','planterTree','benchStone','grassBlue','flowerBedWhite','shrubLaurel','treeOlive','gardenLounger'][int(r.integers(8))if j%4 else 1],*v,z,a=r.uniform(0,6),sx=r.uniform(.7,1.),seed=int(r.integers(4096)))
R.on_building(podium)
# a few plans with a thin spur, where no bay fits: the spur goes
for x,y in((1966,-684),(1875,-562),(1892,-622),(2031,-816),(1606,-1036)):
 for b in R.near(x,y,.6):
  q=most(b['p'].buffer(-1.7,join_style='mitre').buffer(1.7,join_style='mitre'))if b['id']not in R._rep else None
  if q is not None and q.area>.85*b['area']:b['p']=sh.geometry.polygon.orient(q.simplify(.3));R.changed.add(b['piece'])
R._tree=None
# ------------------------------------------------ 4. corners
R._roads();lines=[r for r in R.roads if r['cls']!='lane'];LT=sh.STRtree([r['line']for r in lines]);CO={};spots=[]
def road_from(p,n):
 l=LS([p,p+n*25]);h=[lines[j]for j in LT.query(l,predicate='intersects')];return min(h,key=lambda r:Pt(*p).distance(r['line']))['name']if h else None
for b in sorted(R.buildings,key=lambda b:-b['h']*b['area']):
 if b.get('low')or b['id']in R._rep or b['h']<8.5 or b['area']<120 or b['p'].intersects(PLACED):continue
 e=np.array(F.clean(b['p']).exterior.coords)[:-1];k=len(e);best=None
 if not sh.LinearRing(e).is_ccw:e=e[::-1]
 for i in range(k):
  a,c,d=e[i-1],e[i],e[(i+1)%k];u,v=c-a,d-c;lu,lv=np.hypot(*u),np.hypot(*v)
  if lu<7.5 or lv<7.5:continue
  u,v=u/lu,v/lv
  if not .75<u[0]*v[1]-u[1]*v[0]or abs(u@v)>.6:continue
  n1,n2=np.array([u[1],-u[0]]),np.array([v[1],-v[0]]);r1=road_from(c-u*2+n1*.1,n1);r2=road_from(c+v*2+n2*.1,n2)
  if r1 and r2 and r1!=r2:n=n1+n2;best=(c,n/np.hypot(*n),u,v);break
 if best is None or any(np.hypot(*(best[0]-q))<34 for q in spots):continue
 c,n,u,v=best;j=len(CO);kind=['turret','chamfer','cupola','turret','sign','chamfer','turret','cupola'][j%8]
 if b.get('tiers')and kind=='turret'and b['h']>24:kind='cupola'
 if kind in('chamfer','sign'):
  w=3.4;cut=PG([c+n*3,c-u*w,c+v*w]).buffer(.01);q=most(b['p'].difference(PG([c-u*w,c,c+v*w]).buffer(.02,join_style='mitre')))
  if q is None or q.area<b['area']*.9:continue
  b['p']=sh.geometry.polygon.orient(q);b['f']=tuple(c+n*6);R.changed.add(b['piece']);R.style(b,shops=True,arcade=False);R._tree=None
 if kind=='turret':R.style(b,arcade=False)
 CO[b['id']]=(kind,c,n,u,v,j);spots.append(c)
def corner(out,b,B,G):
 z=CO.get(b['id'])
 if z is None or not B:return
 kind,c,n,u,v,j=z;x=B[0];m=Make(out,G);t=x['s']['tint'];F_=x['F'];z0=x['fr']+x['gh'];N=x['n'];top=x['hi']
 if len(B)>1 and B[0]['roof']=='none':return
 if kind=='turret'and N>0:
  o=c-n*1.0;cl=x['s']['fam']in('bayw','clap','rend','mill');k=F_/3.6
  for i in range(N):m.put('exchange-turret-clad'if cl else'exchange-turret-stone',*o,z0+i*F_,yaw(n),1.,k,1.,tint=t,seed=j)
  zt=z0+N*F_;m.put('exchange-turret-foot',*o,z0,yaw(n),tint=t);m.block(Pt(*o).buffer(2.18,quad_segs=5),z0,zt+.9,st(t),under=True);top_=['exchange-turret-dome','exchange-turret-cone','exchange-turret-crown'][j%3];m.put(top_,*o,zt+.0 if 0 else zt+.9,yaw(n),tint='ffffff'if j%3<2 else t);m.turned([(2.3,0),(1.7,1.6),(.6,2.7),(.1,3.4)],*o,zt+.9,rgb('5f8f80')if j%3==0 else rgb('4d5358')if j%3==1 else st(t),16)
 elif kind=='cupola':
  o=c-n*3.3;zt=top-x['par']
  m.block(Pt(*o).buffer(2.5,quad_segs=5),zt,zt+1.4,st(t));m.put('exchange-turret-drum',*o,zt+1.4,yaw(n),tint=t);K=out.K.box('exchange-turret-drum');hd=K[4];m.block(Pt(*o).buffer(1.9,quad_segs=4),zt+1.4,zt+1.4+hd,st(t));m.put('exchange-turret-dome'if j%2 else'exchange-turret-cone',*o,zt+1.4+hd-.02,yaw(n));m.turned([(2.2,0),(1.6,1.6),(.1,3.3)],*o,zt+1.4+hd,rgb('5f8f80')if j%2 else rgb('4d5358'),16)
 elif kind in('chamfer','sign'):
  f=c-n*(3.4*np.sqrt(max(.05,(1+(-u)@v)/2)));p=f+n*.05
  if kind=='sign'and top-z0>13:m.put('exchange-tall-sign',*p,z0+.6,yaw(n),tint=['7c1f22','1d3a5f','17402f','8a4b2e'][j%4],seed=j)
  elif N>1:m.put('exchange-clock',*(p+n*.25),z0+F_*1.0,yaw(n));m.put('exchange-urn',*(c-n*3.4),top,tint=t)
R.on_building(corner)
# ------------------------------------------------ 5. Exchange Avenue and the other wide streets: beds, lamps, banners, stairs to the trains
_dress=S.dress_road;AV=[('bench',.16,1.3,.9,'road'),('planter',.10,.6,.5,'road'),('rack',.06,.7,1.0,'with')]
def dress_road(out,N,i,shut,arms,C,G,rules,W):
 r=N.R[i]
 if r['cls']not in S.LANES or r['name']=='Climb West':return _dress(out,N,i,shut,arms,C,G,rules,W)
 rec=[];put=out.put
 def rput(n,x,y,*a,**k):rec.append(np.c_[np.atleast_1d(x),np.atleast_1d(y)]);return put(n,x,y,*a,**k)
 out.put=rput
 try:_dress(out,N,i,shut,arms,C,G,lambda st_:{**rules(st_),'things':AV},W)
 finally:del out.put
 if r['cls']!='avenue':return
 from scipy.spatial import cKDTree
 l=r['line'];L=l.length;T_=cKDTree(np.concatenate(rec)if rec else np.zeros((1,2)));sh_=np.array(shut).reshape(-1,2);k=0
 for sd in(1,-1):
  s=4.;c8=0
  while s<L-4:
   p,u,n=S.at(l,np.array([s]));p,u,n=p[0],u[0],n[0]*sd;q=p+n*14.75
   if len(sh_)and((s>sh_[:,0]-4)&(s<sh_[:,1]+4)).any()or not C.ok(q[None],1.2)[0]or not C.ok((q+u*2.2)[None],1.)[0]or not C.ok((q-u*2.2)[None],1.)[0]:s+=1.5;continue
   d=min(T_.query(q+u*v)[0]for v in(-2.2,0,2.2));z=float(G(*q));tilt=abs(float(G(*(q+u*2.5)))-float(G(*(q-u*2.5))))
   if d>1.5 and tilt<.45:out.put('exchange-bed-long'if k%2 else'exchange-bed-long-b',*q,z-.02,yaw(n),seed=k);k+=1;s+=7.5;continue
   if d>1.3 and c8%3==0:out.put(['exchange-lamp-five','exchange-pylon-banner'][k%2],*q,z,yaw(u),tint=['7c1f22','1d3a5f','17402f'][k%3]);c8+=1;s+=4;continue
   c8+=1;s+=1.5
  for s in np.arange(70 if sd>0 else 150,L-20,210.):
   for w in np.arange(0,40,3.):
    p,u,n=S.at(l,np.array([s+w]));p,u,n=p[0],u[0],n[0]*sd;q=p+n*18.8
    if C.ok(q[None],2.6)[0]and T_.query(q)[0]>3 and not(len(sh_)and((s+w>sh_[:,0]-7)&(s+w<sh_[:,1]+7)).any()):k+=1;out.put(['exchange-kiosk','exchange-subway'][k%2],*q,float(G(*q)),yaw(-n if k%2 else u),tint=['17402f','7c1f22','1d3a5f'][k%3]);break
S.dress_road=dress_road
# ------------------------------------------------ 6. glass bridges between towers over side streets
def bridges():
 o=[]
 for r in R.roads:
  if r['cls']!='side'or not r['own']or r['line'].length<60 or not 4<=r['half']<=7:continue
  for f in(.35,.6):
   p,u,n=S.at(r['line'],np.array([r['line'].length*f]));p,u,n=p[0],u[0],n[0];ends=[]
   for e in(1,-1):
    ray=LS([p,p+n*e*19]);h=[b for b in R.within(ray)if not b.get('low')and b['id']not in R._rep]
    if not h:break
    b=min(h,key=lambda b:b['p'].distance(Pt(*p)));H=b['h'];d=ray.intersection(b['p']).distance(Pt(*p))
    if H<14.5 or b['area']<350 or d<r['half']:break
    w=n*e*d;ok=all(b['p'].buffer(.25).contains(Pt(*(p+w+n*e*.3+u*v)))for v in(-2,2))
    if not ok:break
    ends.append((p+w+n*e*.5,b))
   if len(ends)==2 and all(np.hypot(*(p-q[0]))>150 for q in o)and Pt(*p).distance(PLACED)>25:o.append((p,u,ends));break
 return o
BR_=bridges()[:9]
for k,(p,u,E2)in enumerate(BR_):
 a,c=E2[0][0],E2[1][0];z=float(R.G(*p))+9.6;L=np.hypot(*(c-a));cl=['2f5a46','3a3f44','7a2f28'][k%3];f=Frame(a,c-a)
 M.block(f.rect(0,L,-1.7,1.7),z-.45,z,rgb(cl),under=True);M.block(f.rect(0,L,-1.8,1.8),z+3.,z+3.35,rgb(cl),under=True);M.block(f.rect(0,L,-1.55,1.55),z,z+3.,rgb('9fbcc0'),m=2)
 for e in(1,-1):
  for s in np.linspace(.4,L-.4,max(2,int(L/2.2))):M.beam((*f.p(s-.06,e*1.66),z+3),(*f.p(s+.06,e*1.66),z+3),.14,3.,mat='paint_t',tint=cl)
  M.beam((*f.p(0,e*1.7),z+1.05),(*f.p(L,e*1.7),z+1.05),.1,.12,mat='brass');g=f.rect(.1,L-.1,-1.5,1.5)
print('crowned',crowned,'corners',len(CO),'bridges',[b[0].round().tolist()for b in BR_])
# ------------------------------------------------ 7. big signals on arms where the avenue meets a wide street
SIG=[]
def signals(out,C,G):
 a=R.K.role('signal');av=[r for r in R.roads if r['cls']=='avenue'];ot=[r for r in R.roads if r['cls']!='lane'and r['name']!='Exchange Avenue'];seen=[]
 for r in av:
  for q in ot:
   x=r['line'].intersection(q['line'])
   for p in sh.get_parts(x):
    if p.geom_type!='Point'or any(p.distance(s_)<30 for s_ in seen):continue
    seen.append(p);c=np.array(p.coords[0]);u=S.at(r['line'],np.array([r['line'].project(p)]))[1][0];n=np.array([-u[1],u[0]]);hw=S.KERB.get(q['cls'],q['half']+.0)
    for e in(1,-1):
     v=c+u*e*(hw+1.6)+(-n*e)*(12.75+.9)
     if C.ok(v[None],.5)[0]:out.put(a[0],*v,float(G(*v)),yaw(-u*e),seed=len(seen));SIG.append(v)
# ------------------------------------------------ run
def last(out,C,G,R):
 signals(out,C,G);print('signals',len(SIG))
 for b,f in OWN:
  try:R.box+=f(b)
  except Exception as e:print('own boxes',b['id'],e)
 for b in R.buildings:b['z']=old_z.get(b['id'],b['z'])
 for i,t in old_st.items():R.T[i]=t
R.also(last);R.run();F_=check.check(R)
from collections import Counter
for w in('past a corner or off its wall','in a driving lane','car in a driving lane'):print(w,Counter((k,round(x,-1),round(y,-1))for k,x,y,_ in F_[w]).most_common(14),Counter(k for k,*_ in F_[w]).most_common(12))
Z=[sh.geometry.Point(x,y)for _,x,y,_ in F_['floating over 0.3 m']];HU=sh.union_all([g.buffer(14)for g in R.holes]);print('floating away from own places',[F_['floating over 0.3 m'][i]for i,p in enumerate(Z)if not HU.contains(p)][:15])
