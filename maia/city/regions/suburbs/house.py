"""Houses of the suburbs and villages. A House is a set of upright boxes with roofs in a local frame: x along the street (right as seen from it), v into the plot, heights absolute.
Walls, roofs, steps and chimneys go into the base world in their true colours; the same shapes with real materials, plus windows, doors and porches from the kit, go near."""
import numpy as np
from book import yaw
N='suburbs-'
def rgb(c):return 65536+((int(c[:2],16)>>3)<<10)+((int(c[2:4],16)>>3)<<5)+(int(c[4:6],16)>>3)
def dark(c,k=.8):return''.join('%02x'%int(min(255,int(c[i:i+2],16)*k))for i in(0,2,4))
GLASS='3a4a55'
FAR=dict(woodDark='4e4238',wood='8f6c48',woodGrey='8f8a80',cladDark='34373a',paintK='1e2022',woodPale='c0ab8c',gravel='8b8a85',rubble='a89c88',brickRed='8c5546')
NOGO=lambda q:np.ones(len(q),bool)  # set by build.py: False in a driving lane
WIN={}  # name -> width, height of the opening, filled from the kit's tags
def learn(K):
 for n in K.names:
  if n.startswith(N):
   w,h=K.tag(n,'ww'),K.tag(n,'wh')
   if w:WIN[n[len(N):]]=(w,h)
