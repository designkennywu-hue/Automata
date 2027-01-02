"""The places made by hand. prepare() makes room before the run; build() fills them at the end."""
import numpy as np,shapely as sh
from shapely.geometry import box,Point as Pt,LineString as LS,Polygon as PG
from shapely.ops import unary_union
import fronts as F
from book import yaw
from mason import Mason,ring,rot,col,polys
E,N_,W_,S_=np.array([1.,0]),np.array([0,1.]),np.array([-1.,0]),np.array([0,-1.])
def block(R,x,y):return max((g for t in R.pieces.values()for g in t['blocks']if g.contains(Pt(x,y))),key=lambda g:g.area)
def half(g,a,b):
 """Part of g with a<y<b."""
 m=g.bounds;return g.intersection(box(m[0]-1,a,m[2]+1,b))
SITES=dict(linden=(-437,1360),library=(-155,1780),palm=(-110,1287),hall=(3394,1366),market=(3838,1633),walk=(3427,1491))
def prepare(R):
 R.P_={};C=lambda k,g,b=True:(R.P_.__setitem__(k,g),R.clear(g,b))
 C('linden',block(R,-437,1360).buffer(-.6));C('library',block(R,-155,1780).buffer(-.6))
 pk=[t['blocks'][n]for i,t in R.pieces.items()for n in t['greens']];at=lambda x,y:max((g for g in pk if g.distance(Pt(x,y))<8),key=lambda g:g.area)
 C('palm',at(-150,1350).buffer(-.5),False);C('canal',at(-2500,1400).buffer(-.5),False);C('west',at(-850,1715).buffer(-.5),False)
 C('hall',box(3376,1341,3411,1384.5),False);C('walk',unary_union([box(3353,1488.2,3502,1494.2)]),False)
 C('market',box(3813.5,1598,3861.5,1668),False)
 C('allot',box(-636,3052,-560,3168),False)
 # towers round the market and elsewhere grow to Taichung height
 for b in R.buildings:
  if b['z']!='estate'or b.get('low')or b.get('tiers'):continue
  c=sh.get_coordinates(b['p'].minimum_rotated_rectangle);a=sorted([np.hypot(*(c[1]-c[0])),np.hypot(*(c[2]-c[1]))]);g=np.random.default_rng([b['seed']if'seed'in b else int(b['xy'][0]),int(b['xy'][1])])
  if b['alone']and a[1]<30 and 220<b['area']<700:R.style(b,floors=int(g.integers(13,22)),shops=bool(g.random()<.45),roof='flat',escape=0);b['crown']=g.random()<.75;b['h']=45.;b['keep']=True
  elif b['alone']and a[0]<18 and a[1]>35:
   R.style(b,floors=int(np.clip(round(b['h']/3.4)+g.integers(0,4),5,12)),roof=['flat','garden','step'][int(g.integers(3))]);b['farm']=b['over']['roof']=='step';b['crown']=not b['farm']and g.random()<.3
  elif b['area']>330 and g.random()<.35:R.style(b,roof='step');b['farm']=True
 # a few plots come with hair-thin corners that no bay fits on: take the corners off
 for b in R.buildings:
  if b['id']in('200-12','128-1437','128-1239','128-1238','128-1268'):
   q=b['p'].buffer(-.6,join_style='mitre').buffer(.6,join_style='mitre').simplify(.35);q=max(polys(q),key=lambda g:g.area)
   b['p']=sh.geometry.polygon.orient(q);b['area']=q.area;R.changed.add(b['piece'])
 R._tree=None
 # roof farms over the low quarters
 for b in R.buildings:
  if b['z']in('linden','brick','orchard','pastel')and not b.get('low')and 130<b['area']<900 and b['h']>8 and np.random.default_rng([int(abs(b['xy'][0])),int(abs(b['xy'][1])),3]).random()<.16:R.style(b,roof='step');b['farm']=True
def build(R,C):
 m=Mason(R);R.mason=m;V={}
 for f in(linden,library,palm,hall,market,walk,canal,allotments,west,junctions,courts,pockets,verges):
  try:f(R,m,C,V)
  except Exception as e:
   import traceback;traceback.print_exc();m.bad.append((f.__name__,str(e)))
 R.V_=V
 for q in m.bad:print('  place fault:',q)
