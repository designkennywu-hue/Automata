"""The old quarters of Maia.   sh maia/preview80/run.sh maia/city/regions/old/build.py [x0 y0 x1 y1]   (four numbers: only that corner, for a try)
Six quarters, eight hand-made places (handmade.py), treated corners, lanes with wires on the walls, courts with owners."""
import sys,os;sys.path[:0]=['maia/city/dress','maia/city/regions/old']
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from shapely.ops import substring
import region,check,fronts as F,rules as RU,uses as U,roofs as RF,streets as S,signs as SG,yards as Y,names as NM
from book import yaw
import handmade
AREA=box(*map(float,sys.argv[1:5]))if len(sys.argv)>4 else None
# ------------------------------------------------------------------ six quarters
TILED='4b5258 5a5e62 3f4650 6a6258 7c4a38 8a4434 6b4a3c 57504a'.split();WARM='9c4a34 a4573c 8a4434 7c4a38 b0694a 6b4a3c'.split()
class Tiles(list):
 """Tile colours for every roof kind: never counted as plain slate."""
 def __contains__(s,x):return False
T=RU.T;FRUIT=['old-persimmon'];LOW=dict(gh=(3.2,3.7),things_gap=4.6,tree_gap=10.,trees=.55,lamp=['lampLane'],lamp_gap=24.,arcade=0.,ac=.16,pipe=.8,hedge=.05,fence_h=(1.6,2.05),parked=.25,wires=True,chimney=.15,tank=.3,solar=.08,F=(3.17,3.4),par=(.7,1.1),
 things=[('bench',.05,1.3,.9,'road'),('bin',.06,.45,.35,'road'),('pot',.12,.5,.45,'road'),('o:old-jar',.05,.4,.4,'road'),('rack',.04,.7,1.,'with'),('hydrant',.025,.35,.25,'road'),('cabinet',.05,.5,.6,'road'),('bollard',.06,.2,.15,'road'),('o:old-handcart',.02,1.,1.4,'with'),('o:old-rubbish',.05,.6,.6,'road'),('scooter',.07,.9,.9,'with'),('nopark',.03,.25,.3,'with'),('o:old-platform',.025,.95,1.1,'road'),('postbox',.01,.5,.35,'road')])
Q=dict(
 oldbrick=dict(fams='walk:7 rend:1.3 tile:1 bayw:.5:lo mill:.4',tints=dict(walk='9c4632 b0563a 8c3f2f 7f3d30 a86a4c c07a54 6e3a32'.split(),rend='ded4c0 c9a27a b9c0bb'.split(),tile='d8b8a8 e4ece6 c9d9dc'.split()),roofs='flat:4 terrace:1.6 hipany:3 gable:2 lean:.6:lo',rooftints=Tiles(TILED),slate=Tiles(TILED),climber=.2,escape=.2,balcony=.38,blade=.4,fences='wall_brick:5 wall_stone:2 railing:1',species=[FRUIT,T['ginkgo'],FRUIT+['treeMapleSmall']],mix=dict(shop=(.85,.45,.85),street='lane')),
 oldcraft=dict(fams='mill:3 walk:2.4 clap:2.4:lo shed:1.2:big rend:1.2 grid:.3:big',tints=dict(mill='8c5546 9c6a54 6b473c a98468'.split(),clap='6b5b45 a9bda0 7f93a8 b9946a 4f6a62'.split(),walk='94604c a5785a 7f463a'.split()),roofs='gable:4 lean:2:lo saw:3:big flat:2.5 hipany:1',rooftints=Tiles(TILED+['6b7f78','7f8a86']),slate=Tiles('5f6e6a 4f5a5e 7a5a48 86918c'.split()),wallsign=.45,balcony=.12,window_box=.1,climber=.12,pipe=.9,tank=.4,vans=.25,fences='board_fence:3 wall_brick:3 chain:1',species=[['treeZelkova'],FRUIT],mix=dict(shop=(.8,.42,.8),street='work',s='workshop:5 flats:3 home:2',m='workshop:6 flats:3',l='workshop:5 market:1 civic:1')),
 oldkettle=dict(fams='tile:4 rend:2.6 walk:2.4 grid:1:hi stone:.6 curt:.3:hi',tints=dict(tile='ffffff f0e2d0 c9d9dc e4ece6 d8b8a8 b8d0c0'.split(),rend='f0c27a d98f6c a8bfd0 e6b8a8 efe3cc'.split(),walk='94604c b89a78 7f463a'.split()),roofs='flat:6 terrace:3 garden:1 lean:.5:lo hipany:.8',rooftints=Tiles(TILED),slate=Tiles(TILED),F=(3.2,3.5),ac=.3,blade=.75,boards=.85,awning=.6,balcony=.45,parked=.15,taxis=.1,species=[['treeCherryGreen','treeCherry'],['treeGinkgo']],fences='wall_stone:2 board_fence:2 railing:2',mix=dict(shop=(.95,.7,.95),street='eat')),
 oldriver=dict(fams='rend:6 stone:1.6 clap:.8:lo tile:.8 walk:.6',tints=dict(rend='f4efe2 e9dcc0 c9d6da a8bfd0 e8c99a d9a888'.split(),stone='e8d2b4 cfc4b0 f1dfc2'.split(),clap='b9cbd2 f4f2ea'.split()),roofs='gable:4 hipany:3 terrace:2 flat:1.5',rooftints=Tiles(WARM),slate=Tiles(WARM),pitch=(.6,.85),chimney=.4,climber=.24,window_box=.35,balcony=.5,fences='wall_stone:5 wall_brick:1 railing:2',species=[['treeOlive','treeCrape'],['treeCherry'],FRUIT],mix=dict(shop=(.8,.4,.85),street='lane')),
 oldshrine=dict(fams='clap:3.2:lo rend:3.2 walk:1.4 stone:.6 tile:.5',tints=dict(clap='5f4a3a 6b5b45 84705a 4a4440 9a8468'.split(),rend='efe6d2 ded4c0 d8b48a c9c4b0'.split(),walk='7f463a 68403a'.split()),roofs='hipany:5 gable:4 flat:1.2 terrace:.6',rooftints=Tiles('66707a 5b646c 767a7e 6c706c 5f6a6c'.split()),slate=Tiles('66707a 5b646c 767a7e 6a7276'.split()),pitch=(.62,.8),F=(3.17,3.35),balcony=.25,escape=.04,climber=.16,fences='wall_stone:4 board_fence:3 wall_brick:1',trees=.7,species=[['treeMapleSmall'],['pine2'],FRUIT,['treeCherryGreen']],mix=dict(shop=(.8,.45,.85),street='lane',s='flats:4 home:5 workshop:1')),
 oldgarden=dict(fams='walk:3 clap:2.4:lo rend:2.6 bayw:1.4:lo stone:.5',tints=dict(walk='b89a78 a5785a c9a07a 94604c'.split(),clap='a9bda0 b9cbd2 e8dcb8 8fa08c'.split(),rend='b9c8b0 e9dcc0 dcd8c4'.split(),bayw='a8c0b4 f0eee4 d9a48c'.split()),roofs='gable:3 hipany:3 mansard:.8 garden:2 terrace:1.4 flat:1.2',rooftints=Tiles(['6a6258','8a6a50','5d4a42','7f6a58','57504a','74604e']),slate=Tiles(['565a58','6a6e70','5b6066']),climber=.4,window_box=.3,hedge=.3,balcony=.4,trees=.75,fences='wall_brick:2 picket:1 board_fence:2 wall_stone:2',species=[['treeCherry'],['treeDogwood','treeCrape'],FRUIT],mix=dict(shop=(.75,.3,.75),street='lane',s='home:6 flats:4')))