class House:
 def __init__(s,out,O,X,G,R,mx=1):
  """O: plan point of x = 0, v = 0. X: unit vector along the street. mx = -1 mirrors everything."""
  s.o=out;s.O=np.array(O,float);s.X=np.array(X,float)*mx;s.V=np.array([-X[1],X[0]],float);s.G=G;s.R=R;s.mx=mx;s.v=[];s.blk=[];s.N={};s.B=[];s.F=[];s.it=[];s.slopes=[];s.wallcol='e8e2d4';s.trim='f4f2ea';s.acc='2f5a46';s.roofm='roofTile_t';s.roofc='6b6460';s.mat='clap_t';s.foot='9a948a';s.footm='concrete_t';s.gmat=s.gcol=None;s.wall2='e8e2d4';s.pitch=.5;s.post='square';s.shut=None;s.stonef=False;s.arch=False;s.doors=['d-panel','d-craft'];s.wins=['w-sash'];s.chm='brick_t';s.chc='8c5546';s.wood=[];s.dk=[];s.back=None;s.fbox=0.
 def P(s,x,v):return s.O+s.X*x+s.V*v
 def g(s,x,v):x=np.asarray(x,float);v=np.asarray(v,float);q=s.O+np.multiply.outer(x,s.X)+np.multiply.outer(v,s.V);return s.G(q[...,0],q[...,1])
 def W(s,p):q=s.O+s.X*p[0]+s.V*p[1];return(q[0],p[2],-q[1])
 def D(s,nx,nv,nz=0.):q=s.X*nx+s.V*nv;return np.array([q[0],nz,-q[1]])
 # ---- raw faces; points are (x, v, height), turned to face `to`
 def face(s,P,to,mat=None,tint=None,near=True,base=True,col=None,m=0,lift=0.):
  A=np.array([s.W(p)for p in P]);n=np.cross(A[1]-A[0],A[2]-A[0]);d=s.D(*to);d=d/max(1e-6,np.linalg.norm(d));lift=lift or(.03 if near and base else 0.)
  if n@d<0:A=A[::-1]
  T=[[A[0],A[i],A[i+1]]for i in range(1,len(A)-1)]
  if near:s.N.setdefault((mat or s.mat,tint or s.wallcol),[]).extend((np.array(T)+d*lift).tolist())
  if base:
   c=rgb(col or FAR.get(mat or s.mat)or tint or s.wallcol);s.B+= [[[*p,c,m,0]for p in t]for t in T]
 def box(s,x0,x1,v0,v1,lo,hi,mat,tint='ffffff',near=True,base=True,col=None,skip='',under=False):
  k=dict(mat=mat,tint=tint,near=near,base=base,col=col)
  if'f'not in skip:s.face([(x0,v0,lo),(x1,v0,lo),(x1,v0,hi),(x0,v0,hi)],(0,-1),**k)
  if'b'not in skip:s.face([(x0,v1,lo),(x1,v1,lo),(x1,v1,hi),(x0,v1,hi)],(0,1),**k)
  if'l'not in skip:s.face([(x0,v0,lo),(x0,v1,lo),(x0,v1,hi),(x0,v0,hi)],(-1,0),**k)
  if'r'not in skip:s.face([(x1,v0,lo),(x1,v1,lo),(x1,v1,hi),(x1,v0,hi)],(1,0),**k)
  if't'not in skip:s.face([(x0,v0,hi),(x1,v0,hi),(x1,v1,hi),(x0,v1,hi)],(0,0,1),**k)
  if under:s.face([(x0,v0,lo),(x1,v0,lo),(x1,v1,lo),(x0,v1,lo)],(0,0,-1),**k)
 def beam(s,a,b,w,h,mat,tint,base=False):
  """A stick between two points (x, v, height): front, bottom and top faces only."""
  a,b=np.array(a,float),np.array(b,float);d=b-a;e=np.array([-d[1],d[0],0.]);l=np.hypot(*e[:2]);e=e/l*w/2 if l>.01 else np.array([w/2,0,0]);u=np.array([0,0,h/2])if l>.01 else np.array([0,h/2,0]);q=lambda p,i,j:p+e*i+u*j
  for i,j,i2,j2,to in((-1,-1,-1,1,-e),(1,-1,1,1,e),(-1,1,1,1,u),(-1,-1,1,-1,-u)):t=to/max(1e-6,np.linalg.norm(to));s.face([q(a,i,j),q(b,i,j),q(b,i2,j2),q(a,i2,j2)],tuple(t),mat,tint,True,base)
 # ---- masses
 def vol(s,x0,x1,v0,v1,lo,hi,mat=None,tint=None,skip=''):
  s.v.append(dict(x0=x0,x1=x1,v0=v0,v1=v1,lo=lo,hi=hi,mat=mat or s.mat,tint=tint or s.wallcol,skip=skip));return len(s.v)-1
 def line(s,i,side):
  q=s.v[i]
  return dict(f=((q['x0'],q['v0']),(1,0),(0,-1),q['x1']-q['x0']),b=((q['x0'],q['v1']),(1,0),(0,1),q['x1']-q['x0']),l=((q['x0'],q['v0']),(0,1),(-1,0),q['v1']-q['v0']),r=((q['x1'],q['v0']),(0,1),(1,0),q['v1']-q['v0']))[side]
 def hid(s,i,x,v,lo,hi):
  return any(j!=i and q['x0']-.02<x<q['x1']+.02 and q['v0']-.02<v<q['v1']+.02 and q['lo']<hi and q['hi']>lo for j,q in enumerate(s.v))or any(x0<x<x1 and v0<v<v1 and a<hi and b>lo for x0,x1,v0,v1,a,b in s.blk)
 def finish_walls(s,skirt='9a948a'):
  for i,q in enumerate(s.v):
   for side in'fblr':
    if side in q['skip']:continue
    a,d,n,L=s.line(i,side);ax=0 if side in'fb'else 1;c=a[1-ax];ks={0.,L}
    for j,o in enumerate(s.v):
     if j!=i and(o['v0']-.01<=c+n[1]*.05<=o['v1']+.01 if ax==0 else o['x0']-.01<=c+n[0]*.05<=o['x1']+.01):
      for e in((o['x0'],o['x1'])if ax==0 else(o['v0'],o['v1'])):
       if 0<e-a[ax]<L:ks.add(e-a[ax])
    ks=sorted(ks);run=[]
    for k0,k1 in zip(ks[:-1],ks[1:]):
     if k1-k0<.02:continue
     m=(k0+k1)/2;x,v=a[0]+d[0]*m+n[0]*.05,a[1]+d[1]*m+n[1]*.05;z=q['lo']
     for j,o in enumerate(s.v):
      if j!=i and o['x0']<=x<=o['x1']and o['v0']<=v<=o['v1']and o['lo']<=z+.6:z=max(z,o['hi'])
     if z>q['hi']-.03:continue
     if run and run[-1][2]==z and abs(run[-1][1]-k0)<.01:run[-1][1]=k1
     else:run.append([k0,k1,z])
    for k0,k1,z in run:
     A=(a[0]+d[0]*k0,a[1]+d[1]*k0);B=(a[0]+d[0]*k1,a[1]+d[1]*k1)
     f=q.get('foot')
     if f is not None and z<f<q['hi']:
      s.face([(*A,z),(*B,z),(*B,f),(*A,f)],n,q.get('footm','concrete_t'),q.get('footc',skirt),lift=.05);z=f
     s.face([(*A,z),(*B,z),(*B,q['hi']),(*A,q['hi'])],n,q['mat'],q['tint'],lift=.05)
 # ---- things on walls
 def on(s,i,side,t,z,name,tint=None,far=None,sx=1.,sy=1.,force=False,busy=.14,gap=True):
  """Window or door `name`, its middle t metres along the side, foot at z. Left out where another part of the house is in the way."""
  w,h=WIN.get(name,(.9,1.));w*=sx;h*=sy;a,d,n,L=s.line(i,side);q=s.v[i]
  if not force:
   if t-w/2<.18 or t+w/2>L-.18 or z+h>q['hi']-.08+(1.9 if q.get('gab')and side in q['gab']else 0):return False
   for e in(-w/2-.1,0,w/2+.1):
    if s.hid(i,a[0]+d[0]*(t+e)+n[0]*.35,a[1]+d[1]*(t+e)+n[1]*.35,z+.1,z+h):return False
   for o in s.F:
    if o[0]==i and o[1]==side and abs(o[2]-t)<(o[4]+w)/2+busy and o[3]<z+h+.1 and o[3]+o[5]>z-.1:return False
  s.F.append((i,side,t,z,w,h))
  if gap:
   c=far or GLASS;k=.06;q4=[(a[0]+d[0]*(t+e*w/2)+n[0]*k,a[1]+d[1]*(t+e*w/2)+n[1]*k,z+f*h)for e,f in((-1,0),(1,0),(1,1),(-1,1))];s.face(q4,n,near=False,col=c,m=2 if far is None else 0)
  s.hang(name,a[0]+d[0]*t,a[1]+d[1]*t,z,n,tint or s.trim,sx,sy);return True
 def hang(s,name,x,v,z,n,tint='ffffff',sx=1.,sy=1.,sz=1.,off=.05,full=False):
  w=s.X*n[0]+s.V*n[1];p=s.P(x,v)+w*off;s.o.put(name if full else N+name,p[0],p[1],z,yaw(w),sx,sy,sz,tint,int(s.R.integers(4096)))
 def win(s,i,side,t,z,name,shut=None,box=False,tint=None,sx=1.,sy=1.):
  if not s.on(i,side,t,z,name,tint,sx=sx,sy=sy):return False
  w,h=WIN[name];w*=sx;h*=sy;a,d,n,L=s.line(i,side)
  if shut and w<2.2 and h>1.05:
   for e in(-1,1):s.hang(shut,a[0]+d[0]*(t+e*(w/2+.34)),a[1]+d[1]*(t+e*(w/2+.34)),z,n,s.acc,1.,h/1.4)
  if box:s.hang('windowbox-trail'if s.R.random()<.5 else'windowbox',a[0]+d[0]*t,a[1]+d[1]*t,z-.34,n,s.acc,min(1.1,w/1.6),1.,1.,off=-.24,full=True)
  return True
 def auto(s,i,sides,floors,kinds,gap=2.9,share=.85,shut=None,sill=.85,box=0.):
  """Evenly spaced windows wherever a side is free."""
  for side in sides:
   L=s.line(i,side)[3];m=max(1,int(round((L-.6)/gap)))
   for z in floors:
    for k in range(m):
     if s.R.random()<share:nm=kinds[int(s.R.integers(len(kinds)))];s.win(i,side,(k+.5)*L/m,z+max(.1,min(sill,2.2-WIN[nm][1])),nm,shut,s.R.random()<box)
 # ---- roofs. Planes are given from above; a slab with thickness is laid near, the plain plane far
 def plane(s,P,mat=None,tint=None,th=.16,edge=None):
  P=[tuple(p)for p in P];mat=mat or s.roofm;tint=tint or s.roofc;A=np.array([s.W(p)for p in P]);n=np.cross(A[1]-A[0],A[2]-A[0])
  if n[1]<0:P=P[::-1];A=A[::-1]
  s.face(P,(0,0,1),mat,tint,lift=.06);U=[(x,v,z-th)for x,v,z in P];s.face(U,(0,0,-1),edge or'paintW',s.trim if edge is None else'ffffff',base=True,col=dark(s.trim,.7),lift=0.)
  c=np.mean(P,axis=0)
  for p,q,a,b in zip(P,P[1:]+P[:1],U,U[1:]+U[:1]):
   m=np.array([p[0]+q[0],p[1]+q[1]])/2-c[:2];e=np.array([q[1]-p[1],p[0]-q[0]]);e=e if e@m>0 else-e;e=e/max(1e-6,np.hypot(*e));s.face([a,b,(q[0],q[1],q[2]+.06),(p[0],p[1],p[2]+.06)],tuple(e),'paint_t',s.trim,base=False)
 def gable(s,x0,x1,v0,v1,z,rise,axis='x',ov=.5,gv=.35,mat=None,tint=None,ends='01',wall=None,wtint=None,rm=None,rc=None,vent=None,band=True):
  """Two slopes with the ridge along `axis`. ends: which gable ends (0 low end, 1 high end) get a wall."""
  sw=axis!='x';a0,a1,b0,b1=(x0,x1,v0,v1)if not sw else(v0,v1,x0,x1);m=(b0+b1)/2;w=(b1-b0)/2;dr=rise/w*ov;Q=(lambda a,b,h:(a,b,h))if not sw else(lambda a,b,h:(b,a,h));g0=gv if'0'in ends else-.02;g1=gv if'1'in ends else-.02
  A=[Q(a0-g0,b0-ov,z-dr),Q(a1+g1,b0-ov,z-dr),Q(a1+g1,m,z+rise),Q(a0-g0,m,z+rise)];B=[Q(a0-g0,b1+ov,z-dr),Q(a1+g1,b1+ov,z-dr),Q(a1+g1,m,z+rise),Q(a0-g0,m,z+rise)];s.plane(A,rm,rc);s.plane(B,rm,rc);s.slopes+=[(A,rise/w),(B,rise/w)];s.blk.append((min(x0,x1),max(x0,x1),v0,v1,z,z+rise*.55))
  for e,a,sg in(('0',a0,-1),('1',a1,1)):
   if e in ends:
    n=(sg,0)if not sw else(0,sg);s.face([Q(a,b0,z),Q(a,b1,z),Q(a,m,z+rise)],n,wall or s.mat,wtint or s.wallcol,lift=.05)
    if band:
     q=a+sg*.08;s.beam(Q(q,b0-.05,z+.02),Q(q,b1+.05,z+.02),.06,.2,'paint_t',s.trim)
    if vent and rise>1.1:
     h=WIN[vent][1];p=Q(a,m,0);s.face([(p[0]+(0 if not sw else k)+n[0]*.06,p[1]+(k if not sw else 0)+n[1]*.06,z+.42*rise-.2+j)for k,j in((-.3,0),(.3,0),(.3,h*.9),(-.3,h*.9))],n,near=False,col=GLASS,m=2);s.hang(vent,p[0],p[1],z+.42*rise-.25,n,s.trim)
 def hip(s,x0,x1,v0,v1,z,rise,ov=.5,rm=None,rc=None):
  w,d=x1-x0,v1-v0;k=rise/(min(w,d)/2)*ov;X0,X1,V0,V1=x0-ov,x1+ov,v0-ov,v1+ov;h=min(w,d)/2;zz=z-k;t=z+rise
  if w>=d:
   m=(v0+v1)/2;a,b=(x0+h,m,t),(x1-h-.01,m,t)
   T=[[(X0,V0,zz),(X1,V0,zz),b,a],[(X0,V1,zz),(X1,V1,zz),b,a],[(X0,V0,zz),(X0,V1,zz),a],[(X1,V0,zz),(X1,V1,zz),b]]
  else:
   m=(x0+x1)/2;a,b=(m,v0+h,t),(m,v1-h-.01,t);T=[[(X0,V0,zz),(X0,V1,zz),b,a],[(X1,V0,zz),(X1,V1,zz),b,a],[(X0,V0,zz),(X1,V0,zz),a],[(X0,V1,zz),(X1,V1,zz),b]]
  for q in T:s.plane(q,rm,rc)
  s.slopes+=[(q,rise/h)for q in T[:2]];s.blk.append((x0,x1,v0,v1,z,z+rise*.5))
 def shed(s,x0,x1,v0,v1,z,rise,high='b',ov=.45,wall=None,wtint=None,rm=None,rc=None,walls=True):
  """One slope, rising towards side `high`."""
  hz=lambda x,v:z+rise*dict(b=(v-v0)/(v1-v0),f=(v1-v)/(v1-v0),r=(x-x0)/(x1-x0),l=(x1-x)/(x1-x0))[high];c=[(x0-ov,v0-ov),(x1+ov,v0-ov),(x1+ov,v1+ov),(x0-ov,v1+ov)];P=[(x,v,hz(x,v))for x,v in c];s.plane(P,rm,rc);s.slopes.append((P,rise/((v1-v0)if high in'fb'else(x1-x0))))
  if walls:
   for side,(a,b),n in(('f',((x0,v0),(x1,v0)),(0,-1)),('b',((x0,v1),(x1,v1)),(0,1)),('l',((x0,v0),(x0,v1)),(-1,0)),('r',((x1,v0),(x1,v1)),(1,0))):
    za,zb=hz(*a),hz(*b)
    if max(za,zb)-z>.05:s.face([(*a,z),(*b,z),(*b,max(zb,z+.001)),(*a,max(za,z+.001))],n,wall or s.mat,wtint or s.wallcol,lift=.05)
 def flat(s,x0,x1,v0,v1,z,ov=.6,th=.28,tint=None,top='8b8a85'):
  """A flat roof as a thin slab that reaches past the walls."""
  s.box(x0-ov,x1+ov,v0-ov,v1+ov,z,z+th,'paint_t',tint or s.trim,skip='t',under=True);s.face([(x0-ov,v0-ov,z+th),(x1+ov,v0-ov,z+th),(x1+ov,v1+ov,z+th),(x0-ov,v1+ov,z+th)],(0,0,1),'gravel','ffffff',col=top);s.blk.append((x0,x1,v0,v1,z,z+th))
 def chimney(s,x,v,lo,hi,w=.9,d=.7,mat='brick_t',tint='8c5546'):
  s.box(x-w/2,x+w/2,v-d/2,v+d/2,lo,hi,mat,tint);s.box(x-w/2-.08,x+w/2+.08,v-d/2-.08,v+d/2+.08,hi,hi+.14,'concrete_t','cfc8b8',base=False)
  for e in(-.2,.2)if w>.8 else(0,):s.box(x+e-.11,x+e+.11,v-.11,v+.11,hi+.14,hi+.5,'terracotta_t','b5694a',base=False)
 def dorm(s,x,v,z,w=1.5,depth=2.6,front=-1,kind='cott',rise=.75,wall=None,wtint=None):
  """A small gabled window house on a slope that faces the street (front = -1) or the garden (1). v, z: its front wall and foot."""
  a,b=(v,v+depth)if front<0 else(v-depth,v);h=1.5;m,t=wall or s.mat,wtint or s.wallcol;s.box(x-w/2,x+w/2,a,b,z,z+h,m,t,skip='t'+('b'if front<0 else'f'));n=(0,front)
  s.face([(x-w/2,v,z+h),(x+w/2,v,z+h),(x,v,z+h+rise)],n,m,t,lift=.0);o=.22;f=v+front*.25;e=b if front<0 else a
  for g in(-1,1):s.plane([(x+g*(w/2+o),f,z+h-o*rise/(w/2)),(x+g*(w/2+o),e,z+h-o*rise/(w/2)),(x,e,z+h+rise),(x,f,z+h+rise)])
  s.face([(x-.5,v+front*.06,z+.25),(x+.5,v+front*.06,z+.25),(x+.5,v+front*.06,z+1.35),(x-.5,v+front*.06,z+1.35)],n,near=False,col=GLASS,m=2);s.hang(kind,x,v,z+.2,n,s.trim,min(1,(w-.3)/WIN[kind][0]),min(1,1.15/WIN[kind][1]))if 0 else s.hang('w-'+kind,x,v,z+.22,n,s.trim,min(1,(w-.35)/WIN['w-'+kind][0]),min(1,1.15/WIN['w-'+kind][1]))
 def solar(s,n=8):
  """Panels laid on the sunniest slope."""
  best=max(s.slopes,key=lambda q:-np.array(s.W(q[0][0]))@(0,0,-1)+np.array(s.W(q[0][-1]))@(0,0,-1)if 0 else s._sun(q),default=None)
  if best is None or best[1]>1.2:return
  P=np.array(best[0][:4],float)
  if len(P)<4:return
  a,b,c,d=P;L=min(np.hypot(*(b-a)[:2]),np.hypot(*(c-d)[:2]));H=np.linalg.norm((c+d-a-b)/2)
  if L<3 or H<2.2:return
  nx=min(n,int((L-1)/1.1));ny=min(2,int((H-.8)/1.75))
  q=lambda u,w:a+(b-a)*u+((d-a)+((c-b)-(d-a))*u)*w
  for j in range(ny):
   w0=.2+j*1.72/H;w1=w0+1.62/H;u0=.5-nx*.55/np.hypot(*(b-a)[:2]);u1=1-u0;Q=[q(u0,w0),q(u1,w0),q(u1,w1),q(u0,w1)];s.face([(p[0],p[1],p[2]+.13)for p in Q],(0,0,1),'solarK','ffffff',col='1c2536',m=1)
   for i in range(nx+1):u=u0+(u1-u0)*i/nx;e,f=q(u,w0),q(u,w1);e[2]+=.2;f[2]+=.2;s.beam(e,f,.04,.02,'alu','ffffff')
 def _sun(s,q):P=q[0];a=s.P(*((np.array(P[0])+P[1])/2)[:2]);b=s.P(*((np.array(P[-1])+P[-2])/2)[:2]);return(b-a)[1]
 # ---- porches, steps
 def steps(s,x,v,z,w=1.4,n=(0,-1),mat='concrete_t',tint='b8b2a6',stop=None):
  """Steps down from height z at the wall point to the ground outside. Returns how far they reach."""
  g=float(s.g(x+n[0]*.8,v+n[1]*.8));k=int(np.ceil((z-g)/.18))
  if k<1 or k>12:return 0.
  for i in range(k):
   h=z-.02-(z-g)*i/k;o0,o1=.3*i,.3*(i+1);c=[(x-w/2,x+w/2,v-o1,v-o0),(x-w/2,x+w/2,v+o0,v+o1)][n[1]>0]if n[1]else((x-o1,x-o0,v-w/2,v+w/2)if n[0]<0 else(x+o0,x+o1,v-w/2,v+w/2));s.box(*c,g-.3,h,mat,tint)
  return .3*k
 def deck(s,x0,x1,v0,v1,z,mat='woodGrey',tint='ffffff',col='9a8c78',side=None):
  s.dk.append((min(x0,x1),max(x0,x1),v0,v1));lo=float(s.g([x0,x1,x0,x1],[v0,v0,v1,v1]).min())-.4;s.box(x0,x1,v0,v1,lo,z,side or mat,tint,skip='t',col=col);s.face([(x0,v0,z),(x1,v0,z),(x1,v1,z),(x0,v1,z)],(0,0,1),mat,tint,col=col)
 def posts(s,pts,z,h,kind,tint=None,sx=1.):
  z_,h_=z,h
  for x,v in pts:
   p=s.P(x,v);g=float(s.g(x,v));z,h=z_,h_
   if-50<g-z<-.02 and not any(a-.05<=x<=b+.05 and c-.05<=v<=d+.05 for a,b,c,d in s.dk):h+=z-g+.04;z=g-.04 # down to the ground
   s.o.put(N+'p-'+kind,p[0],p[1],z,yaw(-s.V),sx,h/2.5,sx,tint or s.trim,0);s.box(x-.07,x+.07,v-.07,v+.07,z,z+h,'paint_t',s.trim,near=False,skip='t')
 def rails(s,x0,v0,x1,v1,z,tint=None):
  a,b=np.array([x0,v0]),np.array([x1,v1]);L=np.hypot(*(b-a))
  if L<.5:return
  k=max(1,round(L));d=(b-a)/L;n=s.X*-d[1]+s.V*d[0]
  for i in range(k):q=a+d*(i+.5)*L/k;p=s.P(*q);s.o.put(N+'rail',p[0],p[1],z,yaw(n),L/k,1.,1.,tint or s.trim,0)
 def lamp(s,i,side,t,z):a,d,n,L=s.line(i,side);s.hang('wall-lamp',a[0]+d[0]*t,a[1]+d[1]*t,z,n,off=.05,full=True)
 # ---- free things on the ground, put down together at the end
 def item(s,name,x,v,a=None,k=1.,tint='ffffff',dz=0.,full=False,sy=None,sx=None):
  p=s.P(x,v);s.it.append((name if full or name.startswith(N)else N+name,p[0],p[1],dz,s.R.uniform(0,6.28)if a is None else a,k if sx is None else sx,k if sy is None else sy,k,tint,int(s.R.integers(4096))))
 def facing(s,nx,nv):return yaw(s.X*nx+s.V*nv)
 def done(s):
  for i,m,f in s.wood:s.v[i].update(mat=m,tint='ffffff')
  s.finish_walls()
  for(m,t),q in s.N.items():s.o.tris(np.array(q),m,t)
  if s.B:s.o.both(np.array(s.B,float))
  if s.it:
   ok=NOGO(np.array([q[1:3]for q in s.it],float));s.it=[q for q,k in zip(s.it,ok)if k]
  if s.it:
   z=s.G(np.array([q[1]for q in s.it]),np.array([q[2]for q in s.it]))
   for q,h in zip(s.it,z):
    if h>-1e8:s.o.put(q[0],q[1],q[2],h+q[3],q[4],q[5],q[6],q[7],q[8],q[9])
 def rects(s):return[(q['x0'],q['x1'],q['v0'],q['v1'])for q in s.v]
