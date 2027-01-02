"""The hospital: a glass winter garden between pale ward blocks, bridges, healing gardens, ambulance bay, helipad."""
import math,numpy as np,shapely as sh
from shapely.geometry import Point as Pt,Polygon as PG,box
import between_sites as S
from between_lib import Site,arch,circle,door,solid_box,solid_round
from between_parts import *
def prepare(R):f=S.HF;R.clear(f.box(67,129,10,118));R.clear(f.box(8,190,4,45.5));R.clear(f.box(38,188,-90,-4));R.clear(f.box(200,326,4,19.5));R.clear(f.box(30.5,49.5,46,118));R.clear(f.box(146.5,165.5,46,118));R.clear(f.box(75,185,173,246))
def build(out,C,G,R):
 f=S.HF;s=Site(out,f.o,f.deg,float(G(*f.o)),G);r=np.random.default_rng(91);g=s.g;top=lambda n:find(R,n)['top']-s.z
 hall(Site(out,f(70,48),f.deg,None,G),out,G,r);links(s,top);court(s,r,31,49,46,116,0);court(s,r,147,165,46,116,1);front(s,r);urgent(s,r,out,G,top);car=Site(out,f(78,178),f.deg,None,G);level(car,0,104,0,62,'concrete');deck(car,0,104,0,62,3,out,G,r,'HOSPITAL PARKING')
 g0=car.g(-10,12);car.ramp(-12,0,8,16,g0,0,'concrete',.3);g1=car.g(114,12);car.ramp(104,114,8,16,0,g1,'concrete',.3);boiler(s,r,out,G)