PIECE={120:'oldbrick',121:'oldbrick',158:'oldcraft',161:'oldcraft',170:'oldcraft',135:'oldkettle',123:'oldkettle',108:'oldkettle',153:'oldriver',150:'oldriver',132:'oldriver',145:'oldriver',122:'oldshrine',134:'oldshrine',156:'oldgarden',147:'oldgarden'}
for k,v in Q.items():
 RU.RULES[k]={**RU.RULES['old'],**LOW,**{a:b for a,b in v.items()if a!='mix'},'mix':v['mix'],'wires_in':(k,)};U.MIX[k]=dict(U.MIX['old']);S.URBAN.add(k)
NM.STREET.setdefault('eat',NM.STREET['lane'])
class Old(region.Region):
 """The quarters have their own rules while building; the town file keeps their old name."""
 def __init__(s,*a,**k):
  super().__init__(*a,**k);s.T=list(s.T)
  for i,q in PIECE.items():s.T[i]=s.pieces[i]={**s.T[i],'st':q}
  for b in s.buildings:b['z']=PIECE[b['piece']]
  for l in s.lots:l['st']=PIECE[l['piece']]
 def add(s,p,h,face,st=None,**k):return super().add(p,h,face,st,**k)
 def save(s):
  for i in PIECE:s.T[i]={**s.T[i],'st':'old'}
  for b in s.buildings:b['quarter'],b['z']=b['z'],'old'
  super().save()
  for b in s.buildings:b['z']=b['quarter']
  for i,q in PIECE.items():s.T[i]={**s.T[i],'st':q}
R=Old('old',area=AREA);K=R.K
for n in K.names:
 if n.startswith('old-'):K.cache['o:'+n]=[n]
K.cache['tree']=K.role('tree')+[n for n in K.names if n.startswith('old-persimmon')]
K.cache['pole']=['old-pole'];K.cache['gate']=['old-gate'];K.cache['wall_brick']=['old-wall-tile','wall-brick','old-wall-tile'];K.cache['wall_stone']=['old-wall-plaster','old-wall-plaster','wall-court'];K.cache['board_fence']=K.role('board_fence')+['old-wall-block','old-wall-block']
def inside(x,y):return AREA is None or AREA.contains(Pt(x,y))
# ------------------------------------------------------------------ places made by hand
HOME=dict(bath=(9,-909),alley=(57,-802),chain=(-115,-733),treecourt=(593,-538),tea=(-886,-564),joiner=(-1246,-876),stair=(-697,-245),cinema=(145,-42))
DONE={k:f(R)for k,f in handmade.ALL.items()if inside(*HOME[k])}
HAND=[P_.poly(box(*b))for P_,b in((DONE[k],b)for k,b in dict(bath=(-22,-32,22,58),alley=(-9,-44,9,52),chain=(-12,-40,12,40),treecourt=(-38,-15,40,15),tea=(-22,-19,22,20),joiner=(-17,-11,40,16),stair=(-4,0,23,58),cinema=(-8,-4,52,30)).items()for b in[(b[0],b[1],b[2],b[3])]if k in DONE)]
for i_ in PIECE: # the planned trees of the blocks make room for the places
 R.pieces[i_]['trees']=[q for q in R.pieces[i_]['trees']if not any(h.contains(Pt(q[0],q[1]))for h in HAND)]
