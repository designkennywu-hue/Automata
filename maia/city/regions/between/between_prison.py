"""The prison: an outer wall with towers, a gatehouse, four long cell blocks round a watch hall, yards."""
import math,numpy as np,shapely as sh
from shapely.geometry import Point as Pt,Polygon as PG,box,LineString as LS
import between_sites as S
from between_lib import Site,arch,circle,door,solid_box,solid_round
from between_parts import *
def prepare(R):f=S.PF;R.clear(f.box(-74,74,-62,62));R.clear(R.pieces[R.site['prison'][0]]['b'].boundary.buffer(20))
GREY,DK='a19f99','857b72'
def build(out,C,G,R):
 f=S.PF;s=Site(out,f.o,f.deg,float(G(*f.o)),G);r=np.random.default_rng(111);b=R.pieces[R.site['prison'][0]]['b'];gate=sh.LineString([f(*S.GATE),f(S.GATE[0],S.GATE[1]-60)]);w=sh.geometry.polygon.orient(b.buffer(-13,join_style='mitre')).exterior;wall(out,G,w,gate);gatehouse(out,G,f,w,gate)
 i=sh.geometry.polygon.orient(b.buffer(-24,join_style='mitre')).exterior
 for d in np.arange(0,i.length,2.03): # inner fence
  p,q=i.interpolate(d),i.interpolate(d+2);m=Pt((p.x+q.x)/2,(p.y+q.y)/2)
  if m.distance(gate)>6:out.put('fence-chain',m.x,m.y,float(G(m.x,m.y))-.03,math.atan2(q.y-p.y,q.x-p.x),1,1.7,1)
 star(s,out,G,r);yards(s,out,G,r)
def wall(out,G,w,gate):
 V=np.array(w.coords)[:-1]
 for a,b in zip(V,np.roll(V,-1,0)):
  L=np.hypot(*(b-a));n=max(1,round(L/6.));d=(b-a)/L
  for i in range(n):
   p,q=a+d*L*i/n,a+d*L*(i+1)/n
   if LS([p,q]).distance(gate)<7.5:continue
   s=Site(out,p,math.degrees(math.atan2(d[1],d[0])),float(G(*((p+q)/2))),G);l=L/n;s.block(-.05,l+.05,-.3,.3,-2,6.6,'concrete');s.block(-.06,l+.06,-.5,.5,6.6,6.95,'concretePale');s.block(-.25,.25,-.55,.55,-2,6.6,'concrete');s.put('between-razor',[l/4,l*3/4],[0,0],6.95,0)
 for p in V:tower(out,G,p)
 for a,b in zip(V,np.roll(V,-1,0)):
  if np.hypot(*(b-a))>260:tower(out,G,(a+b)/2+np.array([-(b-a)[1],(b-a)[0]])/np.hypot(*(b-a))*1.5)
def tower(out,G,p):
 if 1:
  s=Site(out,p,30,float(G(*p)),G);s.lathe(0,0,[(2.1,-2),(1.9,9.5),(3.4,11),(3.4,11.9)],'concrete',n=8);s.lathe(0,0,[(3.2,11.9),(3.2,13.8)],'glass',n=8);s.lathe(0,0,[(3.9,13.8),(3.9,14.1),(.1,15.9)],'sheet_t','4d5358',n=8)
  for a in range(8):c=a*math.pi/4;s.beam((3.25*math.cos(c),3.25*math.sin(c),11.9),(3.25*math.cos(c),3.25*math.sin(c),13.8),.16,.16,'iron')
  s.put('central-flood',0,0,15.,20);s.put('roof-aerial',0,0,15.5)
def gatehouse(out,G,f,w,gate):
 """Two square towers, a tall gate you can drive through, and a second gate behind it."""
 p=gate.intersection(w);p=np.array(p.coords[0]if p.geom_type=='Point'else sh.get_parts(p)[0].coords[0]);s=Site(out,p,f.deg,None,G);level(s,-9,9,-8,12,'concrete',lift=.02)
 s.panel((-9,-4),(9,-4),2.,box(0,-3,18,10).difference(arch(9,4.6,5.4).intersection(box(0,0,20,20))),'stone_t',GREY);s.panel((-9,10),(9,10),1.4,box(0,-3,18,9).difference(box(6.4,0,11.6,4.8)),'stone_t',GREY)
 for x in(-8.3,8.3):s.block(x-.7,x+.7,-4,10,-3,9,'stone_t',GREY)
 s.block(-9,9,-4,10,9,9.4,'concrete')
 for x in(-9.5,9.5):s.block(x-2.8,x+2.8,-7,-1,-4,14,'stone_t',GREY);s.block(x-3.1,x+3.1,-7.3,-.7,12.4,12.9,'concretePale');battlement(s,x-3.,x+3.,-7.2,-6.6,14);battlement(s,x-3.,x+3.,-1.4,-.8,14);battlement(s,-7.2,-.8,x-3.1,x-2.5,14,axis='y');battlement(s,-7.2,-.8,x+2.5,x+3.1,14,axis='y');s.block(x-.25,x+.25,-7.06,-6.9,4,7,'glass');s.block(x-.25,x+.25,-7.06,-6.9,8.5,11,'glass')
 battlement(s,-6.5,6.5,-5.1,-4.5,10);s.word('MAIA PRISON',0,-5.05,7.9,0,9.5,.95,'2a2a2c');s.put('exchange-clock',0,-5.05,6.3+.0,0,.0001,.0001,.0001)
 for x in(-7,7):s.put('wall-lamp',x*.5,-5.1,3.2,0)
 s.put('works-barrier',3.4,-9,None,0);s.put('works-hut',-5,-11,None,90);s.put('meterTicket'if 0 else'garden-notice',6,-10,None,0)
 for x in(-6.8,6.8):s.put('benchModern',x,4,0,90 if x<0 else -90);s.put('suburbs-tubeLight',x*.5,[1,7],8.9)
