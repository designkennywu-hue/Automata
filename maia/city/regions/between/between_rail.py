"""The railway: one frame along every line (s metres along, t to its left), the track bed, wires, bridge sides, slopes, parked trains."""
import math,numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG,box
from shapely.ops import unary_union
from scipy.spatial import cKDTree
import fronts as F,roofs as RF
from between_lib import Site,solid_box,solid_round,arch
HEAD=.47;M=None
TINT=['5f8f78','4d7d72','7a8f9a','8a5a48'];LIV=['e8e6dc','c9d4d8','d9a22e','2f6c8f']
class Way:
 """A line with heights: z(s) is the top of the deck."""
 def __init__(w,line,z=None,step=4.):
  n=max(2,int(round(line.length/step))+1);w.L=line.length;w.s=np.linspace(0,w.L,n);w.p=sh.get_coordinates(sh.line_interpolate_point(line,w.s));u=np.gradient(w.p,axis=0);u/=np.hypot(*u.T)[:,None];w.u=u;w.n=np.c_[-u[:,1],u[:,0]];w.line=line
  w.z=z(w.p[:,0],w.p[:,1])if callable(z)else np.broadcast_to(np.asarray(z,float),n).copy()
 def at(w,s,t=0.):
  s=np.asarray(s,float);f=lambda a:np.stack([np.interp(s,w.s,a[:,0]),np.interp(s,w.s,a[:,1])],-1);u=f(w.u);u/=np.hypot(u[...,0],u[...,1])[...,None];return f(w.p)+f(w.n)*np.asarray(t,float)[...,None],u
 def h(w,s):return np.interp(s,w.s,w.z)
 def S(w,x,y):return float(w.line.project(Pt(x,y)))
def deckz(P,h):
 K=cKDTree(P)
 def f(x,y):d,i=K.query(np.c_[np.ravel(x),np.ravel(y)],k=3);w=1/(d+.05)**2;return((h[i]*w).sum(1)/w.sum(1)).reshape(np.shape(x))
 return f
def sweep(out,w,a,b,prof,mat,tint='ffffff',near=True,base=None,keep=None,closed=False):
 """Carry a cross section [(t,height above deck)] along a way from station index a to b. Seen from the side left of its drawing direction."""
 P=np.array(prof,float);i=np.arange(a,b+1);A=w.p[i][:,None]+w.n[i][:,None]*P[None,:,0,None];V=np.stack([A[...,0],w.z[i][:,None]+P[None,:,1],-A[...,1]],-1);p,q,r,s=V[:-1,:-1],V[1:,:-1],V[1:,1:],V[:-1,1:];k=slice(None)if keep is None else keep[i][:-1]&keep[i][1:]
 T=np.stack([np.stack([p,r,q],-2),np.stack([p,s,r],-2)],2)[k].reshape(-1,3,3)
 if not len(T):return
 if near:out.tris(T,mat,tint)
 if base:t=RF.code(T,F.skin(F.PLAIN,F.tint_of(base)));out.base('city','b0',t);out.base('distant','f0',t)
def rails(out,w,t,lift=0.,keep=None):
 for g in(-.76,.76):sweep(out,w,0,len(w.s)-1,[(t+g+.035,lift+.3),(t+g+.035,lift+HEAD),(t+g-.035,lift+HEAD),(t+g-.035,lift+.3)],'steel',keep=keep)
def sleepers(out,w,t,lift,keep,name,gap=2.4,lo=0,hi=None):
 s=np.arange(lo+gap/2,(hi or w.L)-gap/2,gap);k=np.interp(s,w.s,keep.astype(float))>.99;s=s[k];p,u=w.at(s,np.full(len(s),t));out.put(name,p[:,0],p[:,1],w.h(s)+lift+.12,np.arctan2(u[:,1],u[:,0]))
