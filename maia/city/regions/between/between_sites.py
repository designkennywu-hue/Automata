"""Where things lie in each site, in plan only. The building of them is in the files named after each."""
import numpy as np,shapely as sh,math
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG,box
from shapely.ops import unary_union,substring
from between_plan import Frame,piece,joinup,split,polys
import between_rail as BR
def rail(M,i=0):return BR.Way(M.rail[i],BR.deckz(*M.L['railh']))
def strip(w,a,b,t0,t1,step=12.):
 """A band beside the line, between two distances along it; t may be numbers or two numbers (start, end)."""
 s=np.arange(a,b,step);s=np.r_[s,b];f=lambda t:np.linspace(*t,len(s))if np.ndim(t)else np.full(len(s),float(t));p,_=w.at(s,f(t0));q,_=w.at(s,f(t1));return PG(np.vstack([p,q[::-1]])).buffer(0)
def along(w,a,b,t):s=np.r_[np.arange(a,b,12.),b];p,_=w.at(s,np.full(len(s),float(t)));return LS(p)
YD={}
def yard(M,T):
 w=rail(M);b=M.N['yard'];s=lambda x:float(np.interp(x,w.p[:,0],w.s));YD['w']=w;roads=unary_union([g.buffer(M.VERGE.get(k,M.KERB[k]))for k,_,g in M.GR if g.distance(b)<30]);b=max(polys(b.difference(roads)),key=lambda g:g.area)if 0 else b.difference(roads)
 nr=along(w,s(-70),s(640),44);nr2=along(w,s(965),s(1660),84);sr=along(w,s(195),s(612),-76);sr2=along(w,s(700),s(1662),-74);sw=along(w,s(-190),s(70),-46)
 main=[nr,nr2,sr,sr2,sw];cen=Pt(1266,-1480).buffer(1)
 J=joinup(T,M.N['yard'],main,75);st,la=split(J);st=[(10,6.5,l.intersection(b.buffer(4)))for l in main]+st
 # ways under the arches from one side to the other
 for x,a,c in((60,40,-46),(300,44,-76),(590,44,-76),(1010,84,-74),(1330,84,-74),(1560,84,-74)):p,_=w.at(np.full(6,s(x)),np.linspace(a,c,6));st.append((9,5.5,LS(p)))
 st=[(a_,r,l)for a_,r,l in st if l.geom_type=='LineString'and l.length>3]
 plz=Frame((780.3,-1285.8),-5.62)
 lots=[('plaza',plz.box(-26,0,-112,-3)),('plaza',plz.box(64,90,-112,-26)),('gardenB',strip(w,s(-245),s(-80),9,62)),('gardenB',strip(w,s(-60),s(50),9,37)),('gardenA',strip(w,s(72),s(280),9,37)),('gardenB',strip(w,s(-245),s(-200),-9,-60)),('gardenC',strip(w,s(1680),s(2290),9,90)),('gardenB',strip(w,s(1680),s(2290),-9,-90)),('court',strip(w,s(-190),s(50),-9,-39)),('plaza',strip(w,s(700),s(960),-31,-66))]
 lots=[(u,g.intersection(b).difference(unary_union([l.buffer(r/2+.3)for _,r,l in st])))for u,g in lots]
 q=np.random.default_rng(8);rag=unary_union([Pt(*w.at(s(x),t)[0]).buffer(q.uniform(2.5,8),6)for x in np.arange(-240,2280,12.)for t in(q.uniform(-95,-66),q.uniform(62,95))])
 X=[('yweed',50,'green',unary_union([rag,b.boundary.buffer(2.5)]).intersection(b)),('ybed',57,'soil',unary_union([strip(w,s(1085),s(1672),10,66),strip(w,s(1085),s(1672),-66,-10),strip(w,s(195),s(575),-26,-9)]).intersection(b)),('ytar',27,'parking',unary_union([strip(w,s(195),s(655),-72,-26),strip(w,s(285),s(655),9,38),strip(w,s(285),s(655),50,98),strip(w,s(960),s(1085),10,80),strip(w,s(965),s(1085),-70,-10)]).intersection(b))]
 return dict(extra=X,pieces=[piece('works',b,st,la,lots)],drop=[41852]+list(range(41913,41930)))
