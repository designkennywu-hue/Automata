"""Central: station front, two hill quarters, boulevard, crescent and tin roof lanes.   sh maia/preview80/run.sh maia/city/regions/central/build.py"""
import sys,os;sys.path[:0]=['maia/city/dress','maia/city/regions/central']
import numpy as np,shapely as sh,shapely.affinity
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from shapely.ops import unary_union
import region,check,rules as RU,uses as U,streets as S,signs as SG,roofs as RF,fronts as F,names as NM
from rules import T,THINGS
from book import yaw
from central_shapes import *
import central_places as PL
AREA=None
if os.environ.get('TEST'):AREA=box(*map(float,os.environ['TEST'].split(',')))
# ------------------------------------------------------------------ quarters
QUARTER={94:'stn',124:'stn',107:'est',116:'est',119:'blv',151:'blv',129:'wcr'}
SCOOT=[('scooter',.16,.9,.9,'with'),('bench',.05,1.3,.9,'road'),('bin',.06,.45,.35,'road'),('planter',.12,.6,.5,'road'),('rack',.03,.7,1.0,'with'),('hydrant',.025,.35,.25,'road'),('cabinet',.05,.5,.6,'road'),('bollard',.05,.2,.15,'road'),('meter',.06,.2,.12,'road'),('phone',.008,.9,.6,'road'),('pillar',.02,1.2,.8,'road'),('news',.015,1.3,1.3,'road')]
b_=lambda k,**v:{**RU.RULES[k],**v}
RU.RULES.update(
 stn=b_('hotel',fams='stone:3 tile:2.5 arch:3:big pier:3:hi grid:1.5:hi curt:2:hi',roofs='flat:5 garden:2 terrace:2',tints=dict(tile=['f0e2d0','e4ece6','ffffff'],grid=['c9c4b4','7389a0']),arcade=.6,balcony=.35,blade=.85,boards=.9,awning=.3,wallsign=.2,taxis=.2,things=SCOOT,things_gap=4.5,species=[T['ginkgo'],T['plane']],gh=(4.2,4.8),street='high'),
 blv=b_('hotel',fams='tile:5 grid:2.5:hi curt:1.2:hi stone:1.5 rend:1.2 walk:1',roofs='flat:5 garden:1.5 terrace:2',tints=dict(tile=['f0e2d0','d8b8a8','ffffff','e4ece6','c9d9dc'],rend=['e6b8a8','e9dcc0','b9c8b0']),arcade=.55,balcony=.75,blade=.9,boards=.95,ac=.25,wallsign=.25,things=SCOOT,things_gap=4.,species=[T['plane'],T['cherry'],T['ginkgo']],street='busy'),
 wcr=b_('hotel',fams='bayw:3:lo stone:2 rend:3 tile:1.5 grid:1.2:hi walk:1.5',roofs='flat:3 garden:3 terrace:2 mansard:2:stone hipany:1:lo',tints=dict(bayw=['e9dfc4','a8c0b4','c3cfe0','f0eee4'],rend=['e9dcc0','b9c8b0','a8bfd0']),arcade=.04,balcony=.8,blade=.15,boards=.55,climber=.3,window_box=.35,hedge=.5,tree_gap=8.5,trees=1.,species=[T['plane'],T['oak'],T['cherry']],things_gap=7.,lamp=['lampGlobes','lampIron'],street='local',parked=.5),
 est=b_('hotel',fams='walk:4 tile:3.5 grid:1.8:hi rend:1.5 mill:.5',roofs='flat:7 terrace:1.5 garden:.8',tints=dict(tile=['ffffff','c9d9dc','e4ece6','d8b8a8'],walk=['7f463a','94604c','b89a78','a5785a']),arcade=.4,balcony=.5,escape=.2,ac=.5,pipe=.8,blade=.6,boards=.85,tank=.6,wires=True,wires_in=('est',),things=SCOOT,things_gap=5.,species=[T['small'],T['cherry'],T['plane']],lamp=['lampLane','lampIron'],street='lane',parked=.7),
 lan=b_('old',fams='walk:5 rend:3 tile:2 grid:1:hi mill:1.3 shed:.08',roofs='flat:7 terrace:1.6 garden:.5 lean:.4 gable:.5',tints=dict(rend=['e9dcc0','d9d6cc','b9bdb8','e9dcc0','d98f6c'],walk=['7f463a','94604c','68403a','a5785a','b89a78'],tile=['ffffff','c9d9dc','d8b8a8'],mill=['6b473c','7a4a3e','a98468']),arcade=.0,balcony=.3,ac=.6,pipe=.85,escape=.25,tank=.5,chimney=.05,climber=.14,window_box=.12,blade=.95,boards=.95,awning=.65,cafe=.9,wires=True,wires_in=('lan',),street='eat',lamp=['lampLane'],lamp_gap=24.,parked=.2),
 nst=b_('old',fams='rend:4 walk:3 stone:1.6 tile:.9 bayw:1:lo clap:.5:lo',roofs='flat:5 garden:2 terrace:2.5 hipany:1 gable:1',tints=dict(rend=['e9dcc0','b9c8b0','a8bfd0','f0c27a','e6b8a8'],walk=['94604c','a5785a','b89a78']),arcade=.0,balcony=.5,ac=.3,pipe=.7,tank=.3,chimney=.15,climber=.34,window_box=.4,blade=.25,boards=.7,wires=True,wires_in=('nst',),street='lane',lamp=['lampLane','lampIron'],lamp_gap=24.,hedge=.3,parked=.2))