def star(s,out,G,r):
 """A round watch hall with four cell wings; two of them can be flown through end to end."""
 q=Site(out,s.o,s.t*180/math.pi,None,G);level(q,-70,70,-10,10,'concrete',lift=.1,low=-6);z=q.z
 for(deg,L,inside)in((0,54,1),(180,54,1)):
  w=Site(out,q.P(0,0),q.t*180/math.pi+deg,z,G);cells(w,13.,13.+L,out,r)
 v=Site(out,q.P(0,0),q.t*180/math.pi+90,z,G);v.block(-58,-12,-9,9,-6,-.02,'concrete');v.block(12,58,-9,9,-6,-.02,'concrete')
 for a,b in((13,57),(-57,-13)): # shut wings
  v.block(a,b,-7.5,7.5,-2,12,'brick_t','7a4a3e');v.slab([[(a-.5,-8.2,11.6),(b+.5,-8.2,11.6),(b+.5,0,15),(a-.5,0,15)],[(a-.5,0,15),(b+.5,0,15),(b+.5,8.2,11.6),(a-.5,8.2,11.6)]],.25,'roofSlate')
  for x in np.arange(a+2,b-1,3.2):
   for h in(1.9,5.3,8.7):
    for e in(-1,1):v.block(x-.55,x+.55,min(e*7.45,e*7.6),max(e*7.45,e*7.6),h,h+1.1,'glass');v.block(x-.75,x+.75,min(e*7.5,e*7.75),max(e*7.5,e*7.75),h-.2,h,'concretePale',base=False);[v.block(x+d-.03,x+d+.03,min(e*7.6,e*7.72),max(e*7.6,e*7.72),h,h+1.1,'iron',base=False)for d in(-.35,0,.35)]
  for x in(a,b):v.block(x-.3,x+.3,-7.9,7.9,11.5,13.,'brick_t','7a4a3e')
 # the watch hall
 n=16;sk=lambda i,zz:zz<6 and i in(0,15,7,8);P=[(13.4,-3),(13.4,6.),(13.4,14)]
 q.lathe(0,0,P,'stone_t',GREY,n,sk);q.lathe(0,0,[(12.8,0),(12.8,6.),(12.8,14)],'stone_t','cfc4b0',n,sk,True);q.lathe(0,0,[(12.7,14),(13.9,14.01),(13.9,14.6),(12.9,14.61)],'concretePale',n=n);dome(q,0,0,13.,14.3,6.5,16,'4d5358',2.2)
 for i in range(16):
  c=(i+.5)/16*2*math.pi
  if i not in(0,15,7,8):q.beam((13.3*math.cos(c),13.3*math.sin(c),8.5),(13.3*math.cos(c),13.3*math.sin(c),12.5),1.5,.5,'glass')
 q.lathe(0,0,[(2.6,0),(2.6,1.1),(2.3,1.1)],'paint_t','4d5358',12);q.lathe(0,0,[(.6,0),(.6,5)],'concrete',n=10);q.lathe(0,0,[(.7,4.7),(3.1,5),(3.1,6)],'concrete',n=12);q.lathe(0,0,[(2.9,6),(2.9,8)],'glass',n=12);q.lathe(0,0,[(3.5,8),(3.5,8.3),(.1,9.4)],'sheet_t','4d5358',12)
 for a in(.8,2.3,3.9,5.5):q.put('works-longtable',8.5*math.cos(a),8.5*math.sin(a),0,math.degrees(a));q.put('benchModern',11.3*math.cos(a),11.3*math.sin(a),0,math.degrees(a)-90)