B={} # site -> [(shape, height, the point it faces, style of quarter, look)]
def near_(roads,p):q=sh.ops.nearest_points(unary_union(roads),p.centroid)[0];return(q.x,q.y)
def finish(M,T,name,st,roads,lots,lanes=(),greens=(),b=None,extra_block=(),far=70.,skip=()):
 """Roads are (carriageway, line). Lots are cut by the roads and, where they are not lawn, left whole under buildings."""
 b=b if b is not None else M.N['site'][name];J=joinup(T,b,[l for _,l in roads],far,block=extra_block,skip=skip);s,la=split(J);st_=[(r+3.5,r,l.intersection(b.buffer(3)))for r,l in roads]+s;st_=[q for q in st_ if q[2].geom_type=='LineString'and q[2].length>3];cut=unary_union([l.buffer(r/2+.25)for _,r,l in st_]+[l.buffer(w/2)for w,l in list(la)+list(lanes)]);done=PG();L=[]
 for u,g in lots:
  for q in polys(g.intersection(b).difference(cut).difference(done),3):L.append((u,q))
  done=done.union(g)
 return piece(st,b,st_,list(la)+list(lanes),L,greens=[g.intersection(b).difference(cut)for g in greens])
# ------------------------------------------------------------------ hospital
HF=Frame((-206,1990),-8)
def hospital(M,T):
 f=HF;L=f.line;roads=[(7,L((15,-96),(4,-40),(0,60),(-2,180),(-4,262))),(7.5,L((191,-94),(195,60),(200,160),(207,256))),(6.5,L((331,-86),(330,100),(318,160),(279,250))),(8,L((-74,0),(200,0),(452,3))),(7,L((0,130),(250,130),(330,134),(398,157)))]
 W='ffffff';bar=lambda x0,x1,y0,y1,h,fam,tint,use='clinic',roof='flat',**k:(f.box(x0,x1,y0,y1),h,None,'exch',dict(fam=fam,tint=tint,use='office',roof=roof,shops=False,name=use,balcony=False,escape=0.,chimney=0.,**k))
 o=[bar(14,30,34,116,29,'tile',W,'WARDS A'),bar(50,66,46,116,25,'grid','c9c4b4','WARDS B',roof='terrace'),bar(130,146,46,116,25,'tile','e4ece6','WARDS C'),bar(166,182,34,116,33,'pier',W,'WARDS D',roof='garden'),
  bar(212,316,20,48,8.5,'curt','c8d0d2','EMERGENCY'),bar(216,246,58,114,46,'pier','c9d0d4','TOWER'),bar(284,301,58,118,25,'tile','c9d9dc','SURGERY',roof='garden'),
  bar(346,362,20,100,18,'tile','f0e2d0','CHILDREN',roof='terrace'),bar(378,432,20,36,15,'rend','f0c27a','PLAY HOUSE',roof='garden'),bar(378,432,84,100,18,'tile',W,'MATERNITY'),
  bar(12,34,-84,-14,14,'grid','c9c4b4','OUTPATIENTS'),bar(208,224,-84,-16,11.5,'rend','e9dcc0','PAVILION 1',roof='terrace'),bar(250,266,-84,-16,11.5,'rend','b9c8b0','PAVILION 2',roof='garden'),bar(292,308,-84,-16,11.5,'rend','a8bfd0','PAVILION 3',roof='terrace'),
  bar(14,92,148,165,22,'grid','7389a0','LABORATORY'),bar(106,184,150,167,18,'curt','7c8c94','RESEARCH'),bar(18,66,204,228,13,'mill','a98468','BOILER HOUSE',roof='saw'),
  bar(-58,-44,-80,-12,14,'walk','b89a78','NURSES HOME'),bar(-52,-38,16,76,14,'walk','a5785a','NURSES HOME'),bar(-50,-36,96,150,11,'walk','b89a78'),bar(-48,-34,172,236,14,'walk','94604c'),
  bar(350,430,-30,-14,18,'estate'and'tile','ffffff','STAFF FLATS'),bar(350,420,-92,-77,14,'walk','b89a78','STAFF FLATS'),bar(220,262,218,236,7,'stone','e8d2b4','CHAPEL',roof='gable')]
 B['hospital']=[(p.intersection(M.N['site']['Hospital'].buffer(-3)),h,near_([l for _,l in roads],p),s,k)for p,h,_,s,k in o]
 g=[('plaza',f.box(38,188,-90,-4)),('plaza',f.box(8,190,4,45)),('plaza',f.box(200,326,4,56)),('parking',f.box(74,186,176,246)),('parking',f.box(340,450,-74,-34)),('parking',f.box(300,420,166,225)),('plaza',f.box(360,372,20,100)),('yard',f.box(8,72,172,246))]
 X=[('hlawn',38,'green',unary_union([f.box(a,b_,c,c+19)for a,b_ in((40,76),(122,154),(158,187))for c in(-88,-62,-36)])),('hbrick',26,'walk',unary_union([f.box(80,118,c,c+2.5)for c in range(-88,-4,9)]+[f.box(c,c+2.5,4,45)for c in range(10,190,12)])),('htar',27,'parking',unary_union([f.box(74,186,172,246),f.box(340,450,-74,-34),f.box(300,420,166,225),f.box(8,72,172,246),f.box(226,300,4,21)]).intersection(M.N['site']['Hospital']))]
 return dict(extra=X,pieces=[finish(M,T,'Hospital','garden',roads,g)],drop=list(range(41859,41876)))