# ---------------------------------------------------------------- Linden Gardens: a square on a slope, in three decks
def linden(R,m,C,V):
 B=R.P_['linden'];x0,y0,x1,y1=B.bounds;cx=-433.;st='e6dac2'
 edge=lambda x:1411.25+(x+470.4)*.0732 # the north side runs a little askew
 U=half(B,y0,1336);M=half(B,1336,1374);L=half(B,1374,y1);zu,zm=m.top(U)+.08,m.top(M)+.08;cave=B.intersection(box(x0-1,1402.6,-444,1430));court=box(-464,1380,-443.5,1400);g1=edge(-431)-8.4;gs=box(-437,g1,-425,y1+3)
 zl=max(m.top(L.difference(gs))+.08,m.top(cave)+3.7);zc=m.top(court)+.06;zk=m.top(cave)+.05
 m.deck(U,zu,tint=st);cut=box(cx-6.5,1336,cx+6.5,1341);m.deck(M.difference(cut),zm,tint=st);cut2=box(-437,1374,-427,1380)
 body=L.difference(unary_union([cave,court,gs,cut2]));m.deck(body,zl,tint=st)
 m.deck(cut,zm,tint=st);m.stairs((cx,1336),N_,12.6,zu,zm,foot=zm-.5);m.deck(cut2,min(zl,zm),tint=st)
 if zm>zl:m.stairs((-432,1374),N_,9.6,zm,zl,foot=zl-.5)
 else:m.mass(cut2,zl-.6,zl,'ashlar_t',st,'slab','d8d0c0',floor=True);m.stairs((-432,1374),S_,9.6,zl,zm,foot=zm-.3)
 # the sunken pool court
 m.deck(court,zc,ttint='cfc6b4');m.stairs((-443.5,1390),W_,7,zl,zc,foot=zc-.3);p=box(-461,1383,-450.5,1397);m.mass(p.buffer(.45,join_style='mitre').difference(p),zc-.2,zc+.42,'stone_t','f0e6d2');m.water(p,zc+.27)
 for a,b in((-459,1386),(-453,1394),(-454,1385.5)):m.put('garden-lilies',a,b,zc+.28,a*.7)
 m.put('fountainBasin',-455.7,1390,zc+.1,0,.9);m.bed(box(-464,1380,-443.5,1381.6),zc,.55,seed=3);m.bed(box(-464,1398.4,-443.5,1400),zc,.55,seed=4);m.bed(box(-464,1381.6,-462.6,1398.4),zc,.55,seed=5)
 for y in(1383.5,1396.5):m.put('benchStone',-447.3,y,zc,yaw(W_));m.put('garden-palmmid',-445.4,y,zc+.02,y,.62)
 # the grotto under the lower deck, open to the street in the north
 m.deck(cave,zk,ttint='b8aa94');m.mass(cave,zl-.35,zl,'stone_t',st,'slab','d8d0c0',under=True,floor=True);k=4;xa,xb=-470.2,-444.;w=(xb-xa)/k
 for i in range(k+1):
  x=min(xb-.5,max(xa+.6,xa+i*w));q=box(x-.4,edge(x)-1.2,x+.4,edge(x)-.15);m.mass(q,zk-.3,zl-.35,'ashlar_t',st)
 m.mass(unary_union([cave.intersection(box(x0-1,1402,-444,1403)),cave.intersection(box(-444.4,1402,-444,1420))]),zk,zl-.35,'ashlar_t','c98f6a')
 for i in range(k):
  x=xa+(i+.5)*w;y=edge(x);m.put('cafeMetal',x-1.3,y-2.6,zk,i,1.);m.put('cafeBentwood',x+1.5,y-4.3,zk,i+.5);m.put('garden-pendant',x,y-3.4,zl-1.75,0);m.put('garden-pendant',x,y-6.6,zl-1.75,0)
 m.mass(box(-465,1404.6,-449,1405.3),zk,zk+1.05,'woodPale','ffffff','marble','ffffff')
 for x in(-465,-462.9,-451.1,-449):m.put('garden-shelf',x,1403.2,zk,yaw(N_))
 m.put('planterBowl',-468,1405,zk);m.put('planterBowl',-446,1405,zk);d=np.array([1,.0732])/np.hypot(1,.0732);n=np.array([-d[1],d[0]]);m.word('GROTTO CAFE',(-457,edge(-457)),-d,n,zl-.03,6,.3,'7c1f22')
 zg=m.g(-464,edge(-464)+.6);zk-zg>.1 and m.stairs(np.array([-464.2,edge(-464.2)]),n,7,zk,zg+.03)
 # the grand steps up from the north street
 m.deck(box(-437,g1,-425,g1+1.1),zl,tint=st);zg=m.g(-431,edge(-431)+.6)+.05;m.stairs((-431,g1+1.1),N_,11.8,zl,zg)
 for x in(-438.4,-423.6):m.put('planterBowl',x,edge(x)-1.3,zl)
 # bandstand in the middle
 by=1356;o=ring((cx,by),5.4,8,np.pi/8);zo=zm+.68;m.mass(o,zm-.1,zo,'brick_t','94604c','woodPale','ffffff',floor=True);m.put('garden-bandstand',cx,by,zo,0,1.,'6f9a8a',tone=False);m.stairs((cx,by-4.99),S_,2.6,zo,zm,foot=zm-.1);m.row('garden-chairs',(cx-1.6,by+1),(cx+1.6,by+1),zo)
 for a in np.arange(0,2*np.pi,np.pi/6):
  if abs(a-1.5*np.pi)<.4 or abs(a-.5*np.pi)<.4:continue
  q=(cx+9.5*np.cos(a),by+9.5*np.sin(a));m.put('benchPark',*q,zm,yaw(np.array([-np.cos(a),-np.sin(a)])))
 def lawn(g,z,n,seed,hedge=True):
  for q in polys(g,6):
   m.mass(q.difference(q.buffer(-.2,join_style='mitre')),z,z+.28,'stone_t','d8cbb0');m.mass(q.buffer(-.2,join_style='mitre'),z-.1,z+.18,'grass','7d9a58',floor=True);i=q.buffer(-.8);m.many(['flowerBedPurple','flowerBedWhite','flowerRose','flowerBedYellow'],i.difference(q.buffer(-2.)),n,z+.18,(.6,.85),1.2,seed);c=np.array(sh.geometry.polygon.orient(q.buffer(-1,join_style='mitre')).exterior.coords)[:-1]
   for v in c:m.put('garden-clip-cone',*v,z+.18,0,1.05)
 W=lambda a,b,c,d:box(a,b,c,d).intersection(B.buffer(-4.2))
 for g,z,n_ in((W(-466,1341,-447,1371),zm,26),(W(-419,1341,-400,1371),zm,22),(W(-456,1305.5,-442,1331),zu,26),(W(-424,1305.5,-407.5,1318),zu,20),(W(-424,1322,-407.5,1332),zu,18),(W(-420,1383,-402,1402),zl,20)):lawn(g,z,n_,int(g.bounds[0]+g.bounds[1]+2000))
 T=[(-449,1312,zu),(-449,1325,zu),(-413,1311.7,zu),(-420,1311.7,zu),(-416,1327,zu),(-460,1348,zm),(-460,1364,zm),(-411,1348,zm),(-411,1364,zm),(-411,1393,zl),(-416,1388,zl)]
 for i,(x,y,z)in enumerate(T):m.put(['treePlane2','treeCherry1','treePlane1','treeZelkova2'][i%4],x,y,z+.15,i,.85)
 for y in(1307,1314,1321,1328):
  for x in(-440.6,-425.6):m.put('benchPark',x,y,zu,yaw(E if x<cx else W_))
 for y in(1310.5,1317.5,1324.5):
  for x in(-440.3,-425.9):m.bed(ring((x,y),.85,10),zu,.4,plants=('flowerBedWhite','flowerBedPurple'),seed=int(y));m.put('treeCrape',x,y,zu+.3,y,.72)
 m.put('statueBronze',cx,1318,zu+1.9);m.put('plinth',cx,1318,zu);m.put('garden-kiosk',-440,1377.5,zl,.3,1.,'2f5d57',tone=False)
 for x,y in((-422.3,1385),(-422.3,1391),(-422.3,1397),(-439.5,1384.5),(-439.5,1396)):m.put('cafeBentwood',x,y,zl,y);m.put('parasolRound',x,y,zl,0,1,['c8452f','d9a22e'][int(y)%2],tone=False)
 for x,y,z in((cx-7.6,1334,zu),(cx+7.6,1334,zu),(cx-7.6,1344,zm),(cx+7.6,1344,zm),(-438.5,1372,zm),(-425.5,1372,zm),(-439,1401.5,zl),(-424,1402,zl),(cx-6,1301.6,zu),(cx+6,1302.2,zu)):m.put('lampGlobes',x,y,z)
 b='balustrade';south=box(cx-7.5,y0-3,cx+7.5,1304);ga=[box(cx-7,1330,cx+7,1345),box(-437.5,1368,-426.5,1384),box(-437,g1-1,-425,y1+3)]
 m.rail(U,zu,b,[south]+ga);m.rail(M,zm,b,ga);top=unary_union([body.buffer(.01),cave.buffer(.01)]);top=max(polys(top),key=lambda g:g.area);m.rail(PG(top.exterior),zl,b,ga+[box(x0-2,1371,x1+2,1375)])
 for a,e in(((-464.3,1379.7),(-443.2,1379.7)),((-443.2,1400.3),(-464.3,1400.3)),((-464.3,1400.3),(-464.3,1379.7)),((-443.2,1379.7),(-443.2,1386.4)),((-443.2,1393.6),(-443.2,1400.3))):m.row(b,a,e,zl,size=2.,low=.9)
 ys=1302.1;zs=m.g(cx,ys-.9);zu-zs>.2 and m.stairs((cx,ys),S_,13,zu,zs+.02)
 m.word('LINDEN GARDENS',(-457,1389),E,S_,zl-.1,.1,.01)if False else None
 V['linden']=(-446,1428,-446,1400,3.,-3);V['pool']=(-440.5,1390,-460,1390,1.9,10);V['band']=(-436,1304,-432,1356,3.2,3)
