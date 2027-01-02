"""The places made by hand. prepare(R) clears their ground before the automatic dressing; build(out,C,G,R) puts them up."""
import numpy as np,shapely as sh,math
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from shapely.ops import unary_union
import fronts as F,yards as Y_
from works_lib import Site,circle,arch,door,solid_box,solid_round
SITES={}
def S_(name,R,o,deg,z=None):SITES[name]=(o,deg,z)
def hall(s,L,spans,bay,eave,rise,wall='brick_t',wt='a5563e',roof='sheet_t',rt='8fa3ad',col='works-column',ct='5f6f72',ends=(),sides=(),skip=None,monitor=True,lights='2e5146',skylight=.16,pier=.9):
 """Roof on columns in parallel spans. ends: (left end openings, right end openings), sides: (front, back): None = open, or a list of shapes cut out of a closed wall."""
 Y=np.r_[0,np.cumsum(spans)];W=Y[-1];n=round(L/bay);X=np.linspace(0,L,n+1)
 for k,(y0,y1)in enumerate(zip(Y[:-1],Y[1:])):
  m=(y0+y1)/2;w=y1-y0;g=1.3 if monitor else 0.;zr=eave+rise;zg=eave+rise*(1-g/(w/2))
  for i in range(n):
   a,b=X[i],X[i+1]
   if i==0:a-=.5
   if i==n-1:b+=.5
   if skip and skip(k,i):continue
   sky=(i+k)%3==1
   for e,(p,q)in enumerate(((y0,m-g),(y1,m+g))):
    o=-.5 if p==0 else .5 if p==W else 0.;zo=eave-abs(o)*rise/(w/2);A=[(a,p+o,zo),(b,p+o,zo),(b,q,zg),(a,q,zg)];A=A if e==0 else A[::-1]
    if sky: # a band of glass across the slope
     t=.38;u=.66;f=lambda x,t_:(x,(p+o)+(q-p-o)*t_,zo+(zg-zo)*t_);c=a+(b-a)*.28;d=a+(b-a)*.72
     for x0,x1,t0,t1,mt in((a,b,0,t,roof),(a,b,u,1,roof),(a,c,t,u,roof),(d,b,t,u,roof),(c,d,t,u,'frosted')):
      B=[f(x0,t0),f(x1,t0),f(x1,t1),f(x0,t1)];s.slab([B if e==0 else B[::-1]],.14,mt,rt if mt==roof else'ffffff')
    else:s.slab([A],.14,roof,rt)
   if monitor:
    for e in(-1,1):
     y=m+e*g;s.block(a,b,y-.05,y+.05,zg-.02,zg+.35,roof,rt);s.block(a,b,y-.03,y+.03,zg+1.05,zg+1.2,roof,rt,base=False)
     for x in np.arange(a,b,2.):s.block(x-.04,x+.04,y-.04,y+.04,zg+.35,zg+1.1,'steel',base=False)
    s.slab([[(a,m-g-.3,zg+1.1),(b,m-g-.3,zg+1.1),(b,m,zg+1.75),(a,m,zg+1.75)],[(b,m+g+.3,zg+1.1),(a,m+g+.3,zg+1.1),(a,m,zg+1.75),(b,m,zg+1.75)]],.1,roof,rt)
  for i,x in enumerate(X):
   if 0<i<n or not ends:s.put('works-truss',x,m,eave,90,w/12,rise/1.9*.97,1)
  for i in range(n):
   if skip and skip(k,i):continue
   for o in(-w/4,w/4):s.put('works-baylight',(X[i]+X[i+1])/2,m+o,eave-.1,tint=lights)
 for y in Y[1:-1]:
  s.block(-.4,L+.4,y-.25,y+.25,eave-.12,eave+.12,'steel')
  for i,x in enumerate(X):
   if 0<i<n or not ends:s.put(col,x,y,0,90,1,eave/(6 if'iron'not in col else 5),1,ct);s.block(x-.14,x+.14,y-.14,y+.14,0,eave,None,ct)
 for y,o in((0,sides[0]if sides else None),(W,sides[1]if sides else None)):
  if o is None:
   s.block(-.4,L+.4,y-.2,y+.2,eave-.55,eave,'steel')
   for x in X:lo=min(s.g(x,y),0)-1.;s.block(x-pier/2,x+pier/2,y-pier/2,y+pier/2,lo,eave-.5,wall,wt);s.block(x-pier/2-.12,x+pier/2+.12,y-pier/2-.12,y+pier/2+.12,lo,.5,'concrete')
  else:
   g=box(0,-2,L,eave)
   for q in o:g=g.difference(q)
   s.panel((0,y),(L,y),.5,g,wall,wt)
   for x in X:s.block(x-.35,x+.35,y-.42,y+.42,-2,eave-.3,wall,wt)
 for x,o in zip((0,L),ends):
  if o is None:continue
  g=unary_union([box(0,-2,W,eave)]+[PG([(a,eave-.01),(b,eave-.01),((a+b)/2,eave+rise+.05)])for a,b in zip(Y[:-1],Y[1:])]+[box((a+b)/2-1.5,eave+rise-1.5,(a+b)/2+1.5,eave+rise+.9)for a,b in zip(Y[:-1],Y[1:])])
  for q in o:g=g.difference(q)
  s.panel((x,0),(x,W),.55,g,wall,wt)
def bottle(s,x,y,r,h,tint='a5563e',doors=2,turn=0,hollow=True,cut=None,n=28):
 """A bottle kiln: a fat brick bottle you can fly into through arched doors."""
 P=[(r,-1.2),(r*1.02,3.4),(r,h*.3),(r*.86,h*.45),(r*.6,h*.62),(r*.4,h*.78),(r*.33,h*.95),(r*.4,h*.97),(r*.4,h)]
 if cut:P=[p for p in P if p[1]<cut]+[(r*.98,cut)]
 k=[round((turn+360/doors*i)/360*n)%n for i in range(doors)];wd=max(1,round(3./(2*math.pi*r/n)/2));gap=lambda i,z:z<3.3 and any(min((i-q)%n,(q-i-1)%n)<wd for q in k)
 P2=[(a-.7,b)for a,b in P if a>1.2];s.lathe(x,y,P,'brick_t',tint,n,gap)
 if hollow:
  s.lathe(x,y,P2,'brick_t','6a4a40',n,gap,True);a=P2[-1];s.lathe(x,y,[(a[0],a[1]),(P[len(P2)-1][0],a[1]+.02)][::1],'brick_t',tint,n)if cut else None
  for q in k: # the sides and heads of the doors
   for e,i in((1,(q-wd)%n),(-1,(q+wd)%n)):
    c=i/n*2*math.pi;u=np.array([math.cos(c),math.sin(c)]);a,b=u*(r-.7)+[x,y],u*(r+.25)+[x,y];s.beam((*((a+b)/2),-1.),(*((a+b)/2),3.4),.4,1.,'brick_t',tint,base=True)
   c=q/n*2*math.pi;u=np.array([math.cos(c),math.sin(c)]);v=np.array([-u[1],u[0]]);m=u*(r-.2)+[x,y];s.beam((*(m-v*(wd*2*math.pi*r/n/2+.5)),3.45),(*(m+v*(wd*2*math.pi*r/n/2+.5)),3.45),1.15,.5,'concrete',base=True)
 for z in(3.6,h*.3,h*.45):
  if cut and z>cut:continue
  rr=np.interp(z,[p[1]for p in P],[p[0]for p in P]);s.lathe(x,y,[(rr+.02,z-.1),(rr+.09,z-.08),(rr+.09,z+.08),(rr+.02,z+.1)],'iron',n=n,base=False)
def trees(s,G,R,q,names=('treeBirch',),k=1.):
 rng=np.random.default_rng(5)
 for i,(x,y)in enumerate(q):f=k*rng.uniform(.85,1.15);s.put(names[i%len(names)],x,y,None,rng.uniform(0,360),f,f,f);s.put('treeGrate',x,y,None)
def light(s,q,n='lampModern'):
 for x,y,a in q:s.put(n,x,y,None,a)
def belt(s,a,b,y,z,tint,legs=()):
 """Conveyor gallery along local x."""
 n=max(1,round((b-a)/6));w=(b-a)/n
 for i in range(n):s.put('works-belt',a+w*(i+.5),y,z,0,w/6,1,1,tint)
 s.block(a,b,y-1.3,y+1.3,z-.15,z+2.45,None,'8b969e')
 for x in legs:
  g=s.g(x,y);s.put('works-trestle',x,y,g,0,1.3,(z-.3-g)/6,1)
  for e in(-1.5,1.5):s.block(x-.2,x+.2,y+e-.2,y+e+.2,g-.3,z-.3,None,'857b72')
