"""The Meridian: a glass-roofed street of shops, a domed crossing, forecourt, market garden and parking deck."""
import math,numpy as np,shapely as sh
from shapely.geometry import Point as Pt,Polygon as PG,box
import between_sites as S
from between_lib import Site,arch,circle,door,solid_box,solid_round
from between_parts import *
def prepare(R):
 f=S.MF;R.clear(f.box(-12,402,-9.5,9.5));R.clear(f.box(94,113,-118,42));R.clear(f.box(113,198,-118,-24));R.clear(f.box(112,243,30,112));R.clear(f.box(-85,-12,-50,50));R.clear(f.box(392,428,-66,28))
def build(out,C,G,R):
 f=S.MF;s=Site(out,f.o,f.deg,float(G(*f.o)),G);r=np.random.default_rng(81);g=s.g
 W=[b for b in R.buildings if str(b.get('name','')).startswith('GALLERY')];loc=[(f.inv(b['p'].centroid.coords[0]),b)for b in W];T_=[]
 for x0,x1 in((-4,97),(111,187),(203,297),(311,394)): # the vault over each stretch sits on the shops either side
  q=[b['top']for c,b in loc if x0-1<c[0]<x1+1];zs=(max(q)if q else s.z+16)-s.z+.5;T_.append(zs);vault(s,x0,x1,9.6,zs,6.8,bay=6,name='MERIDIAN',ends=(1,1))
  for c,b in loc:
   if x0-1<c[0]<x1+1:x_0,_,x_1,_=sh.transform(b['p'],lambda a:f.inv(a)).bounds;e=1 if c[1]>0 else-1;s.block(x_0,x_1,min(e*9.1,e*9.7),max(e*9.1,e*9.7),b['top']-s.z-.3,zs+.1,'stone_t','e9dcc0')
  for x in np.arange(x0+8,x1-4,12.):
   z=zs+5.5;s.put('exchange-pendant',x,0,zs-.5,0,1.5,1.5,1.5);s.beam((x,0,zs+1.5),(x,0,zs+6.3),.04,.04,'iron')
 for i,x in enumerate((48,150,250,352)): # bridges between the upper floors
  z=g(x,0)+5.6;s.block(x-1.8,x+1.8,-9.2,9.2,z-.3,z,'stone_t','e9dcc0');s.beam((x-1.7,-9,z-.45),(x-1.7,9,z-.45),.25,.4,'paint_t',GREEN);s.beam((x+1.7,-9,z-.45),(x+1.7,9,z-.45),.25,.4,'paint_t',GREEN)
  for e in(-1.7,1.7):s.put('railing',[x+e]*8,np.arange(-7.5,8,2.1),z,90);s.block(x+e-.04,x+e+.04,-9,9,z,z+1.05,None,'484b4f')
  s.put('exchange-clock-blade',x,0,z-1.6,0);s.put('planterTrough',[x-.9,x+.9],[3,-3],z,90)
 # floor: marble with dark bands and a star under the dome
 p=f.box(-12,402,-9,9);s.drape(box(-12,-9,402,9),'marble',lift=.03,step=6)
 for y in(-5.2,5.2):s.drape(box(-12,y-.18,402,y+.18),'graniteDark',lift=.05,step=6)
 for x in np.arange(-8,400,12.):s.drape(box(x-.18,-9,x+.18,9),'graniteDark',lift=.05,step=6)
 N=['exchange-sofa','planterTree','central-hallBench','garden-palmlow','exchange-kiosk','benchRound','planterTree','central-kiosk','exchange-bed-long','garden-kiosk']
 for i,x in enumerate(np.arange(4,392,9.)):
  if 92<x<116 or 184<x<206 or 294<x<314 or min(abs(x-c)for c in(48,150,250,352))<2.5:continue
  n=N[i%10];s.put(n,x,0,None,90*(i%2)if'bed'not in n else 0);s.put(['benchModern','planterBowl','cafeBentwood','aBoard'][i%4],x+4,[-3.4,3.4][i%2],None,90)
 # portals at both ends
 for x,e in((-11,-1),(401,1)):
  h=max(g(x,y)for y in(-12,12));z0=min(g(x,y)for y in(-12,12))-1.5;H=h+17;w=PG([(-12,z0),(12,z0),(12,H-4),(0,H),(-12,H-4)]).difference(box(-5.5,z0-1,5.5,h+6)).difference(Pt(0,h+6).buffer(5.5,32)).difference(box(-10,z0-1,-7.4,h+5)).difference(box(7.4,z0-1,10,h+5));s.panel((x,0),(x,1),1.3,w,'ashlar_t','f6e6c8')
  s.word('THE MERIDIAN',x+e*.75,0,h+13.3-.4,90*e,11.5,1.15,'3a3026');s.put('exchange-clock',x+e*.66,0,h+12.1-.3,90*e,.0001,.0001,.0001)
  for y in(-12,12):s.block(x-1.,x+1.,y-1,y+1,z0,H-3,'stone_t','fff6e4');s.put('exchange-urn',x,y,H-3,0);s.put('exchange-lamp-five',x+e*6,y,None,0)
 # the crossing
 zc=max(T_)+1.;k=min(T_);
 for a in range(8):
  c=math.radians(22.5+45*a);x,y=195+9.9*math.cos(c),9.9*math.sin(c);q=g(x,y);s.lathe(x,y,[(.95,q-1),(.95,q+.8),(.6,q+1.),(.52,zc-1.6),(.9,zc-1),(.9,zc-.5)],'stone_t','f2ead8',16);s.put('wall-lamp',x,y,q+4,a*45)
 dome(s,195,0,10.6,zc,8.);h=g(195,0)
 s.put('fountainTiered',195,0,None,0,1.7,1.7,1.7);s.put('benchRound',[195+7*math.cos(a)for a in(.8,2.4,3.9,5.5)],[7*math.sin(a)for a in(.8,2.4,3.9,5.5)],None)
 # cross streets
 for x in(104,304):
  s.drape(box(x-6.5,-23,x+6.5,23),'granite',lift=.035,step=6)
  for y in(-17,17):s.put('planterTree',x-3.4,y,None);s.put('benchStone',x+3.5,y,None,90);s.put('lampGlobes',x+4,y*.7,None)
 s.drape(box(189,-23,201,-8),'granite',lift=.035,step=6);s.drape(box(189,8,201,40),'granite',lift=.035,step=6)
 forecourt(s,r);garden(s,r);rear(s,r);q=Site(out,f(114,34),f.deg,None,G);level(q,0,126,0,76,'concrete');deck(q,0,126,0,76,4,out,G,r,'MERIDIAN PARKING')
 for x in(0,126): # drives up to the floor
  e=-1 if x==0 else 1
  for y in(13,):g0=q.g(x+e*14,y);q.ramp(min(x,x+e*14),max(x,x+e*14),y-4,y+4,g0 if e<0 else 0,0 if e<0 else g0,'concrete',.3)