# ---------------------------------------------------------------- the library, open to its garden along the avenue
def library(R,m,C,V):
 B=R.P_['library'];x0,y0,x1,y1=B.bounds;D=box(-154,y0+2.5,-103,1795).intersection(B);z=m.top(D)+.06;m.deck(D,z,tint='d9cfbd')
 h=4.9;X0,X1,Y0,Y1=-149,-107,1766,1791;wall='efe7d8'
 m.mass(box(X0,Y1-.4,X1,Y1),z,z+h,'concrete_t',wall)
 for a,b in((1766+4.5,1776),(1781,Y1-.4)):m.mass(box(X0,a,X0+.4,b),z,z+h,'concrete_t',wall)
 m.mass(box(X1-.4,Y0+5,X1,Y1-.4),z,z+h,'concrete_t',wall);m.mass(box(X0,1776,X0+.4,1781),z+3.6,z+h,'concrete_t',wall)
 for i in range(8):x=X0+.5+i*(X1-X0-1)/7;m.mass(box(x-.18,Y0-.18,x+.18,Y0+.18),z,z+h,'concretePale','ffffff')
 for i in range(1,7):x=X0+.5+i*(X1-X0-1)/7;m.mass(box(x-.16,1778.4,x+.16,1778.7),z,z+h,'woodPale','ffffff')
 ro=box(X0-2.6,Y0-3.2,X1+2.6,Y1+.8);sk=unary_union([box(X0+4+i*9,1772,X0+8.5+i*9,1775.5)for i in range(4)]);m.mass(ro.difference(sk),z+h,z+h+.22,'woodPale','e0cba8',under=True);m.mass(ro.buffer(.12,join_style='mitre').difference(sk),z+h+.22,z+h+.75,'concrete_t','f0ebe0','gravel','b8b2a4',floor=True)
 for i in range(4):
  for j in range(5):x=X0+4.4+i*9+j*.95;m.mass(box(x-.04,1772,x+.04,1775.5),z+h+.1,z+h+.5,'paintW','ffffff',skin=False)
 for i in range(13):x=X0+2+i*3.1;m.mass(box(x-.09,Y0-3,x+.09,Y1-.4),z+h-.34,z+h,'woodPale','e0cba8',under=True)
 m.word('GARDEN LIBRARY',((X0+X1)/2,Y0-3.32),E,S_,z+h+.48,11,.44)
 m.lay(box(X0+.4,Y0+.2,X1-.4,Y1-.4),'woodPale','f4ead8',z+.03)
 for i in range(11):
  x=X0+3+i*3.5
  if x<X1-2:m.put('garden-shelf',x,Y1-.85,z,yaw(S_))
  if i%3!=2 and x<X1-3:
   for y in(1786.2,1783.2,):m.put('garden-shelf',x,y-.22,z,yaw(S_),1.,seed=i);m.put('garden-shelf',x,y+.22,z,yaw(N_),1.,seed=i+5);m.base(F.solid(box(x-.9,y-.06,x+.9,y+.06),z,z+1.9,0,0),col('a88458'))
 for i in range(5):
  x=X0+6+i*7.6;m.put('garden-readtable',x,1770.6,z,0,1);m.base(F.solid(box(x-1.2,1770.4,x+1.2,1770.8),z,z+.68,0,0),col('8a6a48'));m.put('garden-pendant',x-.8,1770.6,z+h-1.75);m.put('garden-pendant',x+.8,1770.6,z+h-1.75)
  m.put('gardenLounger',x-2.9,1774.8,z,i*.6);m.put('planterTerracotta',x+3.4,1768,z,i,.8)
 # the pool in front, with stepping slabs
 w=box(-147,1751,-112,1760.5).intersection(D.buffer(-1.2));m.mass(w.buffer(.4,join_style='mitre').difference(w),z-.1,z+.26,'stone_t','e9dfca');m.water(w,z+.16)
 for i in range(7):m.mass(box(-131.2,1750.9+i*1.38,-127.6,1752+i*1.38),z,z+.27,'slab','ffffff',floor=True)
 m.many(['garden-lilies'],w.buffer(-1.6),7,z+.17,(.8,1.2),4,3,keep=[box(-133,1740,-126,1770)]);m.many(['reeds'],box(-146.6,1757.6,-138,1760),7,z+.1,(.6,.9),.9,4);m.put('statueBronze',-118,1755.5,z+.2,.4,1.3)
 gap=[box(-157,1774,-150,1783),box(-137,y0-3,-122,y0+6)];m.rail(D,z,'railing-modern',gap,low=.9);zw=m.g(-158.5,1778.5);m.stairs((-154,1778.5),W_,6,z,zw);zs=m.g(-129.5,D.bounds[1]-1.6);z-zs>.12 and m.stairs((-129.5,D.bounds[1]),S_,9,z,zs+.02)
 # the reading garden on the slope
 G=B.intersection(box(x0,y0,-158,y1));P=LS([(-159,1778.5),(-175,1779),(-188,1772),(-203,1770),(x0-1,1776)]).buffer(1.3);Q=LS([(-188,1772),(-184,1758),(-190,y0-1)]).buffer(1.2);m.lay(unary_union([P,Q]).intersection(B),'slab','d8d0c0');keep=[P.buffer(.8),Q.buffer(.8)]
 m.many(['treeBirch','treeBirch','treeMapleSmall','treeCherryGreen2','treeCrape'],G.buffer(-3),17,None,(.8,1.1),6,8,keep=keep);m.many(['shrubFern','flowerBedMeadow','grassTall','flowerHydrangea','coverFern','garden-clip-ball'],G.buffer(-1),64,None,(.7,1.1),1.7,9,keep=keep)
 for x,y,a in((-172,1781.5,S_),(-186,1775,S_),(-201,1772.6,S_),(-181.5,1764,W_)):m.put('benchPark',x,y,None,yaw(a))
 m.put('garden-birdbath',-178,1773);m.put('treeOak1',-212,1792,None,1,.9);m.put('treeCherry2',-98,1758,None,2,.9);m.put('treePlane3',-96,1785,None,2,.75);m.put('garden-notice',-161,1775)
 for x,y in((-170,1776),(-195,1768.6),(-151,1752)):m.put('lampModern',x,y,z if x>-154 else None)
 V['library']=(-131,1745,-128,1775,2.3,0);V['reading']=(-146,1773,-118,1781,2.,1)
