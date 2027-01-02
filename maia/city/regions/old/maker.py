"""A small set of building tools for hand-made places: a local frame with floors, walls with openings, plates, roofs, stairs and furniture.
Every solid goes into the base world (seen from afar, stops a drone) and gets a real surface a finger's breadth in front of it."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from shapely import affinity as A
import fronts as F,roofs as RF,signs as SG
from book import yaw
E_=.014
class Place:
 def __init__(s,R,x,y,deg=0.,z=None,foot=None):
  """deg: turn of the local a axis from east. z: height of local 0; default the highest ground under foot=(a0,a1,b0,b1)."""
  s.R=R;s.o=np.array([x,y],float);t=np.radians(deg);s.u=np.array([np.cos(t),np.sin(t)]);s.v=np.array([-s.u[1],s.u[0]]);s.deg=deg
  if z is None:
   a0,a1,b0,b1=foot;p=s.at(*[q.ravel()for q in np.meshgrid(np.linspace(a0,a1,9),np.linspace(b0,b1,9))]);h=R.height(*p.T);s.zmin=float(h[h>-1e8].min());z=float(h.max())+.07
  s.z=z
 def at(s,a,b):return s.o+np.multiply.outer(np.asarray(a,float),s.u)+np.multiply.outer(np.asarray(b,float),s.v)
 def poly(s,g):return A.affine_transform(g,[s.u[0],s.v[0],s.u[1],s.v[1],*s.o])
 def G(s,a,b):p=s.at(a,b);return float(s.R.height(*p))-s.z
 # ---- solids
 def prism(s,g,z0,z1,mat,tint='ffffff',solid=True,skin=None,near=True):
  """g: local plan shape."""
  for q in F.polys(s.poly(g),.0005):
   if solid:s.R.out.both(F.solid(q,s.z+z0,s.z+z1,F.skin(F.PLAIN,F.tint_of(skin or(tint if tint!='ffffff'else BASE.get(mat,'cfc8b8')))),under=True))
   if near:s.R.tris(F.solid(q.buffer(E_,join_style='mitre')if solid else q,s.z+z0-E_*solid,s.z+z1+E_*solid,0,under=True)[:,:,:3],mat,tint)
 def box(s,a0,a1,b0,b1,z0,z1,mat,tint='ffffff',solid=True,**k):s.prism(box(min(a0,a1),min(b0,b1),max(a0,a1),max(b0,b1)),z0,z1,mat,tint,solid,**k)
 def wall(s,p,q,z0,z1,mat,tint='ffffff',t=.3,open=(),mat2=None,tint2=None,solid=True,skin=None):
  """A wall from p to q (local points) with openings (from, to, low, high) along it. mat2: another surface for the left side (inside)."""
  p,q=np.array(p,float),np.array(q,float);L=np.hypot(*(q-p));d=(q-p)/L;n=np.array([-d[1],d[0]]);ks=sorted({0.,L,*[v for o in open for v in o[:2]]})
  def part(a,b,lo,hi):
   if b-a<.01 or hi-lo<.01:return
   r=lambda e0,e1:PG([p+d*a+n*e0,p+d*b+n*e0,p+d*b+n*e1,p+d*a+n*e1])
   s.prism(r(-t/2,t/2),lo,hi,mat,tint,solid,skin)
   if mat2:s.prism(r(t/2,t/2+.03),lo,hi,mat2,tint2 or'ffffff',False)
  for a,b in zip(ks[:-1],ks[1:]):
   m=(a+b)/2;O=sorted((o[2],o[3])for o in open if o[0]<=m<=o[1]);lo=z0
   for x,y in O:part(a,b,lo,x);lo=max(lo,y)
   part(a,b,lo,z1)
 def plate(s,g,b0,b1,mat,tint='ffffff',solid=True,turn=False,skin=None):
  """An upright plate: g is drawn in (a, z), thick from b0 to b1. turn=True: drawn in (b, z), thick along a."""
  def at3(c,w):
   c=np.asarray(c,float).reshape(-1,2);p=s.at(np.full(len(c),w),c[:,0])if turn else s.at(c[:,0],np.full(len(c),w));return np.c_[p[:,0],s.z+c[:,1],-p[:,1]]
  def make(g,b0,b1):
   T=[]
   for q in F.polys(g,.0005):
    c=F.flat(q);f=c.reshape(-1,2)
    T.append(at3(f,b0).reshape(-1,3,3)if turn is not True else at3(f,b1).reshape(-1,3,3));T.append((at3(f,b1)if turn is not True else at3(f,b0)).reshape(-1,3,3)[:,::-1])
    q=sh.geometry.polygon.orient(q)
    for r in[q.exterior,*q.interiors]:
     c=np.array(r.coords);x,y=at3(c,b0),at3(c,b1)
     for i in range(len(c)-1):
      t=[[x[i],y[i+1],x[i+1]],[x[i],y[i],y[i+1]]];T.append(np.array(t)if turn is not True else np.array(t)[:,::-1])
   return np.concatenate(T)
  t=make(g,b0,b1)
  if solid:s.R.out.both(RF.code(t,F.skin(F.PLAIN,F.tint_of(skin or(tint if tint!='ffffff'else BASE.get(mat,'cfc8b8'))))));t=make(g.buffer(E_,join_style='mitre')if solid else g,b0-E_,b1+E_)
  s.R.tris(t,mat,tint)
 def slopes(s,T,mat='roofTile_t',tint='5a5e62',th=.16,solid=True,under=None):
  """Roof planes given as lists of local (a, b, z), seen from above anticlockwise or not: both sides are made."""
  W=[]
  for q in T:
   q=np.array(q,float);p=s.at(q[:,0],q[:,1]);w=np.c_[p[:,0],s.z+q[:,2],-p[:,1]];n=np.cross(w[1]-w[0],w[2]-w[0])
   W.append(w if n[1]>=0 else w[::-1])
  if solid:t=RF.code(RF.fan(W),F.skin(RF.TILE if'oof'in mat else F.PLAIN,F.tint_of(tint)));s.R.out.both(t);s.R.out.both(t[:,::-1]-np.array([0,.05,0,0,0,0]))
  s.R.tris(np.array(RF.slab(W,.06,th)),mat,tint)
  if under:s.R.tris(np.array([np.array(q)[::-1]-[0,th+.02,0]for q in RF.fan([np.array(w)for w in W])]),under)
 def gable(s,a0,a1,b0,b1,z,rise,mat='roofTile_t',tint='5a5e62',ov=.7,end=.5,along='a',ends=None,under=None):
  """A two-sided roof over a rectangle, ridge along a or b. ends=(material, tint) closes the gables."""
  k=rise/((b1-b0 if along=='a'else a1-a0)/2)
  if along=='a':m=(b0+b1)/2;T=[[(a0-end,b0-ov,z-ov*k),(a1+end,b0-ov,z-ov*k),(a1+end,m,z+rise),(a0-end,m,z+rise)],[(a0-end,b1+ov,z-ov*k),(a1+end,b1+ov,z-ov*k),(a1+end,m,z+rise),(a0-end,m,z+rise)]];s.box(a0-end,a1+end,m-.13,m+.13,z+rise-.02,z+rise+.22,mat,tint,False)
  else:m=(a0+a1)/2;T=[[(a0-ov,b0-end,z-ov*k),(a0-ov,b1+end,z-ov*k),(m,b1+end,z+rise),(m,b0-end,z+rise)],[(a1+ov,b0-end,z-ov*k),(a1+ov,b1+end,z-ov*k),(m,b1+end,z+rise),(m,b0-end,z+rise)]];s.box(m-.13,m+.13,b0-end,b1+end,z+rise-.02,z+rise+.22,mat,tint,False)
  s.slopes(T,mat,tint,under=under)
  if ends:
   if along=='a':
    for w in(a0,a1-.2):s.plate(PG([(b0,z),(b1,z),(m,z+rise-.1)]),w,w+.2,*ends,turn=True)
   else:
    for w in(b0,b1-.2):s.plate(PG([(a0,z),(a1,z),(m,z+rise-.1)]),w,w+.2,*ends)
 def hip(s,a0,a1,b0,b1,z,rise,mat='roofTile_t',tint='5a5e62',ov=.9,under=None,top=0.):
  """A hipped roof, longer along a. top>0 leaves it open above that share of the rise (for a lantern)."""
  k=(b1-b0)/2;q=rise/k;a0-=ov;a1+=ov;b0-=ov;b1+=ov;z-=ov*q;k+=ov;rise=q*k;f=1-top;w=k*f;zz=z+rise*f
  c=[(a0,b0,z),(a1,b0,z),(a1,b1,z),(a0,b1,z)];e=[(a0+w,b0+w,zz),(a1-w,b0+w,zz),(a1-w,b1-w,zz),(a0+w,b1-w,zz)]
  s.slopes([[c[i],c[(i+1)%4],e[(i+1)%4],e[i]]if top or i%2==0 else[c[i],c[(i+1)%4],e[i]]for i in range(4)],mat,tint,under=under)
  for i in range(4):s.beam(c[i],e[i],.2,.16,mat,tint)
  if not top:s.beam(e[0],e[1],.26,.24,mat,tint)
  return e
 def beam(s,p,q,w,h,mat,tint='ffffff'):
  """A straight bar between two local points (a, b, z). Visual only."""
  p,q=[np.r_[s.at(v[0],v[1]),s.z+v[2]]for v in(p,q)];d=q-p;L=np.linalg.norm(d)
  if L<.01:return
  d/=L;r=np.cross(d,(0,0,1.));r=r/np.linalg.norm(r)if np.linalg.norm(r)>.01 else np.array([1.,0,0]);t=np.cross(r,d);c=[p+r*i*w/2+t*j*h/2 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))];e=[v+d*L for v in c];T=[]
  for i in range(4):j=(i+1)%4;T+=[[c[i],c[j],e[j]],[c[i],e[j],e[i]]]
  T+=[[c[0],c[2],c[1]],[c[0],c[3],c[2]],[e[0],e[1],e[2]],[e[0],e[2],e[3]]];T=np.array(T);T=np.stack([T[...,0],T[...,2],-T[...,1]],-1);m=T.mean((0,1));n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);f=((T.mean(1)-m)*n).sum(1)<0;T[f]=T[f][:,::-1];s.R.tris(T,mat,tint)
 def post(s,a,b,z0,z1,w=.22,mat='woodDark',tint='ffffff'):s.box(a-w/2,a+w/2,b-w/2,b+w/2,z0,z1,mat,tint)
 def steps(s,a,b,d,w,z=0.,mat='granite',tread=.36,rise=.165):
  """Steps down from height z at local (a,b), going along d=(da,db), w wide, until they meet the ground."""
  d=np.array(d,float);n=np.array([-d[1],d[0]]);p=np.array([a,b],float);k=0
  while k<60:
   zt=z-rise*(k+1);m=p+d*(tread*(k+.5));g=min(s.G(*(m+n*w*.45)),s.G(*(m-n*w*.45)),s.G(*m))
   if zt<g+.03:break
   s.prism(PG([m-d*tread*.5-n*w/2,m+d*tread*.5-n*w/2,m+d*tread*.5+n*w/2,m-d*tread*.5+n*w/2]),g-.3,zt,mat);k+=1
  return k*tread
 # ---- furniture
 def put(s,piece,a,b,z=0.,face=(0,1),sx=1.,sy=1.,sz=1.,tint='ffffff',seed=None,ground=False):
  """face: the local direction its front looks."""
  a,b=np.broadcast_arrays(np.atleast_1d(np.asarray(a,float)),np.atleast_1d(np.asarray(b,float)));p=s.at(a,b);n=face[0]*s.u+face[1]*s.v;h=s.R.height(p[:,0],p[:,1])if ground else s.z+np.asarray(z)
  s.R.out.put(piece,p[:,0],p[:,1],h,yaw(n),sx,sy,sz,tint,seed if seed is not None else(np.arange(len(p))*37+int(abs(p[0,0])*3))%4096)
 def word(s,text,a,b,z,face,wide,high,tint='f4f2ec',off=.03):
  n=np.array(face[0]*s.u+face[1]*s.v);d=np.array([-n[1],n[0]]);SG.word(s.R.out,text,s.at(a,b),d,n,s.z+z,wide,high,tint,off=off)
 def flat(s,g,z,mat,tint='ffffff'):
  """A surface to look at from above (water, rugs, paint)."""
  for q in F.polys(s.poly(g),.001):s.R.tris(F.lid(q,s.z+z,0)[:,:,:3],mat,tint)
BASE=dict(woodDark='655746',wood='96664f',woodPale='b9a68a',woodGrey='a19f99',granite='a19f99',slab='bdbfbf',brickRed='7d4a3f',brickBrown='655746',brickGrey='484b4f',concrete='a19f99',concretePale='bdbfbf',concreteDark='857b72',tile='e0dfda',tileBlue='8b969e',tileGreen='a5aea2',tileRed='7d4a3f',iron='484b4f',steel='a19f99',galv='a19f99',rubbleGrey='857b72',rubble='857b72',stoneGrey='a19f99',render='d8d0bf',paintG='484b4f',paintR='7d4a3f',glass='8b969e',paintW='e0dfda',marble='e0dfda',plaster='d8d0bf',sand='d8d0bf',clothRed='7d4a3f')
