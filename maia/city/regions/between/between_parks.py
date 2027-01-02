"""The three parks along the river: trees, lamps and benches along the paths, and the places in them."""
import math,numpy as np,shapely as sh
from shapely.geometry import Point as Pt,Polygon as PG,box,LineString as LS
import between_sites as S
from between_lib import Site,arch,circle,door,solid_box,solid_round
from between_parts import *
def prepare(R):
 for k,q in R.NEW['parks'].items():R.holes.append(q['b'])
def build(out,C,G,R):
 for k,q in R.NEW['parks'].items():
  r=np.random.default_rng(200+k);plant(out,G,q,r);furnish(out,G,q,r)
  for n,x,y,w,h,a in q['spots']:globals()[n](Site(out,(x,y),a,float(G(x,y)),G),out,G,r,R)
 banks(out,G,R)
def noise(x,y,f,o=0.):return np.sin(x*f+o)*np.cos(y*f*1.13-o)+.5*np.sin(x*f*2.3+y*f*1.7+o*2)
def plant(out,G,q,r):
 b=q['b'].buffer(-3);x0,y0,x1,y1=b.bounds;st=9.;X,Y=np.meshgrid(np.arange(x0,x1,st),np.arange(y0,y1,st));p=np.c_[X.ravel(),Y.ravel()];p=p+r.uniform(-3.6,3.6,p.shape);p=p[sh.contains_xy(b,p[:,0],p[:,1])];free=q['net'].buffer(2.6).union(q['free'].buffer(3)).union(Pt(q['hub']).buffer(19));sh.prepare(free);p=p[~sh.contains_xy(free,p[:,0],p[:,1])]
 e=sh.distance(b.boundary,sh.points(p));d=noise(p[:,0],p[:,1],.021,1.3);pr=np.clip(.12+.42*(d>.25)+.3*(d>.75)+.34*(e<16),0,.85);pr=pr*(.55 if q['hub'][0]>1e5 else 1);p=p[r.random(len(p))<pr];kd=noise(p[:,0],p[:,1],.012,4.)
 for(x,y),c in zip(p,kd):tree(None,x,y,int(0 if c>.5 else 2 if c>-.1 else 1 if c>-.9 else 3),r.uniform(.75,1.35))
 m=p[r.random(len(p))<.16]
 for x,y in m+r.uniform(-4,4,m.shape):
  if not free.contains(Pt(x,y)):out.put(['shrubLaurel','shrubLoose','flowerAzalea','flowerHydrangea','grassTall'][int(r.integers(5))],x,y,float(G(x,y))-.05,r.uniform(0,6),1.2,1.2,1.2)
def furnish(out,G,q,r):
 b=q['b'].buffer(-2);k=0
 for w,l in q['paths']:
  for d in np.arange(12,l.length-6,17.):
   p=l.interpolate(d);n=l.interpolate(d+1);t=math.atan2(n.y-p.y,n.x-p.x);k+=1;e=1 if k%2 else-1;nx,ny=-math.sin(t)*e,math.cos(t)*e;o=w/2+.7;x,y=p.x+nx*o,p.y+ny*o
   if not b.contains(Pt(x,y))or q['net'].buffer(.2).contains(Pt(x,y))or q['free'].contains(Pt(x,y)):continue
   a=t+(math.pi if e>0 else 0) # faces the path
   a=math.atan2(-nx,ny);n_=['lampIron','benchPark','lampIron','benchPark','binSquare','lampIron','benchPark','flowerBedMeadow'][k%8];out.put(n_,x,y,float(G(x,y)),a+(0 if'bench'in n_ else 0))