def forecourt(s,r):
 """West: a long pool, palms, flags and a cafe terrace."""
 m=pool(s,-62,-26,-5,5)
 for x in np.arange(-58,-28,5.):s.put('fountainBasin',x,0,m+.1,90,.7,1.,.7)
 for x in np.arange(-78,-14,8.):
  for y in(-11,11):s.put('garden-palmtall',x,y,None,x*9);s.put('treeGrate',x,y,None)
  s.put('benchStone',x+4,-8.5,None,180);s.put('benchStone',x+4,8.5,None,0)
 for x in np.arange(-74,-18,11.):s.put('lampGlobes',x,-15,None);s.put('lampGlobes',x,15,None)
 for y in np.arange(-46,-20,6.5):
  for x in np.arange(-70,-18,7.):s.put(['cafeMetal','cafeFolding','cafeBentwood'][int(r.integers(3))],x,y,None,r.uniform(0,360));s.put(['parasolSquare','parasolRound'][int(y)%2],x+.2,y+.2,None,0,tint=['2e5d52','d9a22e','8a3a32'][int(x)%3])
 for y in(22,34,46):[bed(s,x,x+13,y-4,y+4,r,tree=['treeCherry1','treeDogwood','treeCherry2'][int(x+y)%3])for x in(-74,-54,-34)]
 s.put('flagPole',[-82]*5,[-16,-8,0,8,16],None);s.put('exchange-tall-sign',-80,24,None,90)
def garden(s,r):
 """South: the kitchen market under trees, with long tables."""
 n=['cartFood','stallFruit','central-foodTent','stallBread','cartFood','stallFlowers','central-foodTent','stallVegetables','stallCloth']
 for i,x in enumerate(np.arange(118,196,8.6)):
  for j,y in enumerate((-32,-58,-84)):s.put(n[(i+j*2)%9],x,y,None,180 if j%2 else 0)
  for y in(-41,-47,-67,-74):s.put('cafeLong',x,y,None,90)
  s.put(['treePlane1','treeZelkova1','treePlane2'][i%3],x+4.3,-44,None,i*50);s.put('treeZelkova2',x+4.3,-70.5,None,i*80)
  if i<8:s.put('stringLights10',x+4.3,[-44,-70.5][i%2],s.g(x+4,-50)+4.6,0)
 for y in np.arange(-30,-95,-12.):s.put('lampIron',114,y,None,90);s.put('bikeRackFull',100.5,y,None,90)
 s.put('garden-bandstand',150,-99,None);s.put('suburbs-deckChairs',[136,141,159,164],[-94]*4,None,180)
def rear(s,r):
 """East: a small square with a round garden."""
 s.put('exchange-grandwater',411,-14,None)
 for i,a in enumerate(np.arange(0,6.2,.52)):x,y=411+12.5*math.cos(a),-14+12.5*math.sin(a);s.put('treeGinkgo%d'%(i%3+1),x,y,None,i*40);s.put('treeGrate',x,y,None)
 for y in(-55,-45,16,24):s.put('planterStone',[402,411,420],y,None);s.put('benchModern',[406,416],y,None)
