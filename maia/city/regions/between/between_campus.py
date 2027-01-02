"""The Academy: a brick quad with cloister and great hall, games terrace. The College: library on a stepped plinth, lawns, theatre of steps."""
import math,numpy as np,shapely as sh
from shapely.geometry import Point as Pt,Polygon as PG,box
import between_sites as S
from between_lib import Site,arch,circle,door,solid_box,solid_round
from between_parts import *
def prepare(R):
 f=S.AF;R.clear(f.box(-21,21,-33,33));R.clear(f.box(-24,24,34,54));R.clear(f.box(92,150,-62,40));f=S.CF;R.clear(f.box(-33,33,-120,104))
def build(out,C,G,R):academy(out,G,np.random.default_rng(101));college(out,G,np.random.default_rng(102))
def academy(out,G,r):
 f=S.AF;s=Site(out,f.o,f.deg,float(G(*f.o)),G);g=s.g
 q=Site(out,f.o,f.deg,None,G);level(q,-20.5,20.5,-32.5,32.5,'slab',lift=.15) # the quad: level, cloister round a lawn
 q.block(-13.5,13.5,-25.5,25.5,.0,.06,'grass')
 for a in((0,-25,0,25),(-13,0,13,0)):q.drape(box(0,0,.1,.1),'slab');q.block(min(a[0],a[2])-1.1*(a[0]==a[2]),max(a[0],a[2])+1.1*(a[0]==a[2]),min(a[1],a[3])-1.1*(a[1]==a[3]),max(a[1],a[3])+1.1*(a[1]==a[3]),.06,.1,'brickRed',base=False)
 def walk(a,b,y,ax,sg):
  n=round((b-a)/3.5);X=np.linspace(a,b,n+1);P=(lambda u,v:(u,v))if ax=='x'else(lambda u,v:(v,u));H=4.
  for i in range(n+1):x,yy=P(X[i],y);q.block(x-.26,x+.26,yy-.26,yy+.26,0,3.,'ashlar_t','e8d2b4');q.block(x-.36,x+.36,yy-.36,yy+.36,0,.35,'ashlar_t','e8d2b4')
  w=box(a,2.6,b,H)
  for i in range(n):w=w.difference(arch((X[i]+X[i+1])/2,2.7,3.45))
  q.panel(P(a,y),P(b,y),.45,w,'brick_t','8c5546');yo=y+sg*6.2;y_=sorted((y-sg*.5,yo));pl=[(a-.3,y-sg*.5,H),(b+.3,y-sg*.5,H),(b+.3,yo,H+1.5),(a-.3,yo,H+1.5)]
  Q=[(*P(u,v),z)for u,v,z in pl];c=np.cross(np.subtract(Q[1],Q[0]),np.subtract(Q[2],Q[0]));q.slab([Q if c[2]>0 else Q[::-1]],.2,'roofSlate')
  for i in range(0,n,2):x,yy=P((X[i]+X[i+1])/2,y+sg*3);q.put('garden-pendant',x,yy,3.,0,1.2,1.2,1.2);x,yy=P((X[i]+X[i+1])/2,y+sg*5.2);q.put('benchPark',x,yy,0,{('x',1):0,('x',-1):180,('y',1):90*-1,('y',-1):90}[ax,sg])
 walk(-14.3,14.3,-26.3,'x',-1);walk(-14.3,14.3,26.3,'x',1);walk(-26.3,26.3,-14.3,'y',-1);walk(-26.3,26.3,14.3,'y',1)
 q.put('fountainTiered',0,0,.06,0,1.1,1.1,1.1)
 for x in(-8,8):
  for y in(-15,15):tree(q,x,y,0 if x*y>0 else 2,.9);q.put('benchRound',x,y,.06)
 for x in(-4,4):q.put('flowerBedWhite',x,[-22,-19,19,22],.06)
 # west gate: steps up under a clock tower
 zw=q.g(-27,0);n=max(3,round(-zw/.16));q.block(-25,-20.5,-3.5,3.5,-5,0,'granite')
 for i in range(n):q.block(-25-(n-i)*.36,-25,-3.5,3.5,-7,zw+(0-zw)*(i)/n,'granite')
 for e in(-4.4,4.4):q.block(-24.,-20.5,e-1,e+1,-7,15,'brick_t','8c5546')
 q.panel((-22.25,-3.5),(-22.25,3.5),3.3,box(0,5.4,7,15),'brick_t','8c5546');q.block(-24.3,-20.2,-5.6,5.6,15,15.5,'concretePale');q.slab([[(-24.6,-5.8,15.5),(-19.9,-5.8,15.5),(-22.25,0,22)],[(-19.9,-5.8,15.5),(-19.9,5.8,15.5),(-22.25,0,22)],[(-19.9,5.8,15.5),(-24.6,5.8,15.5),(-22.25,0,22)],[(-24.6,5.8,15.5),(-24.6,-5.8,15.5),(-22.25,0,22)]],.2,'copper_t','8fb3a2')
 for x,a in((-24.02,-90),(-20.45,90)):q.put('exchange-clock-big',x,0,10.8,a,.75,.75,.75);q.word('MAIA ACADEMY',x+(-.06 if a<0 else .06),0,7.2,a,6.4,.7,'f1e6cc')
 # great hall on the north side
 h=Site(out,f(-20,36),f.deg,q.z,G);nave(h,40,14,9,7,5.,wt='8c5546',trim='e8d2b4',win=(2.,2.2,7.2),doors=((0,3),(0,4)),low=-9);h.word('GREAT HALL',20,-.5,7.6,0,7,.7,'f1e6cc')
 for x in np.arange(5,34,2.9):
  for y in(3.4,7,10.6):h.put('works-longtable',x,y,0,0,1.15,1,1)
 h.block(35.5,39.6,1,13,0,.5,'wood');h.put('works-longtable',37.6,[4.5,7,9.5],.5,90);h.put('garden-piano',37,11.6,.5,120);h.put('garden-crown',39.3,7,2.,-90);h.put('garden-shelf',[1,1,1],[4,7,10],0,90);h.block(.3,.6,3,11,2.5,6,'wood')
 h.block(12.6,22.4,-3.,0,-9,0,'slab')
 # games terrace in the east
 t=Site(out,f(121,-12),f.deg-15,None,G);level(t,-24,24,-45,45,'concrete',lift=.1,low=-7);court(t,-16,16,-43,8);court(t,-16,16,12,30,'terracotta','paintW','hoop')
 for y in np.arange(-38,8,6.3):t.put('suburbs-bleacher',-18.3,y,0,90)
 for y in np.arange(-44,45,2.05):
  for x in(-23.8,23.8):t.put('fence-chain',x,y,0,90,1,1.5,1)
 for x in np.arange(-22.8,23,2.05):t.put('fence-chain',x,-44.8,0,0,1,1.5,1)
 for x,y in((-20,-44),(20,-44),(-20,10),(20,10),(20,43),(-20,43)):t.put('between-floodmast',x,y,0,0,1,.8,1);solid_round(out,*t.P(x,y),.25,t.z,t.z+14,'8b969e')
 zg=t.g(-30,36)
 for i in range(16):t.block(-24-(16-i)*.5,-24,33,38,-7,zg*(1-i/16)if zg<0 else 0,'granite')
 t.put('suburbs-trampoline'if 0 else'garden-pingpong',[-10,-4,2,8],[37]*4,0,0);t.put('garden-climb',12,37,0);t.put('playSet',-16,37,0)
 # trees and paths
 for x,y,k in[(-50,y,2)for y in range(-60,70,13)]+[(x,-50,0)for x in range(-40,80,16)]+[(x,66,1)for x in range(-20,90,17)]+[(62,y,0)for y in range(-36,50,17)]+[(75,y,1)for y in range(-44,60,21)]:tree(s,x+r.uniform(-2,2),y+r.uniform(-2,2),k,r.uniform(.85,1.2))
 path(s,[(-62,0),(-31,0)],5,'brickRed');path(s,[(-40,-44),(-40,0),(-38,60),(20,62),(60,58)],3);path(s,[(-40,-44),(30,-46),(68,-40),(66,40),(60,58)],3);path(s,[(66,20),(88,20)],3);path(s,[(28,0),(66,0)],3)
 for x,y in[(-40,y)for y in range(-40,61,16)]+[(x,-46)for x in range(-20,66,16)]+[(66,y)for y in range(-30,40,16)]:s.put('lampIron',x+2.2,y,None);s.put('benchPark',x-2.4,y+5,None,90)