def bandstand(s,out,G,r,R):
 s.put('garden-bandstand',0,0,None,0,1.25,1.2,1.25)
 for a in np.arange(0,6.28,math.pi/6):
  x,y=math.cos(a),math.sin(a);s.put('benchPark',12.4*x,12.4*y,None,math.degrees(a)-90)
  if int(a*10)%2==0:tree(s,18*x,18*y,2,1.1)
  s.put(['flowerBedRed','flowerBedWhite','flowerBedPurple'][int(a*3)%3],[16.5*math.cos(a+.15),16.5*math.cos(a+.33)],[16.5*math.sin(a+.15),16.5*math.sin(a+.33)],None,math.degrees(a))
 for a in(.4,2.,3.5,5.1):s.put('lampGlobes',14*math.cos(a),14*math.sin(a),None)
def palmhouse(s,out,G,r,R):
 """A glasshouse you can fly through: two wings and a tall middle."""
 q=Site(out,s.P(-34,-9),s.t,None,G);level(q,0,68,0,18,'slab',lift=.25);q.t=s.t
 for a,b,h,rs in((0,24,3.4,5.6),(44,68,3.4,5.6)):
  vault(q,a,b,9,h,rs,bay=4.,n=10,open_=0,tint='f2f0e8',mid=9,ends=(a==0,b==68),endcut=None)
  for y in(0,18):q.block(a,b,y-.25,y+.25,-3,.9,'brick_t','a98468');q.block(a,b,y-.05,y+.05,.9,h,'frosted')
  for y in(0,18):
   for x in np.arange(a,b+.1,2.):q.block(x-.06,x+.06,y-.1,y+.1,.9,h,'paintW',base=False)
 for x in(0,68):w=box(0,-3,18,3.4).difference(box(7,0,11,3.4));q.panel((x,0),(x,18),.3,w.intersection(box(0,-3,18,.9)),'brick_t','a98468');q.panel((x,0),(x,18),.1,w.intersection(box(0,.9,18,3.4)),'frosted');q.block(x-.2,x+.2,6.7,7,0,3.4,'paintW');q.block(x-.2,x+.2,11,11.3,0,3.4,'paintW')
 m=Site(out,q.P(34,9),s.t,q.z,G);H=7.
 for a in range(16):
  c,d=(a/16)*2*math.pi,((a+1)/16)*2*math.pi;A,B=(12.5*math.cos(c),12.5*math.sin(c)),(12.5*math.cos(d),12.5*math.sin(d));m.block(A[0]-.25,A[0]+.25,A[1]-.25,A[1]+.25,-3,H,'paintW')
  if a in(0,15,7,8,3,4,11,12):m.panel(A,B,.12,box(0,4.4,np.hypot(B[0]-A[0],B[1]-A[1]),H),'frosted');continue
  l=np.hypot(B[0]-A[0],B[1]-A[1]);m.panel(A,B,.4,box(0,-3,l,.9),'brick_t','a98468');m.panel(A,B,.1,box(0,.9,l,H),'frosted')
 m.lathe(0,0,[(12.5,-3),(12.5,-.01),(.01,0)],'slab',n=16);dome(m,0,0,12.9,H+.3,8.5,16,'f2f0e8',1.8)
 pool(m,-3,3,-3,3);m.put('fountainTiered',0,0,.3);m.put('garden-lilies',[-2,2],[2,-2],.35)
 for a in np.arange(.4,6.3,.785):m.put(['garden-palmtall','garden-palmmid','garden-banana'][int(a*4)%3],8.4*math.cos(a),8.4*math.sin(a),0,a*57);m.put('benchRound'if 0 else'garden-orchids',6.2*math.cos(a+.39),6.2*math.sin(a+.39),0,math.degrees(a))
 for a0 in(0,44):
  for y in(3.4,14.6):
   bd=(a0+1.5,a0+22.5,y-2,y+2);q.block(*bd,0,.5,'stone_t','d8cdb8');q.block(bd[0]+.3,bd[1]-.3,bd[2]+.3,bd[3]-.3,.5,.56,'soil',base=False)
   for x in np.arange(bd[0]+1.2,bd[1]-.6,1.9):q.put(['garden-banana','garden-orchids','garden-palmlow','coverFern','shrubFern','flowerAzalea','garden-palmmid'][int(r.integers(7))],x,y+r.uniform(-1,1),.56,r.uniform(0,360),*(3*[.8]))
  for x in(a0+6,a0+17):q.put('benchPark',x,9.8,0,0);q.put('garden-pendant',x,9,5,0,1.5,1.5,1.5)
 for x in(-42,42):s.put('exchange-urn',x,[-5,5],None);s.put('lampIron',x,[-9,9],None)
