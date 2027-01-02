"""Handmade places: a school, strip malls, a diner, filling stations, churches, a skate park, a pool, a bus loop, village hearts and the corners of the main streets."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from shapely.ops import unary_union
import house as HO,types_ as TY,signs as SG,yards as Y,streets as S,fronts as F
import gardens as GA
FOOT=[];SITES=[];CORNERS=[]
polys=F.polys
def nothing(out,b,G):pass
GLOW='fff0cf'
def turn(n):return[(0,-1),(1,0),(0,1),(-1,0)][n%4]
class Site(HO.House):
 """A whole block in its own frame: x along the front street, v into the block, (0, 0) the middle of the front edge."""
 def setup(s,g,W,D,lots,piece,name):
  s.W_,s.D_=W,D;c=sh.get_coordinates(g.exterior)-s.O;s.g_=PG(np.c_[c@s.X,c@s.V]);s.lots=lots;s.piece=piece;s.name=name;s.used=[];s.ground=[];s.p=GA.Plot(s,s.g_,[]);s.acc='2f5a46'
 def fit(s,w,d,x=0.,v=0.,step=1.,edge=.6,pad=1.):
  """The free w by d rectangle nearest to (x, v)."""
  b=s.g_.bounds;X,V=np.meshgrid(np.arange(b[0]+w/2,b[2]-w/2+.01,step),np.arange(b[1]+d/2,b[3]-d/2+.01,step));X,V=X.ravel(),V.ravel()
  if not len(X):return None
  ok=s.p.free(X,V,w,d,pad,edge-min(w,d)/2);X,V=X[ok],V[ok]
  for a in np.linspace(-.5,.5,7): # the edge of a bent block
   if len(X):k=sh.contains_xy(s.g_,X+a*w,V-d/2-edge)&sh.contains_xy(s.g_,X+a*w,V+d/2+edge)&sh.contains_xy(s.g_,X-w/2-edge,V+a*d)&sh.contains_xy(s.g_,X+w/2+edge,V+a*d);X,V=X[k],V[k]
  if not len(X):return None
  i=int(np.argmin(np.hypot(X-x,V-v)));s.p.r.append([X[i]-w/2,X[i]+w/2,V[i]-d/2,V[i]+d/2]);return float(X[i]),float(V[i])
 def mark(s,x0,x1,v0,v1):FOOT.append(PG([tuple(s.P(x,v))for x,v in((x0,v0),(x1,v0),(x1,v1),(x0,v1))]));s.used.append(box(x0,v0,x1,v1))
 def lot(s,use,g,skip=True):s.ground.append((use,g if not isinstance(g,tuple)else box(g[0],g[2],g[1],g[3]),skip))
 def word(s,t,x,v,z,n,wide,high,tint):
  w=s.X*n[0]+s.V*n[1];SG.word(s.o,t,s.P(x,v),np.array([-w[1],w[0]]),w,z,wide,high,tint,off=.04)
 def tree(s,x,v,room,sp):
  p=s.P(x,v);p=np.array([p]);S.put_trees(s.o,p[:,0],p[:,1],s.G(p[:,0],p[:,1]),room,sp,s.R)
 def trees(s,n,room,sp,zone=None,edge=1.5):
  b=zone or(s.g_.bounds[0],s.g_.bounds[2],s.g_.bounds[1],s.g_.bounds[3])
  for _ in range(n):
   c=s.p.spot(1.6,1.6,b,14,edge=edge,pad=1.2)
   if c:s.tree(c[0],c[1],room,sp)
 def scatter(s,names,n,zone=None,k=(.7,1.1),w=1.,edge=.3,**kw):
  b=zone or(s.g_.bounds[0],s.g_.bounds[2],s.g_.bounds[1],s.g_.bounds[3])
  for _ in range(n):
   c=s.p.spot(w,w,b,10,edge=edge)
   if c:m=names[int(s.R.integers(len(names)))];s.item(m,c[0],c[1],k=s.R.uniform(*k),full=not m.startswith('suburbs-'),**kw)
 def put(s,name,x,v,n=(0,-1),**k):s.item(name,x,v,s.facing(*n),full=not name.startswith('suburbs-'),**k)
 def level(s,x0,x1,v0,v1,up=.12):x,v=np.meshgrid(np.linspace(x0,x1,6),np.linspace(v0,v1,6));z=s.g(x,v);z=z[z>-1e8];return(float(z.max())+up,float(z.min())-.6)if len(z)else(0.,-1.)
 def room(s,x0,x1,v0,v1,z,lo,hi,op,mat='render_t',tint='efe6d6',inner='f3eee2',floor='terrazzo',fcol='c9c0b0',ceil=True,lights=3,th=.25):
  """Four walls with real openings op = {side: [(from, to, foot, top)]}, floor, ceiling and light. Foot and top are heights over the floor."""
  top=z+hi
  for side in'fblr':
   L=x1-x0 if side in'fb'else v1-v0;q=sorted(op.get(side,[]));ks=[(0.,None)];runs=[];a=0.
   for o in q:
    if o[0]>a+.01:runs.append((a,o[0],lo,top,1))
    runs.append((o[0],o[1],lo,z+o[2],0));runs.append((o[0],o[1],z+o[3],top,1));a=o[1]
   if a<L-.01:runs.append((a,L,lo,top,1))
   for a,b,l,t,full in runs:
    if t-l<.02:continue
    if side in'fb':
     va,vb=(v0,v0+th)if side=='f'else(v1-th,v1);s.box(x0+a,x0+b,va,vb,l,t,mat,tint);vi=v0+th+.02 if side=='f'else v1-th-.02;q4=[(x0+max(a,th),vi,max(l,z)),(x0+min(b,L-th),vi,max(l,z)),(x0+min(b,L-th),vi,t),(x0+max(a,th),vi,t)];nn=(0,1)if side=='f'else(0,-1)
    else:
     xa,xb=(x0,x0+th)if side=='l'else(x1-th,x1);s.box(xa,xb,v0+max(a,th),v0+min(b,L-th),l,t,mat,tint);xi=x0+th+.02 if side=='l'else x1-th-.02;q4=[(xi,v0+max(a,th),max(l,z)),(xi,v0+min(b,L-th),max(l,z)),(xi,v0+min(b,L-th),t),(xi,v0+max(a,th),t)];nn=(1,0)if side=='l'else(-1,0)
    if t>z+.05:s.face(q4,nn,'render_t',inner)
   for o in q: # frames
    w=o[1]-o[0]
    if o[2]>.2:
     for e in np.linspace(o[0],o[1],max(2,int(round(w/1.3))+1)):
      c=(x0+e,(v0 if side=='f'else v1)+(th/2 if side=='f'else-th/2))if side in'fb'else((x0+th/2 if side=='l'else x1-th/2),v0+e);s.box(c[0]-.035,c[0]+.035,c[1]-.035,c[1]+.035,z+o[2],z+o[3],'paint_t',s.trim,skip='t',base=False)
  s.face([(x0,v0,z),(x1,v0,z),(x1,v1,z),(x0,v1,z)],(0,0,1),floor,'ffffff'if floor!='paint_t'else fcol,col=fcol)
  if ceil:s.face([(x0,v0,top-.03),(x1,v0,top-.03),(x1,v1,top-.03),(x0,v1,top-.03)],(0,0,-1),'render_t','f4f1ea')
  n=max(1,lights)
  for i in range(n):
   for j in range(1 if v1-v0<7 else 2):
    x=x0+(x1-x0)*(i+.5)/n;v=v0+(v1-v0)*(.5 if v1-v0<7 else .28+.44*j);s.face([(x-.6,v-.15,top-.08),(x+.6,v-.15,top-.08),(x+.6,v+.15,top-.08),(x-.6,v+.15,top-.08)],(0,0,-1),near=False,col=GLOW,m=3)
  s.mark(x0,x1,v0,v1);s.blk.append((x0,x1,v0,v1,z,top))
 def at(s,name,x,v,z,n=(0,-1),tint='ffffff',k=1.,sy=None):p=s.P(x,v);s.o.put(name,p[0],p[1],z,s.facing(*n),k,sy or k,k,tint,int(s.R.integers(4096)))
 def sub(s,x,v,W,D,kind,mood,face=0,**look):
  """One of the house types as part of the place; (x, v) is the middle of its front."""
  n=turn(face);w=s.X*n[0]+s.V*n[1];X=np.array([-w[1],w[0]]);import plots as PL;M=PL.MOODS[mood];P=dict(mood=mood,wall=str(s.R.choice(M['wall'])),mat='render_t',roofc=str(s.R.choice(M['roof'])));h=HO.House(s.o,s.P(x,v),X,s.G,s.R);PL.look(h,P)
  for a,b in look.items():setattr(h,a,b)
  r=TY.TYPES[kind](h,W,D);h.done()
  for a,b,c,d in h.rects()+h.dk:g=PG([tuple(h.P(q,t))for q,t in((a,c),(b,c),(b,d),(a,d))]);FOOT.append(g);c_=sh.get_coordinates(g.exterior)-s.O;s.used.append(PG(np.c_[c_@s.X,c_@s.V]))
  return h
 def finish(s,base='gardenA'):
  for a,b,c,d in s.dk:FOOT.append(PG([tuple(s.P(q,w))for q,w in((a,c),(b,c),(b,d),(a,d))]))
  used=unary_union(s.used)if s.used else PG();rest=s.g_.buffer(-.02).difference(used);out=[]
  for use,g,skip in s.ground+[(base,s.g_,True)]:
   g=g.intersection(rest)
   for q in polys(g,.6):out.append(dict(use=use,p=PG(s.O+np.outer(sh.get_coordinates(q.exterior)[:,0],s.X)+np.outer(sh.get_coordinates(q.exterior)[:,1],s.V),[s.O+np.outer(sh.get_coordinates(i)[:,0],s.X)+np.outer(sh.get_coordinates(i)[:,1],s.V)for i in q.interiors]),piece=s.piece,st='sub',skip=skip))
   rest=rest.difference(g)
  s.lots+=out;s.done()
 def edge(s,role,hh,gaps=(),tint='ffffff',sides='fblr'):
  """A wall, hedge or fence round the block, open where the gaps (x, v, half width) are."""
  c=sh.get_coordinates(sh.geometry.polygon.orient(s.g_).exterior);cut=unary_union([Pt(x,v).buffer(w)for x,v,w in gaps]or[PG()])
  for a,b in zip(c[:-1],c[1:]):
   L=np.hypot(*(b-a))
   if L<1:continue
   d=(b-a)/L;n=np.array([d[1],-d[0]]);k='f'if n[1]<-.7 else'b'if n[1]>.7 else'l'if n[0]<0 else'r'
   if k not in sides:continue
   for z in sh.get_parts(LS([a-n*.25,b-n*.25]).difference(cut)):
    if z.geom_type=='LineString'and z.length>1:q=sh.get_coordinates(z);Y.fence(s.o,LS(s.O+np.outer(q[:,0],s.X)+np.outer(q[:,1],s.V)),role,hh,s.G,s.R,F.tint_of('96664f'if role=='board_fence'else'a5aea2'if role!='hedge'else'655746'),int(s.R.integers(2**20)),None,tint)
# ------------------------------------------------------------ parts that come back
def benches(h,pts):
 for x,v,n in pts:h.put('benchPark',x,v,n)
def pylon(h,x,v,words,tint,ink='f6f1e4',hi=6.):
 """A tall street sign with the names of the shops."""
 z,lo=h.level(x-1,x+1,v-.3,v+.3,0);n=len(words)
 for e in(-1.1,1.1):h.box(x+e-.1,x+e+.1,v-.1,v+.1,lo,z+hi,'paint_t',tint)
 for i,w in enumerate(words):
  t=z+hi-.95*i;c=tint if i==0 else'f2efe6';h.box(x-1.5,x+1.5,v-.16,v+.16,t-.85,t,'paint_t',c,under=True)
  for s in(-1,1):h.word(w,x,v+s*.17,t-.42,(0,s),2.6,.42,ink if i==0 else'3a3d40')
 h.mark(x-1.3,x+1.3,v-.2,v+.2)
def water(h,x,v,rx,rv,z=None,rim='stone_t',rc='b8ac98',n=28,deep=.18):
 """A pond with a low stone edge."""
 a=np.linspace(0,2*np.pi,n,endpoint=False);w=1+.09*np.sin(a*3+1)+.06*np.sin(a*5);P=np.c_[x+np.cos(a)*rx*w,v+np.sin(a)*rv*w];g=h.g(P[:,0],P[:,1]);e=np.outer(np.linspace(0,1,6),np.ones(n));top=max(float(g.max())+.1,float(h.g(x+e*np.cos(a)*rx,v+e*np.sin(a)*rv).max())+deep+.07);z=top-deep;lo=float(g.min())-.5;Q=np.c_[x+np.cos(a)*(rx*w+.55),v+np.sin(a)*(rv*w+.55)]
 for i in range(n):
  j=(i+1)%n;h.face([(x,v,z),(*P[i],z),(*P[j],z)],(0,0,1),'water','ffffff',col='4f8a94',m=2);o=(np.cos(a[i]+np.pi/n),np.sin(a[i]+np.pi/n));h.face([(*P[i],top),(*P[j],top),(*Q[j],top),(*Q[i],top)],(0,0,1),rim,rc);h.face([(*Q[i],lo),(*Q[j],lo),(*Q[j],top),(*Q[i],top)],o,rim,rc);h.face([(*P[i],z-.2),(*P[j],z-.2),(*P[j],top),(*P[i],top)],(-o[0],-o[1]),rim,rc)
 h.mark(x-rx*.95,x+rx*.95,v-rv*.8,v+rv*.8);FOOT.append(PG([tuple(h.P(*q))for q in Q]));h.p.r.append([x-rx-1,x+rx+1,v-rv-1,v+rv+1]);h.used.append(PG(P));return top,z,lo
def homes(h,v,mood='palm',types=('ranch','square','bungalow','duplex','twofront')):
 """Houses along the far street of a long block, behind a fence, so that a place does not leave an empty field."""
 B=h.g_.bounds
 if B[3]-v<22:return
 W=B[2]-B[0];n=max(1,int(W//16));m=max(v+.5,B[3]-26);pw=W/n
 for i in range(n):
  x=B[0]+(i+.5)*pw
  if not h.g_.buffer(.1).contains(box(x-5,B[3]-16,x+5,B[3]-2)):continue
  s=h.sub(x,B[3]-5.5,min(pw-2.5,15),11,types[(i+int(h.R.integers(3)))%len(types)],mood,face=2);h.p.r.append([x-pw/2+.5,x+pw/2-.5,B[3]-18,B[3]-4]);h.lot('path',(x-.7,x+.7,B[3]-5.5,B[3]+1))
  for _ in range(3):
   c=h.p.spot(2.5,2,(x-pw/2,x+pw/2,m+.5,B[3]-18));c and h.put('suburbs-'+['trampoline','vegBed','deckChairs','firepit','swingSet'][int(h.R.integers(5))],*c[:2])
  c=h.p.spot(1.2,1.2,(x-pw/2,x+pw/2,m+.5,B[3]-17),edge=1.);c and h.tree(*c[:2],3.5,GA.BACKT[mood][:1]if mood!='palm'else['treeOlive'])
 def f(a,b):Y.fence(h.o,LS([h.P(*a),h.P(*b)]),'board_fence',1.7,h.G,h.R,F.tint_of('96664f'),3,None,'d8c9b0')
 f((B[0]+.6,m),(B[2]-.6,m))
 for i in range(n+1):x=min(max(B[0]+i*pw,B[0]+.6),B[2]-.6);f((x,m),(x,B[3]-9))
MOOD=['palm']
# ------------------------------------------------------------ the places
NAMES=dict(mall=['PALM COURT','OAK CORNERS','HEDGE ROW','RIDGE SQUARE','MILL END'],shop=['SUNNY WASH','TALLY DRUGS','CORNER CRUMB','PINE BOOKS','LUCKY RADISH','BLUE SAUCER','KITE & CO','NAIL ROOM','RED LADLE','PET PANTRY','GOLDEN RIND','HALF CUP','BIKE NOOK','THREAD BOX','MOON DUMPLING','CUT & COMB'])
def mall(h,k=0):
 """A row of shops behind a covered walk, parking in front; the first shop is a grocer you can walk into."""
 R=h.R;b=h.g_.buffer(-1.5).bounds;L=min(b[2]-b[0]-3,64);c=h.fit(L,13,0,38 if h.D_>70 else h.D_)
 if not c:return
 x0,v1=c[0]-L/2,c[1]+6.5;v0=v1-9.5;walk=v0-3.2;z,lo=h.level(x0,x0+L,walk,v1,.12);hi=4.2;n=int(L//7.5);u=L/n;wall=['ecdcc0','d9cdbb','c9bba6','e6d3c0','cfc3ae'][k%5];band=['2f6f72','7a3b30','3d5a73','c0603a','5b6f52'][k%5];nm=list(NAMES['shop']);R.shuffle(nm);h.trim='f4f2ea';nm[0]='DAY & NIGHT GROCER'
 h.room(x0,x0+2*u,v0,v1,z,lo,hi,dict(f=[(1.,2*u/2-1.9,.7,3.2),(2*u/2-1.5,2*u/2+1.5,0,3.),(2*u/2+1.9,2*u-1.,.7,3.2)],b=[(2*u-2.6,2*u-1.2,0,2.4)]),tint=wall,lights=4)
 for i in range(4):
  for s in range(2):h.at('suburbs-shelf',x0+2.2+i*(2*u-4.)/4,v0+3.4+s*3.1,z,(1,0),['f4f2ea','d9a84a','8fa08c'][i%3])
 h.at('suburbs-counter',x0+2*u-2.6,v0+2.2,z,(-1,0),band);h.at('suburbs-trolleys',x0+1.2,walk+1.2,z,(1,0))
 i=h.vol(x0+2*u,x0+L,v0,v1,lo,z+hi+.0,'render_t',wall);tw=int(R.integers(2,n-1));h.flat(x0,x0+L,v0,v1,z+hi,.05,.25)
 for j in range(2,n):
  t=(j-2)*u
  for a,b_ in((.28,0),(.72,0)):
   if (a>.5)!=(j%2==0):h.on(i,'f',t+u*a,z+.05,'w-full',h.trim,force=True,sx=1.15,sy=1.12)
   else:h.on(i,'f',t+u*a,z,'d-double',['2f5a46','3d5a73','7a3b30','31363a'][j%4],far='31363a',force=True)
  h.on(i,'b',t+u*.3,z,'d-garagePlain'if j%3==0 else'd-panel','8a8c88',far='8a8c88',force=True);p=h.P(x0+2*u+t+u*.7,v1);h.put('binWheelie',x0+2*u+t+u*.72,v1+.6,(0,1),tint='2f5a46');h.hang('ac-unit',x0+2*u+t+u*.55,v1,z+2.6,(0,1),full=True,off=-.15)
 for j in range(n): # the walk: roof, posts, sign band
  xx=x0+u*j
  for e in(0.12,):h.box(xx+e,xx+e+.3,walk,walk+.3,lo,z+3.4,'stone_t'if k%2 else'render_t','c9bda6'if k%2 else wall,skip='t')
  w=nm[j if j else 0]if j!=1 else'';w and h.word(w,xx+(u if j==0 else u/2),walk-.13,z+3.95,(0,-1),(2*u if j==0 else u)*.78,.5,'f6f1e4');j>1 and h.at('suburbs-pendant',xx+u/2,walk+1.6,z+3.3)
 h.box(x0+L-.42,x0+L-.12,walk,walk+.3,lo,z+3.4,'render_t',wall,skip='t');h.box(x0-.2,x0+L+.2,walk-.1,walk+.25,z+3.4,z+4.5,'paint_t',band,under=True);h.plane([(x0-.2,walk+.2,z+3.9),(x0+L+.2,walk+.2,z+3.9),(x0+L+.2,v0,z+4.1),(x0-.2,v0,z+4.1)],'sheet_t','8a8f90');h.face([(x0,walk,z-.02),(x0+L,walk,z-.02),(x0+L,v0,z-.02),(x0,v0,z-.02)],(0,0,1),'concrete_t','cfc7b8');h.box(x0,x0+L,walk-.0,walk+.1,lo,z-.02,'concrete_t','cfc7b8')
 hx=x0+u*(tw+.5);s=z+hi;h.gable(hx-u*.5,hx+u*.5,walk-.2,v0+3,s+.35,1.6,'v',ends='01',ov=.3,rm='terracotta_t',rc='a06c58',wall='render_t',wtint=wall);h.word(NAMES['mall'][k%5],hx,walk-.3,s+.8,(0,-1),u*.55,.42,band)
 for j in(3,4,5):
  if j<n:h.at('benchPark',x0+u*j+u/2,v0-.55,z,(0,-1))if j%2 else h.at('planterBowl',x0+u*j+1,walk+.9,z)
 h.mark(x0,x0+L,walk,v1);b=h.g_.bounds;h.lot('path',(x0-1,x0+L+1,walk-1.6,walk));h.lot('parking',(b[0]+3.5,b[2]-3.5,4.2,walk-1.6),False);h.lot('drive',(b[0],b[2],walk,v1+5.5));pylon(h,b[0]*.55,2.2,[NAMES['mall'][k%5],nm[2],nm[3]],band)
 for x in np.arange(b[0]+5,b[2]-4,6.5):
  if abs(x-b[0]*.55)>2.5:
   if k%3==0:h.item('suburbs-'+['fanA','fanB','fanC'][int(R.integers(3))],x,2.,k=R.uniform(.8,1.))
   else:h.tree(x,2.,3.,['treePlane','treeZelkova','treeOak'])
  h.item(['shrubJuniper','grassBlue','flowerBedRed','shrubBall'][int(R.integers(4))],x+2.2,2.1,full=True,k=.9)
 homes(h,v1+6,MOOD[0])
 h.finish('gardenA')
def diner(h,k=0):
 """A long steel diner, doors on the front, booths along the windows, a counter at the back, a terrace beside it."""
 R=h.R;c=h.fit(21,12,-4,11)
 if not c:return
 x0,x1,v0,v1=c[0]-8.5,c[0]+8.5,c[1]-4,c[1]+4;z,lo=h.level(x0,x1,v0-1,v1,.3);col=['b8402f','2f7f86','d9a22e'][k%3];h.trim='c9ced0'
 h.room(x0,x1,v0,v1,z,lo,3.3,dict(f=[(.8,6.9,.95,2.5),(7.1,9.9,0,2.85),(10.1,16.2,.95,2.5)],l=[(1,7,.95,2.5)],r=[(1,4,.95,2.5)]),'sheet_t','d5d9da','f4ead2',floor='terrazzo',fcol='b9b0a4',lights=4)
 h.box(x0-.08,x1+.08,v0-.1,v0-.0,z+.6,z+.82,'paint_t',col);h.box(x0-.08,x1+.08,v0-.1,v0,z+2.62,z+2.8,'paint_t',col);h.flat(x0,x1,v0,v1,z+3.3,.7,.35,'d5d9da');h.box(c[0]-4.5,c[0]+4.5,v0-.75,v0-.55,z+3.65,z+5.,'paint_t',col);h.word(['STARLITE DINER','TWIN FORKS','SUNDAY PLATE'][k%3],c[0],v0-.76,z+4.3,(0,-1),8,.85,'fff3d0');s=h.steps(c[0],v0,z,3.2)
 for i in range(5):
  for e in(-1,1):
   if i<2 or e<2:x=c[0]+e*(2.9+i*1.9)if i<3 else None
   if x is not None and i<3:h.at('suburbs-booth',x,v0+1.35,z,(1,0),col);h.at('suburbs-pendant',x,v0+1.4,z+2.5)
 for i in range(5):h.at('suburbs-counter',c[0]-5+i*2.4,v1-2.4,z,(0,-1),col)
 h.at('suburbs-jukebox',x1-.8,v1-1.2,z,(-1,0));h.at('suburbs-board',c[0],v1-.35,z+1.6,(0,-1))
 for x,v in((x1+2.6,v0+1),(x1+2.6,v1-1.5),(x1+5.4,v0+2.4)):h.put('gardenTable',x,v,(0,1));h.put('parasolRound',x,v,tint=col)
 h.lot('patio',(x1,x1+7.5,v0-1,v1+1));h.mark(x0,x1,v0-s,v1);pylon(h,x0+1,1.8,[['STARLITE','TWIN FORKS','SUNDAY'][k%3],'OPEN ALL NIGHT'],col,hi=7)
 b=h.g_.bounds;h.lot('path',(c[0]-2,c[0]+2,-1,v0));h.lot('parking',(b[0]+3,b[2]-3,v1+2,min(b[3]-2,v1+22)),False);h.scatter(['suburbs-agave','grassBlue','shrubBall','flowerBedRed'],14,(b[0],b[2],0,v0));[h.item('suburbs-'+n,x,2.2,k=.9)for n,x in(('fanA',b[0]+4),('fanB',b[0]+6),('fanC',b[2]-4),('dateA',b[2]-8))];homes(h,v1+23,MOOD[0]);h.trees(5,4,['treeOlive','treePlane']);h.finish('gardenA')
def fuel(h,k=0):
 """A filling station: a wide flat canopy over the pumps, a small shop, a car wash arch."""
 R=h.R;c=h.fit(24,24,0,15)
 if not c:return
 col=['d9a22e','2f7f86','b8402f','5b8a4a'][k%4];x,v=c[0],c[1]-5;z,lo=h.level(x-9,x+9,v-4,v+4,0);H=z+4.7;h.flat(x-9,x+9,v-4,v+4,H,.2,.9,'f4f2ea');h.box(x-9.25,x+9.25,v-4.25,v+4.25,H+.3,H+.62,'paint_t',col,skip='t');h.word(['PELICAN FUEL','OPEN ROAD','RED KITE','GREEN MILE'][k%4],x,v-4.26,H+.46,(0,-1),6,.5,'f6f1e4')
 for a in(-5,5):
  for e in(-1,1):h.face([(x+a-1.2,v+e*2-.3,H-.02),(x+a+1.2,v+e*2-.3,H-.02),(x+a+1.2,v+e*2+.3,H-.02),(x+a-1.2,v+e*2+.3,H-.02)],(0,0,-1),near=False,col=GLOW,m=3)
  h.box(x+a-.16,x+a+.16,v-.16,v+.16,lo,H,'paint_t','e8e8e4',skip='t');h.box(x+a-.6,x+a+.6,v-3,v+3,lo,z+.17,'concrete_t','cfc7b8');h.mark(x+a-.6,x+a+.6,v-3,v+3)
  for e in(-1.8,1.8):h.at('suburbs-pump',x+a,v+e,z+.17,(1,0),col)
 for a,e in((-2.9,1),(7.2,-1)):p=h.P(x+a,v+R.uniform(-.5,.5))[None];S.cars(h.o,p,np.array([h.V*e]),h.G(p[:,0],p[:,1]),R,GA.CARS)
 i0,i1,j0,j1=x-9,x+5,c[1]+4,c[1]+11;zf,l2=h.level(i0,i1,j0,j1,.12);i=h.vol(i0,i1,j0,j1,l2,zf+3.5,'render_t','f1ece0');h.flat(i0,i1,j0,j1,zf+3.5,.6,.4,col)
 for t in(2,4.6,10.4,12.4):h.on(i,'f',t,zf+.05,'w-full','31363a',force=True,sx=.95)
 h.on(i,'f',7.5,zf,'d-double','31363a',far='31363a',force=True);h.word('SHOP',i0+7.5,j0-.06,zf+3.1,(0,-1),2,.45,col);h.at('suburbs-priceSign',x-10.5,2.4,h.g(x-10.5,2.4),(0,-1),col);h.mark(i0,i1,j0,j1);b=h.g_.bounds;h.lot('drive',(x-11.5,x+11.5,-1,j0));h.lot('drive',(x-13,x+13,j0,j1+5))
 for e in(-1,1):h.item('suburbs-fanB'if k%2==0 else'treeOlive',x+e*13.5,3,full=True,k=.9);h.scatter(['suburbs-agave','grassBlue','shrubBall'],6,(x+e*13-3,x+e*13+3,1,8))
 homes(h,j1+6,MOOD[0]);h.trees(7,4,['treePlane','treeOlive','treeDogwood']);h.scatter(['shrubBall','flowerBedYellow','grassTall'],16);h.finish('gardenA')
def school(h,k=0):
 """A hall with a bell tower, two rows of classrooms joined by a covered walk round an open yard."""
 R=h.R;b=h.g_.buffer(-1.5).bounds;W=min(b[2]-b[0],78);c=h.fit(W-2,40,0,24)
 if not c:return
 x0,x1=c[0]-(W-2)/2,c[0]+(W-2)/2;v0=c[1]-20+5;wall=['e9dcc4','c98f6c','d9cdbb'][k%3];rc=['8e6252','6b6460','8a4a38'][k%3];h.trim='f4f2ea';h.roofc=rc;z,lo=h.level(x0,x1,v0,v0+34,.14)
 hx0,hx1=c[0]-8,c[0]+8;h.room(hx0,hx1,v0,v0+13,z,lo,5.2,dict(f=[(1.2,4.6,.9,3.6),(6.4,9.6,0,3.1),(11.4,14.8,.9,3.6)],b=[(6.2,9.8,0,3.1)],l=[(2,5,1,3.6),(7.5,10.5,1,3.6)],r=[(2,5,1,3.6),(7.5,10.5,1,3.6)]),tint=wall,floor='woodPale',fcol='b08a5c',lights=4);h.gable(hx0,hx1,v0,v0+13,z+5.2,3.6,'v',ov=.7,wall='render_t',wtint=wall,rm='terracotta_t'if k%2==0 else None,vent='w-round');h.steps(c[0],v0,z,4);h.steps(c[0],v0+13,z,4,(0,1))
 h.word(['PALM STREET SCHOOL','OAK HILL SCHOOL','THE LANE SCHOOL'][k%3],c[0],v0-.06,z+4.2,(0,-1),11,.6,'6a4a34')
 for i in range(4):
  for e in(-1,1):h.at('benchPark',c[0]+e*3.4,v0+3+i*2.1,z,(0,1))
 h.at('suburbs-board',c[0]+5.5,v0+12.6,z+1.4,(0,-1));h.at('suburbs-desk',c[0]-5,v0+11.3,z,(0,-1))
 t=h.vol(hx0-4.2,hx0-.2,v0+1,v0+5,lo,z+10,'render_t',wall);h.hip(hx0-4.2,hx0-.2,v0+1,v0+5,z+10,2.6,ov=.5)
 for s in'flr':h.on(t,s,2,z+7.4,'w-arch',h.trim,force=True)
 for e in(-1,1): # class rooms
  a0,a1=(x0,hx0-7)if e<0 else(hx1+3,x1)
  if a1-a0<9:continue
  i=h.vol(a0,a1,v0+2,v0+9,lo,z+3.3,'render_t',wall);h.gable(a0,a1,v0+2,v0+9,z+3.3,1.9,'x',ov=.6);n=int((a1-a0)//3.1)
  for j in range(n):h.on(i,'f',(j+.5)*(a1-a0)/n,z+.9,'w-pair',force=True);h.on(i,'b',(j+.5)*(a1-a0)/n,z if j%3==1 else z+.9,'d-panel'if j%3==1 else'w-pair',['2f6f72','c0603a','d9a22e'][j%3]if j%3==1 else None,far=None,force=True)
  h.mark(a0,a1,v0+2,v0+9);q0,q1=(a1-7,a1)if e>0 else(a0,a0+7);i=h.vol(q0,q1,v0+13.5,v0+32,lo,z+3.3,'render_t',wall);h.gable(q0,q1,v0+13.5,v0+32,z+3.3,1.9,'v',ov=.6);h.mark(q0,q1,v0+13.5,v0+32)
  for j in range(6):
   for s in'lr':h.on(i,s,(j+.5)*18.5/6,z if j%3==1 and(s=='r')==(e<0)else z+.9,'d-panel'if j%3==1 and(s=='r')==(e<0)else'w-pair','c0603a'if j%3==1 else None,far='c0603a'if j%3==1 and(s=='r')==(e<0)else None,force=True)
  w0,w1=(a0+7,a0+9.6)if e<0 else(a1-9.6,a1-7);h.shed(w0,w1,v0+11,v0+32,z+2.7,.35,'l'if e<0 else'r',walls=False,ov=.15);o=w1-.15 if e<0 else w0+.15;h.posts([(o,v0+11.3+j*3.4)for j in range(7)],z-.3,3.,'square');h.lot('path',(w0,w1,v0+11,v0+32))
 h.shed(x0+7,x1-7,v0+9.2,v0+11.2,z+2.75,.3,'f',walls=False,ov=.1);h.posts([(x,v0+11.)for x in np.arange(x0+8,x1-7,3.6)if not hx0-.5<x<hx1+.5],z-.3,3.,'square');h.lot('path',(x0+7,x1-7,v0+9,v0+11.3));yd=(x0+9.6,x1-9.6,v0+13.2,v0+34);h.lot('court',yd)
 h.put('suburbs-hoop',yd[0]+1,v0+23,(1,0));h.put('suburbs-hoop',yd[1]-1,v0+23,(-1,0));h.put('flagPole',c[0]+10,v0-3);h.put('flagPole',c[0]+12,v0-3);h.lot('path',(c[0]-2.5,c[0]+2.5,-1,v0));h.p.r.append(list(yd))
 for x in np.arange(yd[0]+3,yd[1]-2,5.5):h.put('benchPark',x,yd[3]+.6,(0,-1))
 h.put('playSet',c[0]-3,yd[3]-3);h.put('bikeRack',c[0]-5,v0-2);h.put('bikeRack',c[0]-7.5,v0-2);h.put('bus',c[0]+15,1.5,(1,0),tint='d9a22e')if 0 else None;B=h.g_.bounds
 if B[3]-yd[3]>12:h.put('sandPit',c[0]+9,yd[3]+5);h.put('playSwing',c[0]-9,yd[3]+6);[h.put('suburbs-vegBed',c[0]-18+i*3,yd[3]+4)for i in range(3)]
 h.trees(16,6,['treeOak','treePlane','treeZelkova']if k else['treeOak','treeOlive']);h.scatter(['shrubBall','flowerBedYellow','flowerBedRed','grassTall'],26,(B[0],B[2],0,v0+2));h.edge('chain',1.5,[(c[0],0,4),(B[2],v0+24,5),(B[0],v0+24,5)]);h.finish('gardenA')
def field(h,k=0):
 """A sports field with goals, a running edge and stands."""
 b=h.g_.buffer(-3).bounds;L=min(b[2]-b[0]-4,86);D=min(b[3]-b[1]-9,44);c=h.fit(L,D,0,h.D_/2+2)
 if not c:return
 x0,x1,v0,v1=c[0]-L/2,c[0]+L/2,c[1]-D/2,c[1]+D/2;h.lot('gardenB',(x0+2,x1-2,v0+2,v1-2));h.lot('court',(x0,x1,v0,v1))
 def line(a,b_):
  q=np.array([a,b_],float);d=(q[1]-q[0]);N=max(1,int(np.hypot(*d)//5));e=np.array([-d[1],d[0]])/np.hypot(*d)*.06
  for i in range(N):u,w=q[0]+d*i/N,q[0]+d*(i+1)/N;P=[(u[0]-e[0],u[1]-e[1]),(w[0]-e[0],w[1]-e[1]),(w[0]+e[0],w[1]+e[1]),(u[0]+e[0],u[1]+e[1])];h.face([(x,v,float(h.g(x,v))+.035)for x,v in P],(0,0,1),'lineW','ffffff',base=False)
 a0,a1,w0,w1=x0+4,x1-4,v0+4,v1-4
 for p,q in(((a0,w0),(a1,w0)),((a0,w1),(a1,w1)),((a0,w0),(a0,w1)),((a1,w0),(a1,w1)),((c[0],w0),(c[0],w1))):line(p,q)
 t=np.linspace(0,2*np.pi,17);[line((c[0]+6*np.cos(a),c[1]+6*np.sin(a)),(c[0]+6*np.cos(b_),c[1]+6*np.sin(b_)))for a,b_ in zip(t[:-1],t[1:])]
 for e,x in((1,a0),(-1,a1)):h.put('suburbs-goal',x,c[1],(e,0));[line((x,c[1]+s*9),(x+e*8,c[1]+s*9))for s in(-1,1)];line((x+e*8,c[1]-9),(x+e*8,c[1]+9))
 for i in range(3):h.put('suburbs-bleacher',c[0]-8+i*8,v0-1.8,(0,1))
 for x in(x0+3,x1-3):
  for v in(v0-.8,v1+.8):h.put('lampRoad',x,v,(0,1 if v<c[1]else-1),k=1.1)
 B=h.g_.bounds;h.trees(14,5,['treePlane','treeOak'],edge=1.);h.edge('chain',1.8,[(0,0,4),(B[2],c[1],3)]);h.finish('gardenA')
def church(h,k=0,small=False):
 """A nave with pews and a tower beside the door; you can walk in. Yard with old trees and stones."""
 R=h.R;w,d=(8.4,15)if small else(10.4,22);c=h.fit(w+7,d+5,0,d/2+9)
 if not c:return
 stone=k%2==1;mat,wall=('stone_t',['cbbfa8','b9ae9a'][k//2%2])if stone else('render_t',['f3ead9','ecdcc0'][k//2%2]);h.trim='f4f2ea'if not stone else'd8cfbd';h.roofc=['8e6252','4d5358','7a5a48','5b6066'][k%4];h.roofm='terracotta_t'if k%4==0 else'roofTile_t';x0,x1=c[0]-w/2+1.8,c[0]+w/2+1.8;v0=c[1]-d/2+1;v1=v0+d;z,lo=h.level(x0-4,x1,v0,v1,.3);hi=4.8 if small else 6.2
 m=w/2;side=[(a-.65,a+.65,1.3,hi-1.1)for a in np.arange(2.8,d-1.8,3.3)];h.room(x0,x1,v0,v1,z,lo,hi,dict(f=[(m-1.4,m+1.4,0,3.2)],l=side,r=side,b=[(m-1,m+1,2,hi-1)]),mat,wall,'f1e8d6',floor='woodDark',fcol='6f5540',lights=2,th=.45);r=w/2*(.95 if stone else .7);h.gable(x0,x1,v0,v1,z+hi,r,'v',ov=.5,gv=.25,wall=mat,wtint=wall,vent='w-round',band=False);sx=(x0+x1)/2;s=h.steps(sx,v0,z,3.6);homes(h,v1+4,MOOD[0])
 for i in range(int((d-7)//1.5)):
  for e in(-1,1):h.at('suburbs-pew',sx+e*(w/4+.15),v0+3+i*1.5,z,(0,-1),k=1. if not small else .8)
 h.at('suburbs-counter',sx,v1-2.2,z,(0,-1),'8a6a4a');h.box(sx-3,sx+3,v1-3.4,v1-.5,z,z+.22,'woodDark','ffffff',col='6f5540')
 for v in np.arange(v0+4,v1-2,4):h.at('suburbs-pendant',sx,v,z+hi-.9)
 tw=3.9 if not small else 3.;tx=x0-tw+.2;H=z+(13.5 if not small else 9);t=h.vol(tx,tx+tw,v0+.5,v0+.5+tw,lo,H,mat,wall)
 for q in'fblr':h.on(t,q,tw/2,H-2.9,'w-arch','4e4238',force=True,sx=1.1)
 h.on(t,'f',tw/2,z,'d-arch','6a4a34',far='4e3a2c',force=True);h.on(t,'f',tw/2,z+5.2,'w-round',force=True)
 if k%3==0:h.hip(tx,tx+tw,v0+.5,v0+.5+tw,H,1.3,ov=.45)
 else:h.hip(tx,tx+tw,v0+.5,v0+.5+tw,H,5.5 if not small else 4,ov=.35)
 h.mark(tx,tx+tw,v0+.5,v0+.5+tw);p=h.P(tx+tw/2,v0+.5+tw/2);h.o.put('suburbs-cock',p[0],p[1],H+(1.3 if k%3==0 else 5.5 if not small else 4),0.,tint='d9b25a');h.lot('patio',(sx-2,sx+2,-1,v0));h.lot('patio',(tx-1,x1+1,v0-2.2,v0))
 B=h.g_.bounds
 for i in range(16):
  q=h.p.spot(1,1.6,(x1+1.5,B[2],v0,B[3]),turn=False)
  if q:s_=R.uniform(.6,1.05);zz=float(h.g(q[0],q[1]));h.box(q[0]-.32,q[0]+.32,q[1]-.07,q[1]+.07,zz-.2,zz+s_,'stone_t','a8a294')
 h.trees(9,6,['treeOak','treeCherryGreen','pine']if stone else['treeOlive','treeOak']);[h.item('suburbs-cypressA',tx-2-i*2.4,v0+3,k=R.uniform(.8,1))for i in range(3)];benches(h,[(sx-3.2,v0-3,(1,0)),(sx+3.2,v0-3,(-1,0))]);h.scatter(['flowerRose','shrubBall','flowerBedWhite','grassTall'],18);h.edge('wall_stone'if stone else'hedge',.9,[(sx,0,2.2)]);h.finish('gardenA')
def barn(h,x,v,w=10,d=17,tint='8c3f32',face=0,fill=True):
 """A timber barn, open at both ends. (x, v) is its middle."""
 R=h.R;along=face%2==0;x0,x1,v0,v1=(x-w/2,x+w/2,v-d/2,v+d/2)if along else(x-d/2,x+d/2,v-w/2,v+w/2);z,lo=h.level(x0,x1,v0,v1,.06);e=[(w/2-2.3,w/2+2.3,0,3.9)];win=[(a-.7,a+.7,1.5,2.6)for a in np.arange(3,d-2,3.6)];h.trim='f4f2ea';h.room(x0,x1,v0,v1,z,lo,4.4,dict(f=e,b=e,l=win,r=win)if along else dict(l=e,r=e,f=win,b=win),'clap_t',tint,'8a6a4c',floor='woodGrey',fcol='8f8676',ceil=False,lights=0,th=.2);h.roofm='sheet_t';h.roofc='7a7f80';h.gable(x0,x1,v0,v1,z+4.4,w/2*.85,'v'if along else'x',ov=.6,gv=.5,wall='clap_t',wtint=tint)
 q=lambda a,b:(x+a,v+b)if along else(x+b,v+a)
 for i in np.arange(-d/2+2.,d/2-1,3.4):
  a,b=q(-w/2+.3,i),q(w/2-.3,i);h.beam((*a,z+4.3),(*b,z+4.3),.2,.28,'woodDark','ffffff',True);p=h.P(*q(0,i));h.o.put('suburbs-pendant',p[0],p[1],z+4.1,0.)
 if fill:
  for i,(n,a,b)in enumerate((('hayStack',-3,-4),('hayStack',-3.1,-1.6),('hayStack',-3.1,1.4),('hayRound',3.1,-5),('hayRound',3.2,-3),('woodpile',3.6,1),('cart',2.6,4.6),('trough',-3.4,5))):n_=q(a,b);h.at('suburbs-'+n,*n_,z,(1,0)if along else(0,1))
 h.lot('drive',(x-w/2+.5,x+w/2-.5,v0-5,v0)if along else(x0-5,x0,v-w/2+.5,v+w/2-.5));h.lot('drive',(x-w/2+.5,x+w/2-.5,v1,v1+5)if along else(x1,x1+5,v-w/2+.5,v+w/2-.5))
def skate(h,k=0):
 """A raised bowl: you ride up the bank outside and drop into the dry basin. Low walls, a box and rails beside it."""
 L=min(h.W_-10,40);D=min(h.D_-16,24);c=h.fit(L,D,0,22)
 if not c:return
 z,lo=h.level(c[0]-L/2,c[0]+L/2,c[1]-D/2,c[1]+D/2,.06);H=1.7;r=2.3;rim=1.5;bank=3.2;col=('concrete_t','cfc9bd');n=28
 def ring(dx,y):
  """A round-cornered rectangle, dx metres inside the outer foot."""
  a=L/2-dx;b=D/2-dx;q=max(.8,min(7-dx*.45,b-.1));o=[]
  for sx,sy,t0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
   for t in np.linspace(t0,t0+90,n//4):o.append((c[0]+sx*(a-q)+q*np.cos(np.radians(t)),c[1]+sy*(b-q)+q*np.sin(np.radians(t)),y))
  return o
 T=[ring(0,lo+.3),ring(.0,z),ring(bank,z+H),ring(bank+rim,z+H)]+[ring(bank+rim+r*np.sin(t),z+H-(H-.04)*(1-np.cos(t))if t<1.57 else z+.04)for t in np.linspace(.25,np.pi/2,6)]
 for a,b in zip(T[:-1],T[1:]):
  for i in range(len(a)):j=(i+1)%len(a);P=[a[i],a[j],b[j],b[i]];m=np.mean(P,axis=0);d=np.array([m[0]-c[0],m[1]-c[1],0]);N=np.cross(np.subtract(P[1],P[0]),np.subtract(P[3],P[0]));h.face(P,(N*(1 if N[2]>=0 else-1)+np.array([0,0,1e-4]))if abs(N[2])>1e-6 else d,*col)
 h.face(T[-1],(0,0,1),*col);e=T[3]
 for i in range(len(e)):h.beam(e[i],e[(i+1)%len(e)],.08,.08,'alu','ffffff')
 h.mark(c[0]-L/2,c[0]+L/2,c[1]-D/2,c[1]+D/2);zz=z+.04;h.box(c[0]-3,c[0]+3,c[1]-1,c[1]+1,zz,zz+.55,'concrete_t','c0603a')
 for s in(-1,1):h.face([(c[0]+s*3,c[1]-1,zz+.55),(c[0]+s*3,c[1]+1,zz+.55),(c[0]+s*5.2,c[1]+1,zz),(c[0]+s*5.2,c[1]-1,zz)],(s*.3,0,1),*col)
 x=c[0]-L/2+4;v=c[1]-D/2-3.2
 if v>2:
  g=float(h.g(x,v))
  for i in range(3):X=x+3+i*9;g=float(h.g([X-2,X+2],[v,v]).max());h.box(X-2,X+2,v-.35,v+.35,g-.4,g+[.35,.5,.45][i],*col);h.beam((X+3,v,g+.55),(X+6,v,g+.55),.06,.06,'alu','ffffff',True);[h.box(X+q-.03,X+q+.03,v-.03,v+.03,g-.2,g+.55,'alu','ffffff',base=False)for q in(3.3,5.7)]
 h.lot('path',(c[0]-L/2-1,c[0]+L/2+1,c[1]-D/2-5.5,c[1]-D/2));w_=c[1]-D/2-.7;h.box(c[0]-3.4,c[0]+3.4,w_-.15,w_+.15,lo,z+1.1,'render_t','2f6f72');h.word('THE DRY BASIN',c[0],w_-.16,z+.62,(0,-1),6,.6,'f6f1e4');h.mark(c[0]-3.4,c[0]+3.4,w_-.15,w_+.15);B=h.g_.bounds
 for s in(-1,1):h.put('lampRoad',c[0]+s*(L/2+1.4),c[1],(-s,0));h.put('suburbs-bleacher',c[0]+s*(L/2+2.2),c[1]-6,(-s,0))if B[2]-c[0]-L/2>5 else None
 benches(h,[(c[0]+i*7,1.6,(0,1))for i in(-2,-1,0,1,2)]);homes(h,c[1]+D/2+3,MOOD[0]);h.trees(9,5,['treePlane','treeOak','treeOlive']);h.scatter(['grassTall','grassBlue','shrubBall','suburbs-agave'],22);h.finish('gardenA')
def pool(h,k=0):
 """A public pool on a raised deck, a long low changing house with an open hall through its middle, parasols and palms."""
 c=h.fit(min(h.W_-6,44),min(h.D_-6,38),0,24)
 if not c:return
 R=h.R;Wd=min(h.W_-6,44);x0,x1=c[0]-Wd/2,c[0]+Wd/2;v0=c[1]-min(h.D_-6,38)/2;z,lo=h.level(x0,x1,v0,v0+36,.1);col='2f7f86';hx=c[0];h.trim='f4f2ea'
 for a,b in((x0,hx-3),(hx+3,x1)):
  i=h.vol(a,b,v0,v0+6,lo,z+3.1,'render_t','f3efe4');h.mark(a,b,v0,v0+6);n=int((b-a)//2.6)
  for j in range(n):h.on(i,'f',(j+.5)*(b-a)/n,z+2.,'w-strip',force=True,sx=.7);h.on(i,'b',(j+.5)*(b-a)/n,z,'d-panel',[col,'c0603a','d9a22e'][j%3],far=col,force=True)
 h.flat(x0,x1,v0,v0+6,z+3.1,1.1,.3);h.face([(hx-3,v0-1,z),(hx+3,v0-1,z),(hx+3,v0+6,z),(hx-3,v0+6,z)],(0,0,1),'terrazzo','ffffff',col='c9c0b0');h.box(hx-3,hx+3,v0-1,v0-.9,lo,z,'concrete_t','cfc7b8');h.box(hx-4,hx+4,v0-1.05,v0-.9,z+3.15,z+4.3,'paint_t',col);h.word('CITY SWIM',hx,v0-1.06,z+3.75,(0,-1),6,.8,'f6f1e4');h.steps(hx,v0-1,z,5);h.at('suburbs-counter',hx-2.2,v0+3,z,(1,0),col);h.at('benchPark',hx+2.3,v0+3,z,(-1,0));h.face([(hx-1,v0+2.7,z+3.05),(hx+1,v0+2.7,z+3.05),(hx+1,v0+3.2,z+3.05),(hx-1,v0+3.2,z+3.05)],(0,0,-1),near=False,col=GLOW,m=3)
 P0,P1,q0,q1=hx-12.5,hx+12.5,v0+11,v0+23;top=z+.02;E=v0+min(h.D_-7,32)
 for a,b,d,e in((x0,x1,v0+6,q0),(x0,x1,q1,E),(x0,P0,q0,q1),(P1,x1,q0,q1)):h.box(a,b,d,e,lo,top,'concrete_t','e3dac8')
 h.face([(P0,q0,top-.16),(P1,q0,top-.16),(P1,q1,top-.16),(P0,q1,top-.16)],(0,0,1),'poolBlue','ffffff',col='3fa9bd',m=1)
 for a,b,d,e,nn in((P0,P1,q0,q0,(0,1)),(P0,P1,q1,q1,(0,-1)),(P0,P0,q0,q1,(1,0)),(P1,P1,q0,q1,(-1,0))):h.face([(a,d,top-.3),(b,e,top-.3),(b,e,top),(a,d,top)],nn,'paint_t','f4f2ea')
 for i in range(1,5):h.beam((P0,q0+i*12/5,top-.12),(P1,q0+i*12/5,top-.12),.09,.05,'paint_t',['c0603a','f4f2ea'][i%2])
 h.mark(x0,x1,v0+6,E);b_=[h.at('gardenLounger',x0+2+i*2.,E-2.4,top,(0,-1))for i in range(int((Wd-3)//2))if i%5!=4];[h.at('parasolRound',x0+2+i*2.,E-2.6,top,tint=[col,'d9a22e','c0603a','f4f2ea'][i//5%4])for i in range(4,int((Wd-3)//2),5)]
 for i in range(5):h.box(P0-1.4,P0-.7,q0+.9+i*2.4,q0+1.5+i*2.4,top,top+.5,'paint_t','f4f2ea')
 for e in(-1,1):
  for i in range(3):h.item('suburbs-'+['fanA','dateA','fanC'][i],c[0]+e*(Wd/2+1.5),v0+9+i*9,k=R.uniform(.8,1))
 h.at('suburbs-poolRound',P1+3.2,q0+4,top-.35);h.lot('path',(hx-3,hx+3,-1,v0-1));h.put('bikeRack',hx-6,v0-2.2);h.put('bikeRack',hx+6,v0-2.2);homes(h,E+1.5,MOOD[0]);h.trees(8,4,['treeOlive','treeDogwood']);h.scatter(['suburbs-agave','grassBlue','flowerBedYellow'],14,(h.g_.bounds[0],h.g_.bounds[2],0,v0));h.edge('board_fence',1.5,sides='blr',tint='d8c9b0');h.finish('gardenA')
def busloop(h,k=0):
 """A sheltered loop: a long winged roof on an island, buses on both sides, a kiosk and a clock."""
 c=h.fit(min(h.W_-4,58),min(h.D_-4,26),0,15)
 if not c:return
 L=min(h.W_-4,58);D=min(h.D_-4,26);x0,x1=c[0]-L/2,c[0]+L/2;v=c[1];a0,a1=x0+8,x1-8;z,lo=h.level(a0,a1,v-2.5,v+2.5,.16);h.trim='f4f2ea';h.box(a0,a1,v-2.5,v+2.5,lo,z,'concrete_t','cfc7b8');h.mark(a0,a1,v-2.5,v+2.5);H=z+3.3
 for e in(-1,1):h.plane([(a0+2,v,H),(a1-2,v,H),(a1-2,v+e*3.6,H+1.),(a0+2,v+e*3.6,H+1.)],'sheet_t','d5d9da',.14)
 for x in np.arange(a0+4,a1-3,5.5):h.box(x-.14,x+.14,v-.14,v+.14,z,H,'paint_t','2f6f72',skip='t');[h.beam((x,v,H-.9),(x,v+e*2.8,H+.62),.1,.14,'paint_t','2f6f72')for e in(-1,1)];h.at('benchPark',x+2.7,v-.5,z,(0,-1));h.at('benchPark',x+2.7,v+.5,z,(0,1))
 for x in np.arange(a0+6.7,a1-4,11):h.face([(x-.8,v-.15,H-.0),(x+.8,v-.15,H),(x+.8,v+.15,H),(x-.8,v+.15,H)],(0,0,-1),near=False,col=GLOW,m=3)
 i=h.vol(a1-2.6,a1-.3,v-1.5,v+1.5,lo,z+2.8,'render_t','d9a22e');h.flat(a1-2.6,a1-.3,v-1.5,v+1.5,z+2.8,.4,.2);h.on(i,'f',1.15,z+.9,'w-slide',force=True);h.on(i,'b',1.15,z,'d-panel','31363a',force=True);h.word('TICKETS & TEA',a1-1.45,v-1.56,z+2.45,(0,-1),2,.28,'31363a');p=(a0+.9,v);h.box(p[0]-.12,p[0]+.12,v-.12,v+.12,z,z+4.4,'paint_t','2f6f72');h.box(p[0]-.55,p[0]+.55,v-.2,v+.2,z+3.5,z+4.6,'paint_t','f4f2ea',under=True);[h.word('10 10',p[0],v+e*.21,z+4.05,(0,e),.8,.3,'31363a')for e in(-1,1)]
 h.lot('drive',(x0,x1,v-D/2,v+D/2))
 for x,e in((c[0]-9,-1),(c[0]+8,-1),(c[0]+2,1)):q=h.P(x,v+e*5.);h.o.put('bus',q[0],q[1],float(h.g(x,v+e*5.)),h.facing(-e,0),tint=['2f6f72','c0603a','f0e6d2'][int(x)%3]);h.p.r.append([x-6,x+6,v+e*5-1.5,v+e*5+1.5])
 B=h.g_.bounds;s=h.fit(16,9,0,B[3]-7)
 if s:h.sub(s[0],s[1]-4.5,15,8.5,'modern','palm');h.lot('path',(B[0],B[2],s[1]-7,s[1]-4.5))
 for x in np.arange(B[0]+3,B[2]-2,7):h.tree(x,B[1]+1.,3.,['treePlane','treeZelkova'])if x<x0+4 or x>x1-4 or B[1]+1<v-D/2-.5 else None
 homes(h,s[1]+6 if s else v+D/2+3,MOOD[0]);h.trees(10,4,['treePlane','treeOlive']);h.scatter(['grassBlue','shrubBall','grassTall','flowerBedYellow'],24);h.finish('gardenA')
def pocket(h,k=0):
 """A small park with a pavilion, play things and paths."""
 B=h.g_.bounds;c=h.fit(8,8,0,h.D_/2);z,lo=h.level(c[0]-4,c[0]+4,c[1]-4,c[1]+4,.25);h.box(c[0]-3.6,c[0]+3.6,c[1]-3.6,c[1]+3.6,lo,z,'stone_t','c9bda6');h.mark(c[0]-3.6,c[0]+3.6,c[1]-3.6,c[1]+3.6);h.trim='f4f2ea';h.posts([(c[0]+a,c[1]+b)for a in(-3.2,0,3.2)for b in(-3.2,3.2)],z,2.9,'square');h.hip(c[0]-3.4,c[0]+3.4,c[1]-3.4,c[1]+3.4,z+2.9,2.,ov=.5);h.at('gardenTable',c[0]-1.4,c[1],z);h.at('gardenTable',c[0]+1.4,c[1],z);h.steps(c[0],c[1]-3.6,z,2.4);h.steps(c[0],c[1]+3.6,z,2.4,(0,1));h.lot('path',(c[0]-1.2,c[0]+1.2,B[1]-1,B[3]+1));h.lot('path',(B[0]-1,B[2]+1,c[1]-1,c[1]+1))
 for n,x,v in(('playSet',-14,8),('playSwing',-14,-6),('sandPit',12,8)):
  q=h.fit(5,4,c[0]+x,c[1]+v)
  if q:h.put(n,*q)
 q=h.fit(13,9,c[0]+14,c[1]-8)
 if q:h.lot('court',(q[0]-6,q[0]+6,q[1]-4,q[1]+4));h.put('suburbs-hoop',q[0]-5.4,q[1],(1,0));h.put('suburbs-hoop',q[0]+5.4,q[1],(-1,0))
 benches(h,[(c[0]+e*2,c[1]+s*9,(-e,0))for e in(-1,1)for s in(-1,1)]);h.trees(16,6,[['treeOak'],['treePlane'],['treeZelkova','treeOak']][k%3]);h.scatter(['flowerBedMeadow','shrubBall','flowerHydrangea','grassTall'],30);h.edge('hedge',.7,[(c[0],B[1],3),(c[0],B[3],3),(B[0],c[1],3),(B[2],c[1],3)]);h.finish('gardenA')
def heart(h,parts,mood='farm'):
 """The middle of a village, put together from parts; each finds its own room on the crooked block."""
 R=h.R;B=h.g_.bounds;cx,cv=h.g_.centroid.coords[0];P=parts.split();h.trim='f4f2ea';doors=[]
 def front(w,d,x,v):
  q=h.fit(w,d,x,v,edge=1.)
  return q
 for p in P:
  if p=='inn':
   q=front(20,14,cx,B[3])
   if q:
    s=h.sub(q[0],q[1]-3,17,9.5,'plaster',mood,wallcol='f0dfc0');h.word(['THE PLOUGH','THE OLD GATE','THE HARE','THE LANTERN'][int(R.integers(4))],q[0]-1,q[1]-3.1,s.z+2.62,(0,-1),4.6,.4,'4a3a2c');h.lot('patio',(q[0]-9,q[0]+9,q[1]-7,q[1]-3))
    for x in(-6,-3,3.4,6.4):h.put('gardenTable',q[0]+x,q[1]-5,(0,1));x in(-6,3.4)and h.put('parasolSquare',q[0]+x,q[1]-5,tint='c8b48a')
  elif p=='pond':
   q=front(20,16,cx,cv)
   if q:
    t,z,lo=water(h,q[0],q[1],7.6,5.6);h.p.r[-1]=[q[0]-10,q[0]+10,q[1]-8,q[1]+8];h.deck(q[0]-1.1,q[0]+1.1,q[1]-9,q[1]-2.5,t+.12);h.rails(q[0]-1.05,q[1]-8.5,q[0]-1.05,q[1]-2.6,t+.12);h.at('suburbs-rowboat',q[0]+3,q[1]+.5,z,(1,.4));[h.item('grassTall',q[0]+8.9*np.cos(a),q[1]+6.9*np.sin(a),full=True,k=1.1)for a in np.arange(.3,6.2,.55)if abs(np.cos(a))>.25];benches(h,[(q[0]-5,q[1]-8.3,(0,1)),(q[0]+5,q[1]-8.3,(0,1))]);h.tree(q[0]-9.3,q[1]+7,5,['treeBirch','treeOak'])
  elif p=='mill':
   q=front(30,20,cx,cv)
   if q:
    t,z,lo=water(h,q[0]+5,q[1],9.,7.);h.p.r[-1]=[q[0]-15,q[0]+15,q[1]-10,q[1]+10];s=h.sub(q[0]-9.5,q[1]-5,10,7,'stonehouse',mood);h.deck(q[0]-4.8,q[0]+2.2,q[1]-6.6,q[1]-3.4,t+.15);h.rails(q[0]-4.7,q[1]-3.45,q[0]+2.2,q[1]-3.45,t+.15);h.at('gardenTable',q[0]-1,q[1]-5.2,t+.15);h.at('suburbs-wheel',q[0]-3.9,q[1]+.6,t+1.5,(1,0));h.beam((q[0]-5.5,q[1]+.6,t+1.5),(q[0]-3.2,q[1]+.6,t+1.5),.2,.2,'woodDark','ffffff',True);h.at('suburbs-rowboat',q[0]+7,q[1]-2,z,(.5,1));h.deck(q[0]+9,q[0]+10.6,q[1]-9,q[1]-4,t+.12);[h.item('grassTall',q[0]+5+10.2*np.cos(a),q[1]+8.2*np.sin(a),full=True,k=1.15)for a in np.arange(-.9,2.4,.4)]
  elif p=='barn':
   q=front(13,27,B[2]-9,cv)or front(13,20,cx,cv)
   if q:barn(h,q[0],q[1],10,16,['8c3f32','5a4a3c','6b6f62'][int(R.integers(3))]);h.lot('drive',(q[0]-6,q[0]+6,q[1]-13,q[1]-8))
  elif p=='chapel':
   q=front(13,19,B[0]+8,cv)
   if q:
    w,d=7,13;x0,x1=q[0]-2,q[0]+5;v0=q[1]-6.;st=R.random()<.6;mat,wl=('stone_t','cbbfa8')if st else('render_t','f3ead9');z,lo=h.level(x0-3,x1,v0,v0+d,.25);sd=[(a-.5,a+.5,1.2,3.3)for a in(3,6,9)];h.roofm='roofTile_t';h.roofc='4d5358';h.room(x0,x1,v0,v0+d,z,lo,4.2,dict(f=[(2.1,4.9,0,2.95)],l=sd,r=sd),mat,wl,'f1e8d6',floor='woodDark',fcol='6f5540',lights=2,th=.4);h.gable(x0,x1,v0,v0+d,z+4.2,3.6,'v',ov=.35,gv=.2,wall=mat,wtint=wl,band=False,vent='w-round');t=h.vol(x0-2.9,x0+.1,v0+.4,v0+3.4,lo,z+8.5,mat,wl);h.hip(x0-2.9,x0+.1,v0+.4,v0+3.4,z+8.5,3.8,ov=.3);h.mark(x0-2.9,x0,v0+.4,v0+3.4);[h.on(t,a,1.5,z+6.,'w-arch','4e4238',force=True)for a in'fblr'];[h.at('suburbs-pew',q[0]+1.5+e*1.75,v0+3.2+i*1.5,z,(0,-1),k=.8)for i in range(5)for e in(-1,1)];h.at('suburbs-counter',q[0]+1.5,v0+d-1.6,z,(0,-1),'8a6a4a',k=.9);h.steps(q[0]+1.5,v0,z,3.);h.lot('patio',(q[0]+.3,q[0]+2.7,B[1],v0))
  elif p=='hall': # an open market hall on posts
   q=front(15,10,cx,cv)
   if q:
    x,v=q;z,lo=h.level(x-6.5,x+6.5,v-4,v+4,.2);h.box(x-6.5,x+6.5,v-4,v+4,lo,z,'stone_t','c9bda6');h.mark(x-6.5,x+6.5,v-4,v+4);h.posts([(x+a,v+b)for a in(-6,-2,2,6)for b in(-3.5,3.5)],z,3.,'log');h.roofm='roofTile_t';h.roofc='8f5a42';h.hip(x-6.4,x+6.4,v-3.9,v+3.9,z+3.,3.,ov=.7);[h.beam((x-6.3,v+b,z+2.9),(x+6.3,v+b,z+2.9),.2,.24,'woodDark','ffffff',True)for b in(-3.5,3.5)];st=[n for n in h.o.K.names if n.startswith('stall')and len(n)<9][:4]
    for i,a in enumerate((-4,0,4)):h.at(st[i%len(st)]if st else'suburbs-counter',x+a,v+.6,z,(0,-1))
    h.steps(x,v-4,z,8)
  elif p in('well','memorial','oak','finger'):
   q=front(8,8,cx,cv-6)
   if q:
    h.lot('plaza',Pt(*q).buffer(3.8))
    if p=='oak':h.tree(q[0],q[1],9.5,['treeOld','treeOak']);[h.put('benchPark',q[0]+2.6*np.cos(a),q[1]+2.6*np.sin(a),(np.cos(a),np.sin(a)))for a in(0,2.1,4.2)]
    else:h.put('suburbs-'+p,*q);[h.put('benchPark',q[0]+e*3,q[1],(-e,0))for e in(-1,1)];[h.item('flowerBedRed',q[0]+2.2*np.cos(a),q[1]+2.2*np.sin(a),full=True,k=.7)for a in(.8,2.3,3.9,5.5)]
  elif p=='shops':
   q=front(20,10,cx,B[1]+8)or front(14,9,cx,cv)
   if q:
    s=h.sub(q[0],q[1]-3.,18,7,'rowhouses',mood);n=['VILLAGE STORE','POST & TEA','BUTCHER','BAKER','SEED & TOOL','WOOL SHOP'];R.shuffle(n);h.lot('patio',(q[0]-9,q[0]+9,q[1]-5.4,q[1]-3))
    for i in range(3):a=-9+(i+.5)*6;h.word(n[i],q[0]+a,q[1]-3.1,s.z+2.5,(0,-1),3.4,.34,['7a3b30','2f5a46','3d5a73'][i]);h.put('planterBowl',q[0]+a+2.,q[1]-3.8)
  elif p=='yard':
   q=front(18,14,B[0]+10,B[3]-8)
   if q:
    h.lot('drive',(q[0]-8,q[0]+8,q[1]-6,q[1]+6))
    for n,a,b in(('tractor',-3,1),('hayRound',5,4),('hayRound',5,2),('hayStack',2.5,4.5),('trough',-6,-3.5),('coop',6,-3.5),('cart',0,-3.5)):h.put('suburbs-'+n,q[0]+a,q[1]+b,(1,0))
    for i in range(5):h.put('suburbs-paddock',q[0]-7.5+i*3+1.5,q[1]+6.6,(0,1))
  elif p=='orchard':
   for r in range(5):
    for a in range(6):
     x,v=B[0]+5+a*5.2,B[3]-4-r*5
     if h.p.free([x],[v],2,2,.6,.6)[0]:h.tree(x,v,2.5,['treeOlive','treeCherryGreen']);h.p.r.append([x-1,x+1,v-1,v+1])
   q=h.p.spot(3,1.4,(B[0],B[2],cv,B[3]));q and h.put('suburbs-beehives',q[0],q[1])
 n=0;hub=next((q for q in h.ground if q[0]=='plaza'),None);hc=hub[1].centroid.coords[0]if hub else(cx,cv)
 for x,v,f in((B[0]+8,B[3]-8,0),(B[2]-8,B[3]-8,0),(B[0]+6,cv+8,1),(B[2]-6,cv+8,3),(cx+8,B[3]-8,0),(cx-12,B[3]-8,0),(B[0]+6,cv-14,1),(B[2]-6,cv-14,3),(B[0]+6,cv+24,1),(B[2]-6,cv+24,3)):
  a=f%2==1;q=h.fit(13 if a else 15,15 if a else 13,x,v,edge=1.,pad=.5)
  if not q or np.hypot(q[0]-x,q[1]-v)>15:
   if q:h.p.r.pop()
   continue
  nx,nv=turn(f);fx,fv=q[0]+nx*3.5,q[1]+nv*3.5;h.sub(fx,fv,13,8.5,['stonehouse','plaster','stonehouse','bungalow','tudor','tiny','farmhouse'][n%7],mood,face=f);n+=1;h.lot('patio',box(min(fx,fx+nx*4)-.6,min(fv,fv+nv*4)-.6,max(fx,fx+nx*4)+.6,max(fv,fv+nv*4)+.6))
  for e in(-4.5,-3,3,4.5):h.item(GA.BED['farm'][int(R.integers(6))],fx+nx*.9+nv*e,fv+nv*.9+nx*e,full=True,k=.8)
  h.lot('patio',LS([(fx+nx*4,fv+nv*4),hc]).buffer(.7))
 h.lot('patio',LS([(cx,B[1]),hc]).buffer(1.1))
 q=h.p.spot(.8,.8,(cx-20,cx+20,B[1],B[1]+6),30);q and h.put('suburbs-finger',q[0],q[1]);q=h.p.spot(.5,.5,(cx-15,cx+15,B[1],cv),30);q and h.put('lampIron',q[0],q[1])
 benches(h,[(q[0],q[1],(0,-1))for q in[h.p.spot(2,1,(B[0],B[2],B[1],cv),turn=False)for _ in range(4)]if q]);h.trees(13,6,['treeOak','treeCherryGreen','treeBirch']);h.scatter(['flowerBedMeadow','shrubLoose','flowerRose','grassTall'],34);h.scatter(['grassTuft','grassGreen'],60,k=(.5,1.1),w=.5);h.edge('wall_stone'if R.random()<.6 else'hedge',.85,[(cx,B[1],9),(B[0],cv,6),(B[2],cv,6),(cx,B[3],5)]);h.finish('gardenC')
# where they are: plan point in the block, what, options
PLACES=[(1197,-2941,'mall',0),(927,-3037,'diner',0),(1005,-3049,'fuel',0),(-1557,-2747,'school',0),(-1488,-2754,'field',0),(121,-3812,'pool',0),(140,-3754,'skate',0),(-4915,-1764,'church',1),(5006,-1600,'busloop',0),(2083,3469,'mall',1),(-2797,763,'mall',2),(5026,-1784,'mall',3),(2090,3536,'fuel',1),(-2824,823,'fuel',2),(-1237,-2442,'diner',1),(-1226,-2369,'church',0),(-4916,-1825,'school',2),(-4638,-1419,'diner',2),(3231,-2466,'pocket',0)if 0 else(-1346,-4493,'pocket',1),(2115,3757,'church',2),(5011,-1392,'pocket',2),(-1282,-4476,'church',3),(-1625,-2740,'pocket',0),(-4808,1546,'mall',4),(5013,-1660,'fuel',3)]
HEARTS=[(773,-4569,'pond barn oak shops'),(3371,-4568,'mill inn oak'),(-2001,5361,'hall inn memorial'),(-4941,2703,'barn yard well'),(3524,-3777,'chapel oak shops'),(-914,4089,'well inn orchard'),(-6508,4891,'pond inn'),(6533,-1306,'chapel memorial'),(5383,-2994,'inn well hall'),(5562,1221,'barn orchard finger'),(-3451,3253,'pond chapel'),(6020,-3362,'hall shops oak'),(-5245,-5235,'well shops yard'),(2337,6367,'oak inn'),(-5669,1583,'pond shops barn'),(-1767,5308,'chapel yard oak')]
KINDS=dict(mall=mall,diner=diner,fuel=fuel,school=school,field=field,church=church,skate=skate,pool=pool,busloop=busloop,pocket=pocket)
def frame(R,g,main):
 """The block's own axes, its front towards the nearest wide road."""
 c=np.array(g.centroid.coords[0]);q=np.array(g.minimum_rotated_rectangle.exterior.coords)[:4];m=q.mean(0);e=[q[1]-q[0],q[2]-q[1]];l=main[int(sh.STRtree(main).nearest(g))];t=np.array(l.interpolate(l.project(Pt(c))).coords[0])-c;best=None
 for i,(d,o)in enumerate(((e[0],e[1]),(e[1],e[0]))):
  L,D=np.hypot(*d),np.hypot(*o);n=o/D
  for s in(1,-1):
   a=(n*s)@t/max(1,np.hypot(*t))
   if best is None or a>best[0]:best=(a,n*s,L,D)
 _,n,L,D=best;return m+n*D/2,np.array([-n[1],n[0]]),L,D
