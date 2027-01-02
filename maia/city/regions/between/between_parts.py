"""Things several places share: glass vaults, domes, level floors, parking decks, planting."""
import math,numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,Point as Pt,box
from shapely.ops import unary_union
import fronts as F,roofs as RF
from between_lib import Site,arch,circle,door,solid_box,solid_round
PAINT='d8d4cc 2b2d30 8a8f94 b8bcc0 8a2a24 2f4f78 3e5a48 e6e2d8 b0a58c 5a5f66'.split();CRM='e4dcc8';GREEN='2e5d52'
def find(R,name):return next((b for b in R.buildings if b.get('name')==name),None)
def level(s,x0,x1,y0,y1,mat='concrete',lift=.1,tint='ffffff',low=-4.,n=9):
 """Level floor as high as the highest ground under it, with a skirt."""
 h=max(s.g(x,y)for x in np.linspace(x0,x1,n)for y in np.linspace(y0,y1,n));s.z+=h+lift;s.block(x0,x1,y0,y1,low,0,mat,tint);return s
def vault(s,x0,x1,half,zs,rise,bay=6.,n=12,open_=2,tint=GREEN,solid=(),mid=0.,ends=(1,1),name=None,glass='frosted',endcut=None):
 """A glass vault along local x on ribs; the two strips at the ridge can stay open so that a drone can rise through."""
 a=np.linspace(0,math.pi,n+1);Yy=mid+half*np.cos(a);Z=zs+rise*np.sin(a)**.9;k=max(1,round((x1-x0)/bay));X=np.linspace(x0,x1,k+1);op=range(n//2-open_//2,n//2+(open_+1)//2)
 for j in range(n):
  if j in op:continue
  m=glass if j not in solid else'sheet_t';s.slab([[(x1,Yy[j],Z[j]),(x1,Yy[j+1],Z[j+1]),(x0,Yy[j+1],Z[j+1]),(x0,Yy[j],Z[j])]],.1,m,'ffffff'if m==glass else tint)
 for x in X:
  for j in range(n):s.beam((x,Yy[j],Z[j]-.15),(x,Yy[j+1],Z[j+1]-.15),.2,.35,'paint_t',tint,base=j in op)
 for j in range(1,n):s.beam((x0,Yy[j],Z[j]+.05),(x1,Yy[j],Z[j]+.05),.09,.14,'paint_t',tint)
 for e in(0,n):s.beam((x0,Yy[e],Z[e]),(x1,Yy[e],Z[e]),.5,.45,'paint_t',tint,base=True)
 top=lambda y:float(np.interp(y,Yy[::-1],Z[::-1]))
 for x,on in((x0,ends[0]),(x1,ends[1])):
  if not on:continue
  g=PG(list(zip(Yy,Z))+[(Yy[-1],zs-.3),(Yy[0],zs-.3)]).buffer(0)
  if endcut:g=g.difference(endcut)
  s.panel((x,0),(x,1),.1,g,glass)
  for y in np.arange(mid-half+1.5,mid+half-.5,1.6):
   if top(y)>zs+.5:s.block(x-.09,x+.09,y-.05,y+.05,zs,top(y),'paint_t',tint,base=False)
  s.block(x-.2,x+.2,mid-half,mid+half,zs-.45,zs-.05,'paint_t',tint)
  if name:s.word(name,x+(-.3 if x==x0 else .3),mid,zs+rise*.35,-90 if x==x0 else 90,half*1.25,half*.13,'f1e6cc')
 return top
def dome(s,x,y,r,zs,rise,n=16,tint=GREEN,hole=1.8):
 P=[(r*math.cos(t),zs+rise*math.sin(t))for t in np.linspace(0,math.acos(hole/r),7)];s.lathe(x,y,P,'frosted',n=n);s.lathe(x,y,[(a-.12,b-.05)for a,b in P],'frosted',n=n,inner=True)
 for i in range(n):
  c=i/n*2*math.pi;u=(math.cos(c),math.sin(c))
  for(a,b),(d,e)in zip(P[:-1],P[1:]):s.beam((x+a*u[0],y+a*u[1],b),(x+d*u[0],y+d*u[1],e),.16,.28,'paint_t',tint)
 s.lathe(x,y,[(r+.5,zs-.6),(r+.5,zs),(r-.1,zs+.02)],'paint_t',tint,n);s.lathe(x,y,[(r-.3,zs-.6),(r-.3,zs)],'paint_t',tint,n,inner=True);s.lathe(x,y,[(hole+.3,P[-1][1]-.2),(hole+.35,P[-1][1]+.5),(hole,P[-1][1]+.5)],'paint_t',tint,n)
def deck(s,x0,x1,y0,y1,levels,out,G,r,name=None,H=3.3,ramp=7.,cars=.72,tint='bdbfbf'):
 """Open parking deck: floors on columns, a straight ramp strip along the low y side, cars on every floor."""
 X=np.linspace(x0,x1,max(2,round((x1-x0)/8))+1);Y=np.linspace(y0+ramp,y1,max(2,round((y1-y0-ramp)/8))+1);C='carCoupe carEstate carHatch carMicro carSedan carSuv carPickup'.split()
 for l in range(1,levels):
  z=l*H;s.block(x0,x1,y0+ramp,y1,z-.3,z,'concrete')
  for a,b in((x0,x0+7),(x1-7,x1)):s.block(a,b,y0,y0+ramp,z-.3,z,'concrete')
  a,b=(x0+7,x1-7)if l%2 else(x1-7,x0+7);lo,hi=min(a,b),max(a,b);s.ramp(lo,hi,y0+.3,y0+ramp-.4,z-H if l%2 else z,z if l%2 else z-H,'concrete',.3)
  for q in((x0,x1,y1-.2,y1),(x0,x0+.2,y0,y1),(x1-.2,x1,y0,y1),(x0,x1,y0,y0+.2),(lo,hi,y0+ramp-.2,y0+ramp)):s.block(*q,z-.3,z+1.05,'concrete',tint)
 for x in X:
  for y in Y:g=min(0,s.g(x,y));s.block(x-.3,x+.3,y-.3,y+.3,g-1,(levels-1)*H-.3,'concrete')
  for l in range(1,levels):s.block(x-.25,x+.25,y0+ramp,y1,l*H-.75,l*H-.3,'concrete')
 ym=(y0+ramp+y1)/2;rows=[(y1-2.9,180),(y0+ramp+2.9,0)]+([(ym-2.7,180),(ym+2.7,0)]if y1-y0-ramp>32 else[])
 for l in range(levels):
  z=l*H
  for y,a in rows:
   for x in np.arange(x0+2.,x1-1.5,2.65):
    if l==0 and(x-x0<9 or x1-x<9)and y<y0+ramp+6:continue
    if l>0:s.block(x-1.35,x-1.25,y-2.5,y+2.5,z+.005,z+.012,'paintW',base=False)
    if r.random()<cars*(1-.14*l):s.put(C[int(r.integers(7))],x+.05,y,z,a+r.choice([0,180]),tint=PAINT[int(r.integers(len(PAINT)))])
  if l<levels-1:
   for x in np.arange(x0+6,x1-3,12.):
    for y in(y0+ramp+8,y1-8):s.put('suburbs-tubeLight',x,y,z+H-.5)
  else:
   for x in np.arange(x0+12,x1-8,24.):s.put('lampModern',x,ym,z,90)
 for q in((x0+.6,x0+5.4,y1-5,y1+.4),(x1-5.4,x1-.6,y1-5,y1+.4)): # stair towers
  s.block(*q,-1,(levels-1)*H+3.2,'brick_t','9c6a54');m=(q[0]+q[1])/2;s.block(m-1.2,m+1.2,y1+.4,y1+.5,0,(levels-1)*H+2.6,'glass')
 if name:s.word(name,(x0+x1)/2,y1+.02,(levels-1)*H+.35,180,min(26,(x1-x0)*.5),.95,'2a2a2c');s.word(name,(x0+x1)/2,y0-.02,(levels-1)*H+.35,0,min(26,(x1-x0)*.5),.95,'2a2a2c')
def planting(s,g,r,n,names=('flowerBedRed','flowerBedWhite','flowerBedPurple','flowerBedYellow','flowerBedMeadow')):
 x0,y0,x1,y1=g.bounds
 for _ in range(n):
  x,y=r.uniform(x0,x1),r.uniform(y0,y1)
  if g.contains(Pt(x,y)):s.put(names[int(r.integers(len(names)))],x,y,None,r.uniform(0,360))
def bed(s,x0,x1,y0,y1,r,kerb='concretePale',mix=('flowerBedRed','flowerBedWhite','flowerBedPurple'),tree=None):
 """A raised bed with a stone edge, flowers and perhaps a tree."""
 for q in((x0,x1,y0,y0+.35),(x0,x1,y1-.35,y1),(x0,x0+.35,y0,y1),(x1-.35,x1,y0,y1)):m=max(s.g(q[0],q[2]),s.g(q[1],q[3]),s.g(q[0],q[3]),s.g(q[1],q[2]));s.block(*q,m-1.2,m+.5,kerb)
 m=min(s.g(x,y)for x in(x0,x1)for y in(y0,y1));M_=max(s.g(x,y)for x in(x0,x1)for y in(y0,y1));s.block(x0+.3,x1-.3,y0+.3,y1-.3,m-.5,M_+.34,'soil',base=False)
 for x in np.arange(x0+1,x1-.6,1.5):
  for y in np.arange(y0+.9,y1-.6,1.5):s.put(mix[int((x//4.5+y//4.5)%len(mix))],x,y,M_+.34,r.uniform(0,360))
 if tree:s.put(tree,(x0+x1)/2,(y0+y1)/2,M_+.3,r.uniform(0,360))
def steps_down(s,*a):pass
def pool(s,x0,x1,y0,y1,depth=.25,rim='stone_t',tint='e9dcc0'):
 m=max(s.g(x,y)for x in(x0,x1)for y in(y0,y1))
 for q in((x0,x1,y0,y0+.5),(x0,x1,y1-.5,y1),(x0,x0+.5,y0,y1),(x1-.5,x1,y0,y1)):s.block(*q,m-1.5,m+.45,rim,tint)
 s.block(x0+.4,x1-.4,y0+.4,y1-.4,m-1,m+.3,'water');return m
TREES=[] # x, y, size, kind (0 oak 1 beech 2 lime 3 fir), yaw: planted at the end, each with a plain far shape in the base world
def tree(s,x,y,kind=0,size=1.,ok=None):
 p=s.P(x,y)if s is not None else(x,y)
 TREES.append((p[0],p[1],size,kind,(p[0]*1.7+p[1]*.9)%6.28))
def rows(s,pts,kind=2,size=1.):
 for i,(x,y)in enumerate(pts):tree(s,x,y,kind if np.ndim(kind)==0 else kind[i%len(kind)],size*(.88+.24*((i*37)%10)/10));s.put('treeGrate',x,y,None)
def nave(s,L,W,eave,rise,bay=5.,wall='brick_t',wt='8c5546',trim='ffffff',roof='roofSlate',rt='ffffff',win=(1.9,1.1,4.6),doors=(),ends=(None,None),floor='woodOak'if 0 else'wood',lamps='garden-pendant',truss='wood',butt=True,low=-4.):
 """A long room under a pitched roof along local x, origin at a floor corner. win: width, sill, head of the arched windows. doors: bays (side, index) left open as arched gates. ends: gate width or None."""
 n=max(2,round(L/bay));X=np.linspace(0,L,n+1);w0,z0,z1=win;s.block(0,L,0,W,low,0,floor)
 for k,y in enumerate((0,W)):
  g=box(0,low,L,eave);glass=[]
  for i in range(n):
   m=(X[i]+X[i+1])/2
   if(k,i)in doors:g=g.difference(arch(m,3.4,4.2).intersection(box(m-3,.0,m+3,9)));continue
   h=arch(m,w0,z1).intersection(box(m-3,z0,m+3,z1+3));g=g.difference(h);glass.append(h)
   e=-1 if k==0 else 1;s.block(m-w0/2-.2,m+w0/2+.2,y+min(0,e*.45),y+max(0,e*.45),z0-.25,z0,'concretePale',trim,base=False)
  s.panel((0,y),(L,y),.5,g,wall,wt)
  for h in glass:s.panel((0,y),(L,y),.1,h,'glass');b=h.bounds;s.block((b[0]+b[2])/2-.04,(b[0]+b[2])/2+.04,y-.1,y+.1,b[1],b[3],'paintW',base=False);s.block(b[0],b[2],y-.1,y+.1,(b[1]+b[3])/2,(b[1]+b[3])/2+.08,'paintW',base=False)
  if butt:
   e=-1 if k==0 else 1
   for x in X:s.block(x-.35,x+.35,y+min(0,e*.75),y+max(0,e*.75),low,eave*.72,wall,wt);s.block(x-.42,x+.42,y+min(0,e*.85),y+max(0,e*.85),eave*.72,eave*.72+.2,'concretePale',trim)
 for x,d in zip((0,L),ends):
  g=PG([(0,low),(W,low),(W,eave),(W/2,eave+rise),(0,eave)]);h=None
  if d:g=g.difference(arch(W/2,d,min(eave*.75,d*1.25+1)).intersection(box(0,0,W,99)))
  r=min(1.5,W*.11);zc=eave+rise*.28;h=sh.geometry.Point(W/2,zc).buffer(r,12);g=g.difference(h);s.panel((x,0),(x,W),.55,g,wall,wt);s.panel((x,0),(x,W),.1,h,'frosted')
 o=.6;k=rise/(W/2);s.slab([[(-o,-o,eave-o*k),(L+o,-o,eave-o*k),(L+o,W/2,eave+rise+.05),(-o,W/2,eave+rise+.05)],[(-o,W/2,eave+rise+.05),(L+o,W/2,eave+rise+.05),(L+o,W+o,eave-o*k),(-o,W+o,eave-o*k)]],.28,roof,rt)
 s.beam((-o,W/2,eave+rise+.15),(L+o,W/2,eave+rise+.15),.35,.3,'concretePale',trim)
 for x in X[1:-1]:
  for e in(0,1):
   a=(x,.3 if e==0 else W-.3,eave-.1);s.beam(a,(x,W/2,eave+rise-.35),.24,.34,truss);s.beam((x,a[1],eave-1.9),(x,a[1]+(1.8 if e==0 else-1.8),eave+.05),.2,.24,truss)
  s.beam((x,.2,eave),(x,W-.2,eave),.24,.34,truss);s.beam((x,W/2,eave),(x,W/2,eave+rise-.4),.2,.2,truss)
 for i in range(n):s.put(lamps,(X[i]+X[i+1])/2,W/2,eave-1.2,0,1.8,1.8,1.8);s.beam(((X[i]+X[i+1])/2,W/2,eave+.8),((X[i]+X[i+1])/2,W/2,eave+rise-.3),.03,.03,'iron')
def battlement(s,a,b,y0,y1,z,mat='stone_t',tint='d8cdb8',w=1.1,axis='x'):
 n=max(1,round((b-a)/(2*w)));k=(b-a)/n
 for i in range(n):
  q=(a+i*k+k*.25,a+i*k+k*.75);s.block(*q,y0,y1,z,z+1.1,mat,tint)if axis=='x'else s.block(y0,y1,*q,z,z+1.1,mat,tint)
def path(s,pts,w,mat='slab',lift=.05,step=5.):
 """A path drawn through local points, laid on the ground near by."""
 s.drape(sh.LineString(pts).buffer(w/2),mat,lift=lift,step=step)
def scatter(s,n,g,r,names,lo=.8,hi=1.2):
 x0,y0,x1,y1=g.bounds;k=0
 for _ in range(n*3):
  x,y=r.uniform(x0,x1),r.uniform(y0,y1)
  if k<n and g.contains(Pt(x,y)):f=r.uniform(lo,hi);s.put(names[int(r.integers(len(names)))],x,y,None,r.uniform(0,360),f,f,f);k+=1
def court(s,x0,x1,y0,y1,mat='terracotta',line='paintW',kind='goal'):
 """A games court on a level bed: lines, goals, fence posts at the ends."""
 s.block(x0,x1,y0,y1,-5,0,mat)
 a=[(x0+2,x1-2,y0+2,y0+2.1),(x0+2,x1-2,y1-2.1,y1-2),(x0+2,x0+2.1,y0+2,y1-2),(x1-2.1,x1-2,y0+2,y1-2)];a+=[((x0+x1)/2-.05,(x0+x1)/2+.05,y0+2,y1-2)]if x1-x0>y1-y0 else[(x0+2,x1-2,(y0+y1)/2-.05,(y0+y1)/2+.05)]
 for q in a:s.block(*q,0,.02,line,base=False)
 mx,my=(x0+x1)/2,(y0+y1)/2;lng=x1-x0>y1-y0;n={'goal':'suburbs-goal','hoop':'central-hoop'}[kind]
 if lng:s.put(n,x0+2.2,my,0,90);s.put(n,x1-2.2,my,0,-90)
 else:s.put(n,mx,y0+2.2,0,180);s.put(n,mx,y1-2.2,0,0)