def roses(s,out,G,r,R):
 """Formal beds round a pool, a pergola at the back."""
 s.drape(box(-36,-26,36,26),'gravel',lift=.05,step=6);m=pool(s,-7,7,-4,4);s.put('fountainBasin',0,0,m+.1)
 for x0 in(-33,-21,11,23):
  for y0 in(-22,-10,2,14):
   bed(s,x0,x0+10,y0,y0+8,r,'brickRed',[('flowerRose','flowerBedRed'),('flowerRose','flowerBedWhite'),('flowerHydrangea','flowerBedPurple'),('flowerRose','flowerBedYellow')][int((x0+y0)%4)])
 for x in(-6,6):
  for y in(-20,-12,12,20):s.put('garden-clip-cone',x,y,None);s.put('benchPark',x*.55,y+3.5,None,90 if x<0 else-90)
 for x in np.arange(-34,35,4.):s.put('suburbs-arbour',x,28,None,0)
 for x in np.arange(-36,37,2.3):
  if abs(x)>3:s.put('hedge',x,-27,None,0)
def play(s,out,G,r,R):
 s.drape(Pt(0,0).buffer(15),'sand',lift=.06,step=5);N=[('garden-climb',0,0),('playSet',-8,4),('playSwing',7,7),('playSwing',7,10),('suburbs-swingSet',-4,-9),('sandPit',8,-4),('playSpring',2,9),('playSpring',-1,10),('suburbs-trampoline',-10,-5),('garden-pingpong',11,2),('suburbs-treehouse',2,-12)]
 for n,x,y in N:s.put(n,x,y,None,x*23+y*7)
 for a in np.arange(0,6.28,.52):s.put('benchPark',16*math.cos(a),16*math.sin(a),None,math.degrees(a)-90);tree(s,19.5*math.cos(a+.2),19.5*math.sin(a+.2),2,.9)
def maze(s,out,G,r,R):
 """A round hedge maze with a dovecote in the middle."""
 for k,R_ in enumerate((20,16,12,8,4.5)):
  n=round(2*math.pi*R_/1.95);g=(k*2.1)%6.28
  for i in range(n):
   a=i/n*2*math.pi
   if min((a-g)%6.283,(g-a)%6.283)*R_<1.5:continue
   x,y=R_*math.cos(a),R_*math.sin(a);s.put('garden-hedgewall',x,y,None,math.degrees(a)+90);
  if k<4:a=g+1.2;s.put('garden-hedgewall',(R_-2)*math.cos(a),(R_-2)*math.sin(a),None,math.degrees(a),1.4)
 c=np.linspace(0,2*math.pi,41);
 for R_ in(20,16,12,8):h=s.g(0,0);[s.beam(((R_)*math.cos(a),(R_)*math.sin(a),s.g(R_*math.cos(a),R_*math.sin(a))+.8),((R_)*math.cos(b),(R_)*math.sin(b),s.g(R_*math.cos(b),R_*math.sin(b))+.8),.3,1.3,None,'3f6b35',base=True)for j,(a,b)in enumerate(zip(c[:-1],c[1:]))if min(((a+b)/2-({20:0,16:2.1,12:4.2,8:6.28}[R_]))%6.283,(({20:0,16:2.1,12:4.2,8:6.28}[R_])-(a+b)/2)%6.283)*R_>2.6]
 s.put('exchange-tempietto',0,0,-.1,0,.42,.42,.42)