# ---------------------------------------------------------------- the palm house
def palm(R,m,C,V):
 xa,xb,y=-127.,-91.,1287.2;D=box(xa-2.5,y-9.2,xb+2.5,y+9.2);z=m.top(D)+.06;m.deck(D,z,tint='d9cdb6');k=12;bw=(xb-xa)/k
 cur=lambda t:(-7*np.cos(np.pi*t)*(1+.12*np.sin(np.pi*t)**3),.9+3.2*np.sin(np.pi*t)**.55+4.2*np.sin(np.pi*t)**2.2)
 T=np.linspace(0,1,13)
 for i in range(k+1):
  x=xa+i*bw
  for a,b in zip(T[:-1],T[1:]):
   (p,h),(q,g)=cur(a),cur(b);m.beam((x,y+p,z+h+.03),(x+.001,y+q,z+g+.03),.1,.1,tint='f2f2ee',skin=False)
  if i<k:R.put('garden-palm-bay',x+bw/2,y,z,0.,bw/3)
 for x in(xa,xb):
  R.put('garden-palm-end',x,y,z,np.pi/2);
  for s in(1,-1):m.base(F.solid(box(x-.15,y+min(s*2.45,s*7),x+.15,y+max(s*2.45,s*7)),z,z+.95,0,0),col('d8cbb0'));m.base(F.solid(box(x-.15,y+s*2.3-.15,x+.15,y+s*2.3+.15),z,z+4.3,0,0),col('e0d6c0'))
  m.base(F.solid(box(x-.17,y-2.5,x+.17,y+2.5),z+4.3,z+4.65,0,0,True),col('e0d6c0'))
 for s in(1,-1):m.mass(box(xa,y+min(s*6.83,s*7.17),xb,y+max(s*6.83,s*7.17)),z,z+.95,'stone_t','e0d6c0');m.mass(box(xa+.3,y+min(s*6.8,s*2.3),-112,y+max(s*6.8,s*2.3)),z,z+.4,'stone_t','cfc2a8','soil','6b5a44',floor=True);m.mass(box(-106,y+min(s*6.8,s*2.3),xb-.3,y+max(s*6.8,s*2.3)),z,z+.4,'stone_t','cfc2a8','soil','6b5a44',floor=True)
 for i,(x,d,n,s)in enumerate([(-124,4.4,'palmtall',.66),(-119,-4,'palmtall',.7),(-115,4.6,'palmmid',.9),(-103,-4.5,'palmtall',.69),(-99,4.2,'palmtall',.64),(-94.5,-4.3,'palmmid',.95),(-122,-5,'banana',1.3),(-116,-5.2,'bamboo',.8),(-96,5,'bamboo',.78),(-104,5,'banana',1.4),(-100,-3.2,'palmlow',.8),(-120,3.2,'palmlow',.8),(-94,2.9,'palmlow',.7),(-113.3,-3,'palmlow',.7)]):m.put('garden-'+n,x,y+d,z+.38,i,s)
 for a,b,s in((xa+1,-112.6,1),(xa+1,-112.6,-1),(-105.5,xb-1,1),(-105.5,xb-1,-1)):m.many(['shrubFern','coverFern','grassGreen','flowerAzalea','ivyHanging'][:4],box(a,y+min(s*6.2,s*2.9),b,y+max(s*6.2,s*2.9)),15,z+.38,(.6,.95),1.25,int(a*3+s+500))
 w=ring((-109,y),2.2,16);m.mass(w.buffer(.35).difference(w),z,z+.5,'stone_t','efe5d0');m.water(w,z+.4);m.put('garden-lilies',-109,y+.3,z+.41,1,1.);m.put('fountainBasin',-109,y,z+.15,0,.5)
 for s in(1,-1):
  m.put('garden-orchids',-109,y+s*5.6,z,yaw(-s*N_));m.put('benchPark',-111.3,y+s*4,z,yaw(E));m.put('benchPark',-106.7,y+s*4,z,yaw(W_))
 for x in np.arange(xa+3,xb,6):m.put('garden-pendant',x,y,z+6.5)
 g=[box(xa-5,y-3,xa,y+3),box(xb,y-3,xb+6,y+3)];m.rail(D,z,'railing',g);zw,ze=m.g(xa-3.6,y),m.g(xb+7,y)
 if z-zw>.1:m.stairs((xa-2.5,y),W_,5,z,zw+.02)
 m.stairs((xb+2.5,y),E,5,z,ze+.02)
 # a wisteria walk up the long arm
 P=R.P_['palm'];c=LS([(-149,1302),(-151.5,1345),(-153,1386)]);n=int(c.length/4);last=None
 for i in range(n):
  q=np.array(c.interpolate((i+.5)*c.length/n).coords[0]);e=np.array(c.interpolate((i+.5)*c.length/n+.5).coords[0])-q;e/=np.hypot(*e);nn=np.array([e[1],-e[0]]);h=float(R.height(*(q-e*1.96)));R.put('garden-walk-b',*q,h+.25,yaw(nn),c.length/n/4,1,1)
  for s in(-1.3,1.3):m.base(F.solid(rot(q-e*1.96+nn*s,e,-.07,.07,-.07,.07),h-.4,h+2.9,0,0),col('7a5a3a'))
  if i%4==2:m.put('benchPark',*(q+nn*2.9),None,yaw(-nn))
 m.lay(c.buffer(1.25).intersection(P),'slab','d8cdb8');keep=[c.buffer(2.6),D.buffer(.5)];m.lay(LS([(-149,1302),(-147,1287.2),(-129,1287.2)]).buffer(1.3).intersection(P),'slab','d8cdb8');keep.append(LS([(-149,1302),(-147,1287.2),(-129,1287.2)]).buffer(2))
 m.many(['flowerBedPurple','flowerBedWhite','flowerBedYellow','shrubPurple','garden-clip-ball','garden-clip-cone','grassTall','flowerHydrangea'],P.buffer(-1),90,None,(.7,1.1),1.9,12,keep=keep);m.many(['treeCherry1','treeDogwood','treeMapleSmall','treeOlive','treeCrape'],P.buffer(-2.5),12,None,(.7,.95),7,13,keep=keep)
 V['palm']=(-76,1288,-109,1287,3.4,0);V['palmin']=(-122,1287.2,-100,1287.6,1.9,-7)
