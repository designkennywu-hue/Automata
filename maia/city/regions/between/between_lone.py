"""The fort on its spur with the long stair, and the single small things in the city."""
import math,numpy as np,shapely as sh
from shapely.geometry import Point as Pt,Polygon as PG,box
import between_sites as S
from between_lib import Site,arch,circle,door,solid_box,solid_round
from between_parts import *
def prepare(R):
 f=S.FF;R.holes+=[f.box(-38,38,-32,32),f.box(-5,5,-172,-24),S.Frame((2219,709),-3.8).box(-17,17,-14,14),Pt(-839.5,-586.3).buffer(12),S.Frame((788.3,-719.5),8).box(-7,7,-12,12)]
ST,SC='ashlar_t','cdbf9f'
def build(out,C,G,R):
 r=np.random.default_rng(301);fort(out,G,r);crack(out,G,R);weir(out,G,r);books(out,G,r);lanterns(out,G,r)
def fort(out,G,r):
 f=S.FF;s=Site(out,f.o,f.deg,None,G);level(s,-27,27,-21,21,'granite',lift=.1,low=-14);H=8.5
 for(a,b)in(((-30,-23.5),(30,-23.5)),((30,-23.5),(30,23.5)),((30,23.5),(-30,23.5)),((-30,23.5),(-30,-23.5))):
  a,b=np.array(a),np.array(b);L=np.hypot(*(b-a));g=box(0,-16,L,H)
  if a[1]==b[1]and a[1]<0:g=g.difference(arch(30,5,5.6).intersection(box(0,0,60,20)))
  else:
   for x in np.arange(8,L-6,8.):g=g.difference(box(x-.25,3.5,x+.25,5.3))
  s.panel(a,b,3.2,g,ST,SC)
  d=(b-a)/L;n=np.array([d[1],-d[0]])
  q=Site(out,s.P(*a),math.degrees(s.t+math.atan2(d[1],d[0])),s.z,G);q.block(0,L,-2.1,-1.5,H-.5,H+.9,ST,SC);battlement(q,0,L,-2.1,-1.5,H+.9,ST,SC,1.1)
  for x in np.arange(1.2,L,2.4):q.block(x-.25,x+.25,-2.05,-1.5,H-1.2,H-.5,ST,'b0a080',base=False)
  if not(a[1]==b[1]and a[1]<0):
   for x in np.arange(6,L-4,10.):q.block(x-1,x+1,-3.2,-1.5,-16,4.,ST,SC)
 for x in(-30,30):
  for y in(-23.5,23.5):
   s.lathe(x,y,[(6.6,-17),(5.4,2),(5.2,12),(5.9,13),(5.9,14)],ST,SC,18);s.lathe(x,y,[(5.2,13.2),(.01,13.3)],'granite',n=18)
   for a in range(9):c=a*math.pi/4.5;s.beam((x+5.55*math.cos(c),y+5.55*math.sin(c),14),(x+5.55*math.cos(c),y+5.55*math.sin(c),15.2),.7,1.5,ST,SC,base=True)
   if x*y>0:s.lathe(x,y,[(4.7,13.3),(4.7,16.5),(5.5,16.6),(.1,22)],'copper_t','8fb3a2',18);s.put('flagPole',x,y,21.5,0,1,.6,1)
 # gate house
 for x in(-5.2,5.2):s.block(x-2.2,x+2.2,-27.5,-21.5,-16,12.5,ST,SC);battlement(s,x-2.2,x+2.2,-27.5,-27,12.5,ST,SC,.7);battlement(s,x-2.2,x+2.2,-22,-21.5,12.5,ST,SC,.7)
 s.block(-3.2,3.2,-25.2,-21.9,6.6,11,ST,SC);battlement(s,-3.2,3.2,-25.2,-24.7,11,ST,SC,.7);s.word('SPUR FORT',0,-25.25,8.6,0,4.6,.7,'3a3026');s.put('wall-lamp',[-3.4,3.4],[-27.55]*2,3)
 # keep: a tall tower room with a stair of light
 k=Site(out,s.P(8,5),f.deg,s.z,G);w=14.;Hk=23.
 for i,((a,b),(c,d))in enumerate((((0,0),(w,0)),((w,0),(w,w)),((w,w),(0,w)),((0,w),(0,0)))):
  g=box(0,-3,w,Hk).difference(arch(7,3.4,4.6).intersection(box(0,0,20,20)))if i in(0,2)else box(0,-3,w,Hk)
  for z in(8,14.5):
   for x in(4,10):g=g.difference(arch(x,1.3,3.).intersection(box(0,0,20,20))if 0 else box(x-.55,z,x+.55,z+2.6))
  k.panel((a,b),(c,d),1.5,g,ST,SC);q=Site(out,k.P(a,b),math.degrees(k.t)+90*i,k.z,G);q.block(-.9,w+.9,-1.1,-.6,Hk-.4,Hk+.9,ST,SC);battlement(q,-.9,w+.9,-1.1,-.6,Hk+.9,ST,SC,.95)
  for x in(0,):q.block(-1.2,1.2,-1.2,1.2,-3,Hk+2.6,ST,SC);q.slab([[(-1.3,-1.3,Hk+2.6),(1.3,-1.3,Hk+2.6),(0,0,Hk+5.4)],[(1.3,-1.3,Hk+2.6),(1.3,1.3,Hk+2.6),(0,0,Hk+5.4)],[(1.3,1.3,Hk+2.6),(-1.3,1.3,Hk+2.6),(0,0,Hk+5.4)],[(-1.3,1.3,Hk+2.6),(-1.3,-1.3,Hk+2.6),(0,0,Hk+5.4)]],.15,'copper_t','8fb3a2')
 k.block(.7,w-.7,.7,w-.7,Hk-.5,Hk,'wood')
 for z in(6.5,13):
  for q in((.7,w-.7,.7,2.6),(.7,w-.7,w-2.6,w-.7),(.7,2.6,2.6,w-2.6),(w-2.6,w-.7,2.6,w-2.6)):k.block(*q,z-.25,z,'wood')
  for d in np.arange(3.6,w-2.6,2.05):k.put('railing',d,[2.65,w-2.65],z,0);k.put('railing',[2.65,w-2.65],d,z,90)
 k.put('exchange-pendant',7,7,9.5,0,1.5,1.5,1.5);k.beam((7,7,11.5),(7,7,Hk-.5),.05,.05,'iron');k.put('works-longtable',7,7,0,0,1.6,1,1.4);k.put('garden-shelf',[1.4,1.4],[4,10],0,90);k.put('suburbs-pew',[3.6,10.4],9.6,0,0);k.put('works-crates',12.2,2.6,0,0)
 # long room against the west wall
 h=Site(out,s.P(-18.5,-16),f.deg+90,s.z,G);nave(h,32,8.5,4.4,3.6,4.,ST,SC,trim='e9dcc0',roof='roofTile',win=(1.2,1.2,2.9),doors=((0,2),(0,5)),low=-2,butt=False)
 for x in np.arange(3,30,5.):h.put(['works-longtable','cafeLong','works-longtable'][int(x)%3],x,4.2,0,0);h.put(['garden-shelf','old-lockers','works-sacks','works-crates'][int(x)%4],x,7.6,0,0)
 # court
 s.put('old-well',-4,-4,0,20,1.3,1.3,1.3);s.put('benchStone',[2,-8,16],[-12,8,-12],0,[0,90,0]);s.put('lampIron',[-9,3,20,-9],[-14,-14,-6,14],0);tree(s,-5,11,0,1.1);tree(s,18,-14,2,.8);s.put('garden-readtable',[4,20],[-16,0],0);s.put('works-crates',[24,24],[14,17],0,90);s.put('flowerBedRed',[-4,-4],[7.4,14.6],0);s.put('exchange-pylon-banner',[-3.4,3.4],[-20.4]*2,0)
 # the long stair down the spur
 y=-27.5;z=s.g(0,y)if s.g(0,y)<0 else 0;n=max(1,round(-z/.17))
 yy=np.arange(-27.5,-166,-.32);gz=np.array([max(s.g(0,a),s.g(-2,a),s.g(2,a))for a in yy]);top=np.minimum.accumulate(np.maximum(gz+.12,0-.6*(-27.5-yy)))
 for a,zz in zip(yy,top):s.block(-2.2,2.2,a-.34,a,zz-1.1,zz,'granite')
 for i in range(0,len(yy)-18,18):
  a,b=yy[i],yy[i+18];za,zb=top[i],top[i+18]
  for e in(-2.5,2.5):s.beam((e,a,za+.25),(e,b,zb+.25),.5,1.6,ST,SC,base=True)
  if i%54==0:s.put('lampIron',[-3.2,3.2],[a,a],None);s.put('benchStone',-3.9,a-3,None,90)
  if i%36==18:tree(s,(5.6 if i%72==18 else-6),a,[0,3,1][i%3],.9)
