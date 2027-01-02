"""Ironside Works: rolling mill, blast house, turbine house with cooling towers, refinery, gantry yards, pipe bridges, river dock."""
import math,numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG,box
from shapely.ops import unary_union
import between_rail as BR,between_yard as Y
from between_lib import Site,arch,circle,door,solid_box,solid_round
from between_hall import hall
RT,TEAL,OCH,CRM='8a3a32','2e5d52','c98a2b','e4dcc8'
def prepare(R):pass
def build(out,C,G,R):
 w=Y.BR.Way(R.M.rail[1],BR.deckz(*R.M.L['railh']));sx=lambda x:float(np.interp(x,w.p[:,0],w.s));r=np.random.default_rng(71)
 def at(x,t,deg=0.,z=None):p,u=w.at(sx(x),t);return Site(out,p,math.degrees(math.atan2(u[1],u[0]))+deg,float(G(*p))if z is None else z,G)
 mill(at,out,G,r);blast(at,out,G,r);power(at,out,G,r);refinery(at,out,G,r);yards(at,out,G,r,w,sx);bridges(at,w,sx);dock(at,out,G,r);fences(out,G,R)
def floor(s,x0,x1,y0,y1,mat='concrete',lift=.1):
 """Level floor as high as the highest ground under it, with a skirt."""
 h=max(s.g(x,y)for x in np.linspace(x0,x1,9)for y in np.linspace(y0,y1,4));s.z+=h+lift;s.block(x0,x1,y0,y1,-3.,0,mat);return s
def mill(at,out,G,r):
 s=at(-2290,15.);L=168.;floor(s,0,L,0,46);e=[door(11.5,9,8),door(34.5,9,8)];side=[box(6+i*12,3.,15+i*12,7.5)for i in range(14)]
 side=[q if i not in(2,7,11)else box(6+i*12,-3,15+i*12,7)for i,q in enumerate(side)]
 hall(s,L,(23,23),12,11.,4.,'brick_t','8c5546',rt='5f7f78',ct='c98a2b',ends=(e,e),sides=(None,side))
 for x,a in((-.35,-90),(L+.35,90)):s.word('ROLLING MILL',x,23,9.9,a,20,1.5,'f1e6cc')
 s.word('ROLLING MILL',L/2,46.4,9.3,180,30,1.5,'f1e6cc')
 for i,x in enumerate(np.arange(8,160,13.)): # the line of rollers, glowing bar on it
  s.block(x,x+13,9.4,13.,0,.7,'iron');s.put('works-furnace'if i%4==0 else'works-loom',x+6,7.4,0,180,1,1.1,1);s.beam((x,11.2,.95),(x+13,11.2,.95),.7,.28,'lampWarm'if i<5 else'steel')
  for e_ in(8.9,13.5):s.block(x+5,x+8,e_-.5,e_+.5,0,3.4,'paint_t',TEAL)
  s.block(x+4.8,x+8.2,8.4,14,3.4,4.2,'paint_t',TEAL)
 for i,x in enumerate(np.arange(10,162,7.6)):s.put(['works-coils','works-slabs','works-beams','works-tubes','works-coils'][i%5],x,[30,38][i%2]+r.uniform(-1,1),0,r.choice([0,90]))
 for x in(38,110):
  s.beam((x,.6,9.4),(x,22.4,9.4),1.2,1.2,'paint_t',OCH,base=True);s.beam((x+2,.6,9.4),(x+2,22.4,9.4),.5,1.2,'paint_t',OCH);s.put('works-hoist',x+1,15,8.6,0,1.5,1.5,1.5);s.put('works-ladle',x+1,17.5,2.2,0)
 for y in(1,22):s.beam((0,y,8.6),(L,y,8.6),.35,.6,'steel')
 for x,y in((20,24),(70,24),(130,24)):s.put('works-fork',x,y+2,0,x)
 for x in np.arange(-3,-25,-7.):s.put('works-rails',[x]*3,[9,11.5,34],None,90)