# ------------------------------------------------------------------------------------------------ before the run
def prepare(R):
 near=lambda o,deg,x0,x1,y0,y1:Site(None,o,deg,0.).rect(x0,x1,y0,y1);SITES.clear()
 # Kiln Yards: the kiln hall and its square down to Kiln Road
 SITES['kiln']=((3514.,-1502.),12.6);a=near(*SITES['kiln'],-2,99,-1.5,60);R.lot('yard',a);b=PG([(3609,-1419),(3678,-1404),(3677,-1459),(3701,-1462),(3699,-1500),(3686,-1503),(3650,-1510),(3643,-1466),(3612,-1478)]);R.lot('plaza',b);R.clear(unary_union([a,b]),buildings=True);SITES['kilnground']=b
 R.clear(PG([(3747,-1454),(3786,-1455),(3786,-1464),(3747,-1464)])) # silos across Kiln Road
 # Shuttle Court: inside the big mill block on Exchange Avenue
 R.drop([R.find(-2589,-793),R.find(-2580,-858)]);o=(-2645.,-852.);SITES['court']=(o,5.6);blk=PG([(-2649,-786),(-2514,-772),(-2505,-862),(-2639,-876)]);bs=[b for b in R.within(blk)if not b.get('low')];R.drop([b for b in R.within(blk)if b.get('low')]);R.clear(blk.difference(unary_union([b['p'].buffer(.4)for b in bs])).buffer(-.05));SITES['courtground']=blk.buffer(-.3).difference(unary_union([b['p'].buffer(.1)for b in bs]))
 # Lime Quay on the river below the wharf
 SITES['quay']=((2810.5,850.),-54.2)
 # Slipway at the end of the short street off Slip Road
 SITES['slip']=((4014.,-643.),20.);R.clear(near(*SITES['slip'],-3,60,-9,9))
 # Box Yard: containers stacked into a maze
 q=[b for b in R.within(box(4150,765,4270,835))];R.drop(q);SITES['box']=((4148.,777.),0.);R.lot('yard',box(4143,770,4268,842));R.clear(box(4143,770,4268,842))
 # filling station on the corner of Kiln Road and South Station Street
 SITES['fuel']=((3643.,-1634.5),8.);g=near(*SITES['fuel'],-2,56,-9,33);R.lot('parking',g);R.clear(g,buildings=True)
 # Copper casting hall on West Bridge Road
 b=R.find(-2220,-1420);r=np.array(sh.geometry.polygon.orient(b['p'].minimum_rotated_rectangle).exterior.coords)[:4];k=int(np.argmin(r[:,0]+r[:,1]));r=np.roll(r,-k,0);d=r[1]-r[0];e=r[3]-r[0];SITES['cast']=(tuple(r[0]),math.degrees(math.atan2(d[1],d[0])),float(np.hypot(*d)),float(np.hypot(*e)));R.clear(b['p'].buffer(1.5));R.drop([q for q in R.within(b['p'].buffer(1.5))])
 # Tank Ground
 SITES['tank']=((-3905.,-2035.),22.);g=near(*SITES['tank'],0,98,0,62);R.lot('yard',g);R.clear(g)