U.MIX.update(stn=dict(s='flats:3 office:3 hotel:1',m='hotel:4 office:3 flats:2',l='hotel:5 office:3 market:1',shop=(.95,.6,.95),street='high'),blv=dict(s='flats:6 office:1 hotel:1',m='flats:5 hotel:3 office:2',l='hotel:4 flats:4 market:.6',shop=(.95,.55,.95),street='busy'),wcr=dict(s='flats:5 home:3',m='flats:8 hotel:.6',l='flats:7 hotel:1 civic:.5',shop=(.7,.12,.7),street='local'),est=dict(s='flats:7 home:1 workshop:1',m='flats:7 office:1 workshop:.6',l='flats:5 office:1 market:.6',shop=(.9,.5,.9),street='lane'),lan=dict(s='flats:7 home:.6 workshop:1',m='flats:5 workshop:1 hotel:1',l='market:1 flats:2',shop=(.97,.66,.95),street='eat'),nst=dict(s='flats:5 home:3.5 workshop:.4',m='flats:6 hotel:.5',l='flats:3 civic:1',shop=(.7,.16,.55),street='lane'))
S.URBAN|=set(QUARTER.values())|{'lan','nst'}
OLDST={}
def quarters(R):
 for i,t in list(R.pieces.items()):
  q=QUARTER.get(i)or('nst'if i==R.extra['North Steps']else'lan');OLDST[i]=t;n={**t,'st':q};R.pieces[i]=n;R.T[i]=n
  if q=='nst'or q=='lan':n['streets']=[(8.4 if w<8.4 else w,r,l)for w,r,l in t['streets']]
 for b in R.buildings:
  q=R.pieces[b['piece']]['st'];b['z0']=b['z']
  if b['z']in('sub','garden')and q in('blv','wcr','est')and b['h']<9:b['z']='sub'if b['z']=='sub'else'garden'
  else:b['z']=q
 for q in R.lots:q['st']=R.pieces[q['piece']]['st']
# ------------------------------------------------------------------ the hill houses get more kinds of plot
POCKET=[]
def plots(R):
 """Joins some neighbours into wider houses, varies heights, and takes a few houses out for parking corners and small gardens."""
 rg=np.random.default_rng(11)
 for nm,lift,merge,gone in(('Lantern Market',.5,.17,.035),('North Steps',.35,.15,.045)):
  i=R.extra[nm];B=[b for b in R.buildings if b['piece']==i];T_=sh.STRtree([b['p']for b in B]);used=set();out=[]
  for k in rg.permutation(len(B)):
   if k in used:continue
   b=B[k]
   if b['area']>150 or rg.random()>merge:continue
   for j in T_.query(b['p'],predicate='dwithin',distance=.6):
    if j==k or j in used or B[j]['area']>150:continue
    u=b['p'].buffer(.35,join_style='mitre').union(B[j]['p'].buffer(.35,join_style='mitre')).buffer(-.35,join_style='mitre');h=u.minimum_rotated_rectangle
    if u.geom_type!='Polygon'or u.area<.88*h.area or u.interiors:continue
    u=sh.geometry.polygon.orient(u.simplify(.35));b['p']=u;b['area']=u.area;b['xy']=np.array(u.centroid.coords[0]);b['h']=max(b['h'],B[j]['h']);used|={k,j};out.append(B[j]);break
  free=[b for k,b in enumerate(B)if k not in used and not any(g.distance(b['p'])<9 for g in R.holes)]
  for b in rg.permutation(np.arange(len(free)))[:int(gone*len(B))]:
   b=free[b]
   if b['area']<62 or any(Pt(*q['xy']).distance(Pt(*b['xy']))<38 for q in POCKET):continue
   POCKET.append(dict(p=b['p'],xy=b['xy'],f=np.array(b['f']),z=R.pieces[i]['st']));out.append(b)
  R.drop(out)
  for b in B:
   if b['h']<7 and rg.random()<lift or b['area']>150 and b['h']<12 and rg.random()<.6:b['h']=float(rg.choice([9.5,12.8,12.8,16.,19.2 if nm[0]=='L'else 12.8]))
# ------------------------------------------------------------------ corners
CORNER={}
def corners(R):
 """Houses that stand where streets meet: cut-off corners with a shop door, turrets, stacks of signs, clocks."""
 L=[r for r in R.roads if r['own']];T_=sh.STRtree([r['line']for r in L]);big=[(r['cls']in S.LANES)*3+(r['cls']=='side')*2+(r['half']>2.4)for r in L];J=[]
 a,b=T_.query([r['line']for r in L],predicate='intersects')
 for i,j in zip(a,b):
  if i>=j or big[i]+big[j]<2:continue
  x=L[i]['line'].intersection(L[j]['line'])
  for g in sh.get_parts(x):
   if g.geom_type=='Point':J.append((-(big[i]+big[j]),round(g.x,1),round(g.y,1),max(L[i]['wall'],L[j]['wall'])))
 # junctions where lines only nearly meet
 for i,r in enumerate(L):
  for e in(r['line'].coords[0],r['line'].coords[-1]):
   for j in T_.query(Pt(e),predicate='dwithin',distance=3.):
    if j!=i and big[i]+big[j]>=2:J.append((-(big[i]+big[j]),round(e[0],1),round(e[1],1),max(r['wall'],L[j]['wall'])))
 J.sort();got=[];n=0;kinds=['turret','signs','clock','spire','signs','cafe','turret','roofsign','clock','signs','spire','cafe']
 for w,x,y,wall in J:
  q=Pt(x,y);c=[b for b in R.near(x,y,wall*1.5+3)if b['id']not in CORNER and not b.get('tiers')and not b.get('low')and b['h']>8.5 and 62<b['area']<1500 and not any(g.distance(b['p'])<.5 for g in R.holes)]
  if not c:continue
  def vert(b):v=np.array(sh.geometry.polygon.orient(b['p'].simplify(.3)).exterior.coords)[:-1];k=int(np.hypot(*(v-[x,y]).T).argmin());return v,k,np.hypot(*(v[k]-[x,y]))
  c=sorted(c,key=lambda b:vert(b)[2]);b=c[0];v,k,d=vert(b)
  if d>wall*1.5+2 or any(np.hypot(v[k][0]-g[0],v[k][1]-g[1])<(44 if-w>3 else 34)for g in got):continue
  p0,p1,p2=v[k-1],v[k],v[(k+1)%len(v)];e1,e2=p0-p1,p2-p1;l1,l2=np.hypot(*e1),np.hypot(*e2);e1,e2=e1/l1,e2/l2;co=e1@e2
  if min(l1,l2)<6.2 or not -.5<co<.6 or e1[0]*e2[1]-e1[1]*e2[0]>0:continue
  cut=3.7/np.hypot(*(e1-e2));cut=min(cut,.45*min(l1,l2));u=PG(np.concatenate([v[:k],[p1+e1*cut,p1+e2*cut],v[k+1:]]))
  if not u.is_valid:continue
  n_=-(e1+e2);n_/=np.hypot(*n_);kind=kinds[n%len(kinds)];n+=1;got.append(p1);m=p1+(e1+e2)*cut/2;b['p']=sh.geometry.polygon.orient(u);b['f']=tuple(m+n_*2);o=dict(shops=True)
  if kind in('turret','spire'):
   s=4.3;e=.35;a=p1+e1*e+e2*e;t=PG([a+e1*.9*1,a+e1*s,a+e1*s+e2*s,a+e2*s,a+e2*.9]);t=PG([p1+(e1+e2)*1.5+e1*0,p1+(e1+e2)*1.5+e1*3.9,p1+(e1+e2)*1.5+(e1+e2)*3.9,p1+(e1+e2)*1.5+e2*3.9])
   if b['p'].buffer(.05).contains(t):b['tiers']=[(sh.geometry.polygon.orient(t),b['h']+4.2)];b['own_roof']=1
   else:kind='clock'
  CORNER[b['id']]=(kind,m,n_,p1,n);R.style(b,**o);R.changed.add(b['piece'])
 print('corners',len(CORNER),{k:sum(1 for q in CORNER.values()if q[0]==k)for k in set(kinds)})