def blast(at,out,G,r):
 """Casting house, two furnaces with skip hoists, stoves, ore heaps."""
 s=at(-2640,20.);L=96.;floor(s,0,L,0,30);hall(s,L,(30,),12,13.,5.,'brick_t','7a4a3e',rt='8a4638',ct='4d5358',ends=([door(15,11,9)],[door(15,11,9)]),sides=([box(4+i*12,-3 if i in(1,4,6)else 4,13+i*12,9)for i in range(8)],None))
 for x,a in((-.35,-90),(L+.35,90)):s.word('CAST HOUSE',x,15,12.,a,16,1.4,'f1e6cc')
 for i,x in enumerate(np.arange(8,92,9.)):
  s.put(['works-furnace','works-ladle','works-mould','works-furnace','works-slabs'][i%5],x,24+r.uniform(-1,1),0,0,1.2,1.2,1.2);s.put(['works-mould','works-ladle','works-crates','works-trolley'][i%4],x+3,7,0,90)
 s.beam((6,15,.12),(90,15,.12),1.,.2,'lampWarm');s.block(5,91,14,14.4,0,.35,'brickRed');s.block(5,91,15.6,16,0,.35,'brickRed')
 for x in(16,64):s.beam((x,.6,11.6),(x,29.4,11.6),1.1,1.2,'paint_t',OCH,base=True);s.put('works-hoist',x,13,10.8,0,1.5,1.5,1.5)
 for k,x in enumerate((-22,-46)): # furnaces
  q=at(-2640+x,35);q.block(-9,9,-9,9,-1,2.2,'concrete')
  for a in range(6):c=a*math.pi/3;q.beam((7.5*math.cos(c),7.5*math.sin(c),2),(5.5*math.cos(c),5.5*math.sin(c),11),.9,.9,'iron',base=True)
  q.lathe(0,0,[(5.6,2.2),(5.8,9),(7.,13),(6.6,20),(4.2,31),(2.4,33),(2.4,37),(3.2,38),(3.2,39.5),(.05,41)],'rust','ffffff',26)
  for z in(9,14,20,26,31):
   rr=float(np.interp(z,[2.2,9,13,20,31],[5.6,5.8,7,6.6,4.2]))+1.5;q.lathe(0,0,[(rr,z),(rr,z+.18)],'iron',n=20,base=False);q.lathe(0,0,[(rr-1.45,z+.18),(rr,z+.181)][::-1],'steel',n=20,base=False)
   for a in range(20):c=a*math.pi/10;q.block(rr*math.cos(c)-.04,rr*math.cos(c)+.04,rr*math.sin(c)-.04,rr*math.sin(c)+.04,z+.18,z+1.2,'hazard',base=False)
   q.lathe(0,0,[(rr,z+1.15),(rr,z+1.25)],'hazard',n=20,base=False)
  for e in(-1.1,1.1):q.beam((e,-26,0),(e,-3,38),.5,.9,'iron',base=True)
  for j in range(12):t=j/12;q.beam((-1.1,-26+23*t,38*t),(1.1,-26+23*t,38*t),.25,.3,'steel')
  q.beam((0,0,40),(11,8,31),2.,2.,'rust',base=True);q.beam((11,8,31),(11,8,8),2.2,2.2,'rust',base=True);q.lathe(11,8,[(1,2),(3.6,8),(3.6,16),(1,19)],'rust','ffffff',18);q.word('No %d'%(k+1),0,-7.2,15.2,0,5,1.6,'f1e6cc')
 for i in range(4):q=at(-2712-i*9.5,42);q.lathe(0,0,[(3.4,-1),(3.4,24),(2.6,27),(.05,28.5)],'sheet_t','7d4a3f',20);q.lathe(0,0,[(3.5,8),(3.5,8.4)],'iron',n=20,base=False);q.lathe(0,0,[(3.5,18),(3.5,18.4)],'iron',n=20,base=False)
 q=at(-2726,42);q.beam((-16,-4.6,12),(20,-4.6,12),1.3,1.3,'rust',base=True);q.beam((-16,4.6,20),(20,4.6,20),1.1,1.1,'rust',base=True)
 for i,x in enumerate(np.arange(-2780,-2868,-17.)): # ore
  for t in(24,38,54):q=at(x,t);f=r.uniform(1.4,2.);q.put('works-sandpile',0,0,-.1,r.uniform(0,360),f,1.9,f,tint=['7d4a3f','4d5358','a98468'][(i+int(t))%3]);solid_round(out,*q.P(0,0),4.2,q.z-.4,q.z+3.4,'7d4a3f',.6)
 for x in np.arange(-2786,-2870,-17.):q=at(x-8,39);q.block(-.35,.35,-20,20,-1,1.9,'concrete')
 belt(at(-2868,67),0,140,0,6.,OCH,range(10,140,24),out)
def belt(s,a,b,y,z,tint,legs,out):
 n=max(1,round((b-a)/6));w=(b-a)/n
 for i in range(n):s.put('works-belt',a+w*(i+.5),y,z,0,w/6,1,1,tint)
 s.block(a,b,y-1.3,y+1.3,z-.15,z+2.45,None,'8b969e')
 for x in legs:
  g=s.g(x,y);s.put('works-trestle',x,y,g,0,1.3,(z-.3-g)/6,1)
  for e in(-1.5,1.5):s.block(x-.2,x+.2,y+e-.2,y+e+.2,g-.3,z-.3,None,'857b72')