# ---------------------------------------------------------------- the community hall among the slabs
def hall(R,m,C,V):
 X0,X1,Y0,Y1=3381.,3407.,1348.,1364.;D=box(X0-2,Y0-5.5,X1+2,Y1+1.5);z=m.top(D)+.06;m.deck(D,z,'brick_t','94604c');h=4.4;t='b9734e'
 W=box(X0,Y0,X1,Y1);I=W.buffer(-.35,join_style='mitre');door=[box(3390,Y0-1,3398,Y0+1),box(X1-1,1354,X1+1,1358)];win=[box(a,Y0-1,a+2.6,Y0+1)for a in(3383,3386.4,3399.2,3402.6)]+[box(a,Y1-1,a+2.6,Y1+1)for a in(3386,3391,3396,3401)]
 wl=W.difference(I);m.mass(wl.difference(unary_union(door+win)),z,z+h,'brick_t',t);m.mass(wl.intersection(unary_union(door)),z+3.6,z+h,'brick_t',t,under=True)
 for a in win:g=wl.intersection(a);m.mass(g,z,z+1,'brick_t',t);m.mass(g,z+3.3,z+h,'brick_t',t,under=True);q=g.bounds;m.row('railing-modern',(q[0],q[1]+.17),(q[2],q[1]+.17),z+1.1,size=1.3,sy=1.9)
 r=5.2;my=(Y0+Y1)/2;ov=1.3;e=ov*r/(Y1-Y0)*2;V3=lambda x,y_,h_:(x,z+h_,-y_)
 T=[]
 for dy,hh in((.25,0),(0,-.25)):
  for s in(1,-1):
   yb=my+s*((Y1-Y0)/2+ov);q=[V3(X0-1.2,yb,h-e+hh),V3(X1+1.2,yb,h-e+hh),V3(X1+1.2,my,h+r+hh),V3(X0-1.2,my,h+r+hh)];q=q if(s<0)==(hh==0)else q[::-1];T.append((hh,np.array([[q[0],q[1],q[2]],[q[0],q[2],q[3]]],float)))
 for hh,a in T:
  b=np.zeros((2,3,6));b[:,:,:3]=a;m.base(b,col('5d6a62'if hh==0 else'c9a06a'));R.tris(a+[0,.02 if hh==0 else-.02,0],'roofTile_t'if hh==0 else'woodPale','6f8276'if hh==0 else'd9b27c')
 for x in(X0+.17,X1-.17):
  for s in(1,-1):
   a=np.array([[V3(x+s*.17,Y0,h),V3(x+s*.17,Y1,h),V3(x+s*.17,my,h+r-.2)]],float);a=a if s>0 else a[:,::-1];b=np.zeros((1,3,6));b[:,:,:3]=a;m.base(b,col('7d3f2e'));R.tris(a+[s*.015,0,0],'brick_t',t)
 from roofs import slab
 for i in range(7):
  x=X0+1.6+i*(X1-X0-3.2)/6
  for s in(1,-1):
   m.beam((x,my+s*7.6,z+h+.28),(x,my,z+h+r-.32),.22,.3,'woodPale','c9a878')
  m.mass(box(x-.08,my-5.2,x+.08,my+5.2),z+h+1.1,z+h+1.32,'woodPale','c9a878',under=True);m.put('garden-pendant',x,my-2.6,z+h-.2);m.put('garden-pendant',x,my+2.6,z+h-.2)
 m.lay(I,'woodPale','ffffff',z+.03);st=box(X0+.35,Y0+2.5,X0+5.4,Y1-2.5);m.mass(st,z,z+.8,'wood','ffffff','woodPale','ffffff',floor=True);m.stairs((X0+5.4,Y0+4),E,1.6,z+.8,z+.03,foot=z);m.put('garden-piano',X0+2.7,Y1-5,z+.82,1.2)
 for s in(1,-1):
  for i in range(5):m.mass(box(X0+.5+i*.0,my+s*5.1-.25,X0+.62,my+s*5.1+.25),z+.8,z+4.2,'clothRed','ffffff')
 m.mass(box(X0+.36,my-4.9,X0+.46,my+4.9),z+.8,z+4.4,'clothGreen','ffffff')
 for i in range(6):
  for y in(my-3.,my+3.):m.put('garden-chairs',X0+8.4+i*1.25,y,z+.03,yaw(W_))
 m.put('cafeLong',X1-3.2,Y1-2,z+.03,.0);m.put('cafeLong',X1-5.6,Y1-2,z+.03,.0);m.put('garden-notice',X1-.8,Y1-4.5,z,yaw(W_),.9);m.put('planterTerracotta',X1-1.4,Y0+1.4,z)
 m.word('COMMUNITY HALL',(3394,Y0),E,S_,z+4.02,7,.5,'f4f2ec')
 for x in(3389,3399):m.put('planterBowl',x,Y0-2,z);m.put('lampModern',x-(2 if x<3394 else-2),Y0-4.6,z)
 zs=m.g(3394,Y0-7.2);z-zs>.1 and m.stairs((3394,Y0-5.5),S_,9,z,zs+.02);m.rail(D,z,'railing',[box(3389,Y0-8,3399,Y0-4),box(X1+1,1352,X1+4,1360)]);ze=m.g(X1+3.5,1356);z-ze>.1 and m.stairs((X1+2,1356),E,4,z,ze+.02)
 P=R.P_['hall'];k=[D.buffer(1.5)];m.many(['treeOak2','treeZelkova2','treeCherry3'],P.buffer(-1.5),5,None,(.7,.9),8,5,keep=k);m.many(['shrubLaurel','flowerAzalea','grassGreen','flowerBedYellow'],P.buffer(-1),26,None,(.7,1),1.8,6,keep=k);m.put('garden-pingpong',3382,1375);m.put('garden-pingpong',3388,1376,None,.3);m.put('garden-climb',3400,1376,None,.2)
 V['hall']=(3394,1335,3394,1352,2.6,-4);V['hallin']=(3404,1356.5,3384,1355.5,1.9,-5)
# ---------------------------------------------------------------- the market under the garden deck, between four towers
def market(R,m,C,V):
 D=box(3814.5,1599,3860.5,1667);zf=m.top(D)+.05;zt=zf+5.6;cx=3837.5;holes=[ring((cx,1616),4.6,20),ring((cx,1650),4.6,20)];sw=box(3814.4,1628,3817.9,1645)
 m.deck(D,zf,'granite','b9b3a6',ttint='c9c2b2');roof=D.difference(unary_union(holes+[sw]));m.mass(roof,zt-.5,zt,'concrete_t','e9e2d4','slab','d9cdb8',under=True,floor=True)
 X=[3821,3832,3843,3854];Y=[1603.5,1612.5,1624.5,1641.5,1653.5,1662.5]
 for x in X:
  for y in Y:
   m.mass(ring((x,y),.42,10),zf,zt-.5,'tile_t','c9785a'if(X.index(x)+Y.index(y))%2 else'e6c98f')
   m.mass(box(x-1.1,y-1.1,x+1.1,y+1.1),zt-.85,zt-.5,'concrete_t','e9e2d4',under=True)
 K=['stallFruit','stallVegetables','stallFlowers','stallBread','stallCloth','stallPottery'];i=0
 for x in(3826.5,3848.5):
  for y in(1604,1608.4,1620.5,1626,1632,1637.5,1645.5,1657.5,1662.5):
   for s in(1,-1):
    i+=1
    if i%7==0:m.put('cafeMetal',x+s*1.7,y,zf,i,1.);continue
    m.put(K[(i*5+int(y))%6],x+s*1.35,y,zf,yaw(E*s),1.,seed=i*37)
 for y in(1606,1624,1630,1636,1642,1660):
  for x in(cx-2.6,cx+2.6):m.put('cafeLong',x,y,zf,0 if y%4 else np.pi/2)
 for y in np.arange(1602,1667,6.):
  for x in(3822,3832,3843,3853):m.put('stringLights10',x,y,zt-.95,0,1.)
  for x in(3826.5,3848.5):m.put('garden-pendant',x,y+3,zt-2.3)
 for h in holes: # trees grow up through the deck
  c=h.centroid;r=ring((c.x,c.y),2.6,16);m.bed(r,zf,.55,plants=('coverFern','shrubFern','flowerAzalea'),seed=int(c.y));m.put('treeZelkova2',c.x,c.y,zf+.3,1,1.05);m.put('benchRound',c.x+3.6,c.y,zf)
  e=np.array(h.buffer(.25).exterior.coords)
  for a,b in zip(e[:-1],e[1:]):m.row('railing-modern',a,b,zt,size=2.,low=.9)
 m.stairs((3816.15,1645),S_,3.3,zt,zf,tread=.5,foot=zf-.1);m.row('railing-modern',(3818.1,1628),(3818.1,1645),zt,low=.9);m.row('railing-modern',(3814.5,1628),(3818,1628),zt,low=.9)
 # the garden above
 for a in(box(3820,1601,3832,1606),box(3843,1601,3858,1606),box(3820,1660,3832,1665),box(3843,1660,3858,1665),box(3847,1620,3858.5,1626),box(3847,1640,3858.5,1646)):m.bed(a,zt,.6,plants=('shrubBall','flowerBedPurple','grassTall','flowerBedYellow','shrubLaurel','garden-bamboo'),seed=int(a.bounds[0]+a.bounds[1]));c=a.centroid;m.put(['treeMapleSmall','treeCrape','treeOlive','treeDogwood'][int(c.x+c.y)%4],c.x,c.y,zt+.45,1,.95)
 for x,y,a in((3852,1612,0),(3852,1653,0),(3825,1653.5,1.57)):m.put('garden-glasshouse',x,y,zt,a,1.15)
 for x,y in((3823,1612),(3826,1612),(3829,1612),(3850,1633),(3853,1633),(3856,1633)):m.put(['allotmentA','allotmentB','allotmentBeans'][int(x)%3],x,y,zt+.02)
 for y in(1626.5,1633,1639.5):m.put('cafeLong',cx,y,zt,1.57);m.put('parasolSquare',cx,y,zt,0,1.,['c8452f','d9a22e','2f6c8f'][int(y)%3],tone=False)
 for i in range(4):m.put('garden-walk-b',3825+(i-1.5)*4+4,1633,zt+.3,0,1.)
 m.rail(D,zt,'railing-modern',[],need=1.,low=.95)
 m.word('UNDERDECK MARKET',(3860.5,1633),N_,E,zt-.24,13,.4,'7c1f22');m.word('UNDERDECK MARKET',(cx,1599),E,S_,zt-.24,13,.4,'7c1f22')
 for g,u,w in((box(0,0,1,1),S_,30),):
  zs=m.g(cx,1597);zf-zs>.1 and m.stairs((cx,1599),S_,24,zf,zs+.02,tint='ddd6c6')
 ze=m.g(3862.5,1633);zf-ze>.1 and m.stairs((3860.5,1633),E,20,zf,ze+.02);m.rail(D,zf,'railing',[box(3825,1590,3850,1601),box(3858,1622,3866,1644)],need=.5)
 V['market']=(3838,1595,3839,1625,2.4,-2);V['deck']=(3836,1657.5,3836,1630,8.4,10)