# more ways through the blocks into their big courts, so that they belong to the streets
for i,a,b in((135,(13,-978),(11,-1002)),(135,(-20,-1022),(-26,-1052)),(135,(150,-670),(152,-648)),(135,(120,-705),(98,-706)),(123,(641,-934),(641,-905)),(123,(390,-990),(372,-990)),(123,(230,-1050),(232,-1022)),(132,(12,-176),(10,-154)),(132,(10,-198),(9,-224)),(132,(30,-286),(32,-262)),(156,(-970,-466),(-972,-490)),(161,(-926,-790),(-928,-815))):
 if inside(*a):handmade.passage(R,i,a,b)
# ------------------------------------------------------------------ corners
R.height(0,0);R._roads();CORNER=[]
def corners():
 """Where two streets meet, the building on the corner gets one of seven treatments."""
 L=[r for r in R.roads if r['own']and r['cls']!='lane'];X=[];TR=sh.STRtree([r['line']for r in L])
 for i,r in enumerate(L):
  for j in TR.query(r['line'],predicate='dwithin',distance=2.):
   if j<=i:continue
   x=r['line'].intersection(L[j]['line'].buffer(2.))
   if x.is_empty:continue
   p=x.centroid;u=S.at(r['line'],r['line'].project(p))[1][0];v=S.at(L[j]['line'],L[j]['line'].project(p))[1][0]
   if abs(u[0]*v[1]-u[1]*v[0])>.6:X.append((-(r['cls']in S.LANES)-(L[j]['cls']in S.LANES),round(p.x,1),round(p.y,1),r,L[j]))
 X.sort(key=lambda q:q[:3]);used=[];n=0
 for m,x,y,r,l in X:
  p=np.array([x,y]);rank=-m
  if any(np.hypot(*(p-q))<(42 if rank else 62)for q in used)or any(g.distance(Pt(p))<14 for g in R.holes):continue
  c=[]
  for b in R.near(x,y,26 if rank else 17):
   if b['over']or b.get('low')or b.get('tiers')or b['area']<85 or b['h']<8:continue
   g=F.clean(b['p']);e=np.array(g.exterior.coords)[:-1]
   if len(e)>8:continue
   i=int(np.hypot(*(e-p).T).argmin());v=e[i];a,d=e[i-1]-v,e[(i+1)%len(e)]-v;la,ld=np.hypot(*a),np.hypot(*d);a/=la;d/=ld;cs=a@d;w=p-v;out_=-(a+d);out_/=max(.01,np.hypot(*out_))
   if min(la,ld)<7 or abs(cs)>.42 or w@out_/max(.1,np.hypot(*w))<.55 or a[0]*d[1]-a[1]*d[0]>0:continue
   if any(o is not b and o['p'].distance(Pt(v))<1.2 for o in R.near(*v,2)):continue
   c.append((abs(cs)+R_(x,y)*.3,b['id'],b,v,a,d,la,ld,out_))
  c.sort(key=lambda q:q[:2])
  for _,_,b,v,a,d,la,ld,o in c[:2 if rank else 1]:
   k=n%7;n+=1;used.append(p);big=b['area']>150 and min(la,ld)>10
   if k==3 and not big:k=0
   if k in(0,5,6):t=4.3 if min(la,ld)>10 else 3.;cut=PG([v-(a+d)*.01,v+a*t,v+d*t]);face=v+o*6
   elif k==4:
    t=min(5.2,min(la,ld)*.5);q=[v+a*t*(1-s)**2+d*t*s**2 for s in(0,.33,.67,1)];cut=PG([v-(a+d)*.01,*q]);face=v+o*6
   elif k==3:t=6.4;cut=PG([v-(a+d)*.02,v+a*t,v+(a+d)*t,v+d*t]);face=v+o*6
   else:cut=None;face=b['f']
   if cut is not None:
    g=b['p'].difference(cut)
    if g.geom_type!='Polygon':continue
    b['p']=sh.geometry.polygon.orient(g);b['area']=g.area;b['xy']=np.array(g.centroid.coords[0]);b['f']=tuple(face);R.changed.add(b['piece']);R._tree=None;R.lot('plaza',cut.buffer(.02))
   R.style(b,shops=True,roof={0:'flat',1:'hipany',2:'terrace',3:'terrace',4:'flat',5:'mansard'if b['h']<22 else'flat',6:'flat'}[k],**(dict(fam=['tile','rend','stone'][n%3])if k==4 else{}));CORNER.append((k,b,v,a,d,o,n))
 return n
def R_(x,y):return float(np.random.default_rng([int(abs(x)*10),int(abs(y)*10)]).random())
import zlib
NC=corners();print('corners treated',NC)
# the old houses are low: two to four floors along the lanes, a few taller ones left standing among them, corners keep their height
ids={b['id']for _,b,*_ in CORNER};low=0
for b in R.buildings:
 if b.get('low')or b.get('over')or b.get('tiers')or b['id']in ids or b['area']>260 or b['h']>24 or R_(*b['xy'])<.1:continue
 b['h']=6.3+max(0,b['h']-7.6)*(.5 if b['area']<140 else .62);R.changed.add(b['piece']);low+=1