# ------------------------------------------------------------------------------------------------ the places
def kiln(out,C,G,R):
 o,d=SITES['kiln'];s=Site(out,o,d,322.35,G);L,sp=96.,[19.,19.,19.];s.z=max(G(*s.P(x,y))for x in(0,48,96)for y in(0,28,57))+.06
 foot=lambda a,w,h:arch(a,w,h);hole=lambda k,i:k==1 and i==3
 hall(s,L,sp,12.,8.2,3.4,wt='b9764e',rt='c9b98c',ct='7a3a30',ends=([foot(9.5,7,6),foot(28.5,7,6),foot(47.5,7,6)],[foot(9.5,8,6.4),foot(28.5,9,7),foot(47.5,8,6.4)]),skip=hole)
 s.prism(PG([(-1,-1),(L+1,-1),(L+1,58),(-1,58)]),-1.2,0,'slab',far=False)
 for x0,x1,y0,y1 in((L+1,L+6,3,54),(-5,-1,3,54)):zg=min(s.g(x0 if x0<0 else x1,y)for y in(5,28,50));s.ramp(x0,x1,y0,y1,0 if x0>0 else zg,zg if x0>0 else 0,'concrete',.6)
 for y in(-3.5,61.):zg=min(s.g(x,y)for x in(6,50,90));a,b=(y,-1)if y<0 else(58,61.5);s.ramp(8,88,a,b,zg if y<0 else 0,0 if y<0 else zg,'concrete',.5,'y')
 bottle(s,42,28.5,5.6,19,'a5563e',2,90);s.block(40,44,26.5,30.5,-.1,.5,'brick_t','8a4638');s.put('works-pots',42,27.6,.5);s.put('works-pots',42,29.4,.5,180);s.lathe(42,28.5,[(4.6,.02),(.1,.03)][::-1]if 0 else[(4.6,.0),(4.6,.05),(0.1,.06)],'sand',n=20,base=False)
 T=['a5563e','b9764e','c9a070','d8c4a0','8a4638']
 for y in(9.5,47.5): # kiln cars on rails
  for x in range(3,95,4):s.put('works-rails',x,y,.0,90)
  for i,x in enumerate((8,15,31,38,62,69,85)):s.put('works-bogie',x,y,.1,90,tint=T[(i+(y>20))%5]);s.block(x-2.3,x+2.3,y-1.1,y+1.1,.3,2.7,None,'96664f')
 for i,(x,y)in enumerate([(6,22),(6,27),(6,32),(18,34.5),(22,34.5),(18,22),(22,22.4),(66,22),(70,22),(66,34.6),(70,34.6),(74,34.6),(88,34),(88,23)]):s.put('works-brickstack',x,y,0,i*90,tint=T[i*3%5]);s.block(x-1.15,x+1.15,y-.95,y+.95,0,1.9,None,'96664f')
 for x,a in((56,0),(61,0),(80,0)):s.put('works-furnace',x,54.4,0,a,tint='a5563e');s.block(x-1.6,x+1.6,53,55.8,0,2.6,None,'96664f')
 for x in(16,20,24,28):s.put('works-pots',x,4,0,x*7)
 for x in(72,77,82):s.put('works-shelves',x,3,0,180);s.block(x-1.3,x+1.3,2.5,3.5,0,4.8,None,'8b969e')
 for x in(48,54,60):s.put('works-openbelt',x,16.5,0,0)
 s.put('works-hopper',52,23.2,0,tint='c98a2b');s.put('works-fork',33,16,0,70);s.put('works-fork',79,29,0,200);s.put('works-drums',90,3.5,0);s.put('works-sacks',63,4,0);s.put('works-sacks',65,4.2,0,8);s.put('works-trolley',27,31,0,30);s.put('works-bench',49,54.5,0);s.put('works-bench',52,54.5,0);s.put('palletStack',12,54,0);s.put('works-claypipes',73,48+5.5,0)
 s.word('KILN HALL',L+.28,31.,8.5,90,9.5,1.1,'f1e6cc');s.word('KILN HALL',-.28,28.5,8.4,-90,11,1.25,'f1e6cc')
 for y in(4.,18.5,38.5,53.):s.put('works-lampgoose',L+.3,y,4.6,90,tint='3a3d3f')
 # the square: brick underfoot, two old bottles, one cut down to a round garden
 q=Site(out,(3612.,-1462.),0.,float(G(3640,-1445)),G);g=PG(np.array(SITES['kilnground'].exterior.coords)-[3612,-1462]);q.drape(g,'slab',lift=.03);ring=lambda x,y,a,b:Pt(x,y).buffer(a).difference(Pt(x,y).buffer(b))
 z=lambda x,y:q.g(x,y)
 def at(x,y):return Site(out,q.P(x,y),0.,float(G(*q.P(x,y))),G)
 for x,y,r in((26,28,9.5),(50,40,8.5),(52,20,8)):q.drape(ring(x,y,r,0).intersection(g),'brickRed',lift=.05)
 q.drape(LS([(2,22),(26,28),(88,8)]).buffer(1.6).intersection(g).difference(unary_union([Pt(26,28).buffer(9.5),Pt(50,40).buffer(8.5),Pt(52,20).buffer(8)])),'brickRed',lift=.045)
 bottle(at(26,28),0,0,5.2,17.5,'a5563e',2,20);bottle(at(50,40),0,0,4.3,14,'b88a5c',2,250);r=at(52,20);bottle(r,0,0,4.6,16,'a5563e',3,40,cut=3.9)
 r.lathe(0,0,[(2.3,-.3),(2.3,.5),(2.,.5)],'brick_t','8a4638',n=20);r.lathe(0,0,[(2.,.35),(.05,.45)],'soil',n=20,base=False);r.put('treeMapleSmall',0,0,.35);
 for a in range(0,360,60):r.put('flowerBedMeadow'if a%120 else'grassTall',1.35*math.cos(math.radians(a)),1.35*math.sin(math.radians(a)),.35,a,.6,.6,.6)
 b=at(26,28);b.put('works-pots',0,0,0,20);b.put('benchStone',1.,3.4,0);p=at(50,40);p.put('sandPit',0,0,0)
 for x,y,a in((13,36,160),(38,31,90),(62,28,-90),(38,16,20),(64,44,-70)):q.put('benchModern',x,y,None,a)
 trees(q,G,R,[(10,44),(34,46),(41,47),(61,34),(64,14),(33,12),(21,9)]);light(q,[(15,20,0),(39,38,90),(60,25,-90),(36,22,40),(62,47,200)]);q.put('works-ladle',70,37,None,30);q.put('works-mould',38,7,None);q.put('bikeRackFull',67,48,None,90);q.put('infoPillar',44,29,None)
 for i,(x,y)in enumerate([(4,38),(4,35),(7,38.3)]):q.put('works-brickstack',x,y,None,12,tint=T[i*2])
 w=q.P(86,2);q.put('works-weigh',83,-26,None,90,.8);q.put('works-hut',78.5,-26,None,90,tint='c9522f');q.put('works-boom',79,-36,None,0)
 for x in(66,70,74):q.put('works-claypipes',x,-34+(x-66)*.0,None,90)if x<72 else None
 # belt gallery over the square and over Kiln Road to the silos
 t=Site(out,(3600.,-1459.),0.,322.,G);belt(t,8.,150,0,9.2,'b0593c',(30,62,97,146));t.block(3.2,8.5,-2.4,2.4,8.9,13.5,'sheet_t','b0593c');t.beam((8.2,-2.2,9),(4.6,-2.2,6.2),.2,.2,'iron');t.beam((8.2,2.2,9),(4.6,2.2,6.2),.2,.2,'iron');t.slab([[(3.8,-2.8,13.5),(8.9,-2.8,13.5),(8.9,2.8,14.4),(3.8,2.8,14.4)]],.15,'sheet_t','c9b98c')
 t.block(150,155.5,-3,3,t.g(152,0)-1,21,'sheet_t','b0593c');t.slab([[(149.6,-3.4,21),(156,-3.4,21),(156,3.4,22.2),(149.6,3.4,22.2)]],.15,'sheet_t','8fa3ad')
 for k in range(4):t.word('1234'[k],149.98,-1.8+k*1.2,18.3,-90,1,1.1,'f1e6cc')if 0 else None
 t.word('CLAY No 4',149.98,0,18.2,-90,5,1.1,'f1e6cc')
 for i,x in enumerate((159.5,164.5,169.5,174.5,180)):
  h=t.g(x,0);t.put('works-silo',x,0,h,0,1.15,1.,1.15,['dcd8cc','c9b98c','dcd8cc','b9a07c','dcd8cc'][i]);solid_round(out,3600+x,-1459,2.,322+h+4.5,322+h+14.3,'dcd8cc')
  for a in(-1.2,1.2):solid_box(out,G,3600+x+a,-1459,0,.4,1.4,322+h-.3,322+h+4.5,'857b72')
 t.block(155.5,183,-1,1,15.1,15.3,'steel');[t.block(155.5,183,e-.03,e+.03,15.3,16.2,'works'and'steel')for e in(-1,1)]
 # canteen: a glass front to the square, a counter along the back
 c=Site(out,(3654.,-1505.),10.,0.,G);L,W=29.,15.;c.z=max(G(*c.P(x,y))for x in(0,L)for y in(0,W))+.08;c.prism([(-1,-1),(L+1,-1),(L+1,W+3),(-1,W+3)],-1.6,0,'slab',far=False);zg=min(c.g(x,W+6)for x in(4,14,25));c.ramp(0,L,W+3,W+7,0,zg,'concrete',.5,'y')
 c.panel((0,0),(L,0),.4,box(0,-1,L,4.5).difference(unary_union([box(x,1.6,x+2.6,2.9)for x in(2,8,20)])),'brick_t','c9a070');c.panel((0,0),(0,W),.4,box(0,-1,W,4.5).difference(box(4,1,11,3.2)),'brick_t','c9a070');c.panel((L,0),(L,W),.4,box(0,-1,W,4.5).difference(box(5,-.2,8.2,3.1)),'brick_t','c9a070')
 for x in np.arange(0,L+.1,L/8):c.block(x-.09,x+.09,W-.09,W+.09,0,3.7,'paint_t','2e5146')
 for i in range(8):
  x=i*L/8;e=(i+1)*L/8
  if i in(1,5):continue
  c.block(x,e,W-.05,W+.05,0,.75,'paint_t','2e5146');c.panel((x,W),(e,W),.05,box(0,.75,e-x,3.7),None,base=True,tint='484b4f')if 0 else None;c.block(x+.1,e-.1,W-.03,W+.03,2.9,2.98,'paint_t','2e5146',base=False)
 c.block(-.6,L+.6,-.6,W+2.6,4.5,4.9,'paint_t','e8e0cc',top='gravel');c.block(0,L,W-.1,W+.1,3.7,4.5,'paint_t','2e5146');c.word('CANTEEN',L/2,W+2.62,5.5,180,8,1.05,'c9522f')
 for x in np.arange(1,L,L/4):c.put('works-ironcolumn',x,W+2.2,0,0,.8,.9,.8,'2e5146')
 c.panel((0,4.4),(L,4.4),.2,box(0,0,L,4.5).difference(unary_union([box(3,1.,19,2.9),box(24,0,26.8,3)])),'tile_t','f0e2d0')
 for i in range(5):c.put('works-counter',4.6+i*3.05,5.,0,180,tint='7fa39a')
 for x in(3,8,13):c.put('works-furnace',x+1,1.6,0,180,.5,.6,.5)if x==8 else c.put('works-bench',x+1,1.,0,180)
 for i in range(6):
  for y in(8.3,11.9):
   if i==1 and y>9:continue
   c.put('works-longtable',3.2+i*4.4,y,0,0,tint=['d8cdb0','7fa39a','c98a6b'][(i+int(y))%3])
 for x in range(3,28,4):
  for y in(7,12):c.put('works-baylight',x,y,4.45,tint='c9522f'if 0 else'8a3a32')
 for x in(4,11,24):c.put('planterTrough',x,W+1.7,0)
 for x in(8,18,22):c.put('cafeLong',x,W+4.6,None);c.put('parasolSquare',x,W+4.9,None,tint='c9522f')
 c.put('roof-duct',9,5,4.9);c.put('roof-plant',18,6,4.9);c.put('roof-vent',23,4,4.9);c.put('roof-vent',5,9,4.9)