def dress_corner(out,b,X,G):
 c=CORNER.get(b['id'])
 if not c or not X:return
 kind,m,n,p1,k=c;R=np.random.default_rng([k,4]);x0=X[0];x=[o for o in X if o['tier']==0][-1];d=np.array([-n[1],n[0]]);zs=x0['fr']+x0['gh'];top=x['hi'];col=SG.SIGNC;K=out.K
 if kind in('turret','spire')and b.get('tiers'):
  t=X[-1];g=t['p'].centroid;s=3.9/2/1.12*1.12;z=t['hi']-t['par']*.2;e=np.array(t['p'].exterior.coords);a=np.arctan2(*(e[1]-e[0])[::-1]);ct=['8fb3a2','7c6a58','5f7f78','9b5a40'][k%4];out.put('central-dome'if kind=='turret'else'central-spire',g.x,g.y,z,-a,s,s*(1. if k%2 else 1.25),s,ct);out.both(code(slab_t(g.buffer(1.5,quad_segs=2),z-.3,z+2.4),F.skin(F.PLAIN,F.tint_of(ct))))
  roof_life(x,out,R,x['p'].difference(t['p'].buffer(.6)),x['hi']-x['par'],b['z'])
 if kind=='signs'or kind=='turret'and k%2:
  z=zs+.5;q=m+d*(1.55 if k%2 else-1.55);t=None
  while z+2.2<top:
   t,nm=SG.pick_shop(R,'busy');h=float(R.choice([1.1,1.5,2.6,3.2]));tall=h>2.4
   if z+h>top+.6:break
   SG.blade(out,R,q,d,n,z,h,1.05 if not tall else .9,nm.split()[-1][:9],col[int(R.integers(len(col)))],tall,F.Z);z+=h+.18
 if kind=='clock'and'central-cornerClock'in K.P:out.put('central-cornerClock',*(m+n*.05),min(zs+2.4,top-1),yaw(n))
 if kind in('cafe','clock'):
  q=m+n*.0;out.put('awning-dome',*q,zs-1.3,yaw(n),1.9,1.1,1.4,['7c1f22','17402f','1d3a5f','d9a22e'][k%4])
 if kind=='roofsign'and top-x['fr']>9:
  q=m-n*1.3;z=top-x['par'];nm=str(R.choice(['HALCYON','NOODLE 24','ARCADE 88','RADIO WATT','MOON TEA','THE ORRERY','LUCKY FRAME','SPIN CYCLE']));out.put('sign-roof',*q,z,yaw(n),1.15,1.2,1.,col[k%len(col)]);SG.word(out,nm,q,d,n,z+1.9,4.0,.95,'f6f1e3',off=.16)
def sign_stack(out,b,X,G):
 """Upright signs one over another at one end of a shop front, as in Hongdae and Taichung."""
 st=b['z'];q=dict(lan=.5,blv=.45,est=.28,stn=.3,nst=.08).get(st,0)
 if not X or not b.get('shops')or b['id']in CORNER or b.get('low'):return
 x=X[0];R=np.random.default_rng([x['s']['seed'],77])
 if R.random()>q:return
 c=np.array(sh.geometry.polygon.orient(x['p'].simplify(.2)).exterior.coords);a,e=c[:-1],c[1:];L=np.hypot(*(e-a).T);m=(a+e)/2;D=np.hypot(*(m-np.array(b['f'])).T)+(L<5)*50;i=int(D.argmin())
 if L[i]<5 or D[i]>25:return
 t=(e[i]-a[i])/L[i];n=np.array([t[1],-t[0]]);s=1 if R.random()<.5 else-1;p=m[i]-t*s*(L[i]/2-.85)
 if any(o is not b and o['b']is not b and o['p'].distance(Pt(*(p+n*1.)))<.5 for o in X):return
 z=x['fr']+x['gh']+.55;top=min([o for o in X if o['tier']==0][-1]['hi']-.6,z+11);k=0;tall0=R.random()<.3;wd=float(R.uniform(.75,1.1));d=np.array([-n[1],n[0]])
 while z+1.2<top and k<5:
  h=float(R.choice([2.6,3.2,3.8]if tall0 else[.75,1.0,1.3,1.7]))
  if z+h>top:break
  _,nm=SG.pick_shop(R,'busy');SG.blade(out,R,p,d,n,z,h,wd*(.85 if tall0 else 1),nm.split()[int(R.integers(len(nm.split())))][:9],SG.SIGNC[int(R.integers(len(SG.SIGNC)))],h>2.4,F.Z);z+=h+.14;k+=1