print('lowered',low)
AT={b['id']:(k,v,a,d,o,n)for k,b,v,a,d,o,n in CORNER}
def corner(out,b,boxes,G):
 """What is added to a corner building once its walls stand."""
 if b['id']not in AT:return
 k,v,a,d,o,n=AT[b['id']];q=boxes[0];s=q['s'];z1=boxes[0]['hi'];z0=q['fr']+q['gh'];from types import SimpleNamespace as NS
 from maker import Place
 RR=NS(out=out,height=G,tris=out.tris);deg=np.degrees(np.arctan2(o[1],o[0]))-90;P=Place(RR,*v,deg,z=0.);H=z1-q['par'];seed=n*13+7;top=boxes[-1]['hi']
 nm=(b.get('name')or NM.K[['cafe','noodle','bar','books','bakery','grill'][n%6]][n%12]);col=SG.SIGNC[(n*5)%20];mat=s['mat'];tint=s['tint']
 if k==1 and H-z0>2.5: # an eight-sided oriel that grows into a turret
  r=1.9;c=Pt(0,-.55);g=c.buffer(r,quad_segs=2);P.prism(g,z0+.15,top+2.6,mat,tint);P.prism(c.buffer(r+.16,quad_segs=2),z0-.1,z0+.15,'stone_t',tint);P.prism(c.buffer(r+.2,quad_segs=2),top+2.5,top+2.8,'stone_t','e9dcc0')
  e=np.array(c.buffer(r+.5,quad_segs=2).exterior.coords)[:-1];P.slopes([[(*e[i],top+2.7),(*e[(i+1)%8],top+2.7),(0,-.55,top+6.4)]for i in range(8)],tint=s['rooftint']);P.beam((0,-.55,top+6.3),(0,-.55,top+7.6),.08,.08,'brass');e=np.array(g.exterior.coords)[:-1]
  for zz in np.arange(z0+.95,top+.9,s['F']):
   for i in range(8):
    p,w=e[i],e[(i+1)%8];m=(p+w)/2;nn=m-np.array([0,-.55]);nn/=np.hypot(*nn)
    if nn[1]<-.3:continue
    t=(w-p)/np.hypot(*(w-p));P.prism(PG([m-t*.45+nn*.0,m+t*.45,m+t*.45+nn*.05,m-t*.45+nn*.05]),zz,zz+1.7,'glass',solid=False);[P.prism(PG([m+t*(f-.05),m+t*(f+.05),m+t*(f+.05)+nn*.1,m+t*(f-.05)+nn*.1]),zz-.06,zz+1.76,'paintCream',solid=False)for f in(-.48,0,.48)]
 elif k==2: # a tall lit corner sign and a big name on the roof
  h=min(7.,max(3.,H-z0-.4));P.box(-.55,.55,.35,.75,z0+.2,z0+.2+h,'paint_t',col);P.box(-.45,.45,.3,.35,z0+.5,z0+h-.1,'iron',solid=False);t=NM.TALL.get('cafe')if 0 else nm.split()[-1][:7];m=min(1.,(h-.5)/max(1,len(t)))
  for i,c in enumerate(t):P.word(c,0,.76,z0+h-.1-m*(i+.5),(0,1),.8,m*.8,SG.ink(col),off=.03)
  w=4.;P.R.out.put('sign-roof',*P.at(0,-3.4),top-.1,yaw(o),1.5,1.5,1.,col,seed)if b['area']>120 else None
  if b['area']>120:P.word(nm,0,-3.4+.16,top+2.0,(0,1),5.,.9,SG.ink(col),off=.05)
 elif k==3: # a corner given to a tree, with seats round it
  m=-4.7;p=P.at(0,m+1.1);z=float(G(*p));S.put_trees(out,np.array([p[0]]),np.array([p[1]]),np.array([z]),4.6,[['treeCherryGreen'],['treeGinkgo'],['treeMapleSmall'],['treeZelkova']][n%4],np.random.default_rng(seed),.6,1.);P.prism(Pt(0,m+1.1).buffer(1.25,quad_segs=3).difference(Pt(0,m+1.1).buffer(.95,quad_segs=3)),z-.4,z+.45,'rubbleGrey');P.prism(Pt(0,m+1.1).buffer(.95,quad_segs=3),z-.4,z+.3,'soil')
  for x in(-3.,3.):p=P.at(x,m+2.4);out.put('old-platform'if x<0 else'cafeFolding',*p,float(G(*p)),yaw(o),seed=seed)
 elif k in(0,4,5,6):
  y=-3.05 if k!=4 else-1.9
  if k==0: # a clock on a bracket
   z=top+1.35;P.box(-1.2,1.2,y-.35,y+.3,top-.9,z+1.05,mat,tint);P.gable(-1.2,1.2,y-.35,y+.3,z+1.05,.75,tint=s['rooftint'],along='b',ov=.25,end=.2,ends=(mat,tint));P.box(-1.32,1.32,y+.02,y+.36,top-.15,top+.1,'stone_t','e9dcc0',solid=False)
   P.plate(Pt(0,z).buffer(.95,quad_segs=5),y+.3,y+.36,'iron');P.plate(Pt(0,z).buffer(.84,quad_segs=5),y+.36,y+.38,'lampW',solid=False);P.plate(box(-.04,z,.04,z+.66),y+.38,y+.41,'paintK',solid=False);P.plate(box(0,z-.04,.48,z+.04),y+.38,y+.41,'paintK',solid=False)
  elif k==4:P.box(-2.2,2.2,y+.1,y+.35,top-.1,top+1.3,'paint_t',col);P.word(nm,0,y+.36,top+.6,(0,1),3.9,.8,SG.ink(col),off=.03)
  elif k==5:P.put('flagPole',0,y-.6,top,(0,1),sy=.7)if top-z0<22 else None;P.box(-1.5,1.5,y+.3,y+.45,z0+.5,z0+1.6,'paint_t',col,solid=False);P.word(nm,0,y+.46,z0+1.05,(0,1),2.7,.55,SG.ink(col),off=.03)
  else:
   for x in(-1.7,1.7):P.put('old-signs',x,y-.25,z0+.3,(0,1),seed=seed+int(x>0))