def court(out,C,G,R):
 o,d=SITES['court'];g=SITES['courtground'];s=Site(out,o,d,None,G);inv=lambda q:np.c_[(np.asarray(q)-s.o)@s.u,(np.asarray(q)-s.o)@s.v];loc=sh.transform(g,inv);s.drape(loc,'granite',lift=.03);s.drape(unary_union([LS([(64,20),(78,20)]).buffer(1.6),LS([(63,-14),(63,46)]).buffer(1.6),LS([(63,28),(124,28)]).buffer(1.4),Pt(86,20).buffer(1).__class__(np.c_[86+13*np.cos(np.linspace(0,2*np.pi,33)[:-1]),20+8.6*np.sin(np.linspace(0,2*np.pi,33)[:-1])])]).intersection(loc),'brickRed',lift=.05)
 # saw-tooth market hall: five teeth of glass to the north
 L,W,n=49.,21.,7;x0,y0=14.,9.;m=Site(out,s.P(x0,y0),d,0.,G);m.z=max(G(*m.P(x,y))for x in(0,L)for y in(0,W))+.07;m.prism([(-.5,-.5),(L+.5,-.5),(L+.5,W+.5),(-.5,W+.5)],-1.6,0,'slab',far=False);e=5.2;b=L/n
 opn=lambda:unary_union([arch(b*(i+.5),4.4,4.1)for i in range(n)if i not in(0,6)]);side=box(0,-1.2,L,e)
 T=unary_union([side]+[PG([(b*i,e-.01),(b*(i+1),e-.01),(b*i,e+3.1)])for i in range(n)])
 for y in(0,W):m.panel((0,y),(L,y),.5,T.difference(opn()),'brick_t','8c5546')
 m.panel((0,0),(0,W),.5,box(0,-1.2,W,e+3.1).difference(arch(W/2,7,4.6)),'brick_t','8c5546');m.panel((L,0),(L,W),.5,box(0,-1.2,W,e).difference(unary_union([arch(W/2,6,4.3),arch(4,3.2,3.4),arch(W-4,3.2,3.4)])),'brick_t','8c5546')
 for i in range(n):
  a,c=b*i,b*(i+1);m.slab([[(a-.1,-.5,e+3.2),(c,-.5,e+.12),(c,W+.5,e+.12),(a-.1,W+.5,e+3.2)]],.16,'sheet_t','4c6f66')
  if i:
   m.block(a-.06,a+.06,0,W,e+.1,e+.5,'paint_t','2e4a42');m.block(a-.06,a+.06,0,W,e+2.9,e+3.1,'paint_t','2e4a42')
   for y in np.arange(0,W+.1,W/10):m.block(a-.05,a+.05,y-.05,y+.05,e+.4,e+3,'paint_t','2e4a42',base=False)
   m.block(a-.01,a+.01,.2,W-.2,e+.5,e+2.9,'frosted');m.block(a-.14,a+.14,.2,W-.2,e-.3,e+.08,'paint_t','2e4a42')
   for y in(7,14):m.put('works-ironcolumn',a,y,0,90,1,(e-.3)/5,1,'2e4a42');m.block(a-.12,a+.12,y-.12,y+.12,0,e-.3,None,'484b4f')
  for y in(3.5,10.5,17.5):m.put('works-baylight',(a+c)/2,y,e+.9,tint='d8d2c0')
 ST=['stallBread','stallCloth','stallFlowers','stallFruit','stallPottery','stallVegetables'];k=0
 for i in range(1,n):
  for y,a in((6.2,0),(8.2,180),(12.9,0),(14.9,180)):
   if (i*7+int(y))%9==0:continue
   x=b*i+b/2-(.4 if i%2 else 0);m.put(ST[(i*2+k)%6],x,y,0,a);m.block(x-.95,x+.95,y-.4,y+.4,0,.72,None,'7d4a3f');k+=1
 for x,y,a in((3,3.2,0),(3,W-3,0),(4.5,10.5,90)):m.put('cafeMetal',x,y,0,a)
 m.put('works-loom',2.2,7,0,90);m.put('works-counter',b*6.5,1.6,0,180,tint='c98a6b');m.put('fruitDisplay',b*1.5,1.5,0,180);m.put('flowerStand',b*1.5,W-1.6,0)
 m.word('SHUTTLE MARKET',L+.28,W/2,e+1.5,90,1,1,'f1e6cc')if 0 else None;m.word('SHUTTLE MARKET',-.28,W/2,6.5,-90,14,1.15,'f1e6cc')
 for x in range(n):m.put('works-lampgoose',b*x+.3,-.3,3.9,0,tint='2e5146');m.put('works-lampgoose',b*x+.3,W+.3,3.9,180,tint='2e5146')
 # the mill pond, its stack, and two iron bridges between the old floors
 px,py=86.,20.;z=s.g(px,py);p=Site(out,s.P(px,py),d,s.z+z,G);ol=Pt(0,0).buffer(1).__class__(np.c_[10.5*np.cos(np.linspace(0,2*np.pi,25)[:-1]),6.2*np.sin(np.linspace(0,2*np.pi,25)[:-1])]);p.prism(ol.difference(ol.buffer(-.55)),-1,.55,'granite');p.prism(ol.buffer(-.55),-.9,.33,'water',base=False);p.prism(ol.buffer(-.56),-.9,.3,None,tint='8b969e')
 for a in range(0,360,45):p.put('reeds'if a%90 else'grassTall',8.4*math.cos(math.radians(a)),4.4*math.sin(math.radians(a)),.25,a,.7,.7,.7)
 p.put('works-mould',0,0,.4);p.put('benchStone',0,-7.3,None);p.put('benchStone',-5,-7.1,None);p.put('benchPark',6,7.6,None,180)
 k=s.P(102.,30.);h=float(G(*k));out.put('works-stack-b',*k,h-.1,0,tint='8a4a3c');solid_round(out,*k,1.9,h-1,h+39.8,'7d4a3f',1.25)
 B=lambda x,y:R.find(*s.P(x,y))
 got=[]
 for x in(58.,62.,66.,70.,74.,78.,82.,92.,104.,108.,112.):
  if any(abs(x-g_)<24 for g_ in got)or len(got)>1:continue
  for zb in(8.8,7.6,6.4,5.4):
   tint=['3d4a45','7a2f28'][len(got)];hit=[]
   for r in(LS([tuple(s.P(x,20)),tuple(s.P(x,75))]),LS([tuple(s.P(x,20)),tuple(s.P(x,-30))])):
    ds=[(Pt(r.coords[0]).distance(w),q)for q in R.within(r)for w in[r.intersection(q['p'].boundary)]if not w.is_empty];ds=min(ds,key=lambda v:v[0])if ds else None;hit.append(ds[0]if ds and ds[1].get('top',0)>s.z+zb+2.6 else None)
   if None not in hit:break
  if None in hit:continue
  got.append(x)
  y1,y2=20+hit[0],20-hit[1];bridge(s,x,y2,y1,zb,tint);
  for ym in(y2+(y1-y2)*.34,y2+(y1-y2)*.67):
   g0=s.g(x,ym)
   for e in(-.85,.85):
    for f in(-1,1):s.beam((x+e,ym+f,g0-.3),(x+e,ym+f*.6,zb-.3),.2,.2,'paint_t',tint,base=True)
   for zz in(.35,.7):s.beam((x-.85,ym,g0+(zb-g0)*zz),(x+.85,ym,g0+(zb-g0)*zz),.12,.12,'paint_t',tint)
 trees(s,G,R,[(74,8),(97,11),(97,36),(78,38),(117,20)],('treeBirch','treeMapleSmall'));light(s,[(70,24,90),(92,34,0),(112,28,-90),(8,20,90),(8,34,90),(70,2,0)],'lampIron')
 for x,y,a in((68.5,14,90),(68.5,24,90),(74,32,0)):s.put('cafeFolding',x,y,None,a);s.put('parasolRound',x+.3,y+.2,None,tint='7c1f22')
 s.put('works-loom',113,12,None,70);s.put('works-bales',118,31,None,20);s.put('works-reel',120,26,None,60);s.put('bikeRackFull',100,20,None);s.put('infoPillar',66.5,33,None)
 for y in(6,30):
  for x in(66,76,86):s.put('stringLights10',x+3,y,s.g(x,y)+5.4,0)
 print('court bridges',got)
 for x,y,n,a in((70,-3,'vanPanel',90),(98,2,'works-bales',0),(103,2.5,'works-timber',90),(112,4,'works-crates',20),(121,8,'works-crates',0),(66,38,'planterTrough',0),(70,38,'planterTrough',0),(95,13,'benchModern',0),(99,30,'cafeMetal',0),(94,33,'cafeMetal',20),(74,44,'stallFruit',180),(80,44,'stallFlowers',180),(86,44,'stallPottery',180),(115,24,'works-trolley',40),(90,4,'planterTrough',90),(108,36,'works-lathe',90),(69,19,'sandPit',0)):
  if C.ok(s.P(x,y)[None],1.2,wall=.2,road=False)[0]or x in(98,112,121)or True:
   if not any(b['p'].buffer(.6).intersects(Pt(s.P(x,y)).buffer(1.))for b in R.near(*s.P(x,y),6)):s.put(n,x,y,None,a)
 # gates in the two gaps where a house was taken out
 for x,y,a,t in((52.,46.,180,'SHUTTLE COURT'),(63.,-15.,0,'SHUTTLE COURT')):
  r=s.P(x,y);w=LS([tuple(s.P(x-14,y)),tuple(s.P(x+14,y))]);q=[w.intersection(b['p'])for b in R.within(w)];g_=w.difference(unary_union([v.buffer(.05)for v in q]))if q else w
  g_=min(sh.get_parts(g_),key=lambda l:l.distance(Pt(r)));c=np.array(g_.coords);lx=inv(c)[:,0];a0,a1=sorted(lx[[0,-1]]);zz=max(s.g(a0,y),s.g(a1,y))
  s.block(a0-.05,a1+.05,y-.6,y+.6,zz+5.4,zz+8.4,'brick_t','8c5546');s.block(a0-.05,a1+.05,y-.75,y+.75,zz+8.4,zz+8.7,'concrete')
  for e in(a0+.55,a1-.55):s.block(e-.55,e+.55,y-.65,y+.65,zz-2,zz+5.45,'brick_t','8c5546')
  s.word(t,(a0+a1)/2,y+(.62 if a else-.62),zz+6.9,a,(a1-a0)*.84,1.1,'f1e6cc');s.put('works-lampgoose',(a0+a1)/2-2.5,y+(.6 if a else-.6),zz+5.,a,tint='3a3d3f');s.put('works-lampgoose',(a0+a1)/2+2.5,y+(.6 if a else-.6),zz+5.,a,tint='3a3d3f')
