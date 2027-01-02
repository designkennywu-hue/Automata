"""The eight places of the old quarters made by hand. Each function changes the plan first and then builds. a runs right, b forward, z up."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from shapely.ops import unary_union
from maker import Place
import fronts as F,streets as S
TILE,TILE2,TILER='4b5258','5a5e62','8a4434';CREAM='e9dcc0';PAVE=[] # paths through gardens, laid as slabs on the ground
def side(P,b,reach=14.,a=0.):
 """How far the open ground goes left and right at b, between the buildings."""
 R=P.R;o=[]
 for g in(-1,1):
  l=LS([P.at(a,b),P.at(a+g*reach,b)]);d=reach
  for q in R.within(l):d=min(d,q['p'].distance(Pt(P.at(a,b))) if q['p'].contains(Pt(P.at(a,b)))else min(np.hypot(*(np.array(c)-P.at(a,b)))for x in sh.get_parts(l.intersection(q['p']))if not x.is_empty for c in x.coords))
  o.append(a+g*d)
 return o
def trees(P,A,room,species,seed=3):
 p=np.array([P.at(a,b)for a,b in A]);S.put_trees(P.R.out,p[:,0],p[:,1],P.R.height(*p.T),room,species,np.random.default_rng(seed))
def paved(R,g,use='plaza'):
 """Ground of one use, kept free of everything automatic."""
 g=unary_union([t['b']for t in R.pieces.values()]).intersection(sh.make_valid(g)).difference(unary_union([b['p']for b in R.within(g)]or[PG()]))
 for q in F.polys(g,1.):R.lot(use,q)
 R.clear(g.buffer(-.02))
def passage(R,piece,*p):
 """A way through the buildings along a line: 4.6 m wide, 4.3 m high."""
 R.pieces[piece]['passes']=list(R.pieces[piece]['passes'])+[LS(p)];R.changed.add(piece);R.holes.append(LS(p).buffer(2.))
# ------------------------------------------------------------------ 1 the bathhouse, and its garden
def bath(R):
 R.drop(R.find(9,-905));P=Place(R,9,-909,-4.4,foot=(-14,14,-14,16));L=next(q for q in R.lots if q['piece']==135 and q['use']=='gardenA'and q['p'].contains(Pt(P.at(0,25))))
 g=L['p'].buffer(4).intersection(P.poly(box(-40,-60,40,36)));g=unary_union([g,P.poly(box(-13,-13,13,15))]);pl=P.poly(unary_union([box(-15,-15,15,17),box(-2.2,16,2.2,35.5),box(-16,-31,14,-15)])).intersection(g.buffer(-.3));paved(R,g.buffer(-4).intersection(P.poly(box(-40,-60,40,35))).difference(pl),'court');paved(R,pl,'plaza');PAVE.extend(F.polys(pl,1.))
 W,PL=('render_t',CREAM),'tile';P.box(-13.4,13.4,-13.4,11.4,-.8,0,'granite');P.flat(box(-12.9,-12.9,12.9,2.9),.012,'tile','c9d9dc');P.flat(box(-12.9,3.1,12.9,10.9),.012,'woodPale')
 # walls: bath hall, then lobby
 win=lambda*v:[(x,x+2.2,3.2,5.0)for x in v]
 P.wall((-13,-13),(13,-13),0,6.2,*W,open=[(10.9,15.1,0,3.4)]+win(1.2,4.6,7.8,16,19.2,22.4),mat2=PL,tint2='dfe9ea');P.wall((13,-13),(13,3),0,6.2,*W,open=win(2,6.4,10.8),mat2=PL,tint2='dfe9ea');P.wall((-13,3),(-13,-13),0,6.2,*W,open=win(2,6.4,10.8),mat2=PL,tint2='dfe9ea')
 P.wall((13,3),(-13,3),0,6.2,*W,open=[(3.,6.6,0,3.1),(19.4,23,0,3.1)],mat2=PL,tint2='dfe9ea')
 lw=lambda*v:[(x,x+1.9,1.1,3.0)for x in v]
 P.wall((13,3.15),(13,11),0,4.2,*W,open=lw(1.2,4.6),mat2='woodPale');P.wall((-13,11),(-13,3.15),0,4.2,*W,open=lw(1.2,4.6),mat2='woodPale');P.wall((13,11),(-13,11),0,4.2,*W,open=[(10.9,15.1,0,3.3)]+lw(1.4,4.4,7.4,16.6,19.6,22.6),mat2='woodPale')
 for s_,y0,y1 in((-1,-13,3),(1,-13,3)):
  for b in(-9.8,-5.4,-1.):P.put('grille',s_*13.15,b,3.25,(s_,0),sx=1.6,sy=1.1)
 for x in(-10.6,-7.6,-4.6,4.6,7.6,10.6):P.put('old-lattice',x,11.0,1.0,(0,1),sx=1.14,sy=.93)
 for b in(5.3,8.7):P.put('old-lattice',13.,b,1.0,(1,0),sx=1.14,sy=.93);P.put('old-lattice',-13.,b,1.0,(-1,0),sx=1.14,sy=.93)
 # timber frame on the walls, a foot of blue tiles
 for x in np.linspace(-13,13,9):
  P.box(x-.11,x+.11,-13.2,-13.13,0 if abs(x)>1 else 3.4,6.2,'woodDark',solid=False)
  if abs(x)>3:P.box(x-.11,x+.11,11.13,11.2,0,4.2,'woodDark',solid=False)
 for x0,x1 in((-13.1,-2.2),(2.2,13.1)):P.box(x0,x1,11.14,11.22,0,.95,'tileBlue',solid=False)
 for s_ in(-1,1):P.box(s_*13.15,s_*13.22,-13,11,0,.95,'tileBlue',solid=False);P.box(s_*13.14,s_*13.2,-13,3,5.95,6.2,'woodDark',solid=False)
 # roofs: a hipped hall with a steam lantern, a lower lobby roof, a porch
 e=P.hip(-13,13,-13,3,6.2,5.2,tint=TILE,top=.34,under='woodPale');(x0,y0,z0),(x1,y1,_)=e[0],e[2]
 P.wall((x0,y0),(x1,y0),z0-.1,z0+1.5,'woodDark',t=.1,open=[(x0_+.1,x0_+1.1,z0+.2,z0+1.3)for x0_ in np.arange(.2,x1-x0-1.1,1.25)]);P.wall((x1,y1),(x0,y1),z0-.1,z0+1.5,'woodDark',t=.1,open=[(x0_+.1,x0_+1.1,z0+.2,z0+1.3)for x0_ in np.arange(.2,x1-x0-1.1,1.25)])
 for x in(x0,x1):P.wall((x,y0),(x,y1),z0-.1,z0+1.5,'woodDark',t=.1,open=[(.3,y1-y0-.3,z0+.2,z0+1.3)])
 P.gable(x0,x1,y0,y1,z0+1.5,1.5,tint=TILE,ends=('render_t',CREAM),under='woodPale')
 P.slopes([[(-13.7,3.05,5.9),(13.7,3.05,5.9),(13.7,11.9,4.05),(-13.7,11.9,4.05)]],tint=TILE,under='woodPale')
 for x in(-2.5,2.5):P.post(x,14.6,0,3.9,.34,'woodDark');P.box(x-.34,x+.34,14.26,14.94,0,.35,'granite')
 P.box(-3.4,3.4,11.3,15.4,-.5,0,'granite');P.box(-2.9,2.9,14.45,14.75,3.6,3.95,'woodDark');P.gable(-2.9,2.9,11.6,14.8,4.25,2.3,tint=TILER,along='b',ov=1.,end=.9,ends=('render_t',CREAM));P.steps(0,15.4,(0,1),5.4,0.)
 for x in(-2.9,2.9):P.beam((x,11.2,4.1),(x,15.5,4.1),.2,.28,'woodDark')
 P.word('PINE WATER BATHS',0,14.98,4.75,(0,1),3.6,.5,'2a2a2c',off=.1)
 for i,x in enumerate((-1.45,-.48,.48,1.45)):P.box(x-.46,x+.46,11.3,11.33,2.62,3.35,'clothBlue',solid=False)
 # lobby: lockers, counter, seats
 P.box(-1.8,1.8,5.2,6.0,0,1.1,'woodDark');P.box(-2,2,5.1,6.1,1.1,1.16,'woodPale',solid=False);P.put('old-lockers',[-11,-8.4,8.4,11],3.5,0,(0,1));P.put('old-lockers',-12.5,[6.,8.6],0,(1,0));P.put('benchModern',[-8,-5,5,8],8.3,0,(0,-1));P.put('planterBowl',[-12,12],10.,0);P.put('old-lantern',[-9,-4.5,0,4.5,9],7.6,4.1);P.put('old-rubbish',99,99,-90)if 0 else None
 # the bath hall: one long pool, a round hot tub, washing places, a painted mountain
 for g,z,m in((box(-7.,-10.6,7.,-4.2).difference(box(-6.5,-10.1,6.5,-4.7)),.55,'granite'),(Pt(-9.9,-1.).buffer(2.1).difference(Pt(-9.9,-1.).buffer(1.7)),.75,'tileGreen'),(Pt(9.9,-1.).buffer(2.1).difference(Pt(9.9,-1.).buffer(1.7)),.75,'tileRed')):P.prism(g,0,z,m)
 P.prism(box(-6.5,-10.1,6.5,-4.7),0,.36,'tileBlue');P.flat(box(-6.5,-10.1,6.5,-4.7),.42,'water')
 for x in(-9.9,9.9):P.prism(Pt(x,-1).buffer(1.7),0,.55,'tileBlue');P.flat(Pt(x,-1).buffer(1.7),.62,'water')
 for x in(-7.6,7.6):
  for b in(-11,-3.6):P.post(x,b,0,7.4,.36,'woodDark');P.box(x-.3,x+.3,b-.3,b+.3,0,1.1,'tileBlue')
 P.beam((-7.6,-11,7.2),(7.6,-11,7.2),.26,.34,'woodDark');P.beam((-7.6,-3.6,7.2),(7.6,-3.6,7.2),.26,.34,'woodDark')
 for x in(-7.6,-2.5,2.5,7.6):P.beam((x,-12.8,6.3),(x,2.8,6.3),.24,.34,'woodDark')
 P.put('old-showers',-12.45,[-10.6,-7.9,-5.2],0,(1,0));P.put('old-showers',12.45,[-10.6,-7.9,-5.2],0,(-1,0));P.put('old-showers',[-1.4,1.4],2.5,0,(0,-1));P.put('old-lantern',[-5,0,5,-5,0,5],[-7.4]*3+[-.8]*3,6.1)
 for pts,c in(([(-6.2,3.35),(6.2,3.35),(6.2,6.),(-6.2,6.)],'8fb7c9'),([(-5.4,3.4),(-.6,5.7),(.5,5.7),(5.6,3.4)],'3d5f86'),([(-1.6,5.2),(-.6,5.72),(.5,5.72),(1.5,5.2),(.8,5.3),(.1,5.05),(-.7,5.3)],'f4f2ec'),([(-6.2,3.35),(6.2,3.35),(6.2,3.75),(2,3.6),(-3,3.95),(-6.2,3.7)],'3f6b4a')):P.plate(PG(pts),-.2+2.98-15.6-.0,-12.78+.004*len(pts),'paint_t',c,solid=False)
 # chimney
 for r,z0_,z1_ in((1.25,0,8),(1.1,8,16),(.95,16,24)):P.prism(Pt(-10.5,-17).buffer(r,quad_segs=3),z0_-.5*(z0_==0),z1_,'brickRed')
 P.prism(Pt(-10.5,-17).buffer(1.15,quad_segs=3),23.4,24.3,'concretePale');P.word('BATHS',-10.5,-15.98,21.5,(0,1),1.,1.,'f4f2ec')if 0 else None
 for i,c in enumerate('BATHS'):P.word(c,-10.5,-17+.98,21.4-i*1.45,(0,1),1.1,1.15,'f4f2ec',off=.05);P.word(c,-10.5,-17-.98,21.4-i*1.45,(0,-1),1.1,1.15,'f4f2ec',off=.05)
 # the open-air pool behind, half under a timber frame
 P.box(-4,4,-15.4,-13.2,-.5,0,'granite');q=PG([(-5,-19),(-1,-17.5),(4,-18),(7,-21),(5,-25.5),(0,-26.5),(-5,-25),(-6.5,-22)]).buffer(.6).buffer(-.4);P.prism(q.buffer(.5).difference(q),-.5,.34,'rubbleGrey');P.prism(q,-.5,.1,'tileBlue');P.flat(q,.2,'water')
 for a in(3.4,8.4):
  for b in(-27,-17):P.post(a,b,-.5,3.2,.2)
 for b in np.linspace(-27.4,-16.6,10):P.beam((2.8,b,3.35),(9.,b,3.35),.1,.16,'woodDark')
 for a in(3.4,8.4):P.beam((a,-27.6,3.15),(a,-16.4,3.15),.14,.2,'woodDark')
 P.put('old-stonelamp',[-7.6,8.8,-3],[-24,-15.8,-28.2],ground=True);P.put('old-platform',[9.6],[-22.],0,(1,0),ground=True);P.put('shrubBall',[-8,-8.4,7.6,-1.6],[-19,-21.5,-28,-28.3],ground=True);P.put('reeds',[-6.4,6.6],[-26,-27],ground=True)
 # front garden: path lamps, pines, a little pond, benches, jars
 P.put('old-stonelamp',[-3.4,3.4,-3.4,3.4,-3.4,3.4],[20,20,27,27,33.5,33.5],ground=True);trees(P,[(-14,24),(-17,31),(13,32)],6.,['pine2'],5);trees(P,[(13,25)],5.,['CherryGreen'],6);trees(P,[(7,33),(-18,2),(-18,-24)],3.,['old-persimmon'],7)
 q=Pt(-9,29).buffer(3.6).union(Pt(-12,31.5).buffer(2.6)).buffer(.6).buffer(-.6);z=P.G(-9,29);P.prism(q.buffer(.4).difference(q),z-.3,z+.22,'rubbleGrey');P.flat(q,z+.1,'water');P.put('reeds',[-12.6,-6.2],[33.4,27.],ground=True);P.put('benchStone',[-5,5,5],[24,24,31],0,(0,-1),ground=True);P.put('old-jars',[9.5],[19.],ground=True);P.put('shrubBall',[6,7.4,5.6,-6.4,-5.4,9,11],[22,24,29,34,33.6,34,29],ground=True);P.put('flowerAzalea',[8.8,-15.5,14,-11.6,5.4],[22.5,27,30,34.4,35],ground=True)
 z=P.G(0,35);
 for x in(-2.9,2.9):P.post(x,35.2,z-.6,z+4.5,.34,'woodDark')
 P.box(-3.3,3.3,35.05,35.35,z+3.3,z+3.7,'woodDark');P.gable(-3.2,3.2,34.7,35.7,z+4.6,.6,tint=TILER,ov=.5,end=.4,ends=('render_t',CREAM));P.word('PINE WATER BATHS',0,35.37,z+3.5,(0,1),4.6,.32,'e8dcc0');P.put('old-lantern',[-2.2,2.2],35.2,z+3.3);P.put('old-wall-plaster',[x for x in np.arange(-13,14,2.)if abs(x)>3.5],35.2,0,(0,1),ground=True)
 return P
# ------------------------------------------------------------------ 2 the covered food alley
def alley(R):
 R.drop([R.find(55,-756),R.find(75,-758)]);P=Place(R,57.4,-802,-2.6,foot=(-4,4,-38,44));n=14;B=np.linspace(-37,44,n+1);X=[]
 for b in(B[:-1]+B[1:])/2:
  q=[side(P,b+d,9.,.0)for d in(-2.9,-2,-1,0,1,2,2.9)];X.append((max(v[0]for v in q)+.45,min(v[1]for v in q)-.45))
 g=unary_union([P.poly(box(x0,b0-.02,x1,b1+.02))for(x0,x1),b0,b1 in zip(X,B[:-1],B[1:])]+[P.poly(box(-3.6,-43,3.6,50))]);R.drop([b for b in R.within(g.buffer(-.6))if b.get('low')or b['area']<30]);paved(R,g)
 cl=['8a2f28','2f5a46','2b4c7e','c9743a','3a3a40'];nm=['LONG LADLE','STEAM & SALT','TEN FOLDS','RED BOWL','THE HOT STONE','SESAME DOOR','NIGHT BROTH','PLUM & SMOKE','COLD NOODLE','TWO PANS','THE LAST BUN','GINGER GATE','BLACK BEAN','CRISP','LITTLE FIRE','OLD RADISH']
 for i,((x0,x1),b0,b1)in enumerate(zip(X,B[:-1],B[1:])):
  c=(x0+x1)/2;h=(x1-x0)/2;ez=5.6;rz=ez+h*.42;m=(b0+b1)/2;l=b1-b0
  for x in(x0+.15,x1-.15):P.post(x,b0,-.3,ez,.2,'paintG');P.box(x-.1,x+.1,b0,b1,ez,ez+.22,'paintG')
  # steel truss and glass
  for s_ in(x0,x1):P.beam((s_,b0,ez+.1),(c,b0,rz+.1),.12,.16,'paintG');P.beam(((s_+c)/2,b0,ez+.1),((s_+c)/2,b0,(ez+rz)/2),.07,.07,'paintG')
  P.beam((x0,b0,ez+.1),(x1,b0,ez+.1),.07,.1,'paintG')
  if i%4==2:P.slopes([[(x0,b0,ez+.25),(x0,b1,ez+.25),(c,b1,rz+.25),(c,b0,rz+.25)],[(x1,b0,ez+.25),(x1,b1,ez+.25),(c,b1,rz+.25),(c,b0,rz+.25)]],'sheet_t',['6b8f7a','b0593c','8fa3ad'][i%3],th=.06)
  else:
   for s_ in(x0,x1):
    P.slopes([[(s_,b0,ez+.25),(s_,b1,ez+.25),(c,b1,rz+.25),(c,b0,rz+.25)]],'frosted'if i%3==0 else'glass','ffffff',th=.03,solid=False)
    for k in range(1,4):P.beam((s_,b0+l*k/4,ez+.3),(c,b0+l*k/4,rz+.3),.05,.06,'paintG')
  P.beam((c,b0,rz+.3),(c,b1,rz+.3),.16,.14,'paintG')
  # a kitchen on one side, tables or a second kitchen on the other
  for s_,x in((1,x0),(-1,x1)):
   k=(i*2+(s_>0))%16
   if h<3.2 and s_*(1 if i%2 else-1)>0:P.put('old-notices'if i%4<2 else'old-slats',x+s_*-.28,m,1.1 if i%4<2 else.2,(s_,0));P.put('old-jar',x+s_*.5,[m-1.6,m+1.7],0,(s_,0));continue
   if(i+(s_>0))%5==4:P.put('old-grilltable',x+s_*1.05,[m-1.2,m+1.2],0,(s_,0));P.put('stringLights10',x+s_*.9,m,3.2,(1,0),sx=.52);continue
   P.put('old-counter',x+s_*.95,m,0,(s_,0),sx=1.5,tint=cl[(i*3+(s_>0))%5]);P.put('old-stools',x+s_*1.95,m,0,(s_,0));P.box(x-.04,x+.04,b0+.3,b1-.3,0,3.1,['tile_t','brick_t','render_t'][k%3],['c9d9dc','a0604a','d8b48a'][k%3]);P.box(x+s_*.1,x+s_*.32,m-1.9,m+1.9,2.75,3.4,'paint_t',cl[(k*2+1)%5]);P.word(nm[k],x+s_*.34,m,3.08,(s_,0),3.3,.4,['f4f2ec','efc63f','f4f2ec'][k%3]);P.put('old-flues',x-s_*.2,m+2.2,2.2,(s_,0))
  P.put('old-lantern',[c-1.1,c,c+1.1]if i%2 else[c-.6,c+.6],b0+.05,ez-.1)
  if i%3==1:P.put('old-handcart'if i%2 else'crateStack',c+1.7*(1 if i%4==1 else-1),m,0,(0,1))
  P.flat(box(c-.35,b0,c+.35,b1).buffer(0),.02-.07+.012,'concreteDark')
 P.R.out.T[-1:]=P.R.out.T[-1:]
 # gates at both ends
 for b,f,(x0,x1)in((B[0]-.5,-1,X[0]),(B[-1]+.5,1,X[-1])):
  c=(x0+x1)/2
  for x in(x0+.2,x1-.2):P.post(x,b,-.4,6.,.42,'tileRed')
  P.box(x0-.1,x1+.1,b-.2,b+.2,4.5,5.9,'paint_t','8a2f28');P.word('LADLE LANE',c,b+f*.21,5.2,(0,f),(x1-x0)*.72,.85,'efc63f',off=.06);P.gable(x0-.2,x1+.2,b-.55,b+.55,5.95,.55,tint=TILE,ov=.35,end=.35,ends=('render_t',CREAM));P.put('old-lantern',np.linspace(x0+.9,x1-.9,5),b+f*.45,4.5,tint='ff5a3a')
 P.put('old-signs',X[0][1]-.5,B[0]-.6,3.,(0,-1));return P
# ------------------------------------------------------------------ 3 the chain of courts
def chain(R):
 top=R.find(-113,-684);bot=R.find(-117,-782);P=Place(R,-115.6,-733,-2.4,foot=(-4,4,-40,40));passage(R,135,P.at(0,37),P.at(0,64));passage(R,135,P.at(0,-37),P.at(0,-60))
 for b in(top,bot):R.style(b,F=3.4,gh=4.4,roof='hipany'if b is top else'gable',fam='walk'if b is top else'rend',tint='9c4632'if b is top else'efe3cc',shops=False,name='FOUR COURTS')
 W=[side(P,b,11.)for b in np.linspace(-38,38,20)];x0=max(w[0]for w in W)+.3;x1=min(w[1]for w in W)-.3;g=next(q['p']for q in R.lots if q['piece']==135 and q['use']=='court'and q['p'].contains(Pt(P.at(0,0))));paved(R,g,'plaza')
 def moon(b,mat,tint,shape):
  r=2.15;o=[lambda:Pt(0,1.95).buffer(r,quad_segs=10),lambda:PG([(-2,-.1),(2,-.1),(2,2.4),*[(2*np.cos(t),2.4+1.5*np.sin(t))for t in np.linspace(0,np.pi,13)][1:-1],(-2,2.4)]),lambda:PG([(-1.1,-.1),(1.1,-.1),(2.3,1.6),(2.3,2.9),(1.1,3.9),(-1.1,3.9),(-2.3,2.9),(-2.3,1.6)])][shape]()
  g=box(x0-.25,-.5,x1+.25,4.5).difference(o)
  if shape==0:g=g.difference(box(-1.05,-.1,1.05,.8))
  for x in(x0+1.5,x1-1.5):
   if abs(x)>3.3:g=g.difference(box(x-.55,1.3,x+.55,2.7))
  P.plate(g,b-.18,b+.18,mat,tint);P.plate(o.buffer(.16).difference(o).intersection(box(-9,0,9,9)),b-.24,b+.24,'granite',solid=False);P.gable(x0-.25,x1+.25,b-.3,b+.3,4.5,.42,tint=TILE,ov=.3,end=0)
 moon(21,'render_t','f1ead8',0);moon(1,'brick_t','8c4a3a',1);moon(-19,'render_t','c98a5a',2)
 # a timber gallery along the east side, tiled, one step up
 xg=x1-2.3
 for b0,b1 in((-37.5,-19.4),(-18.6,.6),(1.4,20.6),(21.4,37.5)):
  P.box(xg,x1+.2,b0,b1,-.4,.18,'woodGrey');k=max(2,round((b1-b0)/3.2))
  for b in np.linspace(b0+.3,b1-.3,k+1):P.post(xg+.2,b,.18,3.1,.17);P.beam((xg+.2,b,2.9),(x1,b,3.6),.1,.14,'woodDark')
  P.beam((xg+.2,b0,3.05),(xg+.2,b1,3.05),.16,.22,'woodDark');P.slopes([[(xg-.5,b0,2.95),(xg-.5,b1,2.95),(x1+.25,b1,3.95),(x1+.25,b0,3.95)]],tint=TILE2,under='woodPale');P.put('old-lattice',x1-.02,np.arange(b0+2,b1-1.4,3.6),.3,(-1,0));P.put('old-lantern',xg+.25,np.arange(b0+3.4,b1-1,6.4),2.9)
 c=(x0+xg)/2;K=np.random.default_rng(4)
 # first court: persimmons and jars
 trees(P,[(x0+2.6,32),(x0+2.9,25)],3.2,['old-persimmon'],2);P.put('old-platform',xg-1.6,29,0,(1,0));P.put('old-jars',x0+1.4,28.4,0,(1,0));P.put('old-tap',x0+.9,35.4,0,(1,0));P.put('planterTerracotta',[x0+1,xg-.7],[22.6,35.8]);P.put('benchStone',x0+1.4,23.,0,(1,0))
 # second: still water with stepping stones
 q=box(x0+.9,4.2,xg-1.,18.2).buffer(-.8).buffer(.8);P.prism(q.buffer(.4).difference(q),-.4,.2,'granite');P.prism(q,-.4,.03,'graniteDark'if 0 else'tileGreen');P.flat(q,.1,'water')
 for i,b in enumerate(np.arange(4.9,18.2,1.15)):P.prism(Pt(.45*np.sin(i*1.3),b).buffer(.46,quad_segs=3),0,.24,'rubbleGrey')
 P.put('reeds',[x0+1.9,x0+2.2,xg-2],[16.6,6,9.4],.1);P.put('old-stonelamp',[x0+1.9,xg-.6],[11,19.3]);P.put('shrubFern',[x0+.6,x0+.6,xg-.5],[3.2,19.4,2.6])
 # third: the dye court, cloth drying on lines
 for b,cc in zip((-3.2,-6.2,-9.2,-12.2,-15.2),('2b4c7e','c9743a','7a2b3a','4f7a5a','d9a24a')):
  for x in(x0+.7,xg-.8):P.post(x,b,-.3,5.2,.12,'wood')
  P.beam((x0+.7,b,5.05),(xg-.8,b,5.05),.05,.05,'rope')
  for j,x in enumerate(np.arange(x0+1.5,xg-1.3,1.35)):
   if abs(x+.55)<2.2:z=3.25
   else:z=1.3
   w=1.15;n_=4;p=[(x+w*t/n_,b+.12*np.sin(t*2.2+j),5.0)for t in range(n_+1)]
   T=[]
   for s_ in range(n_):u,v=p[s_],p[s_+1];zz=z+.3*((j*7)%3)*.4;q4=[np.r_[P.at(*u[:2]),5.0],np.r_[P.at(*v[:2]),5.0],np.r_[P.at(v[0],v[1]+.1),zz],np.r_[P.at(u[0],u[1]+.1),zz]];q4=[(q_[0],P.z+q_[2],-q_[1])for q_ in q4];T+=[[q4[0],q4[1],q4[2]],[q4[0],q4[2],q4[3]],[q4[2],q4[1],q4[0]],[q4[3],q4[2],q4[0]]]
   R.tris(np.array(T),'awning_t',[cc,'e9dcc0',cc][j%3])
 for i,(x,b)in enumerate(((x0+1.2,-4.6),(x0+1.2,-7.6),(x0+1.3,-10.7),(x0+1.2,-13.7))):P.prism(Pt(x,b).buffer(.75,quad_segs=3).difference(Pt(x,b).buffer(.62,quad_segs=3)),-.3,.75,'wood');P.prism(Pt(x,b).buffer(.62,quad_segs=3),-.3,.5,'paint_t',['26406b','a8452f','6b2f4a','c98a2a'][i])
 # fourth: tea tables under lanterns
 P.put('cafeBentwood',[c-1.9,c+1.6,c-2.1,c+1.8],[-23,-25.4,-29.6,-33]);P.put('parasolSquare',[c-1.9,c+1.8],[-23,-33],tint='c98a5a');trees(P,[(x0+2.2,-26.5)],3.,['old-persimmon'],9);P.put('cartFood',x0+1.5,-34.5,0,(1,0));P.put('planterBowl',[x0+1,xg-.9],[-20.6,-37]);
 for b in(-22,-27,-32):P.put('stringLights10',(x0+x1)/2,b,4.4,(0,1),sx=(x1-x0)/10)
 return P
# ------------------------------------------------------------------ 4 the great tree, the well and a small shrine
def treecourt(R):
 P=Place(R,593,-538.5,-7.,foot=(-34,34,-13,13));passage(R,122,P.at(0,10),P.at(0,36));passage(R,122,P.at(-30,0),P.at(-58,0));passage(R,122,P.at(20,-10),P.at(20,-38));passage(R,122,P.at(30,2),P.at(56,2))
 g=next(q['p']for q in R.lots if q['piece']==122 and q['use']=='court'and q['p'].contains(Pt(593,-538)));paved(R,g,'plaza');gr=lambda a,b:P.G(a,b)
 # two rings of stone round the trunk, to sit on
 z=gr(-4,0)
 for r,h in((6.2,.42),(4.6,.84)):P.prism(Pt(-4,0).buffer(r,quad_segs=6),z-.4,z+h,'rubbleGrey')
 P.flat(Pt(-4,0).buffer(4.25,quad_segs=6),z+.88,'soil');p=P.at(-4,0);R.out.put('treeOld',*p,P.z+z+.8,1.1,.86,.84,.86);P.prism(Pt(-4,0).buffer(.75),z,z+5,'bark',near=False,skin='655746');P.put('coverFern',[-6,-2.3,-3.2,-5.6],[1.8,2.,-2.4,-2.],z+.86)
 for t in np.arange(0,6.28,.9):P.put('old-stonelamp'if int(t/.9)%3==0 else'planterTerracotta',-4+7.4*np.cos(t),7.4*np.sin(t),ground=True)
 # the rope with paper strips round the trunk
 P.prism(Pt(-4,0).buffer(.98).difference(Pt(-4,0).buffer(.86)),z+2.3,z+2.5,'rope',solid=False)
 for t in np.arange(0,6.28,.7):P.put('sign-letters',99,99,-99)if 0 else P.box(-4+1.*np.cos(t)-.06,-4+1.*np.cos(t)+.06,np.sin(t)-.06,np.sin(t)+.06,z+1.9,z+2.3,'paintW',solid=False)
 # the well
 P.put('old-well',14,-1.5,0,(0,1),ground=True);zz=gr(14,-1.5);P.prism(Pt(14,-1.5).buffer(1.05),zz-.2,zz+.88,'rubbleGrey',near=False);P.prism(Pt(14,-1.5).buffer(3.4,quad_segs=5),zz-.4,zz+.09,'granite');P.put('old-tap',[16.6],[1.2],0,(0,1),ground=True);P.put('old-jar',[12.1,11.7],[1.1,.4],ground=True);P.put('benchStone',[14],[3.1],0,(0,-1),ground=True)
 # the shrine: a deep roof on posts over a raised room, open to the tree
 o=-27.;zf=gr(-27,4)+.75;P.box(-32,-22,-.5,8.5,-.9,zf,'granite');P.steps(-22,4,(1,0),4.2,zf,rise=.16)
 for a in(-31.4,-27,-22.6):
  for b in(.1,7.9):P.post(a,b,zf,zf+3.7,.28,'paintR')
 P.wall((-31.3,.2),(-31.3,7.8),zf,zf+3.5,'render_t','f1ead8',t=.16);P.wall((-31.3,7.8),(-27,7.8),zf,zf+3.5,'render_t','f1ead8',t=.14);P.wall((-27,.2),(-31.3,.2),zf,zf+3.5,'render_t','f1ead8',t=.14)
 P.hip(-32,-22,-.5,8.5,zf+3.7,3.1,tint=TILE,ov=1.3,under='woodPale');P.box(-31.9,-22.1,-.3,.1,zf+3.4,zf+3.72,'paintG');P.box(-31.9,-22.1,7.9,8.3,zf+3.4,zf+3.72,'paintG');P.box(-22.5,-22.1,.1,7.9,zf+3.4,zf+3.72,'paintG');P.box(-30.8,-29.6,2,6,zf,zf+1.,'woodDark');P.put('old-stonelamp',[-30.2],[4.],zf+1.,(1,0),sx=.5,sy=.5,sz=.5);P.put('planterTerracotta',[-30,-30],[2.5,5.5],zf+1.,sx=.5,sy=.5,sz=.5);P.put('old-lantern',[-22.3]*3,[2.,4.,6.],zf+3.4,tint='ff8a4a');P.put('old-lowtable',-26.4,2.4,zf)
 # a red gate on the way from the street
 for b in(-2.3,2.3):P.prism(Pt(-15,b+4).buffer(.2,quad_segs=3),-.6,4.6,'paintR')
 P.box(-15.2,-14.8,.9,7.1,4.5,4.85,'paintR');P.box(-15.3,-14.7,.6,7.4,4.85,5.05,'paintK');P.box(-15.12,-14.88,1.3,6.7,3.75,4.0,'paintR')
 # east end: stalls, tables, play
 P.put('stallPottery',[24],[7.6],0,(0,-1),ground=True);P.put('stallFlowers',[28.6],[6.9],0,(0,-1),ground=True);P.put('cafeFolding',[24,27.6,30],[-5,-8,-4.6],ground=True);P.put('parasolRound',[24,30],[-5,-4.6],ground=True,tint='e9dcc0');P.put('old-platform',[6.5,-14],[9.5,-9.6],ground=True);P.put('benchPark',[4,9,-19],[-10.4,-10.4,-9.4],0,(0,1),ground=True);trees(P,[(32,9.5),(-33.5,-9.5),(19,10)],3.2,['old-persimmon'],8);P.put('old-jars',[-20],[10.4],0,(0,-1),ground=True);P.put('bikeRackFull',[8],[10.6],0,(0,-1),ground=True);P.put('shrubBall',[-33.6,-20.6,-20.4],[10,-.6,9.2],ground=True);return P
# ------------------------------------------------------------------ 5 the tea house on its deck over the pond
def tea(R):
 P=Place(R,-886,-564,3.,foot=(-10,10,-8,8));g=next(q['p']for i,t in R.pieces.items()if i==156 for q in[dict(p=t['blocks'][n])for n in t['greens']]if q['p'].contains(Pt(-886,-562)));pl=P.poly(unary_union([box(-1.8,9,1.8,24),box(-26,13.2,26,16)])).intersection(g.buffer(-.6));paved(R,g.buffer(-.1).difference(pl),'court');zg=P.G(0,0)
 pond=unary_union([Pt(-3,-7).buffer(10.5),Pt(7,-5).buffer(8.5),Pt(-9,1).buffer(6),Pt(3,3).buffer(8)]).buffer(2).buffer(-2);low=min(P.G(*c)for c in pond.exterior.coords);zw=max(P.G(*c)for c in pond.exterior.coords)+.14;paved(R,pl,'plaza');PAVE.extend(F.polys(pl,1.))
 P.prism(pond.buffer(.7,quad_segs=3).difference(pond),low-.5,zw+.12,'rubbleGrey');P.prism(pond,low-.5,zw-.08,'tileGreen');P.flat(pond,zw,'water');zd=zw+.62
 # deck on posts
 D=box(-9,-8.6,9,7.4);P.prism(D,zd-.16,zd,'woodGrey')
 for a in np.linspace(-8.6,8.6,6):
  for b in(-8.3,-3,2.2,7.1):P.post(a,b,low-.6,zd-.16,.24,'wood')
 P.box(-1.8,1.8,7.4,13.6,zd-.16,zd,'woodGrey');P.steps(0,13.6,(0,1),3.6,zd,'woodGrey'if 0 else'granite')
 for a in(-1.7,1.7):
  for b in(7.6,10.4,13.2):P.post(a,b,zd,zd+.95,.12,'paintR')
  P.beam((a,7.5,zd+.95),(a,13.4,zd+.95),.1,.1,'paintR')
 # rail round the deck, open to the south for a drone
 for p,q in(((-8.9,-8.5),(-8.9,7.3)),((8.9,-8.5),(8.9,7.3)),((-8.9,7.3),(-1.9,7.3)),((1.9,7.3),(8.9,7.3)),((-8.9,-8.5),(-2.2,-8.5)),((2.2,-8.5),(8.9,-8.5))):
  L=np.hypot(q[0]-p[0],q[1]-p[1]);n=max(1,round(L/1.7))
  for t in np.linspace(0,1,n+1):P.post(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,zd,zd+.85,.09,'woodDark')
  for z in(.45,.85):P.beam((*p,zd+z),(*q,zd+z),.07,.07,'woodDark')
 # the room: posts, sliding screens, a deep tiled roof
 f=zd+.22;P.box(-6.2,6.2,-5,4.2,zd,f,'woodPale')
 for a in(-6,-2,2,6):
  for b in(-4.8,4.):P.post(a,b,f,f+3.15,.2)
 for a in(-6,6):P.post(a,-.4,f,f+3.15,.2)
 for b,o in((-4.8,(-4,4)),(4.,(-4,4))):
  P.beam((-6.2,b,f+3.05),(6.2,b,f+3.05),.2,.26,'woodDark')
  for a in o:
   for d in(-.95,.95):P.put('old-lattice',a+d,b,f,(0,1 if b>0 else-1),sy=1.38,sx=1.12)
   P.box(a-1.9,a+1.9,b-.04,b+.04,f,f+3.,'paper',near=False,skin='d8d0bf')
 for a in(-6,6):
  P.beam((a,-4.8,f+3.05),(a,4,f+3.05),.2,.26,'woodDark');P.put('old-lattice',a,[-3.6,-1.8],f,(1 if a>0 else-1,0),sy=1.38,sx=1.07);P.box(a-.04,a+.04,-4.6,-.9,f,f+3.,'paper',near=False,skin='d8d0bf')
 P.hip(-6.2,6.2,-5,4.2,f+3.2,3.3,tint=TILE,ov=1.7,under='woodPale');P.put('old-lowtable',[-3.8,-3.8,3.8,3.8],[-2.5,1.8,-2.5,1.8],f);P.put('old-lantern',[-3.8,-3.8,3.8,3.8],[-2.5,1.8,-2.5,1.8],f+3.1,tint='ffd9a0');P.put('old-lantern',[-7.4,7.4,-7.4,7.4],[5.4,5.4,-6.2,-6.2],f+2.9);P.put('old-lowtable',[-7.2,7.2],[-1.5,-1.5],zd);P.put('planterBowl',[-8,8],[6.3,6.3],zd,sx=.7,sy=.7,sz=.7)
 # garden
 P.put('reeds',[-12,-13.6,13.8,6,-5],[-9,-2,-9,-13,-17],ground=True);P.put('old-stonelamp',[-2.9,2.9,-12,15],[14.2,14.2,11,2],ground=True);P.put('benchStone',[-8,8,18],[12.2,12.2,-6],0,(0,-1),ground=True);trees(P,[(-17,8),(18,10)],5.,['pine2','treeCherryGreen'],3);trees(P,[(-18,-13),(19,-13),(12,18)],6.,['treeCherry1','treeCherry2','treeZelkova'],4);trees(P,[(-14,18),(-20,-3),(20,-1)],3.,['old-persimmon'],5)
 P.put('shrubBall',[-13,-15,14,16,11,-10.5,-19],[10,4,7,-3,12,18.5,13],ground=True);P.put('flowerAzalea',[-16,13.4,15.6,-11],[-7,10.6,-15,14.6],ground=True);P.word('REED & KETTLE',0,4.24,f+2.72,(0,1),2.9,.3,'f4f2ec');P.box(-1.7,1.7,4.1,4.2,f+2.5,f+2.95,'woodDark',solid=False);return P
# ------------------------------------------------------------------ 6 the joiner's shop
def joiner(R):
 R.drop([R.find(-1250,-870),R.find(-1222,-871)]);P=Place(R,-1246.5,-876,2.3,foot=(-13,13,-9,7));x0,x1,y0,y1=-14,14,-8.6,7.4;zs=P.G(13,-9)
 g=P.poly(box(-16.5,-10.6,38,26));paved(R,unary_union([q['p']for q in R.lots if q['piece']==158 and q['use']=='yard'and q['p'].intersects(g)]+[P.poly(box(x0,y0,x1,y1)),P.poly(box(x1,y0,33,8))]).intersection(P.poly(box(-16,-9.8,40,30))),'yard')
 P.box(x0-.2,x1+.2,y0-.2,y1+.2,zs-.9,0,'concrete');P.flat(box(x0,y0,x1,y1),.012,'woodGrey')
 BR=('brick_t','c27a5c');ez=5.4
 P.wall((x0,y0),(x1,y0),0,ez,*BR,open=[(1.6,6.4,0,3.7),(8.2,13,0,3.7),(14.8,19.6,0,3.7),(21.6,26.4,1.1,3.7)],mat2='render_t',tint2='e8e2d4');P.wall((x1,y0),(x1,y1),0,ez,*BR,open=[(3,7.6,0,3.9),(10,14,1.4,3.6)],mat2='render_t',tint2='e8e2d4');P.wall((x1,y1),(x0,y1),0,ez,*BR,open=[(2,6,1.4,3.6),(9,14,0,3.9),(17,21,1.4,3.6),(23,26,1.4,3.6)],mat2='render_t',tint2='e8e2d4');P.wall((x0,y1),(x0,y0),0,ez,*BR,open=[(3,7,1.6,3.6),(9,13,1.6,3.6)],mat2='render_t',tint2='e8e2d4')
 # saw-tooth roof: glass to the north
 n=4;w=(x1-x0)/n
 for i in range(n):
  a0,a1=x0+i*w,x0+(i+1)*w;P.slopes([[(a0-.1,y0-.5,ez+.1),(a1,y0-.5,ez+2.5),(a1,y1+.5,ez+2.5),(a0-.1,y1+.5,ez+.1)]],'sheet_t','7f9a94',th=.14,under='woodPale')
  for b in(y0,y1-.24):P.plate(PG([(a0,ez),(a1,ez),(a1,ez+2.4),(a0+.1,ez+.05)]),b,b+.24,*BR)
  P.box(a1-.06,a1,y0,y1,ez+.1,ez+.3,'paintG')
  for b in np.linspace(y0,y1,9):P.box(a1-.05,a1+.05,b-.05,b+.05,ez+.1,ez+2.45,'paintG')
  P.box(a1-.02,a1+.02,y0,y1,ez+.2,ez+2.4,'frosted',solid=False)
 for a in np.linspace(x0+w,x1-w,n-1):
  P.beam((a,y0,ez),(a,y1,ez),.18,.3,'woodDark');P.post(a,-.6,0,ez,.24,'woodDark')
  for d in(-1,1):P.beam((a,-.6,ez-1.3),(a,-.6+d*1.5,ez),.14,.14,'woodDark')
 # sliding doors pushed aside, sign, lamps
 for a,cc in((-8.6,'2f5a46'),(-1.1,'2f5a46'),(5.0,'2f5a46')):P.box(a,a+1.9,y0-.32,y0-.24,.05,3.6,'paint_t',cc,solid=False);[P.box(a+.1,a+1.8,y0-.34,y0-.32,z,z+.1,'woodDark',solid=False)for z in(.3,1.8,3.3)]
 P.box(x0,x1,y0-.4,y0-.2,3.75,3.9,'iron',solid=False);P.box(-7,7,y0-.24,y0-.17,4.2,5.1,'paint_t','2f4a3c',solid=False);P.word('TENON & SON JOINERS',0,y0-.25,4.65,(0,-1),12,.6,'e8dcc0');P.put('wall-lamp',[-12,-6.6,.1,6.9,13],y0+.12,3.9,(0,-1))
 # inside
 P.put('old-workbench',[-10,-10,-3.6,3.4],[-5.2,-1.4,-4.6,-4.9],0,(0,1));P.put('old-workbench',[-4.,3.6],[3.,2.6],0,(0,-1));P.put('old-saw',[-.2,9.2],[1.,-1.6],0,(1,0));P.put('old-timber',[-11.6,-6.6,10.6],6.6,0,(0,-1));P.put('old-chair',[6,6.8,7.6,6.4,7.2,11,11.9],[-6.6,-6.4,-6.7,-5.6,-5.5,3.2,3.4],0,(0,-1),seed=4)
 for i,(a,b)in enumerate(((-7.6,-2.6),(-6.2,-2.2),(-7.,.6),(5.8,-.6),(7.1,.2),(1.6,-1.9))):P.put('old-chair',a,b,3.55+.2*(i%3),(1,0),sy=1.);P.beam((a,b,ez-.05),(a,b,4.4+.2*(i%3)),.02,.02,'rope')
 P.box(8.6,13.7,3.6,7.1,2.9,3.05,'woodPale');P.post(8.7,3.7,0,2.9,.16,'wood');P.box(8.6,13.7,3.58,3.66,3.05,4.0,'woodPale');P.put('old-lockers',11.8,6.8,0,(0,-1));P.put('stair-run',99,99,-99)if 0 else None
 for k in range(12):P.box(7.4-.0,8.5,7.1-k*.3-.3,7.1-k*.3,k*.245,(k+1)*.245,'wood')if 0 else None
 P.put('old-workbench',[-10.,9.6],[2.4,-5.],0,(0,1));P.put('old-timber',[-2.,2.2],6.6,0,(0,-1));P.put('old-chair',[-7.4,-6.6,-8.2,1.6,2.4],[3.4,4.2,4.4,-6.8,-6.4],0,(1,0));P.put('pallet',[6.4,-1.2],[4.6,3.4],0);P.put('palletStack',[13.,-13],[-6.9,5.],0);P.put('crateStack',[-13,12.8],[-7.4,.6],0);P.put('old-lantern',[-10,-3.6,3.4,10],[-3]*4,5.2,tint='ffe2b0')
 P.steps(x1,y0+5.3,(1,0),5.,0,'concrete');P.prism(PG([(-5,y1+.2),(0,y1+.2),(0,y1+3.5),(-5,y1+3.5)]),zs-.5,.0,'concrete')
 # open timber store along the back of the yard, and the yard itself
 for i,a in enumerate(np.arange(16.,33,4.)):
  for b in(8.,12.4):P.post(a,b,-2.5,3.5+(b>9)*.8,.2,'wood')
 P.slopes([[(15.3,7.2,3.4),(32.8,7.2,3.4),(32.8,13.1,4.4),(15.3,13.1,4.4)]],'sheet_t','b0593c',th=.08,under='woodGrey');P.put('old-timber',[18,22,26,30],11.2,0,(0,-1),ground=True);P.put('old-timber',[18,26],9.0,0,(0,1),ground=True)
 P.put('truckSmall',23,2.6,0,(-1,0),ground=True,tint='3f5a78');P.put('pallet',[29,29.4,17.4],[-2,-4,-5.6],ground=True);P.put('palletStack',[31,30.6],[4,-6.6],ground=True);P.put('skip',19.4,-5.6,0,(0,1),ground=True);P.put('old-handcart',26.5,-5.,0,(.6,-.8),ground=True);trees(P,[(32,-8)],3.,['old-persimmon'],3);return P
# ------------------------------------------------------------------ 7 the long stair to the river, and the lookout terrace
def stair(R):
 a,b=np.array([-693.3,-271.5]),np.array([-702.6,-217.5]);L=np.hypot(*(b-a));v=(b-a)/L;deg=np.degrees(np.arctan2(v[1],v[0]))-90;P=Place(R,*a,deg,z=0.);R.drop(R.find(-692,-232));H=lambda s,x=0.:float(R.height(*P.at(x,s)))
 w=2.25;s=2.6;lane=P.poly(box(-2.4,1,2.4,L));R.holes.append(lane);k=0;zs=[]
 while s<L-1.2: # one tread after another, a landing every eleven
  t=1.9 if k%12==11 else .42;top=max(H(s,-2),H(s,2),H(s))+.06;low=min(H(s+t,-2),H(s+t,2))-.5
  P.box(-w,w,s,s+t,low,top,'granite'if k%12!=11 else'slab');
  if k%12!=11:P.box(-w,w,s+t-.06,s+t+.012,top-.05,top+.012,'concreteDark',solid=False)
  zs.append((s,t,top,k%12==11));s+=t;k+=1
 for(s,t,z,l)in zs: # handrail in the middle, planters and lamps on landings
  if l:P.put('old-stonelamp',-1.9,s+.9,z);P.put('planterTerracotta',1.8,s+.95,z,sx=.7,sy=.7,sz=.7)
 run=[q for q in zs if not q[3]]
 for i in range(0,len(run)-4,4):
  p,q=run[i],run[i+4]
  if q[0]-p[0]<2.:P.beam((0,p[0]+.2,p[2]+.95),(0,q[0]+.2,q[2]+.95),.06,.06,'steel');P.box(-.03,.03,p[0]+.17,p[0]+.23,p[2],p[2]+.95,'steel',solid=False)
 # the terrace: level with the lane near the top, standing on arches above the river side
 bl=unary_union([t['b']for t in R.pieces.values()]);x0,x1=3.,21.;s0,s1=27.,49.;g=P.poly(box(x0-.2,s0-3,x1+.3,s1+2.5));R.drop([q for q in R.within(g.buffer(-.4))]);z=H(s0+.4)+.12;paved(R,g,'plaza');gl=min(H(s1,x0),H(s1,x1));
 P.box(x0,x1,s0,s1,z-.45,z,'slab');P.box(x0,x1,s0-.4,s0,min(H(s0,x0),H(s0,x1))-.6,z,'rubble');P.box(x0,x1,s0-3.,s0-.3,z-3.,z-.0,'slab') # back part sits in the hill
 N=3;wa=(x1-x0)/N
 for d in(0,1): # arches on the river side and on the lane side
  for i in range(N if d==0 else 3):
   if d==0:
    a0=x0+i*wa;zz=gl-.8;r=wa/2-.7;c=a0+wa/2;zsp=max(gl+2.2,z-1.1-r*.62);o=PG([(c-r,zz-1),(c+r,zz-1),(c+r,zsp),*[(c+r*np.cos(t),zsp+(z-1.1-zsp)*np.sin(t))for t in np.linspace(0,np.pi,13)][1:-1],(c-r,zsp)]);P.plate(box(a0,zz,a0+wa,z-.02).difference(o),s1-.6,s1,'rubble')
   else:
    l=(s1-.6-s0)/3;a0=s0+i*l;zz=min(H(a0,x0),H(a0+l,x0))-.8;gr=max(H(a0,x0),H(a0+l,x0));r=l/2-.8;c=a0+l/2
    if z-.9-gr<3.2:P.plate(box(a0,zz,a0+l,z-.02),x0,x0+.5,'rubble',turn=True);continue
    zsp=gr+1.6;o=PG([(c-r,gr-3),(c+r,gr-3),(c+r,zsp),*[(c+r*np.cos(t),zsp+(z-.9-zsp)*np.sin(t))for t in np.linspace(0,np.pi,13)][1:-1],(c-r,zsp)]);P.plate(box(a0,zz,a0+l,z-.02).difference(o),x0,x0+.5,'rubble',turn=True)
 P.plate(box(s0,gl-.8,s1-.6,z-.02),x1-.5,x1,'rubble',turn=True)
 for i in range(1,N):
  for s_ in(s0+6.5,s0+13):
   zz=H(s_,x0+i*wa);
   if z-zz>2.4:P.post(x0+i*wa,s_,zz-.5,z-.45,.6,'rubble')
 # under the arches: a boat mender's store and a soup table
 P.put('old-grilltable',[x0+3,x0+9.,x0+14.6],[s1-3.4,s1-4,s1-3.2],gl+.05-0.,ground=True);P.put('old-counter',x0+8.,s1-8.4,0,(0,1),sx=1.4,ground=True,tint='2b4c7e');P.put('old-lantern',[x0+3,x0+9,x0+15],s1-3.,z-.5);P.put('crateStack',[x1-1.6,x1-1.8],[s1-6,s1-8],ground=True);P.put('old-handcart',x0+13,s1-7.,0,(1,0),ground=True)
 # on top: balustrade, pavilion, tree, tables
 rail=lambda p,q:[P.put('balustrade',p[0]+(q[0]-p[0])*(i+.5)/n,p[1]+(q[1]-p[1])*(i+.5)/n,z,((q[1]-p[1])/l,-(q[0]-p[0])/l),sx=l/n/2)for l in[np.hypot(q[0]-p[0],q[1]-p[1])]for n in[max(1,round(l/2))]for i in range(n)]
 rail((x0+.2,s1-.25),(x1-.2,s1-.25));rail((x0+.25,s0+5.5),(x0+.25,s1-.2));rail((x1-.25,s0),(x1-.25,s1-.2))
 for p,q in(((x0,s1-.4),(x1,s1-.1)),((x0+.1,s0+5.5),(x0+.4,s1)),((x1-.4,s0),(x1-.1,s1))):P.box(p[0],q[0],p[1],q[1],z,z+.95,'stone',near=False,skin='cfc8b8')
 P.box(2.,x0+.1,s0-.2,s0+4.6,H(s0+4.6)-1.,z,'slab');c=(x1-5.,s1-6.)
 for i in range(6):t=i*np.pi/3+.52;P.prism(Pt(c[0]+3.1*np.cos(t),c[1]+3.1*np.sin(t)).buffer(.15,quad_segs=3),z,z+3.2,'paintR')
 h=[(c[0]+4.3*np.cos(i*np.pi/3+.52),c[1]+4.3*np.sin(i*np.pi/3+.52),z+3.)for i in range(6)];P.slopes([[h[i],h[(i+1)%6],(*c,z+5.4)]for i in range(6)],tint=TILE,under='woodPale');P.prism(Pt(*c).buffer(3.5,quad_segs=2),z,z+.16,'granite');P.put('benchRound',*c,z+.16);P.put('old-lantern',*c,z+4.2);[P.beam(h[i],(*c,z+5.45),.16,.14,'roofTile_t',TILE)for i in range(6)]
 P.prism(Pt(x0+4.6,s0+13.5).buffer(1.7,quad_segs=4),z,z+.5,'rubbleGrey');p=P.at(x0+4.6,s0+13.5);R.out.put('treeCherry2',*p,z+.45,2.,.72,.74,.72);P.put('cafeMetal',[x0+4,x0+9,x0+8.4],[s0+19,s0+18.6,s0+8],z);P.put('parasolRound',[x0+9,x0+8.4],[s0+18.6,s0+8],z,tint='c8452f');P.put('benchPark',[x0+13,x0+9.5],[s0+1.,s0+1.],z,(0,1));P.put('planterStone',[x1-1.6,x0+1.5],[s0+8,s0+8.6],z);P.put('lampIron',[x0+1,x1-1,x0+1.],[s1-1.2,s0+1,s0+1],z);P.put('stallFruit',x1-3.4,s0+4,z,(-1,0));return P
# ------------------------------------------------------------------ 8 the cinema on the wedge
def cinema(R):
 tip=np.array([121.,-50.4]);us=np.array([.992,.125]);un=np.array([.853,.522]);R.drop([R.find(x,y)for x,y in((130,-46),(147,-42),(155,-38),(163,-36))]);R.skip_lot(box(119,-52,143,-47.5))if 0 else R.clear(box(112,-58,122,-46))
 P=Place(R,*tip,np.degrees(np.arctan2(us[1],us[0])),foot=(9,49,1,14));t=np.arctan2(un[1],un[0])-np.arctan2(us[1],us[0]);k=np.tan(t);top=lambda a:k*a-.25
 W=lambda a0,a1:PG([(a0,.3),(a1,.3),(a1,top(a1)),(a0,top(a0))]);e=side(P,4.,60.,30.)[1]-.12;A1=min(e,48.5);A0=11.;M=24.;paved(R,P.poly(PG([(2,.1),(A1,.1),(A1,top(A1)),(2,top(2)+.05)])),'plaza')
 zl=min(P.G(A0,.3),P.G(A1,.3),P.G(A1,top(A1)),P.G(A0,top(A0)))-.8;RD=('tile_t','a8483a');CR=('render_t','f1ead8');hF,hA=8.4,12.6
 P.prism(W(A0-.4,A1),zl,0,'granite');P.prism(W(A0,M),.0,.012,'marble',solid=False);P.prism(W(M,A1),0,.012,'clothRed',solid=False)
 Yt0,Ytm,Yt1=top(A0),top(M),top(A1)
 # foyer: glass and cream tiles, open at the tip and on the avenue
 P.wall((A0,Yt0),(A0,.3),0,hF,*CR,open=[(.35,Yt0-.3-.35,0,3.6),(.6,Yt0-.9,4.6,7.4)]);P.wall((A0,.3),(M,.3),0,hF,*CR,open=[(1.,4.6,0,3.5),(5.6,8.4,.5,3.3),(9.3,12.2,.5,3.3),(1.2,11.8,4.8,7.)]);ln=np.hypot(M-A0,Ytm-Yt0);P.wall((M,Ytm),(A0,Yt0),0,hF,*CR,open=[(1.2,4.2,.6,3.2),(5.4,8.4,.6,3.2),(1.4,ln-2,4.8,7.)])
 for a0,a1,z0,z1,q in((5.6,8.4,.5,3.3,0),(9.3,12.2,.5,3.3,0),(1.2,11.8,4.8,7.,1)):
  P.box(A0+a0,A0+a1,.28,.32,z0,z1,'glass',solid=False);[P.box(A0+x-.05,A0+x+.05,.2,.4,z0,z1,'brass')for x in np.linspace(a0,a1,3 if not q else 9)]
 P.prism(W(A0,M),hF,hF+.3,'render_t','e9dcc0');P.prism(W(A0-.2,M+.1).difference(W(A0+.3,M).buffer(-.25)),hF+.3,hF+1.,*CR);P.prism(W(A0+.3,M-.1).buffer(-.3),hF-.35,hF-.05,'plaster',solid=False)
 # canopy round the tip, with bulbs below and a name board above
 cn=PG([(A0-5.,-1.9),(M-3,-1.9),(M-3,.1),(A0-.1,.1),(A0-.1,Yt0+.1),(A0+6,top(A0+6)+.2),(A0+5.4,top(A0+6)+1.9),(A0-5.,Yt0+.4)]).buffer(-.5).buffer(.5);P.prism(cn,3.95,4.35,'paint_t','8a2f28');P.prism(cn.buffer(.03).difference(cn.buffer(-.2)),4.02,4.16,'lampWarm',solid=False)
 for x in np.arange(A0-4,M-3.5,1.1):P.put('wall-lamp',99,99,-99)if 0 else P.box(x-.07,x+.07,-1.,-.86,3.88,3.94,'bulb',solid=False)
 P.box(A0+.4,M-3.4,-1.86,-1.7,4.4,5.5,'lampW',solid=False);P.word('LAST SHOW AT NINE',(A0+M-3)/2,-1.88,4.95,(0,-1),8.2,.62,'20242a');P.box(A0-4.9,A0-4.75,-1.3,Yt0-.1,4.4,5.5,'lampW',solid=False);P.word('TONIGHT',A0-4.92,(Yt0-1.4)/2,4.95,(-1,0),3.4,.62,'8a2f28')
 # the tall blade at the tip
 P.box(A0-.5,A0+.5,1.2,Yt0-.9 if Yt0>3.4 else 2.4,hF-2.,20,'paint_t','2f5a5a');P.box(A0-.62,A0+.62,1.1,(Yt0-.9 if Yt0>3.4 else 2.4)+.1,19.8,20.5,'brass');ym=(1.2+(Yt0-.9 if Yt0>3.4 else 2.4))/2
 for i,c in enumerate('LOW MOON'):
  for f in(-1,1):P.word(c,A0,1.2-.02 if f<0 else(Yt0-.9 if Yt0>3.4 else 2.4)+.02,18.7-i*1.28,(0,f),.95,1.05,'ffe6a8',off=.06)
 # foyer things
 P.box(15.,18.6,top(15)-2.6,top(15)-1.7,0,1.1,'brass');P.box(14.8,18.8,top(15)-2.7,top(15)-1.6,1.1,1.16,'marble',solid=False);P.put('benchModern',[20.],[1.3],0,(0,1));P.put('old-lantern',[14,17,20],[3.4,4.4,5.4],hF-.5,tint='ffd9a0');P.put('planterBowl',[22.6,13.],[1.3,1.2],0,sx=.7,sy=.7,sz=.7);P.put('old-notices',20.,top(20)-.5,1.2,(.52,-.85))
 # auditorium: red brick tiles outside, dark inside, a rake of seats facing the screen
 P.wall((M,.3),(A1,.3),0,hA,*RD,open=[(14.5,18.3,0,3.4)],mat2='clothRed');P.wall((A1,.3),(A1,Yt1),0,hA,*RD,mat2='paintK');P.wall((A1,Yt1),(M,Ytm),0,hA,*RD,mat2='clothRed');P.wall((M,Ytm),(M,.3),0,hA,*RD,open=[(Ytm/2-2.1,Ytm/2+1.9,0,3.3)],mat2='clothRed')
 P.prism(W(M-.15,A1),hA,hA+.35,'concrete');P.prism(W(M-.2,A1+.02).difference(W(M+.4,A1-.4).buffer(-.3)),hA+.35,hA+1.1,*RD)
 mid=(.3+top(40))/2;P.plate(box(1.6,1.8,Yt1-2.,8.6),A1-.85,A1-.78,'lampW',turn=True);P.box(A1-.62,A1-.3,.45,Yt1-.3,0,hA-.02,'paintK');P.plate(box(1.2,1.4,Yt1-1.6,9.).difference(box(1.6,1.8,Yt1-2.,8.6)),A1-.9,A1-.6,'woodDark',solid=False,turn=True);P.box(A1-3.2,A1-.6,1.2,Yt1-1.6,0,.7,'woodDark')
 for i,a in enumerate(np.arange(M+6.5,A1-6,1.35)):
  yt=top(a)-1.5;n=int((yt-1.2-2.6)//1.72);y=np.array([1.2+.86+j*1.72+(2.6 if j>=n/2 else 0)for j in range(n)]);h=.0;P.put('old-seats',a,y,h,(1,0))
 P.box(M+.3,M+3.,.6,Ytm-.1,3.9,4.2,'woodDark');P.put('old-lantern',[M+5,M+12,M+19],[mid]*3,8.5,tint='ffb060');P.put('old-lantern',[M+2],[Ytm/2],3.9)
 for a in np.arange(M+4,A1-2,4.2):P.box(a-.5,a+.5,.44,.6,2.2,6.,'brass',solid=False);P.box(a-.3,a+.3,.6,.64,2.6,5.6,'lampWarm',solid=False)
 P.steps(M+16.4,.15,(0,-1),4.2,0);P.steps(A0+2.8,.15,(0,-1),4.,0);P.steps(A0-.4,Yt0/2+.1,(-1,0),Yt0-.9,0);P.put('old-persimmon1',A0-6,1.6,0,ground=True)if 0 else None
 P.word('THE LOW MOON PICTURE HOUSE',(M+A1)/2,.3-.16,10.4,(0,-1),16,.9,'f4e6c0',off=.05)
 for a in(M+1,M+7.5,A1-1):P.box(a-.35,a+.35,.05,.16,0,hA+1.5,*CR,solid=False)
 P.put('roof-plant',[A1-8],[6],hA+.35);P.put('roof-tank-steel',[M+5],[4],hA+.35);P.put('roof-dish',[M+2.],[2.],hA+.35);P.put('aBoard',[A0-2.4],[-.3],0,(-1,0),ground=True);return P
ALL=dict(bath=bath,alley=alley,chain=chain,treecourt=treecourt,tea=tea,joiner=joiner,stair=stair,cinema=cinema)