R.on_building(corner)
# ------------------------------------------------------------------ walls of the lanes
LANES=[r for r in R.roads if r['cls']=='lane'and r['own']];LT=sh.STRtree([r['line']for r in LANES]or[LS([(1e6,0),(1e6,1)])]);NOFIX=('curt',)
def walls(out,b,boxes,G):
 i=next((j for j,(a,n)in enumerate(R.at)if 0),None);q0=boxes[0];s=q0['s'];fr,hi,par=q0['fr'],q0['hi'],q0['par'];body=hi-par;rg=np.random.default_rng([s['seed'],41])
 if b.get('low')or s['fam']in NOFIX:return
 k=INDEX.get(id(q0));W=R.town.walls(k)if k is not None else[];doors=[q for q in out.D if b['p'].distance(Pt(q[0],q[1]))<.6];P=lambda n,w,t,z,**o:out.put(n,*(w['a']+w['d']*t),z,yaw(w['n']),**o)
 if s['use']in('home','flats','workshop')and s['fam']in('walk','rend','clap','mill')and rg.random()<.5: # small tiled hoods over house doors
  for x,y,nx,ny,z,r in doors:
   if r==1. and not(s['use']=='flats'and not s['home']):out.put('old-hood',x,y,z+2.95,yaw((nx,ny)),seed=s['seed'])
 eave=s['roof']in('flat','terrace')and s['fam']in('walk','rend','tile')and q0['tier']==0 and len(boxes)==1 and rg.random()<(.55 if b['z']in('oldbrick','oldshrine','oldriver')else.2);ec=s['rooftint']
 for w in W:
  L=w['L']
  if w['kind']not in('street','yard','gap')or L<2.4 or w['hole']:continue
  m=w['a']+w['d']*L/2+w['n']*2.5;lane=len(LT.query(Pt(m),predicate='dwithin',distance=3.))>0;g=float(G(*(w['a']+w['d']*L/2+w['n']*.5)))
  if eave and w['kind']!='gap':n=max(1,round(L/3.2));out.put('old-eave',*(w['a']+np.outer((np.arange(n)+.5)*L/n,w['d'])).T,body+.12,yaw(w['n']),L/n/3.2,1.,1.,ec,0)
  def free(t,r):p=w['a']+w['d']*t;return all(np.hypot(x-p[0],y-p[1])>r+e for x,y,_,_,_,e in doors)
  if w['kind']=='street'and b.get('shops')and not lane and L>6 and body-fr>7 and rg.random()<.3:P('old-signs',w,L-.55 if rg.random()<.5 else .55,q0['fr']+q0['gh']+.35,seed=s['seed'])
  if not(lane or w['kind']!='street'):continue
  z=max(fr,g)
  for nm,share,r,dz in(('meters',.7,.8,.95),('old-flues',.4,.6,0.),('ac-unit',.3,.6,.1),('ac-stack',.12,.6,.1),('wall-lamp',.4,.2,2.5),('old-notices',.06 if lane else 0,1.3,1.1)):
   if rg.random()<share and(b.get('shops')is None or w['kind']!='street'):
    t=rg.uniform(.9,L-.9)if L>3 else L/2
    if free(t,r+.3)and not any(abs(t-u)<r+1. for u in w.setdefault('had',[])):w['had'].append(t);P(nm,w,t,z+dz,seed=s['seed'],**(dict(sy=min(1.4,(body-z)/3.6))if nm=='old-flues'else{}))
  if w['kind']=='gap'and L>3.6 and rg.random()<.2:P('old-slats',w,L/2,z+.1,sx=min(L*.9,3.4)/3.2)
 return