def train(out,w,s,t,cars,lift=0.,liv=0,base=True,flip=False,z=None):
 """cars: list of (piece, length, tint) from s forward."""
 for n,l,c in cars:
  p,u=w.at(s+l/2,t);h=float(w.h(s+l/2))+lift+HEAD;a=math.atan2(u[1],u[0]);back=n.endswith('<');n=n.rstrip('<')
  if z is not None and not z(p):s+=l;continue
  out.put(n,p[0],p[1],h,a+(math.pi if back else 0),1,1,1,c)
  if base:
   hi=3.7 if'car'in n or'cab'in n else 3.3 if'wagon-flat'not in n else 1.1;solid_box(out,None,p[0],p[1],a,l/2-.3,1.42,h+.4,h+hi,c if c!='ffffff'else'857b72')
  s+=l
 return s
def unit(n,c):return[('between-cab<',20.3,c)]+[('between-car',20.3,c)]*(n-2)+[('between-cab',20.3,c)]
def goods(r,n,loco=True):
 o=[('between-loco',15.6,['c9522f','2f5d7c','4c7a63'][int(r.integers(3))])]if loco else[];k=int(r.integers(3))
 for i in range(n):
  if r.random()<.15:k=int(r.integers(3))
  o.append([('between-wagon-tank',13.,['3a3d3f','c8cdd0','8a3a32','d6d2c4'][int(r.integers(4))]),('between-wagon-hopper',12.,['7a4a32','4a5a62','8a7a52'][int(r.integers(3))]),('between-wagon-flat',14.,'ffffff')][k])
 return o
def flats(out,w,s,t,cars,lift,r):
 """Containers on the flat wagons of a train."""
 for n,l,c in cars:
  if n.endswith('flat')and r.random()<.85:
   p,u=w.at(s+l/2,t);a=math.atan2(u[1],u[0]);h=float(w.h(s+l/2))+lift+HEAD+1.16;q='2f5d7c d6d2c4 b5482f 3e6b4f c98a2b 5a6a72'.split()[int(r.integers(6))];out.put('works-container-long',p[0],p[1],h,a,1,1,1,q);solid_box(out,None,p[0],p[1],a,6.1,1.2,h,h+2.55,q)
  s+=l
def ground_track(out,pts,G,t0=0,lift=.02,bed=True,step=3.,grade=True):
 """A siding on the ground, or on a given height."""
 w=Way(LS(pts)if not hasattr(pts,'geom_type')else pts,lambda x,y:G(x,y)+lift if callable(G)else np.full(np.shape(x),G+lift),step)
 if grade:k=np.ones(5)/5;z=np.pad(w.z,2,'edge');w.z=np.maximum(np.convolve(z,k,'valid'),w.z-.1)
 keep=np.ones(len(w.s),bool)
 if bed:sweep(out,w,0,len(w.s)-1,[(1.95,-.1),(1.5,.2),(-1.5,.2),(-1.95,-.1)],'gravel')
 rails(out,w,0);sleepers(out,w,0.,0.,keep,'between-sleeper1');return w