# ---------------------------------------------------------------- a covered walk that ties eight slabs together
def walk(R,m,C,V):
 own=sh.STRtree([b['p']for b in R.buildings]);road=unary_union([r['line'].buffer(r['half']+.6)for r in R.roads if r['line'].distance(Pt(3427,1491))<160]);tint='2f6c8f'
 def line(a,b,piece='garden-walk-a',tint=tint):
  a,b=np.array(a,float),np.array(b,float);L=np.hypot(*(b-a));e=(b-a)/L;nn=np.array([e[1],-e[0]]);k=int(L/4);hs=[]
  for i in range(k):
   q=a+e*(i+.5)*L/k;s=rot(q,e,-2,2,-1.7,1.7)
   if s.intersects(road)or own.query(s,predicate='intersects').size:continue
   c=sh.get_coordinates(s.segmentize(2.));h=float(R.height(c[:,0],c[:,1]).mean())+.12;R.put(piece,*q,h,yaw(nn),L/k/4,1,1,tint,0);m.base(F.solid(s,h+2.98,h+3.06,0,0,True),col(tint))
   for w in(-1.35,1.35):m.base(F.solid(rot(q-e*2+nn*w,e,-.07,.07,-.07,.07),h-.6,h+2.8,0,0),col(tint))
   if i%5==3:m.put('benchModern',*(q+nn*1.0),None,yaw(-nn))
  m.lay(LS([a,b]).buffer(1.4,cap_style='flat').difference(road),'slab','d9c9b4')
 line((3353,1491.2),(3503,1491.2))
 for x in(3385,3428,3470):line((x,1489),(x,1428));line((x,1494),(x,1576))
 R.walk_=line;V['walk']=(3386.5,1455,3384.8,1490,1.9,-2);V['walk2']=(3420,1500,3360,1489,2.1,0)
# ---------------------------------------------------------------- the lock garden
def canal(R,m,C,V):
 P=R.P_['canal'];P=P.difference(unary_union([r['line'].buffer(r['half']+.6)for r in R.roads if r['line'].distance(P)<12]));P=max(polys(P),key=lambda g:g.area);c=sh.get_coordinates(P.minimum_rotated_rectangle);a,b=c[1]-c[0],c[2]-c[1]
 if np.hypot(*a)<np.hypot(*b):a,b=b,a
 u=a/np.hypot(*a);u=u if u[0]>0 else-u;L=np.hypot(*a);o=np.array(P.centroid.coords[0]);v=np.array([-u[1],u[0]]);n=4;s0,s1=-L/2+7,L/2-7;w=4.1;seg=(s1-s0)/n;Z=[];G=[]
 for i in range(n):g=rot(o,u,s0+i*seg,s0+(i+1)*seg,-w-.9,w+.9).intersection(P.buffer(-.3));G.append(g);Z.append(m.top(g)+.1)
 bank='c9bda4'
 for i,(g,z)in enumerate(zip(G,Z)):
  wa=rot(o,u,s0+i*seg,s0+(i+1)*seg,-w,w).intersection(P.buffer(-1.2));rim=g.difference(wa);m.mass(rim,m.low(g)-.6,z+.42,'rubble',bank,'stone','ffffff',floor=True);m.water(wa,z)
  m.base(F.solid(wa,z-.6,z-.05,0,0),col('4a5a50'))
 for i in range(1,n):
  s=s0+i*seg;z=max(Z[i-1],Z[i]);lo=min(Z[i-1],Z[i]);m.mass(rot(o,u,s-.25,s+.25,-w,w),lo-.5,z-.06,'stone','ffffff');up=u if Z[i]>=Z[i-1]else-u;q=o+u*s+up*.9;R.put('garden-lockgate',*q,z-.35,yaw(-up));m.base(F.solid(rot(q,u,-.15,.15,-w,w),z-.3,z+.85,0,0),col('5a4030'))
 for s,zz in((s0-.3,Z[0]),(s1+.3,Z[-1])):m.mass(rot(o,u,s-.5,s+.5,-w-.9,w+.9).intersection(P),zz-1.2,zz+.42,'rubble',bank,'stone','ffffff')
 # two low humped bridges, rim to rim
 for s in(s0+seg*.5,s0+seg*2.5):
  z=Z[int((s-s0)/seg)]+.42;k=18;H=1.5;ln=w+.9;y=lambda t:z+H*np.cos(t/ln*np.pi/2)**1.3 if abs(t)<ln else z;e=np.linspace(-ln,ln,k+1);at=lambda t,d:(o+u*(s+d)+v*t)
  for t0,t1 in zip(e[:-1],e[1:]):
   h0,h1=y(t0),y(t1);m.beam((*at(t0,0),h0),(*at(t1,0),h1),2.6,.34,'woodPale','c9b48e')
   for d in(-1.22,1.22):m.beam((*at(t0,d),h0+1.05),(*at(t1,d),h1+1.05),.1,.12,'paintW','f4f2ec')
  for t in e[::2]:
   for d in(-1.22,1.22):q=at(t,d);m.mass(box(q[0]-.05,q[1]-.05,q[0]+.05,q[1]+.05),y(t)-.1,y(t)+1.,'paintW','f4f2ec')
 for s,d,t,i in((s0+seg*.85,-2.2,'2f5d57',0),(s0+seg*1.55,2.,'7c1f22',1),(s0+seg*2.15,-2.,'26486b',2),(s0+seg*3.6,2.1,'3c5a2e',1)):
  q=o+u*s+v*d;j=int((s-s0)/seg)
  if P.buffer(-2).contains(Pt(q)):m.put('garden-boat',*q,Z[j]+.02,yaw(u),.95,t,tone=False)
 path=unary_union([rot(o,u,s0-4,s1+4,d-1.1,d+1.1)for d in(w+2.3,-w-2.3)]).intersection(P.buffer(-.2));m.lay(path,'gravel','d8cdb4');keep=[path.buffer(.3),unary_union(G).buffer(.4)];outer=P.buffer(-.9)
 m.many(['garden-willow'],outer,9,None,(.72,.95),9,3,keep=keep);m.many(['grassTall','flowerBedYellow','flowerBedMeadow','shrubLoose','coverFern','flowerHydrangea'],outer,70,None,(.6,1.),1.6,4,keep=keep);[m.many(['reeds'],g.buffer(-1.35).difference(g.buffer(-1.9)),5,Z[i]-.1,(.5,.8),2.,5+i)for i,g in enumerate(G)]
 for i,g in enumerate(G):m.many(['garden-lilies'],g.buffer(-2.2),3,Z[i]+.02,(.9,1.3),4,i+9)
 for i,s in enumerate(np.arange(s0+6,s1,17)):
  for d in(1,-1):
   q=o+u*(s+4*d)+v*d*(w+3.9)
   if P.buffer(-.4).contains(Pt(q)):m.put('benchPark'if i%2 else'lampIron',*q,None,yaw(-v*d))
 q=o+u*(s0+seg*.5-7)+v*(w+2.3);t=o+u*(s0+seg*1.6);V['locks']=(*q,*t,2.3,2)
