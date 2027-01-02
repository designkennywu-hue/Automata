"""Streets by rule: paint, crossings, signals, signs, lamps, trees in pits, parked cars, poles and wires, seats, bins, cafe tables, drains.
Nothing stands in a driving lane, in front of a door, on a crossing, across a drive or inside a building."""
import numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG
from scipy.spatial import cKDTree
from book import yaw
from fronts import flat
lines=lambda g,a=.3:[q for q in sh.get_parts(g)if q.geom_type=='LineString'and q.length>a]
HALF=dict(avenue=10.25,street=6.75,old=3.,hill=4.);KERB=dict(avenue=12.75,street=9.25);WALLS=dict(avenue=24.5,street=20.);LANES=dict(avenue=3,street=2)
URBAN={'exch','quay','hotel','old','south'}
NAME_A='Linden Tally Press Dock Ferry Bell Cooper Weaver Salt Lantern Orchard Mill Chandler Foundry Rope Glass Larch Quarry Heron Candle Tanner Granary Ember Willow Anchor Plume Signal Marble Cinder Barley Thistle Fuller Osier Ladder Saddler Juniper Beacon Otter Mason Sparrow Tinder Copper Hollow Maple Kestrel Brewer Pike Turner Alder Ash Garnet Wren Poplar Carter'.split();NAME_B='Street Street Street Lane Row Place Walk Terrace Hill Way'.split()
def street_name(x,y):k=int(abs(x)*7.3+abs(y)*13.1);return NAME_A[k%len(NAME_A)]+' '+NAME_B[(k//53)%len(NAME_B)]
def rect(c,u,a0,a1,b0,b1):
 n=np.array([-u[1],u[0]]);return PG([c+u*a+n*b for a,b in((a0,b0),(a1,b0),(a1,b1),(a0,b1))])
def at(l,s,d=1.2):
 """Points, headings and left hand sides along a line."""
 s=np.atleast_1d(s);p=sh.get_coordinates(sh.line_interpolate_point(l,np.clip(s,0,l.length)));a=sh.get_coordinates(sh.line_interpolate_point(l,np.clip(s-d,0,l.length)));b=sh.get_coordinates(sh.line_interpolate_point(l,np.clip(s+d,0,l.length)));u=b-a;u/=np.maximum(np.hypot(*u.T),1e-6)[:,None];return p,u,np.c_[-u[:,1],u[:,0]]
class Net:
 """roads: dicts with name, half (carriageway), cls (avenue, street, side, lane), line, wall (half width house to house), st (district), own, pk (bays left, right)."""
 def __init__(s,roads):
  s.R=roads;s.T=sh.STRtree([r['line']for r in roads])
  s.nodes=[s._nodes(i)if roads[i]['own']else[]for i in range(len(roads))]
 def _nodes(s,i):
  """Junctions along road i: (place along it, point, [(other road, sine of the angle)], main meets main)."""
  r=s.R[i];l=r['line'];hit=[]
  for j in s.T.query(l,predicate='dwithin',distance=1.5):
   if j==i:continue
   q=s.R[j];x=l.intersection(q['line'].buffer(1.5))
   for g in sh.get_parts(x):
    if g.is_empty:continue
    c=g.interpolate(.5,normalized=True)if g.geom_type=='LineString'else g.centroid;p=np.array(c.coords[0]);S=l.project(c);u=at(l,S)[1][0];v=at(q['line'],q['line'].project(c))[1][0];sn=abs(u[0]*v[1]-u[1]*v[0])
    if sn>.3:hit.append((S,int(j),float(sn)))
  hit.sort();o=[]
  for S,j,sn in hit:
   if o and S-o[-1][0]<7:o[-1][2].append((j,sn))
   else:o.append([S,None,[(j,sn)]])
  for n in o:n[1]=np.array(l.interpolate(n[0]).coords[0]);n.append(r['cls']in LANES and any(s.R[j]['cls']in LANES for j,_ in n[2]))
  return o
def paint_road(N,i,P,st):
 """Paint of road i into P (white, yellow lists). Returns closed stretches [(from, to)] where nothing may park or stand, arms for signs, crossings."""
 r=N.R[i];l=r['line'];h=r['half'];L=l.length;main=r['cls']in LANES;nl=LANES.get(r['cls'],1);W,Y=P;shut=[];arms=[];cross=[];R=np.random.default_rng([i,5]);urban=r['st']in URBAN or main
 if r['cls']=='lane':
  return[(S-max(N.R[j]['half']/max(sn,.5)for j,sn in q)-2,S+max(N.R[j]['half']/max(sn,.5)for j,sn in q)+2)for S,p,q,_ in N.nodes[i]],[],[]
 for S,p,q,big in N.nodes[i]:
  q=[(j,sn)for j,sn in q if N.R[j]['cls']!='lane']
  if not q:continue
  w=max(N.R[j]['half']/max(sn,.45)for j,sn in q);mainq=any(N.R[j]['cls']in LANES for j,_ in q);d0=w+2.4+(2.6 if mainq or main else .6)
  if main and not big: # a side street joins: the main road runs on
   shut.append((S-w-5,S+w+5));continue
  shut.append((S-d0-7,S+d0+7))
  for sg in(1,-1):
   a=S+sg*d0
   if a+sg*11<0 or a+sg*11>L:continue
   c,u,_=at(l,a+sg*1.6);c=c[0];tw=-u[0]*sg;t=np.array([-tw[1],tw[0]]) # tw: heading of those who arrive; they keep to their right, which is -t
   zebra=big or mainq and urban or urban and(int(abs(p[0]))+int(abs(p[1])))%5<2;w_=h-.3
   if zebra:
    k=int(2*w_/1.05);b=-w_+(2*w_-(k*1.05-.53))/2+np.arange(k)*1.05
    for v in b:W.append(rect(c,u[0],-1.6,1.6,v,v+.52))
    cross.append((*c,*u[0],h))
   giveway=big or mainq or(abs(u[0][0])>abs(u[0][1]))
   if giveway:
    e=c-tw*(2.9 if zebra else .2);W.append(rect(e,tw,-.2,.2,-w_,-.15 if h>3.4 else 0));arms.append((*e,*tw,h,'signal'if big else'stop',i))
   if main and big:
    for k in range(nl):
     m=c-tw*9-t*((k+.5)*3.35);W.extend(arrow(m,tw,'left'if k==0 else'up'if k<nl-1 or R.random()<.5 else'right'))
 a=0.;keep=[]
 for s0,s1 in sorted(shut):
  if s0>a+5:keep.append((a,s0))
  a=max(a,s1)
 if L>a+5:keep.append((a,L))
 from shapely.ops import substring
 for s0,s1 in keep:
  z=substring(l,s0,s1)
  if z.length<5:continue
  def line(off,wd,T):
   for q in(lines(z.parallel_offset(abs(off),'left'if off>0 else'right'))if abs(off)>.01 else[z]):T.append(q.buffer(wd,cap_style='flat'))
  def dash(off,on,gap,T):
   for q in(lines(z.parallel_offset(abs(off),'left'if off>0 else'right'))if abs(off)>.01 else[z]):
    for v in np.arange(1,q.length-on,on+gap):T.append(substring(q,v,v+on).buffer(.06,cap_style='flat'))
  if main:
   for o in((.14,-.14)if nl==3 else(0,)):line(o,.06,Y)
   for k in range(1,nl):dash(3.35*k,3,6,W);dash(-3.35*k,3,6,W)
   if nl==3:line(h-.3,.06,W);line(-h+.3,.06,W)
  else:
   pl,pr=r['pk'];m=((h-2.1*pl)-(h-2.1*pr))/2
   if h>=4.4:dash(m,2.4,3.6,Y)
   elif h>=3.9 and urban:dash(m,2.,6.,W)
   for sg,on in((1,pl),(-1,pr)):
    if on and h>=4.4:line(sg*(h-2.15),.05,W)
 return shut,arms,cross
def arrow(c,u,k):
 n=np.array([-u[1],u[0]]);tip=lambda p,d:PG([p+np.array([-d[1],d[0]])*.36,p+d*1.1,p-np.array([-d[1],d[0]])*.36]);o=[rect(c,u,-2.,.6,-.08,.08)]
 if k=='up':return o+[tip(c+u*.6,u)]
 d=n if k=='left'else-n;return o+[rect(c+u*.45,d,.08,.5,-.1,.1),tip(c+u*.45+d*.5,d)]
def lay_paint(out,G,polys_,mat,lift=.014):
 """Lays paint on the road exactly: every shape is cut along the road's own triangles and takes their planes."""
 if not polys_:return 0
 g=np.array(polys_,dtype=object);b=sh.bounds(g);kx0,kx1,ky0,ky1=[np.floor(v/24).astype(int)for v in(b[:,0],b[:,2],b[:,1],b[:,3])];cells=set()
 for a,c,d,e in zip(kx0,kx1,ky0,ky1):
  for x in range(a,c+1):
   for y in range(d,e+1):cells.add(x*100000+y)
 cells=np.array(sorted(cells));i=np.searchsorted(G.k,cells);m=np.searchsorted(G.k,cells,'right')-i;j=np.unique(np.concatenate([G.t[a:a+c]for a,c in zip(i,m)]or[np.zeros(0,int)]).astype(int));j=j[G.road[j]]
 if not len(j):return 0
 tri=sh.polygons(G.V[j][:,:,[0,2]]);T=sh.STRtree(tri);a,c=T.query(g,predicate='intersects');x=sh.intersection(g[a],tri[c]);pt=sh.get_parts(x,return_index=True);ok=(sh.get_type_id(pt[0])==3)&(sh.area(pt[0])>.002);q,w=pt[0][ok],c[pt[1][ok]]
 if not len(q):return 0
 d=sh.constrained_delaunay_triangles(q);t,k=sh.get_parts(d,return_index=True);co=sh.get_coordinates(t).reshape(-1,4,2)[:,:3];jj=j[w[k]];ar=(co[:,1,0]-co[:,0,0])*(co[:,2,1]-co[:,0,1])-(co[:,1,1]-co[:,0,1])*(co[:,2,0]-co[:,0,0]);co[ar<0]=co[ar<0][:,::-1];co=co[abs(ar)>1e-4];jj=jj[abs(ar)>1e-4]
 dx,dy=co[...,0]-G.A[jj,0][:,None],co[...,1]-G.A[jj,2][:,None];u=(dx*G.f[jj,2][:,None]-dy*G.f[jj,0][:,None])/G.D[jj][:,None];v=(G.e[jj,0][:,None]*dy-G.e[jj,2][:,None]*dx)/G.D[jj][:,None];z=G.A[jj,1][:,None]+u*G.e[jj,1][:,None]+v*G.f[jj,1][:,None];out.tris(np.stack([co[...,0],z+lift,-co[...,1]],-1),mat);return len(co)
# ---------------------------------------------------------------- trees, used by streets and yards
def radius(K,n):b=K.box(n);return(b[3]-b[0]+b[5]-b[2])/4
def put_trees(out,x,y,z,room,species,R,lo=.8,hi=1.25):
 """Trees whose crowns fit the room they have (metres from trunk to crown edge). species: words looked for in piece names."""
 K=out.K;a=K.like('tree',species)
 if not a or not len(x):return np.zeros(len(x),bool)
 r=np.array([radius(K,n)for n in a]);al=K.role('tree');rl=np.array([radius(K,n)for n in al]);room=np.broadcast_to(room,(len(x),));done=np.zeros(len(x),bool);rows={}
 for i in range(len(x)):
  A,Q=a,r;ok=np.flatnonzero(r*lo<=room[i])
  if not len(ok):
   A,Q=al,rl;ok=np.flatnonzero(rl*lo<=room[i])
   if not len(ok):continue
   ok=ok[np.argsort(-Q[ok])[:5]]
  k=int(ok[int(R.integers(len(ok)))]);s=R.uniform(lo,min(hi,max(lo+.01,room[i]/Q[k])));rows.setdefault(A[k],[]).append((x[i],y[i],z[i]-.02,R.uniform(0,6.28),s*R.uniform(.94,1.06),s*R.uniform(.9,1.1),s*R.uniform(.94,1.06),int(R.integers(4096))));done[i]=True
 for n,v in rows.items():v=np.array(v);out.put(n,v[:,0],v[:,1],v[:,2],v[:,3],v[:,4],v[:,5],v[:,6],seed=v[:,7].astype(int))
 return done
class Clear:
 """What must be kept free: buildings, other roads, doors, crossings, drives."""
 def __init__(s,build,roads,doors,cross,drives):
  s.b=sh.STRtree(build);s.r=sh.STRtree(roads);D=np.array([q[:4]for q in doors]).reshape(-1,4);s.dr=np.array([q[5]for q in doors]);s.dk=cKDTree(D[:,:2]+D[:,2:]*1.1)if len(D)else None;s.cr=cKDTree(np.array([q[:2]for q in cross]))if len(cross)else None;s.ch=np.array([q[4]for q in cross]);s.v=sh.STRtree(drives)
 def near(s,T,q,r):
  o=np.zeros(len(q),bool)
  if len(T.geometries):o[np.unique(T.query(sh.points(q),predicate='dwithin',distance=np.broadcast_to(np.maximum(r,1e-3),(len(q),)))[0])]=True
  return o
 def ok(s,q,r,road=True,wall=.45,door=True,drive=True):
  q=np.atleast_2d(np.asarray(q,float)).reshape(-1,2)
  if not len(q):return np.zeros(0,bool)
  r=np.broadcast_to(np.asarray(r,float),(len(q),));o=~s.near(s.b,q,r+wall)
  if road:o&=~s.near(s.r,q,r*.8)
  if drive:o&=~s.near(s.v,q,r+.3)
  if door and s.dk is not None:d,i=s.dk.query(q);o&=d>s.dr[i]*.55+r+.35
  if s.cr is not None:d,i=s.cr.query(q);o&=d>np.where(d<1e9,np.minimum(3.2,s.ch[i])+r,0)
  return o
def dress_road(out,N,i,shut,arms,C,G,rules,W):
 """Everything that stands along road i."""
 r=N.R[i];l=r['line'];h=r['half'];L=l.length;cls=r['cls'];main=cls in LANES;R=np.random.default_rng([i,91]);K=out.K;st=r['st'];ru=rules(st);rnd=lambda a:a[int(R.integers(len(a)))]
 shut=np.array(shut).reshape(-1,2);open_=lambda s,m=0.:~((s[:,None]>shut[None,:,0]-m)&(s[:,None]<shut[None,:,1]+m)).any(1)if len(shut)else np.ones(len(s),bool);near=lambda s,m:open_(s,m)
 def things(role,s,off,sd,r_,face='road',words=None,tint='ffffff',road=True,scale=1.,z=None,drive=True,wall=.45):
  """Put a piece at places s along the road, off metres from its middle on side sd (+1 left)."""
  a=K.like(role,words)if words else K.role(role)
  if not a or not len(s):return np.zeros(len(s),bool)
  p,u,n=at(l,s);sd=np.broadcast_to(sd,(len(s),));q=p+n*(off*sd)[:,None];ok=C.ok(q,r_,road,drive=drive,wall=wall);f={'road':-n*sd[:,None],'away':n*sd[:,None],'with':u*-sd[:,None],'meet':u*sd[:,None]}[face];k=np.flatnonzero(ok)
  if len(k):
   zz=G(q[k,0],q[k,1]);nm=np.array([int(R.integers(len(a)))for _ in k])
   for j in np.unique(nm):m=nm==j;out.put(a[j],q[k][m,0],q[k][m,1],zz[m],np.arctan2(f[k][m,0],-f[k][m,1]),scale,scale,scale,tint if isinstance(tint,str)else tint[k][m],R.integers(0,4096,m.sum()))
  return ok
 pw=r['wall']-h if not main else 20.;kerb=h+.55 if not main else KERB[cls]+.55
 # signals and signs where roads meet
 for x,y,ux,uy,hw,kind,_ in arms:
  u=np.array([ux,uy]);n=np.array([-uy,ux]);edge=hw if not main else KERB[cls];p=np.array([x,y])-n*(edge+.6)+u*.3;role='signal'if kind=='signal'else'stop'
  for q in(p,p-n*.8,p-n*.8-u*1.2):
   if C.near(C.b,q[None],.5)[0]or C.near(C.r,q[None],.15)[0]:continue
   a=K.role(role)
   if a:out.put(a[0]if role=='signal'and hw>5 else a[-1],*q,G(q[0],q[1]),yaw(-u),seed=int(R.integers(4096)))
   break
  if kind=='signal':
   q=np.array([x,y])+n*(edge+.6)+u*.3;a=K.role('signalpost')
   if a and not C.near(C.b,q[None],.4)[0]and not C.near(C.r,q[None],.1)[0]:out.put(a[-1],*q,G(q[0],q[1]),yaw(-u),seed=int(R.integers(4096)))
  a=K.role('nameplate')
  if a and R.random()<.6:
   q=np.array([x,y])+n*(edge+.9)+u*1.6
   if C.ok(q[None],.15,door=False)[0]:out.put(a[0],*q,G(q[0],q[1]),yaw(n),seed=int(R.integers(4096)))
 if cls!='lane':
  # lamps on alternate sides
  gap=ru['lamp_gap']*(1.15 if main else 1.);s=np.arange(R.uniform(4,9),L-2,gap/2);k=np.arange(len(s));m=open_(s,-5);things('lamp',s[m],kerb,np.where(k%2,1,-1)[m],.2,words=ru['lamp_avenue']if main else ru['lamp'])
  # trees between lamps
  if ru['trees']>0 and(pw>=2.9 or main):
   for sd in(1,-1):
    t0=ru['tree_gap']*(1.15 if main else 1.);s=np.arange(t0*.5+R.uniform(0,3),L-3,t0);s=s+R.uniform(-.9,.9,len(s));s=s[open_(s,-3)&(R.random(len(s))<ru['trees'])]
    if not len(s):continue
    off=(14.4 if cls=='avenue'else 10.5)if main else h+1.0;p,u,n=at(l,s);q=p+n*off*sd;ok=C.ok(q,.55,wall=1.3)
    if ok.any():
     q=q[ok];z=G(q[:,0],q[:,1]);room=(6.2 if main else min(6.,pw+.2));sp=ru['species'];sp=sp[(i//3)%len(sp)]if isinstance(sp[0],(list,tuple))else sp;d=put_trees(out,q[:,0],q[:,1],z,room,sp,R);pit=K.role('pit')
     if pit and not main and st not in('sub','village'):e=u[ok]*sd;out.put(pit[(i//2)%len(pit)],q[d,0],q[d,1],z[d]+.01,np.arctan2(e[d,0],-e[d,1]),1.,1.,1.)
     W['trees'].append(np.c_[q[d],np.full(d.sum(),.5)])
  # seats, bins, boxes and the like, one chance every few metres
  if pw>=2.4:
   busy=cKDTree(np.concatenate(W['trees'])[:,:2])if W['trees']else None
   for sd in(1,-1):
    s=np.arange(2,L-1,ru['things_gap']);s=s+R.uniform(0,2.5,len(s));s=s[(s<L-1)&open_(s,-4)];v=R.random(len(s));a=0.
    for role,share,off,r_,face in ru['things']:
     m=(v>=a)&(v<a+share);a+=share
     if not m.any():continue
     q=s[m];o=kerb+off+(.0 if not main else 3.6*(role in('bench','rack','planter')))
     if busy is not None:p,_,n=at(l,q);d,_=busy.query(p+n*o*sd);q=q[d>r_+.75]
     things(role,q,o,sd,r_,face)
   if main:
    s=np.arange(R.uniform(60,160),L-40,ru['bus_gap']);m=open_(s,8);things('shelter',s[m],KERB[cls]+1.,np.where(np.arange(len(s))%2,1,-1)[m],1.4)
   if st not in('sub','village')or main:s=np.arange(12,L-8,26.);m=open_(s,0);things('drain',s[m],h-.22 if not main else KERB[cls]-.2,np.where(np.arange(len(s))%2,1,-1)[m],.01,road=False)
  if h>=3.4:s=np.arange(R.uniform(10,40),L-6,55.);things('manhole',s,.9,1,.01,road=False)
 # parked cars, nose along the traffic of their side
 for sd,on in((1,r['pk'][0]),(-1,r['pk'][1])):
  if not on:continue
  s=np.arange(3.4,L-3,6.1);s=s[open_(s,1.)&(R.random(len(s))<ru['parked'])]
  if not len(s):continue
  off=h-1.1 if not main else h+1.25;p,u,n=at(l,s+R.uniform(-.35,.35,len(s)));q=p+n*off*sd;ok=C.ok(q,1.1,road=False,wall=.3,door=False)&~C.near(C.v,q,2.4)
  # not where another road comes in
  for j in N.T.query(l,predicate='dwithin',distance=18):
   if j!=i and ok.any()and not(N.R[j]['name']==r['name']and main):ok&=sh.distance(N.R[j]['line'],sh.points(q))>N.R[j]['half']+4.5
  q,u=q[ok],u[ok]*-sd
  if not len(q):continue
  z0,z1=G(*(q-u*1.4).T),G(*(q+u*1.4).T);ok=(abs(z1-z0)/2.8<.16)&(np.minimum(z0,z1)>-1e8);q,u,z=q[ok],u[ok],((z0+z1)/2)[ok];cars(out,q,u,z,R,ru)
 # poles and wires
 if ru['wires']and(cls=='lane'or not main and st in ru['wires_in']):
  wires(out,l,h if cls=='lane'else h+.45,cls,C,G,R,K,near)
PAINT='e8e8e4 d9dbda 2a2d30 4b5054 8c9396 7a1f22 23406b c9ccca f2f1ec 3a4a3f b8b2a4 1f2326 5d6f80 8a4b2e 2f5d57 a33a2c 6e7f8d'.split()
def cars(out,q,u,z,R,ru,only=None):
 K=out.K;a=K.role('car')if only is None else only;v=K.role('van');t=K.like('car',['Taxi','taxi'])
 if not a:return
 pl=[n for n in a if'axi'not in n]or a;k=R.random(len(q));nm=[v[int(R.integers(len(v)))]if v and x<ru['vans']else t[0]if t and x>1-ru['taxis']else pl[int(R.integers(len(pl)))]for x in k];nm=np.array(nm);c=np.array([int(PAINT[int(R.choice(len(PAINT)))],16)for _ in nm])
 for n in np.unique(nm):m=nm==n;out.put(n,q[m,0],q[m,1],z[m]+.005,np.arctan2(u[m,0],-u[m,1]),tint=c[m],seed=R.integers(0,4096,m.sum()))
def wires(out,l,edge,cls,C,G,R,K,near):
 a=K.role('pole')
 if not a or l.length<24:return
 s=np.arange(4,l.length-1,25.);p,u,n=at(l,s);last=None;sg=1 if R.random()<.5 else-1;T=[];H=K.high(a[0])
 for j in range(len(s)):
  hit=None
  for g in(sg,-sg):
   off=edge-.32 if cls=='lane'else edge;q=p[j]+n[j]*g*off
   if C.ok(q[None],.14,cls!='lane',wall=.25)[0]:hit=q;break
  if hit is None:last=None;continue
  z=float(G(hit[0],hit[1]));
  if z<-1e8:last=None;continue
  out.put(a[int(abs(hit[0]))%len(a)],*hit,z,yaw(u[j]),seed=int(R.integers(4096)))
  if last is not None and np.hypot(*(hit-last[0]))<34:
   A,zA,nA=last
   for b,y in((-.75,.955),(0.,.955),(.75,.955),(-.4,.87)):
    P,Q=np.array([*(A+nA*b),zA+H*y]),np.array([*(hit+n[j]*b),z+H*y]);t=np.linspace(0,1,5);c=P+(Q-P)*t[:,None];c[:,2]-=.62*4*t*(1-t);c=np.c_[c[:,0],c[:,2],-c[:,1]];d=(c[-1]-c[0]);d/=np.linalg.norm(d);e=np.cross(d,(0,1,0));f=np.cross(e,d);o=[(e*np.cos(w)+f*np.sin(w))*.016 for w in(0,2.1,4.2)]
    for k in range(4):
     for x in range(3):w=(x+1)%3;T+=[[c[k]+o[x],c[k]+o[w],c[k+1]+o[w]],[c[k]+o[x],c[k+1]+o[w],c[k+1]+o[x]]]
  last=(hit,z,n[j])
 if T:out.tris(np.array(T),'wire')
def cafe(out,notes,C,G,R,share=1.):
 """Tables outside cafes and crates outside grocers, where the pavement is wide enough to walk past."""
 K=out.K;tb=K.role('cafe');pr=K.role('parasol');gd=K.role('goods');sb=K.role('sandwich')
 for q in notes:
  p,n=np.array(q[1:3]),np.array(q[3:5]);d=np.array([-n[1],n[0]]);w=q[5]
  if C.near(C.r,(p+n*3.3)[None],.1)[0]:continue
  if q[0]=='cafe'and tb:
   nm=tb[int(R.integers(len(tb)))];b=K.box(nm);step=max(1.5,b[3]-b[0]+.35);k=int((w-.6)//step);t=(np.arange(k)-(k-1)/2)*step;t=t[abs(t)>.9];c=p+np.outer(t,d)+n*1.45;ok=C.ok(c,.6,wall=.1,door=True)
   if ok.any():
    c=c[ok];out.put(nm,c[:,0],c[:,1],G(c[:,0],c[:,1]),yaw(n)+R.uniform(-.2,.2,len(c)),seed=R.integers(0,4096,len(c)))
    if pr and R.random()<.45:out.put(pr[int(R.integers(len(pr)))],c[::2,0],c[::2,1],G(c[::2,0],c[::2,1]),tint=['c8452f','efe9da','17402f','d9a22e','2f6c8f'][int(R.integers(5))])
  elif q[0]=='goods':
   a=K.role('planter')if q[7]=='plants'else gd
   if a:
    t=np.arange(-w/2+.7,w/2-.5,1.15);t=t[abs(t)>1.];c=p+np.outer(t,d)+n*.85;ok=C.ok(c,.35,wall=-.1)
    for x in c[ok]:out.put(a[int(R.integers(len(a)))],*x,G(*x),yaw(n),seed=int(R.integers(4096)))
  if sb and R.random()<.3:
   c=p+n*1.9+d*(w/2-.5)
   if C.ok(c[None],.35)[0]:out.put(sb[0],*c,G(*c),yaw(d),seed=int(R.integers(4096)))