def before(R,PL):
 main=[r['line']for r in R.roads if r['cls']!='lane'and not(r['name'][0]=='s'and r['name'][1:2].isdigit())]
 if not main:main=[r['line']for r in R.roads]
 B=[(g,i)for i,t in R.pieces.items()for g in t['blocks']];T=sh.STRtree([g for g,_ in B]);A=R.area
 for x,y,kind,k in PLACES+[(x,y,'heart',p)for x,y,p in HEARTS]:
  if A is not None and not A.contains(Pt(x,y)):continue
  j=int(T.nearest(Pt(x,y)));g,i=B[j];O,X,W,D=frame(R,g,main);SITES.append((kind,k,g,i,O,X,W,D));PL.KEEP.append(g.buffer(-.5))
def place(R,PL,Q=None,P=None):
 for kind,k,g,i,O,X,W,D in SITES:
  h=Site(R.out,O,X,R.G,np.random.default_rng([int(abs(O[0])),int(abs(O[1])),9]));h.setup(g,W,D,R.lots,i,kind);MOOD[0]=PL.HOME.get(i,'oak');(heart if kind=='heart'else KINDS[kind])(h,k);print('  place',kind,k,[round(float(q))for q in g.centroid.coords[0]],'%.0f x %.0f'%(W,D),'see',[round(float(q))for q in(*(O-h.V*14),*(O+h.V*D*.5))])