R.on_building(walls);INDEX={}
_town=F.Town.__init__
def town(s,B,*a):_town(s,B,*a);INDEX.update({id(b):i for i,b in enumerate(B)})
F.Town.__init__=town
# ------------------------------------------------------------------ roofs people live on
_equip=RF.equip
def equip(b,out,rg,g,z,light=False):
 s=b['s'];A=g.area;q=b['b']['z']
 if light or b.get('tier')or s['roof']not in('flat','terrace')or not 34<A<700 or rg.random()>dict(oldbrick=.75,oldkettle=.65,oldriver=.6).get(q,.45):return _equip(b,out,rg,g,z,light)
 c=['5f8f6e','6f9a7a','86a08e','8a5a48','8f8f88'][int(rg.choice(5,p=[.34,.2,.12,.14,.2]))];t=F.lid(g.buffer(-.04),z+.02,0)[:,:,:3];out.tris(t,'concrete_t',c);SP=RF.Spots(g,rg,.55);K=out.K
 def one(n,tries=9,gap=.35,wall=False,**k):
  x0,_,z0,x1,_,z1=K.box(n);w,d=x1-x0,z1-z0;turn=rg.random()<.5;p=SP.find(*( (w,d)if turn else(d,w)),tries,None,gap)
  if p is not None:f=SP.v if turn else SP.u;out.put(n,*p,z+.03,yaw(f if rg.random()<.5 else-f),seed=int(rg.integers(4096)),**k)
  return p
 if A>62 and rg.random()<.6:one('roof-hut',14,tint=s['tint'])
 kit=[('old-jars',.6),('laundryLine',.65),('old-platform',.5),('roof-tank-blue',.6),('planterTrough',.7),('planterBowl',.4),('old-jar',.4),('allotmentA',.35),('roof-aerial',.3),('planterTerracotta',.6),('gardenChair',.4),('ac-none',0),('roof-vent',.5),('old-persimmon3',.05),('parasolSquare',.15),('crateStack',.2),('planterTrough',.5),('roof-dish',.3),('old-grilltable',.15)]
 for _ in range(1+int(A>170)+int(A>340)):
  for i in rg.permutation(len(kit)):
   n,p=kit[i]
   if p and rg.random()<p*min(1,A/80+.3):one(n)
RF.equip=equip
# ------------------------------------------------------------------ courts with owners
_patio=Y.Yard.patio
def patio(out,y,g):
 A=g.area;rg=y.R;w=2*sh.maximum_inscribed_circle(g).length if A>1 else 0;o=lambda n,q,**k:y.put('o:'+n,q,**k)
 if A<4 or not len(K.cache):return
 if w<2.4:
  for n,p,r in(('old-jar',.3,.35),('old-rubbish',.18,.5)):
   if rg.random()<p:o(n,Y.scatter(g,rg,1,.5),r=r)
  q=Y.scatter(g,rg,int(A/16),.45);y.put('pot',q,scale=(.5,.8),r=.25);return
 S_=Y.Spots(g,rg,.55);t=rg.random();sp=lambda n,**k:y.spot(S_,'o:'+n,**k);z=y.st
 def tree(room):
  c=S_.find(1.6,1.6,10)
  if c is not None and y.C.ok(c[None],.3,wall=1.1)[0]:S.put_trees(out,c[:1],c[1:],y.G(c[:1],c[1:]),min(room,w*.62),[FRUIT,['treeCherryGreen'],['treeMapleSmall'],['treeDogwood']][int(rg.integers(4))]if z!='oldbrick'else FRUIT,rg,.6,1.)
 craft=.45 if z=='oldcraft'else .14;food=.3 if z=='oldkettle'else .07
 if t<craft: # a workshop that spills out of its door
  for n in('old-workbench','old-timber','old-handcart','old-saw'):
   if rg.random()<.6:sp(n)
  for n in('pallets','skip','rack'):
   if rg.random()<.35:y.spot(S_,n)
  if w>7 and rg.random()<.4:y.spot(S_,'truck')
 elif t<craft+food: # the back of a kitchen, with a few tables
  for _ in range(1+int(A/40)):sp('old-grilltable')
  sp('old-rubbish');y.spot(S_,'goods')
  if rg.random()<.5:y.spot(S_,'parasol')
  if rg.random()<.4:sp('old-counter')
 elif t<craft+food+.14:y.garden(g,'B');sp('old-jars')
 elif t<craft+food+.24 and A>45: # scooters and carts
  for _ in range(1+int(A/50)):y.spot(S_,'scooter')
  sp('old-handcart');y.spot(S_,'rack')
 else: # the family court: a platform, jars, a tap, washing, one tree
  if w>4.6 and rg.random()<.75:tree(3.)
  for n,p in(('old-platform',.7),('old-jars',.62),('old-tap',.5),('old-jar',.4)):
   if rg.random()<p:sp(n)
  if rg.random()<.45:y.spot(S_,'line')
  if A>70:y.spot(S_,'gtable')
 q=Y.along(g,rg,1.7,.5);q=q[rg.random(len(q))<.3]
 if len(q):y.put('pot',q,scale=(.55,.9),r=.3)
R.on_lot['patio']=patio
def well(out,y,g):
 q=Y.scatter(g,y.R,int(min(3,g.area/14)),.55)
 for p in q:y.put(['wheelie','o:old-rubbish','o:old-jar','pot','o:old-jar'][int(y.R.integers(5))],p[None],r=.4)
R.on_lot['well']=well
# ------------------------------------------------------------------ lanes: patched ground, drains, paint, wires from wall to wall
class Every:
 """The ground as the paint layer wants it, with every surface open to paint."""
 def __init__(s,g):s.__dict__.update(g.__dict__);s.road=np.ones_like(g.road)
class Pen:
 def __init__(s,o,tint):s.o,s.t=o,tint
 def tris(s,t,m,tint=None):s.o.tris(t,m,s.t)
