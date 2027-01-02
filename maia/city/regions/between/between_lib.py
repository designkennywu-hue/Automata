"""Building by hand: a Site is a local frame (x along, y to the left of it, z above its floor). Everything it builds goes in the base world (seen from afar, stops drones) and, a finger's breadth outside, in real material near by."""
import numpy as np,shapely as sh,math
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from shapely.ops import unary_union
import fronts as F,roofs as RF,signs as SG
B_={'brick_t':'96664f','sheet_t':'8b969e','concrete':'bdbfbf','slab':'cfc8b8','woodGrey':'857b72','steel':'857b72','glass':'484b4f','copper':'a5aea2','iron':'484b4f','concreteDark':'857b72','soil':'af9c80','asphalt':'857b72','granite':'a19f99','wood':'7d4a3f','brickRed':'96664f','paintW':'e0dfda','terracotta':'96664f','sand':'d8d0bf','grass':'a5aea2','water':'8b969e'}
def circle(r,n=24,a0=0,a1=2*math.pi):a=np.linspace(a0,a1,n+1);return np.c_[r*np.cos(a),r*np.sin(a)]
class Site:
 def __init__(s,out,o,deg=0.,z=None,G=None):s.out=out;s.o=np.array(o,float);s.t=math.radians(deg);s.u=np.array([math.cos(s.t),math.sin(s.t)]);s.v=np.array([-s.u[1],s.u[0]]);s.G=G;s.z=z if z is not None else float(G(*s.o))
 def P(s,x,y):x,y=np.asarray(x,float),np.asarray(y,float);return s.o+x[...,None]*s.u+y[...,None]*s.v
 def W(s,q):
  """Local (x,y,z) points to 3D world points."""
  q=np.asarray(q,float);p=s.P(q[...,0],q[...,1]);return np.stack([p[...,0],s.z+q[...,2],-p[...,1]],-1)
 def rect(s,x0,x1,y0,y1):return PG(s.P([x0,x1,x1,x0],[y0,y0,y1,y1]))
 def g(s,x,y):
  """Ground below a local point, as local height."""
  p=s.P(x,y);return float(s.G(p[...,0],p[...,1]))-s.z
 def put(s,n,x,y,z=0.,a=0.,sx=1.,sy=1.,sz=1.,tint='ffffff',seed=0):
  """a in degrees: 0 faces local -y, 90 faces +x. z=None: on the ground. Numbers or lists."""
  p=s.P(x,y);h=s.G(p[...,0],p[...,1])if z is None else s.z+np.asarray(z,float);s.out.put(n,p[...,0],p[...,1],h,np.radians(a)+s.t,sx,sy,sz,tint,seed)
 def raw(s,T,mat,tint='ffffff',base=True,far=True,code=None,near=None):
  """Triangles in local coordinates (n,3,3), wound outwards."""
  T=s.W(np.asarray(T,float).reshape(-1,3,3))
  if base:
   t=RF.code(T,code if code is not None else F.skin(F.PLAIN,F.tint_of(B_.get(mat,'cfc8b8')if tint=='ffffff'else tint)))
   s.out.base('city','b0',t)
   if far:s.out.base('distant','f0',t)
  if mat:
   if near is None:n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None];near=T+n[:,None]*.018
   else:near=s.W(np.asarray(near,float).reshape(-1,3,3))
   s.out.tris(near,mat,tint)
 def block(s,x0,x1,y0,y1,z0,z1,mat,tint='ffffff',**k):
  c=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)];s.prism(c,z0,z1,mat,tint,**k)
 def prism(s,c,z0,z1,mat,tint='ffffff',top=None,ttint=None,**k):
  """Upright solid over a local outline (list of points, or a shapely shape in local coordinates)."""
  g=c if hasattr(c,'geom_type')else PG(c);T=[];U=[]
  for q in F.polys(g,.0005):
   q=sh.geometry.polygon.orient(q)
   for r in[q.exterior,*q.interiors]:
    e=np.array(r.coords)
    for a,b in zip(e[:-1],e[1:]):T+=[[(*a,z0),(*b,z0),(*b,z1)],[(*a,z0),(*b,z1),(*a,z1)]]
   f=F.flat(q);U+=[[(*p,z1)for p in t]for t in f];T+=[[(*p,z0)for p in t[::-1]]for t in f]
  if top:s.raw(T,mat,tint,**k);s.raw(U,top,ttint or'ffffff',**k)
  else:s.raw(T+U,mat,tint,**k)
 def panel(s,p,q,t,shape,mat,tint='ffffff',**k):
  """An upright wall from local p to q, t thick (centred). shape: what is wall, drawn as (along, height)."""
  p,q=np.array(p,float),np.array(q,float);L=np.hypot(*(q-p));d=(q-p)/L;n=np.array([d[1],-d[0]])*t/2;M=lambda a,z,o:(*(p+d*a+n*o),z);T=[]
  for g in F.polys(shape,.001):
   g=sh.geometry.polygon.orient(g)
   for f in F.flat(g):T.append([M(*c,1)for c in f]);T.append([M(*c,-1)for c in f[::-1]])
   for r in[g.exterior,*g.interiors]:
    e=np.array(r.coords)
    for a,b in zip(e[:-1],e[1:]):T+=[[M(*a,1),M(*a,-1),M(*b,-1)],[M(*a,1),M(*b,-1),M(*b,1)]]
  s.raw(T,mat,tint,**k)
 def slab(s,planes,th,mat,tint='ffffff',**k):
  """A sloping sheet th thick: planes is a list of polygons of local (x,y,z), seen from above anticlockwise."""
  T=[]
  for q in planes:
   q=np.array(q,float);b=q-[0,0,th];m=len(q)
   for i in range(1,m-1):T+=[[q[0],q[i],q[i+1]],[b[0],b[i+1],b[i]]]
   for i in range(m):j=(i+1)%m;T+=[[b[i],b[j],q[j]],[b[i],q[j],q[i]]]
  s.raw(T,mat,tint,**k)
 def lathe(s,x,y,pts,mat,tint='ffffff',n=24,skip=None,inner=False,**k):
  """Round thing from [radius, height] points, bottom to top. skip(k,z) leaves a side out, for doors. inner: faces look inwards."""
  T=[]
  for(r0,z0),(r1,z1)in zip(pts[:-1],pts[1:]):
   for i in range(n):
    if skip and skip(i,(z0+z1)/2):continue
    a,b=i/n*2*math.pi,(i+1)/n*2*math.pi;q=[(x+r*math.cos(c),y+r*math.sin(c),z)for r,c,z in((r0,a,z0),(r0,b,z0),(r1,b,z1),(r1,a,z1))];q=q[::-1]if inner else q;T+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
  T=np.array(T);e=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)>1e-6;s.raw(T[e],mat,tint,**k)
 def beam(s,a,b,w,h,mat,tint='ffffff',base=False,**k):
  a,b=np.array(a,float),np.array(b,float);d=b-a;d/=np.linalg.norm(d);r=np.cross(d,[0,0,1.]);r=r/np.linalg.norm(r)if np.linalg.norm(r)>.01 else np.array([1.,0,0]);u=np.cross(r,d);C=[[a+r*i*w/2+u*j*h/2,b+r*i*w/2+u*j*h/2]for i,j in((-1,-1),(1,-1),(1,1),(-1,1))];T=[]
  for i in range(4):p,q=C[i],C[(i+1)%4];T+=[[p[0],q[0],q[1]],[p[0],q[1],p[1]]]
  for e,o in((0,1),(1,-1)):q=[c[e]for c in C][::o];T+=[[q[0],q[2],q[1]],[q[0],q[3],q[2]]]
  T=np.array(T);m=(a+b)/2;n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);bad=((T.mean(1)-m)*n).sum(1)<0;T[bad]=T[bad][:,::-1];s.raw(T,mat,tint,base=base,**k)
 def drape(s,g,mat,tint='ffffff',lift=.035,step=5.):
  """A paving laid on the ground over a local shape (near only: the ground itself carries you)."""
  x0,y0,x1,y1=g.bounds;T=[]
  for x in np.arange(x0,x1,step):
   for y in np.arange(y0,y1,step):
    for q in F.polys(g.intersection(box(x,y,x+step,y+step)),.02):T+=[t for t in F.flat(q)]
  if not T:return
  T=np.array(T);p=s.P(T[...,0],T[...,1]);h=s.G(p[...,0],p[...,1])+lift;ok=(h>0).all(1);o=np.stack([p[...,0],h,-p[...,1]],-1)[ok];n=np.cross(o[:,1]-o[:,0],o[:,2]-o[:,0]);o[n[:,1]<0]=o[n[:,1]<0][:,::-1];s.out.tris(o,mat,tint)
 def steps(s,x0,x1,y0,y1,z0,z1,mat='granite',n=None,axis='y'):
  """A flight rising from y0 to y1 (or x0 to x1)."""
  n=n or max(1,round(abs(z1-z0)/.16))
  for i in range(n):
   z=z0+(z1-z0)*(i+1)/n
   if axis=='y':a,b=y0+(y1-y0)*i/n,y1;s.block(x0,x1,min(a,b),max(a,b),z-abs(z1-z0)/n-.02,z,mat)
   else:a,b=x0+(x1-x0)*i/n,x1;s.block(min(a,b),max(a,b),y0,y1,z-abs(z1-z0)/n-.02,z,mat)
 def ramp(s,x0,x1,y0,y1,za,zb,mat='concrete',th=.3,axis='x',**k):
  """A plate you can drive on, from height za at the low coordinate to zb at the high one."""
  q=[(x0,y0,za),(x1,y0,zb if axis=='x'else za),(x1,y1,zb),(x0,y1,za if axis=='x'else zb)];s.slab([q],th,mat,**k)
 def word(s,text,x,y,z,a,wide,high,tint,off=.06,down=False):
  """Letters read from the side they face; a in degrees as in put."""
  n=s.t+math.radians(a);f=np.array([math.sin(n),-math.cos(n)]);SG.word(s.out,text,s.P(x,y),np.array([math.cos(n),math.sin(n)]),f,s.z+z,wide,high,tint,down,off)