# ------------------------------------------------ corners where a house street meets a wide road
QNAME=dict(palm='PALM FLATS',oak='OAK SIDE',hedge='HEDGE RISE',estate='NEW RIDGE',cottage='COTTAGE LANES')
def corner(h,k,mood):
 R=h.R;B=h.g_.bounds;cx,cv=h.g_.centroid.coords[0];name=QNAME.get(mood,'OAK SIDE');h.trim='f4f2ea'
 if k=='store':
  c=h.fit(11,9.5,cx,B[1]+7)or h.fit(9,8,cx,cv)
  if c:
   w,d=(11,9)if h.p.r[-1][1]-h.p.r[-1][0]>10.5 else(9,7.5);x0,x1,v0,v1=c[0]-w/2,c[0]+w/2,c[1]-d/2,c[1]+d/2;z,lo=h.level(x0,x1,v0,v1,.1);wl,mt=[('c98f6c','brick_t'),('ecdcc0','render_t'),('b9cbd2','clap_t'),('8c5546','brick_t')][int(R.integers(4))];two=R.random()<.6;H=z+(6.8 if two else 4.3);i=h.vol(x0,x1,v0,v1,lo,H,mt,wl);h.flat(x0,x1,v0,v1,H,.15,.5);col=['2f5a46','7a3b30','3d5a73','c0603a'][int(R.integers(4))]
   for t in(.2,.8):h.on(i,'f',w*t,z+.05,'w-full',h.trim,force=True,sx=1.15)
   h.on(i,'f',w/2,z,'d-double',col,far=col,force=True)
   [h.on(i,s,d*q,z+(.05 if q<.5 else 1.1),'w-full'if q<.5 else'w-slide',h.trim,force=True)for s in'lr'for q in(.24,.72)]
   if two:h.auto(i,'flrb',[z+3.7],['w-pair','w-sash'],2.8,1)
   h.box(x0-.1,x1+.1,v0-.18,v0-.05,z+2.9,z+3.6,'paint_t',col);h.plane([(x0,v0-1.5,z+2.5),(x1,v0-1.5,z+2.5),(x1,v0,z+2.95),(x0,v0,z+2.95)],'paint_t',col,.05);h.word(['CORNER STORE','MILK & NEWS','THE LITTLE SHOP','FIX & MEND','HOT LOAF','CUT & COMB'][int(R.integers(6))],c[0],v0-.19,z+3.25,(0,-1),w*.7,.42,'f6f1e4');h.mark(x0,x1,v0,v1);h.lot('patio',(x0-3,x1+3,B[1]-1,v0));h.put('bikeRack',x0-1.5,v0-1);h.put('benchPark',x1+1.4,v0+1);h.put('planterBowl',x0+1.3,v0-.9);h.lot('drive',(x1+.5,x1+4,v0,v1))
 elif k=='palms':
  for i in range(7):
   c=h.p.spot(1.2,1.2,(cx-7,cx+7,cv-5,cv+6),20,pad=.4)
   if c:h.item('suburbs-'+['fanA','fanB','fanC','dateA','fanB','dateB','fanC'][i],c[0],c[1],k=R.uniform(.8,1.15))
 elif k=='plots':
  for i in range(8):
   c=h.fit(2.6,1.6,cx-6+i%4*4,cv-3+i//4*4,pad=.7);c and h.put('suburbs-vegBed',*c)
  for n,w,d in(('greenhouse',2.8,3.8),('beehives',3,1),('arbour',2.2,1.5)):
   c=h.fit(w,d,cx,cv+6);c and h.put('suburbs-'+n,*c)
  h.edge('picket',1.,[(cx,B[1],2)])
 elif k=='court':
  c=h.fit(13,10,cx,cv+2)or h.fit(10,8,cx,cv)
  if c:h.lot('court',(c[0]-6.5,c[0]+6.5,c[1]-5,c[1]+5));h.put('suburbs-hoop',c[0]-5.8,c[1],(1,0));h.put('benchPark',c[0]+2,c[1]-5.6,(0,1))
  h.edge('chain',1.8,[(cx,B[1],4)])
 elif k=='kiosk':
  c=h.fit(4,4,cx,B[1]+6)
  if c:
   z,lo=h.level(c[0]-1.6,c[0]+1.6,c[1]-1.3,c[1]+1.3);col=['2f6f72','c0603a','d9a22e'][int(R.integers(3))];i=h.vol(c[0]-1.6,c[0]+1.6,c[1]-1.3,c[1]+1.3,lo,z+2.6,'paint_t',col);h.hip(c[0]-1.6,c[0]+1.6,c[1]-1.3,c[1]+1.3,z+2.6,1.1,ov=.8);h.on(i,'f',1.6,z+.95,'w-slide',force=True);h.on(i,'b',1.6,z,'d-panel','f4f2ea',force=True);h.word(['COLD LEMONADE','COFFEE','ICE & FRUIT'][int(R.integers(3))],c[0],c[1]-1.36,z+2.4,(0,-1),2.6,.26,'f6f1e4');h.mark(c[0]-1.6,c[0]+1.6,c[1]-1.3,c[1]+1.3);h.lot('plaza',Pt(c[0],c[1]-1).buffer(7))
   for a in(-4.5,-2.8,3,4.6):
    q=h.p.spot(1.8,1.8,(c[0]+a-1,c[0]+a+1,c[1]-4,c[1]+3),14)
    if q:h.put('gardenTable',q[0],q[1]);h.put('parasolRound',q[0],q[1],tint=col)
 c=h.p.spot(5,.8,(cx-9,cx+9,B[1],B[1]+5),50,turn=False,edge=.4)
 if c and k!='store': # low wall with the name of the quarter
  x,v=c[0],c[1];z,lo=h.level(x-2.3,x+2.3,v-.2,v+.2,0);h.box(x-2.3,x+2.3,v-.2,v+.2,lo,z+1.05,'stone_t'if mood in('hedge','oak')else'render_t','c9bda6'if mood in('hedge','oak')else'f0e2c8');h.word(name,x,v-.21,z+.62,(0,-1),3.9,.4,'4a3a2c');h.mark(x-2.3,x+2.3,v-.2,v+.2)
 if k in('palms','kiosk','court'):benches(h,[(q[0],q[1],(0,-1))for q in[h.p.spot(2,.9,(B[0],B[2],B[1],cv),turn=False)for _ in range(2)]if q])
 h.trees(3 if k!='palms'else 1,4.5,dict(palm=['treeOlive','treeDogwood'],oak=['treeOak','treeZelkova'],hedge=['treeCherryGreen','treeBirch'],estate=['treeDogwood','treePlane']).get(mood,['treeCherry','treeDogwood']));h.scatter(GA.BED[mood]if mood in GA.BED else GA.BED['oak'],14);h.finish('gardenA')
def corners(R,PL,Q):
 """Plots that stand on the corner of a wide road, at least 230 m apart."""
 main=[r['line']for r in R.roads if r['cls']in('avenue','street')and not(r['name'][0]=='s'and r['name'][1:2].isdigit())]
 if not main:return
 T=sh.STRtree(main);got=[];kinds=['store','palms','kiosk','store','plots','court'];n=0
 for q in Q:
  if q['st']=='village'or not 260<q['p'].area<1000:continue
  c=q['p'].centroid
  if q['p'].distance(main[int(T.nearest(q['p']))])>27 or any(c.distance(o)<230 for o in got)or any(q['p'].intersects(k)for k in PL.KEEP):continue
  e=np.array(q['g'].minimum_rotated_rectangle.exterior.coords)[:4]
  if min(q['p'].distance(Pt(a))for a in e)>5:continue
  m=PL.HOME.get(q['piece'],'oak');O,X,W,D=frame(R,q['p'],main);k=kinds[n%6];n+=1;got.append(c);CORNERS.append((k,m,q['p'],q['piece'],O,X,W,D));PL.KEEP.append(q['p'].buffer(-.3))
 print('corners',n)
def place_corners(R):
 for k,m,g,i,O,X,W,D in CORNERS:h=Site(R.out,O,X,R.G,np.random.default_rng([int(abs(O[0])),int(abs(O[1])),4]));h.setup(g,W,D,R.lots,i,k);corner(h,k,m);print('  corner',k,m,[round(float(q))for q in O],[round(float(q),2)for q in h.V])