# ---------------------------------------------------------------- allotments on the hill with a tea garden
def allotments(R,m,C,V):
 P=R.P_['allot'];own=sh.STRtree([b['p'].buffer(1.)for b in R.buildings]);rd=unary_union([r['line'].buffer(r['wall']-.4)for r in R.roads if r['line'].distance(P)<20]);rn=np.random.default_rng(5);K=['allotmentA','allotmentB','allotmentBeans'];i=0
 for x in np.arange(-632,-566,9.2):
  for y in np.arange(3056,3164,8.):
   g=box(x,y,x+7.6,y+6.4)
   if g.buffer(.5).intersects(rd)or own.query(g,predicate='intersects').size or not P.contains(g):continue
   if -606<x<-590 and 3098<y<3120:continue
   i+=1;k=i%7;m.lay(g,'soil'if k!=3 else'grass','8a7352'if k!=3 else'86a05c')
   if k==3:m.put('treeCherryGreen2',x+3.5,y+3,None,i,.55);m.put('gardenTable',x+5.8,y+1.6);m.put('garden-beehive',x+1,y+5.4);m.put('garden-beehive',x+2,y+5.5);continue
   for a in range(4):m.put(K[(i+a*(k%2))%3],x+1+a*1.75,y+1.9,None,0 if a%2 else np.pi)
   if k in(0,4):m.put('garden-glasshouse',x+5,y+4.9,None,np.pi/2,.55)
   else:m.put('shedGarden',x+6.2,y+4.9,None,yaw(S_),.9,seed=i*7)
   m.put('garden-waterbutt',x+4.3,y+5.6);m.many(['flowerBedMeadow','grassGreen','flowerRose','garden-clip-ball'],box(x+.3,y+3.9,x+3.6,y+6),3,None,(.5,.75),1,i)
   if k==5:m.put('garden-scarecrow',x+2.7,y+3.6,None,i)
   for a,b in(((x,y),(x+3,y)),((x+4.6,y),(x+7.6,y))):m.row('fence-picket',a,b,low=.5)
   if k==2:m.put('garden-arch-'+'abc'[i%3],x+3.8,y)
 for j in(-4,0,4):m.put('garden-walk-b',-598+j,3109,None);m.put('cafeBentwood',-598+j,3109,None,j)
 m.put('garden-kiosk',-598,3115,None,.2,1.,'3c5a2e',tone=False);m.lay(box(-606,3104,-590,3119),'gravel','d8cdb4');V['allot']=(-607,3104,-580,3135,2.6,5)
# ---------------------------------------------------------------- a stepped rill down the west park
def west(R,m,C,V):
 P=R.P_['west'];c=sh.get_coordinates(P.minimum_rotated_rectangle);a,b=c[1]-c[0],c[2]-c[1]
 if np.hypot(*a)<np.hypot(*b):a,b=b,a
 u=a/np.hypot(*a);u=u if u[1]>0 else-u;L=np.hypot(*a);o=np.array(P.centroid.coords[0]);v=np.array([-u[1],u[0]]);n=int((L-12)/7);last=None
 for i in range(n):
  s=-L/2+6+i*7;g=rot(o,u,s,s+6.8,-1.7,1.7)
  if not P.buffer(-.5).contains(g):continue
  z=m.top(g)+.1;w=rot(o,u,s+.35,s+6.45,-1.2,1.2);m.mass(g.difference(w),m.low(g)-.4,z+.16,'granite','cfc8ba',floor=True);m.water(w,z);i%2 and m.put('garden-lilies',*(o+u*(s+3)),z+.01,i,.6)
 path=unary_union([rot(o,u,-L/2,L/2,d-1,d+1)for d in(4.2,-4.2)]).intersection(P);m.lay(path,'slab','d9cfbd');keep=[path.buffer(.2),rot(o,u,-L/2,L/2,-2.2,2.2)]
 for i,s in enumerate(np.arange(-L/2+8,L/2-4,10)):
  for d in(1,-1):
   q=o+u*(s+(5 if d>0 else 0))+v*d*7
   if P.buffer(-1).contains(Pt(q)):m.put(['treePlane1','treeZelkova1','treeGinkgo2'][i%3],*q,None,i,.8)
   q=o+u*(s+3)+v*d*5.9
   if P.buffer(-.6).contains(Pt(q)):m.put('benchPark'if i%2 else'lampGlobes',*q,None,yaw(-v*d))
 m.many(['flowerBedPurple','flowerBedWhite','grassBlue','shrubBall','flowerBedRed'],P.buffer(-.9),46,None,(.6,.95),1.6,7,keep=keep);q=o-u*(L/2-5)+v*4.2;V['rill']=(*q,*(o+u*6),2.,4)