_wires=S.wires
S.wires=lambda out,l,edge,cls,C,G,Rn,K,near:None if cls=='lane'else _wires(out,l,edge,cls,C,G,Rn,K,near)
REDLANE={}
def wire(T,A,B,sag=.45,k=4,r=.015):
 t=np.linspace(0,1,k+1);c=A+(B-A)*t[:,None];c[:,2]-=sag*4*t*(1-t);c=np.c_[c[:,0],c[:,2],-c[:,1]];d=c[-1]-c[0];d/=max(.01,np.linalg.norm(d));e=np.cross(d,(0,1,0));f=np.cross(e,d);o=[(e*np.cos(w)+f*np.sin(w))*r for w in(0,2.1,4.2)]
 for i in range(k):
  for x in range(3):w=(x+1)%3;T+=[[c[i]+o[x],c[i]+o[w],c[i+1]+o[w]],[c[i]+o[x],c[i+1]+o[w],c[i+1]+o[x]]]
def lanes(out,C,G,Rg):
 ev=Every(Rg.GR);build=sh.STRtree([b['p']for b in Rg.buildings]);hole=sh.STRtree(Rg.holes or[PG()]);poles=brackets=0;P=dict(tar=[],asphalt=[],drain=[],red=[],white=[],green=[],pale=[],hole=[],yellow=[])
 for n,r in enumerate(LANES):
  l=r['line'];L=l.length;rg=np.random.default_rng([n,int(abs(l.coords[0][0]))])
  if L<9:continue
  st=r['st'];j=hole.query(l,predicate='intersects');l0=l
  if len(j):
   l0=l.difference(sh.union_all(hole.geometries[j]).buffer(.3))
  for q in S.lines(l0,6.):
   h=r['half'];a=q.length
   if st in('oldbrick','oldcraft','oldkettle','oldgarden')or rg.random()<.3:
    P['asphalt'].append(q.buffer(h-.75,cap_style='flat'))
    for _ in range(int(a/7)):
     s=rg.uniform(1,a-3);P['tar'if rg.random()<.6 else'pale'].append(substring(q,s,min(a,s+rg.uniform(1.2,7))).parallel_offset(rg.uniform(.1,.9),'left'if rg.random()<.5 else'right').buffer(rg.uniform(.3,.85),cap_style='flat'))
    for s in np.arange(rg.uniform(4,12),a-2,rg.uniform(17,26)):P['hole'].append(q.interpolate(s).buffer(.34,quad_segs=4))
    if a>50 and rg.random()<.4: # a painted hump
     c,u,v=S.at(q,a*rg.uniform(.45,.7));
     for j in range(5):P['yellow'if j%2==0 else'white'].append(S.rect(c[0],u[0],-.9,.9,-h+.85+j*(2*h-1.7)/5,-h+.85+(j+1)*(2*h-1.7)/5))
   for sd in('left','right'):
    for d in S.lines(q.parallel_offset(h-.62,sd)):P['drain'].append(d.buffer(.13,cap_style='flat'))
   if a>24 and rg.random()<dict(oldbrick=.6,oldkettle=.5).get(st,.2): # a painted stretch where the lane begins
    k=['red','red','green'][int(rg.integers(3))];z=substring(q,2.,min(a*.5,2+rg.uniform(8,15)));P[k].append(z.buffer(h-.95,cap_style='flat'))
    c,u,v=S.at(z,z.length/2);P['white']+=S.arrow(c[0],u[0],'up')
    for e in(.5,z.length-.5):
     c,u,v=S.at(z,e);P['white'].append(S.rect(c[0],u[0],-.12,.12,-h+1.1,h-1.1))
  # wires run from bracket to bracket; a pole only where no wall is near
  last=None;T=[];side_=1 if rg.random()<.5 else-1;s=rg.uniform(3,9)
  while s<L-1:
   p,u,v=S.at(l,s);p,u,v=p[0],u[0],v[0];hit=None
   if len(hole.query(Pt(p),predicate='intersects')):last=None;s+=9;continue
   for g in(side_,-side_):
    ray=LS([p,p+v*g*5.6]);c=None
    for i in build.query(ray,predicate='intersects'):
     x=ray.intersection(build.geometries[i])
     if x.is_empty:continue
     d=min(np.hypot(*(np.array(e)-p))for e in sh.get_coordinates(x))
     if c is None or d<c[0]:c=(d,int(i))
    if c and c[0]>1.2:
     b=Rg.buildings[c[1]]
     if b.get('low')or'fr'not in b or b.get('top',0)-b['fr']<6 or'spec'not in b:continue
     e=sh.get_coordinates(sh.geometry.polygon.orient(b['p']).exterior);w=p+v*g*c[0];dd=[LS([e[i],e[i+1]]).distance(Pt(w))for i in range(len(e)-1)];i=int(np.argmin(dd));d=(e[i+1]-e[i]);ln=np.hypot(*d)
     if ln<1.6:continue
     d/=ln;nn=np.array([d[1],-d[0]])
     if nn@(p-w)<.5*c[0]:continue
     t=(w-e[i])@d
     if min(t,ln-t)<.5:continue
     z=b['fr']+b['spec']['gh']+.02;gz=float(G(*p))
     if not 3.4<z-gz<7.5:z=gz+4.6
     if z>b['top']-1.3:continue
     out.put('old-bracket',*w,z,yaw(nn),seed=n);hit=(np.r_[w+nn*1.0,z+.72],np.r_[w+nn*.6,z+.72],np.r_[w+nn*1.0,z+.17]);brackets+=1;break
   if hit is None:
    for g in(side_,-side_):
     q=p+v*g*(r['half']-.2)
     if C.ok(q[None],.15,False,wall=.12)[0]:
      gz=float(G(*q));z=gz+8.4
      if gz<-1e8:break
      out.put('old-pole',*q,gz,yaw(u),seed=n);hit=(np.r_[q+v*.7,z],np.r_[q-v*.7,z],np.r_[q+v*.45,z-.8]);poles+=1;break
   if hit is not None:
    if last is not None and np.hypot(*(hit[0]-last[0])[:2])<36:
     for A,B in zip(last,hit):
      for j in range(2):wire(T,np.array(A)+[0,0,j*.14],np.array(B)+[0,0,j*.14],.3+.5*rg.random())
    last=hit
    for _ in range(int(rg.integers(0,4))): # a drop to the house across
     f=p-v*side_*2.2;wire(T,np.array(hit[1]),np.r_[f+u*rg.uniform(-3,3),hit[1][2]-.3],.15,3,.011)if len(build.query(Pt(f-v*side_*.9),predicate='dwithin',distance=.5))else None
   else:last=None
   s+=rg.uniform(11,17)
  if T:
   T=np.array(T)
   for a in range(0,len(T),600):out.tris(T[a:a+600],'wire')
  # what stands at the foot of the walls
  m=int(L/2.3);s=rg.uniform(1.5,L-1.5,m)if L>3 else[];
  if m:
   p,u,v=S.at(l,s);g=np.where(rg.random(m)<.5,1,-1);q=p+v*(g*(r['half']-.28))[:,None];k=rg.choice(8,m,p=[.34,.14,.1,.08,.1,.1,.08,.06]);names=[('pot',.28,.6),('o:old-jar',.3,1.),('crateStack',.4,.9),('o:old-rubbish',.4,.9),('wheelie',.33,1.),('scooter',.42,1.),('grass',.15,.8),('bikeA',.3,1.)]
   for i,(nm,rd,sc)in enumerate(names):
    w=k==i
    if not w.any():continue
    a=K.cache.get(nm)or K.role(nm)or[nm];qq=q[w]-v[w]*(g[w]*(rd-.28))[:,None];ok=C.ok(qq,rd,False,wall=.06,door=True)
    if AREA is None or True:
     f=(-v[w]*g[w][:,None])if nm not in('scooter','bikeA')else(u[w]if nm=='scooter'else-v[w]*g[w][:,None])
     for x,ff in zip(qq[ok],f[ok]):
      if len(hole.query(Pt(x),predicate='intersects')):continue
      out.put(a[int(rg.integers(len(a)))],*x,float(G(*x)),yaw(ff),sc,sc,sc,seed=int(rg.integers(4096)))
 for k,mat,tint,lift in(('asphalt','render_t','8e8f8b',.006),('tar','asphalt','ffffff',.010),('pale','render_t','b2b1aa',.009),('hole','iron','ffffff',.0125),('yellow','render_t','e0ac38',.0165),('drain','concretePale','ffffff',.011),('red','render_t','b5483e',.014),('green','render_t','5c8f70',.014),('white','lineW','ffffff',.019)):
  for a in range(0,len(P[k]),300):S.lay_paint(Pen(out,tint),ev,[g for g in P[k][a:a+300]if not g.is_empty],mat,lift)
 if handmade.PAVE:S.lay_paint(Pen(out,'ffffff'),ev,handmade.PAVE,'slab',.03)
 print('lanes',len(LANES),'wall brackets',brackets,'poles',poles)
