"""Street dressing by rule: paint, crossings, lamps, signals, parked cars, poles and wires. Works on any list of roads."""
import numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG
from shapely.ops import unary_union,substring
import parts as D
from parts import rgb,put
polys=lambda g,a=.02:[q for q in sh.get_parts(g)if q.geom_type=='Polygon'and q.area>a]
lines=lambda g,a=.3:[q for q in sh.get_parts(g)if q.geom_type=='LineString'and q.length>a]
def at(l,s,d=1.5):
 a=np.array(l.interpolate(max(0,s-d)).coords[0]);b=np.array(l.interpolate(min(l.length,s+d)).coords[0]);u=(b-a)/max(.01,np.hypot(*(b-a)));return np.array(l.interpolate(s).coords[0]),u,np.array([-u[1],u[0]])
def rect(c,u,a0,a1,b0,b1):n=np.array([-u[1],u[0]]);return PG([c+u*a+n*b for a,b in((a0,b0),(a1,b0),(a1,b1),(a0,b1))])
def side(l,o):return lines(l.parallel_offset(abs(o),'left'if o>0 else'right'))if abs(o)>.01 else[l]
class Streets:
 """roads: (name, half width, class, line, lanes each way, parking strip inside the road: (left, right))."""
 def __init__(s,roads,zone,seed=3):
  s.R=np.random.default_rng(seed);s.zone=zone;s.roads=roads;s.J=[];s.white=[];s.yellow=[];s.red=[];s.stop=[];s.cross=[];G=[r[3]for r in roads];T=sh.STRtree(G)
  for i,r in enumerate(roads):
   for j in T.query(r[3].buffer(1.2),predicate='intersects'):
    if j<=i or(roads[j][0]==r[0]and r[3].touches(roads[j][3])):continue
    x=r[3].buffer(1.2).intersection(G[j]);
    for p in sh.get_parts(x):s.J.append((i,int(j),np.array(p.centroid.coords[0])))
  s.keep=[]
  arms={}
  for i,j,p in s.J:arms.setdefault(i,[]).append((j,p));arms.setdefault(j,[]).append((i,p))
  for i,(nm,h,cl,l,nl,pk)in enumerate(roads):
   clear=[]
   for j,p in arms.get(i,[]):
    q=roads[j];c,u,n=at(l,l.project(Pt(p)));v=at(q[3],q[3].project(Pt(p)))[1];sn=max(.45,abs(u[0]*v[1]-u[1]*v[0]));d0=q[1]/sn+abs(u@v)/sn*h*.55+2.4;S=l.project(Pt(p));clear.append((S-d0-6,S+d0+6))
    for sg in(1,-1):
     a=S+sg*d0
     if a+sg*12<0 or a+sg*12>l.length:continue
     if any(k!=j and abs(l.project(Pt(pp))-a)<roads[k][1]+5 and np.hypot(*(pp-p))>1.5 for k,pp in arms[i]):continue
     c,u,n=at(l,a+sg*1.7);toward=-u*sg
     if not zone.contains(Pt(c)):continue
     w=h-.35;s.cross.append((c,u,h))
     for b in np.arange(-w,w-.3,1.05):s.white.append(rect(c,u,-1.7,1.7,b,b+.52))
     # traffic keeps right: the line stops those who come towards the junction
     t=np.array([-toward[1],toward[0]]);e=c-toward*3.;s.white.append(rect(e,toward,-.2,.2,-w,-.15));s.stop.append((e,toward,h,cl,i,j))
     if nl>1 or h>6:
      for k in range(nl):
       m=c-toward*9-t*((k+.5)*3.35);o=s.R.choice(['up','right'])if k==nl-1 else('left'if k==0 and nl>1 else'up');s.white+=arrow(m,toward,o)
   run=l.intersection(zone);keep=run.difference(unary_union([substring(l,max(0,a),min(l.length,b)).buffer(.5)for a,b in clear if b>0 and a<l.length]))if clear else run
   s.keep.append(keep)
   for z in lines(keep,6):
    if nl>1 and h>8:
     for o in(.14,-.14):s.yellow+=[q.buffer(.06,cap_style='flat')for q in side(z,o)]
     for k in range(1,nl):
      for o in(3.35*k,-3.35*k):s.white+=dash(side(z,o),3,6)
     for o in(h-.35,-h+.35):s.white+=[q.buffer(.06,cap_style='flat')for q in side(z,o)]
    elif nl>1:
     s.yellow+=[q.buffer(.07,cap_style='flat')for q in side(z,0)];s.white+=dash(side(z,3.35),3,6)+dash(side(z,-3.35),3,6)
    elif h>3.4:
     m=((h-2.1*bool(pk[0]))-(h-2.1*bool(pk[1])))/2;(s.yellow if h>5 else s.white).extend(dash(side(z,m),2.4,3.6))
     for sg,k in((1,pk[0]),(-1,pk[1])):
      if k:
       for q in side(z,sg*(h-2.15)):s.white.append(q.buffer(.05,cap_style='flat'));s.white+=[rect(*at(q,a)[:2],-.05,.05,0 if(sg>0)==True else-1.9,1.9 if sg>0 else 0)for a in np.arange(.2,q.length,6.1)]
      else:s.red+=[q.buffer(.06,cap_style='flat')for q in side(z,sg*(h-.3))]
 def paint(s,lay):
  U=lambda g:sh.union_all(g,grid_size=.01)if g else PG();w=U(s.white);y=U(s.yellow).difference(w);r=U(s.red).difference(unary_union([w,y]));return w,y,r
 def words(s,t,c,u,wide=2.4,long=5.):
  q,z=D.word(t,1.1);k=np.array([wide/z[0],long/z[1]]);n=np.array([u[1],-u[0]]);s.white+=[PG(c+np.outer(p[:,0]*k[0],n)+np.outer(p[:,1]*k[1],u)).buffer(.01)for p in q]