def college(out,G,r):
 f=S.CF;s=Site(out,f.o,f.deg,float(G(*f.o)),G);g=s.g
 # library: a drum with a dome over four wings of columns, on steps
 L=Site(out,f(0,66),f.deg,None,G);level(L,-31,31,-22,22,'granite',lift=3.2)
 n=20;zs=max(L.g(x,-36)for x in(-20,0,20))
 for i in range(n):L.block(-24,24,-22-(n-i)*.55,-21.9,-8,zs+(0-zs)*i/n,'granite')
 for e in(-25.5,25.5):L.block(e-1.5,e+1.5,-34,-22,-8,.6,'ashlar_t','e9dcc0');L.put('exchange-urn',e,-32.5,.6)
 H=9.;W_=box(-26,-15,26,17);wall='ashlar_t';wc='f1dfc2'
 fr=box(-26,-3,26,H+1.)
 for x in(-4.6,0,4.6):fr=fr.difference(arch(x+0,3.2,6.3).intersection(box(-30,0,30,20)))
 wn=[arch(x,2.,6.2).intersection(box(-30,1.4,30,20))for x in(-22,-17.5,-13,13,17.5,22)];
 L.panel((-26,-15),(26,-15),.6,sh.affinity.translate(fr.difference(unary_union(wn)),26,0),wall,wc);L.panel((-26,-15),(26,-15),.1,sh.affinity.translate(unary_union(wn),26,0),'glass')
 wn=[arch(x,2.,6.2).intersection(box(-30,1.4,30,20))for x in np.arange(-22,23,5.5)if abs(x)>3];bk=box(-26,-3,26,H+1).difference(unary_union(wn)).difference(arch(0,3.4,5.).intersection(box(-9,0,9,9)));L.panel((-26,17),(26,17),.6,sh.affinity.translate(bk,26,0),wall,wc);L.panel((-26,17),(26,17),.1,sh.affinity.translate(unary_union(wn),26,0),'glass')
 for x in(-26,26):wn=[arch(y,2.,6.2).intersection(box(0,1.4,40,20))for y in np.arange(4,30,6)];L.panel((x,-15),(x,17),.6,box(0,-3,32,H+1).difference(unary_union(wn)),wall,wc);L.panel((x,-15),(x,17),.1,unary_union(wn),'glass')
 L.prism(box(-26.8,-15.8,26.8,17.8).difference(Pt(0,1).buffer(10.4,24)),H+1,H+1.6,'ashlar_t','fff6e4');L.prism(box(-26.2,-15.2,26.2,17.2).difference(box(-25.6,-14.6,25.6,16.6)),H+1.6,H+2.6,'ashlar_t',wc)
 for x in np.arange(-10.5,10.6,3.5):L.put('exchange-column-giant',x,-19.6,0,0,1,.93,1);solid_round(out,*L.P(x,-19.6),.55,L.z,L.z+H,'e9dcc0')
 L.block(-12.5,12.5,-20.9,-15,H,H+1.6,'ashlar_t','fff6e4');L.prism([(-12.9,-21.2),(12.9,-21.2),(12.9,-14),(-12.9,-14)],H+1.6,H+1.9,'ashlar_t','fff6e4')
 L.panel((-12.9,-20.6),(12.9,-20.6),.7,PG([(0,H+1.9),(25.8,H+1.9),(12.9,H+6)]),wall,wc);L.slab([[(-13.2,-21.2,H+1.9),(0,-21.2,H+6.1),(0,-8,H+6.1),(-13.2,-8,H+1.9)][::1],[(0,-21.2,H+6.1),(13.2,-21.2,H+1.9),(13.2,-8,H+1.9),(0,-8,H+6.1)]],.2,'copper_t','8fb3a2');L.word('LIBRARY',0,-20.95,H+.8,0,11,.95,'3a3026')
 L.lathe(0,1,[(10.6,H+1),(10.6,H+6.5),(11.2,H+6.6),(11.2,H+7.1)],'ashlar_t',wc,32);L.lathe(0,1,[(10.2,H),(10.2,H+7.)],'ashlar_t',wc,32,inner=True);dome(L,0,1,10.6,H+7.1,8.6,24,'5f8f80',1.4)
 for a in range(16):c=a*math.pi/8;L.block(10.7*math.cos(c)-.3,10.7*math.cos(c)+.3,1+10.7*math.sin(c)-.3,1+10.7*math.sin(c)+.3,H+1.6,H+6.5,'ashlar_t','fff6e4',base=False)
 for a in range(8):c=(a+.5)*math.pi/4;x,y=9.3*math.cos(c),1+9.3*math.sin(c);L.lathe(x,y,[(.75,0),(.75,.5),(.5,.6),(.45,H-.7),(.75,H-.4),(.75,H)],'ashlar_t','f2ead8',14)
 L.block(-25.7,25.7,-14.7,16.7,0,.03,'marble','e9e2d2',base=False);L.put('exchange-reception',0,1,.03,0);L.put('exchange-armillary',0,7.5,.03,0,.8,.8,.8);L.put('exchange-pendant',0,1,H+3,0,2.4,2.4,2.4);L.beam((0,1,H+8),(0,1,H+15),.05,.05,'iron')
 for e in(-1,1):
  for y in np.arange(-12,16,4.6):
   for x in(13,15.4,17.8,20.2,22.6):L.put('garden-shelf',e*x,[y,y+.55],.03,[0,180],1.1,1.2,1)
  for y in(-9.7,-5.1,4.1,8.7):L.put('works-longtable',e*18,y,.03,0,1.6,1,1)
  for x in(14,20):
   for y in(-8,3,12):L.put('garden-pendant',e*x,y,6.5,0,1.6,1.6,1.6)
 L.block(-26,26,-15,17,H-.1 if 0 else H+.7,H+1.,None,'e9dcc0')if 0 else None
 for x in(-20,0,20):L.put('benchStone',x,-17.3,0,0)if abs(x)>5 else None
 # the long lawn
 for x in(-27,27):
  for y in np.arange(-112,30,12.):tree(s,x,y,2,r.uniform(.95,1.2));s.put('benchPark',x-3.4*np.sign(x),y+6,None,90*-np.sign(x));s.put('lampIron',x-3.2*np.sign(x),y,None)
 path(s,[(-22,-118),(-22,30)],3.2,'slab');path(s,[(22,-118),(22,30)],3.2,'slab');path(s,[(0,-118),(0,-58)],4,'slab');path(s,[(0,-22),(0,31)],4,'slab')
 for a,b in(((-22,28),(0,-20)),((22,28),(0,-20)),((-22,-118),(0,-62)),((22,-118),(0,-62))):path(s,[a,b],2.4)
 # a ring of steps in the lawn
 q=Site(out,f(0,-40),f.deg,None,G);lo=max(q.g(13*math.cos(a),13*math.sin(a))for a in np.arange(0,6.2,.4));q.z+=lo+.05;q.lathe(0,0,[(5.6,-2),(5.6,.05),(.01,.06)],'slab',n=32)
 for i in range(6):
  R0=7.4+i*1.5;a=np.linspace(math.radians(20),math.radians(160),25);o=np.c_[np.cos(a),np.sin(a)];q.prism(np.r_[o*(R0+1.52),o[::-1]*R0],-2,.45*(i+1),'ashlar_t','e9dcc0')
 for a in np.arange(.6,2.6,.24):
  for i in(1,3,5):q.put('garden-chairs'if 0 else'cafeBentwood'if r.random()<.0 else'central-stool',(8.1+i*1.5)*math.cos(a),(8.1+i*1.5)*math.sin(a),.45*(i+1),0)if r.random()<.25 else None
 for e in(-4.6,4.6):q.block(e-.25,e+.25,-4.6,-4.1,0,4.8,'paint_t',GREEN)
 q.slab([[(-6,-6.5,5.4),(6,-6.5,5.4),(6,-1,4.6),(-6,-1,4.6)]],.2,'copper_t','8fb3a2');[q.block(e-.15,e+.15,-1.6,-1.3,0,4.5,'paint_t',GREEN)for e in(-5.4,5.4)];q.put('garden-piano',0,-3,.06,160);q.put('central-speaker',[-4,4],[-2.4]*2,.06,180)
 s.put('statueBronze',0,-62,None,0,1.7,1.7,1.7);s.put('fountainBasin',0,20,None)
 for x,y in((-12,-90),(12,-90),(-13,-8),(13,-8),(-12,10),(12,10)):scatter(s,16,Pt(x,y).buffer(3.2),r,['flowerBedRed','flowerBedWhite','flowerBedPurple','flowerBedYellow'])
 E=S.polys(R_lawn(s));
def R_lawn(s):return Pt(0,0).buffer(1)