R.also(lanes)
res=R.run()
import json
json.dump([dict(kind=['clock','turret','roof sign','tree','round','mansard','lit boxes'][k],x=round(float(v[0]),1),y=round(float(v[1]),1))for k,b,v,*_ in CORNER],open('maia/city/regions/old/corners.json','w'))
def report():
 """The check, split into what stands in the hand-made places (on decks and floors above the ground) and the rest."""
 f=check.check(R);hm=sh.union_all([h.buffer(1.5)for h in HAND]);P=R.result['P'];out={}
 for k in('inside a building','floating over 0.3 m','buried over 0.3 m','in front of a door','in a driving lane','past a corner or off its wall'):
  v=[q for q in f.get(k,[])if not hm.contains(Pt(q[1],q[2]))]
  if k=='in a driving lane': # a lane is five metres from wall to wall: what hugs the walls may stay if 3.3 m in the middle are clear
   L=sh.STRtree([r['line']for r in R.roads]);mid=np.array([1.65 if r['cls']=='lane'else r['half']-(2.15 if max(r['pk'])and r['cls']not in S.LANES else 0)-.15 for r in R.roads]);ln=[r['line']for r in R.roads]
   v=[q for q in v if any(ln[i].distance(Pt(q[1],q[2]))<mid[i]for i in L.query(Pt(q[1],q[2]),predicate='dwithin',distance=11))]
  out[k]=v;print('  away from the hand-made places,',k,len(v),v[:12])
 json.dump(out,open('maia/city/regions/old/flags.json','w'),default=float)
report()