def power(at,out,G,r):
 for x in(-2864,-2806,-2748):q=at(x,-46);q.put('between-cooler',0,0,-.3);solid_cool(out,q)
 for i,x in enumerate((-2684,-2664,-2644)):q=at(x,-20);n=['works-stack-b','works-stack-a','works-stack-b'][i];H=40 if i!=1 else 30;q.put(n,0,0,-.1,0,1.25,1.35,1.25);solid_round(out,*q.P(0,0),2.6,q.z-1,q.z+H*1.35,'96664f',1.6)
 q=at(-2634,-24) # the long flue and pipe racks from the boilers
 q.beam((-52,2,14),(6,2,14),3.,3.,'sheet_t','8b969e',base=True)
 for x in(-40,-20,0):q.put('works-trestle',x,2,0,0,1.5,2.05,1.);q.block(x-.4,x+.4,-.3,4.3,-.5,12.4,None,'857b72')
 for i,x in enumerate(np.arange(-2780,-2700,9.)):q=at(x,-14);q.put(['works-pump','works-tubes','between-relay','works-reel'][i%4],0,0,None,0);q.put('works-pipeframe',0,-5,None,0);
 q=at(-2780,-19);[q.beam((0,e,z),(78,e,z),.5,.5,'paint_t',c)for e,z,c in((-1.2,3.6,TEAL),(0,3.6,'8b969e'),(1.2,3.6,OCH),(-.7,5.9,'8b969e'),(.7,5.9,RT))]
 for i in range(5):q=at(-2570+i*7.5,-56);q.put('between-relay',[0,1.5],[0,0],None,0);q.put('works-vat'if i%2 else'between-relay',0,-3 if i%2 else 2,None,0,.45,.5,.45)
def solid_cool(out,q):
 P=[(21,3.5),(17,15),(14,30),(14.6,46)];q.lathe(0,0,P,None,'cfc8b8',24);q.lathe(0,0,[(a-.5,z)for a,z in P],None,'bdbfbf',24,None,True)
 for a in range(16):c=a*math.pi/8;q.beam((21.5*math.cos(c),21.5*math.sin(c),-.5),(20.6*math.cos(c),20.6*math.sin(c),3.8),.6,.6,None,'bdbfbf',base=True)
def refinery(at,out,G,r):
 s=at(-2465,-46);H=[1.,1.35,.8,1.15,.95];X=[-50,-40,-31,-20,-10]
 for i,x in enumerate(X):q=at(-2465+x,-40-(i%2)*9);q.put('between-column',0,0,-.1,i*70,1.2,H[i],1.2,tint='c8d0d2');solid_round(out,*q.P(0,0),1.9,q.z-.5,q.z+23*H[i],'cfc8b8')
 for z,t in((7.5,TEAL),(13,OCH),(18,'8b969e')):
  s.block(-55,-5,-9.5,-1,z,z+.2,'steel','ffffff');s.beam((-55,5,z+.6),(-5,5,z+.6),.7,.7,'paint_t',t)
  for y in(-9.5,-1):s.beam((-55,y,z+1.1),(-5,y,z+1.1),.06,.06,'hazard');[s.block(x-.03,x+.03,y-.03,y+.03,z+.2,z+1.1,'hazard',base=False)for x in range(-55,-4,2)]
 for x in range(-55,-4,10):
  for y in(-9.5,-1,5):s.block(x-.25,x+.25,y-.25,y+.25,-1,18.2,'paint_t',TEAL)
  for z in(0,7.5,13):s.beam((x,-9.5,z),(x,-1,z+6),.16,.16,'paint_t',TEAL)
 for i,(x,t)in enumerate(((-2440,-28),(-2426,-44),(-2440,-60),(-2410,-28),(-2396,-45))):q=at(x,t);q.put('between-sphere',0,0,0,i*40,1.05,1.05,1.05,tint=['f2ead8','d6d2c4'][i%2]);solid_round(out,*q.P(0,0),4.,q.z+3,q.z+11.5,'e0dfda');[q.block(4.4*math.cos(a)-.2,4.4*math.cos(a)+.2,4.4*math.sin(a)-.2,4.4*math.sin(a)+.2,-.3,6,None,'bdbfbf')for a in np.arange(8)*math.pi/4]
 for i in range(5):q=at(-2540+i*13,-20);q.put('works-vat',0,0,-.05,i*50);solid_round(out,*q.P(0,0),4.8,q.z-.5,q.z+8.8,'bdbfbf')
 for i in range(4):q=at(-2400+i*9.,-68 if i<2 else -66);q.put('works-silo',0,0,-.05,0);solid_round(out,*q.P(0,0),1.8,q.z-.5,q.z+14.5,'bdbfbf')
 q=at(-2376,-20);q.put('works-flue',0,0,-.05,0);q=at(-2532,-66)
 for z in range(0,42,6):q.beam((-1.5+z*.025,-1.5+z*.025,z),(1.5-z*.02,1.5-z*.02,z+6),.1,.1,'galv');q.beam((1.5-z*.02,-1.5+z*.02,z),(-1.5+z*.02,1.5-z*.02,z+6),.1,.1,'galv')
 for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):q.beam((a*1.6,b*1.6,-1),(a*.5,b*.5,42),.2,.2,'galv',base=True)
 q.beam((0,0,0),(0,0,46),.5,.5,'steel',base=True);q.lathe(0,0,[(.3,46),(1.1,48),(.8,50),(.05,53)],'lampWarm',n=10);q=at(-2465,-46);q.word('IRONSIDE',-30,-9.8,16,0,30,2.6,'f1e6cc')
