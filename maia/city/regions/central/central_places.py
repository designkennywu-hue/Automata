"""The hand-made places of Central. prepare(R) clears ground and changes buildings before the run; build(R) sets everything else."""
import numpy as np,shapely as sh,shapely.affinity
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from shapely.ops import unary_union
from central_shapes import *
J=Frame((780.3,-1285.8),(884.0-780.3,-1296.0+1285.8))      # station hall: s east along the square, v north
HALL=64.;HD=15.5
AR=Frame((930.6,-1238.),(36.65,-5.));AL=37.                # arcade through the department store
BAR=Frame((1125.8,-937.4),(-18.3,2.3))                       # front to the lane and the garden; v points south, into the block
ST=Frame((1096.,2222.6),(49.,-2.6));SL=49.                  # Long Steps
RB=np.array([1060.5,-1020.5])                                # round square
TEA=Frame((1233.,2171.),(1,0))
def lane(R,n,x,y):return min((l for w,l in R.pieces[R.extra[n]]['lanes']),key=lambda l:l.distance(Pt(x,y)))
def prepare(R):
 from fronts import polys
 mk=Maker(R.out,R.G)
 # station hall: the long bar south of the square goes, its tower stays
 L=R.find(905,-1260);p=L['p'];t=L['tiers'];h=L['h'];cut=J.rect(-60,HALL+.3,-60,30);q=max(polys(p.difference(cut)),key=lambda g:g.area);R.drop(L);R.add(q,h,(909.6,-1218.8),'stn',tiers=t,fam='stone',tint='f1dfc2',roof='flat',use='hotel',name='HOTEL HALCYON',arcade=False,shops=True,tower=dict(fam='pier',tint='f2ead8'))['shaft']=1
 R.clear(J.rect(-20,108,-24,74))
 # department store split by its arcade
 D=R.find(945,-1260);p=D['p'];t=D['tiers'];R.drop(D);a=p.intersection(AR.rect(-20,60,5,60));b=p.intersection(AR.rect(-20,60,-140,-5));pk=lambda g:max(polys(g),key=lambda q:q.area)
 R.add(pk(a),15.,(950,-1213),'stn',fam='arch',tint='f6e6c8',roof='garden',use='market',shops=True,name='HALCYON STORES',arcade=False,floors=3);R.add(pk(b),15.,(924.2,-1272.6),'stn',tiers=t,fam='arch',tint='f6e6c8',roof='flat',use='hotel',shops=True,name='HALCYON STORES',arcade=False,floors=3,tower=dict(fam='curt',tint='c8d0d2'))['shaft']=1
 R.clear(AR.rect(-4,AL+4,-5,5))
 R.clear(PG([(1133,-943.5),(1155.3,-950.5),(1160,-984),(1146,-979),(1136.5,-975.5)]))
 R.drop([b for b in R.within(BAR.rect(-.5,18.7,.3,13.4).buffer(3))if b['p'].intersection(BAR.rect(0,18.2,0,13.)).area>3]);R.clear(BAR.rect(-1.5,20,-1.5,14.5))
 # Long Steps
 R.drop([b for b in R.within(ST.rect(-1,SL-2.5,-.2,10.6).buffer(-.6))if b['piece']==R.extra['North Steps']]);R.clear(ST.rect(-2,SL+1,-2.6,10.8))
 # round square
 R.drop([b for b in R.near(*RB,15.5)]);R.clear(Pt(*RB).buffer(15.5))
 R.clear(PG([(1164,-849),(1166.8,-831.5),(1204,-837),(1203,-851)]));R.clear(PG([(1318,-1164),(1343,-1170.5),(1338,-1190),(1309,-1185.5)]))
 R.clear(PG([(1223,2153.6),(1244,2151),(1244,2168),(1250,2189),(1229,2191)]));R.clear(PG([(1176,2243),(1224,2255),(1231.5,2231),(1184,2222.3)]));R.clear(PG([(1028.5,2153),(1083,2170),(1082,2181),(1029,2184)]))
def build(R):
 mk=Maker(R.out,R.G)
 for f in(hall,square,arcade,market,lantern_square,bar,steps,round_square,tea,pines,night_market,plot,small_square):f(R,mk)