def tempietto(s,out,G,r,R):
 q=Site(out,s.o,0,None,G);h=max(q.g(8*math.cos(a),8*math.sin(a))for a in np.arange(0,6.2,.4));q.z+=h+.2
 for i in range(8):q.lathe(0,0,[(9.5+i*.55,-5),(9.5+i*.55,-.17*i),(.01,-.17*i+.001)],'stone_t','e9dcc0',24)
 q.put('exchange-tempietto',0,0,0);[q.block(3.5*math.cos(a)-.2,3.5*math.cos(a)+.2,3.5*math.sin(a)-.2,3.5*math.sin(a)+.2,0,8,None,'e9dcc0')for a in np.arange(.39,6.3,.785)]
 for a in np.arange(0,6.28,.785):q.put('benchStone',8.2*math.cos(a),8.2*math.sin(a),0,math.degrees(a)+90)
def courts(s,out,G,r,R):
 for k,x in enumerate((-34,0,34)):
  q=Site(out,s.P(x,0),0,None,G);level(q,-15,15,-22,22,'concrete',lift=.08);court(q,-14,14,-21,21,['terracotta','granite','terracotta'][k],'paintW','hoop'if k==1 else'goal');q.put('railing',np.arange(-9,10,2.05)if k!=1 else[20.],0,0,0)
  for y in(-21.8,21.8):q.put('fence-chain',np.arange(-14,14.5,2.05),y,0,0,1,1.5,1)
  q.put('between-floodmast',[-14.6],[0],0,90,1,.6,1)
def picnic(s,out,G,r,R):
 for i in range(14):x,y=r.uniform(-24,24),r.uniform(-16,16);s.put(['cafeLong','cafeLong','barbecue','suburbs-firepit','benchPark'][i%5],x,y,None,r.uniform(0,360))
 s.put('garden-kiosk',0,0,None);s.put('stringLights10',[-8,8],[3,3],s.g(0,0)+4)
def kiosk(s,out,G,r,R):
 s.put('garden-kiosk',0,0,None,0,1.3,1.3,1.3)
 for a in np.arange(0,6.28,.9):x,y=6.8*math.cos(a),6.8*math.sin(a);s.put('cafeFolding',x,y,None,a*57);s.put('parasolRound',x+.3,y+.3,None,0,tint=['8a3a32','2e5d52','d9a22e'][int(a*2)%3])
def pitch(s,out,G,r,R):
 q=Site(out,s.o,s.t*180/math.pi,None,G);level(q,-36,36,-54,54,'concrete',lift=.1,low=-6);court(q,-34,34,-52,52,'grass','paintW','goal')
 a=np.linspace(0,2*math.pi,33);ring=PG(circle(9)).difference(PG(circle(8.88)));q.prism(ring,0,.02,'paintW',base=False)
 for y in np.arange(-36,40,6.3):q.put('suburbs-bleacher',-38.6,y,None,90)
 for x in(-36,36):[q.put('between-floodmast',x,y,0,90,1,1,1)for y in(-50,0,50)]
def pavilion(s,out,G,r,R):
 q=Site(out,s.P(-12,-5),s.t*180/math.pi,None,G);level(q,0,24,0,10,'slab',lift=.2);nave(q,24,10,4.2,3.2,4,'board_t','f4f2ea',trim='ffffff',roof='roofTile',win=(1.6,.9,2.6),doors=((0,2),(0,3),(1,2)),butt=False);q.word('BOAT & BALL CLUB',12,-.4,3.8,0,9,.5,'2e5d52')
 q.put('old-lockers',[3,6,18,21],9.3,0,0);q.put('benchPark',[4,8,16,20],6,0,0);q.put('works-counter',12,8.2,0,0);q.put('cafeLong',[6,18],3,0,90)
