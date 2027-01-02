"""Places of the South made by hand. Each is a function(out, G); all stand in their own frame (tools.Fr)."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS
import fronts as F,signs as SG,streets as S
from book import yaw
from south_tools import Fr,paint,rgb
W4='south-bay-a south-bay-b south-bay-a2 south-bay-c'.split();TS='c8302a 1d5f9a e8b030 2f7a4a d8602a e8e4d8 3f8f8a'.split()
def sign(f,txt,x,y,z,d,w,h,c,tint=None):
 """Letters at a frame point facing d."""
 n=f.u*d[0]+f.v*d[1];SG.word(f.o,txt,f.p(x,y),np.array([-n[1],n[0]]),n,z,w,h,c)
def trees(f,x,y,z,room,sp,seed=1):q=f.p(np.atleast_1d(x),np.atleast_1d(y));S.put_trees(f.o,q[:,0],q[:,1],f.G(q[:,0],q[:,1])if z is None else np.full(len(q),z),room,sp,np.random.default_rng(abs(seed)))
def cars(f,x,y,z,d,seed=1):
 q=f.p(np.atleast_1d(x),np.atleast_1d(y));u=f.u*d[0]+f.v*d[1];S.cars(f.o,q,np.tile(u,(len(q),1)),np.broadcast_to(z,(len(q),)).astype(float),np.random.default_rng(abs(seed)),dict(vans=.06,taxis=.05))
# ------------------------------------------------------------ 1 the winter garden of Glasshouse
def winter(out,G):
 f=Fr(out,1483,-2625,148,G);lo,hi=f.top(-43,43,-20,20);z=hi+.06;L=26.;R=13.;n=13
 f.box(-L-1,L+1,-R-1,R+1,lo-.6,z,'granite','d0ccc2')
 for e in(-1,1): # low wall with a stone top, open at both ends and in the middle of each side
  for a,b in((-L,-3),(3,L)):f.box(a,b,e*R-.25,e*R+.25,z,z+.95,'brickRed','96584a');f.box(a,b,e*R-.34,e*R+.34,z+.95,z+1.06,'concretePale','dedad0')
  for a,b in((-R,-3.2),(3.2,R)):f.box(e*L-.25,e*L+.25,a,b,z,z+.95,'brickRed','96584a');f.box(e*L-.34,e*L+.34,a,b,z+.95,z+1.06,'concretePale','dedad0')
 x=-L+2+4*np.arange(n);m=abs(x)>4.5;f.put('south-glassbay',x[m],0*x[m],z,(0,1))
 N=14;A=[(R*np.cos(np.pi*i/N),4.2+8.6*np.sin(np.pi*i/N))for i in range(N+1)];T=[]
 for X in np.linspace(-L,L,14):
  for(y0,h0),(y1,h1)in zip(A[:-1],A[1:]):
   if abs(X)<4 and abs(y0)<5.5:continue
   f.plate([(X-.1,y0,z+h0),(X-.1,y1,z+h1),(X+.1,y1,z+h1),(X+.1,y0,z+h0)][::-1],.3,'paintW','f0f0ea',near=abs(X)==L)
  for e in(-1,1):
   if abs(X)>3.2:f.box(X-.1,X+.1,e*R-.15,e*R+.15,z+1,z+4.3,'paintW','f0f0ea',near=abs(X)==L)
 for e in(-1,1): # ends: upright bars up to the arch, a white portal with a round head
  for y in np.linspace(-R+1.3,R-1.3,15):
   h=4.2+8.6*np.sqrt(max(0,1-(y/R)**2))
   f.box(e*L-.06,e*L+.06,y-.05,y+.05,z+(1. if abs(y)>3.3 else 5.4),z+h,'paintW','f0f0ea')
  for h in(2.6,4.2,5.4,7.6,9.8,11.6):
   w=R if h<=4.2 else R*np.sqrt(max(0,1-((h-4.2)/8.6)**2))
   for a,b in(((-w,-3.3),(3.3,w))if h<5 else((-w,w),)):f.box(e*L-.06,e*L+.06,a,b,z+h-.06,z+h+.06,'paintW','f0f0ea')
  X=e*(L+1.6)
  for y in(-3.1,3.1):f.box(min(e*L,e*(L+3)),max(e*L,e*(L+3)),y-.2,y+.2,z,z+4.4,'paintW','f0f0ea')
  f.box(min(e*L,e*(L+3.2)),max(e*L,e*(L+3.2)),-3.5,3.5,z+4.4,z+5.0,'paintW','f0f0ea');sign(f,'WINTER GARDEN',e*(L+3.22),0,z+4.7,(e,0),5.6,.38,'2f5a46')
  f.apron(e*(L+1),e*(L+8),-3,3,z,'granite','c9c4ba',side='x')
 # crossing under a glass lantern
 f.put('south-glasslantern',0,0,z+12.0);
 for k in range(16):
  a=k*np.pi/8;q=Pt(f.p(5*np.cos(a),5*np.sin(a))).buffer(.14,quad_segs=1);f.mass(q,z+11.6,z+12.3,'paintW','f0f0ea',near=False)
 for e in(-1,1):
  for X in(-4,4):f.box(X-.14,X+.14,e*R-.15,e*R+.15,z,z+4.2,'paintW','f0f0ea')
  for(y0,h0),(y1,h1)in zip(A[:-1],A[1:]):f.plate([(e*4-.1,y0,z+h0),(e*4-.1,y1,z+h1),(e*4+.1,y1,z+h1),(e*4+.1,y0,z+h0)][::-1],.3,'paintW','f0f0ea',base=False)
  f.apron(-3,3,e*(R+1),e*(R+5),z,'granite','c9c4ba')
 # a round pool, beds with palms and broad leaves, a gallery walk on one side with stairs at its end
 c=Pt(f.p(0,0));rim=c.buffer(4.2,quad_segs=8);f.mass(rim.difference(c.buffer(3.75,quad_segs=8)),z,z+.5,'concretePale','e0dcd0');f.mass(c.buffer(3.76,quad_segs=8),z,z+.36,'water','2f6a6a');f.put('fountainTiered',0,0,z+.1)
 r=np.random.default_rng(3)
 for sx in(-1,1):
  for sy in(-1,1):
   for a,b in((6,13.6),(16,23.6)):
    X0,X1=sorted((sx*a,sx*b));Y0,Y1=sorted((sy*3.2,sy*8.4));f.box(X0,X1,Y0,Y1,z,z+.42,'brickRed','96584a');f.box(X0+.2,X1-.2,Y0+.2,Y1-.2,z+.42,z+.47,'mulch','4a3826')
    x=r.uniform(X0+.8,X1-.8,16);y=r.uniform(Y0+.7,Y1-.7,16);P='shrubFern shrubLaurel coverFern flowerHydrangea grassTall shrubPurple flowerAzalea shrubFern'.split()
    for i in range(16):f.put(P[i%8],x[i],y[i],z+.45,a=i*1.3,sx=1.2,sy=1.3,sz=1.2)
    f.put('south-palm%d'%(1+(a>9)*2),(X0+X1)/2,(Y0+Y1)/2,z+.4,a=a,sx=.78,sy=.68 if a<9 else .8,sz=.78)
    f.put('benchPark',(X0+X1)/2,sy*2.6,z,(0,-sy));f.put('planterTree',sx*14.8,sy*5.8,z,a=sx+sy)
 zg=z+4.0
 for a,b in((-22,-4.6),(4.6,22)):
  f.box(a,b,8.9,11.9,zg-.22,zg,'woodPale','b9976a')
  for X in np.linspace(a+.3,b-.3,6):f.box(X-.07,X+.07,9.0,9.14,z,zg-.2,'paintW','f0f0ea')
  f.rail(a,8.95,b,8.95,zg);x=np.linspace(a+1.5,b-1.5,6);f.put('south-table',x[1:5],0*x[1:5]+10.3,zg,tint='2f7a4a');f.put('planterTrough',x,0*x+11.5,zg,(0,-1))
 f.box(-4.6,4.6,8.9,11.9,zg-.22,zg,'woodPale','b9976a');f.rail(-4.6,8.95,4.6,8.95,zg)
 f.plate([(-25.3,8.9,z+.02),(-25.3+.01,11.9,z+.02),(-22,11.9,z+.05),(-22,8.9,z+.05)][::-1],.1,'woodPale','b9976a')
 f.plate([(11,11.95,zg),(11,12.9,zg),(24,12.9,z+.02),(24,11.95,z+.02)][::-1],.2,'woodPale','b9976a')
 f.put('stringLights10',np.array([-18.,-8,8,18]),np.zeros(4),z+6.5,(0,1));f.put('south-lantern',np.array([-14.,14]),np.zeros(2),z+7,a=0.)
 # the garden outside: hedges, seats, palms along the avenue
 for e in(-1,1):
  for X in np.arange(-38,39,7.6):
   if abs(X)>5:f.put('south-palm%d'%(1+int(abs(X))%3),X,e*17.5)
  x=np.concatenate([np.arange(-40,-4,1.6),np.arange(4.8,41,1.6)]);f.put('hedge',x,0*x+e*19.3,None,(0,e));f.put('flowerBedRed' if e>0 else'flowerBedPurple',np.arange(-36,37,4.5)[abs(np.arange(-36,37,4.5))>5],0*np.arange(-36,37,4.5)[abs(np.arange(-36,37,4.5))>5]+e*16.,None);x=np.array([-30,-20,-10,10,20,30.]);f.put('benchPark',x,0*x+e*18.5,None,(0,-e));f.put('lampGlobes',x+4,0*x+e*18.6,None,(0,-e))
# ------------------------------------------------------------ 2 night market under roofs
def night(out,G):
 f=Fr(out,462,-2467,80,G);r=np.random.default_rng(8);cols='c8302a 1d5f9a e8b030 2f7a4a d8602a 7a3a6a 3f8f8a d8d4c4'.split()
 for j,yc in enumerate((-18.,0.,18.)):
  for i in range(-5,6):
   X=i*8.;
   if j==1 and abs(i)<2:continue
   a,b=X-3.85,X+3.85;g=max(float(f.g(a,yc)),float(f.g(b,yc)));H=4.3+.5*((i*3+j)%3)*.6;w=6.4;c=cols[(i*5+j*3)%8];k=(i+j)%3
   if k==0:P=[[(a,yc-w,g+H),(b,yc-w,g+H),(b,yc,g+H+1.7),(a,yc,g+H+1.7)],[(a,yc,g+H+1.7),(b,yc,g+H+1.7),(b,yc+w,g+H),(a,yc+w,g+H)]]
   elif k==1:P=[[(a,yc-w,g+H),(b,yc-w,g+H),(b,yc+w,g+H+1.5),(a,yc+w,g+H+1.5)]]
   else:
    th=np.linspace(0,np.pi,7);q=[(yc-w*np.cos(t),g+H+1.9*np.sin(t))for t in th];P=[[(a,y0,h0),(b,y0,h0),(b,y1,h1),(a,y1,h1)]for(y0,h0),(y1,h1)in zip(q[:-1],q[1:])]
   for q in P:f.plate(q,.07,'awning_t'if k<2 else'sheet_t',c)
   for X_ in(a+.1,b-.1):
    for y in(yc-w+.1,yc+w-.1):gg=float(f.g(X_,y));f.box(X_-.06,X_+.06,y-.06,y+.06,gg-.3,g+H+(1.45 if k==1 and y>yc else 0),'galv','8a9094')
   f.put('south-lantern',np.array([X-2,X+2]),np.array([yc,yc]),g+H+.1,a=0.);f.put('stringLights10',X,yc+(2.6 if i%2 else-2.6),g+H-.1,(0,1),sx=.77)
 for j,yc in enumerate((-18.,0.,18.)):
  for e in(-1,1):
   x=np.arange(-42,43,3.05)
   if j==1:x=x[abs(x)>12.5]
   for X in x:
    v=r.random()
    if v<.1:continue
    nm=['south-stand-a','south-stand-a','south-stand-b','stallFruit','south-stand-b','stallCloth','cartFood'][int(r.integers(7))];f.put(nm,X,yc+e*4.2,None,(0,-e),tint=TS[int(r.integers(7))],seed=int(r.integers(999)))
   x=x[1::3];f.put('south-table',x+1.4,0*x+yc+e*7.6,None,(0,1),tint=TS[j])
 # the middle: an old tree, tables and a little stage of lights
 trees(f,0,0,None,11,['treeOld','treeOak'],3);q=Pt(f.p(0,0)).buffer(2.2,quad_segs=5);g=float(f.g(0,0));out_=q.difference(q.buffer(-.4));f.mass(out_,g-.5,g+.5,'concretePale','d8d2c4')
 for k in range(12):a=k*np.pi/6;f.put('south-table',6.2*np.cos(a)*1.35,3.9*np.sin(a),None,a=a,tint=TS[k%4])
 for e in(-1,1):
  g=float(f.g(0,e*26.))
 # gate on Old Bridge Road and one on the far side
 for e,yy in((-1,-28.2),(1,28.2)):
  g=max(float(f.g(-4,yy)),float(f.g(4,yy)))
  for X in(-4.4,4.4):f.box(X-.35,X+.35,yy-.35,yy+.35,g-1,g+6.2,'paintR','b5302a')
  f.box(-5.6,5.6,yy-.3,yy+.3,g+5.0,g+6.4,'paint_t','b5302a');sign(f,'NIGHT MARKET',0,yy+e*.33,g+5.7,(0,e),9,.85,'f6d23a');f.put('south-temple-s',0,yy,g+6.4,(0,e),sx=2.,sy=1.,sz=.8,tint='3f7a5a');f.box(-5.5,5.5,yy-1.2,yy+1.2,g+6.4,g+6.9,'paintR','b5302a',near=False);f.put('south-lantern',np.array([-3,-1,1,3.]),np.full(4,yy),g+5.0,a=0.,sx=1.3,sy=1.3,sz=1.3)
# ------------------------------------------------------------ 3 a temple and its court
def troof(f,x,y,z,w,d,h,c='d0702f',along=(0,1)):
 """The far and solid shape of a curved temple roof."""
 for e in(-1,1):
  q=lambda a,b:((x+a,y+b)if along==(0,1)else(x+b,y+a));P=[(*q(-w/2,e*d/2),z),(*q(w/2,e*d/2),z),(*q(w/2-.4,0),z+h),(*q(-w/2+.4,0),z+h)];a=np.array([v[:2]for v in P]);ar=sum(a[i][0]*a[(i+1)%4][1]-a[(i+1)%4][0]*a[i][1]for i in range(4));f.plate(P if ar>0 else P[::-1],.15,'roofTile_t',c,near=False)
def temple(out,G):
 f=Fr(out,-1541,-2193,83,G);lo,hi=f.top(-31,31,-22,22);z=hi+.05 # x runs to the back (uphill), gate at low x
 f.box(-25,31,-21,21,lo-.8,z,'granite','c4beb2');zt=z+1.15;g=float(f.g(-31,0));n=int(np.ceil((z-g)/.16))
 for i in range(n):f.box(-31+6*i/n,-25,-9,-3.2,g-.5,g+(z-g)*(i+1)/n,'granite','d0cabd');f.box(-31+6*i/n,-25,3.2,9,g-.5,g+(z-g)*(i+1)/n,'granite','d0cabd')
 f.plate([(-32.5,-3.1,float(f.g(-32.5,-3.1))+.03),(-32.5,3.1,float(f.g(-32.5,3.1))+.03),(-25,3.1,z),(-25,-3.1,z)][::-1],.5,'concretePale','cfc9bc')
 # gate with three ways
 for y in(-8.5,-3.4,3.4,8.5):f.put('south-redpost',-23,y,z,(-1,0),sy=1.1);f.box(-23.14,-22.86,y-.14,y+.14,z,z+4.7,'paintR','a83228',near=False)
 f.box(-23.5,-22.5,-9.6,9.6,z+4.55,z+5.3,'paintR','a83228');f.put('south-temple-m',-23,0,z+5.5,(-1,0),sx=.95,sy=.9,sz=.75);f.put('south-temple-s',np.full(2,-23.),np.array([-7.,7.]),z+5.3,(-1,0),sx=.95);troof(f,-23,0,z+5.3,20,5,2.,along=(1,0));sign(f,'HALL OF CALM WATER',-23.55,0,z+4.93,(-1,0),6,.42,'f0c840')
 for y in(-5.9,5.9):f.put('south-guardian',-24.3,y,z,(-1,0),sx=1.2,sy=1.2,sz=1.2);f.box(-24.5,-24.1,y-.2,y+.2,z,z+2.,'stoneGrey','9a968c',near=False)
 f.put('south-lantern',np.full(6,-23.),np.array([-7,-5,-1.5,1.5,5,7.]),z+4.5,a=0.,sx=1.2,sy=1.2,sz=1.2)
 # side galleries
 for e in(-1,1):
  for x in np.arange(-19,12,5):f.put('south-redpost',x,e*16.5,z,(0,-e),sx=.7,sy=.8,sz=.7);f.box(x-.1,x+.1,e*16.5-.1,e*16.5+.1,z,z+3.5,'paintR','a83228',near=False)
  f.box(-21,14,min(e*20.4,e*20.8),max(e*20.4,e*20.8),z,z+3.5,'brickRed','96503e');f.plate([(-21.5,e*15.6,z+3.4),(14.5,e*15.6,z+3.4),(14.5,e*21.3,z+4.9),(-21.5,e*21.3,z+4.9)][::e],.18,'roofTile_t','d0702f')
  f.put('south-lantern',np.arange(-16.5,11,5),np.full(6,e*17.5),z+3.5,a=0.);f.put('benchStone',np.arange(-14,11,8.),np.full(4,e*19.6),z,(0,-e));f.put('south-altar',np.array([-9.,7]),np.full(2,e*20.),z,(0,-e));f.put('planterBowl',np.arange(-19,12,5)+2.5,np.full(7,e*15.4),z)
 f.put('south-burner',-6,0,z,(-1,0),sx=1.3,sy=1.3,sz=1.3);f.box(-6.5,-5.5,-.5,.5,z,z+1.9,'bronze','5a4028',near=False);trees(f,[-13,-13,3],[-10,10,-11],z,6,['treeZelkova'],5)
 for x,y in((-13,-10),(-13,10),(3,-11)):q=Pt(f.p(x,y));f.mass(q.buffer(1.5,quad_segs=5).difference(q.buffer(1.15,quad_segs=5)),z,z+.4,'stoneGrey','a8a298')
 # main hall, open to the court
 f.box(13,30.5,-11,11,z,zt,'granite','d0cabd');f.steps(-0,0,0,0,0,0)if 0 else None
 for i in range(7):f.box(10.6+.34*i,13,-5,-1.8,z,z+1.15*(i+1)/7,'granite','d8d2c6');f.box(10.6+.34*i,13,1.8,5,z,z+1.15*(i+1)/7,'granite','d8d2c6')
 f.plate([(7.5,-1.7,z+.02),(7.5,1.7,z+.02),(13,1.7,zt),(13,-1.7,zt)][::-1],.3,'concretePale','cfc9bc')
 for y in(-8.6,-3.1,3.1,8.6):
  for x in(14.6,20.):f.put('south-redpost',x,y,zt,(-1,0),sy=1.15);f.box(x-.15,x+.15,y-.15,y+.15,zt,zt+4.9,'paintR','a83228',near=False)
 f.box(29.2,29.7,-10,10,zt,zt+4.9,'brickRed','96503e');f.box(28.9,29.2,-9.6,9.6,zt,zt+4.9,'paint_t','8f2f26')
 for e in(-1,1):f.box(17,29.7,min(e*9.6,e*10.1),max(e*9.6,e*10.1),zt,zt+4.9,'brickRed','96503e')
 f.box(13.6,30,-10.4,10.4,zt+4.9,zt+5.3,'paintR','a83228');f.put('south-temple-l',21.8,0,zt+5.5,(-1,0),sx=1.18,sy=1.1,sz=1.34);troof(f,21.8,0,zt+5.2,21.5,17.5,4.2,along=(1,0))
 for a in(-7,0,7):f.box(26.6,28.4,a-1.9,a+1.9,zt,zt+1.1,'paintR','a83228');f.box(28.2,28.8,a-2.1,a+2.1,zt+1.1,zt+3.9,'paintY','d8a83a');f.put('statueBronze',27.9,a,zt+1.1,(-1,0),sx=1.1);f.put('south-altar',25.2,a,zt,(-1,0),sx=1.5)
 f.put('south-lantern',np.array([17.3,17.3,17.3,23.5,23.5,23.5]),np.array([-6,0,6,-6,0,6.]),zt+4.9,a=0.,sx=1.6,sy=1.6,sz=1.6);f.put('south-tube',np.array([26.,26]),np.array([-4.,4]),zt+4.88,(1,0))
# ------------------------------------------------------------ 4 a parking deck you can drive up
def deck(out,G,x=156,y=-1626,a=92,X=39.,Y=20.,name='PARK 24',tint='e0a030',levels=3):
 f=Fr(out,x,y,a,G);lo,hi=f.top(-X,X,-Y,Y);z=hi+.05;H=3.3;xa,xb=-22.,10.;yr=Y-6.6
 f.box(-X,X,-Y,Y,lo-.7,z,'concrete_t','b4afa5')
 for L in range(1,levels+1):
  q=f.rect(-X,X,-Y,Y).difference(f.rect(xa,xb,yr,Y-.4));f.mass(q,z+L*H-.28,z+L*H,'concretePale','c9c4ba')
  f.plate([(xa,yr+.1,z+(L-1)*H+.01),(xb,yr+.1,z+L*H),(xb,Y-.45,z+L*H),(xa,Y-.45,z+(L-1)*H+.01)],.22,'concrete_t','a8a39a');f.rail(xa,yr,xb,yr,z+L*H);f.rail(xa,yr,xa,Y-.4,z+L*H)
 ent=[(-Y,-X+4,-X+13),(-Y,X-13,X-4)]
 for L in range(levels+1): # low walls all round, fins of colour on the long fronts
  h=z+L*H
  for(a_,b_),sd in(((-X,X),-1),((-X,X),1)):
   yy=sd*Y;cut=[(-X,X)]if L or sd>0 else[(-X,-X+4),(-X+13,X-13),(X-4,X)]
   for p,q in cut:f.box(p,q,min(yy,yy-sd*.2),max(yy,yy-sd*.2),h,h+1.0,'concretePale','d8d4ca')
  for e in(-1,1):f.box(min(e*X,e*(X-.2)),max(e*X,e*(X-.2)),-Y,Y,h,h+1.0,'concretePale','d8d4ca')
 xs=np.arange(-X+15,X-14,1.5)
 for i,x_ in enumerate(xs):
  c=[tint,'f0ece0',tint,'c8542a','f0ece0'][i%5];
  if i%7!=3:f.box(x_-.05,x_+.05,-Y-.5,-Y-.05,z+3.4,z+levels*H+1.6+.5*np.sin(i*.6),'paint_t',c)
 for x_ in np.arange(-X+.4,X,(2*X-.8)/9):
  for y_ in(-Y+.35,-5.2,5.2,Y-.35):
   if y_>Y-1 and xa-1<x_<xb+1 and 0:continue
   f.box(x_-.24,x_+.24,y_-.24,y_+.24,z,z+levels*H-.25,'concrete_t','b4afa5')
 for x_ in(-X+8.5,X-8.5):f.apron(x_-4,x_+4,-Y,-Y-3.4,z)
 f.box(X-14.5,X-3.5,-Y-1.,-Y+.1,z+3.45,z+4.5,'paint_t','1d5f9a');sign(f,name,X-9,-Y-1.03,z+3.98,(0,-1),8,.62,'f6f1e3');f.box(-X+3.5,-X+13.5,-Y-.6,-Y+.1,z+3.45,z+4.2,'paint_t','2f7a4a');sign(f,'IN',-X+8.5,-Y-.63,z+3.82,(0,-1),3,.5,'f6f1e3')
 r=np.random.default_rng(4)
 for L in range(levels):
  h=z+L*H+.01
  for yy,d in((-Y+3.2,(0,1)),(-2.8,(0,-1)),(3.,(0,1))):
   x_=np.arange(-X+ (16 if L==0 and yy<-9 else 3),X-(16 if L==0 and yy<-9 else 3),2.75);x_=x_[r.random(len(x_))<.62];cars(f,x_,0*x_+yy,h,d,L*7+int(yy)+40)
  X_,Y_=np.meshgrid(np.arange(-X+6,X-4,8.),[-9.,9.]);f.put('south-tube',X_.ravel(),Y_.ravel(),h+H-.3,(0,1),sx=1.5)
 h=z+levels*H+.01 # the roof: a ball court behind a net, a few cars, solar shades
 f.box(-X+2,-4,-Y+2,yr-2,h,h+.05,'render_t','3f7f5f');
 for(a_,b_,c_,d_)in((-X+2,-Y+2,-4,-Y+2),(-4,-Y+2,-4,yr-2),(-4,yr-2,-X+2,yr-2),(-X+2,yr-2,-X+2,-Y+2)):
  f.rail(a_,b_,c_,d_,h,'fence-chain',2.,1.6)
 for x0,y0,x1,y1 in((-X+4,-Y+4,-6,-Y+4.1),(-X+4,yr-4.1,-6,yr-4),(-X+4,-Y+4,-X+4.1,yr-4),(-6.1,-Y+4,-6,yr-4),(-X/2-3.1,-Y+4,-X/2-3,yr-4)):f.box(x0,x1,y0,y1,h+.05,h+.065,'lineW','f0f0ea',base=False)
 for e,x0 in((1,-X+4.2),(-1,-6.2)):yc=(yr-Y)/2;f.box(x0-.08,x0+.08,yc-.08,yc+.08,h,h+3.6,'galv','8a9094');f.box(min(x0+e*.7,x0+e*.76),max(x0+e*.7,x0+e*.76),yc-.9,yc+.9,h+2.8,h+3.9,'paintW','f0f0ea');f.box(min(x0,x0+e*.7),max(x0,x0+e*.7),yc-.05,yc+.05,h+3.3,h+3.4,'galv','8a9094')
 x_=np.arange(2,X-4,2.75);cars(f,x_[::2],0*x_[::2]-Y+3.2,h,(0,1),9)
 for x0 in(4,16,28):
  f.plate([(x0-1,-Y+.6,h+2.9),(x0+8,-Y+.6,h+2.9),(x0+8,-Y+6,h+3.6),(x0-1,-Y+6,h+3.6)],.12,'solarK','20283a')
  for dx in(0,7):f.box(x0+dx-.08,x0+dx+.08,-Y+5,-Y+5.16,h,h+3.4,'galv','8a9094')
 # stair tower with the letter P
 f.box(X-6,X-.3,5.5,11.5,z+levels*H,z+levels*H+3.4,'paint_t','1d5f9a');q=z+levels*H;f.box(X-.3,X+.3,7,10,z+3.6,q+5.2,'paint_t','1d5f9a');sign(f,'P',X+.34,8.5,q+2.8,(1,0),2.2,3.2,'f6f1e3')
# ------------------------------------------------------------ 5 market hall
def hall(out,G):
 f=Fr(out,2414,889,0,G);lo,hi=f.top(-30,30,-25.5,25.5);z=hi+.05;X,Y=26.,20.;f.box(-X-2.5,X+2.5,-Y-2.5,Y+2.5,lo-.6,z,'granite','c4beb2');H=7.2;c='c9744a'
 op=dict(x=[(-20,-14),(-5,5),(14,20)],y=[(-12,-7),(-3,3),(7,12)])
 for e in(-1,1): # walls with tall openings
  for ax,L,O_ in(('x',X,op['x']),('y',Y,op['y'])):
   e0=[-L]+[v for o in O_ for v in o]+[L];P=list(zip(e0[::2],e0[1::2]));o_=Y if ax=='x'else X;a,b=sorted((e*o_,e*(o_-.5)))
   bx=lambda p,q,z0,z1,m,cc,pad=0.:f.box(p,q,a-pad,b+pad,z0,z1,m,cc)if ax=='x'else f.box(a-pad,b+pad,p,q,z0,z1,m,cc)
   for p,q in P:bx(p,q,z,z+H,'brick_t',c);bx(p-.05,q+.05,z,z+.8,'granite','b9b3a6',.07)
   for p,q in O_:bx(p,q,z+4.6,z+H,'brick_t',c);bx(p-.3,q+.3,z+4.3,z+4.7,'concretePale','e8e2d4',.12)
   bx(-L,L,z+H,z+H+.5,'concretePale','e8e2d4',.25)
 # roof: a high vault with glass strips, low sheds on both sides
 N=10;w=12.;q=[(-w*np.cos(np.pi*i/N),z+H+2.6+5.2*np.sin(np.pi*i/N))for i in range(N+1)]
 for i,((y0,h0),(y1,h1))in enumerate(zip(q[:-1],q[1:])):
  if i in(3,6):
   for x0 in np.arange(-X,X,4.):f.plate([(x0,y0,h0),(x0+.5,y0,h0),(x0+.5,y1,h1),(x0,y1,h1)],.12,'paintG','3f5f50')
   continue
  f.plate([(-X-1,y0,h0),(X+1,y0,h0),(X+1,y1,h1),(-X-1,y1,h1)],.12,'sheet_t',['b9c4bc','8fa89c'][i%2])
 for e in(-1,1):f.plate([(-X-1,e*(Y+1),z+H+.6),(X+1,e*(Y+1),z+H+.6),(X+1,e*w,z+H+2.3),(-X-1,e*w,z+H+2.3)][::-e],.12,'sheet_t','9fb0a6')
 for x0 in np.linspace(-X+.5,X-.5,8): # steel columns and arches
  for e in(-1,1):f.box(x0-.16,x0+.16,e*w-.16,e*w+.16,z,z+H+2.6,'paintG','3f5f50')
  for(y0,h0),(y1,h1)in zip(q[:-1],q[1:]):f.plate([(x0-.1,y0,h0-.14),(x0+.1,y0,h0-.14),(x0+.1,y1,h1-.14),(x0-.1,y1,h1-.14)],.3,'paintG','3f5f50')
  f.box(x0-.05,x0+.05,-w,w,z+H+2.5,z+H+2.62,'paintG','3f5f50')
 for e in(-1,1): # glass and bars in the two gables
  for y in np.arange(-10.5,11,1.5):h=z+H+2.6+5.2*np.sqrt(1-(y/w)**2);f.box(e*X-.06,e*X+.06,y-.05,y+.05,z+H+.5,h,'paintG','3f5f50')
  f.box(e*X-.3,e*X+.3,-6.5,6.5,z+H+1.0,z+H+2.7,'paint_t','2f5a46');sign(f,'GOOD MORNING MARKET',e*(X+.33),0,z+H+1.85,(e,0),12,.9,'f6d23a')
  f.apron(-5,5,e*(Y+2.5),e*(Y+5.2),z)
  f.apron(e*(X+2.5),e*(X+5),-3,3,z,side='x')
 r=np.random.default_rng(5);K='stallFruit stallVegetables south-stand-a south-stand-b stallBread stallFlowers stallPottery stallCloth south-stand-a'.split()
 for j,y in enumerate((-9.,-4.6,4.6,9.)):
  for x0 in np.arange(-23,24,3.3):
   if 11<abs(x0)<13.4 or abs(x0)<1.7:continue
   f.put(K[int(r.integers(9))],x0,y,z,(0,1 if j%2==0 else-1),tint=TS[int(r.integers(7))],seed=int(r.integers(999)))
 f.put('crateStack',r.uniform(-24,24,30),np.repeat([-10.8,-6.6,6.7,10.8],8)[:30],z,a=r.uniform(0,6,30))
 zg=z+3.7;f.box(-25.4,20,13,19.4,zg-.25,zg,'woodPale','b9976a');f.rail(-25.4,13.05,20,13.05,zg) # a gallery of kitchens above the north side, ramp up to it
 for x0 in np.arange(-24,20,6.2):f.box(x0-.12,x0+.12,13.1,13.34,z,zg-.2,'paintG','3f5f50')
 f.plate([(20,15.4,zg),(20,19.3,zg),(6.5,19.3,z+.01),(6.5,15.4,z+.01)],.2,'woodPale','b9976a')if 0 else f.plate([(20,-19.3,z+.01),(25.3,-19.3,z+.01),(25.3,-19.2,z+.01),(20,-19.2,z+.01)],.05,'granite','c4beb2')
 f.plate([(20,13.1,zg),(25.4,13.1,zg),(25.4,19.4,zg),(20,19.4,zg)],.25,'woodPale','b9976a');f.plate([(22,-4,z+.01),(25.3,-4,z+.01),(25.3,13.1,zg),(22,13.1,zg)],.2,'concretePale','cfc9bc');f.rail(22,-4,22,13,zg-1.8)if 0 else None
 X_,Y_=np.meshgrid(np.arange(-23,19,3.6),[15.2,]);f.put('south-table',X_.ravel(),Y_.ravel(),zg,tint='c8302a');f.put('south-stand-a',np.arange(-23,19,4.),np.full(11,18.4),zg,(0,-1),sy=.9,tint='e8b030')
 X_,Y_=np.meshgrid(np.arange(-22,23,5.5),[-7.,0,7]);f.put('south-lantern',X_.ravel(),Y_.ravel(),z+H+2.4,a=0.,sx=2,sy=2,sz=2);X_,Y_=np.meshgrid(np.arange(-22,23,5.5),[-16.,16]);f.put('south-tube',X_.ravel(),Y_.ravel(),z+H+.7,(0,1),sx=1.6)
 X_=np.arange(-22,23,4.);f.put('palletStack',X_[::2],0*X_[::2]-18.6,z);f.put('cafeMetal',X_,0*X_-15.5,z)
 for e in(-1,1):trees(f,np.array([-27.5,-10,10,27.5]),np.full(4,e*24.6),None,4,['treeCherry'],e+4);f.put('scooterRow',np.array([-22.,-18.5,18,22]),np.full(4,e*24.8),None,(0,-e));f.put('benchStone',np.array([-9.,9]),np.full(2,e*22.),z,(0,e))
# ------------------------------------------------------------ 6 a school with open galleries and a running track
def school(out,G,x=257,y=-1461,a=2,X=47.,Y=23.,name='BRIGHT RIVER SCHOOL',tint='f0d9b0',sd=1):
 f=Fr(out,x,y,a,G);lo,hi=f.top(-X,X,-Y,Y);z=hi+.05;H=3.5;n=4;yb=Y-9.5
 for(x0,x1,nn)in((-X+2,X-16,n),(X-14,X-2,n+1)):
  f.box(x0,x1,yb,Y-1,lo-.6,z,'granite','c4beb2');q=f.rect(x0,x1,yb+2.6,Y-1);f.mass(q,z,z+nn*H,'render_t',tint,near=False)
  f.front((x1,Y-1),(x0,Y-1),z,nn,H,['south-bay-c','south-bay-c','south-bay-c2'],tint);f.front((x0,yb+2.6),(x1,yb+2.6),z,nn,H,['south-bay-c','south-bay-c','south-ground'if 0 else'south-bay-c'],tint)
  for e,p in((1,((x1,yb+2.6),(x1,Y-1))),(-1,((x0,Y-1),(x0,yb+2.6)))):f.front(*p,z,nn,H,['south-blank','south-bay-c'],tint)
  for L in range(1,nn+1):
   h=z+L*H;f.box(x0,x1,yb,yb+2.7,h-.2,h,'concretePale','dcd7ca')
   if L<nn:f.box(x0,x1,yb,yb+.15,h,h+1.05,'tile_t',['c8603a','3f7f8f','d8a83a','6a8f4a'][L%4])
  for x_ in np.arange(x0+.2,x1+.1,(x1-x0-.4)/round((x1-x0)/4.2)):f.box(x_-.2,x_+.2,yb,yb+.4,z,z+nn*H-.2,'render_t',tint)
  f.box(x0-.3,x1+.3,yb-.5,Y-.7,z+nn*H,z+nn*H+.3,'concretePale','dcd7ca');f.box(x0,x1,Y-1.2,Y-1,z+nn*H+.3,z+nn*H+1.2,'render_t',tint)
  f.put('roof-tank-steel',np.array([x0+4.,x0+6.5]),np.full(2,Y-4.),z+nn*H+.3);f.put('roof-solar',np.arange(x0+10,x1-3,2.3),0*np.arange(x0+10,x1-3,2.3)+Y-5,z+nn*H+.3)
 f.box(X-15.9,X-14.1,yb+.2,Y-1.5,z+n*H*.0+2.9+H*0,z+3.2,'concretePale','dcd7ca');cx=X-8.;h=z+(n+1)*H+.3;f.box(cx-2,cx+2,yb+1,yb+5,h,h+3.6,'tile_t','c8603a')
 for d,y_ in(((0,-1),yb+.97),):f.put('clockPost',cx,y_,h-1.2,d,sx=2.2,sy=1.,sz=.5)
 sign(f,name,(-X+2+X-16)/2,yb-.52,z+n*H+.15,(0,-1),17,.26 if 0 else .28,'5a3a2a')
 # track
 yc=(-Y+yb)/2-.5;rw=(yb+Y)/2-1.6;L=X-6-rw;g=f.g
 def oval(r):return LS([f.p(-L,yc),f.p(L,yc)]).buffer(r,quad_segs=10)
 def lay(s_,mat,c,up):
  for q in F.polys(s_):t=F.flat(sh.segmentize(q,3.));zz=G(t[...,0],t[...,1])+up;out.tris(np.stack([t[...,0],zz,-t[...,1]],-1),mat,c)
 lay(oval(rw).difference(oval(rw-4.8)),'paint_t','a84632',.03);lay(oval(rw-4.8),'grass','ffffff',.03)
 for k in range(5):o=oval(rw-k*1.2);lay(o.difference(o.buffer(-.07)),'lineW','ffffff',.045)
 for e in(-1,1):f.put('playSwing'if 0 else'flagPole',e*(X-4),yb-2.5,None,(0,-1),tint='c8302a');cx_=e*(L-2);q=float(g(cx_,yc));f.box(cx_-.05,cx_+.05,yc-2.4,yc-2.3,q,q+2.2,'paintW','f0f0ea');f.box(cx_-.05,cx_+.05,yc+2.3,yc+2.4,q,q+2.2,'paintW','f0f0ea');f.box(cx_-.05,cx_+.05,yc-2.4,yc+2.4,q+2.15,q+2.25,'paintW','f0f0ea')
 # a wall under trees, the gate at the low side
 per=[((-X,-Y),(-4,-Y)),((4,-Y),(X,-Y)),((X,-Y),(X,Y)),((-X,Y),(-X,-Y))]
 for(a0,b0),(a1,b1)in per:
  m=int(np.hypot(a1-a0,b1-b0)//4)or 1
  for i in range(m):
   p=[a0+(a1-a0)*i/m,b0+(b1-b0)*i/m];q=[a0+(a1-a0)*(i+1)/m,b0+(b1-b0)*(i+1)/m];gg=float(min(g(*p),g(*q)));x0,x1=sorted((p[0],q[0]));y0,y1=sorted((p[1],q[1]));f.box(x0-.12,x1+.12,y0-.12,y1+.12,gg-.4,gg+1.5,'tile_t',['c98a6a','e9dcc6'][i%2]);f.box(x0-.18,x1+.18,y0-.18,y1+.18,gg+1.5,gg+1.6,'concretePale','dcd7ca')
  t=(np.arange(max(1,m//2))+.5)/max(1,m//2);ix=.0;xx=a0+(a1-a0)*t;yy=b0+(b1-b0)*t;trees(f,xx-np.sign(xx)*(2.2 if a0==a1 else 0),yy-np.sign(yy)*(2.2 if b0==b1 else 0),None,5,[['treeZelkova'],['south-palm'],['treeCherry']][(sd+int(a0>0))%3],sd+int(a0))
 gg=float(g(0,-Y))
 for e in(-1,1):f.box(e*4-.5,e*4+.5,-Y-.5,-Y+.5,gg-.4,gg+4.6,'tile_t','c98a6a')
 f.box(-4.6,4.6,-Y-.35,-Y+.35,gg+4.6,gg+5.5,'paint_t','2f5a46');sign(f,name,0,-Y-.38,gg+5.05,(0,-1),8.4,.5,'f6f1e3');f.box(5,7.6,-Y+.6,-Y+3.2,gg-.3,gg+2.7,'tile_t','e9dcc6')
# ------------------------------------------------------------ 7 a park with a lake and a pavilion
def lake(out,G):
 f=Fr(out,908,-1628,85,G);blk=f.rect(-44,44,-21,21);real=LAKE[0];r=np.random.default_rng(6)
 w=PG([f.p(38*np.cos(t)*(.78+.16*np.sin(2*t+.6)+.06*np.sin(5*t)),14*np.sin(t)*(.86+.14*np.cos(3*t)))for t in np.linspace(0,2*np.pi,49)[:-1]]).intersection(real.buffer(-5.5)).buffer(-1).buffer(1)
 w=max(F.polys(w),key=lambda q:q.area);c=sh.get_coordinates(w.exterior);z=float(G(c[:,0],c[:,1]).max())+.10
 f.mass(w.buffer(.55).difference(w),z-1.2,z+.14,'rubbleGrey','9a968c');f.mass(w.buffer(.05),z-.6,z-.03,'water','2f6464',e=.0)
 p=f.p(-9,1.);isl=Pt(p).buffer(5.2,quad_segs=2);f.mass(isl,z-.8,z+.45,'stoneGrey','a8a298');a=np.arange(8)*np.pi/4+np.pi/8;zz=z+.45 # pavilion on the island
 for t in a:x_,y_=-9+3.7*np.cos(t),1+3.7*np.sin(t);f.put('south-redpost',x_,y_,zz,a=0.,sx=.65,sy=.8,sz=.65);f.box(x_-.09,x_+.09,y_-.09,y_+.09,zz,zz+3.4,'paintR','a83228',near=False)
 for rr,h0,h1,r1 in((5.2,3.3,4.9,2.2),(3.1,5.4,7.3,.15)):
  m=16
  for i in range(m):
   t0,t1=np.pi*2*i/m,np.pi*2*(i+1)/m;up=lambda t:.45*abs(np.cos(4*(t-np.pi/8)))**4;P=[(-9+rr*np.cos(t0),1+rr*np.sin(t0),zz+h0+up(t0)),(-9+rr*np.cos(t1),1+rr*np.sin(t1),zz+h0+up(t1)),(-9+r1*np.cos(t1),1+r1*np.sin(t1),zz+h1),(-9+r1*np.cos(t0),1+r1*np.sin(t0),zz+h1)];f.plate(P,.12,'roofTile_t','3f7a5a')
 f.mass(Pt(p).buffer(2.1,quad_segs=2),zz+4.8,zz+5.5,'paintR','a83228');f.put('south-lantern',-9,1,zz+4.2,a=0.,sx=1.6,sy=1.6,sz=1.6);f.put('benchRound',-9,1,zz,a=0.)
 path=[(-9,-4.2),(-9,-9),(-3,-9),(-3,-14.5),(3,-14.5),(3,-20)];path=[(-9,-4.0),(-9,-8.5),(-15,-8.5),(-15,-13.),(-10,-13),(-10,-20.3)];zb=z+.45 # the bridge that turns at every step
 for i,((x0,y0),(x1,y1))in enumerate(zip(path[:-1],path[1:])):
  X0,X1=sorted((x0,x1));Y0,Y1=sorted((y0,y1));last=i==len(path)-2
  if last:f.box(X0-1.3,X1+1.3,-16.5,Y1+1.3,zb-.25,zb,'woodPale','b08a5a');f.apron(X0-1.3,X1+1.3,-16.5,-20.3,zb,'woodPale','b08a5a')
  else:f.box(X0-1.3,X1+1.3,Y0-1.3,Y1+1.3,zb-.25,zb-.002*i,'woodPale','b08a5a')
  for X_,Y_ in((X0-1.1,Y0-1.1),(X1+1.1,Y1+1.1)):f.box(X_-.12,X_+.12,Y_-.12,Y_+.12,z-.6,zb+.9,'paintR','a83228')
 inw=lambda q:sh.contains_xy(w.buffer(-1.2).difference(isl.buffer(1)),q[:,0],q[:,1]);q=np.c_[r.uniform(w.bounds[0],w.bounds[2],700),r.uniform(w.bounds[1],w.bounds[3],700)];q=q[inw(q)];T=[]
 for x_,y_ in q[np.sin(q[:,0]*.25)+np.cos(q[:,1]*.3)>.5][:150]:
  s_=r.uniform(.22,.5);a=np.linspace(0,5.6,8);P=np.c_[x_+s_*np.cos(a),np.full(8,z+.0),-(y_+s_*np.sin(a))]
  for i in range(7):T.append([[x_,z+.0,-y_],P[i],P[i+1]])
 out.tris(np.array(T),'paint_t','5f8f4a')
 e=w.buffer(1.7).exterior;t=np.arange(0,e.length,3.3);k=sh.get_coordinates(sh.line_interpolate_point(e,t));hh=G(k[:,0],k[:,1]);k=k[sh.contains_xy(real.buffer(-1),k[:,0],k[:,1])]
 for i,(x_,y_)in enumerate(k):out.put(['reeds','shrubFern','grassTall','flowerBedPurple','shrubLoose','reeds','flowerAzalea'][i%7],x_,y_,float(G(x_,y_)),i*1.7,1.1,1.1,1.1)
 e=real.buffer(-3.2).exterior;t=np.arange(3,e.length,9.5);k=sh.get_coordinates(sh.line_interpolate_point(e,t));k=k[~sh.contains_xy(w.buffer(3),k[:,0],k[:,1])];S.put_trees(out,k[:,0],k[:,1],G(k[:,0],k[:,1]),6.5,['treeZelkova','treeCherry'],r)
 t=np.arange(7.5,e.length,19);k=sh.get_coordinates(sh.line_interpolate_point(e,t))
 cc=np.array(real.centroid.coords[0])
 for i,v in enumerate(k):d=cc-v;d/=np.hypot(*d);out.put(['benchPark','lampGlobes','benchStone','lampGlobes'][i%4],*v,float(G(*v)),yaw(d))
LAKE=[None]
# ------------------------------------------------------------ 8 a crossing under one roof
def crossing(out,G,x,y,a,half=10.,wall=10.,tint=0):
 f=Fr(out,x,y,a,G);z=float(max(f.g(i,j)for i in(-9,9)for j in(-9,9)));H=8.2;R=half+3.6;C=[['c8302a','e8b030','d8602a','f0e6d0'],['1d5f9a','8fc0d0','f0e6d0','3f8f8a'],['2f7a4a','e8d070','f0e6d0','8fb070']][tint%3]
 for sx in(-1,1):
  for sy in(-1,1):
   for dx,dy in((0,0),(4.6,0),(0,4.6)):
    X,Y=sx*(5.9+dx),sy*(5.9+dy);g=float(f.g(X,Y))
    f.box(X-.17,X+.17,Y-.17,Y+.17,g-.4,z+H-(.0 if dx+dy else -.5),'paint_t','3f4a50')
   f.put('south-lantern',sx*5.9,sy*5.9,z+4.2,a=0.,sx=1.5,sy=1.5,sz=1.5)
 m=8
 def zz(i,j):r_=max(abs(i),abs(j))/R;return z+H+1.9*(1-r_)+.35*((int(round((i+R)/(2*R/m)))+int(round((j+R)/(2*R/m))))%2)
 for i in range(m):
  for j in range(m):
   x0,x1=-R+2*R*i/m,-R+2*R*(i+1)/m;y0,y1=-R+2*R*j/m,-R+2*R*(j+1)/m
   if max(abs(x0+x1),abs(y0+y1))/2<R/m*1.2:continue
   f.plate([(x0,y0,zz(x0,y0)),(x1,y0,zz(x1,y0)),(x1,y1,zz(x1,y1)),(x0,y1,zz(x0,y1))],.06,'awning_t',C[(i*3+j*5+i*j)%4])
 for t in np.linspace(-R,R,5):
  if abs(t)>1:f.box(-R,R,t-.1,t+.1,z+H-.35,z+H-.1,'paint_t','3f4a50');f.box(t-.1,t+.1,-R,R,z+H-.35,z+H-.1,'paint_t','3f4a50')
 u=R/m*1.9;
 for s in(-1,1):f.box(-u,u,s*u-.12,s*u+.12,z+H+1.2,z+H+1.9,'paint_t','3f4a50');f.box(s*u-.12,s*u+.12,-u,u,z+H+1.2,z+H+1.9,'paint_t','3f4a50')
 X,Y=np.meshgrid(np.linspace(-R+2,R-2,5),np.linspace(-R+2,R-2,5));k=(abs(X)+abs(Y)>4).ravel();f.put('south-lantern',X.ravel()[k],Y.ravel()[k],z+H-.3,a=0.,sx=1.4,sy=1.4,sz=1.4)
 for s in(-1,1):f.box(-3.4,3.4,s*(R+.05)-.08,s*(R+.05)+.08,z+H-.9,z+H+.1,'paint_t',C[0]);sign(f,['DRAPERS CROSS','TINKERS CROSS','ORCHARD CROSS'][tint%3],0,s*(R+.15),z+H-.4,(0,s),6.2,.55,'f6f1e3')
# ------------------------------------------------------------ 9 a slab of flats on a podium of shops, with a garden on top
def podium(out,G,x,y,a,X,Y,name='WEAVERS COURT',tint='e9dcc6'):
 f=Fr(out,x,y,a,G);lo,hi=f.top(-X,X,-Y,Y);z=hi+.05;D=3.6;zp=z+4.4;zr=zp+3.6;r=np.random.default_rng(12)
 f.box(-X,X,-Y,Y,lo-.6,z,'granite','c4beb2');f.mass(f.rect(-X+D,X-D,-Y+D,Y-D),z,zp,'tile_t','d8cdb8',near=False);f.box(-X,X,-Y,Y,zp-.3,zr,'tile_t','c98a6a')
 sh_='shop-a shop-b shop-c shop-d shop-e shop-f shop-g shop-h'.split()
 for e in(-1,1):
  for k,px in enumerate(np.arange(-X+D+3,X-D-2,6.2)):f.put(sh_[(k*3+(e>0)*2)%8],px,e*(Y-D),z,(0,e),seed=k*7+e);f.box(px-3.1,px-2.85,min(e*(Y-D),e*(Y-D+.35)),max(e*(Y-D),e*(Y-D+.35)),z,zp-.3,'tile_t','c98a6a')
  px=np.arange(-X+.4,X,(2*X-.8)/round(2*X/5.5))
  for q in px:f.box(q-.3,q+.3,min(e*(Y-.7),e*(Y-.1)),max(e*(Y-.7),e*(Y-.1)),z,zp-.3,'concretePale','dcd7ca')
  f.put('south-tube',px[:-1]+2.7,0*px[:-1]+e*(Y-1.9),zp-.3,(0,1));f.put('scooter',px[1:-1:2]+1.2,0*px[1:-1:2]+e*(Y-1.),z,(1,0),tint='7a1f22');f.put('south-table',px[2:-1:3]+2.,0*px[2:-1:3]+e*(Y-1.5),z,tint='2f7a4a')
  f.front((-X,-Y)if e<0 else(X,Y),(X,-Y)if e<0 else(-X,Y),zp,1,3.6,['south-bay-c','south-blank','south-bay-c2'],'c98a6a');f.apron(-X,X,e*Y,e*(Y+1.6),z)
  for b in(-Y+2,Y-2.3,0):f.box(min(e*(X-.7),e*(X-.1)),max(e*(X-.7),e*(X-.1)),b,b+.6,z,zp-.3,'concretePale','dcd7ca')
  f.apron(e*X,e*(X+1.6),-Y,Y,z,side='x')
  f.box(-X,X,min(e*Y,e*(Y-.25)),max(e*Y,e*(Y-.25)),zr,zr+1.1,'tile_t','c98a6a');f.box(min(e*X,e*(X-.25)),max(e*X,e*(X-.25)),-Y,Y,zr,zr+1.1,'tile_t','c98a6a')
 # the slab, thin and long, balconies to both sides; every fourth floor another rhythm
 sx0,sx1,sy=-X+10,X-16,6.4;n=15;zz=zr+3.4
 for px in np.arange(sx0+1,sx1,7.4):
  for e in(-1,1):f.box(px-.35,px+.35,min(e*(sy-.9),e*(sy-.1)),max(e*(sy-.9),e*(sy-.1)),zr,zz,'concretePale','dcd7ca')
 for c in(sx0+8,sx1-12):f.box(c,c+5,-4,4,zr,zz,'tile_t','3f7f8f')
 f.mass(f.rect(sx0,sx1,-sy,sy),zz,zz+n*3.15,'tile_t',tint,near=False);f.box(sx0,sx1,-sy,sy,zz-.35,zz,'concretePale','dcd7ca')
 for i in range(n):
  B=[['south-bay-b','south-bay-a','south-bay-b2','south-bay-a2'],['south-bay-a','south-bay-b2','south-bay-a3','south-bay-b'],['south-bay-b2','south-bay-b2','south-bay-c','south-bay-a3'],['south-bay-c2','south-bay-b','south-bay-b','south-bay-a']][(i*3)%4];h=zz+i*3.15;ti=[tint,tint,'d8b8a8'][i//5%3]
  f.front((sx0,-sy),(sx1,-sy),h,1,3.15,B,ti);f.front((sx1,sy),(sx0,sy),h,1,3.15,B[::-1],ti);f.front((sx1,-sy),(sx1,sy),h,1,3.15,['south-blank','south-bay-a2'],ti);f.front((sx0,sy),(sx0,-sy),h,1,3.15,['south-blank','south-bay-a2'],ti)
 t=zz+n*3.15;f.box(sx0-.3,sx1+.3,-sy-.3,sy+.3,t,t+.3,'concretePale','dcd7ca')
 for e in(-1,1):f.box(sx0,sx1,min(e*sy,e*(sy-.2)),max(e*sy,e*(sy-.2)),t+.3,t+1.3,'tile_t',tint)
 for c in(sx0+8,sx1-12):f.box(c,c+5,-3.5,3.5,t+.3,t+4.3,'tile_t','3f7f8f');f.put('roof-tank-steel',np.array([c-3.,c+8]),np.zeros(2),t+.3)
 f.box(sx0+18,sx1-16,-.15,.15,t+1.6,t+4.,'paint_t','c8302a');[sign(f,name,(sx0+sx1)/2+1,e*.2,t+2.8,(0,e),sx1-sx0-38,1.6,'f6f1e3')for e in(-1,1)]
 # garden on the podium
 for px,py in zip(np.arange(-X+4,X-3,6.5),np.tile([-Y+4.,Y-4.],40)):
  q=Pt(f.p(px,py));f.mass(q.buffer(1.5,quad_segs=3),zr,zr+.6,'concretePale','dcd7ca');trees(f,px,py,zr+.55,4,['treeOlive','treeCrape'],int(abs(px)));f.put('benchStone',px+2.6,py,zr,(0,1 if py<0 else-1))
 f.put('planterTrough',np.arange(-X+3,X-2,3.2),0*np.arange(-X+3,X-2,3.2)-Y+.9,zr,(0,1));f.put('planterTrough',np.arange(-X+3,X-2,3.2),0*np.arange(-X+3,X-2,3.2)+Y-.9,zr,(0,-1));f.put('south-shack-c',np.array([X-7.,X-7]),np.array([-6.,5.]),zr,(-1,0),tint='5f9a88');f.put('south-table',np.array([X-7.,X-7]),np.array([-6.,5.]),zr,tint='e8b030')
 f.rail(-X+4,-sy-1.2,X-18,-sy-1.2,zr)if 0 else None;f.plate([(X-3.4,-Y+D,z+.02),(X-.9,-Y+D,z+.02),(X-.9,Y-D,zr-3.9),(X-3.4,Y-D,zr-3.9)],.2,'concretePale','cfc9bc')if 0 else None
# ------------------------------------------------------------ small ones, used in several streets
def station(out,b,G):
 """A filling station on a corner plot."""
 p=b['p'];c=np.array(p.centroid.coords[0]);d=np.array(b['f'])-c;a=np.degrees(np.arctan2(d[1],d[0]))+90;r=np.array(p.minimum_rotated_rectangle.exterior.coords);e=[r[1]-r[0],r[2]-r[1]];e=min((s*v/np.hypot(*v)for v in e for s in(1,-1)),key=lambda v:-(v@d));a=np.degrees(np.arctan2(e[1],e[0]))+90
 f=Fr(out,*c,a,G);q=(sh.get_coordinates(p)-c)@np.c_[f.u,f.v];X0,Y0=q.min(0);X1,Y1=q.max(0);lo,hi=f.top(X0+.5,X1-.5,Y0+.5,Y1-.5);z=hi+.04;t=['1d5f9a','c8302a','2f7a4a'][int(abs(c[0]))%3]
 f.mass(p.buffer(-.1),lo-.5,z,'concretePale','c9c5bb')
 f.apron(X0+.5,X1-.5,Y0+.1,Y0-2.6,z)
 yk=Y1-4.2;f.box(X0+.6,X1-.6,yk,Y1-.3,z,z+3.5,'tile_t','f0eee6');f.put('shop-a',(X0+X1)/2,yk,z,(0,-1),sy=.8);f.box(X0+.3,X1-.3,yk-.5,Y1-.1,z+3.5,z+4.3,'paint_t',t)
 y0,y1=Y0+.8,yk-1.4
 if y1-y0>4:
  y0=Y0+.1;y1=min(y1+1.,yk-.4);f.box(X0+.2,X1-.2,y0,y1,z+5.2,z+6.3,'paintW','f2f0ea');f.box(X0+.16,X1-.16,y0-.04,y1+.04,z+5.4,z+6.0,'paint_t',t);f.box(X0+.15,X1-.15,y0-.05,y1+.05,z+5.3,z+5.4,'paint_t','c8302a')
  for x in np.linspace(X0+2.4,X1-2.4,max(2,int((X1-X0)//6))):f.box(x-.2,x+.2,(y0+y1)/2-.2,(y0+y1)/2+.2,z,z+5.2,'paintW','f2f0ea');f.put('south-pump',x+1.5,(y0+y1)/2,z,(0,-1),tint=t);f.put('south-tube',np.array([x,x]),np.array([y0+1.5,y1-1.5]),z+5.19,(0,1),sx=1.3)
  sign(f,'OPEN ROAD FUEL',(X0+X1)/2,y0-.06,z+5.65,(0,-1),min(8,X1-X0-2),.34,'f6f1e3')
  cars(f,[X0+3.],[y0+1.6],z,(1,0),int(abs(c[1])))
 f.box(X0+.5,X0+2.1,Y0+.3,Y0+.6,z,z+6.8,'paint_t',t);sign(f,'FUEL',X0+1.3,Y0+.28,z+5.8,(0,-1),1.3,.5,'f6f1e3')
def shrine(out,b,G):
 """A small temple between ordinary houses: a gate, a court, a hall with an open front."""
 p=b['p'];c=np.array(p.centroid.coords[0]);d=np.array(b['f'])-c;r=np.array(p.minimum_rotated_rectangle.exterior.coords);e=[r[1]-r[0],r[2]-r[1]];e=max((s*v/np.hypot(*v)for v in e for s in(1,-1)),key=lambda v:v@d);a=np.degrees(np.arctan2(e[1],e[0]))+90
 f=Fr(out,*c,a,G);q=(sh.get_coordinates(p)-c)@np.c_[f.u,f.v];X0,Y0=q.min(0)+.2;X1,Y1=q.max(0)-.2;cx=(X0+X1)/2;w=X1-X0;lo,hi=f.top(X0,X1,Y0,Y1);z=hi+.05;f.mass(p.buffer(-.1),lo-.5,z,'granite','c9c3b6')
 f.apron(cx-2.4,cx+2.4,Y0,Y0-2.,z,'granite','c9c3b6')
 k=min(1.,(w-1)/8)
 for x in(cx-2.3,cx+2.3):f.put('south-redpost',x,Y0+1.2,z,(0,-1),sx=.75,sy=.85,sz=.75);f.box(x-.1,x+.1,Y0+1.1,Y0+1.3,z,z+3.6,'paintR','a83228',near=False)
 f.box(cx-2.9,cx+2.9,Y0+.9,Y0+1.5,z+3.5,z+4.,'paintR','a83228');f.put('south-temple-s',cx,Y0+1.2,z+4.,(0,-1),tint='d8702a');troof(f,cx,Y0+1.2,z+4.,5.6,2.6,1.1)
 dh=min(7.,(Y1-Y0)*.45);yh=Y1-dh;zt=z+.5;f.box(X0+.3,X1-.3,yh,Y1,z,zt,'granite','d0cabd');f.box(cx-1.6,cx+1.6,yh-.5,yh,z,z+.25,'granite','d0cabd')
 for x in(X0+.5,X1-.9):f.box(x,x+.4,yh+1.,Y1,zt,zt+3.9,'brickRed','96503e')
 f.box(X0+.5,X1-.5,Y1-.4,Y1,zt,zt+3.9,'paint_t','8f2f26');f.box(X0+.3,X1-.3,yh+.3,Y1,zt+3.9,zt+4.2,'paintR','a83228');W=w-.2
 for x in(X0+1.,X1-1.):f.put('south-redpost',x,yh+.8,zt,(0,-1),sx=.75,sy=.9,sz=.75)
 f.put('south-temple-m',cx,(yh+Y1)/2,zt+4.3,(0,-1),sx=W/11.5,sy=.95,sz=(dh+1)/7);troof(f,cx,(yh+Y1)/2,zt+4.2,W,dh+.8,2.,)
 f.box(cx-1.8,cx+1.8,Y1-1.9,Y1-.6,zt,zt+1.1,'paintR','a83228');f.put('statueBronze',cx,Y1-1.1,zt+1.1,(0,-1));f.put('south-altar',cx,Y1-2.6,zt,(0,-1));f.put('south-lantern',np.array([cx-1.8,cx+1.8]),np.full(2,yh+2.2),zt+3.9,a=0.,sx=1.3,sy=1.3,sz=1.3)
 if yh-Y0>5:f.put('south-burner',cx,(yh+Y0+1)/2,z,(0,-1),sx=.9,sy=.9,sz=.9);f.put('south-guardian',np.array([cx-2.3,cx+2.3]),np.full(2,Y0+2.6),z,(0,-1),sx=.8,sy=.8,sz=.8);f.put('planterTree',X0+1.3,yh-1.4,z);f.put('benchStone',X1-.8,(yh+Y0+1)/2,z,(-1,0))
def lanes(out,C,G,R,share=.10):
 """Alleys between blocks with a light roof from wall to wall, lanterns under it."""
 import region as RG;n=0;from south_quarters import OF
 cols=dict(riv='8fc0d0',nor='d8e0b0',lin='d8d4c8',com='d8602a',gla='8fb890',cop='c9a24a',wes='b0b8bc')
 for i,r in enumerate(R.roads):
  l=r['line'];L=l.length
  if r['cls']!='lane'or not r['own']or r['half']!=3. or not 38<L<190 or not r['st'][:2]=='s_'or any(l.intersects(h)for h in R.holes)or RG.zhash(*l.coords[0],9)%1000>share*1000*(2 if r['st']in('s_com','s_lin')else 1):continue
  n+=1;k=int((L-16)//6.2);t=8+np.arange(k)*6.2;cc=cols[r['st'][2:]];sd=RG.zhash(*l.coords[0])
  for j,s0 in enumerate(t):
   if(j+sd)%5==4:continue
   p,u,nn=S.at(l,[s0,s0+5.7]);z=float(max(G(p[:,0],p[:,1])));T=[];a=np.linspace(0,np.pi,6);H=5.3+.25*(j%3);pr=[(-3.05*np.cos(v),z+H+.95*np.sin(v))for v in a]
   for(o0,h0),(o1,h1)in zip(pr[:-1],pr[1:]):
    A,B,D,E=p[0]+nn[0]*o0,p[1]+nn[1]*o0,p[1]+nn[1]*o1,p[0]+nn[0]*o1;V=lambda q,h:(q[0],h,-q[1]);T+=[[V(A,h0),V(B,h0),V(D,h1)],[V(A,h0),V(D,h1),V(E,h1)]]
   T=np.array(T);f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])[:,1]<0;T[f]=T[f][:,::-1];U=(T-[0,.05,0])[:,::-1];T=np.concatenate([T,U]);out.both(paint(T,cc));out.tris(T+[0,.0,0],'sheet_t'if sd%2 else'awning_t',cc)
   m=(p[0]+p[1])/2;out.put('south-lantern',*m,z+H+.5,0.,1.2,1.2,1.2)
   if j%2:out.put('bunting10'if sd%3 else'stringLights10',*m,z+H-.3,yaw(u[0]),.58,1.,1.)
 print('covered lanes',n)
