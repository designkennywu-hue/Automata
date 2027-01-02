"""Tools for the Exchange: frames, solids with real openings, sloped beams, own buildings with a way through, carpets."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
import fronts as F,roofs as RF,signs as SG,region as RG
from book import yaw
polys=F.polys;A_=np.asarray
def rgb(h):r,g,b=(int(h[i:i+2],16)for i in(0,2,4));return 65536+(round(r/255*31)<<10|round(g/255*31)<<5|round(b/255*31))
def st(t='e0dfda',seed=0):return F.skin(F.PLAIN,F.tint_of(t),seed) # dressed stone from near, a plain colour from afar
PAVE,SLAB,GRASS,WATER=48,49,46,1
def fix(t,n):
 """Turns triangles (n,3,3) so that they face the way n points. n: one normal or one each."""
 t=A_(t,float).reshape(-1,3,3).copy();c=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);f=(c*A_(n,float)).sum(1)<0;t[f]=t[f][:,::-1];return t[np.linalg.norm(c,axis=1)>1e-6]
def code(t,c,m=0.,uv=None):
 o=np.zeros((len(t),3,6));o[:,:,:3]=t;o[:,:,3]=c
 if c>=65536:o[:,:,4]=m
 else:n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);h=np.c_[-n[:,2],n[:,0]];h/=np.maximum(np.hypot(*h.T),1e-6)[:,None];o[:,:,4]=t[:,:,0]*h[:,None,0]+t[:,:,2]*h[:,None,1];o[:,:,5]=t[:,:,1]
 return o
class Frame:
 """s runs along u, v to its left, on the plan."""
 def __init__(f,o,u):f.o=A_(o,float);f.u=A_(u,float)/np.hypot(*u);f.w=np.array([-f.u[1],f.u[0]])
 def p(f,s,v=0.):return f.o+f.u*s+f.w*v
 def pts(f,q):q=A_(q,float).reshape(-1,2);return f.o+q[:,:1]*f.u+q[:,1:]*f.w
 def rect(f,s0,s1,v0,v1):return PG(f.pts([(s0,v0),(s1,v0),(s1,v1),(s0,v1)]))
 def disc(f,s,v,r,n=32):return Pt(*f.p(s,v)).buffer(r,quad_segs=max(2,n//4))
 def loc(f,x,y):d=A_([x,y],float)-f.o;return float(d@f.u),float(d@f.w)
class Make:
 """Everything here goes to one Out: base world, near shapes, pieces."""
 def __init__(s,out,H):s.o=out;s.H=H
 def base(s,t,c,m=0.,near=False):
  if len(t):(lambda q:s.o.base('near','x0',q)if near else s.o.both(q))(code(t,c,m))
 def block(s,g,lo,hi,c,top=None,under=False,m=0.):
  for q in polys(g,.01):
   t=F.solid(q,lo,hi,c,c if top is None else top,under);k=t[:,:,3]>=65536;t[:,:,4]=np.where(k,m,t[:,:,4]);s.o.both(t)
 def lid(s,g,z,c,down=False,m=0.):
  for q in polys(g,.01):
   t=F.lid(q,z,c,down);t[:,:,4]=m if c>=65536 else t[:,:,4];s.o.both(t)
 def panel(s,g,o,d,n,th,c,mat=None,tint='ffffff'):
  """A wall drawn as a shape g in (along, height), standing at plan point o along d, its front facing n, th thick. mat: also a near skin."""
  o,d,n=A_(o,float),A_(d,float),A_(n,float);V=lambda q,k:np.stack([o[0]+d[0]*q[...,0]-n[0]*k,q[...,1],-(o[1]+d[1]*q[...,0]-n[1]*k)],-1);T=[]
  for q in polys(g,.005):
   c2=F.flat(q);N=np.array([n[0],0,-n[1]]);T+=[fix(V(c2,0.),N),fix(V(c2,th),-N)];q=sh.geometry.polygon.orient(q)
   for r in[q.exterior,*q.interiors]:
    e=np.array(r.coords);a,b=e[:-1],e[1:];x=b-a;nn=np.stack([d[0]*x[:,1],-x[:,0],-d[1]*x[:,1]],-1);T.append(fix(np.concatenate([np.stack([V(a,0.),V(b,0.),V(b,th)],1),np.stack([V(a,0.),V(b,th),V(a,th)],1)]),np.r_[nn,nn]))
  T=np.concatenate(T);s.base(T,c)
  if mat:s.o.tris(T,mat,tint)
 def glass(s,g,o,d,n,back=.4,mull=1.2,bar='2b2620',light=0):
  """Glass with bars in the openings of a panel (near only, so a drone can not hit what it can not see)."""
  o,d,n=A_(o,float),A_(d,float),A_(n,float)
  for q in polys(g,.05):
   c=F.flat(q);V=lambda q_,k:np.stack([o[0]+d[0]*q_[...,0]-n[0]*k,q_[...,1],-(o[1]+d[1]*q_[...,0]-n[1]*k)],-1);N=np.array([n[0],0,-n[1]]);s.o.tris(np.r_[fix(V(c,back),N),fix(V(c,back+.02),-N)],'glass');x0,z0,x1,z1=q.bounds;B=[]
   for x in np.linspace(x0,x1,max(2,round((x1-x0)/mull)+1)):B.append(box(x-.04,z0,x+.04,z1).intersection(q))
   for z in np.linspace(z0,z1,max(2,round((z1-z0)/(mull*1.5))+1)):B.append(box(x0,z-.04,x1,z+.04).intersection(q))
   for b in B:
    for p in polys(b,.01):c=F.flat(p);t=V(c,back-.06);s.o.tris(np.r_[fix(t,N),fix(V(c,back+.08),-N)],'bronze')
 def beam(s,a,b,w,h,c=None,mat=None,tint='ffffff',m=0.,near=False):
  """A bar from 3D plan point a to b (x, y, height of its top), w wide, h deep. Sloped ends stay upright."""
  a,b=A_(a,float),A_(b,float);d=b[:2]-a[:2];L=np.hypot(*d);n=np.array([-d[1],d[0]])/max(L,1e-6)*w/2;P=lambda q,e,k:(q[0]+n[0]*e,q[2]-h*k,-(q[1]+n[1]*e));c8=np.array([P(q,e,k)for q in(a,b)for e in(1,-1)for k in(0,1)]);mid=c8.mean(0);T=[]
  for f in((0,2,6,4),(1,3,7,5),(0,1,5,4),(2,3,7,6),(0,1,3,2),(4,5,7,6)):q=c8[list(f)];T+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
  T=np.array(T);T=fix(T,T.mean(1)-mid)
  if c is not None:s.base(T,c,m,near)
  if mat:s.o.tris(T,mat,tint)
 def turned(s,pts,x,y,z,c,n=32,inside=False,mat=None,tint='ffffff',m=0.):
  """A shape turned round an upright axis. pts: (radius, height)."""
  a=np.linspace(0,2*np.pi,n+1);T=[]
  for(r0,h0),(r1,h1)in zip(pts[:-1],pts[1:]):
   V=lambda r,h,t:np.stack([x+r*np.cos(t),np.full(len(t),z+h),-(y+r*np.sin(t))],-1);p,q,u,w=V(r0,h0,a[:-1]),V(r0,h0,a[1:]),V(r1,h1,a[1:]),V(r1,h1,a[:-1]);mid=(a[:-1]+a[1:])/2;nr,ny=(h1-h0),(r0-r1);N=np.stack([np.cos(mid)*nr,np.full(n,ny),-np.sin(mid)*nr],-1)*(-1 if inside else 1);T+=[fix(np.stack([p,q,u],1),N),fix(np.stack([p,u,w],1),N)]
  T=np.concatenate(T)
  if c is not None:s.base(T,c,m)
  if mat:s.o.tris(T,mat,tint)
 def frustum(s,p0,z0,p1,z1,c,mat=None,tint='ffffff',lid=True,m=0.):
  """From outline p0 up to outline p1 with as many corners (or a point)."""
  a=np.array(sh.geometry.polygon.orient(p0).exterior.coords)[:-1]
  b=np.repeat([p1.coords[0]],len(a),0)if p1.geom_type=='Point'else np.array(sh.geometry.polygon.orient(p1).exterior.coords)[:-1]
  if len(b)!=len(a):return
  b=np.roll(b,-int(np.argmin([np.hypot(*(np.roll(b,-k,0)-a).T).sum()for k in range(len(b))])),0);T=[];c0=np.array(p0.centroid.coords[0])
  for i in range(len(a)):
   j=(i+1)%len(a);q=[np.array([v[0],z,-v[1]])for v,z in((a[i],z0),(a[j],z0),(b[j],z1),(b[i],z1))];e=a[j]-a[i];N=(e[1],.2,e[0]);T+=[fix([[q[0],q[1],q[2]]],N),fix([[q[0],q[2],q[3]]],N)]
  T=np.concatenate([t for t in T if len(t)]);s.base(T,c,m)
  if mat:s.o.tris(T+np.array([0,.03,0]),mat,tint)
  if lid and p1.geom_type!='Point':s.lid(p1,z1,c,m=m)
 def carpet(s,g,mat,tint='ffffff',up=.02,z=None,cell=4.):
  """A thin near skin on the ground (or at height z)."""
  for q in polys(g,.05):
   x0,y0,x1,y1=q.bounds
   if z is None and max(x1-x0,y1-y0)>cell:
    X,Y=np.meshgrid(np.arange(np.floor(x0/cell),np.ceil(x1/cell))*cell,np.arange(np.floor(y0/cell),np.ceil(y1/cell))*cell);c=[F.flat(w)for v in sh.intersection(sh.box(X,Y,X+cell,Y+cell).ravel(),q)for w in polys(v,.01)]
   else:c=[F.flat(q)]
   c=[v for v in c if len(v)]
   if not c:continue
   c=np.concatenate(c);h=s.H(c[...,0].ravel(),c[...,1].ravel()).reshape(c.shape[:2])if z is None else np.full(c.shape[:2],float(z));s.o.tris(np.stack([c[...,0],h+up,-c[...,1]],-1),mat,tint)
 def put(s,n,x,y,z=None,a=0.,sx=1.,sy=None,sz=None,tint='ffffff',seed=0):s.o.put(n,x,y,float(s.H(x,y))if z is None else z,a,sx,sx if sy is None else sy,sx if sz is None else sz,tint,seed)
 def row(s,names,pts,n,z=None,every=1,sc=1.,tint='ffffff'):
  for i,p in enumerate(pts):s.put(names[i%len(names)]if isinstance(names,list)else names,p[0],p[1],z,yaw(n),sc,tint=tint if isinstance(tint,str)else tint[i%len(tint)],seed=i*7+1)
 def rail(s,a,b,z,piece='balustrade',solid=True,col='e0dfda'):
  """A balustrade between two plan points at one height, or two (za, zb)."""
  a,b=A_(a,float),A_(b,float);L=np.hypot(*(b-a))
  if L<.5:return
  d=(b-a)/L;za,zb=(z if np.ndim(z)else(z,z));w=s.o.K.wide(piece)*.985;k=max(1,round(L/w));t=(np.arange(k)+.5)/k;p=a+np.outer(t,b-a);s.o.put(piece,p[:,0],p[:,1],za+(zb-za)*t,yaw((d[1],-d[0])),L/k/w)
  if solid:s.beam((*a,za+1.0),(*b,zb+1.0),.16,1.0,st(col)if piece=='balustrade'else rgb('3a3f44'))
 def steps(s,f,s0,s1,v0,v1,z0,z1,c=PAVE,n=None,foot=.4):
  """Solid steps in frame f from s0 (height z0) to s1 (height z1)."""
  n=n or max(1,round(abs(z1-z0)/.165));e=np.linspace(s0,s1,n+1);lo=min(z0,z1)-foot
  for i in range(n):s.block(f.rect(min(e[i],e[i+1]),max(e[i],e[i+1]),v0,v1),lo,z0+(z1-z0)*(i+1)/n,st('d8d0bf')if c==PAVE else c,c)
 def word(s,t,p,d,z,wide,high,tint,off=0.):d=A_(d,float);SG.word(s.o,t,A_(p,float),d,np.array([d[1],-d[0]]),z,wide,high,tint,off=off)
def arch(t0,t1,z0,z1,n=12):
 """An opening with a round head; z1 is its very top."""
 r=(t1-t0)/2;a=np.linspace(0,np.pi,n+1);return PG([(t0,z0),(t1,z0)]+[((t0+t1)/2+r*np.cos(x),z1-r+r*np.sin(x))for x in a])
# ---------------------------------------------------------------- buildings with their own stack of boxes
OWN=[]
def own(R,g,face,stack,st_='exch',extra=None,h=20,**look):
 """A building made of chosen boxes that still wears the automatic fronts. stack(b): list of dicts p, lo, fr, gh, n, F, par, roof, tier..."""
 b=R.add(g,h,face,st_,**look);R.holes.append(g)
 def boxes(b):
  o=[]
  for k in stack(b):
   s=k.pop('s',b['spec']);q=dict(b=b,s=s,foot=k['lo'],gh=0.,F=s['F'],n=0,par=s['par'],roof='none',tier=0);q.update(k);q['p']=sh.geometry.polygon.orient(q['p']);q.setdefault('hi',q['fr']+q['gh']+q['n']*q['F']+q['par']);o.append(q)
  return o
 def fn(out,b,G):
  J=RG.J_;B=boxes(b);b['fr']=B[0]['fr'];b['top']=B[-1]['hi'];tw=F.Town(B,[g.buffer(60)]if look.get('inner')else[Pt(0,0).buffer(1)],J.surf)
  for i in range(len(B)):
   F.facade(tw,i,out,G)
   if B[i]['roof']!='none':RF.roof(B[i],out,G)
   if B[i].get('under'):out.both(F.lid(B[i]['p'],B[i]['lo'],st(b['spec']['tint']),True))
  if extra:extra(Make(out,R.G),b,B)
 R.replace(b,fn);OWN.append((b,boxes));return b