def allot(s,out,G,r,R):
 for i,x in enumerate(np.arange(-34,35,8.)):
  for j,y in enumerate((-22,-11,0,11,22)):
   s.put(['allotmentA','allotmentB','allotmentBeans','suburbs-vegBed'][(i+j)%4],x,y,None,0)
   if (i*5+j)%4==0:s.put(['shedGarden','garden-glasshouse','garden-waterbutt','garden-scarecrow','suburbs-greenhouse'][(i+j)%5],x+3.6,y+4,None,90)
def boathouse(s,out,G,r,R):
 """Timber boat house over the stream: a room with boats, a slip and a pier."""
 W=min(s.g(-x,0)for x in(14,18,22));q=Site(out,s.P(0,-5.5),180,s.z+W+1.5,G) # local x runs west, over the water
 q=Site(out,s.P(6,6),180,s.z+max(W+1.4,s.g(6,0)+.1),G);q.block(0,22,0,12,-.35,0,'woodGrey')
 for x in(1,7,13,19,21.5):
  for y in(.4,11.6):q.block(x-.2,x+.2,y-.2,y+.2,-6,0,'wood')
 nave(q,16,12,4.2,3.4,4,'board_t','8a3a32',trim='f4f2ea',roof='roofSlate',win=(1.6,.9,2.7),doors=((0,1),(1,2)),ends=(4.6,4.6),butt=False,low=-.3);q.word('BOAT HOUSE',8,-.35,3.75,0,7,.55,'f4f2ea')
 q.put('suburbs-rowboat',[4,4,12],[3,9,9.5],[.5,.5,.5],[0,0,0]);q.put('works-trestle'if 0 else'works-nets',13,3,0,20);q.put('works-shelves',8,11.2,0,0,1,.5,1);q.put('works-ring-buoy',[.6,15.4],[1,11],0,90);q.put('garden-pendant',[4,12],6,3.2,0,1.5,1.5,1.5)
 q.block(16,30,4,8,-.3,0,'woodGrey');[q.block(x-.15,x+.15,y-.15,y+.15,-6,.9,'wood')for x in(18,24,29.7)for y in(4.1,7.9)]
 for x,y in((20,1),(25,1.5),(20,10.5),(26,10)):out.put('suburbs-rowboat',*q.P(x,y),s.z+W+.15,x*.3)
def jetty(s,out,G,r,R):
 W=min(s.g(x,0)for x in(12,16,20));z=max(W+1.1,s.g(0,0)+.1);s.block(-2,18,-1.4,1.4,z-.25,z,'woodGrey');[s.block(x-.12,x+.12,y-.12,y+.12,W-3,z+.8,'wood')for x in(5,10,15,17.8)for y in(-1.4,1.4)];s.put('suburbs-rowboat',[12,16],[-3,3],W+.15,[90,80]);s.put('benchPark',-3,3,None,90)
def bridge(s,out,G,r,R):
 """An iron footbridge over the stream, high enough to fly under."""
 q=Site(out,s.o,180,float(G(*s.o)),G);L=78.;zb=q.g(L,0);n=26;Z=lambda x:zb*x/L+3.4*math.sin(math.pi*x/L)+.1;X=np.linspace(0,L,n+1)
 for a,b in zip(X[:-1],X[1:]):
  q.slab([[(a,-1.9,Z(a)),(b,-1.9,Z(b)),(b,1.9,Z(b)),(a,1.9,Z(a))]],.2,'woodGrey')
  for y in(-1.95,1.95):
   arc=lambda x:Z(x)-.4-2.2*(1-math.sin(math.pi*x/L));q.beam((a,y,Z(a)+1.15),(b,y,Z(b)+1.15),.1,.1,'paint_t',GREEN,base=True);q.beam((a,y,Z(a)),(a,y,Z(a)+1.15),.08,.08,'paint_t',GREEN);q.beam((a,y,Z(a)+.1),(b,y,Z(b)+1.05),.05,.05,'paint_t',GREEN);q.beam((a,y,arc(a)),(b,y,arc(b)),.3,.35,'paint_t',GREEN,base=True);q.beam((a,y,arc(a)),(a,y,Z(a)),.1,.1,'paint_t',GREEN)
 for x in(0,L):
  for y in(-2.3,2.3):g=q.g(x,y);q.block(x-.6,x+.6,y-.5,y+.5,g-2,Z(x)+1.5,'stone_t','d8cdb8');q.put('lampGlobes'if 0 else'exchange-urn',x,y,Z(x)+1.5,0,.5,.5,.5)