def dash(ls,on,off):return[substring(z,a,min(a+on,z.length)).buffer(.06,cap_style='flat')for z in ls for a in np.arange(1,z.length-on*.6,on+off)]
def arrow(c,u,k):
 o=[rect(c,u,-2.,.6,-.09,.09)];n=np.array([-u[1],u[0]]);tip=lambda p,d:PG([p+np.array([-d[1],d[0]])*.38,p+d*1.1,p-np.array([-d[1],d[0]])*.38])
 if k=='up':o.append(tip(c+u*.6,u))
 else:d=n if k=='left'else-n;o+=[rect(c+u*.5,d,0,.5,-.1,.1),tip(c+u*.5+d*.5,d)]
 return[unary_union(o)]
CARC=['e8e8e4','d9dbda','2a2d30','4b5054','8c9396','7a1f22','23406b','c9ccca','f2f1ec','3a4a3f','b8b2a4','1f2326','5d6f80']
def dress(S,H,solid,walk,R,wires=(),trees=()):
 """Everything that stands on the pavement or parks at the kerb. solid: shapes to keep clear of."""
 o=[];busy=[];sT=sh.STRtree(solid);tr=np.array(trees if len(trees)else[(1e7,1e7)])[:,:2];cr=np.array([c for c,*_ in S.cross]or[(1e7,1e7)]);zone=S.zone;roadU=unary_union([r[3].buffer(r[1]-.05,cap_style='flat')for r in S.roads]);sh.prepare(roadU);h=lambda p:float(H(p[0],p[1]))
 def add(m,p,u,r=.5,z=None,pitch=0.,s=1.):o.append(('near','n0',put(m,p[0],p[1],(h(p)+.11 if z is None else z),u,pitch,s)));busy.append((p[0],p[1],r))
 def ok(p,r=.5,tree=1.3,road=True,x=2.4):
  q=Pt(p)
  return zone.contains(q)and(not road or not roadU.intersects(q.buffer(r*.7)))and not len(sT.query(q.buffer(r),predicate='intersects'))and np.hypot(*(tr-p).T).min()>tree+r and np.hypot(*(cr-p).T).min()>x and all((p[0]-a)**2+(p[1]-b)**2>(r+c)**2 for a,b,c in busy)
 # signals: on the far right corner of every road with more than one lane, a plain stop sign elsewhere
 for e,u,w,cl,i,j in S.stop:
  n=np.array([-u[1],u[0]]);p=e-n*(w+.75)+u*.2;big=S.roads[j][1]>6 or w>6
  if not ok(p,.3,.6,x=.5):p=p-n*.9
  if not ok(p,.3,.4,x=.3):continue
  if big and min(w,S.roads[j][1])>3.9:add(D.signal(min(w*.72,6.5),int((i+j)%3!=0)*2,S.roads[j][0]),p,u,.5)
  else:add(D.sign('no'if R.random()<.3 else'speed'),p,u,.3)
 for i,(nm,w,cl,l,nl,pk)in enumerate(S.roads):
  off=w+(3.3 if cl=='main'else .6);gap=32 if cl=='main'else 27;k=0
  for z in lines(l.intersection(zone.buffer(8)),10):
   for a in np.arange(6,z.length,gap/2):
    k+=1;sg=1 if k%2 else-1;c,u,n=at(z,a);p=c+n*sg*off
    if ok(p,.25,.9,x=1.5):add(D.lamp(9.5 if cl=='main'else 7.2,2.4 if cl=='main'else 1.5),p,u if sg<0 else-u,.3)
   for a in np.arange(3,z.length,7.5):
    for sg in(1,-1):
     c,u,n=at(z,a+R.uniform(0,3));p=c+n*sg*(off+.25);q=R.random();f=u if sg<0 else-u
     if q<.10 and ok(p,.9):add(D.bench(),p,-f,1.)
     elif q<.17 and ok(p,.4):add(D.bin_(),p,f,.4)
     elif q<.21 and ok(p,.7):add(D.cabinet(R.choice(['8d9a92','a7a89f','6d7f78'])),p,f,.7)
     elif q<.24 and ok(p,.3):add(D.hydrant(),p,f,.3)
     elif q<.28 and ok(p,.3):add(D.sign(R.choice(['no','speed','walk','board'])),p,-f,.3)
     elif q<.34 and ok(p,1.5):
      for b in np.arange(-1.5,1.6,.72):
       if R.random()<.85:add(D.scooter(R.choice(['d8d9d6','2b2e31','8c2a25','2c5c86','e0b43a','4f6b57'])),p+f*b,np.array([-f[1],f[0]])*.97+f*.2,0.)
      busy.append((*p,1.9))
   # cars in the bays
   for sg,on in((1,pk[0]),(-1,pk[1])):
    if not on:continue
    b=w-1.05 if cl!='main'else w+1.25;q=S.keep[i].intersection(z.buffer(.5))
    for y in lines(q,9):
     for a in np.arange(3.2,y.length-2.6,6.1):
      if R.random()>.62:continue
      c,u,n=at(y,a);p=c+n*sg*b;u=u if sg<0 else-u
      if not zone.buffer(3).contains(Pt(p))or len(sT.query(Pt(p).buffer(1.4),predicate='intersects'))or np.hypot(*(tr-p).T).min()<1.6:continue
      z0,z1=h(p-u*1.4),h(p+u*1.4);kd=str(R.choice(['sedan','hatch','suv','van'],p=[.36,.3,.24,.1]));cc='e2b12e'if R.random()<.07 else str(R.choice(CARC));add(D.car(kd,cc),p,u,2.,(z0+z1)/2+.02,(z1-z0)/2.8)
 # poles and wires in the lanes
 W=[]
 for l,w in wires:
  last=None;sg=1
  for a in np.arange(4,l.length,24):
   c,u,n=at(l,a);hit=None
   for g in(1,-1):
    p=c+n*g*sg*(w/2-.3)
    if ok(p,.16,.5,True,.5):hit=p;break
   if hit is None:last=None;continue
   add(D.pole(),hit,u,.25);z=h(hit)+.11
   if last is not None:
    for b,y in((-.8,9.),(0,9.),(.8,9.),(-.5,8.28),(.5,8.28)):
     P=np.array([*(last[0]+np.array([-last[2][1],last[2][0]])*b),last[1]+y]);Q=np.array([*(hit+n*b),z+y]);t=np.linspace(0,1,6);pt=P+(Q-P)*t[:,None];pt[:,2]-=.7*4*t*(1-t)*np.hypot(*(Q-P)[:2])/24
     for i in range(5):W.append(D.tube(pt[i],pt[i+1],.022,rgb('1e2124'),3))
   last=(hit,z,u)
 if W:
  w=np.concatenate(W);m=w.copy();m[:,:,1]=w[:,:,2];m[:,:,2]=-w[:,:,1];k=len(D.tube((0,0,0),(1,0,0),1,(0,0),3))*5
  o+=[('near','n0',m[i:i+k])for i in range(0,len(m),k)]
 return o