def hall(s,out,G,r):
 """The winter garden: reception, palms, beds of flowers, galleries."""
 L=56.;W=50.;level(s,0,L,0,W,'marble',tint='e9e2d2');H=9.
 for x in np.arange(0,L+.1,7.):
  for y in(0,W):s.block(x-.4,x+.4,y-.4,y+.4,-3,H,'ashlar_t','f4f2ea')
 mid=[box(x+.4,-4,x+6.6,7.6)for x in(21,28)];fr=box(0,-3,L,H)
 for y,e in((0,-1),(W,1)): # front and back: glass with wide gates
  for i in range(8):
   x=i*7.
   if i in(3,4):s.block(x+.4,x+6.6,y-.12,y+.12,7.4,H,'frosted');continue
   s.block(x+.4,x+6.6,y-.12,y+.12,-3,.9,'ashlar_t','f4f2ea');s.block(x+.4,x+6.6,y-.06,y+.06,.9,H,'glass')
   for k in(2.,4.,):s.block(x+.4+k-.05,x+.4+k+.05,y-.14,y+.14,.9,H,'paintW',base=False)
   s.block(x+.4,x+6.6,y-.13,y+.13,4.3,4.5,'paintW',base=False)
  s.block(-.4,L+.4,y-.45,y+.45,H,H+.8,'ashlar_t','f4f2ea')
 for x in(0,L):
  s.panel((x,0),(x,W),.5,box(0,-3,W,H).difference(box(28,-4,36,4)).difference(box(8,1.2,14,7)).difference(box(17,1.2,23,7)).difference(box(40,1.2,46,7)),'ashlar_t','f4f2ea')
  for a,b in((8,14),(17,23),(40,46)):s.block(x-.05,x+.05,a,b,1.2,7,'glass')
 q=Site(out,s.P(L/2,0),math.degrees(s.t)+90,s.z,G);vault(q,0,W,L/2+.3,H+.6,9.5,bay=6.25,n=16,open_=2,tint='5f7f78',name='HOSPITAL OF MAIA')
 for x in(-.35+0,):pass
 s.block(20,36,-7.5,-.3,4.9,5.3,'paint_t','2e5d52');[s.block(x-.15,x+.15,-7.2,-6.9,-3,4.9,'paintW')for x in(21,28,35)];s.word('WINTER GARDEN',28,-7.55,5.1-.0+.05,0,11,.34,'f1e6cc')
 # gallery along both sides
 for a,b in((.3,5.),(L-5.,L-.3)):
  s.block(a,b,.3,W-.3,4.6,4.9,'concretePale');e=b if a<1 else a
  for y in np.arange(1.4,W-1,2.05):s.put('railing-modern',e,y,4.9,90)
  s.block(e-.04,e+.04,.3,W-.3,4.9,5.95,None,'a5aea2')
  for y in np.arange(4,W,7.):s.block(e-.15,e+.15,y-.15,y+.15,0,4.6,'paintW');s.put('benchModern',(a+b)/2,y+2,4.9,90);s.put('planterBowl',(a+b)/2,y-1.3,4.9)
 s.put('between-escalator',9,31,0,180,1,4.9/4.5,1);s.slab([[(9.5,31,0),(8.5,31,0),(8.5,22.1,4.85),(9.5,22.1,4.85)]],.35,None,'857b72');s.block(4.8,9.6,20.1,22.2,4.6,4.9,'concretePale')
 s.put('exchange-reception',28,37,0,0,1.4,1,1.);s.put('works-shelves'if 0 else'garden-shelf',[24,26,28,30,32],39.5,0,0);s.put('central-board',28,39.8,4.,0);s.block(22,34,39.9,40.2,0,7,'wood');s.put('exchange-clock',28,39.7,7.,0,.8,.8,.8)
 for x in(15,41):
  for y in(8,17,28,42):
   s.block(x-3.2,x+3.2,y-2.6,y+2.6,0,.55,'stone_t','e9dcc0');s.block(x-2.9,x+2.9,y-2.3,y+2.3,.5,.6,'soil',base=False);s.put(['garden-palmtall','garden-palmmid','garden-banana','garden-palmtall'][(x+y)%4],x,y,.55,x*y);r_=['garden-palmlow','shrubFern','coverFern','garden-orchids','flowerAzalea','flowerHydrangea']
   for k in range(9):s.put(r_[int(r.integers(6))],x+r.uniform(-2.6,2.6),y+r.uniform(-2,2),.55,r.uniform(0,360),*(3*[.7]))
   for e,a in((-3.9,-90),(3.9,90)):s.put('benchModern',x+e,y,0,a)
 for x,y in((23,7),(33,7),(23,13),(33,13),(28,22),(22,28),(34,28)):s.put('exchange-sofa',x,y,0,x*13%360)
 for x,y in((28,10),(28,28)):s.put('south-table',x,y,0)
 s.put('garden-piano',34,20,0,200);s.put('between-bed',[20,36],[43,44],0,[20,-60]);s.put('fountainTiered',28,16,0);s.put('cafeBentwood',[46,50,48],[20,23,37],0,[0,40,90]);s.put('works-counter',51,30,0,-90)
 for x in(18,28,38):
  for y in(10,26,42):z=H+6;s.put('garden-pendant',x,y,z,0,2,2,2);s.beam((x,y,z+2),(x,y,z+4),.03,.03,'iron')