# ------------------------------------------------------------------ mall
MF=Frame((3090,-775),3.7)
def mall(M,T):
 f=MF;L=f.line;ring=[(-118,-137),(-96,-62),(-50,127),(456,168),(432,-40),(412,-106)];roads=[(7.5,L(*ring,ring[0]))];H=lambda x,y:float(M.H(*f(x,y)))
 o=lambda x0,x1,y0,y1,h,fam,tint,name,face=None,**k:(f.box(x0,x1,y0,y1),h,None if face is None else tuple(f(*face)),'exch',dict(fam=fam,tint=tint,name=name,use='office',shop=True,chimney=0.,escape=0.,balcony=False,**{**dict(roof='flat',shops=True),**k}))
 a=[o(18,97,23,88,14,'grid','c9c4b4','MERIDIAN STORE'),o(252,350,23,100,16,'curt','8a6a4c','HALL OF LAMPS'),o(362,436,34,128,20,'tile','d8b8a8','THE ORPHEON',shops=False),o(12,94,-90,-23,14,'arch','e2c9a2','GRAND BAZAAR',roof='garden'),o(203,296,-88,-23,15,'pier','d9c8a8','HOUSE & HEARTH'),o(312,388,-80,-23,13,'mill','a98468','MARKET LOFT',roof='saw')]
 F_=[('arch','f6e6c8'),('stone','f1dfc2'),('tile','e4ece6'),('bayw','e9dfc4'),('pier','f2ead8'),('stone','d9dde0'),('arch','e2c9a2'),('rend','f0c27a')];k=0
 for x0,x1 in((0,97),(111,187),(203,297),(311,390)):
  zt=max(H(x,y)for x in np.linspace(x0,x1,7)for y in(-9,9))+12.5;n=3 if x1-x0>90 else 2;X=np.linspace(x0,x1,n+1)
  for i in range(n):
   for e in(1,-1):xa,xb=X[i],X[i+1];xm=(xa+xb)/2;fa=F_[(k*3+(e>0))%8];k+=1;y=sorted((e*9.6,e*22.7));a.append(o(xa,xb,*y,zt-H(xm,e*9.6),fa[0],fa[1],'GALLERY %d'%k,(xm,0),floors=3))
 near=lambda p:near_([l for _,l in roads],p);B['mall']=[(p,h,fc or near(p),s_,k_)for p,h,fc,s_,k_ in a]
 g=[('plaza',f.box(-90,2,-52,52)),('plaza',f.box(388,430,-70,30)),('plaza',f.box(-10,395,-23,23)),('plaza',f.box(95,202,-118,-20)),('parking',f.box(-60,10,60,118)),('parking',f.box(-100,8,-130,-60)),('parking',f.box(210,400,-124,-94))]
 x=[('mbrick',26,'walk',unary_union([f.box(-90,-12,-7.5,7.5)]+[f.box(a,a+4,-52,52)for a in range(-88,0,16)]+[f.box(95,202,c,c+3)for c in range(-116,-24,15)]+[f.box(c,c+3,-118,-20)for c in(97,128,159,190)]+[f.box(388,430,c,c+3)for c in range(-68,30,12)])),('mpale',4,'walk',unary_union([f.box(95,202,-118,-20),f.box(388,430,-70,30),f.box(205,390,-94,-88)])),('mgreen',38,'green',unary_union([f.box(-130,470,-170,185).difference(PG(f(*np.array(ring).T)).buffer(6.5)),f.box(20,350,104,160),f.box(10,200,-124,-121)]).intersection(M.N['site']['Mall'])),('mtar',27,'parking',unary_union([f.box(-60,10,60,118),f.box(-100,8,-130,-60),f.box(210,400,-124,-94),f.box(98,250,26,122)]).intersection(M.N['site']['Mall']))]
 return dict(pieces=[finish(M,T,'Mall','quay',roads,g)],drop=list(range(41907,41913)),extra=x)