# ------------------------------------------------------------------ roofs: painted green, tin rooms, tin covers, decks
GREEN=['5f8f6a','6b9a72','4f8068','7a9a80'];TIN=['9a3f34','3f5f80','7d8a90','a8553c','4c7a6a','b9b4a8']
EQUIP=RF.equip;SHARE=dict(lan=(.34,.16,.16,.1),nst=(.2,.05,.06,.3),est=(.12,.2,.34,.12),blv=(.12,.12,.2,.16),wcr=(.0,.0,.03,.32),stn=(.05,.0,.04,.16))
def roof_life(b,out,R,ins,z,st):
 K=out.K;qs=polys(ins,6)
 if not qs:return
 ins=max(qs,key=lambda g:g.area);r=sh.maximum_inscribed_circle(ins);c=np.array(r.coords[0]);rad=r.length;e=np.array(ins.minimum_rotated_rectangle.exterior.coords);a=e[1]-e[0];a2=e[2]-e[1];a=a if np.hypot(*a)>=np.hypot(*a2)else a2;u=a/np.hypot(*a);v=np.array([-u[1],u[0]]);mode=int(R.integers(4))
 def floor(t,mat='concrete_t',dz=.05):g=ins.buffer(-.1,join_style='mitre');g.is_empty or out.tris(F.lid(g,z+dz,0)[:,:,:3],mat,t)
 def ok(p,q=.5):return ins.buffer(-q).contains(Pt(*p))
 if st in('lan','est','nst')or R.random()<.3:floor(GREEN[int(R.integers(4))])
 if rad>2.6 and mode<2:
  s=min(1.1,rad/3.1);out.put('central-tinRoom',*c,z+.04,yaw(v if R.random()<.5 else-v),s,1,s,TIN[int(R.integers(len(TIN)))]);f=slab_t(Pt(*c).buffer(1.9*s,quad_segs=1),z,z+2.4);out.both(code(f,F.skin(F.PLAIN,F.tint_of('8b969e'))))
 elif rad>1.6:
  out.put('cafeFolding',*c,z+.05,yaw(u),1,1,1)
  for w in(u*2.2,-u*2.2,v*1.9,-v*1.9):
   if ok(c+w,.6):out.put(['planterTerracotta','planterTrough','laundryLine','roof-tank-blue','gardenLounger','parasolRound'][int(R.integers(6))],*(c+w),z+.05,yaw(v),seed=int(R.integers(999)))
 for w in(u,-u):
  q=c+w*(rad+2.2)
  if ok(q,.9):out.put(['roof-tank-blue','roof-tank-steel','roof-aerial','roof-dish','planterStone','roof-garden'][int(R.integers(6))],*q,z+.05,yaw(v))
def my_equip(b,out,R,ins,z,light=False):
 st=b['b']['z'];B=b['b'];sd=b['s']['seed']
 if b['par']==0 and b['s'].get('arcade')and not light:return # the floor over a covered pavement
 if B['id']==FUTSAL:return futsal(b,out,ins,z)
 q=SHARE.get(st)
 Tn=B.get('tiers')
 if Tn and not b['tier']and q and not light:
  w=polys(ins.difference(unary_union([t for t,_ in Tn]).buffer(.7)),20)
  if not w:return EQUIP(b,out,R,ins,z)
  ins=max(w,key=lambda g:g.area)
  if ins.area/ins.length<1.6:return EQUIP(b,out,R,ins,z)
 if not q or light or b['tier']:return EQUIP(b,out,R,ins,z,light)if light else EQUIP(b,out,R,ins,z)
 x=np.random.default_rng([sd,31]).random();a=np.cumsum(q);p=b['p'];quad=RF.quadlike(p)
 if x<a[0]: # painted green
  g=ins.buffer(-.1,join_style='mitre')
  if g.area>4:out.tris(F.lid(g,z+.03,0)[:,:,:3],'concrete_t',GREEN[sd%4])
  return EQUIP(b,out,R,ins,z)
 def part(f): # one end of a large roof, and what is left of it
  e=np.array(ins.minimum_rotated_rectangle.exterior.coords);L=np.hypot(*(e[1:3]-e[0:2]).T);i=int(L.argmax());d=(e[i+1]-e[i])/L[i];n=np.array([-d[1],d[0]]);c=(e[i]+e[i+1])/2 if sd%2 else e[i];t=e[i]if sd%2 else e[i+1];q=LS([t-n*99,t+n*99]).buffer(L[i]*f,cap_style='flat');A=polys(ins.intersection(q),9);B_=polys(ins.difference(q.buffer(.8)),20);return(max(A,key=lambda g:g.area)if A else ins),B_
 if ins.area>170 and x<a[1]or ins.area>150 and a[2]<=x<a[3]:
  p1,rest=part(.36)
  for g in rest:EQUIP(b,out,R,g,z)
  ins=p1
 if x<a[1]:return roof_life(b,out,R,ins,z,st)
 if a[1]<=x<a[2]and quad is not None and not Tn and p.area<420: # a tin cover over the whole roof, on posts
  c=quad;w=min(np.hypot(*(c[2]-c[1])),np.hypot(*(c[3]-c[0])));z0=z+2.5;rise=min(1.6,w*.13);m=c.mean(0);o=m+(c-m)*1.035;gable=sd%3==0 and w>7;t=TIN[sd%len(TIN)];V=RF.V
  if gable:
   m1,m2=(o[1]+o[2])/2,(o[3]+o[0])/2;T=[[V(o[0],z0),V(o[1],z0),V(m1,z0+rise),V(m2,z0+rise)],[V(o[2],z0),V(o[3],z0),V(m2,z0+rise),V(m1,z0+rise)]]
  else:T=[[V(o[0],z0),V(o[1],z0),V(o[2],z0+rise),V(o[3],z0+rise)]]
  f=RF.fan(T);out.both(np.concatenate([RF.code(f,F.skin(F.LOUVRE,F.tint_of(t))),RF.code([q_[::-1]for q_ in f],F.skin(F.PLAIN,F.tint_of(t)))]));out.tris(np.array(RF.slab(T,.05,.12)).reshape(-1,3,3),'sheet_t',t);i=m+(c-m)*.94
  for k,q_ in enumerate(i):out.tris(slab_t(Pt(*q_).buffer(.06,quad_segs=1),z,z0+(rise if k>1 and not gable else 0)),'galv')
  if sd%2: # half of them have a wall of sheets on the far side
   out.tris(np.concatenate([slab_t(LS([i[2],i[3]]).buffer(.04,cap_style='flat'),z,z0+(0 if gable else rise*.9))]),'sheet_t',t)
  L=(c[1]-c[0]);L=L/np.hypot(*L);R2=np.random.default_rng([sd,5])
  for s in np.linspace(-.3,.3,3):out.put(['laundryLine','cafeFolding','palletStack','gardenTable','roof-tank-blue','bikeA','crateStack'][int(R2.integers(7))],*(m+(c[1]-c[0])*s),z+.04,yaw(L))
  return
 if a[2]<=x<a[3]and ins.area>24: # boards, pots, a pergola and lights
  g=ins.buffer(-.5,join_style='mitre');g=max(polys(g)or[ins],key=lambda y:y.area);out.tris(slab_t(g,z,z+.1),'woodGrey'if sd%2 else'woodPale');r=sh.maximum_inscribed_circle(g);m=np.array(r.coords[0]);e=np.array(g.minimum_rotated_rectangle.exterior.coords);u=e[1]-e[0];u=u/np.hypot(*u);R2=np.random.default_rng([sd,6]);c=sh.get_coordinates(sh.line_interpolate_point(g.buffer(-.4).exterior if g.buffer(-.4).geom_type=='Polygon'else g.exterior,np.arange(.6,g.exterior.length*.9,1.9)))
  for q_ in c[R2.random(len(c))<.62]:out.put(['planterTerracotta','planterTrough','planterBowl','planterStone','shrubBall'][int(R2.integers(5))],*q_,z+.1,float(R2.uniform(0,6)),.8,.9,.8,seed=int(R2.integers(99)))
  out.put('roof-garden'if r.length<3 else'cafeBentwood',*m,z+.1,yaw(u))
  if r.length>2.4:out.put('parasolRound',*(m+u*.2),z+.1,0,tint=['e8dcc0','c8452f','3c6a5a'][sd%3]);out.put('gardenLounger',*(m+u*2),z+.1,sd%6)
  return
 return EQUIP(b,out,R,ins,z)
