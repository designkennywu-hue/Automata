"""One hill quarter in simple blocks, after monument-lanes.js and monument-plan.js (knoll). Metres, x east, n north."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union,polygonize,substring
from scipy.ndimage import gaussian_filter as gf,map_coordinates as mc,distance_transform_edt as edt
from patch import M,choose
sm=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
KIND=dict(villa=dict(w=[7,6.2,4.6,3.6,3],main=7.4,top=34,plotw=(5.4,8.2,12.5,17)),market=dict(w=[10.5,6.6,5,3.6,3],main=10.5,top=17,plotw=(5.4,8.2,12.5,20)))
def spline(P,step=3):
 from scipy.interpolate import CubicSpline
 P=np.array(P,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];f=CubicSpline(s,P,bc_type='natural');return LineString(f(np.linspace(0,s[-1],int(s[-1]/step)+2)))
FIX=None # closes the last few centimetres to the kept streets
class Quarter:
 def __init__(q,name,c,rad,kind,crest,main,seed):
  q.name,q.kind,q.K=name,kind,KIND[kind];q.r=np.random.default_rng(seed);q.U,q.P,q.gone,q.mouths=choose(c,rad)
  q.main=spline(main);q.crest=np.array(crest,float);q.relief();q.streets();q.plots()
 # ---- the hill: level at the ring, one long gentle side and one steep, top to one side
 def relief(q):
  x0,y0,x1,y1=q.P.bounds;q.o=(x0-30,y0-30);q.s=3.;w,h=int((x1-x0+60)/3)+1,int((y1-y0+60)/3)+1
  X,Y=np.meshgrid(q.o[0]+np.arange(w)*3,q.o[1]+np.arange(h)*3);ins=sh.contains_xy(q.P,X,Y);d=edt(ins)*3
  G=mc(M[1],[(Y/1000+8.05)/.023,(X/1000+8.05)/.023],order=1)
  import base;q.Hg=base.street(X,Y)+(FIX(q.P,X,Y)if FIX else 0);q.ins=ins;q.d=d;q.X,q.Y=X,Y
 def H(q,x,y):return mc(q.Hg,[(np.asarray(y,float)-q.o[1])/3,(np.asarray(x,float)-q.o[0])/3],order=1,mode='nearest')
 # ---- streets: the main climb first, then each cut leaves a street and later ones stop at earlier ones
 def streets(q):
  r=q.r;P=q.P;w=q.K['main'];q.roads=[(0,w,q.main)];strip=q.main.buffer(w/2,cap_style='flat');q.blocks=[]
  def fit(p):
   e=np.array(p.minimum_rotated_rectangle.exterior.coords)[:4];a,b=e[1]-e[0],e[2]-e[1];la,lb=np.hypot(*a),np.hypot(*b)
   if lb>la:a,b,la,lb=b,a,lb,la
   return np.array(e.mean(0)),a/la,b/lb,la,lb
  def split(p,k):
   if p.area<90:return
   c,u,v,L,W=fit(p)
   if(W<37 and L<84)or p.area<1100:q.blocks.append(p);return
   along=W<37 or L>W*r.uniform(1,1.5);n,t,size=(u,v,L)if along else(v,u,W)
   g=r.uniform(-1,1)*(.17 if k<3 else .10);n=np.array([n[0]*np.cos(g)-n[1]*np.sin(g),n[0]*np.sin(g)+n[1]*np.cos(g)]);t=np.array([-n[1],n[0]])
   off=r.uniform(-.13,.13)*size;m=c+(u if along else v)*off;wd=q.K['w'][min(4,k)]*r.uniform(.86,1.16);B=900
   line=LineString([m-t*B,m+t*B]);cen=line.intersection(p);road=line.buffer(wd/2,cap_style='flat')
   for s in sh.get_parts(cen):
    if s.length>4:q.roads.append((k,wd,s))
   for z in sh.get_parts(p.difference(road)):
    if z.geom_type=='Polygon':split(z,k+1)
  for z in sh.get_parts(P.difference(strip)):split(z,1)
  # ring footway: blocks stand back 3.6 m from the ring street
  ring=P.difference(P.buffer(-3.6));q.blocks=[z for b in q.blocks for z in sh.get_parts(b.difference(ring))if z.geom_type=='Polygon'and z.area>90]
  # the bend: everything shifts a few metres, more in the middle, not at all at the ring
  ph=r.uniform(0,6.28,4)
  def bend(a):
   x,y=a[:,0],a[:,1];i=sm(mc(q.d,[(y-q.o[1])/3,(x-q.o[0])/3],order=1)/48)*6.2
   return np.c_[x+i*(np.sin(y/20+ph[0])+.45*np.sin(x/31+ph[1])),y+i*(np.sin(x/22+ph[2])+.45*np.sin(y/29+ph[3]))]
  q.bend_raw=bend;q.bend=lambda g:sh.transform(sh.segmentize(g,5),bend)
 def plots(q):
  r=q.r;q.lots=[];q.houses=[];q.trees=[];q.gardens=[];villa=q.kind=='villa'
  lines=[l for _,_,l in q.roads];ks=[k for k,_,_ in q.roads];ws=[w for _,w,_ in q.roads]
  rest=set(r.choice(len(q.blocks),max(1,len(q.blocks)//22),replace=False))
  for bi,b in enumerate(q.blocks):
   e=np.array(b.minimum_rotated_rectangle.exterior.coords)[:4];a,c=e[1]-e[0],e[2]-e[1]
   if np.hypot(*c)>np.hypot(*a):a,c=c,a
   L,W=np.hypot(*a),np.hypot(*c);a,c=a/L,c/W;m=e.mean(0);q.lots.append(q.bend(b))
   if bi in rest and L>26 and W>16:
    g=q.bend(b.buffer(-1.5));q.gardens.append(g);x0,y0,x1,y1=g.bounds
    for _ in range(int(g.area/60)):
     z=(r.uniform(x0,x1),r.uniform(y0,y1))
     if g.contains(Point(z)):q.trees.append((*z,r.uniform(2.6,4.4)))
    continue
   half=lambda o,s,p:p.intersection(Polygon([m+c*o-a*400,m+c*o+a*400,m+c*(o+s*400)+a*400,m+c*(o+s*400)-a*400]))
   o=r.uniform(-.07,.07)*W
   for s,row in((1,half(o,1,b)),(-1,half(o,-1,b)))if W>17.5 else((1 if r.random()<.5 else -1,b),):
    u=-L/2
    while u<L/2-2:
     z=r.random();P1,P2,P3,P4=q.K['plotw'];w=r.uniform(P1,P2)if z<.42 else r.uniform(P2,P3)if z<.82 else r.uniform(P3,P4)
     if L/2-u-w<5:w=L/2-u+1
     t=r.uniform(-.05,.05);sl=Polygon([m+a*u-c*400,m+a*(u+w)-c*400,m+a*(u+w)+c*400,m+a*u+c*400]);u+=w
     for g in sh.get_parts(row.intersection(sl)):
      if g.geom_type=='Polygon'and g.area>24:q.house(g,a,c*s,lines,ks,ws,villa)
 def house(q,g,a,c,lines,ks,ws,villa):
  r=q.r;xy=np.array(g.exterior.coords)[:-1];v=xy@c;front=v.max();deep=front-v.min()
  # which street it looks onto: 0 the widest .. 4 an alley, -1 the ring outside
  f=Point(*(np.array(g.centroid.coords[0])+c*(front-np.array(g.centroid.coords[0])@c)));best,bd=-1,3.
  for l,k,w in zip(lines,ks,ws):
   dd=abs(l.distance(f)-w/2)
   if dd<bd:best,bd=min(4,k),dd
  setb=r.uniform(1.6,2.8)if r.random()<.14 and deep>12 else r.uniform(.12,.6);dep=min(deep-setb-r.uniform(.3,1.6),r.uniform(9,16));
  if dep<4.2:return
  n0=c*(front-setb);B=Polygon([n0-a*900+(xy.mean(0)@a)*a,n0+a*900+(xy.mean(0)@a)*a,n0+a*900+(xy.mean(0)@a)*a-c*dep,n0-a*900+(xy.mean(0)@a)*a-c*dep])
  h=g.intersection(B).buffer(-r.uniform(.05,.3),join_style='mitre')
  h=max(sh.get_parts(h),key=lambda z:z.area,default=None)
  if h is None or h.is_empty or h.area<22:return
  h=q.bend_corners(h)
  if not h.is_valid or h.area<22:return
  e=np.array(h.exterior.coords)[:-1];mid=(e+np.roll(e,-1,0))/2;al=np.r_[e,mid,[h.centroid.coords[0]]];H=q.H(al[:,0],al[:,1])
  cb=np.array(h.centroid.coords[0]);fr=(al-cb)@c>((al-cb)@c).max()-1.6;base=H[fr].max()+.12;foot=H.min()-.7
  if villa and best>0 and r.random()<.10+.3*sm((H.max()-H.min()-3)/4):
   for _ in range(1+int(h.area/34)):
    z=cb+r.uniform(-3,3,2);q.trees.append((*z,r.uniform(1.8,3.4)))
   return
  k=best;n=5+int(r.uniform(0,7))if k<0 else 3+int(r.uniform(0,5))if k==0 else 3+int(r.uniform(0,3.4))if k==1 else 2+int(r.uniform(0,3))
  if villa:n=min(n,3+int(r.uniform(0,3.4))if k<0 else 3 if k>0 else 4)
  elif r.random()<.04 and h.area>90:n+=4+int(r.uniform(0,4))
  if r.random()>.95 and k>0:n=1
  q.houses.append(dict(p=h,base=float(base),foot=float(foot),n=n,h=3.4+(n-1)*3.05,k=k,a=a,c=c,gable=bool(n<=3 and h.area<150 and r.random()<(.42 if villa else .2)),hut=bool(n>=2 and h.area>55 and r.random()<.45),col=int(r.choice([31,34,32,35,33],p=[.80,.07,.08,.03,.02]if villa else[.66,.07,.08,.04,.15]))))
 def bend_corners(q,h):
  e=np.array(h.exterior.coords)
  f=q.bend_raw(e);return Polygon(f).simplify(.12)