def terrace(s,out,G,r,R):
 """A river terrace with a cafe under a long roof."""
 q=Site(out,s.o,2,None,G);level(q,-22,22,-9,9,'slab',lift=.15,low=-7)
 for x in np.arange(-18,19,6.):
  for y in(0,8):q.block(x-.14,x+.14,y-.14,y+.14,0,3.7,'paintW')
 q.slab([[(-20,-1.4,3.7),(20,-1.4,3.7),(20,9,4.6),(-20,9,4.6)]],.22,'sheet_t','2e5d52');q.block(-18,18,8.3,8.7,0,4.3,'board_t','f4f2ea')
 q.put('works-counter',[-8,-4.8,0,4,8],6.6,0,0);q.put('garden-shelf',[-8,-5,-2,1,4,7],8.,0,0);q.put('suburbs-tubeLight',[-12,0,12],4,3.9)
 for x in np.arange(-18,19,5.2):
  for y in(-6.3,-2.8,2.4):q.put(['cafeMetal','cafeBentwood','cafeFolding'][int(x+y)%3],x,y,0,x*31)
 q.put('parasolSquare',np.arange(-18,19,5.2)+1.3,-6.2,0,0,tint='d9a22e');x=np.arange(-21,21.5,2.05);q.put('railing-modern',x[abs(x)>3.5],-8.9,0,0);q.block(-5.2,5.2,-1.75,-1.6,3.5,4.4,'board_t','2e5d52');q.word('RIVER TERRACE',0,-1.77,3.72,0,9,.5,'f1e6cc')
 n=max(1,int(math.ceil(-q.g(0,-13)/.17)));[q.block(-3,3,-9-.32*(i+1),-9-.32*i,-.17*(i+1)-2.5,-.17*(i+1),'granite')for i in range(n)]
def banks(out,G,R):
 """Promenade along the broad river, reeds and willows by the stream."""
 r=np.random.default_rng(222);W=R.M.water
 for k,q in R.NEW['parks'].items():
  b=q['b'];e=W.buffer(7).boundary.intersection(b.buffer(4))
  for l in sh.get_parts(e):
   if l.geom_type!='LineString'or l.length<20:continue
   for d in np.arange(3,l.length,2.06):
    p,n=l.interpolate(d),l.interpolate(d+1);a=math.atan2(n.y-p.y,n.x-p.x);broad=p.y<150;g=float(G(p.x,p.y));i=int(d/2.06)
    w=sh.ops.nearest_points(W,p)[0];v=np.array([w.x-p.x,w.y-p.y]);v/=max(1e-6,np.hypot(*v))
    if q['free'].buffer(1).contains(p):continue
    if broad:
     if i%8==0:x,y=p.x-v[0]*5.4,p.y-v[1]*5.4;out.put('lampGlobes',x,y,float(G(x,y)),a)
     if i%8==4:x,y=p.x-v[0]*3,p.y-v[1]*3;out.put('benchPark',x,y,float(G(x,y)),math.atan2(v[0],-v[1]))
     out.put('railing',p.x,p.y,g,a)
    elif r.random()<.5:x,y=p.x+v[0]*r.uniform(3,6.5),p.y+v[1]*r.uniform(3,6.5);out.put(['reeds','reeds','grassTall'][i%3],x,y,float(G(x,y))-.05,r.uniform(0,6))