# ------------------------------------------------------------------ works
def works(M,T):
 w=rail(M,1);s=lambda x:float(np.interp(x,w.p[:,0],w.s));site=M.N['site']['Works'];cut=unary_union([g.buffer(M.VERGE.get(k,M.KERB[k]))for k,_,g in M.GR if g.distance(site)<30]+[M.water.buffer(3)]);b=site.difference(cut)
 roads=[(7,along(w,s(-2215),s(-1950),72)),(7,along(w,s(-2150),s(-1965),-72)),(7,along(w,s(-2830),s(-2425),88)),(7,along(w,s(-2735),s(-2535),-86))]
 def bx(x0,x1,t0,t1):return strip(w,s(x0),s(x1),t0,t1,40)
 o=lambda x0,x1,t0,t1,h,fam,tint,name,roof='saw',**k:(bx(x0,x1,t0,t1),h,None,'works',dict(fam=fam,tint=tint,name=name,roof=roof,**k))
 a=[o(-2305,-2235,84,124,12,'shed','8fa3ad','PLATE SHOP'),o(-2190,-2085,80,118,11,'shed','b0593c','PRESS SHOP'),o(-2040,-1978,80,112,10,'mill','8c5546','PATTERN LOFT','flat'),o(-1945,-1868,70,118,12,'shed','c8cdc8','STORES'),
  o(-2310,-2180,-118,-82,11,'shed','6b7f6a','DRUM STORE'),o(-2100,-2000,-116,-82,13,'mill','7a4a3e','BLEND HOUSE','flat'),o(-1950,-1872,-112,-60,11,'shed','3f5a78','PACKING'),
  o(-2900,-2842,90,128,10,'shed','b0593c','SLAG HOUSE','gable'),o(-2790,-2690,98,126,12,'mill','9c6a54','WORKS OFFICE','flat'),o(-2640,-2530,98,128,11,'shed','8fa3ad','TUBE MILL'),o(-2490,-2372,100,138,11,'shed','6b7f6a','WIRE MILL'),
  o(-2690,-2580,-64,-30,26,'mill','8c5546','TURBINE HOUSE','flat'),o(-2690,-2560,-126,-98,12,'mill','7a4a3e','PUMP HOUSE','flat'),o(-2510,-2372,-130,-92,12,'shed','c8cdc8','ASH WORKS'),o(-3065,-3010,40,80,10,'shed','3f5a78','LIME SHED','gable')]
 B['works']=[(p.intersection(b.buffer(-2)),h,near_([l for _,l in roads],p),s_,k)for p,h,_,s_,k in a]
 q=np.random.default_rng(9);rag=unary_union([Pt(*w.at(s(x),t)[0]).buffer(q.uniform(3,9),6)for x in np.arange(-2890,-1850,13.)for t in(q.uniform(-80,-62),q.uniform(62,82),q.uniform(-125,-90))])
 X=[('wweed',50,'green',unary_union([b.boundary.buffer(3.2),rag,bx(-2900,-1850,8,11.5),bx(-2900,-1850,-11,-8)]).intersection(b)),('wore',57,'soil',bx(-2890,-2765,11,66).intersection(b)),('wtar',27,'parking',unary_union([bx(-2320,-1850,-60,-22),bx(-2310,-1860,61,68),bx(-2120,-1860,11,61),bx(-2560,-2370,11,74),bx(-2560,-2370,-84,-72),bx(-3070,-2950,-50,-32)]).intersection(b))]
 return dict(extra=X,pieces=[finish(M,T,'Works','works',roads,[('yard',bx(-2320,-1850,-60,-9)),('yard',bx(-2900,-2360,-82,-9)),('yard',bx(-2310,-1860,9,66)),('yard',bx(-2890,-2360,9,82)),('yard',bx(-3070,-2950,-75,34)),('gardenB',bx(-3060,-2950,-140,-78))],b=b)],drop=list(range(41930,41947))+[41853])