# ------------------------------------------------------------------ the station
def hall(R,mk):
 z=320.35;H=15.4;mid=[7.6+i*12.2 for i in range(5)];W_='ashlar_t';tc='f1e2c8'
 front=box(0,z-3,HALL,z+H)
 for m in mid:front=front.difference(arch(m,8.4,z,10.6,14))
 mk.wall(J(0,0),J.u,front,0,1.3,W_,tc) # the normal of u is south: the wall runs inwards
 back=box(0,z-3,HALL,z+H)
 for m in mid:back=back.difference(arch(m,6.4,z,7.2,12))
 mk.wall(J(0,-HD),J.u,back,-1.1,0,W_,tc)
 # both ends, with one great window each
 end=box(-HD,z-3,0,z+9.2).union(PG([(-HD/2+(HD/2)*np.cos(a),z+9.2+(HD/2)*np.sin(a))for a in np.linspace(0,np.pi,17)]));win=arch(-HD/2,8.,z+5.5,8.4,12)
 for s in(0,HALL-.9):mk.wall(J(s,0),J.v,end.difference(win),0,.9,W_,tc)
 for s in(.45,HALL-.45):
  mk.out.tris(ext_t(J(s,0),J.v,win,-.02,.02),'glass')
  for k in range(-3,4):mk.wall(J(s,0),J.v,box(-HD/2+k*1.1-.05,z+5.5,-HD/2+k*1.1+.05,z+13.9).intersection(win),-.06,.06,'iron',base=False)
 # the vault: coffered sides, glass along the top, white ribs
 r0,r1=HD/2-.15,HD/2+.35;arc=lambda a0,a1,r0,r1,n=12:PG([(-HD/2+r1*np.cos(a),z+9.2+r1*np.sin(a))for a in np.linspace(a0,a1,n)]+[(-HD/2+r0*np.cos(a),z+9.2+r0*np.sin(a))for a in np.linspace(a1,a0,n)])
 for a0,a1 in((0,1.05),(np.pi-1.05,np.pi)):mk.wall(J(0,0),J.v,arc(a0,a1,r0,r1),0,HALL,'copper_t','8fb3a2',far='a5aea2')
 mk.out.both(code(ext_t(J(0,0),J.v,arc(1.05,np.pi-1.05,r0+.1,r1-.1,6),0,HALL),F.skin(F.PLAIN,11)));mk.out.tris(ext_t(J(0,0),J.v,arc(1.05,np.pi-1.05,r0+.06,r1-.06),0,HALL),'glass')
 for s in np.arange(.9,HALL,6.1):mk.wall(J(s,0),J.v,arc(0,np.pi,r0-.45,r0,18),-.2,.2,'paintW',base=False)
 # mouldings, name, lamps on the front
 for lo,hi,o in((z+11.1,z+11.5,.35),(z+14.2,z+14.7,.6),(z+H,z+H+.35,.45)):mk.block(J.rect(-.3,HALL+.2,-.05,o),lo,hi,'stone_t','fff6e4')
 mk.word('MAIA CENTRAL',J(mid[2],.02),-J.u,J.v,z+12.85,24,1.5,'3a3026')
 for m in np.r_[1.3,[(a+b)/2 for a,b in zip(mid,mid[1:])],HALL-1.3]:
  mk.block(J.rect(m-.85,m+.85,-.02,.4),z-1.5,z+11.1,W_,tc,base=False);mk.put('lamp-wall'if'lamp-wall'in R.K.P else'wall-lamp',J(m,.35),z+3.4,J.v,2.2,2.2,2.2)
 # floor, and broad steps that grow towards the low west side
 mk.block(J.rect(0,HALL,-HD-7,0),z-3.2,z,'marble','ffffff',far='d8d0bf')
 for s in np.arange(0,HALL-1,6.1):mk.block(J.rect(s,s+.5,-HD+1.1,-1.3),z,z+.012,'graniteDark',base=False)
 for t in(-3.,-12.6):mk.block(J.rect(1,HALL-1,t-.3,t+.3),z,z+.013,'graniteDark',base=False)
 for i in range(9):mk.block(J.rect(-.4,HALL+.1,0,.42*(i+1)),z-4,z-.15*(i+1),'granite','ffffff',far='bdbfbf')
 # inside: gates, board, clock, seats, two shops, a gallery with a cafe over the west end
 for k in range(13):
  if k not in(6,):mk.put('central-ticketGate',J(mid[2]-6.+k*1.0,-9.6),z,J.v)
 mk.put('central-board',J(mid[2],-HD+1.16),z+7.5,J.v);mk.put('central-hangClock',J(mid[2],-6.),z+14.6,J.v,1.5,1.5,1.5)
 mk.out.tris(ext_t(J(mid[2],-6),J.u,box(-.02,z+14,.02,z+16.4),-.02,.02),'iron')
 for s in(20,25.2,38.,43.2):
  for t in(-4.2,-6.4):mk.put('central-hallBench',J(s,t),z,J.v)
 for s in(17.5,47):mk.put('central-kiosk',J(s,-4.8),z,-J.u if s>30 else J.u)
 for s,t in((23,-7.6),(40.5,-2.9),(30.4,-3.2),(50.5,-10.6)):mk.put('central-luggage',J(s,t),z,J.v,turn=s)
 for s in(13.9,26.,38.2,50.3):
  for t in(-1.75,-HD+1.75):mk.put('planterStone',J(s,t),z,J.v,.8,1.1,.8,seed=int(s))
 mk.put('infoPillar',J(45.5,-10.8),z);mk.put('newsStand',J(57,-12.4),z,J.v);mk.put('fruitDisplay',J(53.4,-12.9),z,J.v)
 zg=z+4.9;mk.block(J.rect(.9,12.,-HD+1.1,-1.3).difference(J.rect(10.,12.1,-8,-1.2)),zg-.35,zg,'woodPale','ffffff',far='b9a68a')
 for s in(3.2,11.4):
  for t in(-12.6,-9.)if s>5 else(-13,-3.4):mk.block(Pt(*J(s,t)).buffer(.17,quad_segs=3),z,zg-.3,'iron',far='484b4f')
 n=28
 for i in range(n):mk.block(J.rect(10.1,11.8,-1.5-6.5*(i+1)/n,-1.5-6.5*i/n),z if i<3 else z+(zg-z)*(i-2.2)/n,z+(zg-z)*(i+1)/n,'woodPale',far='b9a68a')
 mk.row('railing-modern',J(11.95,-8.1),J(11.95,-HD+1.2),zg,J.u);mk.row('railing-modern',J(10.02,-8),J(10.02,-1.4),zg,J.u);mk.row('railing-modern',J(11.85,-1.6),J(11.85,-8),(z,zg),J.u)
 for t in(-3.,-5.4,-7.8,-10.6,-13.):
  for s in(2.9,6.4)+((8.9,)if t<-8.5 else()):mk.put('cafeBentwood',J(s,t),zg,J.v,turn=s+t)
 mk.put('central-barCounter',J(1.9,-8),zg,J.u);mk.word('THE LAST PLATFORM',J(11.98,-11.7),J.v,J.u,zg-.18,4.6,.26,'e8c67a')
 for s in np.arange(3,HALL,8.):
  for t in(-3.6,-HD+3.6):mk.put('central-pendant',J(s,t),z+10.4,J.v,2.6,2.6,2.6,tint='2c4a40')
 pw=box(0,z-1,HALL,z+9.5);o_=unary_union([arch(m,8.,z,7.6,12)for m in mid]);mk.wall(J(0,-HD-6.55),J.u,pw.difference(o_),-.3,0,W_,tc)
 mk.wall(J(0,-HD-6.55),J.u,o_,-.5,-.42,'carGlass','ffffff',far='3a4650')
 for m in mid:
  for q_ in(-2.4,0,2.4):mk.wall(J(m,-HD-6.55),J.u,box(q_-.06,z,q_+.06,z+6.8),-.45,-.3,'iron',base=False)
  mk.wall(J(m,-HD-6.55),J.u,box(-4,z+3.,4,z+3.16),-.45,-.3,'iron',base=False);mk.wall(J(m,-HD-6.55),J.u,box(-1.9,z+3.2,1.9,z+4.1),-.3,-.16,'paintK',base=False);mk.word('TRACKS '+str(2*mid.index(m)+1)+' '+str(2*mid.index(m)+2),J(m,-HD-6.37),-J.u,J.v,z+3.65,3.2,.46,'f6d27a')
 0 and mk.row('railing',J(0,-HD-6.8),J(mid[2]-5,-HD-6.8),z,J.v);mk.row('railing',J(mid[2]+5,-HD-6.8),J(HALL,-HD-6.8),z,J.v)