def line(out,R,C):
 """Everything on the 31 km of main line."""
 M=R.M;G=lambda x,y:M.H(x,y);Z=deckz(*M.L['railh']);yard=C['yard'];road=C['roads'];over=C['over'];W=[];r=np.random.default_rng(5);town=C['town']
 for i,g in enumerate(M.rail):
  w=Way(g,Z);W.append(w);n=len(w.s);P=sh.points(w.p);join=np.ones(n,bool)
  for o in W[:-1]:join&=sh.distance(o.line,P)>4.2
  w.join=join;w.g=G(w.p[:,0],w.p[:,1]);high=w.z-w.g;iny=sh.contains(yard.buffer(-4),P);onroad=sh.dwithin(road,P,2.);w.high=high;w.iny=iny
  big=(high>2.7)|onroad;big=np.convolve(big,np.ones(3),'same')>0;w.big=big
  sweep(out,w,0,n-1,[(5.95,.02),(5.5,.05),(4.5,.24),(-4.5,.24),(-5.5,.05),(-5.95,.02)],'gravel',keep=join)
  for t in(-2.1,2.1):rails(out,w,t,keep=None if i==0 else join|True)
  sleepers(out,w,0.,0.,join,'between-sleepers')
  # slopes where the bed stands a little above the fields
  low=~big&join&~sh.dwithin(road,P,9.);e=np.clip(high,0,2.7)*1.7+.6
  for sd in(1,-1):
   i_=np.arange(n);A=w.p+w.n*5.98*sd;B=w.p+w.n*(5.98+e)[:,None]*sd;za=w.z-.03;zb=G(B[:,0],B[:,1])-.12;zb=np.minimum(zb,za);V=lambda a,z:np.stack([a[:,0],z,-a[:,1]],-1);a,b=V(A,za),V(B,zb);k=low[:-1]&low[1:];T=np.concatenate([np.stack([a[:-1],b[:-1],b[1:]],1)[k],np.stack([a[:-1],b[1:],a[1:]],1)[k]]);T=T if sd<0 else T[:,::-1]
   if len(T):t=RF.code(T,F.skin(F.PLAIN,F.tint_of('8d9a63')));out.base('city','b0',t);out.base('distant','f0',t);N=T.copy();N[:,:,1]+=.02;out.tris(N,'grass')
  # green iron sides on bridges and long viaducts; brick parapets in the station yard are made there
  s=np.arange(1.5,w.L-1.5,3.);hb=np.interp(s,w.s,(big&~iny&join).astype(float))>.99;ss=s[hb];blk=(ss//400).astype(int)
  for sd in(1,-1):
   p,u=w.at(ss,np.full(len(ss),5.93*sd));a=np.arctan2(u[:,1],u[:,0])+(math.pi if sd>0 else 0)
   for c in range(4):m=blk%4==c;out.put('between-girder',p[m,0],p[m,1],w.h(ss[m])-.02,a[m],1.004,1,1,TINT[c])
   k=big&~iny&join;sweep(out,w,0,n-1,[(5.98*sd,0),(5.98*sd,.66),(5.72*sd,.66),(5.72*sd,0)][::sd],None,near=False,base='5f8f78',keep=k)
  # caps and shoes on the piers of the long viaducts
  for d in np.arange(10,g.length,30):
   c,u=w.at(d);h=float(w.h(d));f=float(G(*c))
   if h-f<2.6 or yard.contains(Pt(c))or M.PIER_OFF.contains(Pt(c)):continue
   q=Site(out,c,math.degrees(math.atan2(u[1],u[0])),h,None);q.block(-1.35,1.35,-4.6,4.6,-2.5,-1.82,'concretePale','cfc8b8');q.block(-1.06,1.06,-3.06,3.06,f-h-1,-2.5,'ashlar_t','c9bfae',base=False);q.block(-1.5,1.5,-3.5,3.5,f-h-1,f-h+.7,'ashlarGrey',base=False)
  # masts and wires
  sm=[];d=12.;q=0
  while d<w.L-8:
   c,_=w.at(d)
   if np.interp(d,w.s,join.astype(float))>.99 and not any(Pt(c).distance(o)<9 for o in over)and not C['station'].contains(Pt(c)):sm.append(d);d+=46;q+=1
   else:d+=6
  sm=np.array(sm);side=np.where(np.arange(len(sm))%2>0,1,-1);both=np.interp(sm,w.s,(high>0).astype(float))>0
  for sd in(1,-1):
   p,u=w.at(sm,np.full(len(sm),5.02*sd));f=-np.c_[-u[:,1],u[:,0]]*sd;out.put('between-mast',p[:,0],p[:,1],w.h(sm)+.16,np.arctan2(f[:,0],-f[:,1]))
   z=w.h(sm)+.16
   for x,y in zip(p[::1],z):solid_box(out,None,x[0],x[1],0,.16,.16,y,y+7.1,'8b969e',0)
  wire=[]
  for a,b in zip(sm[:-1],sm[1:]):
   if b-a>90:continue
   for sd in(1,-1):
    for t,h,sag in((1.92,7.2,1.05),(2.32,5.66,0.)):
     q=np.linspace(a,b,6);p,_=w.at(q,np.full(6,t*sd));z=w.h(q)+h-sag*(1-(2*(q-a)/(b-a)-1)**2)
     X=np.c_[p[:,0],z,-p[:,1]];wire.append((X[:-1],X[1:]))
  if wire:cable(out,np.concatenate([a for a,_ in wire]),np.concatenate([b for _,b in wire]))
  # signals, relay boxes, shrubs on the slopes
  for d in np.arange(180,w.L-60,430):
   d+=r.uniform(-60,60);c,u=w.at(d,-4.85);o=abs(sm-d).min()if len(sm)else 99
   if o<4 or C['station'].buffer(20).contains(Pt(c))or not np.interp(d,w.s,join.astype(float))>.99:continue
   out.put('between-tracksignal',*c,float(w.h(d))+.15,math.atan2(u[1],u[0])-math.pi/2);c,_=w.at(d+6,-4.9);out.put('between-relay',*c,float(w.h(d+6))+.15,math.atan2(u[1],u[0]))
  s=np.arange(3,w.L,7.)+r.uniform(-3,3,len(np.arange(3,w.L,7.)));t=(6.4+r.uniform(0,2.6,len(s)))*r.choice([-1,1],len(s));m=(np.interp(s,w.s,low.astype(float))>.99)&(r.random(len(s))<.55);p,_=w.at(s[m],t[m]);z=G(p[:,0],p[:,1]);N=['grassTall','shrubLoose','grassGreen','flowerBedMeadow','shrubLaurel','grassTall'];k=r.integers(len(N),size=m.sum())
  h=np.interp(s[m],w.s,w.z);z=np.maximum(z,h-(abs(t[m])-5.98)/1.7)
  for j,nm in enumerate(N):q=k==j;v=r.uniform(.7,1.2,q.sum());out.put(nm,p[q,0],p[q,1],z[q]-.1,r.uniform(0,6.28,q.sum()),v,v,v)
  # a fence along the line through the town
  s=np.arange(1,w.L,2.);t=5.98+np.interp(s,w.s,e)+.5;f=(np.interp(s,w.s,(low&~iny).astype(float))>.99)
  for sd in(1,-1):
   p,u=w.at(s,t*sd);k=f.copy();pt=sh.points(p);k&=sh.contains(town,pt)&~sh.dwithin(road,pt,11.)&~sh.dwithin(C['allroads'],pt,1.5);z=G(p[:,0],p[:,1]);out.put('fence-chain',p[k,0],p[k,1],z[k]-.03,np.arctan2(u[k,1],u[k,0]))
 return W
def cable(out,a,b,t=.018):
 """Thin wires between 3D points: two crossed ribbons each."""
 d=b-a;s=np.stack([-d[:,2],np.zeros(len(d)),d[:,0]],-1);s/=np.linalg.norm(s,axis=1)[:,None];T=[]
 for o in(s*t,np.array([[0,t,0]])+s*0):
  p,q,r_,w=a-o,a+o,b+o,b-o;T+=[np.stack([p,q,r_],1),np.stack([p,r_,w],1),np.stack([p,r_,q],1),np.stack([p,w,r_],1)]
 out.tris(np.concatenate(T),'iron')
def parked(out,W,C):
 """Trains that stand on the main lines, away from stations."""
 r=np.random.default_rng(8);n=0;no=unary_union([o.buffer(3)for o in C['over']]+[C['station'].buffer(40)])
 for i,w in enumerate(W):
  for d in np.arange(700 if i else 350,w.L-400,1500 if i==0 else 1700):
   for sd in((1,)if r.random()<.6 else(1,-1)):
    s=d+r.uniform(-250,250);t=2.1*sd
    if r.random()<.55:cars=unit(int(r.integers(3,6)),LIV[int(r.integers(4))])
    else:cars=goods(r,int(r.integers(7,13)))
    L=sum(c[1]for c in cars);q=sh.ops.substring(w.line,max(0,s),min(w.L,s+L))
    if s<20 or s+L>w.L-20 or q.intersects(no)or not np.all(np.interp(np.linspace(s,s+L,20),w.s,w.join.astype(float))>.99):continue
    train(out,w,s,t,cars);flats(out,w,s,t,cars,0.,r);n+=1
 print('trains on the line',n)