def yards(at,out,G,r,w,sx):
 T='2f5d7c d6d2c4 b5482f 3e6b4f c98a2b 5a6a72 8a3a32'.split();S=['works-beams','works-tubes','works-slabs','works-coils','works-timber','works-beams','works-reel','works-rails']
 for t in(-15.,-20.): # works sidings with wagons
  s=np.arange(sx(-2290),sx(-1890),8.);p,_=w.at(s,np.full(len(s),t));gw=BR.ground_track(out,LS(p),G);cars=BR.goods(r,int(r.integers(12,18)));s0=20+r.uniform(0,60);BR.train(out,gw,s0,0,cars);BR.flats(out,gw,s0,0,cars,0,r)
  for d,f in((1.5,0),(gw.L-1.5,math.pi)):e,u=gw.at(d);out.put('between-buffer',*e,float(gw.h(d))+.3,math.atan2(u[1],u[0])+f)
 for x in np.arange(-2296,-1890,7.):
  for t in(-31,-38,-45,-52):
   if r.random()<.2 or abs((x+2296)%98-46)<5:continue
   q=at(x,t)
   if x>-2100:
    n='works-container'
    for l in range(1+int(r.random()<.6)+int(r.random()<.3)):c=T[int(r.integers(7))];q.put(n,0,0,l*2.6+.05,0,tint=c);solid_box(out,G,*q.P(0,0),q.t,3.,1.2,q.z+l*2.6-.3*(l==0),q.z+l*2.6+2.55,c)
   else:q.put(S[int(r.integers(8))],0,0,None,r.choice([0,0,90]))
 for x in(-2240,-2170,-2050,-1940):
  q=at(x,-34);q.put('works-gantry',0,0,0,90,1.1,1,1.);z=q.z
  q.beam((0,-13.6,11),(0,13.6,11),.9,1.2,None,OCH,base=True)
  for e in(-13.2,13.2):[q.block(y-.3,y+.3,e-.3,e+.3,-.3,10,None,OCH)for y in(-3.2,3.2)]
 Y.openshed(at(-2040,40),150,24,9.,'BAR STORE',RT,CRM)
 for x in np.arange(-2110,-1970,6.):
  for t in(33,40,47):
   if r.random()<.8:q=at(x,t);q.put(S[int(r.integers(8))],0,0,None,r.choice([0,90]));
 for i,x in enumerate(np.arange(-2112,-1880,15.)):q=at(x,[20,60][i%2]);q.put(['lorry','truckSmall','works-fork','lorry','vanPanel'][i%5],0,0,None,90)
 for x in np.arange(-2330,-1860,55.):
  for t in(-62.5,64.5):q=at(x,t);q.put('between-floodmast',0,0,None,0);solid_round(out,*q.P(0,0),.25,q.z-.5,q.z+17.5,'8b969e')
 for x in np.arange(-2870,-2370,55.):q=at(x,80.5);q.put('between-floodmast',0,0,None,0);solid_round(out,*q.P(0,0),.25,q.z-.5,q.z+17.5,'8b969e')
 for i,x in enumerate(np.arange(-2520,-2385,9.)):
  for t in(18,30,44,58):
   if r.random()<.75:q=at(x,t);q.put(['works-scrap','works-pipes','works-claypipes','works-bulkbags','works-drums-many','works-beams','works-crates','works-slabs'][int(r.integers(8))],0,0,None,r.uniform(0,360))
 q=at(-2450,68);q.put('works-weigh',0,0,None,0);q.put('works-hut',0,4,None,0);q.put('works-barrier',-12,0,None,0)