def arch(a,w,h):
 """A door shape with a round head, centred at a, for panel()."""
 r=w/2;c=circle(r,10,0,math.pi);rise=min(r,h*.45);return PG([(a-r,-3),(a+r,-3)]+[(a+x,h-rise+y/r*rise)for x,y in c])
door=lambda a,w,h:box(a-w/2,-3,a+w/2,h)
def solid_box(out,G,x,y,a,hx,hy,lo,hi,tint,sink=.06):
 """A plain base-world block for a kit piece, a little smaller than the piece."""
 c,s=math.cos(a),math.sin(a);hx-=sink;hy-=sink;p=PG([(x+c*i*hx-s*j*hy,y+s*i*hx+c*j*hy)for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]);out.both(F.solid(p,lo,hi,F.skin(F.PLAIN,F.tint_of(tint)),None,True))
def solid_round(out,x,y,r,lo,hi,tint,r1=None,n=12):
 a=np.linspace(0,2*math.pi,n+1)[:-1];c=np.c_[np.cos(a),np.sin(a)];k=F.skin(F.PLAIN,F.tint_of(tint))
 if r1 is None:out.both(F.solid(PG(c*r+[x,y]),lo,hi,k,None,True));return
 T=[];V=lambda p,z:(p[0],z,-p[1])
 for i in range(n):
  p,q=c[i],c[(i+1)%n];A,B,C,D=V(p*r+[x,y],lo),V(q*r+[x,y],lo),V(q*r1+[x,y],hi),V(p*r1+[x,y],hi);T+=[[A,B,C],[A,C,D],[V((x,y),hi),D,C]]
 out.both(RF.code(np.array(T),k))