def cells(w,x0,x1,out,r):
 """A cell wing: three storeys of doors and galleries round a tall nave with a glass ridge."""
 L=x1-x0;B=8.;H=10.2;end=box(0,-4,2*B,H).difference(arch(B,4.4,5.2).intersection(box(0,0,40,20)))
 for e in(-1,1):
  g=box(0,-4,L,H)
  for x in np.arange(2.2,L-1,3.3):
   for h in(1.9,5.3,8.5):g=g.difference(box(x-.5,h,x+.5,h+1.))
  w.panel((x0,e*B),(x1,e*B),.6,g,'brick_t','7a4a3e');w.panel((x0,e*B),(x1,e*B),.08,box(0,1.8,L,9.6),'glass')
  w.block(x0,x1,min(e*4.6,e*4.75),max(e*4.6,e*4.75),0,H,'render_t','d8d0bf') # cell fronts
  for lv in range(3):
   z=lv*3.4
   if lv:
    w.block(x0,x1,min(e*3.1,e*B),max(e*3.1,e*B),z-.2,z,'concretePale');w.block(x0,x1,min(e*3.1,e*3.14),max(e*3.1,e*3.14),z,z+1.1,None,'8b969e')
    for x in np.arange(x0+1,x1,2.05):w.put('railing',x,e*3.12,z,0)
   for x in np.arange(x0+2.2,x1-1,3.3):
    w.block(x-.48,x+.48,min(e*4.5,e*4.62),max(e*4.5,e*4.62),z,z+2.1,'paint_t','2f5d7c');w.block(x-.2,x+.2,min(e*4.46,e*4.52),max(e*4.46,e*4.52),z+1.4,z+1.6,'iron',base=False);w.block(x+1.4,x+1.9,min(e*4.5,e*4.6),max(e*4.5,e*4.6),z+1.2,z+1.7,'paintW',base=False)
  w.slab([[(x0,-B-.6,H-.2),(x1+.4,-B-.6,H-.2),(x1+.4,-1.5,H+3.2),(x0,-1.5,H+3.2)]if e<0 else[(x0,1.5,H+3.2),(x1+.4,1.5,H+3.2),(x1+.4,B+.6,H-.2),(x0,B+.6,H-.2)]],.25,'roofSlate')
 w.slab([[(x0,-1.6,H+3.5),(x1,-1.6,H+3.5),(x1,0,H+4.2),(x0,0,H+4.2)],[(x0,0,H+4.2),(x1,0,H+4.2),(x1,1.6,H+3.5),(x0,1.6,H+3.5)]],.08,'frosted')
 w.panel((x1,-B),(x1,B),.6,unary_union([end,PG([(0,H-.01),(2*B,H-.01),(B,H+3.6)])]),'stone_t',GREY);w.panel((x0,-B),(x0,B),.3,unary_union([box(0,H,2*B,H+.01)]).buffer(.1).intersection(box(0,0,2*B,H+2)),'concrete')
 for x in np.arange(x0+4,x1,8.):
  w.beam((x,-B,H),(x,B,H),.2,.3,'iron');w.put('suburbs-tubeLight',x,0,H-.2)
  w.beam((x,-3.1,3.3),(x,3.1,3.3),.9,.15,'steel',base=True)if int(x)%16<8 else None
  w.put('benchModern',x+2,[-2.2,2.2],0,[0,180]);w.put('works-longtable',x-1,0,0,0)if int(x)%16>=8 else None
 w.word('WING',x1+.35,0,7.2,90,3,.8,'2a2a2c')
def yards(s,out,G,r):
 """Exercise yards in the corners of the star, workshops' loading ground, a water tower."""
 for k,(x0,x1,y0,y1)in enumerate(((14,60,14,54),(-60,-14,14,54),(14,60,-54,-14),(-60,-14,-54,-14))):
  q=Site(out,s.P((x0+x1)/2,(y0+y1)/2),s.t*180/math.pi,None,G);level(q,-16,16,-11,11,'asphalt',lift=.05);court(q,-14,14,-9,9,'asphalt'if k%2 else'concrete','paintW','hoop')if 0 else None
  for a in((-14,14,-9,-8.9),(-14,14,8.9,9),(-14,-13.9,-9,9),(13.9,14,-9,9),(-.05,.05,-9,9)):q.block(*a,0,.02,'paintW',base=False)
  q.put('central-hoop',-14.5,0,0,90);q.put('central-hoop',14.5,0,0,-90);q.put('garden-bars',[-8,8],[13,13],None);q.put('benchStone',[-12,0,12],[-13]*3,None,180)
  for d in np.arange(-22,22.1,2.05):
   for y in(-19,19):q.put('fence-chain',d,y,None,0,1,1.6,1)
  for d in np.arange(-18,18.1,2.05):
   for x in(-23,23):
    if abs(d)>2:q.put('fence-chain',x,d,None,90,1,1.6,1)
  for x,y in((-22.5,-18.5),(22.5,18.5)):q.put('between-floodmast',x,y,None,45);solid_round(out,*q.P(x,y),.25,q.z-2,q.z+17,'8b969e')
 q=Site(out,s.P(-118,10),0,None,G)
 for a in range(6):c=a*math.pi/3;q.beam((4.4*math.cos(c),4.4*math.sin(c),-1),(3.2*math.cos(c),3.2*math.sin(c),17),.35,.35,'iron',base=True);d=c+math.pi/3;q.beam((4*math.cos(c),4*math.sin(c),6),(3.6*math.cos(d),3.6*math.sin(d),12),.1,.1,'iron');q.beam((3.9*math.cos(c),3.9*math.sin(c),8),(3.9*math.cos(d),3.9*math.sin(d),8),.16,.16,'iron')
 q.lathe(0,0,[(.1,16),(4.2,17),(4.4,23),(4.7,23.1),(.1,26)],'rust','7d4a3f',20)