def links(s,top):
 """Glazed bridges from block to block at second-floor height, flat deck on slim legs."""
 def run(x0,x1,y,z):
  n=max(1,round((x1-x0)/3));w=(x1-x0)/n
  for i in range(n):s.put('between-linkbay',x0+w*(i+.5),y,z,0,w/3,1,1)
  s.block(x0,x1,y-1.75,y+1.75,z-.3,z,'concretePale');s.block(x0,x1,y-1.8,y+1.8,z+2.9,z+3.15,'paint_t','5f7f78')
  for e in(-1.72,1.72):s.block(x0,x1,y+e-.03,y+e+.03,z,z+2.9,None,'a5aea2')
  for x in np.arange(x0+6,x1-3,9.):
   if 186<x<206 or 322<x<340:continue
   s.beam((x,y-1,s.g(x,y)-.5),(x,y-1.2,z-.3),.3,.3,'paintW',base=True);s.beam((x,y+1,s.g(x,y)-.5),(x,y+1.2,z-.3),.3,.3,'paintW',base=True)
 z=s.g(150,100)+8.2;run(29.9,50.1,106,z);run(65.9,130.1,106,z);run(145.9,166.1,106,z);run(181.9,216.2,90,z);z2=s.g(262,90)+11.5;run(245.9,284.1,88,z2);run(300.9,346.1,70,z2+1)
 for x0,x1,y in((34,68,40.8),(128,166,40.8)): # covered walks on the ground
  for x in np.arange(x0+2,x1,4.):s.put('between-walkbay',x,y,None,0);h=s.g(x,y);s.block(x-2,x+2,y-1.5,y+1.5,h+2.9,h+3.05,None,'e0dfda')
 for y in np.arange(-82,-4,4.):s.put('between-walkbay',36.5,y,None,90)
def court(s,r,x0,x1,y0,y1,k):
 """A healing garden: a winding path, water, beds, seats under trees."""
 m=(x0+x1)/2
 p=[(m+3.2*math.sin(y/7.),y)for y in np.arange(y0,y1+1,2.)];s.drape(sh.LineString(p).buffer(1.3),'slab'if k else'brickRed',lift=.045,step=4)
 for i,y in enumerate(np.arange(y0+6,y1-4,8.)):
  e=-1 if math.sin(y/7.)>0 else 1;x=m+e*4.6;s.put(['treeCherry1','treeMapleSmall','treeBirch','treeDogwood','treeCrape','treeOlive','garden-willow'][(i+k*3)%7],x,y,None,i*70);s.put('benchPark',m+3.2*math.sin((y+3)/7.)+e*2.1,y+3,None,90*e*-1)
  for _ in range(9):s.put(['flowerBedPurple','flowerHydrangea','shrubFern','flowerBedMeadow','grassBlue','flowerRose','shrubPurple'][int(r.integers(7))],x+r.uniform(-2.3,2.3),y+r.uniform(-3,3),None,r.uniform(0,360))
  s.put('lampLane',m-3.2*math.sin(y/7.)*.5-e*3,y-3,None)
 pool(s,m-5,m+1,y0+30,y0+38);s.put('garden-lilies',[m-3.4,m-.8],[y0+33,y0+35.5],s.g(m-2,y0+34)+.35);s.put('garden-birdbath',m+4,y0+34,None);s.put('fountainBasin'if k else'statueBronze',m+4,y0+42,None)
def front(s,r):
 """The forecourt: an avenue of planes up to the winter garden, a round fountain, cabs and buses."""
 s.put('exchange-grandwater',99,-40,None);s.drape(Pt(99,-40).buffer(14),'granite',lift=.05,step=5)
 for y in(-80,-68,-56,-24,-12):
  for x in(84,92,106,114):s.put('treePlane%d'%(1+int(x+y)%3),x,y,None,x+y);s.put('treeGrate',x,y,None)
  s.put('benchStone',[88,110],[y+5]*2,None,[90,-90]);s.put('lampGlobes',[80,118],y+6,None)
 for a in np.arange(0,6.2,.785):s.put('benchRound'if 0 else'benchPark',99+10.5*math.cos(a),-40+10.5*math.sin(a),None,math.degrees(a)+90)
 for x0 in(44,61,125,140,160,173):
  for y in(-83,-57,-31):bed(s,x0,x0+11,y,y+9,r,mix=[('flowerBedRed','flowerBedWhite'),('flowerBedPurple','flowerBedMeadow'),('flowerBedYellow','flowerBedWhite')][int(x0+y)%3],tree=['treeCherry2','treeMapleSmall','treeDogwood'][int(x0*y)%3])
  for y in(-64,-38,-12):s.put('benchModern',x0+5,y-1,None,0);s.put('lampModern',x0-3,y-2,None,90)
 s.put('flagPole',[90,99,108],[-88]*3,None);s.put('exchange-pylon-banner',[80,118],[-87]*2,None,0)
 for x in(50,58,66,136,144,152):s.put('carTaxi',x,12,None,90)
 s.put('central-busShell',[30,166],[14,14],None,0);s.put('infoPillar',[72,126],[30,30],None);s.put('planterTree',[78,88,110,120],[36]*4,None);s.put('bikeRackFull',[20,24,150,156],[24]*4,None)
 for x in(80,118):s.put('treeZelkova1',x,24,None,x)
 s.put('sign-tall'if 0 else'exchange-tall-sign',40,8,None,0)