def crack(out,G,R):
 """Turf behind the seam where the fort's ground meets the hill."""
 import pickle;b=pickle.load(open('maia/whole/net.pkl','rb'))['fort'].exterior;f=S.FF
 for d in np.arange(0,b.length,4.):
  p,q=b.interpolate(d),b.interpolate(d+4);s=Site(out,(p.x,p.y),0,0.,G);h=min(float(G(p.x,p.y)),float(G(q.x,q.y)));s.beam((0,0,float(G(p.x,p.y))-1.4),(q.x-p.x,q.y-p.y,float(G(q.x,q.y))-1.4),2.4,2.7,'grass','ffffff',base=True)
def weir(out,G,r):
 """An old pump house, now open: brick, arched windows, two green pumps."""
 s=Site(out,S.Frame((2219,709),-3.8)(-8,-5),-3.8,None,G);level(s,0,16,0,10,'slab',lift=.25);nave(s,16,10,5.2,3.4,4,'brick_t','94604c',trim='e8d2b4',win=(1.9,1.1,3.2),doors=((0,1),(1,2)),ends=(None,3.2));s.word('WEIR HOUSE',8,-.95,4.55,0,6,.5,'f1e6cc')
 s.put('works-pump',[4,7,10,13],7.5,0,0,1.6,1.6,1.6);s.put('works-vat',2.8,3.4,0,0,.3,.33,.3);s.put('works-bench',12,2,0,0);s.put('works-wallpipe',[5,9],9.6,0,0,1,.55,1);s.put('works-stack-a',-2.4,5,None,0,.55,.5,.55);solid_round(out,*s.P(-2.4,5),1.,s.z-1,s.z+14,'96664f',.7)
 for x in(-5,4,12,21):s.put('benchPark',x,-4.6,None,0);s.put('flowerBedPurple',x+2.6,-5,None);tree(s,x,14.5,[2,1][x%2],.9)
 s.put('lampIron',[-6,22],[-4,-4],None);s.put('garden-lockgate',8,16.5,None,0,.6,.8,.6)
