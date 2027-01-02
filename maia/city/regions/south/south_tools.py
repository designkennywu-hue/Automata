"""Small tools for hand-made places: a local frame, blocks that exist both near and far, slopes, rows of wall bays."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG
import fronts as F
from book import yaw
def rgb(c,m=0):
 """A base world colour taken as it is (not one of the sixteen wall colours)."""
 v=[int(c[i:i+2],16)>>3 for i in(0,2,4)];return 65536+(v[0]<<10|v[1]<<5|v[2])
def paint(t,c,shine=0):
 t=np.asarray(t,float)
 if t.shape[2]==3:o=np.zeros((len(t),3,6));o[:,:,:3]=t;t=o
 t=t.copy();t[:,:,3]=rgb(c);t[:,:,4]=shine;t[:,:,5]=0;return t
class Fr:
 """x along the angle, y to the left of it, heights absolute."""
 def __init__(s,out,cx,cy,ang,G):s.o=out;s.c=np.array([cx,cy],float);a=np.radians(ang);s.u=np.array([np.cos(a),np.sin(a)]);s.v=np.array([-s.u[1],s.u[0]]);s.G=G
 def p(s,x,y):return s.c+np.multiply.outer(np.asarray(x,float),s.u)+np.multiply.outer(np.asarray(y,float),s.v)
 def g(s,x,y):q=s.p(x,y);return s.G(q[...,0],q[...,1])
 def rect(s,x0,x1,y0,y1):return PG([s.p(x0,y0),s.p(x1,y0),s.p(x1,y1),s.p(x0,y1)])
 def poly(s,pts):return PG([s.p(*q)for q in pts])
 def yaw(s,dx,dy):return yaw(s.u*dx+s.v*dy)
 def top(s,x0,x1,y0,y1):x,y=np.meshgrid(np.linspace(x0,x1,12),np.linspace(y0,y1,12));z=s.g(x,y);return float(z.min()),float(z.max())
 def put(s,piece,x,y,z=None,d=(0,1),sx=1.,sy=1.,sz=1.,tint='ffffff',seed=None,a=None):
  """z=None: on the ground. d: the way the piece faces, in the frame."""
  if np.size(x)==0 or np.size(y)==0:return
  q=np.atleast_2d(s.p(x,y));zz=s.G(q[:,0],q[:,1])if z is None else z;s.o.put(piece,q[:,0],q[:,1],zz,s.yaw(*d)if a is None else a,sx,sy,sz,tint,np.arange(len(q))*37+int(abs(q[0,0])*7)%997 if seed is None else seed)
 def mass(s,g,z0,z1,mat,c,near=True,base=True,shine=0,e=.012):
  if base:s.o.both(paint(F.solid(g,z0,z1,0,under=True),c,shine))
  if near:s.o.tris(F.solid(g.buffer(e,join_style='mitre'),z0-e,z1+e,0,under=True)[:,:,:3],mat,c)
 def box(s,x0,x1,y0,y1,z0,z1,mat='concrete_t',c='cfc8b8',**k):s.mass(s.rect(x0,x1,y0,y1),z0,z1,mat,c,**k)
 def plate(s,P,th,mat,c,near=True,base=True,up=.012):
  """A flat or sloping slab from four corners (x,y,z) given anticlockwise, th thick."""
  T=[]
  t=[(*s.p(x,y),z)for x,y,z in P];V=lambda q,d:(q[0],q[2]+d,-q[1])
  def quad(a,b,c_,d):T.extend([[a,b,c_],[a,c_,d]])
  a=[V(q,0)for q in t];b=[V(q,-th)for q in t];quad(*a);quad(b[3],b[2],b[1],b[0])
  for i in range(4):j=(i+1)%4;quad(b[i],b[j],a[j],a[i])
  T=np.array(T)
  if base:s.o.both(paint(T,c))
  if near:s.o.tris(T+[0,up,0],mat,c)
 def apron(s,x0,x1,y0,y1,z,mat='concrete_t',c='bdb8ae',side='y'):
  """A slope from a floor at height z (edge y0) down to the ground at edge y1. side x: edges are x0 and x1 along y0..y1."""
  if side=='y':P=[(x0,y0,z),(x1,y0,z),(x1,y1,float(s.g(x1,y1))+.03),(x0,y1,float(s.g(x0,y1))+.03)]
  else:P=[(x0,y0,z),(x0,y1,z),(x1,y1,float(s.g(x1,y1))+.03),(x1,y0,float(s.g(x1,y0))+.03)]
  a=np.array([q[:2]for q in P]);ar=sum(a[i][0]*a[(i+1)%4][1]-a[(i+1)%4][0]*a[i][1]for i in range(4));s.plate(P if ar>0 else P[::-1],.5,mat,c)
 def steps(s,x0,x1,y0,y1,z0,z1,mat='granite',c='c9c4ba'):
  """Stairs from (edge y0, height z0) up to (edge y1, height z1)."""
  n=max(1,int(np.ceil((z1-z0)/.17)))
  for i in range(n):a=y0+(y1-y0)*i/n;s.box(x0,x1,min(a,y1),max(a,y1),z0-.6 if i==0 else z0+(z1-z0)*i/n-.02,z0+(z1-z0)*(i+1)/n,mat,c)
 def rail(s,x0,y0,x1,y1,z,piece='railing-modern',w=2.,tall=1.):
  L=np.hypot(x1-x0,y1-y0);k=max(1,round(L/w));t=(np.arange(k)+.5)/k;dx,dy=(x1-x0)/L,(y1-y0)/L;s.put(piece,x0+(x1-x0)*t,y0+(y1-y0)*t,z,(dy,-dx),sx=L/k/w,sy=tall)
  s.o.both(paint(F.solid(PG([s.p(x0-dy*.03,y0+dx*.03),s.p(x1-dy*.03,y1+dx*.03),s.p(x1+dy*.03,y1-dx*.03),s.p(x0+dy*.03,y0-dx*.03)]),z+tall*.95,z+tall,0),'6f7478'))
 def front(s,a,b,z,n,Fh,bays,tint,style=4,wb=3.2,gh=None,first=None):
  """A wall from a to b (frame points, outside on the right-hand side), n storeys of bays."""
  A,B=s.p(*a),s.p(*b);L=np.hypot(*(B-A));d=(B-A)/L;nn=np.array([d[1],-d[0]]);k=max(1,round(L/wb));t=(np.arange(k)+.5)*L/k;q=A+np.outer(t,d);O=[];ti=F.tint_of(tint);y=yaw(nn);u,v=F.FAM['tile'][1:3]
  for i in range(n):
   h=gh if gh and i==0 else Fh;O.append(F.strip(A,B,z,z+h,F.skin(style,ti,7),0,k*u,0,v))
   m=(first if first and i==0 else bays);nm=np.array([m[(j+i*2)%len(m)]for j in range(k)])
   for w in np.unique(nm):e=nm==w;tall=4.2 if s.o.K.tag(str(w),'h',3.6)>4 else 3.6;s.o.put(str(w),q[e,0],q[e,1],z,y,L/k/s.o.K.tag(str(w),'w',3.2),h/tall,1.,tint,np.arange(e.sum())*91+i)
   z+=h
  s.o.both(np.concatenate(O));return z
