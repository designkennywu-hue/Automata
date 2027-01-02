"""What the region adds to its automatic buildings: porches, front gardens, turrets and cut corners, laundry, crowns, roof farms. Runs in helper processes."""
import numpy as np,shapely as sh
from shapely.geometry import Point as Pt,Polygon as PG,LineString as LS
import fronts as F,roofs as RF,quarters as QU
from book import yaw
from mason import ring,rot,col
polys=F.polys
def edge_at(p,q):
 c=np.array(p.exterior.coords);best=None
 for a,b in zip(c[:-1],c[1:]):
  d=LS([a,b]).distance(Pt(q))
  if best is None or d<best[0]:best=(d,a,b)
 return best
def own(R):
 def hook(out,b,boxes,G):
  s=b['spec'];K=out.K;z=b['z'];R_=np.random.default_rng([b['seed'],41]);tw=R.town;x0=boxes[0];fr=b['fr'];top=boxes[-1]
  if b.get('low'):return
  D=[d for d in out.D[-12:]if d[5]<1.5 and abs(d[4]-fr)<.1 and b['p'].distance(Pt(d[0],d[1]))<.05]
  if D:
   x,y,nx,ny,zd,_=D[0];n=np.array([nx,ny]);p=np.array([x,y]);u=np.array([-ny,nx]);home=s.get('home')
   if home and not s['shops']and not tw.onroad(p+n*2.1,.1).any():
    k=dict(villas=[('a',.75),('b',.15),('c',.1)],linden=[('b',.5),('c',.2),('',.3)],pastel=[('a',.35),('c',.35),('',.3)],brick=[('c',.45),('a',.2),('',.35)],orchard=[('b',.2),('c',.35),('',.45)]).get(z,[('',1.)]);v=R_.random();c=''
    for q,w in k:
     if v<w:c=q;break
     v-=w
    if c:out.put('garden-porch-'+c,x,y,zd,yaw(n),1.,1.,1.,s['rooftint']if c=='a'else['4f7f74','55707a','6f8f7f'][b['seed']%3],b['seed'])
   elif z=='estate'and b['area']>300 and not tw.onroad(p+n*2.6,.2).any():
    g=float(G(*(p+n*1.9)));out.put('garden-portal',*(p+n*1.9),g,yaw(n),1.,1.,1.,s['tint'],0)
    for e in(-2.5,2.5):out.base('city','b0',F.solid(rot(p+n*1.9+u*e,u,-.5,.5,-.6,.6),g-.4,g+3.6,F.skin(F.PLAIN,s['ti'],0)))
   # a strip of garden behind a low wall, on both sides of the steps
   if not s['shops']and b['area']<420 and z in('linden','brick','pastel','orchard'):
    d0,a,e=edge_at(b['p'],p);L=np.hypot(*(e-a));d=(e-a)/L;t0=(p-a)@d
    if L>4.5 and not tw.onroad(np.array([a+n*1.9,e+n*1.9,p+n*1.9]),.3).any():
     pc=dict(linden='garden-lowwall',brick='garden-hedgewall',pastel='fence-picket',orchard='garden-hedgewall')[z];tint=dict(linden=['d8cfc0','94604c','c9c4b4'],brick=['94604c','7f463a','a5785a'],pastel=['ffffff'],orchard=['e0cdb0','cfc4b0'])[z];tint=tint[b['seed']%len(tint)]
     for s0,s1 in((.35,t0-1.55),(t0+1.55,L-.35)):
      if s1-s0<1.5:continue
      k=max(1,round((s1-s0)/2));w=(s1-s0)/k;m=a+np.outer(s0+(np.arange(k)+.5)*w,d)+n*1.25;h=G(m[:,0],m[:,1]);out.put(pc,m[:,0],m[:,1],h,yaw(n),w/2,1.,1.,tint,0)
      for q,h_ in zip(m,h):out.base('near','fence',F.solid(rot(q,d,-w/2,w/2,-.1,.1),h_-.3,h_+.5,F.skin(F.PLAIN,F.tint_of(tint),0)))
      m=m-n*.5;j=R_.integers(0,8,k);P=['shrubBall','flowerHydrangea','flowerBedWhite','shrubLaurel','flowerRose','garden-clip-ball','garden-clip-cone','grassTall']
      for i in range(k):sc=R_.uniform(.5,.62);out.put(P[j[i]],m[i,0],m[i,1],h[i],R_.uniform(0,6.28),sc,sc*1.1,sc,'ffffff',int(R_.integers(4096)))
  # corner treatment, set beforehand
  t=b.get('corner_')
  if t:
   kind,v,ins,f=t;v=np.array(v);ins=np.array(ins);zf=fr+x0['gh'];body=top['hi']-top['par'];n_=max(1,round((body-zf)/x0['F']));c=v+ins*.55
   if kind in('cone','dome','bell','lantern')and body-zf>2.5:
    q=(body-zf)/n_;a=yaw(-ins);rt=s['rooftint']if kind in('cone','bell')else['5f9a86','6f9a8a','7fa08a'][b['seed']%3];out.put('garden-turret-foot',*c,zf,a,tint=s['tint']);out.put('garden-turret-storey',np.full(n_,c[0]),np.full(n_,c[1]),zf+np.arange(n_)*q,a,1.,q/3.6,1.,s['tint'],0);up=top['hi']-body if top['par']>.3 else 0.
    if up:out.put('garden-turret-storey',*c,body,a,1.,up/3.6,1.,s['tint'],0)
    out.put('garden-turret-'+kind,*c,body+up,a,tint=rt);g=ring(c,1.8,8);H=F.solid(g,zf-.6,body+up,F.skin(18,s['ti'],b['seed']),F.skin(F.STONE,s['ti'],0),True);out.both(H);e=np.array(g.buffer(.3,join_style='mitre').exterior.coords);hh=dict(cone=4.3,dome=2.6,bell=3.6,lantern=3.4)[kind];T=[[(a_[0],body+up,-a_[1]),(b_[0],body+up,-b_[1]),(c[0],body+up+hh,-c[1])]for a_,b_ in zip(e[:-1],e[1:])];T=np.array(T);nn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);T[nn[:,1]<0]=T[nn[:,1]<0][:,::-1];out.both(RF.code(T,F.skin(24,F.tint_of(rt),0)))
   elif kind=='clock':
    for d_ in(f[0],f[1]):
     d_=np.array(d_);nn=np.array([d_[1],-d_[0]]);nn=nn if nn@ins<0 else-nn;out.put('garden-clock',*(v+d_*1.1+nn*.25),zf+1.6,yaw(nn))
  if z=='estate':
   estate(R,out,b,boxes,G,R_)
   if not b.get('farm')and b['area']>180:gear(out,boxes[-1],R_)
  if b.get('farm'):farm(R,out,b,boxes[-1],R_)
 return hook