def bridge(s,x,y0,y1,z,tint,w=1.):
 """Iron footbridge along local y at height z, with a doorway at each end."""
 n=max(1,round((y1-y0)/3));k=(y1-y0)/n
 for i in range(n):s.put('works-bridge',x,y0+k*(i+.5),z,90,k/3,1,w,tint)
 s.block(x-w,x+w,y0,y1,z-.3,z-.02,None,'484b4f')
 for e in(-w,w):s.block(x+e-.04,x+e+.04,y0,y1,z,z+1.15,None,'484b4f')
 for y,e in((y0,1),(y1,-1)):s.block(x-.95,x+.95,y+(.0 if e>0 else-.44),y+(.44 if e>0 else 0),z,z+2.4,'paint_t','2e3a38',base=False);s.block(x-1.15,x+1.15,y+(.0 if e>0 else-.9),y+(.9 if e>0 else 0),z+2.45,z+2.55,'paint_t',tint,base=False)
def quay(out,C,G,R):
 o,d=SITES['quay'];s=Site(out,o,d,315.2,G);L,a,b=66.,-15.,26.
 s.block(0,L,a,b,-.55,0,'concrete');s.block(-.1,L+.1,a-.15,a+.5,-.9,.22,'granite')
 for x in np.arange(3,L,6.):
  s.block(x-.35,x+.35,a+.3,b,-1.05,-.55,'concrete')
  for y in(a+1.5,-8,-1.,6.,13.,20.):
   lo=s.g(x,y)if s.g(x,y)>-20 else-6.
   if lo<-1.:s.lathe(x,y,[(.42,lo-3.5),(.42,-1.)],'concreteDark',n=10)
 for x in np.arange(2,L,8):s.put('works-bollard-quay',x,a+1.,0);s.block(x-.2,x+.2,a+.8,a+1.2,0,.6,None,'484b4f')
 for x in np.arange(1.5,L,3.):s.beam((x,a-.25,-3.6),(x,a-.25,-.1),.3,.3,'tyre'if x%2 else'wood',base=False)
 for x,t in((15,'3f6f8c'),(51,'c9522f')):
  s.put('works-crane',x,a+6,0,0 if x<30 else 24,tint=t)
  for e in(-3.2,3.2):
   for f in(-3.2,3.2):s.block(x+e-.4,x+e+.4,a+6+f-.6,a+6+f+.6,0,3.5,None,'8b969e');s.beam((x+e*.95,a+6+f*.95,3.5),(x+e*.6,a+6+f*.6,10),.5,.5,None,base=True)
  s.block(x-2.2,x+2.2,a+2.5,a+9.,10,14,None,'8b969e')
 for y in(a+2.6,a+9.4):
  s.block(0,L,y-.06,y+.06,0,.04,'steel',base=False)
 # the fish market: a long roof open to the quay
 m=Site(out,s.P(8,6),d,315.2,G);hall(m,48.,[15.],8.,5.2,2.6,wall='paint_t',wt='e9e4d6',rt='4f9a96',col='works-column',ends=([box(4,-3,11,4.4)],[box(4,-3,11,4.4)]),sides=(None,[arch(x,3.6,3.6)for x in(4,20,36)]),monitor=True,lights='d8d2c0',pier=.5)
 m.word('LIME QUAY FISH',24,-.3,4.5,0,1,1,'1d3a5f')if 0 else None;m.block(10,38,-.75,-.6,5.1,6.5,'paint_t','1d3a5f');m.word('LIME QUAY FISH MARKET',24,-.76,5.8,0,24,.85,'f1ede2')
 for i,x in enumerate(np.arange(4,46,4.2)):
  for y,t in((3.2,0),(7.5,180),(11.2,0)):
   if (i+int(y))%5==4:s.put('works-fishbox',8+x,6+y,0,i*20);continue
   s.put('works-fishtable',8+x,6+y,0,t);m.block(x-1.4,x+1.4,y-.5,y+.5,0,.85,None,'8b969e')
 for i,(x,y)in enumerate([(3,2),(4.6,2.2),(3.4,8),(60,3),(61.5,3.3),(60.6,16),(58.5,1)]):s.put(['works-fishbox','works-pots-crab','works-nets'][i%3],x,y,0,i*37)
 for x,y in((5,-1),(26,-2.5),(34,-2),(62,-4),(42,-3)):s.put('works-nets',x,y,0,x*9)
 for x,y in((23,-3.5),(39,-3.8),(58,10)):s.put('works-pots-crab',x,y,0,x)
 for x in(1.5,33,64.5):s.put('works-ring-buoy',x,a+2.,0,180)
 s.put('works-fork',30,2.5,0,60);s.put('works-trolley',44,2.8,0,20);s.put('lorry',61,21.,0,90);s.put('vanPanel',6,23.5,0,90)
 for x in(2,22,44,64):s.put('lampRoad',x,24.8,0,0)
 for i,(x,y,z,n)in enumerate([(2.,14,0,0),(2,17,0,1),(2,14,2.59,2)]):s.put('works-container',x+1.5,y,z,0,tint=['2f5d7c','d6d2c4','b5482f'][n]);s.block(x-1.4,x+4.4,y-1.1,y+1.1,z,z+2.5,None,'8b969e')
 W_=310.75-s.z
 for i,(x,y,t)in enumerate([(8,a-4.5,0),(24,a-4.2,180),(38,a-4.6,0),(58,a-4.4,180),(30,a-9.5,0)]):s.put('works-boat',x,y,W_+.25,90+t,1,1,1,['2f6c8f','d8a02c','3e6b4f','8a3a32','2f6c8f'][i]);s.block(x-4.5,x+4.5,y-1.4,y+1.4,W_-.3,W_+1.1,None,'8b969e')
 # a boat under the deck, a landing and steps down to it
 s.block(L,L+4,a,a+22,-3.6,-3.2,'woodGrey');s.steps(L,L+2.2,-2,6,-3.3,0,'concrete');s.put('works-boat',L+6.5,a+6,W_+.25,0,tint='3e6b4f')
 for y in(a+1,a+7,a+13):s.lathe(L+3.8,y,[(.18,-7),(.18,-2.2)],'wood',n=7)
 for x in range(0,int(L)-3,2):s.put('railing-modern',x+1,b-.1,0,0)if not 46<x<60 else None
 # the road up to town
 r=LS([tuple(s.P(53,b-1)),(2885,829),(2925,833),(2990,829)]);w=Site(out,(0,0),0.,0.,G);e=s.P(53,b);h=float(G(*(e+s.v*9)));s.ramp(47.5,58.5,b-.1,b+9,0,h-s.z+.03,'concrete',.5,'y');g=r.buffer(3.6,cap_style='flat').difference(PG(s.P([40,66,66,40],[0,0,b+8.5,b+8.5])))
 l=Site(out,(2800,800),0.,0.,G);l.drape(sh.transform(g,lambda q:q-[2800,800]),'asphalt',lift=.07,step=4)
 l.drape(sh.transform(PG(s.P([-4,70,70,-4],[26,26,47,47])),lambda q:q-[2800,800]),'gravel',lift=.28,step=3)
 T=['2f5d7c','d6d2c4','b5482f','3e6b4f','c98a2b']
 for i,(x,y,n)in enumerate([(3,33,2),(3,36,1),(10.5,33,1),(18,33,2),(18,36,1),(26,34,1),(33,34,2),(64,34,1),(64,37,2)]):
  for k in range(n):z=s.g(x,y)+k*2.6;s.put('works-container',x,y,z,0,tint=T[(i+k*2)%5]);s.block(x-2.95,x+2.95,y-1.1,y+1.1,z-(.4 if k==0 else 0),z+2.5,None,T[(i+k*2)%5])
 for x,y,n,a in((40,33,'works-timber',0),(40,37,'works-timber',0),(27,42,'lorry',90),(8,43,'works-hut',0),(14,43,'vanPanel',80),(44,43,'works-crates',10),(36,43,'works-reel',0),(62,43,'works-nets',0),(-1,40,'works-pots-crab',0)):s.put(n,x,y,None,a)
 rg=np.random.default_rng(4);ring=LS(s.P([46,-4.5,-4.5],[47.5,47.5,27]));Y_.fence(out,ring,'chain',2.,G,rg,0,3,None,'ffffff');Y_.fence(out,LS(s.P([60,70.5,70.5],[47.5,47.5,27])),'chain',2.,G,rg,0,3,None,'ffffff')
 for t in range(14,int(r.length),26):
  p=r.interpolate(t);q=r.interpolate(t+1);u=np.array([q.x-p.x,q.y-p.y]);n=np.array([-u[1],u[0]]);c=np.array([p.x,p.y])+n*4.4;out.put('lampLane',*c,G(*c),math.atan2(-n[0],n[1]));c=np.array([p.x,p.y])-n*5;out.put('works-bollard-quay',*c,G(*c))
