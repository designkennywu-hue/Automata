"""Solid shapes for hand-made places: each goes into the base world (drones hit it) and, a hair larger, into the near detail with a real surface."""
import numpy as np,shapely as sh
from shapely import affinity as A
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from shapely.ops import unary_union
import fronts as F,signs as SG,streets as S
from book import yaw
E=.014;polys=F.polys
def slab_t(g,lo,hi,under=True):
 """Triangles (n,3,3) of an upright block, outward facing."""
 return F.solid(g,lo,hi,0,None,under)[:,:,:3]
def code(t,c):
 o=np.zeros((len(t),3,6));o[:,:,:3]=t;o[:,:,3]=c;o[:,:,4]=t[:,:,0]+t[:,:,2];o[:,:,5]=t[:,:,1];return o
def ext_t(p0,d,g,t0,t1):
 """A flat shape g in (along d, height), pushed out from t0 to t1 along the normal (right of d)."""
 p0=np.asarray(p0,float);d=np.asarray(d,float)/np.hypot(*d);n=np.array([d[1],-d[0]]);o=[]
 def P(q,t):q=np.asarray(q);x=p0[0]+d[0]*q[...,0]+n[0]*t;y=p0[1]+d[1]*q[...,0]+n[1]*t;return np.stack([x,q[...,1],-y],-1)
 for q in polys(g,.001):
  q=sh.geometry.polygon.orient(q);c=F.flat(q);o+=[P(c,t1),P(c[:,::-1],t0)]
  for r in[q.exterior,*q.interiors]:
   e=np.array(r.coords);a,b=e[:-1],e[1:];o+=[np.stack([P(a,t1),P(a,t0),P(b,t0)],1),np.stack([P(a,t1),P(b,t0),P(b,t1)],1)]
 return np.concatenate(o)if o else np.zeros((0,3,3))
def arch(x,w,z0,h,k=10):
 """A round-topped opening: middle x, width w, foot z0, full height h."""
 r=w/2;a=np.linspace(0,np.pi,k+1);return PG([(x-r,z0),(x+r,z0)]+[(x+r*np.cos(v),z0+h-r+r*np.sin(v))for v in a])
class Frame:
 """A place with its own axes: s along u, t along v (left of u)."""
 def __init__(s,o,u):s.o=np.asarray(o,float);s.u=np.asarray(u,float)/np.hypot(*u);s.v=np.array([-s.u[1],s.u[0]])
 def __call__(s,a,b):return s.o+s.u*a+s.v*b
 def rect(s,a0,a1,b0,b1):return PG([s(a0,b0),s(a1,b0),s(a1,b1),s(a0,b1)])
 def poly(s,c):return PG([s(*q)for q in c])
 def to(s,p):q=np.asarray(p)-s.o;return q@s.u,q@s.v
class Maker:
 def __init__(s,out,G):s.out=out;s.G=G
 def block(s,g,lo,hi,mat,tint='ffffff',far=None,style=F.PLAIN,base=True,near=True,under=True):
  if g.is_empty or hi<=lo:return
  if base:s.out.both(code(slab_t(g,lo,hi,under),F.skin(style,F.tint_of(far or(tint if tint!='ffffff'else'cfc8b8')))))
  if near:s.out.tris(slab_t(g.buffer(E,join_style='mitre'),lo-E,hi+E,under),mat,tint)
 def wall(s,p0,d,g,t0,t1,mat,tint='ffffff',far=None,base=True,near=True):
  if base:s.out.both(code(ext_t(p0,d,g,t0,t1),F.skin(F.PLAIN,F.tint_of(far or(tint if tint!='ffffff'else'cfc8b8')))))
  if near:s.out.tris(ext_t(p0,d,g.buffer(E,join_style='mitre'),t0-E,t1+E),mat,tint)
 def put(s,n,p,z=None,face=(0,-1),sx=1.,sy=1.,sz=1.,tint='ffffff',seed=0,turn=0.):
  p=np.asarray(p,float);s.out.put(n,p[0],p[1],float(s.G(*p))if z is None else z,yaw(face)+turn,sx,sy,sz,tint,seed)
 def row(s,n,p,q,z,face,step=2.,tint='ffffff',sy=1.):
  """A run of panels such as railings from p to q."""
  p,q=np.asarray(p,float),np.asarray(q,float);L=np.hypot(*(q-p));k=max(1,round(L/step));t=(np.arange(k)+.5)/k;c=p+np.outer(t,q-p);zz=z if np.ndim(z)==0 else z[0]+(z[1]-z[0])*t;s.out.put(n,c[:,0],c[:,1],np.broadcast_to(zz,(k,)).astype(float),yaw(face),L/k/step,sy,1.,tint)
 def lay(s,M,g,mat,tint='ffffff',dy=.03,c=1.5):
  """A thin covering that follows the ground."""
  for _,_,t in M.sheet(g,0,'x',dy,c,lambda x,y:np.asarray(s.G(x,y))):s.out.tris(t[:,:,:3],mat,tint)
 def paint(s,GR,ps,mat='lineW',tint='ffffff',lift=.018):
  class Cap:
   def tris(_,t,m):s.out.tris(t,mat,tint)
  ps=[p for p in ps if not p.is_empty]
  if ps:S.lay_paint(Cap(),GR,ps,mat,lift)
 def word(s,t,p,d,n,z,wide,high,tint='2a2a2c',off=.03):SG.word(s.out,t,np.asarray(p,float),np.asarray(d,float),np.asarray(n,float),z,wide,high,tint,off=off)
def road_word(text,c,u,h=2.6,w=.5):
 """Letters on the road, read by those who drive along u. h: length of a letter along the road; w: width of a letter."""
 r=np.array([u[1],-u[0]]);o=[];L,W,_=SG.setting(text)
 for ch,x,_ in L:g=A.translate(SG.glyph(ch)[0],x-SG.WID[ch]/2,-3);k,m=w/4.6,h/6.;o.append(A.affine_transform(g,[r[0]*k,u[0]*m,r[1]*k,u[1]*m,c[0],c[1]]))
 return o