# ------------------------------------------------------------------ schools
AF=Frame((884,2292),8)
def garden_lots(b,f,*boxes):return[(u,f.box(*q))for u,*q in boxes]
def academy(M,T):
 f=AF;b=M.N['site']['Academy'];I=lambda *p:LS(np.array(p));roads=[(6.5,I((775,2222),(800,2226),(818,2216),(861,2212),(861,2200))),(6.5,I((798,2338),(826,2341),(840,2352),(856,2376),(858,2396)))]
 o=lambda x0,x1,y0,y1,h,fam,tint,name,face,roof='gable',**k:(f.box(x0,x1,y0,y1).intersection(b.buffer(-3)),h,tuple(f(*face)),'garden',dict(fam=fam,tint=tint,name=name,use='office',roof=roof,shops=False,**k))
 B['academy']=[o(22,35,-32,32,13,'mill','8c5546','EAST RANGE',(0,0)),o(-20,20,-47,-33.2,12,'mill','9c6a54','SOUTH RANGE',(0,0)),o(-37,-23,8,33,12,'mill','8c5546','SCHOOL HOUSE',(-50,10)),o(-37,-23,-33,-8,12,'mill','8c5546','MASTERS LODGE',(-50,-10)),
  o(36,62,58,71,10,'walk','94604c','SCIENCE',(50,40)),o(36,50,-76,-52,9,'walk','a5785a','ART ROOMS',(60,-50)),o(76,90,44,76,9,'walk','94604c','GYMNASIUM',(66,50)),o(-4,24,-84,-71,9,'walk','a5785a','JUNIOR SCHOOL',(10,-60)),o(-70,-58,20,44,8,'walk','b89a78','BOARDING HOUSE',(-50,30)),o(72,104,-94,-82,8,'rend','e9dcc0','MUSIC',(80,-70)),o(104,140,54,66,7,'mill','8c5546','PAVILION',(120,40))]
 g=[('plaza',f.box(-62,-38,-9,9))];x=[('atar',48,'walk',f.box(-20.5,20.5,-32.5,55).intersection(b))]
 return dict(extra=x,pieces=[finish(M,T,'Academy','garden',roads,g)],drop=list(range(41876,41890)))