RF.equip=my_equip
FUTSAL='107-267'
def futsal(b,out,ins,z):
 """Rooftop court behind a high net, with a small bar terrace at its end."""
 q=RF.quadlike(b['p']);u=q[1]-q[0];L=np.hypot(*u);v=q[3]-q[0];W=np.hypot(*v);m=q.mean(0);f=Frame(m,u);mk=Maker(out,lambda x,y:z);hl,hw=min(17.,L/2-9),min(9.5,W/2-2.);c0=-L/2+hl+2;rc=lambda a,b_,c,d:f.rect(c0+a,c0+b_,c,d)
 out.tris(F.lid(rc(-hl,hl,-hw,hw),z+.03,0)[:,:,:3],'concrete_t','3f8a5c');out.tris(F.lid(rc(-hl+.0,hl,-hw,hw).buffer(1.4,join_style='mitre').difference(rc(-hl,hl,-hw,hw)).intersection(ins),z+.025,0)[:,:,:3],'concrete_t','b0553a');ln=rc(-hl+.5,hl-.5,-hw+.5,hw-.5);W_=[ln.difference(ln.buffer(-.1,join_style='mitre')),rc(-.05,.05,-hw+.5,hw-.5)]+[Pt(*f(c0+a,0)).buffer(r).difference(Pt(*f(c0+a,0)).buffer(r-.1)).intersection(ln)for a,r in((0,2.4),(-hl+.5,5),(hl-.5,5))]
 for g in W_:out.tris(F.lid(g,z+.045,0)[:,:,:3]if g.geom_type=='Polygon'else np.concatenate([F.lid(h,z+.045,0)[:,:,:3]for h in polys(g,.001)]),'lineW')
 for s in(-1,1):mk.put('central-goal',f(c0+s*(hl-.9),0),z+.03,-f.u*s);mk.put('central-hoop',f(c0+s*1.5,-hw-.2 if s>0 else hw+.2),z+.03,f.v*s)
 P=[f(c0-hl-.9,-hw-.9),f(c0+hl+.9,-hw-.9),f(c0+hl+.9,hw+.9),f(c0-hl-.9,hw+.9)]
 for i in range(4):
  a,b_=P[i],P[(i+1)%4];d=(b_-a)/np.hypot(*(b_-a));mk.row('fence-chain',a,b_,z,(d[1],-d[0]),2.,sy=2.1);out.both(code(slab_t(LS([a,b_]).buffer(.05,cap_style='flat'),z,z+1.),F.skin(F.PLAIN,3)));mk.put('central-flood',a,z,m-a)
 e=c0+hl+2.4;g=f.rect(e,L/2-.8,-W/2+1,W/2-1).intersection(ins);out.tris(slab_t(g,z,z+.14),'woodPale')
 for t in np.arange(-W/2+3.2,W/2-2,3.):mk.put('cafeLong',f(e+2.2,t),z+.14,f.u);mk.put('planterTrough',f(L/2-1.5,t),z+.14,f.u)
 mk.put('central-tinRoom',f(L/2-3.6,W/2-4.2),z+.14,-f.v,tint='3f5f80');mk.put('central-barCounter',f(e+1.2,-W/2+2.4),z+.14,f.v)
 for t in(-W/4,W/4):mk.put('stringLights10',f(e+2.6,t),z+4,f.u,W/22)