def estate(R,out,b,boxes,G,R_):
 s=b['spec'];x=boxes[-1];hi=x['hi'];p=x['p'];c=np.array(sh.geometry.polygon.orient(p).exterior.coords)
 # washing at the windows of the quieter sides
 for a,e in zip(c[:-1],c[1:]):
  L=np.hypot(*(e-a))
  if L<7 or x['n']<2:continue
  d=(e-a)/L;n=np.array([d[1],-d[0]]);m=(a+e)/2+n*2.2
  if R.town.onroad(m,9.).any()or R.town.T.query(Pt(m),predicate='within').size:continue
  k=int(x['n']*L/26);t=(R_.integers(0,max(1,int(L/3.2)),k)+.5)*3.2;f=R_.integers(0,min(x['n'],9),k);ok=t<L-1.5;q=a+np.outer(t[ok],d)+n*.95
  if ok.any():out.put('garden-wash',q[:,0],q[:,1],x['fr']+x['gh']+f[ok]*x['F'],yaw(n))
 # planting packed against the foot wherever there is neither door nor shop nor pavement
 if not s['shops']:
  dr=[d for d in out.D[-12:]];x0=boxes[0];f=np.array(sh.geometry.polygon.orient(b['p']).exterior.coords);S=['shrubBall','shrubLaurel','shrubLoose','flowerAzalea','garden-bamboo','shrubFern','flowerHydrangea','garden-palmlow']
  for a,e in zip(f[:-1],f[1:]):
   L=np.hypot(*(e-a))
   if L<6:continue
   d=(e-a)/L;n=np.array([d[1],-d[0]])
   if R.town.onroad(np.array([a+d*L*t+n*4.2 for t in(.25,.5,.75)]),.5).any():continue
   t=np.arange(1,L-1,1.35);q=a+np.outer(t,d)+n*1.0;h=G(q[:,0],q[:,1]);c=int(R_.integers(8))
   for i,(v,g)in enumerate(zip(q,h)):
    if(i//5)%4==3 or any(np.hypot(v[0]-w[0],v[1]-w[1])<2.6 for w in dr)or R.town.T.query(Pt(v),predicate='dwithin',distance=.6).size:continue
    nm=S[(c+i//5*3)%8 if i%3 else c];k=(.34 if nm=='garden-bamboo'else .5 if nm=='garden-palmlow'else .95)*R_.uniform(.8,1.15);out.put(nm,*v,g,R_.uniform(0,6.28),k,k,k,'ffffff',int(R_.integers(4096)))
 # a stone frame crowns the tall ones
 if b.get('crown'):
  g=p.buffer(-.55,join_style='mitre')
  if g.geom_type!='Polygon'or g.area<60:return
  e=np.array(sh.geometry.polygon.orient(g).exterior.coords)
  for u,v in zip(e[:-1],e[1:]):
   L=np.hypot(*(v-u))
   if L<5:continue
   d=(v-u)/L;n=np.array([d[1],-d[0]]);k=max(1,round(L/4.6));t=(np.arange(k)+.5)*L/k;q=u+np.outer(t,d);out.put('garden-crown',q[:,0],q[:,1],hi-.05,yaw(n),L/k/4.5,1.,1.,s['tint'],0)
  out.both(F.solid(g.difference(g.buffer(-.5,join_style='mitre')),hi+3.1,hi+3.6,F.skin(F.STONE,s['ti'],0),None,True))
def gear(out,x,R_):
 """What stands on an estate roof: stair hut, a rank of steel tanks, drying lines, panels, a few pots."""
 z=x['hi']-x['par'];g=x['p'].buffer(-1.,join_style='mitre')
 if g.geom_type!='Polygon'or g.area<60:return
 S=RF.Spots(g,R_,.4);K=out.K;a=yaw(-S.v);A=g.area;u=np.array([S.v[1],-S.v[0]])
 for i in range(int(A>140)+int(A>420)+int(A>900)): # tin sheds built on later
  w,d=R_.uniform(4.5,8.5),R_.uniform(3.2,4.6);c=S.find(w,d,14,None,.6)
  if c is not None:
   h=R_.uniform(2.3,2.9);t=F.tint_of(['5f8f7a','b9c4c4','8fa3b5','a8604a','6f9a8a'][int(R_.integers(5))]);out.both(F.solid(rot(c,u,-w/2,w/2,-d/2,d/2),z-.02,z+h,F.skin(F.PLAIN,F.tint_of('d8d4ca'),0)));out.both(F.solid(rot(c,u,-w/2-.35,w/2+.35,-d/2-.35,d/2+.35),z+h,z+h+.14,F.skin(F.LOUVRE,t,0),None,True))
 for nm,n in(('roof-hut',1+int(A>600)),('roof-tank-blue',2+int(A/260)),('roof-solar',int(A/140)),('laundryLine',1+int(A/300)),('planterTrough',int(A/130)),('roof-vent',2),('garden-glasshouse',int(R_.random()<.3))):
  bx=K.box(nm);w,d=bx[3]-bx[0],bx[5]-bx[2]
  for _ in range(min(n,7)):
   c=S.find(w,d,14,None,.5)
   if c is not None:out.put(nm,*c,z,a,1.,1.,1.,K.tone(nm,R_.integers(99),'ffffff'),int(R_.integers(4096)))
def farm(R,out,b,x,R_):
 """A kitchen garden on the roof: glasshouse, raised beds, a tank, a table under a pergola."""
 z=x['hi']-x['par'];g=x['p'].buffer(-.7,join_style='mitre')
 if g.geom_type!='Polygon'or g.area<45:return
 S=RF.Spots(g,R_,.3);K=out.K;a=yaw(-S.v)
 def one(nm,n=1,tint='ffffff',gap=.6,k=1.):
  bx=K.box(nm);w,d=(bx[3]-bx[0])*k,(bx[5]-bx[2])*k
  for _ in range(n):
   t=R_.random()<.5;c=S.find(*((w,d)if t else(d,w)),14,None,gap)
   if c is not None:out.put(nm,*c,z,a+(0 if t else np.pi/2),k,k,k,K.tone(nm,R_.integers(99),tint)if tint=='ffffff'else tint,int(R_.integers(4096)))
 A=g.area;one('garden-glasshouse',1+int(A>260)+int(A>700),k=float(R_.uniform(.8,1.05)));one('roof-hut'if A>110 else'roof-vent');one('roof-garden',int(A>90));one(['allotmentA','allotmentB','allotmentBeans'][b['seed']%3],min(7,1+int(A/38)),gap=.5);one('planterTrough',min(6,int(A/40)));one('cafeLong');one('roof-tank-blue'if b['seed']%2 else'garden-waterbutt');one('planterTree',int(A>130));one('parasolSquare',int(A>100));one('garden-beehive',int(R_.integers(0,3)));one('roof-solar',int(A/120),gap=.4)
def corners(R):
 """Chooses the corner buildings on the busier junctions and gives each its own ending. Before the run."""
 import streets as S
 rd=[r for r in R.roads if r['cls']!='lane'];T=sh.STRtree([r['line']for r in rd]);J={}
 for i,r in enumerate(rd):
  for j in T.query(r['line'],predicate='intersects'):
   if j<=i or rd[j]['name']==r['name']:continue
   x=r['line'].buffer(.5).intersection(rd[j]['line']);x=x.centroid;big=(r['cls']in S.LANES)+(rd[j]['cls']in S.LANES);J[round(x.x/12),round(x.y/12)]=(big,x.x,x.y)
 L=sorted(J.values(),key=lambda q:(-q[0],q[1],q[2]));used=[];n=0;KIND=['cut','cone','cut','dome','clock','cut','bell','lantern','cut'];small=0;done=set()
 for big,x,y in L:
  if big==0:
   small+=1
   if small%3:continue
  for b in R.near(x,y,26 if big else 20):
   if b.get('low')or b['area']<85 or b['h']<6 or b['id']in done or b.get('keep')or b['id']in R._rep:continue
   p=F.clean(b['p']);c=np.array(p.exterior.coords)[:-1];d=np.hypot(*(c-[x,y]).T);i=int(d.argmin());v=c[i];a,e=c[i-1]-v,c[(i+1)%len(c)]-v;la,le=np.hypot(*a),np.hypot(*e)
   if min(la,le)<7.5 or d[i]>27:continue
   a,e=a/la,e/le;cs=a@e
   if abs(cs)>.45 or not p.contains(Pt(v+(a+e)*.3)):continue
   ins=(a+e)/np.hypot(*(a+e))
   if any(q['p'].distance(Pt(v-ins*.3))<.6 for q in R.near(*(v-ins*.3),1.)if q is not b):continue
   if np.array([x-v[0],y-v[1]])@ins>0:continue
   k=KIND[n%len(KIND)]
   if k!='cut'and(b['h']<9 and k!='clock'):k='cut'
   n+=1;done.add(b['id']);used.append((k,round(float(v[0])),round(float(v[1]))))
   if k=='cut':
    m=min(4.6,la*.45,le*.45);q=p.difference(PG([v,v+a*m,v+e*m]).buffer(.001))
    if q.geom_type=='Polygon':b['p']=sh.geometry.polygon.orient(q);b['f']=tuple(v-ins*3);R.changed.add(b['piece']);R.style(b,shops=True,cafe=True,awning=1.,blade=1.,boards=1.)
    R._tree=None
   else:b['corner_']=(k,tuple(v),tuple(ins),(tuple(a),tuple(e)));k!='clock'or R.style(b,shops=True)
 R._tree=None;return used