CF=Frame((2052,-4040),8)
def college(M,T):
 f=CF;b=M.N['site']['College'];I=lambda *p:LS(np.array(p));roads=[(6.5,I((2035,-3848),(2006,-3880),(1978,-3925),(1971,-3985),(1976,-4070),(1996,-4140),(2034,-4200),(2062,-4222),(2074,-4234)))]
 o=lambda x0,x1,y0,y1,h,fam,tint,name,face,roof='flat',**k:(f.box(x0,x1,y0,y1).intersection(b.buffer(-3)),h,tuple(f(*face)),'garden',dict(fam=fam,tint=tint,name=name,use='office',roof=roof,shops=False,**k))
 B['college']=[o(-53,-38,-52,2,13,'stone','f1dfc2','HUMANITIES',(-25,-20),'hip'),o(-53,-38,-112,-62,14,'arch','e2c9a2','LAW',(-25,-90)),o(38,52,-52,2,13,'stone','e8d2b4','MATHEMATICS',(25,-20),'hip'),o(38,52,-112,-62,14,'pier','d9c8a8','ENGINEERING',(25,-90),'garden'),o(-54,-38,20,58,15,'curt','8a6a4c','MEDIA',(-25,40)),
  o(40,54,18,60,24,'grid','c9a656','CHEMISTRY',(25,40),'garden'),o(-34,-6,104,120,14,'walk','a5785a','NORTH HALL',(-20,95),'gable'),o(4,34,106,122,14,'walk','94604c','ELM HALL',(20,95),'gable'),o(-20,10,134,150,11,'walk','b89a78','GARDEN HALL',(0,125),'gable'),o(-32,-6,-152,-136,10,'rend','f0c27a','STUDENT UNION',(-20,-125),'terrace'),o(4,34,-154,-138,12,'rend','a8bfd0','THEATRE',(20,-125)),o(40,58,-160,-130,9,'shed','c8cdc8','SPORTS HALL',(40,-120),'hipany'),o(-112,-98,40,76,9,'walk','94604c','WEST HALL',(-85,55),'gable'),o(-112,-98,90,118,9,'walk','b89a78','ORCHARD HALL',(-85,100),'gable'),o(-110,-94,-6,24,10,'mill','9c6a54','WORKSHOPS',(-85,10),'saw')]
 g=[('plaza',f.box(-26,26,-130,-119)),('plaza',f.box(-36,36,86,100)),('parking',f.box(56,68,-60,20)),('patio',f.box(-32,-6,-135,-130))]
 return dict(extra=[('ctar',27,'parking',f.box(56,68,-60,20).intersection(b))],pieces=[finish(M,T,'College','garden',roads,g)],drop=list(range(41947,41959)))
PF=Frame((-4150,-1092),30);GATE=(100,-60)
def prison(M,T):
 f=PF;b=M.N['site']['Prison'];i=b.buffer(-30);roads=[(7,f.line((100,-130),(100,-78),(100,70))),(7,f.line((100,-66),(-90,-66),(-90,70),(100,70)))]
 o=lambda x0,x1,y0,y1,h,fam,tint,name,face,roof='flat',**k:(f.box(x0,x1,y0,y1).intersection(i),h,tuple(f(*face)),'works',dict(fam=fam,tint=tint,name=name,use='office',roof=roof,shops=False,balcony=False,ac=0.,climber=0.,**k))
 B['prison']=[o(112,150,-50,-34,9,'grid','c9c4b4','RECEPTION',(100,-40)),o(112,128,-20,24,11,'mill','7a4a3e','INFIRMARY',(100,0)),o(140,172,-14,2,7,'shed','c8cdc8','LAUNDRY',(130,-20),'gable'),o(112,160,36,52,8,'shed','8fa3ad','WORKSHOP 1',(100,45),'saw'),o(-150,-102,-58,-42,8,'shed','6b7f6a','WORKSHOP 2',(-90,-50),'saw'),o(-118,-102,36,66,11,'mill','7a4a3e','WING E',(-90,50)),o(-160,-144,-10,40,11,'mill','7a4a3e','WING F',(-130,10)),o(-196,-170,-50,-34,7,'grid','c9c4b4','KITCHENS',(-180,-20)),o(184,200,0,40,10,'mill','7a4a3e','WING G',(170,20))]
 return dict(extra=[('ptar',27,'parking',i.buffer(7).difference(unary_union([f.box(-220,-166,-90,90),f.box(176,260,-120,120)]))),('pgrn',38,'green',b.difference(b.buffer(-12)))],pieces=[finish(M,T,'Prison','works',roads,[])],drop=list(range(41890,41907)))