# ------------------------------------------------------------------ lanes, pockets, boulevards
ROADWORDS=['SLOW','SCHOOL','LANE','NO PARK','SLOW','MARKET','KEEP LEFT','STEPS']
def lanes(out,C,G,R):
 """Red painted road with words, humps, mirrors, scooters, carts, lanterns on wires."""
 mk=Maker(out,G);rg=np.random.default_rng(21);RED,WH,YE=[],[],[];core=Pt(1100,-1040);holes=unary_union(R.holes)
 RT=sh.STRtree([r['line']for r in R.roads]);HF=np.array([r['half']for r in R.roads]);RL=np.array([r['line']for r in R.roads],dtype=object)
 def off_road(q):j=RT.query(Pt(*q),predicate='dwithin',distance=11.);return not len(j)or bool((sh.distance(RL[j],Pt(*q))>HF[j]-.12).all())
 for nm in('Lantern Market','North Steps'):
  i=R.extra[nm];t=R.pieces[i];lan=nm[0]=='L';k=0
  for w,l in[(w,l)for w,l in t['lanes']]+[(7.,l)for _,_,l in t['streets']]:
   if AREA is not None and not AREA.intersects(l):continue
   L=l.length;k+=1
   if L<16:continue
   if w<6.9 and k%3==0:
    s0=float(rg.uniform(1.5,4));n=min(L-3,float(rg.uniform(11,20)));x=sh.ops.substring(l,s0,s0+n)
    if x.length>5 and not x.intersects(holes):
     RED.append(x.buffer(min(w/2-.35,1.9),cap_style='flat'));p,u,_=PL.along(l,s0+n*.45);z0,z1=G(*p),G(*(p+u*3));u=u if z1>=z0 else-u;WH+=road_word(ROADWORDS[(k//3)%8].split()[0],p,u,3.3,min(.62,(2*min(w/2-.35,1.9)-.3)/1.32/len(ROADWORDS[(k//3)%8].split()[0])))
   if k%5==1 and L>30 and w<6.9:
    p,u,n=PL.along(l,L*.62)
    if not holes.intersects(Pt(*p)):
     for j in np.arange(-w/2+.3,w/2-.4,.62):YE.append(PG([p+n*j-u*.5,p+n*(j+.34)-u*.5,p+n*(j+.64)+u*.5,p+n*(j+.3)+u*.5]))
   # things against the walls
   for s in np.arange(float(rg.uniform(3,9)),L-3,7.5 if lan else 10.):
    p,u,n=PL.along(l,s);sd=1 if rg.random()<.5 else-1
    if holes.intersects(Pt(*p)):continue
    x=rg.random()
    a=['scooter','central-banner','central-mirror','binWheelie','crateStack','planterTerracotta','aBoard','central-handcart','utilityBoxB','central-cones']if lan else['planterTerracotta','binWheelie','scooter','central-mirror','planterStone','bikeA','planterBowl','planterTrough','utilityBoxB','benchPark']
    it=a[int(x*len(a))];r=dict(scooter=.45,benchPark=.5,planterStone=.55).get(it,.34)
    if it=='central-handcart'and w<4:it='crateStack'
    q=next((z_ for z_ in(p+n*sd*(w/2+o)for o in(.45,.3,.15,.02))if off_road(z_)and C.ok(z_[None],r,False,wall=.05)[0]),None)
    if q is not None:mk.put(it,q,None,u if it in('scooter','central-mirror','central-banner','bikeA','central-handcart')else-n*sd,tint=['d85a8a','3c9a8c','e0b030','c8452f','2f6c8f','f1ede2'][int(rg.integers(6))]if it in('scooter','central-banner')else'ffffff',seed=int(rg.integers(4096)))
   if lan and(w>5.5 or l.distance(core)<150)and k%2==0 or lan and w>5.5:
    for s in np.arange(5,L-3,9.5):
     p,u,n=PL.along(l,s)
     if holes.intersects(Pt(*p)):continue
     z=float(G(*p))+5.4;wd=w+1.2;out.put('wireStraight',p[0],p[1],z,yaw(u),wd,1,1)
     for o in((-.9,.9)if w>4 else(0,)):out.put('central-lantern',*(p+n*o),z,yaw(u),1,1,1,['ff7a50','ffb060','ffd8a0'][int(rg.integers(3))])
 mk.paint(R.GR,RED,'concrete_t','94504a',.012);mk.paint(R.GR,WH,'lineW','ffffff',.022);mk.paint(R.GR,YE,'lineY','ffffff',.022)
def pockets(out,C,G,R):
 """Where a house was taken out: cars in front of a wall, or a garden on a level shelf."""
 mk=Maker(out,G);hx=['c9ccca','7a1f22','e8e8e4','2a2d30','5d6f80','d9a22e']
 for i,q in enumerate(POCKET):
  p=q['p'];c=q['xy'];f=q['f']-c;f=f/max(.1,np.hypot(*f));d=np.array([-f[1],f[0]])
  if AREA is not None and not AREA.contains(Pt(*c)):continue
  e=np.array(sh.segmentize(p.exterior,2).coords);z=G(e[:,0],e[:,1]);flat=z.max()-z.min()<1.0
  if flat and i%3!=2:
   for o in(-1.35,1.35)if p.buffer(-.6).contains(Pt(*(c+d*2.2)))else(0,):
    a=c+d*o;out.put(['carHatch','carMicro','carSedan','vanPanel','carSuv'][(i+int(o>0)*2)%5],*a,float(G(*a))+.01,yaw(f),1,1,1,hx[(i+int(o))%6],i)
   b=c-f*3.;C.ok(b[None],.3,True,wall=.1)[0]and mk.put('planterTree',b,None,f,.8,.8,.8);a=c+d*3.3-f*2;C.ok(a[None],.4)[0]and mk.put('scooter',a,None,f,tint=hx[i%6],seed=i)
  else:
   g=p.buffer(-.15);h=float(z.max())+.06;mk.block(g,float(z.min())-1,h,'rubble'if i%2 else'brick_t','ffffff'if i%2 else'94604c',far='a19f99');mk.block(g.buffer(-.3),h-.05,h+.04,['gravel','grass','slab'][i%3],base=False);mk.put(['treeMapleSmall','pine2','treeDogwood','treeCrape'][i%4],c-f*1.,h,sx=.75,sy=.8,sz=.75,turn=i);mk.put('benchPark'if i%2 else'gardenTable',c+f*1.6+d,h,f);mk.put(['shrubBall','flowerHydrangea','grassGreen'][i%3],c-d*2.2,h,seed=i);mk.put(['flowerRose','shrubLaurel','grassBlue'][i%3],c+d*2.3-f*1.,h,sx=.8,sy=.8,sz=.8,seed=i)
   x=np.array(g.exterior.coords)
   for a,b in zip(x[:-1],x[1:]):
    L=np.hypot(*(b-a))
    if L>2 and h-min(float(G(*a)),float(G(*b)))>.6:mk.row('railing-modern',a,b,h,((b-a)[1],-(b-a)[0]))
def boulevard(out,C,G,R):
 """Wide pavements of the avenues: white bus shells, food tents, hedged strips, scooters in rows, seats under trees."""
 mk=Maker(out,G);rg=np.random.default_rng(8);tn=['d8662f','c8352b','2f7d78','d9a22e','3e6f96'];k=0
 def free(p,u,a,b):x=np.array([p+u*i+np.array([-u[1],u[0]])*j for i in(-a,-a/2,0,a/2,a)for j in(-b,b)]);return C.ok(x,.25,True,wall=.5).all()
 for r in R.roads:
  if not r['own']or r['cls']not in S.LANES:continue
  L=r['line'].length;off0=S.KERB[r['cls']]
  for s in np.arange(18,L-16,19.):
   if AREA is not None and not AREA.contains(r['line'].interpolate(s)):continue
   p,u,n=PL.along(r['line'],s)
   for sd in(1,-1):
    k+=1;q=p+n*sd*(off0+2.1);f=-n*sd;x=(k*5)%9
    if x==0 and free(q,u,4.4,1.3):
     mk.put('central-busShell',q,None,f);z=float(G(*q));out.both(code(ext_t(q-f*1.1-np.array([-f[1],f[0]])*4.3,np.array([-f[1],f[0]]),box(0,z-.2,8.6,z+2.2),-.08,.08),F.skin(F.PLAIN,2)))
    elif x in(1,5)and free(q,u,2.9,.9):mk.put('scooterRow',q-u*1.4,None,-f,seed=k);mk.put('scooterRow',q+u*1.5,None,-f,seed=k+7)
    elif x in(2,6):
     for o in(-3.2,-1.6,0,1.6,3.2):
      a=q+u*o
      if C.ok(a[None],.55,True,wall=.6)[0]:mk.put('hedge'if abs(o)<3 else'hedgeEnd',a,None,f);abs(o)==1.6 and mk.put(['flowerAzalea','grassGreen','flowerBedPurple'][k%3],a-f*1.1,None,seed=k)
    elif x==3 and free(q,u,2.2,1.5):mk.put('central-foodTent',q,None,-f,tint=tn[k%5]);mk.put('cafeFolding',q+u*3.3-f*.4,None,turn=k)
    elif x==4 and free(q,u,1.8,1.3):mk.put('central-kiosk'if k%2 else'newsStand',q,None,-f);mk.put('infoPillar',q+u*4,None)
    elif x==7 and free(q,u,1.3,1.2):mk.put('benchRound',q,None);mk.put('planterTree',q,None,sx=.8,sz=.8)
    elif x==8 and free(q,u,1.2,1.):mk.put(['statueBronze','clockPost','fountainBasin'][k%3],q,None,-f)
# ------------------------------------------------------------------ inner courts, five kinds
def court(out,yd,g):
 A=g.area;c=np.array(sh.maximum_inscribed_circle(g).coords[0]);rad=sh.maximum_inscribed_circle(g).length;k=int(abs(c[0])*3+abs(c[1]))%5
 if A<420 or rad<8:return yd.court(g)
 if k==0:yd.court(g);return groves(yd,g,A)
 mk=Maker(yd.o,yd.G);e=np.array(g.minimum_rotated_rectangle.exterior.coords);a,b=e[1]-e[0],e[2]-e[1];u=a if np.hypot(*a)>np.hypot(*b)else b;u=u/np.hypot(*u);v=np.array([-u[1],u[0]]);ok=lambda p,r=.5:yd.C.ok(np.asarray(p)[None],r)[0];yd.border(g,1.2,.7,.9);f=Frame(c,u);M=J_M
 put=lambda n,s,t,r=.6,**o:ok(f(s,t),r)and mk.put(n,f(s,t),None,**o)
 if k==1: # ball court
  h=min(rad-2,7.5);l=h*1.7;q=f.rect(-l,l,-h,h).intersection(g.buffer(-1));mk.lay(M,q,'concrete_t','b0553a',.03,3);ln=f.rect(-l+.4,l-.4,-h+.4,h-.4);mk.lay(M,ln.difference(ln.buffer(-.09)).union(f.rect(-.05,.05,-h+.4,h-.4)).union(Pt(*c).buffer(1.8).difference(Pt(*c).buffer(1.71))).intersection(q),'lineW',dy=.05,c=3);put('central-hoop',-l+1,0,face=u);put('central-hoop',l-1,0,face=-u)
  for s in(-4,0,4):put('benchPark',s,h+1.,face=-v);put('bikeRackFull',s*1.2,-h-1.3,face=v)
 elif k==2: # evening food court
  for s in np.arange(-rad*1.2,rad*1.2,4.8):put('central-foodTent',s,rad-2.4,1.6,face=-v,tint=['d8662f','c8352b','2f7d78','d9a22e'][int(abs(s*2))%4]);put('cafeLong',s,1.5,.9,turn=.1*s);put('cafeMetal',s+2,-2.,.8,turn=s)
  for t in(-3,1,5):p=f(0,t);mk.put('stringLights10',p,float(yd.G(*p))+4.6,v,1.6);[ok(f(x,t),.1)and mk.block(Pt(*f(x,t)).buffer(.05,quad_segs=2),float(yd.G(*f(x,t))),float(yd.G(*f(x,t)))+4.7,'iron',far='484b4f')for x in(-8,8)]
 elif k==3: # pine garden with a raised bed and water
  p=c;z=max(float(yd.G(*(c+w)))for w in(u*5,-u*5,v*3,-v*3));bed=sh.affinity.rotate(sh.affinity.scale(Pt(*c).buffer(1,quad_segs=7),5.6,3.4),np.degrees(np.arctan2(u[1],u[0])));mk.block(bed.difference(bed.buffer(-.4)),z-1.5,z+.45,'granite',far='a19f99');w=bed.buffer(-.4).intersection(f.rect(0,9,-9,9));mk.out.tris(F.lid(w,z+.3,0)[:,:,:3],'water');mk.out.both(code(slab_t(w,z-1,z+.25),F.skin(F.PLAIN,11)));mk.block(bed.buffer(-.4).intersection(f.rect(-9,0,-9,9)),z-1,z+.35,'grass',far='a5aea2');mk.put('pine1',f(-2.4,0),z+.3,sx=.75,sy=.8,sz=.75);mk.put('central-stoneLantern',f(-.5,1.6),z+.3)
  for s in(-8,8):put('benchStone',s,0,face=u);put('treeMapleSmall',s,4.5,1.);put('treeCherryGreen2',s*.9,-5,1.5)
  for s in(-3,3):put('lampGlobes',s,-5.5)
 else: # cars, trees and a shed row
  mk.lay(M,f.rect(-rad+.2,rad-.2,rad*.45-2.9,rad*.45+2.9).intersection(g.buffer(-.4)),'asphalt',dy=.04,c=3);mk.lay(M,unary_union([f.rect(-rad+.12+i*2.9,-rad+.22+i*2.9,rad*.45-2.5,rad*.45+2.5)for i in range(int(rad*2/2.9)+1)]).intersection(g.buffer(-.6)),'lineW',dy=.06,c=3)
  for i in range(int(rad*2/2.9)):
   s=-rad+1.6+i*2.9
   if i%4!=3:put(['carHatch','carSedan','carEstate','carMicro','vanPanel'][i%5],s,rad*.45,1.9,face=v,tint=['c9ccca','7a1f22','2a2d30','5d6f80','e8e8e4'][(i*3)%5],seed=i)
   else:put('treeDogwood',s,rad*.45,.8)
  for s in(-6,0,6):put('bikeRackFull',s,-rad*.6,1.);put('benchPark',s+2.6,-rad*.3,face=v)
 if A>1100:groves(yd,g,A)
def groves(yd,g,A):
 """Trees in groups, beds and seats for the open middle of a large court."""
 mk=Maker(yd.o,yd.G);R=np.random.default_rng(int(A*7));x0,y0,x1,y1=g.bounds;I=g.buffer(-3.2);KT=[['treeZelkova1','treeCherry1','treeMapleSmall'],['treeOak1','treeDogwood','treeCherryGreen2'],['pine1','treeMapleSmall','treeBirch']][int(A)%3]
 for i in range(min(16,int(A/150))):
  c=np.array([R.uniform(x0,x1),R.uniform(y0,y1)])
  if not I.contains(Pt(*c)):continue
  if yd.C.ok(c[None],1.7)[0]:mk.put(KT[int(R.integers(len(KT)))],c,None,sx=.75,sy=.8,sz=.75,turn=float(R.uniform(0,6)),seed=i)
  for j in range(5):
   a=R.uniform(0,6.28);p=c+np.array([np.cos(a),np.sin(a)])*(1.3+.5*j)
   if g.contains(Pt(*p))and yd.C.ok(p[None],.5)[0]:mk.put(['shrubBall','flowerAzalea','grassGreen','flowerHydrangea','coverFern','benchPark'if A>900 else'shrubBall'][int(R.integers(6))],p,None,(np.cos(a),np.sin(a)),seed=int(R.integers(999)))
J_M=None
# ------------------------------------------------------------------ run
def shops(R):
 """Lantern Market trades on every wide lane and along the station side; North Steps only on its bending road."""
 rg=np.random.default_rng(5)
 for nm,wide,p in(('Lantern Market',5.,.93),('North Steps',99,.6)):
  i=R.extra[nm];t=R.pieces[i];L=unary_union([l.buffer(w/2+2.2)for w,l in t['lanes']if w>=wide]+[l.buffer(7.)for _,_,l in t['streets']]+([r['line'].buffer(r['wall']+6)for r in R.roads if r['cls']in S.LANES and r['line'].distance(Pt(1100,-1070))<520]if nm[0]=='L'else[]));sh.prepare(L)
  for b in R.buildings:
   if b['piece']==i and not b.get('low')and L.intersects(b['p'])and rg.random()<p:R.style(b,shops=True)
def setup():
 global J_M
 R=region.Region('central',area=AREA);J_M=R.M;R.T=list(R.T);R._ground();quarters(R);PL.prepare(R);plots(R);R.ru=RU.table();R._roads();shops(R);corners(R);return R
if __name__=='__main__':
 R=setup()
 for x,y in((977.6,1183.),(871.2,1341.9),(1769.2,-1420.4),(1661.1,-1407.1),(1189.7,1073.5),(1271.8,1491.2)):R.holes.append(Pt(x,y).buffer(2.2,quad_segs=2)) # cars that stood in a side street
 if AREA is None:PL.build(R)
 else:
  for f,x,y in((PL.hall,812,-1290),(PL.square,812,-1250),(PL.arcade,950,-1240),(PL.market,1100,-1090),(PL.lantern_square,1146,-964),(PL.bar,1123,-925),(PL.steps,1120,2220),(PL.round_square,1060,-1020),(PL.tea,1235,2170),(PL.pines,1203,2238),(PL.night_market,1183,-841),(PL.plot,1055,2170),(PL.small_square,1326,-1177)):
   if AREA.contains(Pt(x,y)):f(R,Maker(R.out,R.G))
 R.on_building(dress_corner);R.on_building(sign_stack);R.on_lot['court']=court;R.also(lanes);R.also(pockets);R.also(boulevard)
 R.run(save=False);print('pockets',len(POCKET))
 for i,t in OLDST.items():R.T[i]=t;R.pieces[i]=t # the town file keeps its own district names
 for b in R.buildings:b['z1'],b['z']=b['z'],b.get('z0')or OLDST[b['piece']]['st']
 R.save();Q=check.check(R,4)
 from collections import Counter
 for n_,x_,y_,_ in Q.get('inside a building',[])[:5]:
  for v_ in R.result['P'][n_]:
   if abs(v_[0]-x_)<.06 and abs(-v_[2]-y_)<.06:print(n_,x_,y_,round(float(v_[1]),2),[(q['tier'],round(q['lo'],1),round(q['hi'],2),round(q['par'],2),q['s']['roof'],q['b']['id'])for q in R.box if q['p'].contains(Pt(x_,y_))])
 for k in('floating over 0.3 m','in a driving lane','in front of a door'):print(k,Counter(q[0]for q in Q.get(k,[])).most_common(16))