def books(out,G,r):
 """The booksellers' arch: four piers, four arches, tables of books in the shade."""
 o=(-839.5,-586.3);s=Site(out,o,-23.5,None,G);level(s,-6.6,6.6,-6.6,6.6,'granite',lift=.08);c='d8cdb8'
 for(a,b)in(((-6,-6),(6,-6)),((6,-6),(6,6)),((6,6),(-6,6)),((-6,6),(-6,-6))):s.panel(a,b,1.9,box(-.9,-2,12.9,9).difference(arch(6,5.6,6.6).intersection(box(0,0,20,20))),ST,c);s.panel(a,b,2.3,box(-1.1,6.9,13.1,7.3),ST,'e9dcc0')
 s.prism(box(-7.5,-7.5,7.5,7.5),9,9.6,ST,'e9dcc0');s.prism(box(-6.4,-6.4,6.4,6.4),9.6,11.2,ST,c)
 for i,a in enumerate((0,90,180,270)):q=Site(out,o,-23.5+a,s.z,G);q.word('BOOKSELLERS ARCH',0,-7.55,9.3,0,9.5,.42,'3a3026');q.put('wall-lamp',[-4.6,4.6],[-7.]*2,2.9);q.put('tableBooks',[-4,4],[-8.6]*2,None,0)
 s.put('tableBooks',[-2.6,2.6,-2.6,2.6],[-2.4,-2.4,2.4,2.4],0,[0,0,180,180]);s.put('garden-shelf',[-4.6,4.6],[0,0],0,[90,-90]);s.put('exchange-pendant',0,0,6.4,0,1,1,1);s.beam((0,0,8),(0,0,9),.04,.04,'iron')
 for a in range(4):x,y=11*math.cos(a*1.57+.78),11*math.sin(a*1.57+.78);s.put('planterTree',x,y,None);s.put('benchStone',x*.95,y*.55,None,90)
def lanterns(out,G,r):
 """The lantern canopy: a folded copper roof on slim columns, hung with paper lights."""
 s=Site(out,(788.3,-719.5),8,None,G);level(s,-4.4,4.4,-8.8,8.8,'granite',lift=.06)
 for y in(-7.5,-2.5,2.5,7.5):
  for x in(-3.6,3.6):s.lathe(x,y,[(.34,-1),(.34,.5),(.16,.7),(.13,7.4)],'paint_t','7c1f22',10);s.beam((x,y,6.2),(x*.25,y,9.6),.14,.18,'paint_t','7c1f22');s.beam((x,y,6.),(x*1.5,y,8.6),.14,.18,'paint_t','7c1f22')
 Y=np.linspace(-9.4,9.4,7)
 for i,(a,b)in enumerate(zip(Y[:-1],Y[1:])):
  za,zb=(0,.9)if i%2==0 else(.9,0);s.slab([[(-5.6,a,8.7+za),(0,a,10.4+za),(0,b,10.4+zb),(-5.6,b,8.7+zb)][::-1],[(0,a,10.4+za),(5.6,a,8.7+za),(5.6,b,8.7+zb),(0,b,10.4+zb)][::-1]],.16,'copper_t','8fb3a2')
 for x in np.arange(-4.5,4.6,1.5):
  for y in np.arange(-8.4,8.5,1.7):z=r.uniform(5.2,7.4);s.put('central-lantern',x,y,z,r.uniform(0,90),.9,.9,.9,tint=['e25b3a','f0c27a','f4e6c8','d98f6c'][int(r.integers(4))]);s.beam((x,y,z),(x,y,9.6+.15*(4-abs(x))),.015,.015,'iron')
 s.put('benchStone',[-2.6,2.6,-2.6,2.6],[-5,-5,5,5],0,[90,-90,90,-90]);s.put('planterBowl',0,[-7.6,7.6],0)