# ------------------------------------------------------------------ parks
ALLB=[] # ground already planned by this file
PK={} # what the builder needs to know: paths, entrances, places kept free
def smooth(c,n=3):
 c=np.array(c,float)
 for _ in range(n):c=np.r_[c[:1],np.c_[c[:-1]*.75+c[1:]*.25,c[:-1]*.25+c[1:]*.75].reshape(-1,2),c[-1:]]
 return LS(c)
HUB=[(-1869,47),(-1541,464),(-943,452)]
SPOT=[[('pitch',-1868,130,38,58,-62),('pavilion',-1800,76,14,10,-62),('play',-1950,20,17,17,0),('allot',-1955,-95,40,30,20)],[('tempietto',-1541,464,17,17,0),('courts',-1640,300,50,24,0),('picnic',-1620,690,26,18,0),('jetty',-1262,430,8,8,0),('kiosk',-1455,300,11,11,0)],[('bandstand',-943,452,20,20,0),('palmhouse',-800,575,40,20,0),('roses',-1030,575,38,28,0),('play',-745,420,18,18,0),('boathouse',-1186,395,13,13,0),('bridge',-1183,448,6,6,0),('terrace',-905,45,24,11,2),('maze',-880,300,24,24,0)]]
def parks(M,T):
 G_=sorted([q for n,g,t in M.SPEC if n=='park'for q in sh.get_parts(unary_union(list(g)))],key=lambda q:q.bounds[0]);wet=M.water.buffer(1.5);P=[];X=[];E=[]
 for t in T:
  for w,r,l in t['streets']:E+=[l.coords[0],l.coords[-1]]
 E=np.array(E)
 for k,b in enumerate(G_):
  b=max(polys(b.difference(wet).difference(M.railU.buffer(11))),key=lambda q:q.area);hub=HUB[k];sp=SPOT[k];spots=[Frame((x,y),a).box(-w,w,-h,h)for n,x,y,w,h,a in sp];free=unary_union(spots)
  ring=max(polys(b.buffer(-24).buffer(-35).buffer(35)),key=lambda q:q.area).exterior;c=np.array([ring.interpolate(d).coords[0]for d in np.arange(0,ring.length,45.)]);ring=sh.LineString(np.r_[smooth(np.r_[c,c[:2]]).coords]);L=[(4.2,ring)]
  m=sh.dwithin(b.boundary,sh.points(E),45.);en=[]
  for p in E[m]:
   if all(np.hypot(*(p-q))>75 for q in en):en.append(p)
  for p in en:z=sh.ops.nearest_points(b.boundary,Pt(p))[0];L.append((3.4,LS([p,z,sh.ops.nearest_points(ring,z)[0]])))
  for j,(n,x,y,w,h,a)in enumerate(sp):
   if (x,y)==hub:continue
   t=np.array([x,y])-hub;d=np.hypot(*t);e=np.array([-t[1],t[0]])/d*(.16*d*(-1)**j);z=sh.ops.nearest_points(ring,Pt(x,y))[0].coords[0];L.append((3.2,smooth([hub,hub+t*.33+e,hub+t*.7+e*.7,(x,y)])));L.append((2.6,smooth([(x,y),(x*.5+z[0]*.5+6,y*.5+z[1]*.5+8),z])))
  for a in np.arange(.5,6.5,1.256):z=ring.interpolate((a/6.283)*ring.length).coords[0];t=np.array(z)-hub;e=np.array([-t[1],t[0]])*.2;L.append((2.6,smooth([hub,hub+t*.35+e,hub+t*.7+e*.5,z])))
  net=unary_union([l.buffer(w/2)for w,l in L]).intersection(b.buffer(12));hard=[g for g,q in zip(spots,sp)if q[0]in('pitch','courts','play','terrace','pavilion','roses','palmhouse')]+[Pt(hub).buffer(15)]
  X+=[('pk%dpath'%k,48,'walk',unary_union([net.difference(unary_union(hard[:-1]))if 0 else net,Pt(hub).buffer(15)]).intersection(b)),('pk%dlawn'%k,46,'green',unary_union([Pt(x,y).buffer(r)for x,y,r in((-1700,520,90),(-1420,160,60),(-780,250,70),(-1040,330,60),(-1000,760,80),(-1560,850,70),(-1820,-120,50))]).intersection(b))]
  P.append(piece('garden',b,lots=[]));PK[k]=dict(b=b,paths=L,net=net,enter=en,spots=sp,free=free,hub=hub)
 return dict(pieces=P,extra=X)