def urgent(s,r,out,G,top):
 """Ambulance bay under a deep red canopy, and the helipad on the tower."""
 h=max(s.g(x,8)for x in(230,262,296))+4.9;s.block(228,298,5.5,20.4,h,h+.7,'sheet_t','a8322c');s.block(227.8,298.2,5.3,5.6,h-.15,h+.9,'paintW')
 for x in np.arange(232,298,12.):
  for y in(7,):g=s.g(x,y);s.block(x-.3,x+.3,y-.3,y+.3,g-1,h,'paintW');s.block(x-.5,x+.5,y-.5,y+.5,g-1,g+.9,'hazard')
  s.put('suburbs-tubeLight',x+5,12,h-.05);s.put('between-ambulance',x+4.5,13,None,180 if x<280 else 0);s.put('between-bed',x+9.6,17.8,None,r.uniform(-40,40))
 s.word('EMERGENCY',263,5.25,h+.37,0,17,.62,'f4f2ec');s.put('between-ambulance',[212,220],[13,13],None,90)
 for x in(310,318):s.put('treeZelkova2',x,12,None,x);s.put('benchModern',x-3,14,None,0)
 z=top('TOWER')+4.;x,y=231,86
 s.lathe(x,y,[(9,z-.8),(12.5,z-.4),(12.5,z),(.01,z+.01)],'concrete',n=32)
 for a in np.arange(0,6.2,math.pi/4):s.beam((x+9*math.cos(a),y+9*math.sin(a),z-.5),(x+6*math.cos(a),y+6*math.sin(a),z-4.4),.35,.35,'paintW',base=True)
 a=np.linspace(0,2*math.pi,41);c=np.c_[np.cos(a),np.sin(a)];ring=PG(c*10.2).difference(PG(c*9.7));s.prism(sh.affinity.translate(ring,x,y),z+.02,z+.05,'paintW',base=False)
 for q in((x-3.2,x-2.3,y-4,y+4),(x+2.3,x+3.2,y-4,y+4),(x-2.3,x+2.3,y-.5,y+.5)):s.block(*q,z+.02,z+.05,'paint_t','f4f2ec',base=False)
 s.put('between-heli',x,y,z+.05,30);s.block(x-9.3,x-7.,y-19,y-10,z-4,z-.4,'paintW');solid_box(out,G,*s.P(x,y),s.t,1.3,3.5,s.z+z+.3,s.z+z+2.8,'e0dfda')
 for k in range(16):b=k*math.pi/8;s.put('suburbs-yardLamp',x+12.2*math.cos(b),y+12.2*math.sin(b),z,0,.5,.3,.5)
def boiler(s,r,out,G):
 q=s.P(60,198);z=float(G(*q));out.put('works-stack-a',*q,z-.1,0,1,1.2,1);solid_round(out,*q,2.1,z-1,z+36,'96664f',1.4)
 for i,x in enumerate(np.arange(14,70,9.)):s.put(['works-bullet','between-relay','lorry','binWheelie','works-drums','works-silo','vanPanel'][i%7],x,184+(i%2)*6,None,[0,0,90,0,0,0,90][i%7])
