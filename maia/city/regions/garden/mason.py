"""Small tools for hand-made places: masses, decks, stairs, rails, water. Everything solid goes into the base world; a textured skin lies a finger's breadth in front of it."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
import fronts as F
from book import yaw
polys=F.polys
def col(c):r,g,b=(int(c[i:i+2],16)>>3 for i in(0,2,4));return 65536+(r<<10|g<<5|b)
def rot(c,u,x0,x1,y0,y1):
 """A rectangle in a turned frame: u runs along x, the left-hand side is y."""
 c=np.asarray(c,float);u=np.asarray(u,float);v=np.array([-u[1],u[0]]);return PG([c+u*a+v*b for a,b in((x0,y0),(x1,y0),(x1,y1),(x0,y1))])
def ring(c,r,n=24,turn=0.):a=np.arange(n)/n*2*np.pi+turn;return PG(np.c_[c[0]+r*np.cos(a),c[1]+r*np.sin(a)])
class Mason:
 def __init__(s,R):s.R=R;s.floors=[];s.bad=[]
 def top(s,g,step=1.5):
  """Highest ground under a shape."""
  a=g.bounds;x,y=np.meshgrid(np.arange(a[0],a[2]+step,step),np.arange(a[1],a[3]+step,step));q=np.c_[x.ravel(),y.ravel()];q=q[sh.contains_xy(g.buffer(.3),q)];q=np.concatenate([q,sh.get_coordinates(g.exterior)]);return float(s.R.height(q[:,0],q[:,1]).max())
 def low(s,g):q=sh.get_coordinates(sh.segmentize(g.exterior,2.));return float(s.R.height(q[:,0],q[:,1]).min())
 def g(s,x,y):return float(s.R.height(x,y))
 def base(s,t,c):
  if len(t):t=t.copy();t[:,:,3]=c;t[:,:,4:]=0;s.R.out.both(t)
 def mass(s,g,lo,hi,mat='ashlar_t',tint='e9dcc0',top=None,ttint=None,under=False,floor=False,skin=True):
  """A solid. top: another surface for the upper side. floor: people and things stand on it."""
  w=g.buffer(-.01,join_style='mitre').buffer(.01,join_style='mitre') # drops paper-thin slivers
  for q in polys(w,.005):
   t=F.solid(q,lo,hi,0,1,under);up=t[:,:,3].mean(1)>.5;s.base(t[~up],col(tint if mat!='brick_t'else'7d3f2e'));s.base(t[up],col(ttint or tint))
   if skin:
    k=q.buffer(.015,join_style='mitre');t=F.solid(k,lo-(.015 if under else 0),hi+.015,0,1,under);up=t[:,:,3].mean(1)>.5;s.R.tris(t[~up][:,:,:3],mat,tint);s.R.tris(t[up][:,:,:3],top or mat,ttint or tint)
   if floor:s.floors.append(dict(p=q,hi=hi,par=0.,lo=lo))
 def deck(s,g,z,mat='ashlar_t',tint='e0d3b8',top='slab',ttint='d8d0c0',edge=.0):
  """A raised ground. It must lie above the real ground everywhere; faults are noted."""
  m=s.top(g)
  if m>z+.02:s.bad.append(('ground shows through deck',[round(v)for v in g.centroid.coords[0]],round(m-z,2)))
  s.mass(g,s.low(g)-.8,z,mat,tint,top,ttint,floor=True)
 def stairs(s,p,u,w,z0,z1,tread=.36,mat='granite',tint='b9b3a6',foot=None):
  """Steps from height z0 at p down to z1, walking along u. Returns the run."""
  n=max(1,int(np.ceil((z0-z1)/.165)));h=(z0-z1)/n
  for i in range(n-1):g=rot(p,u,i*tread,(i+1)*tread,-w/2,w/2);s.mass(g,(foot if foot is not None else s.low(g)-.3),z0-h*(i+1),mat,tint,floor=True)
  return(n-1)*tread
 def beam(s,p,q,w,h,mat='wood',tint='ffffff',skin=True):
  """A straight bar between two points (x,y,height), w wide and h deep, hanging below the line."""
  p,q=np.asarray(p,float),np.asarray(q,float);d=q[:2]-p[:2];L=np.hypot(*d);n=np.array([-d[1],d[0]])/L*w/2 if L>1e-3 else np.array([w/2,0]);up=h if L>.02 else 0
  c=[np.array([e[0]+k*n[0],e[1]+k*n[1],e[2]-v])for e in(p,q)for k,v in((-1,0),(1,0),(1,up),(-1,up))]
  m=sum(c)/8;T=[]
  for f in((0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):
   for t in((f[0],f[1],f[2]),(f[0],f[2],f[3])):
    t=np.array([c[i]for i in t]);N=np.cross(t[1]-t[0],t[2]-t[0])
    if np.linalg.norm(N)<1e-7:continue
    T.append(t if N@(t.mean(0)-m)>0 else t[::-1])
  T=np.array(T);T=np.stack([T[...,0],T[...,2],-T[...,1]],-1);b=np.zeros((len(T),3,6));b[:,:,:3]=T;s.base(b,col(tint if tint!='ffffff'else'9a7048'))
  if skin:k=np.array([m[0],m[2],-m[1]]);s.R.tris(T+np.sign(T-k)*.008,mat,tint)
 def water(s,g,z):
  for q in polys(g,.05):s.floors.append(dict(p=q,hi=z,par=0.,lo=z-.5));t=F.lid(q,z,1);t[:,:,4:]=0;s.R.out.both(t)
 def lay(s,g,mat,tint='ffffff',z=None,lift=.03,c=None,step=3.):
  """A covering (path, bed, lawn) that follows the real ground, or lies at height z."""
  for q in polys(g,.05):
   if z is not None:
    t=F.lid(q,z,0);s.R.tris(t[:,:,:3],mat,tint);continue
   a=q.bounds;parts=[]
   for x in np.arange(np.floor(a[0]/step)*step,a[2],step):
    for y in np.arange(np.floor(a[1]/step)*step,a[3],step):parts+=polys(q.intersection(box(x,y,x+step,y+step)),.01)
   o=[F.flat(w)for w in parts];o=[v for v in o if len(v)]
   if not o:continue
   c_=np.concatenate(o);h=s.R.height(c_[...,0],c_[...,1]);s.R.tris(np.stack([c_[...,0],h+lift,-c_[...,1]],-1),mat,tint)
 def row(s,piece,a,b,z=None,size=None,off=0.,a0=None,tint='ffffff',gaps=(),sy=1.,low=None,seed=0,own=True):
  """Pieces side by side from a to b; z None follows the ground. low: height of a thin base wall under them."""
  a,b=np.asarray(a,float),np.asarray(b,float);L=np.hypot(*(b-a))
  if L<.4:return
  d=(b-a)/L;n=np.array([d[1],-d[0]]);w=size or s.R.K.wide(piece);k=max(1,round(L/w));m=a+np.outer((np.arange(k)+.5)*L/k,d)+n*off;ok=np.ones(k,bool)
  for g in gaps:ok&=~sh.intersects_xy(g,m)
  m=m[ok]
  if not len(m):return
  h=s.R.height(m[:,0],m[:,1])if z is None else np.full(len(m),z)
  for i,(q,e)in enumerate(zip(m,h)):s.R.put(piece,q[0],q[1],e,yaw(n)if a0 is None else a0,L/k/w,sy,1.,tint,seed+i)
  if low:
   if'railing'in piece:low=.1
   if piece=='balustrade'and tint=='ffffff':tint='d6ccb8'
   for q,e in zip(m,h):g=rot(q,d,-L/k/2,L/k/2,-.06,.06);s.base(F.solid(g,e-.2,e+low,0,0),col('8f8a80'if tint=='ffffff'else tint))
 def rail(s,g,z,piece='railing',gaps=(),need=.45,inset=.18,low=.9,tint='ffffff',size=2.):
  """A railing round a deck wherever the ground or next floor lies well below. gaps: shapes left open."""
  e=sh.geometry.polygon.orient(g.buffer(-inset,join_style='mitre'));c=np.array(e.exterior.coords)
  for a,b in zip(c[:-1],c[1:]):
   L=np.hypot(*(b-a));d=(b-a)/max(L,1e-6);n=np.array([d[1],-d[0]]);k=max(1,round(L/size));t=np.linspace(0,L,k+1)
   for i in range(k):
    p=a+d*t[i];q=a+d*t[i+1];m=(p+q)/2+n*.8
    if z-s.g(*m)<need or any(w.intersects(Pt(m))or w.intersects(Pt(m-n*.9))for w in gaps):continue
    s.row(piece,p,q,z,size=size,low=low,tint=tint,seed=i)
 def put(s,piece,x,y,z=None,a=0.,k=1.,tint='ffffff',seed=0,tone=True):
  if tint=='ffffff'and tone:tint=s.R.K.tone(piece,seed,'ffffff')if piece in s.R.K.P else tint
  s.R.put(piece,x,y,z,a,k,k,k,tint,seed)
 def many(s,pieces,g,n,z=None,k=(.85,1.15),r=.8,seed=1,a=None,keep=()):
  """Scattered things in a shape, at least r apart, outside the keep shapes."""
  R=np.random.default_rng(seed);b=g.bounds;o=[];t=0
  while len(o)<n and t<n*30:
   t+=1;p=np.array([R.uniform(b[0],b[2]),R.uniform(b[1],b[3])])
   if not g.contains(Pt(p))or any(np.hypot(*(p-q))<r for q in o)or any(w.intersects(Pt(p))for w in keep):continue
   o.append(p);s.put(pieces[int(R.integers(len(pieces)))],*p,z,R.uniform(0,6.28)if a is None else a,R.uniform(*k),seed=int(R.integers(4096)))
  return o
 def bed(s,g,z,h=.45,tint='d8cbb0',plants=('shrubBall','shrubLaurel','flowerBedPurple','flowerBedWhite','grassTall','flowerHydrangea'),gap=1.3,seed=1,mat='stone_t',wall=.16):
  """A raised bed with a stone edge and planting."""
  for q in polys(g,.2):
   i=q.buffer(-wall,join_style='mitre');s.mass(q.difference(i),z-.1,z+h,mat,tint);s.mass(i,z-.1,z+h-.07,'soil','6b5a44',floor=True)
   A=i.area;s.many(list(plants),i.buffer(-.25)if i.buffer(-.25).area>.2 else i,int(A/gap**2)+1,z+h-.08,(.55,.85),gap*.75,seed)
 def word(s,t,p,d,n,z,wide,high,tint='2a2a2c',off=.03):
  import signs;signs.word(s.R.out,t,p,d,n,z,wide,high,tint,off=off)