# ------------------------------------------------------------------ single things
FF=Frame((391.,908.5),12.88)
def street_ends(T):
 E=[]
 for t in T:
  for w,r,l in t['streets']:E+=[l.coords[0],l.coords[-1]]
 return np.array(E)
def commons(M,T):
 """The empty land inside the city: river banks, the fort hill, the strips by the railway and the wide roads. All of it becomes green."""
 import pickle;A=pickle.load(open('maia/city/regions/between/woods.pkl','rb'))
 occ=[t['b']for t in T]+ALLB+[M.E.P]+list(M.QP.values())
 for n,g,t in M.SPEC:
  if n in('road','side','ks','vg','front','green','lane','yard','piece','park'):occ+=list(g)
 occ=unary_union([sh.make_valid(o)for o in occ]+[M.water.buffer(1.),M.OUTOF2.buffer(1.5),M.railU.buffer(9)]).buffer(1.2)
 h=unary_union([t['b']for t in T]).buffer(260).buffer(-230);h=unary_union([PG(g.exterior)for g in polys(h)]);f=h.difference(occ).difference(A['clear'].buffer(2)).buffer(-10).buffer(9.5,join_style=2,mitre_limit=1.5).simplify(.4);f=f.difference(occ)
 E=street_ends(T);P=[];hard=unary_union([FF.box(-38,38,-32,32),FF.box(-7,7,-172,-24)]);X=[];nets=[]
 for b in sorted(polys(f,5000),key=lambda g:-g.area):
  if b.centroid.distance(Pt(-4900,3550))<900:continue
  k=100+len(P);b=PG(b.exterior,[r for r in b.interiors if PG(r).area>12]);L=[];R_=polys(b.buffer(-13).buffer(-9).buffer(9),9000);fort=b.contains(Pt(391,1000))or b.intersects(hard)
  for q in R_:
   if b.area<16000:continue
   e=q.exterior;n=max(6,int(e.length/32));c=np.array([e.interpolate(i/n,normalized=True).coords[0]for i in range(n)]);L.append((2.8,sh.LineString(smooth(np.r_[c,c[:2]]).coords)))
  ring=unary_union([l for _,l in L])if L else None
  if ring is not None:
   m=E[sh.dwithin(b,sh.points(E),22.)];got=[]
   for p in m:
    if any(np.hypot(*(p-q))<60 for q in got):continue
    got.append(p);z=sh.ops.nearest_points(ring,Pt(p))[0];L.append((2.6,LS([p,z])))
  free=hard if fort else PG();net=unary_union([l.buffer(w/2)for w,l in L]).intersection(b).difference(free)if L else PG()
  P.append(piece('garden',b));nets.append(net);PK[k]=dict(b=b,paths=L,net=net,enter=[],spots=[],free=free,hub=(1e6,1e6))
 X.append(('commons',48,'walk',unary_union(nets)));print('commons',len(P),'ha',round(sum(p['b'].area for p in P)/1e4))
 return dict(pieces=P,extra=X)
def lone(M,T):
 X=[('lfort',26,'walk',unary_union([FF.box(-34,34,-28,28),FF.box(-3,3,-168,-24)])),('lweir',4,'walk',Frame((2219,709),-3.8).box(-16,16,-13,13)),('larch',26,'walk',Pt(-839.5,-586.3).buffer(16)),('llant',26,'walk',Frame((788.3,-719.5),8).box(-8,8,-13,13))]
 return dict(pieces=[],extra=X,drop=[41849,41854,41856,41857])
ALL=[yard,works,mall,hospital,academy,college,prison,parks,lone,commons]