def slip(out,C,G,R):
 o,d=SITES['slip'];s=Site(out,o,d,0.,G);s.z=float(G(*s.P(0,0)));W=310.5-s.z;L=47.;X=np.arange(0,L+.1,2.35);gr=[max((v for v in(s.g(x,y)for y in(-6.4,-3,0,3,6.4))if v>-50),default=-9)+.1 for x in X];Z=[gr[0]]
 for x,g_ in zip(X[1:],gr[1:]):Z.append(max(g_,Z[-1]-.36,W-2.2)if g_>W-.6 else max(Z[-1]-.36,W-2.2))
 f=lambda x:float(np.interp(x,X,Z))
 for a,b in zip(X[:-1],X[1:]):s.slab([[(a,-6.5,f(a)),(b,-6.5,f(b)),(b,6.5,f(b)),(a,6.5,f(a))]],2.,'concrete')
 for y in(-6.9,6.9):
  for a,b in zip(X[:-3],X[1:-2]):s.slab([[(a,y-.4,f(a)+.5),(b,y-.4,f(b)+.5),(b,y+.4,f(b)+.5),(a,y+.4,f(a)+.5)]],3.2,'granite')
  for x in range(3,int(L)-8,7):s.put('works-bollard-quay',x,y,f(x)+.5)
 for y in(-1.3,1.3):
  for a,b in zip(X[:-1],X[1:]):s.beam((a,y,f(a)+.06),(b,y,f(b)+.06),.14,.14,'steel')
 for x in range(2,int(L),2):s.beam((x,-2,f(x)+.02),(x,2,f(x)+.02),.24,.1,'wood')
 k=math.degrees(math.atan2(f(0)-f(L),L));x=15.;s.put('works-boat',x,0,f(x)+1.55,90,1.1,1.1,1.1,'2f6c8f');s.block(x-5,x+5,-1.5,1.5,f(x)+.9,f(x)+3.,None,'8b969e')
 for dx in(-3.5,0,3.5):
  s.block(x+dx-.2,x+dx+.2,-2,2,f(x+dx)+.1,f(x)+.95,'wood')
  for e in(-2,2):s.beam((x+dx,e,f(x+dx)+.1),(x+dx,e*.95,f(x)+2.6),.22,.22,'wood',base=True)
 s.put('works-boat',41,-11.5,W+.3,0,1,1,1,'d8a02c');s.put('works-boat',45,11,W+.3,180,1,1,1,'3e6b4f')
 # winch house over the head of the slip: you pass under it
 for y in(-5.6,5.6):
  for x_ in(.6,5.4):lo=min(s.g(x_,y),0)-1;s.block(x_-.25,x_+.25,y-.25,y+.25,lo,4.7,'wood')
 s.block(0,6,-6.2,6.2,4.7,5.,'woodGrey');s.panel((0,-6.2),(0,6.2),.16,box(0,5,12.4,7.8).difference(unary_union([box(a,5.9,a+1.6,7)for a in(1.2,5.4,9.6)])),'clap_t','d8a08a');s.panel((6,-6.2),(6,6.2),.16,box(0,5,12.4,7.8).difference(unary_union([box(a,5.9,a+1.6,7)for a in(1.2,5.4,9.6)])),'clap_t','d8a08a')
 for y in(-6.2,6.2):s.panel((0,y),(6,y),.16,unary_union([box(0,5,6,7.8),PG([(0,7.79),(6,7.79),(3,10)])]),'clap_t','d8a08a')
 s.slab([[(-.5,-6.7,7.45),(3,-6.7,10.05),(3,6.7,10.05),(-.5,6.7,7.45)][::-1],[(6.5,-6.7,7.45),(6.5,6.7,7.45),(3,6.7,10.05),(3,-6.7,10.05)][::1]],.14,'roofSlate');s.word('SLIP No 2',-.1,0,7.38,-90,5,.6,'f1ede2');s.lathe(3,0,[(.5,5.1),(.5,6.2)],'rust',n=12);s.put('works-lampgoose',-.08,-3,4.9,-90);s.put('works-lampgoose',-.08,3,4.9,-90)
 for x_,y,n in((10,-9.5,'works-timber'),(20,-9.6,'works-crates'),(9,9.5,'works-reel'),(16,9.6,'works-nets'),(22,9.5,'works-pots-crab'),(27,-9.2,'works-drums')):s.put(n,x_,y,None,x_*11)