def square(R,mk):
 G=R.G
 # eight white umbrella columns in two rows lead to the doors
 for i,s in enumerate((14.,26.2,38.4,50.6)):
  for t in(12.5,24.7):
   z=float(G(*J(s,t)));mk.put('central-treeColumn',J(s,t),z,J.v);q=J.rect(s-6,s+6,t-6,t+6);mk.out.both(code(slab_t(Pt(*J(s,t)).buffer(.45,quad_segs=2),z-1,z+9),F.skin(F.PLAIN,2)));mk.out.both(code(slab_t(q,z+8.95,z+9.18),F.skin(F.PLAIN,2)))
   if t<20:mk.put('benchRound',J(s,t),z)
   else:
    for k in(-1,1):mk.put('benchPark',J(s+k*2.2,t),z,J.u*k)
 z=float(G(*J(33,62)));mk.put('central-clockTower',J(33,62),z,J.v);mk.out.both(code(np.concatenate([slab_t(J.rect(31.9,34.1,60.9,63.1),z-1,z+10),slab_t(J.rect(31.8,34.2,60.8,63.2),z+10,z+13.2),slab_t(Pt(*J(33,62)).buffer(.9,quad_segs=2),z+13,z+15)]),F.skin(F.STONE,1)))
 mk.put('fountainTiered',J(33,44),None,J.v,1.6,1.3,1.6);R.solid(Pt(*J(33,44)).buffer(3.5),float(G(*J(33,44)))-.5,float(G(*J(33,44)))+.6,F.STONE)
 for a in np.arange(0,6.28,6.28/8):
  p=J(33,44)+np.array([np.cos(a),np.sin(a)])*7.2;mk.put('benchStone'if int(a*10)%2 else'planterTrough',p,None,(np.cos(a),np.sin(a)),seed=int(a*9))
 # ring of paving, taxi rank by the east side, kiosks, flags, flower strips
 mk.lay(R.M,Pt(*J(33,44)).buffer(9.4).difference(Pt(*J(33,44)).buffer(8.8)),'graniteDark',dy=.02);mk.lay(R.M,J.rect(29.8,30.4,30.5,53).union(J.rect(35.6,36.2,30.5,53)).difference(Pt(*J(33,44)).buffer(8.8)),'graniteDark',dy=.02)
 for i in range(7):mk.put('carTaxi',J(70+i*.9,8+i*6.3),None,J.v,seed=i)
 mk.lay(R.M,J.rect(68.3,68.45,3,50),'lineY',dy=.025);mk.put('signParking',J(67.6,4),None,-J.v);mk.put('shelterTram',J(66.4,18),None,J.u)
 for s,t in((3,40),(63.6,40)):
  mk.put('central-kiosk',J(s,t),None,J.v);z=float(G(*J(s,t)));mk.out.both(code(slab_t(J.rect(s-1.7,s+1.7,t-1.2,t+1.2),z-.5,z+2.8),F.skin(F.PLAIN,10)))
  for k in(-3.4,3.4):mk.put('cafeMetal',J(s+k,t+1),None,J.v);mk.put('parasolRound',J(s+k,t+1),None,tint='c8452f'if s<9 else'2f6c8f')
 for s in(21,45):
  for k in range(3):mk.put('flagPole',J(s+k*2.4-2.4,57),None,J.v,tint=['c8452f','efc63f','2f6c8f'][k])
  for k in range(5):mk.put(['flowerBedRed','flowerBedYellow','flowerBedWhite'][k%3],J(s-4+k*2,53.5),None,seed=k)
  mk.put('hedge',J(s-4,55),None,J.v);mk.put('hedge',J(s+4,55),None,J.v)
 for s in np.arange(4,60,7.):mk.put('scooterRow'if int(s)%3 else'bikeRackFull',J(s,70),None,J.v,seed=int(s))
 for s in(-5.,72):
  for t in(18,34,50):mk.put('lampGlobes',J(s,t),None)
 for s,t in((8,30),(57,31),(44,33)):mk.put('central-luggage',J(s,t),None,J.v,turn=s)
# ------------------------------------------------------------------ the glass arcade
def arcade(R,mk):
 z=max(float(R.G(*AR(a,b)))for a in(0,10,20,30,AL)for b in(-4,0,4))+.06;u,v=AR.u,AR.v;tc='efe3cc'
 lowz=float(min(R.G(*AR(0,b))for b in(-4,0,4)));k=max(1,int(np.ceil((z-lowz)/.16)))
 mk.block(AR.rect(k*.4,AL+.2,-4.98,4.98),z-2.5,z,'marble',far='d8d0bf')
 for i in range(k):mk.block(AR.rect(i*.4,(i+1)*.4+.02,-4.98,4.98),z-2.5,z-.16*(k-1-i),'marble',far='d8d0bf')
 for a in np.arange(3,AL,4.5):mk.block(sh.affinity.rotate(AR.rect(a-1.05,a+1.05,-1.05,1.05),45,tuple(AR(a,0))),z,z+.012,'graniteDark',base=False)
 zg=z+4.75
 # upper walks with a bridge, and a stair from the floor
 for g in(AR.rect(1.1,AL-1.1,3.1,4.98),AR.rect(1.1,AL-1.1,-4.98,-3.1),AR.rect(26.4,29.,-3.12,3.12)):mk.block(g,zg-.28,zg,'woodPale',far='b9a68a')
 n=26
 for i in range(n):mk.block(AR.rect(9+10.*i/n,9+10.*(i+1)/n,-3.05,-1.45),z if i<3 else z+(zg-z)*(i-2.4)/n,z+(zg-z)*(i+1)/n,'marble',far='d8d0bf')
 mk.block(AR.rect(18.98,20.6,-3.12,-1.45),zg-.28,zg,'woodPale',far='b9a68a');mk.row('railing',AR(9,-1.42),AR(19,-1.42),(z,zg),v);mk.row('railing',AR(20.55,-3.1),AR(20.55,-1.45),zg,u);mk.row('railing',AR(19,-1.42),AR(20.55,-1.42),zg,v)
 mk.row('railing',AR(1.2,3.05),AR(26.4,3.05),zg,-v);mk.row('railing',AR(29,3.05),AR(AL-1.2,3.05),zg,-v);mk.row('railing',AR(1.2,-3.05),AR(19,-3.05),zg,v);mk.row('railing',AR(20.6,-3.05),AR(26.4,-3.05),zg,v);mk.row('railing',AR(29,-3.05),AR(AL-1.2,-3.05),zg,v)
 for s_ in(26.5,28.9):mk.row('railing',AR(s_,-3.05),AR(s_,3.05),zg,u)
 # shops on two floors, each a different one
 sh_=['shop-a','shop-c','shop-e','shop-h','shop-i','shop-f','shop-d','shop-b','shop-g','shop-j'];nm=['THE LONG COAT','SPINE & PAGE','PROVING ROOM','GLOSS ROOM','FERN & POT','TIN ROCKET','BRIGHT LACE','ECHO ROOM','CLAY SHELF','SWEET TIN','INDIGO ROOM','COCOA PRESS','ATLAS & CO','TICK TOCK','THE HEM','SOFT SOAP','QUIRE','TWO CUSHIONS','THE GLAZE','RIBBON HALL'];c=0
 for fl,zz in((0,z),(1,zg)):
  for sd in(1,-1):
   for i in range(5):
    a=4.6+i*6.95;p=AR(a,sd*4.52);mk.put(sh_[(c*3+fl)%10],p,zz,-v*sd,1.04,(4.3 if fl==0 else 4.0)/4.2);mk.word(nm[c%20],AR(a,sd*3.72),u*sd,-v*sd,zz+3.72,3.6,.34,['f6ead0','2a2a2c','c9a24a'][c%3]);c+=1
    if i<4:mk.block(AR.rect(a+3.32,a+3.63,sd*4.1 if sd>0 else -4.98,4.98 if sd>0 else -4.1),z,z+14.3,'stone_t',tc,base=False)
  if fl:mk.block(AR.rect(0,AL,4.35,4.98),zz+4.05,zz+4.6,'stone_t',tc,base=False);mk.block(AR.rect(0,AL,-4.98,-4.35),zz+4.05,zz+4.6,'stone_t',tc,base=False)
 # the glass vault on white iron, and the two street fronts
 zr=z+14.3;arc=lambda r0,r1,a0=0,a1=np.pi,n=14:PG([(r1*np.cos(a),zr+.72*r1*np.sin(a))for a in np.linspace(a0,a1,n)]+[(r0*np.cos(a),zr+.72*r0*np.sin(a))for a in np.linspace(a1,a0,n)])
 mk.out.both(code(ext_t(AR(0,0),v,arc(5.1,5.25),.9,AL-.9),F.skin(F.PLAIN,11)));mk.out.tris(ext_t(AR(0,0),v,arc(5.08,5.27),.9,AL-.9),'glass')
 for s_ in np.arange(1.5,AL,2.43):mk.wall(AR(s_,0),v,arc(4.85,5.1),-.07,.07,'paintW',base=False)
 for a in(.5,1.04,1.57,2.1,2.64):mk.wall(AR(0,0),v,sh.affinity.translate(box(-.05,-.05,.05,.05),5.0*np.cos(a),zr+.72*5*np.sin(a)),1,AL-1,'paintW',base=False)
 f=box(-5.25,z-2.5,5.25,zr+1.2).union(arc(0,5.6)).difference(arch(0,7.6,z-.9,10.9,16));top=arch(0,7.6,z-.9,10.9,16).intersection(box(-4,z+6.4,4,z+12))
 for s_,o,nn in((0,1,-u),(AL-.9,-1,u)):
  mk.wall(AR(s_,0),v,f,0,.9,'stone_t',tc);e=AR(0 if o>0 else AL,0);mk.word('THE GLASS ARCADE',e,np.array([-nn[1],nn[0]])*1.,nn,z+12.1,8.2,.8,'6a4a22');mk.put('wall-lamp',e+v*4.5,z+3.2,nn,2,2,2);mk.put('wall-lamp',e-v*4.5,z+3.2,nn,2,2,2)
  for b in(-2.5,0,2.5):mk.wall(AR(s_+.45,0),v,box(b-.05,z+6.4,b+.05,z+10).intersection(top),-.05,.05,'bronze',base=False)
  mk.wall(AR(s_+.45,0),v,box(-3.8,z+6.35,3.8,z+6.6),-.08,.08,'bronze',base=False)
 mk.put('central-hangClock',AR(23,0),zr+3.4,u,1.25,1.25,1.25)
 for a in(6,13.,33):mk.put('central-pendant',AR(a,0),zr+3.2,v,3.2,3.6,3.2,tint='b98a3c')
 for a,b,n_ in((5.2,0,'planterTree'),(23.6,1.0,'benchRound'),(33.,-.2,'planterTree')):mk.put(n_,AR(a,b),z,v)
 mk.put('tableBooks',AR(13.5,1.9),z,-v);mk.put('flowerStand',AR(30.4,1.7),z,-v)
 for a in(4,11,16,23,32,35):
  for sd in(1,-1):mk.put('planterBowl',AR(a+.9,sd*3.35),zg,v,.5,.6,.5,seed=int(a*3+sd))