def bridges(at,w,sx):
 """Pipe bridges high over the railway, with a walkway."""
 for x,a,b,c in((-2598,-32,20,TEAL),(-2435,-34,20,OCH),(-2170,-30,15,RT),(-2735,-26,30,'8b969e')):
  s=at(x,0,90,float(w.h(sx(x))));z=9.6 # local x runs across the line
  for i,(y,d,t)in enumerate(((-1.6,1.1,c),(-.3,.7,'8b969e'),(.5,.5,OCH),(1.2,.5,RT))):s.beam((a,y,z+.5),(b,y,z+.5),d,d,'paint_t',t,base=i<2)
  for y in(-2.4,2.4):
   s.beam((a,y,z-.2),(b,y,z-.2),.25,.3,'paint_t',c,base=True);s.beam((a,y,z+3.),(b,y,z+3.),.2,.25,'paint_t',c,base=True);n=round((b-a)/4)
   for k in range(n):u,v=a+(b-a)*k/n,a+(b-a)*(k+1)/n;s.beam((u,y,z if k%2 else z+3),(v,y,z+3 if k%2 else z),.13,.13,'paint_t',c);s.beam((u,y,z),(u,y,z+3),.13,.13,'paint_t',c)
  s.block(a,b,-2.3,2.3,z-.35,z-.25,'steel')
  for u in(a+1,b-1,-8.6,8.6):
   if u in(-8.6,8.6)and abs(u)>min(-a,b)-4:continue
   for y in(-2.2,2.2):g=s.g(u,y);s.block(u-.3,u+.3,y-.3,y+.3,g-1,z-.3,'paint_t',c);s.block(u-.7,u+.7,y-.7,y+.7,g-1,g+.5,'concrete')
   g=s.g(u,0);s.beam((u,-2.2,g+.5),(u,2.2,z-.5),.16,.16,'paint_t',c);s.beam((u,2.2,g+.5),(u,-2.2,z-.5),.16,.16,'paint_t',c)
def dock(at,out,G,r):
 """The ore dock on the far bank of the river."""
 for x,t in((-2962,-40),(-2966,18)):q=at(x,t);q.put('works-crane',0,0,None,90);solid_box(out,G,*q.P(0,0),q.t,3.6,4,q.z+5,q.z+9,'c98a2b');[q.block(a-.3,a+.3,b-.3,b+.3,-.5,5,None,OCH)for a in(-3.6,3.6)for b in(-3.6,3.6)]
 for i in range(16):q=at(-3050+(i%8)*10.,-28 if i<8 else -44);q.put(['works-sandpile','works-crates','works-bulkbags','works-container','works-timber','works-scrap'][int(r.integers(6))],0,0,None,i*35)
 q=at(-3012,-62);Y.openshed(q,48,16,6.,'RIVER DOCK','4c6f66',CRM);[q.put(['works-crates','works-sacks','works-bales','palletStack'][i%4],-20+i*5.5,(i%2)*5-2.5,None,i*20)for i in range(8)]
 for x in range(-3040,-2960,16):q=at(x,-95);q.put(['treeBirch','pine2','treeOak3'][x%3],0,0,None,x);q.put('benchPark',5,3,None,0)
def fences(out,G,R):
 """Brick and chain fences along the edge, open at the streets."""
 ids=R.site['works'];b=unary_union([R.pieces[i]['b']for i in ids]);st=unary_union([l.buffer(r/2+2.5)for i in ids for w,r,l in R.pieces[i]['streets']]+[R.M.railU.buffer(9)]);hs=unary_union([q['p']for q in R.buildings if q['p'].distance(b)<4]).buffer(.6)
 for g in sh.get_parts(b):
  e=g.exterior.segmentize(2.);e=sh.geometry.polygon.orient(g.buffer(-1.)).exterior
  for d in np.arange(1,e.length-1,2.):
   p,q=e.interpolate(d-1),e.interpolate(d+1);m=Pt((p.x+q.x)/2,(p.y+q.y)/2)
   if m.within(st)or m.within(hs):continue
   out.put('fence-chain',m.x,m.y,float(G(m.x,m.y))-.02,math.atan2(q.y-p.y,q.x-p.x))