def boxes(out,C,G,R):
 """Box Yard: lanes four metres wide between stacks, with boxes laid across as roofs."""
 o,d=SITES['box'];s=Site(out,o,d,0.,G);rng=np.random.default_rng(31);T='b5482f 2f5d7c 3e6b4f c98a2b 8a3a32 d6d2c4 5a6a72 a35d2e 27434f 7d8f5a'.split();cols=7;pw=12.4+4.2
 s.drape(box(-4,-6,119,64),'concrete',lift=.04,step=6)
 def one(x,y,l,a=0.,long=True,t=None,open_=False):
  hx=6.1 if long else 3.03;zs=[s.g(x+e,y)for e in(-hx,0,hx)]if not a else[s.g(x,y+e)for e in(-hx,0,hx)];z=(max(zs)+min(zs))/2+.03+l*2.6;t=t or T[int(rng.integers(10))];s.put('works-container-long'if long else'works-container-open'if open_ else'works-container',x,y,z,a,tint=t)
  hx,hy=(hx-.08,1.15)if not a else(1.15,hx-.08)
  if open_:return
  s.block(x-hx,x+hx,y-hy,y+hy,z-(.3 if l==0 else 0),z+2.5,None,t)
 rows=[0,2.6,9.2,11.8,18.4,21.,27.6,30.2,36.8,39.4,46.,48.6,55.2,57.8]
 for j,y in enumerate(rows):
  for i in range(cols):
   x=6.5+i*pw;r=rng.random()
   if 44<x<66 and 16<y<33:continue # the clearing under the gantry
   if r<.13 and j%2==0 or (i*5+j//2)%11==0:continue
   h=1+int(rng.random()<.72)+int(rng.random()<.33)
   for l in range(h):
    if rng.random()<.22:one(x-3.1,y,l,0,False);one(x+3.1,y,l,0,False)
    else:one(x,y,l)
 for i,y in((0,5.9),(2,14.9+.2),(3,42.7),(5,33.5),(4,5.9),(1,51.9)): # roofs over the lanes, on the second level
  for k in(-1,0,1):one(6.5+i*pw+k*2.6,y,2,90,True)
 one(55,18.,0,0,False,'c98a2b',True);one(47,31.5,0,90,False,'d6d2c4')
 gx,gy=55.,25.;z=s.g(gx,gy);s.put('works-gantry',gx,gy,z,0,1.15,1.15,1.15,'d8a02c')
 for e in(-11.5,11.5):
  for f in(-4,4):s.block(gx+e-.3,gx+e+.3,gy+f-.7,gy+f+.7,z-.3,z+1,None,'d8d0bf');s.beam((gx+e,gy+f,z+.8),(gx+e*.985,gy+f*.45,z+11.5),.45,.45,None,base=True)
 for e in(-1.25,1.25):s.block(gx-15,gx+15,gy+e-.2,gy+e+.2,z+11.5,z+13.2,None,'d8d0bf')
 s.put('works-container',gx+2.8,gy,z+3.3,0,tint='b5482f');s.block(gx-.2,gx+5.8,gy-1.1,gy+1.1,z+3.3,z+5.9,None,'96664f')
 for x,y,n,a in((50,22,'works-fork',40),(62,29,'lorry',90),(48,27,'works-drums',0),(60,20,'works-hut',90)):s.put(n,x,y,None,a)
 for x,y in((-2.6,20),(-2.6,44),(44.6,16.2),(65.8,33.5),(117.6,10),(117.6,40)):s.put('lampRoad',x,y,None,90)
 rg=np.random.default_rng(4);[Y_.fence(out,LS([tuple(s.P(*p))for p in q]),'chain',2.1,G,rg,0,3,None,'ffffff')for q in([(-3.5,22),(-3.5,-5.5),(118.5,-5.5),(118.5,63.5),(-3.5,63.5),(-3.5,38)],)]
 h=s.g(-3,30)
 for y in(24,36):s.block(-3.4,-2.6,y-.4,y+.4,h-1,h+6.6,'paint_t','d8a02c')
 s.block(-3.3,-2.7,23.6,36.4,h+6.5,h+8.3,'paint_t','27343c');s.word('BOX YARD 6',-3.31,30,h+7.4,-90,10,1.05,'f1e6cc')
def fuel(out,C,G,R):
 o,d=SITES['fuel'];s=Site(out,o,d,0.,G);g=box(0,-7,54,31);s.drape(g,'asphalt',lift=.03);s.z=float(G(*s.P(20,8)));cz=6.;X0,X1,Y0,Y1=6.,40.,0.,16.
 s.block(X0,X1,Y0,Y1,cz,cz+1.05,'paint_t','f1ede2',top='gravel');s.block(X0-.06,X1+.06,Y0-.06,Y1+.06,cz+.1,cz+.78,'paint_t','27508f');s.block(X0-.07,X1+.07,Y0-.07,Y1+.07,cz+.78,cz+.9,'paint_t','c9522f',base=False)
 for x in(12,23,34):
  for y in(4.,12.):
   z=s.g(x,y);s.block(x-3.4,x+3.4,y-.65,y+.65,z-.5,z+.17,'concrete');s.block(x-.28,x+.28,y-.28,y+.28,z,cz+.02,'paint_t','2b3038');s.block(x-.3,x+.3,y-.3,y+.3,z,z+1.2,'hazard',base=False)
   for e in(-2,2):s.put('works-pump',x+e,y,z+.17,0,tint='c9522f');s.block(x+e-.5,x+e+.5,y-.3,y+.3,z,z+2,None,'e0dfda')
   for e in(-3.3,3.3):s.put('works-bumper',x+e,y,z+.17,0,1,1,.45)
  for y in(2,8,14):s.block(x-3.,x-1.8,y-.3,y+.3,cz-.03,cz,'lampWhite',base=False);s.block(x+1.8,x+3.,y-.3,y+.3,cz-.03,cz,'lampWhite',base=False)
 s.word('KILN CORNER FUEL',23,Y0-.07,cz+.84,0,12,.0+.34,'2f6c8f')if 0 else None;s.word('FILL & GO',23,Y0-.08,cz+.41,0,6,.34,'f1ede2');s.word('FILL & GO',X1+.08,8,cz+.41,90,6,.34,'f1ede2');s.word('FILL & GO',23,Y1+.08,cz+.41,180,6,.34,'f1ede2')
 # the kiosk, open at the front
 k=Site(out,s.P(9,19.5),d,0.,G);L,W=24.,8.;k.z=max(G(*k.P(x,y))for x in(0,L)for y in(0,W))+.05;k.prism([(-.4,-1.6),(L+.4,-1.6),(L+.4,W+.3),(-.4,W+.3)],-1.5,0,'slab',far=False)
 k.panel((0,W),(L,W),.3,box(0,-1,L,3.7),'tile_t','ffffff')
 for x in(0,L):k.panel((x,0),(x,W),.3,box(0,-1,W,3.7),'tile_t','ffffff')
 k.panel((0,0),(L,0),.2,box(0,-1,L,3.7).difference(unary_union([box(1,.5,8,3.),box(9,-.1,12.2,3.),box(13.2,.5,23,3.)])),'paint_t','2f6c8f');k.block(-.5,L+.5,-1.5,W+.3,3.7,4.1,'paint_t','f1ede2',top='gravel');k.word('SHOP',10.6,-1.52,4.45,0,4,.7,'c9522f')
 for x in(3,7,15,19):k.put('works-shelves',x,W-.9,0,0,.9,.55,.7);k.block(x-1.2,x+1.2,W-1.3,W-.5,0,2.6,None,'8b969e')
 for x in(4,17):k.put('tableBooks',x,3.4,0);k.put('works-counter',21,3.,0,-90)if x==17 else None
 for x in range(3,24,5):k.block(x-.8,x+.8,3.6,3.9,3.6,3.66,'lampWhite',base=False)
 k.put('works-bottles',2,-.8,0);k.put('flowerStand',6,-.8,0);k.put('roof-ac'if 0 else'roof-plant',16,5,4.1);k.put('roof-vent',5,5,4.1)
 # price post, air and water, cars at the pumps
 z=s.g(47,-3.6);s.block(45.6,48.4,-3.85,-3.35,z-.5,z+8.4,'paint_t','f1ede2');s.block(45.5,48.5,-3.95,-3.25,z+6.4,z+8.5,'paint_t','c9522f')
 for a,y in((0,-3.96),(180,-3.24)):
  s.word('FILL',47,y,z+7.8,a,2.4,.6,'f1ede2');s.word('& GO',47,y,z+6.95,a,2.4,.6,'f1ede2')
  for i,(n,p)in enumerate((('DIESEL','162'),('PLAIN','158'),('CHARGE','041'))):s.word(n,46.5,y*1+(0.1 if a==0 else-.1),z+5.5-i*1.3,a,1.,.2,'31363a')if 0 else None;s.word(p,47,y+(.1 if a==0 else-.1),z+5.4-i*1.25,a,1.9,.75,'31363a')
 for x,y,n,a in((10,1.6,'carHatch',90),(25,6.4,'carSuv',-90),(21,9.6,'vanPanel',90),(36,14.2,'carEstate',90),(45,24,'lorry',8),(37,6.2,'scooter',80)):s.put(n,x,y,None,a,tint=['c8452f','e7e3d6','2f6c8f','31363a','d9a22e'][int(x)%5])
 for i,x in enumerate(np.arange(1,40,3.4)):s.put('planterTrough'if i%3 else'shrubBall',x,-6.2,None,0,.8,.8,.8)if not 14<x<22 else None
 [s.put('works-barrier',x,-5.2 if x<40 else -5.6,None,0)for x in(3,5.6,8.2,27,29.6,32.2,34.8)];trees(s,G,R,[(3,27),(51,8),(52,16)],('treeZelkova1',),.7);s.put('works-hut',50,-.5,None,90,.8,.8,.8,'c9522f');light(s,[(2,10,90),(44,10,-90),(30,-5.6,180)],'lampRoad')
def cast(out,C,G,R):
 o,d,L,W=SITES['cast'];s=Site(out,o,d,0.,G);s.z=max(G(*s.P(x,y))for x in(0,L/2,L)for y in(0,W/2,W))+.06
 w=W/2;n=round(L/9);hall(s,L,[w,w],L/n,9.,4.,wt='6b473c',rt='6fa090',ct='3f5a50',ends=([arch(w/2,8,7),arch(w*1.5,8,7)],[arch(w/2,8,7),arch(w*1.5,8,7)]),sides=([arch(L/n*(i+.5),5.4,7)if i%2 else box(L/n*(i+.5)-2.4,4,L/n*(i+.5)+2.4,7.2)for i in range(n)],[box(L/n*(i+.5)-2.4,3,L/n*(i+.5)+2.4,7.2)if i!=n//2 else arch(L/n*(i+.5),6,7)for i in range(n)]),lights='8a3a32')
 s.prism([(-1,-1),(L+1,-1),(L+1,W+1),(-1,W+1)],-1.8,0,'concrete',far=False)
 for a,b,y0,y1,ax in((-6,-1,3,W-3,'x'),(L+1,L+6,3,W-3,'x')):zg=min(s.g(a if a<0 else b,y)for y in(4,W/2,W-4));s.ramp(a,b,y0,y1,zg if a<0 else 0,0 if a<0 else zg,'concrete',.6)
 zg=min(s.g(x,-5.5)for x in(8,L/2,L-8));s.ramp(4,L-4,-5.5,-1,zg,0,'concrete',.6,'y')
 for i in range(1,n-1,2):x=L/n*(i+.5);s.put('works-furnace',x,W-3.2,0,0,1.15,1.15,1.15,'8a5a48');s.block(x-2,x+2,W-5,W-1.5,0,3,None,'96664f')
 x=L*.42;s.put('works-ladle',x,w*1.35,0,20,1.15,1.15,1.15);s.block(x-1.6,x+1.6,w*1.35-1.3,w*1.35+1.3,0,2.9,None,'96664f')
 s.block(1,L-1,w*1.1,w*1.1+.25,7.2,7.5,'skipYellow')if 0 else None
 for y in(w*.28,w*.72,w*1.28): # casting beds with glowing channels
  for i in range(n-1):
   x=4+i*(L-8)/(n-1);s.block(x+.6,x+(L-8)/(n-1)-1.2,y-1.3,y+1.3,-.1,.35,'sand');s.block(x+1,x+(L-8)/(n-1)-1.6,y-.12,y+.12,.33,.39,'amber'if(i+int(y))%3 else'copper_t','b87a4a',base=False)
   if (i*3+int(y))%4==1:s.put('works-mould',x+3.2,y+.5,.35,i*40,.9,.9,.9)
 s.block(-.3,L+.3,w*1.5-4.2,w*1.5-3.9,7.6,7.9,'steel');s.block(-.3,L+.3,w*1.5+3.9,w*1.5+4.2,7.6,7.9,'steel');x=L*.63;s.block(x-.5,x+.5,w*1.5-4.4,w*1.5+4.4,7.9,8.6,'skipYellow');s.beam((x,w*1.5,7.9),(x,w*1.5,4.6),.06,.06,'paintK');s.block(x-.4,x+.4,w*1.5-.3,w*1.5+.3,4.1,4.7,'skipYellow',base=False)
 for i,x in enumerate(np.linspace(5,L-5,6)):s.put(['works-coils','works-beams','works-lathe','works-drums','works-bench','works-tubes'][i],x,2.2,0,0,tint='b87a4a'if i in(0,5)else'ffffff')if i not in(1,3)or True and(x%9>-1)else None
 s.put('works-fork',L*.8,w*1.02,0,80);s.put('works-trolley',L*.2,w*1.0,0,10)
 for x,a in((-.28,-90),(L+.28,90)):s.word('COPPER ROW FOUNDRY',x,w,9.,a,w*1.1,1.1,'d8b48a')
 for q in(.22,.78):p=s.P(L*q,W+3.5);h=float(G(*p));out.put('works-stack-a',*p,h-.1,0,tint='8a4a3c');solid_round(out,*p,1.9,h-1,h+29.8,'7d4a3f',1.2)
def tank(out,C,G,R):
 o,d=SITES['tank'];s=Site(out,o,d,0.,G);s.z=float(G(*s.P(45,30)));s.drape(box(1,1,96,61),'gravel',lift=.03,step=8);T=['e8e6dc','bcc8c4','d8b48a','8fa39a','c98a6b']
 V=[(14,15,1.),(14,40,1.25),(38,13,1.1),(38,38,.85),(62,15,1.3),(80,44,1.05)]
 for i,(x,y,k)in enumerate(V):
  z=s.g(x,y);s.put('works-vat',x,y,z,i*70,k,k*(.9+.15*(i%3)),k,T[i%5]);h=8.4*k*(.9+.15*(i%3));p=s.P(x,y);solid_round(out,*p,4.93*k,s.z+z-.5,s.z+z+h-.05,T[i%5],n=18)
  r=k*5+3.2 # a low wall round each tank, with a gap
  s.lathe(x,y,[(r,z-.8),(r,z+.9),(r-.3,z+.9),(r-.3,z-.8)],'concrete',n=24,skip=lambda j,_:j in(5,6))if i!=3 else None
 for x in np.arange(3,96,6.):s.put('works-pipes',x+3,27.,6.1,0,tint='c8cdd0');s.put('works-pipeframe',x,27.,s.g(x,27),0,1,(6.05-s.g(x,27))/6,1);[s.block(x-.15,x+.15,27+e-.15,27+e+.15,s.g(x,27)-.4,6,None,'857b72')for e in(-1.6,1.6)]
 s.block(3,99,25.5,28.5,6.1,6.9,None,'8b969e');
 for i,y in enumerate((48.,51.6,55.2)):s.put('works-bullet',60,y,None,0,tint=T[i]);h=s.g(60,y);s.block(57,63,y-.85,y+.85,h,h+2.3,None,'e0dfda')
 for x,y,n,a in((26,26.9-5,'works-bottles',0),(50,24,'works-drums-many',20),(50,31.5,'works-drums',0),(88,20,'lorry',90),(84,10,'truckSmall',100),(70,30.5,'works-hut',0),(24,54,'works-tubes',0),(30,54,'works-tubes',0),(42,55,'works-cyclone',0),(92,52,'works-reel',30),(51,50,'works-pipeframe',0)):s.put(n,x,y,None,a)
 for x,y in((26,6),(50,6),(74,30),(26,46)):s.put('lampRoad',x,y,None,0)
 rg=np.random.default_rng(4)
 for q in([(40,.8),(.8,.8),(.8,61.2),(97.2,61.2),(97.2,30)],[(50,.8),(97.2,.8),(97.2,20)]):Y_.fence(out,LS([tuple(s.P(*p))for p in q]),'chain',2.1,G,rg,0,3,None,'ffffff')
 for x,y,n,a in((88,56,'works-scrap',0),(76,57,'works-scrap',40),(70,56,'works-drums-many',0),(34,58,'truckSmall',90),(8,56,'works-bulkbags',0),(5,27,'works-pump',0),(56,31.5,'works-bulkbags',0),(90,33,'works-container',90),(93.5,8,'works-container',90)):s.put(n,x,y,None,a,tint='ffffff')
 z=s.g(38,20);V0=V[2];p0=s.P(V0[0],V0[1]);w_=s.g(38,13)+4.6;s.word('OIL 3',38,13-5.2*1.1,w_,0,6,1.5,'31363a');s.word('OIL 1',14,15-5.25,s.g(14,15)+4.4,0,6,1.5,'31363a');s.word('ACID 5',62,15-5.25*1.3,s.g(62,15)+6,0,7,1.6,'31363a')
 w=np.random.default_rng(9)
 for _ in range(60):x,y=w.uniform(2,96),w.choice([w.uniform(1.5,5),w.uniform(57,60.5),w.uniform(29,33)]);s.put('grassTall',x,y,None,w.uniform(0,360),.7,.7,.7)
def alley(out,C,G,R):
 """Two worn brick alleys between the long rows of West Mill: docks, hoists, lamps, goods, and iron bridges overhead."""
 B=[b for b in R.within(box(-2620,-775,-2500,-600))if not b.get('low')];T=sh.STRtree([b['p']for b in B]);r=np.random.default_rng(8);nb=0
 for k,l in enumerate((LS([(-2563,-761),(-2579,-624)]),LS([(-2537,-758),(-2552,-612)]))):
  a,b=np.array(l.coords[0]),np.array(l.coords[1]);L=l.length;u=(b-a)/L;v=np.array([-u[1],u[0]]);s=Site(out,a,math.degrees(math.atan2(u[1],u[0])),0.,G);s.z=0.
  s.drape(box(1,-4.4,L-1,4.4),'brickWall'if k else'brickRed',lift=.035,step=4)
  def wall(x,e):
   """How far the house wall stands from the middle of the alley, and how high it is."""
   p=s.P(x,0);q=LS([tuple(p),tuple(s.P(x,e*9))]);h=[(Pt(p).distance(B[int(i)]['p'].intersection(q)),B[int(i)])for i in T.query(q,predicate='intersects')];return min(h,key=lambda t:t[0])if h else(None,None)
  for i,x in enumerate(np.arange(5,L-4,4.6)):
   for e in(-1,1):
    w,b_=wall(x,e);w2,_=wall(x+2,e);w0,_=wall(x-2,e)
    if None in(w,w2,w0)or max(w,w2,w0)-min(w,w2,w0)>.12 or not 2.5<w<8:continue
    y=e*(w-.01);h=float(G(*s.P(x,y-e)));face=0 if e>0 else 180;k_=(i*3+(e>0)+k)%7;free=C.ok(s.P(x,e*(w-1.1))[None],1.3,road=False,wall=-.4)[0]
    if k_ in(0,4)and free:s.put('works-dock',x,y,h,face);p=s.P(x,y-e*.6);solid_box(out,G,*p,s.t,1.8,.6,h-.2,h+1,'857b72')
    elif k_==2:s.put('works-hoist',x,y,h+6.6,face)
    elif k_ in(1,5)and free:s.put(['works-crates','works-bales','works-timber','works-drums','palletStack','works-sacks'][int(r.integers(6))],x,y-e*1.25,h,face+r.uniform(-8,8),.85,.9,.85)
    if i%2==0:s.put('works-lampgoose',x+2.1,y,h+4.1,face,tint='3a3d3f')
  for x in np.arange(12,L-8,15.):
   (w0,b0),(w1,b1)=wall(x,-1),wall(x,1)
   if w0 is None or w1 is None:continue
   h=float(G(*s.P(x,0)));t=min(b0.get('top',0),b1.get('top',0))-h
   if t>9.4 and nb<5 and x%30<16:bridge(s,x,-w0,w1,h+6.3,['3d4a45','7a2f28'][nb%2]);nb+=1
   else:
    for d in(0,4):s.put('stringLights10'if w0+w1>7 else'stringLights10',x+d,(w1-w0)/2,h+5.3,90,(w0+w1)/10)
  for x in(8,L-8):s.put('works-trolley',x,1.5,None,80)
 print('alley bridges',nb)
ALL=dict(alley=alley,kiln=kiln,court=court,quay=quay,slip=slip,boxes=boxes,fuel=fuel,cast=cast,tank=tank)
def build(out,C,G,R,only=None):
 import traceback
 for n,f in ALL.items():
  if only and n not in only:continue
  try:f(out,C,G,R)
  except Exception:print('PLACE FAILED',n);traceback.print_exc()