# ---------------------------------------------------------------- something at every busy junction
def junctions(R,m,C,V):
 import streets as S
 main=[r for r in R.roads if r['cls']in S.LANES];side=[r for r in R.roads if r['cls']!='lane'];J=[];done=[];n=0;things=[('garden-clocktower',1.5),('garden-kiosk',2.2),('treeOld',1.4),('fountainTiered',2.5),('newsStand',1.5),('garden-kiosk',2.2),('clockPost',.6),('stallFlowers',1.7),('statueBronze',1.3),('infoPillar',.9),('cartFood',1.4),('garden-clip',1.6)];R.junk_=[]
 for a,r in enumerate(main):
  for q in side:
   if q['name']==r['name']or r['line'].distance(q['line'])>1.5:continue
   x=r['line'].buffer(1.).intersection(q['line'].buffer(1.)).centroid
   if not x.is_empty:J.append((0 if q['cls']in S.LANES else 1,x.x,x.y,r,q))
 J.sort(key=lambda t:t[:3])
 if not J:return
 for big,x,y,r,q in J:
  if any(np.hypot(x-a,y-b)<(60 if big else 20)for a,b in done):continue
  name,rad=things[n%len(things)];got=False
  for d in np.arange(13,29,1.):
   for a in np.arange(0,2*np.pi,np.pi/16):
    p=np.array([x+d*np.cos(a),y+d*np.sin(a)])
    if not any(t['b'].buffer(3).contains(Pt(p))for t in R.pieces.values()):continue
    if C.ok(p[None],rad)[0]and not any(g.contains(Pt(p))for g in R.holes):got=True;break
   if got:break
  if not got:continue
  n+=1;done.append((x,y));f=yaw(np.array([x,y])-p);z=m.g(*p)
  if name=='garden-clip':
   for i,o in enumerate(((0,0),(1,.3),(-.9,.5))):m.put('garden-clip-'+('cone'if i==0 else'ball'),p[0]+o[0],p[1]+o[1],None,0,1.5 if i==0 else 1)
  else:
   if name=='statueBronze':m.put('plinth',*p,z,f);z+=1.9
   m.put(name,*p,z,f,.9 if name=='treeOld'else 1.,['2f5d57','7c1f22','c9785a','26486b'][n%4]if name in('garden-kiosk','garden-clocktower')else'ffffff',n,tone=False)
   if name=='garden-clocktower':m.base(F.solid(box(p[0]-.85,p[1]-.85,p[0]+.85,p[1]+.85),z-.3,z+8.9,0,0),col('a5785a'))
  R.junk_.append((name,round(float(p[0])),round(float(p[1]))))
# ---------------------------------------------------------------- courts of the estates: play, sport, shade
def courts(R,m,C,V):
 n=0;rn=np.random.default_rng(8);SET=[('garden-climb',3.4),('garden-pingpong',1.8),('garden-bars',2.4),('playSwing',2.4),('bikeRackFull',1.5),('garden-pingpong',1.8),('laundryLine',2.1),('garden-climb',3.4),('sandPit',1.6),('gardenTable',1.4),('garden-notice',1.)]
 for q in R.lots:
  if q['st']!='estate'or q.get('skip')or q['p'].area<420 or q['use'][:6]!='garden':continue
  g=q['p'].buffer(-2.5);b=g.bounds
  if g.is_empty:continue
  want=min(16,int(q['p'].area/230));got=[];tr=0
  for _ in range(want*14):
   if len(got)>=want:break
   p=np.array([rn.uniform(b[0],b[2]),rn.uniform(b[1],b[3])]);k,r=SET[n%len(SET)]
   if not g.contains(Pt(p))or any(np.hypot(*(p-o))<r+s+1 for o,s in got)or not C.ok(p[None],r)[0]:continue
   got.append((p,r));n+=1;z0=m.g(*p);z1=[m.g(*(p+d*r*.8))for d in(E,N_,W_,S_)]
   if max(z1)-min(z1)>.5 and r>2:continue
   if k in('garden-climb','playSwing'):m.lay(ring(p,r+.4,18),'sand','e0a878'if n%2 else'd8c090');m.base(F.solid(ring(p,.9,8),z0-.2,z0+1.5,0,0),col('d8a83a'))if k=='garden-climb'else None
   m.put(k,*p,z0,rn.uniform(0,6.28),1.,seed=n)
# ---------------------------------------------------------------- bare paved corners become pocket squares
def pockets(R,m,C,V):
 valid=lambda g:sh.make_valid(g).buffer(.01);B=[valid(b['p'])for b in R.buildings]+[valid(l['p'])for l in R.lots]+[valid(h)for h in R.holes];T=sh.STRtree(B);RD=[r['line'].buffer(r['half']+3.4)for r in R.roads];TR=sh.STRtree(RD);k=0;R.pk_=[]
 for i,t in R.pieces.items():
  ow=sh.union_all([B[j]for j in T.query(t['b'])]+[RD[j]for j in TR.query(t['b'])])
  for q in polys(valid(t['b']).buffer(-1.5).difference(ow).buffer(-2.).buffer(1.6),55):
   k+=1;A=q.area;R.pk_.append((round(A),*[round(v)for v in q.centroid.coords[0]]));rn=np.random.default_rng([k,int(A)]);got=[(np.array(j[1:],float),6.)for j in R.junk_];b=q.bounds
   def one(nm,r,n=1,face=False,**kw):
    for _ in range(n):
     for _ in range(14):
      p=np.array([rn.uniform(b[0],b[2]),rn.uniform(b[1],b[3])])
      if q.contains(Pt(p))and all(np.hypot(*(p-o))>r+s for o,s in got)and C.ok(p[None],r)[0]:
       got.append((p,r));z=m.g(*p)
       if nm=='bed':
        g=ring(p,r-.35,10 if k%2 else 4,rn.uniform(0,1));z=m.top(g);m.bed(g,z,.45,tint=['d8cbb0','b9785a','cfc8ba'][k%3],seed=k*7+len(got));m.put(['treePlane2','treeZelkova1','treeCherry1','treeMapleSmall','treeOak1','treeCrape2'][(k+len(got))%6]if (k+len(got))%6!=5 else'treeCrape',*p,z+.3,k,.8);a=rn.uniform(0,6.28);s=p+(r+.35)*np.array([np.cos(a),np.sin(a)]);C.ok(s[None],.5)[0]and q.contains(Pt(s))and m.put('benchPark',*s,None,yaw(s-p))
       else:m.put(nm,*p,z,rn.uniform(0,6.28),1.,seed=k,**kw)
       break
   one('bed',2.1,min(9,1+int(A/75)));n=k%5
   if A>160:one(['garden-kiosk','fountainBasin','garden-clocktower','statueBronze','treeOld'][n],2.3)
   one('bikeRackFull',1.5,1+int(A>300));one('planterBowl',.9,min(6,1+int(A/90)));one('cafeBentwood',1.3,min(4,int(A/110)));one(['garden-pingpong','benchRound','garden-notice'][k%3],1.8,int(A/260))
# ---------------------------------------------------------------- the green strips of the avenues carry long clumps of planting
def verges(R,m,C,V):
 SET=[('shrubLaurel','shrubBall'),('grassTall','flowerBedPurple'),('flowerHydrangea','shrubBall'),('grassBlue','flowerBedWhite'),('shrubJuniper','flowerBedYellow')];n=0
 for j,r in enumerate(R.roads):
  if r['cls']!='avenue'or not r['own']:continue
  l=r['line'];L=l.length
  for sd in(1,-1):
   s=np.arange(4,L-4,1.45);k=(s//11).astype(int);keep=(s%11<7.5);s,k=s[keep],k[keep]
   if not len(s):continue
   p=sh.get_coordinates(sh.line_interpolate_point(l,s));q=sh.get_coordinates(sh.line_interpolate_point(l,np.minimum(s+.5,L)));u=q-p;u/=np.maximum(np.hypot(*u.T),1e-6)[:,None];w=p+np.c_[-u[:,1],u[:,0]]*14.4*sd;ok=C.ok(w,.55,wall=1.3)
   for a,b in zip(w[ok],k[ok]):
    n+=1;S=SET[(b*7+j)%5];m.put(S[0 if n%4 else 1],*a,None,n*1.7,.62+.2*((n*37)%10)/10,seed=n)
 R.verge_=n