# ------------------------------------------------------------------ Market Lane
def along(l,s):
 p=np.array(l.interpolate(s).coords[0]);a=np.array(l.interpolate(max(0,s-1)).coords[0]);b=np.array(l.interpolate(min(l.length,s+1)).coords[0]);u=(b-a)/np.hypot(*(b-a));return p,u,np.array([-u[1],u[0]])
def market(R,mk):
 l=lane(R,'Lantern Market',1096,-1082)
 if l.coords[0][1]>l.coords[-1][1]:l=LS(list(l.coords)[::-1])
 G=R.G;red=['c8352b','d8a63a','2f7d78','b8433a','3e6f96','cf6a33'];st=['stallFruit','stallFlowers','stallVegetables','central-foodTent','stallPottery','stallBread','stallCloth','stallFruit','central-foodTent','stallFlowers'];L=l.length
 for s_,tx in((3.5,'LANTERN MARKET'),(L-7,'MARKET LANE')):
  p,u,n=along(l,s_);z=max(float(G(*(p+n*3))),float(G(*(p-n*3))))-.05;q=.9;mk.put('central-gate',p,z,-u,q,.95,q,tint='5f7f78')
  for g in(1,-1):mk.word(tx,p-u*g*.09,np.array([u[1],-u[0]])*g,-u*g,z+5.8,4.0,.42,'f0d080');mk.out.both(code(slab_t(Pt(*(p+n*g*3.4)).buffer(.3,quad_segs=2),z-.5,z+5.3),F.skin(F.PLAIN,7)))
  mk.out.both(code(slab_t(LS([p-n*4.2,p+n*4.2]).buffer(.8,cap_style='flat'),z+6.6,z+7.1),F.skin(F.PLAIN,10)))
 k=0
 for s_ in np.arange(11,92,4.15):
  p,u,n=along(l,s_);z=float(G(*p));mk.put('central-laneRoof',p,z+.15*((k%5)-2)*.4,-u,.93,1.,1.,tint=red[(k//2)%6]);mk.out.both(code(slab_t(LS([p-u*2.1,p+u*2.1]).buffer(2.,cap_style='flat'),z+6.15,z+6.4),F.skin(F.PLAIN,7)));k+=1
 k=0
 for s_ in np.arange(14,L-14,7.1):
  sd=1 if(k//2)%2 else-1;p,u,n=along(l,s_);nm=st[(k*7)%len(st)];tent=nm=='central-foodTent';off=2.35 if not tent else 2.1;q=p+n*sd*off
  if k not in(0,9,15)and min(np.hypot(*(q-w_))for w_ in((1099.2,-1087.5),(1107.1,-1033.2)))>1.5 and not any(b['p'].distance(Pt(*q))<.75 for b in R.near(*q,3)):mk.put(nm,q,None,-n*sd,.94 if not tent else .8,1,.9 if not tent else .78,tint=red[(k*5+2)%6],seed=k)
  if k%3==0:mk.put('central-banner',p-n*sd*2.75+u*2.4,None,-u,tint=['d85a8a','3c9a8c','e0b030'][k%9//3])
  if k%4==1:mk.put('central-handcart',p-n*sd*2.5-u*2.6,None,u)
  k+=1
 for s_ in np.arange(96,L-10,6.):
  p,u,n=along(l,s_);mk.put('central-lanternString10',p,float(G(*p))+5.6,u,.72,.9,1,tint='ffb060'if int(s_)%4 else'ff6a4a')
def lantern_square(R,mk):
 """Old tree hung with lanterns, tables round it."""
 G=R.G;Q=PG([(1131.9,-942.3),(1156.2,-949.6),(1160.6,-984.2),(1146,-980),(1135.3,-976.3)]);mk.lay(R.M,Q,'slab',dy=.05);mk.lay(R.M,Q.buffer(-1.6).difference(Q.buffer(-2.)),'graniteDark',dy=.07)
 for i in range(5):mk.lay(R.M,Pt(1144,-959.2).buffer(3.4+i*2.6).difference(Pt(1144,-959.2).buffer(3.1+i*2.6)).intersection(Q.buffer(-2)),'terracotta',dy=.07)
 c=np.array([1144.,-959.2]);z=float(G(*c));mk.put('treeZelkova1',c,z+.5,sx=1.0,sy=.85,sz=1.0);ring=Pt(*c).buffer(2.4,quad_segs=5);mk.block(ring.difference(ring.buffer(-.45)),z-1,z+.75,'stoneGrey',far='a19f99');mk.block(ring.buffer(-.4),z-1,z+.55,'mulch',far='655746');mk.put('coverThyme',c+[.9,.5],z+.55);mk.put('coverFern',c-[.9,.7],z+.55)
 for i in range(11):
  a=i*2.4;r=1.8+.9*(i%3);p=c+r*np.array([np.cos(a),np.sin(a)]);mk.put('central-lantern',p,z+5.1+.7*(i%4),tint=['ff7a50','ffc070','ffe0a8'][i%3],sx=1.2,sy=1.2,sz=1.2)
 for i in range(8):
  a=i*.785+.3;p=c+6.3*np.array([np.cos(a),np.sin(a)])
  if PG([(1133.5,-944.5),(1154.8,-951),(1159,-982),(1146,-978),(1137,-974)]).buffer(-.9).contains(Pt(*p)):mk.put('cafeFolding',p,None,turn=i);(i%2==0)and mk.put('parasolSquare',p,None,tint=['c8352b','e8dcc0'][i//2%2])
 for p,f in(((1137,-949.),(.3,-1)),((1142.4,-950.7),(.3,-1)),((1156.,-975.),(-1,0))):mk.put('central-foodTent',p,None,f,tint=['d8662f','c8352b','2f7d78'][int(p[0])%3])
 P=[(1135,-948),(1154,-953),(1157.6,-979),(1140.5,-975)]
 for p in P:mk.put('central-lanternPole',p,None,tint='ff8a5a')
 for a,b in((0,2),(1,3)):
  a,b=np.array(P[a]),np.array(P[b]);m=(a+b)/2;d=b-a;L=np.hypot(*d);d=d/L
  for s_ in(-.25,.25):mk.put('stringLights10',m+d*L*s_,z+4.6,(d[1],-d[0]),L/2/10,1,1)
def bar(R,mk):
 """Low Note: a listening bar half under a planted roof, stairs up on both sides of its door."""
 B=BAR;G=R.G;u,v=B.u,B.v;W=18.2;D=12.8;g=lambda a0,a1,b0,b1:max(float(G(*B(a,b)))for a in np.linspace(a0,a1,5)for b in np.linspace(b0,b1,5));z0=g(2.2,16,0,4.5)+.05;z1=max(z0,g(2.2,16,4.5,9)+.05,z0+.35);z2=max(z1+.35,g(2.2,16,9,D)+.05);top=z2+3.15;rf=top+.5;br='brick_t';bt='8a5142'
 inn=(2.6,15.6)
 mk.block(B.rect(*inn,.4,4.5),z0-2,z0,'woodDark',far='564b47');mk.block(B.rect(*inn,4.5,9),z0-2,z1,'woodDark',far='564b47');mk.block(B.rect(*inn,9,D-.4),z0-2,z2,'woodDark',far='564b47');mk.block(B.rect(*inn,4.3,4.52),z0,z0+(z1-z0)/2,'woodDark',base=False);mk.block(B.rect(*inn,8.8,9.02),z1,z1+(z2-z1)/2,'woodDark',base=False)
 lowest=min(float(G(*B(a,b)))for a in(0,9,W)for b in(0,D))-1.2
 for r in(B.rect(2.2,2.6,0,D),B.rect(15.6,16.,0,D),B.rect(2.2,16,D-.4,D)):mk.block(r,lowest,top,br,bt)
 door=box(0,lowest,13.8,top).difference(box(5.2,z0,8.6,z0+3.1)).difference(box(1.2,z0+1,4,z0+2.5)).difference(box(9.8,z0+1,12.6,z0+2.5));mk.wall(B(2.2,0),u,door,-.4,0,br,bt)
 for a in(1.2,9.8):mk.out.tris(ext_t(B(2.2,.2),u,box(a,z0+1,a+2.8,z0+2.5),-.02,.02),'glass');mk.wall(B(2.2,.0),u,box(a-.1,z0+.9,a+2.9,z0+1.),-.45,.12,'stone_t','d8d0c0',base=False)
 mk.block(B.rect(2.2,16,0,D),top,rf,'concrete_t','b9b2a4')
 # stairs up both sides to the roof garden
 n=30
 for a0,a1 in((0,2.2),(16,W)):
  b0=float(min(G(*B(a0+1,0)),G(*B(a0+1,.5))))
  for i in range(n):mk.block(B.rect(a0,a1,i*.4,(i+1)*.4+.01),lowest,b0+(rf-b0)*(i+1)/n,'stone_t','c9c2b4')
  mk.block(B.rect(a0,a1,n*.4,D),lowest,rf,'stone_t','c9c2b4');e=a0+.08 if a0<1 else a1-.08;mk.row('railing',B(e,0),B(e,12),(b0+.1,rf),-u);mk.row('railing',B(e,12),B(e,D),rf,-u)
 mk.row('railing',B(2.3,.1),B(15.9,.1),rf,-v);mk.row('railing',B(0,D-.1),B(W,D-.1),rf,v)
 # roof garden
 for a,b,n_ in((4,2,'planterTree'),(14,2.2,'planterTree'),(9.2,11.9,'roof-garden'),(4.,11.9,'roof-garden'),(14,11.7,'planterStone'),(9,1.2,'planterTrough'),(6.6,1.2,'planterTrough'),(11.4,1.2,'planterTrough')):mk.put(n_,B(a,b),rf,-v,seed=int(a))
 for a in(5.2,8.6,12.):
  for b in(5,8.4):mk.put('cafeFolding',B(a,b),rf,-v,turn=a*b)
 for b in(3.6,6.7,9.8):mk.put('stringLights10',B(9.1,b),rf+3.3,v,1.36)
 for a in(2.4,15.8):
  for b in(3.6,6.7,9.8):mk.block(Pt(*B(a,b)).buffer(.05,quad_segs=2),rf,rf+3.35,'iron',far='484b4f')
 # front: sign, lamps, a record bin outside
 mk.block(B.rect(6.4,11.8,-.34,-.02),z0+3.35,z0+4.05,'paintK',far='484b4f',base=False);mk.word('LOW NOTE',B(9.1,-.36),u,-v,z0+3.7,4.2,.42,'ffb45a');mk.put('central-pendant',B(7.,-.5),z0+4.1,-v,tint='b8433a');mk.put('central-pendant',B(11.2,-.5),z0+4.1,-v,tint='b8433a');mk.put('central-recordBin',B(13.4,-.75),None,-v);mk.put('aBoard',B(5.2,-.8),None,-v)
 # inside
 for i in range(2):mk.put('central-barCounter',B(4.6,2.6+i*3.4),[z0,z1][i],u)
 for i in range(2):mk.put('central-backBar',B(2.62,2.6+i*3.4),[z0,z1][i],u)
 for b in(1.8,2.7,3.6):mk.put('central-stool',B(5.5,b),z0)
 for b in(5.2,6.1,7.):mk.put('central-stool',B(5.5,b),z1)
 for i,a in enumerate((4.2,6.7,11.6,14.1)):mk.put('central-recordWall',B(a,D-.42),z2,-v,1,1.08)
 for b in(1.9,6.6,10.9):mk.put('central-recordWall',B(15.58,b),z0 if b<4 else z1 if b<9 else z2,-u,1,1.05)
 mk.put('central-deck',B(9.1,12.4),z2,-v,1.15,1.05,1.1);mk.put('central-speaker',B(7.3,12.6),z2,-v,1.15,1.2,1.1);mk.put('central-speaker',B(10.9,12.6),z2,-v,1.15,1.2,1.1)
 for a,b,zz in((8.,7.6,z1),(10.8,7.6,z1),(13.4,7.6,z1),(12.6,3.4,z0),(9.2,10.,z2),(12.4,10.,z2)):mk.put('central-sofa',B(a,b),zz,v)
 mk.put('central-recordBin',B(9.6,5.5),z1,-v);mk.put('central-recordBin',B(11.6,5.5),z1,-v)
 mk.block(B.rect(2.62,15.58,.42,D-.42).difference(B.rect(3.0,15.2,.8,D-.8)),top-.5,top-.02,'wood',base=False);mk.block(B.rect(3.,15.2,.8,.84).union(B.rect(3.,15.2,D-.84,D-.8)).union(B.rect(3.,3.04,.8,D-.8)).union(B.rect(15.16,15.2,.8,D-.8)),top-.46,top-.38,'lampWarm',base=False)
 for a in(6.,9.2,12.4):
  for b in(3,6.6,10.4):mk.put('central-pendant',B(a,b),top,v,tint=['c8452f','d9a22e','2f6c6a'][int(a)%3],sy=.75)
# ------------------------------------------------------------------ North Steps
def steps(R,mk):
 """Long Steps: five flights beside the old lane, with a terrace garden for each."""
 F_=ST;G=R.G;w=6.6;n=5;c=SL/n;g=lambda a0,a1,b0,b1:max(float(G(*F_(a,b)))for a in np.linspace(a0,a1,7)for b in np.linspace(b0,b1,6));z=float(G(*F_(0,3)))+.02;low=z-2;st='stone_t';tc='d2c8b6'
 for i in range(n):
  s0=i*c;land=max(g(s0+4.7,s0+c,0,w)+.05,z+.4);land=min(land,z+2.6)if i<n-1 else max(float(G(*F_(SL,3)))+.03,g(s0+4.7,SL,0,w)+.02);k=max(2,int(np.ceil((land-z)/.165)))
  for j in range(k):mk.block(F_.rect(s0+4.7*j/k,s0+c if j==k-1 else s0+4.7*(j+1)/k+.01,0,w),low+i*1.5,z+(land-z)*(j+1)/k,st,tc)
  for b in(0.06,w/2,w-.06):mk.row('railing',F_(s0,b),F_(s0+4.7,b),(z+.1,land),F_.v*(1 if b>3 else-1));b!=w/2 and mk.row('railing',F_(s0+4.7,b),F_(s0+c,b),land,F_.v*(1 if b>3 else-1))
  # terrace beside each landing
  t0,t1=s0+.2,s0+c-.1;tz=max(land,g(t0,t1,w+.3,10.2)+.06);P=F_.rect(t0,t1,w+.02,10.3);mk.block(P,low+i*1.5,tz,'rubble',far='a19f99');mk.block(P.buffer(-.28),tz-.05,tz+.03,['woodPale','slab','gravel','woodPale','slab'][i],base=False)
  if tz-land>.1:
   for j in range(3):mk.block(F_.rect(s0+6.,s0+8.,w-.9+.3*j,w+.05),land-.3,land+(tz-land)*(j+1)/3,st,tc)
  q=lambda a,b:F_(t0+a,w+b)
  mk.row('railing-modern',q(.1,.3),q(.1,3.5),tz,-F_.u);mk.row('railing-modern',q(.1,.12),q(5.4,.12),tz,-F_.v)
  if i%2==0:
   for a in(2.,4.6,7.2):mk.put('cafeFolding',q(a,1.3),tz,-F_.v,turn=a);mk.put('parasolSquare',q(a,1.5),tz,tint=['e8dcc0','3c6a5a','c8703a'][i//2])
   mk.put('treeOlive',q(8.5,2.9),tz,sx=.8,sy=.8,sz=.8);mk.put('planterStone',q(1.2,3.2),tz,seed=i);mk.put('planterTrough',q(4.6,3.3),tz,seed=i)
  else:
   mk.put('pine2',q(4.6,2.3),tz,sx=.62,sy=.62,sz=.62,turn=i);mk.put('benchStone',q(2.,1.2),tz,-F_.v);mk.put('central-stoneLantern',q(7.6,1.2),tz)
   for a in(1.2,3,6.6,8.4):mk.put(['shrubBall','flowerAzalea','grassGreen','coverFern'][int(a)%4],q(a,3.),tz,seed=i)
  mk.put('planterBowl',F_(s0+c-.7,.75),land,seed=i,sx=.7,sy=.8,sz=.7);mk.put('lampIron',F_(s0+c-.5,w-.55),land)
  z=land
 for s_ in np.arange(6,SL,11):mk.put('stringLights10',F_(s_,w/2+.1),float(G(*F_(s_,3)))+6.2,F_.u,.66)
 mk.word('LONG STEPS',F_(SL-.6,-.02),F_.u,-F_.v,z-.1,2.2,.28,'6a5a44')
def round_square(R,mk):
 """Small round square with pines; the three streets run round it."""
 G=R.G;c=Pt(*RB);road=c.buffer(9.6,quad_segs=14).difference(c.buffer(4.6,quad_segs=12));i_=R.extra['Lantern Market'];arms=unary_union([l.buffer(w/2-.1)for w,l in R.pieces[i_]['lanes']if l.distance(c)<20]+[l.buffer(4.)for _,_,l in R.pieces[i_]['streets']])
 def lay2(g,mat,dy=.065): # where the old pavement was, the new road lies over it
  for q,o in((g.intersection(arms),0.),(g.difference(arms),.13)):q.is_empty or mk.lay(R.M,q,mat,dy=dy+o,c=1.2)
 lay2(road,'asphalt',.035);mk.lay(R.M,c.buffer(15.4,quad_segs=10).difference(c.buffer(9.6)).difference(unary_union([l.buffer(w/2+.1)for w,l in R.pieces[R.extra['Lantern Market']]['lanes']+[(8.4,R.pieces[R.extra['Lantern Market']]['streets'][0][2])]])),'slab','ffffff',dy=.02)
 z=max(float(G(*(RB+4.6*np.array([np.cos(a),np.sin(a)]))))for a in np.arange(0,6.28,.5));mk.block(c.buffer(4.6,quad_segs=8).difference(c.buffer(4.25,quad_segs=8)),z-2,z+.3,'granite',far='a19f99');mk.block(c.buffer(4.3,quad_segs=8),z-2,z+.22,'grass',far='a5aea2')
 for a,k,n_ in((.4,1.5,'pine1'),(2.5,1.7,'pine2'),(4.5,1.6,'pine2')):mk.put(n_,RB+k*np.array([np.cos(a),np.sin(a)]),z+.15,sx=.72,sy=.8,sz=.72,turn=a)
 for i in range(24):a=i*6.2832/24;mk.put(['shrubBall','shrubBox','shrubBall','flowerAzalea'][i%4]if'shrubBox'in R.K.P else['shrubBall','shrubJuniper','shrubBall','flowerAzalea'][i%4],RB+3.7*np.array([np.cos(a),np.sin(a)]),z+.2,sx=.7,sy=.6,sz=.7,seed=i)
 P=lambda r,a:RB+r*np.array([np.cos(a),np.sin(a)])
 def arcstrip(r0,r1,a0,a1):q=np.linspace(a0,a1,6);return PG([P(r1,a)for a in q]+[P(r0,a)for a in q[::-1]])
 W=[arcstrip(9.1,9.25,a,a+.13)for a in np.arange(0,6.28,.22)];Y=[arcstrip(4.9,5.05,a,a+.4)for a in np.arange(0,6.28,.4)]
 for g,m in((W,'lineW'),(Y,'lineY')):lay2(unary_union(g),m)
 for a in(.0,1.55,3.45,5.2):
  for k in range(7):lay2(PG([P(9.9+i,a+(k-3)*.1+j)for i,j in((0,-.022),(2.4,-.018),(2.4,.018),(0,.022))]),'lineW')
 for a0 in(.75,2.55,4.15): # yellow hatching between the arms
  tri=PG([P(9.9,a0-.2),P(13.2,a0),P(9.9,a0+.2)]);u_=np.array([np.cos(a0),np.sin(a0)]);v_=np.array([-u_[1],u_[0]]);H=[tri.exterior.buffer(.07)]+[LS([RB+u_*t-v_*4+u_*-2,RB+u_*t+v_*4+u_*2]).buffer(.07,cap_style='flat').intersection(tri)for t in np.arange(8.5,14,.7)];lay2(unary_union(H),'lineY')
 for i in range(16):
  a=i*.3927+.2;p=P(12.6,a)
  if all(l.distance(Pt(*p))>w/2+1. for w,l in R.pieces[R.extra['Lantern Market']]['lanes'])and R.pieces[R.extra['Lantern Market']]['streets'][0][2].distance(Pt(*p))>5.2 and not any(b['p'].distance(Pt(*p))<1.6 for b in R.near(*p,4)):mk.put(['benchPark','cafeFolding','central-kiosk','scooterRow','treeMapleSmall','central-lanternPole','postPillar','central-banner'][i%8],p,None,RB-p if i%8!=3 else p-RB,tint='ff8a5a'if i%8==5 else'ffffff',seed=i)
def tea(R,mk):
 """Tea garden: round gate, pond, pavilion, pines."""
 G=R.G;gz=lambda p:float(G(*p));c=np.array([1234.3,2183.6]);h=max(gz(c+[i,j])for i in(-2.8,0,2.8)for j in(-2.8,0,2.8));mk.block(box(*(c-3.1),*(c+3.1)),h-3,h+.06,'rubbleGrey',far='a19f99');mk.put('central-teaHouse',c,h+.05,(0,-1),tint='5a6a70');mk.out.both(code(slab_t(box(*(c-3.3),*(c+3.3)),h+3.3,h+3.9),F.skin(F.PLAIN,12)))
 for i in range(6):mk.block(box(c[0]-1.1,c[1]-3.1-.36*(i+1),c[0]+1.1,c[1]-3.0),h-4,h+.3-.17*(i+1),'stone_t','c9c2b4')
 p=np.array([1234.5,2162.5]);po=sh.affinity.rotate(sh.affinity.scale(Pt(0,0).buffer(1,quad_segs=8),5.4,3.5),20);po=sh.affinity.translate(po,*p);z=max(gz(q)for q in np.array(po.exterior.coords));mk.block(po.buffer(.5).difference(po),z-3.4,z+.25,'rubble',far='a19f99');mk.out.both(code(slab_t(po,z-3,z-.02),F.skin(F.PLAIN,11)));
 mk.out.tris(F.lid(po,z+.07,0)[:,:,:3],'water')
 for i in range(9):a=i*.7;r=po.buffer(.9).exterior;q=np.array(r.interpolate(i/9,normalized=True).coords[0]);mk.put(['grassBlue','shrubBall','coverFern','reeds','central-stoneLantern','flowerHydrangea','grassTall','shrubJuniper','coverThyme'][i],q,None,sx=.8,sy=.8,sz=.8,seed=i)
 # wall with a round gate on the lane to the west
 w0,w1=np.array([1222.9,2155.]),np.array([1228.6,2189.5]);d=(w1-w0)/np.hypot(*(w1-w0));L=np.hypot(*(w1-w0));S_=np.linspace(0,L,8)
 for a,b in zip(S_[:-1],S_[1:]):
  q=[w0+d*t for t in(a,(a+b)/2,b)];lo=min(map(gz,q));hi=max(map(gz,q));g=box(0,lo-1,b-a,hi+2.5);m=(b-a)/2
  if abs((a+b)/2-L*.5)<2.4:zz=hi+.02;g=box(0,lo-1,b-a,hi+4.1).difference(Pt(m,zz+1.42).buffer(1.72).intersection(box(-9,zz,9,zz+9)))
  top=g.bounds[3];mk.wall(w0+d*a,d,g,-.17,.17,'render_t','ece6d8');mk.wall(w0+d*a,d,box(-.1,top,b-a+.1,top+.16),-.38,.38,'roofTile_t','4d5358',base=False)
 mk.lay(R.M,unary_union([Pt(*q).buffer(.52,quad_segs=3)for q in[(1227.3+i*1.15,2171.8+.9*np.sin(i*.8))for i in range(8)]+[(1234.6+.4*np.sin(i),2167.6+i*1.05)for i in range(11)]]),'slab','ffffff',dy=.05,c=3)
 for x,y,n_,k in((1245.5,2173.,'pine1',.75),(1229.5,2160.5,'pine2',.7)):mk.put(n_,(x,y),None,sx=k,sy=k,sz=k,turn=x)
 for x,y in((1243,2166),(1229,2176.5)):mk.put('benchStone',(x,y),None,(1,0));mk.put('central-stoneLantern',(x+1.6,y+2),None)
def pines(R,mk):
 """Three garden terraces that climb the crest, with a kiosk and long seats for the view."""
 G=R.G;P=PG([(1177,2242.6),(1223,2254),(1230.3,2231.6),(1184.6,2223.2)]);x=[1174,1190,1207,1232];pz=None
 for i,(a,b)in enumerate(zip(x,x[1:])):
  g=P.intersection(box(a,2200,b,2270)).buffer(-.05);e=np.array(sh.segmentize(g.exterior,2).coords);z=float(np.max(G(e[:,0],e[:,1])));c=np.array(g.centroid.coords[0]);z=max(z,float(G(*c)))+.08+(.25 if i==1 else 0);mk.block(g,z-4.5,z,'rubble',far='a19f99');mk.block(g.buffer(-.35),z-.05,z+.03,['slab','gravel','slab'][i],base=False);bd=g.buffer(-.9).difference(g.buffer(-2.3)).difference(box(a-1,c[1]-4.2,b+1,c[1]+4.2));mk.block(bd,z,z+.32,'rubbleGrey',far='a19f99');mk.block(bd.buffer(-.18),z,z+.36,'grass',far='a5aea2',base=False)
  for j_,q_ in enumerate(np.array(sh.segmentize(g.buffer(-1.6).exterior,1.7).coords)[::1]):
   if bd.buffer(-.3).contains(Pt(*q_)):mk.put(['shrubBall','grassBlue','flowerAzalea','shrubJuniper','flowerHydrangea','grassGreen'][(j_*5+i)%6],q_,z+.34,sx=.8,sy=.75,sz=.8,seed=j_)
  k=7
  if pz is not None:
   s=1 if z>pz else-1;h=abs(z-pz);m=max(1,int(np.ceil(h/.17)))
   for j in range(m):q=box(a-(j+1)*.36*s if s>0 else a,c[1]-3.5,a if s>0 else a+(j+1)*.36,c[1]+3.5);mk.block(q,min(z,pz)-1,max(z,pz)-h*(j+1)/(m+1),'stone_t','d2c8b6')
  rng=np.random.default_rng(i+4)
  for j,(dx,dy,n_,sc)in enumerate([(-4,5.5,'pine1',.72),(4.5,-5.6,'pine2',.8),(0,0,'central-kiosk'if i==1 else'benchRound',1),(-4.5,-6,'benchPark',1),(3.5,6.5,'benchPark',1),(5.2,2.2,'planterBowl',1),(-5.5,1.,'central-stoneLantern',1)]):
   p=c+[dx,dy]
   if g.buffer(-1).contains(Pt(*p)):mk.put(n_,p,z,(0,1)if dy<0 else(0,-1),sc,sc,sc,seed=j+i*7)
  f=[np.array(q)for q in g.exterior.coords]
  for p,q in zip(f[:-1],f[1:]):
   if abs(q[0]-p[0])>6 and max(z-float(G(*p)),z-float(G(*q)))>.5:(lambda d:mk.row('railing',p+(c-p)*.015,q+(c-q)*.015,z,(d[1],-d[0])))((q-p)/np.hypot(*(q-p)))
  pz=z
 pass
def night_market(R,mk):
 """Food tents in two rows at the north gate of the market."""
 G=R.G;mk.lay(R.M,PG([(1164.,-849.5),(1167,-830.8),(1204.6,-836.4),(1203.4,-851.6)]),'slab',dy=.05);a=np.array([1168.5,-836.5]);u=np.array([.988,.0])+np.array([0,-.12]);u/=np.hypot(*u);v=np.array([-u[1],u[0]]);tn=['d8662f','c8352b','2f7d78','d9a22e','3e6f96'];k=0
 for row,(off,f)in enumerate(((0,-v),(-9.5,v))):
  for i in range(6):
   p=a+u*(i*5.5+row*1.5)+v*off
   if(row,i)in((0,0),(0,3),(1,0),(1,2)):continue
   mk.put('central-foodTent',p,None,f,tint=tn[(i*2+row)%5],seed=i);k+=1
 for i in range(8):mk.put(['cafeLong','cafeMetal'][i%2],a+u*(i*4.3+.5)+v*-4.75,None,v,turn=i*.4)
 for i in range(3):mk.put('stringLights10',a+u*(4+i*10)+v*-3.4,float(G(*(a+u*(4+i*10))))+4.1,v);mk.put('central-lanternString10',a+u*(5+i*10)+v*-6.3,float(G(*(a+u*(5+i*10)-v*6)))+4.1,v,tint='ff9a5a')
 for i in range(4):
  for o in(-3.4,-6.3):mk.block(Pt(*(a+u*(-1+i*10)+v*o)).buffer(.05,quad_segs=2),float(G(*(a+u*(-1+i*10)+v*o))),float(G(*(a+u*(-1+i*10)+v*o)))+4.3,'galv',far='8b969e')
def plot(R,mk):
 """An empty plot behind a painted hoarding, parked cars and a cart in front."""
 G=R.G;mk.lay(R.M,PG([(1027.6,2152.2),(1046,2158.3),(1046,2184.),(1028.3,2184.8)]),'asphalt',dy=.05,c=1.6)
 for y in(2156.,2160.8,2165.6,2170.,2174.5,2179.2):mk.lay(R.M,box(1032.8,y-.06,1038.4,y+.06),'lineW',dy=.07)
 P=PG([(1046,2159.5),(1081.5,2170.6),(1080.5,2179),(1046,2181.3)]);c=np.array(sh.segmentize(P.exterior,2.4).coords);rt=['3c7a8c','d8a63a','c85a3c','5a8a5a','e6dcc8','7a5a8c'];i=0
 for p,q in zip(c[:-1],c[1:]):
  L=np.hypot(*(q-p));m=(p+q)/2;d=(q-p)/L;z=min(float(G(*p)),float(G(*q)));n=np.array([d[1],-d[0]]);mk.put('central-hoarding',m,z,n,L/2.4,1.05,1,tint=rt[i%6]);mk.out.both(code(ext_t(p,d,box(0,z-.3,L,z+2.5),-.04,.04),F.skin(F.PLAIN,1)));i+=1
 rg=np.random.default_rng(3)
 for i in range(26):
  p=np.array([rg.uniform(1048,1080),rg.uniform(2162,2180)])
  if P.buffer(-1.2).contains(Pt(*p)):mk.put(['grassTall','grassTuft','shrubLoose','grassTall','palletStack'][i%5],p,None,turn=i,seed=i)
 for i,y in enumerate((2158.5,2163.,2167.6,2172.2,2176.8)):
  if i not in(2,3):mk.put(['truckSmall','carHatch','','carSuv','carMicro'][i],(1035.6,y),None,(1,.12),tint=['33518a','c9ccca','ffffff','7a1f22','e8e8e4'][i])
 mk.put('central-handcart',(1043.3,2160.5),None,(0,-1));mk.put('central-cones',(1042,2172),None);mk.put('central-foodTent',(1042.3,2180.),None,(-1,0),tint='d8662f');mk.put('utilityPole',(1030.,2170.5),None,(1,0))
def small_square(R,mk):
 """Little parking square at the south edge of the market."""
 G=R.G;c=np.array([1326.,-1177.]);mk.lay(R.M,PG([(1317.2,-1163.2),(1343.8,-1169.8),(1338.6,-1190.6),(1308.2,-1186)]),'concrete',dy=.05);mk.put('benchPark',c+[1.5,3],None,(1,0))
 for i in range(1,5):mk.put(['carHatch','carSedan','vanPanel','carMicro','carSuv','carEstate'][i],c+[-12.5+i*4.,-8.-i*.55],None,(.15,1),tint=['c9ccca','7a1f22','e8e8e4','efc63f','2a2d30','5d6f80'][i])
 mk.put('central-kiosk',c+[10,2.5],None,(-1,0));mk.put('central-foodTent',c+[1.,7],None,(0,-1),tint='2f7d78');mk.put('cafeFolding',c+[6,5],None);mk.put('cafeFolding',c+[6.5,1],None,turn=1);mk.put('central-lanternPole',c+[4,-3],None,tint='ffb060')
