"""The whole Exchange piece in 3D shapes: everything between the two collectors, the avenue and the north collector. Heights, surfaces and blocks; build.py turns it into meshes."""
import importlib.util,numpy as np,shapely as sh
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from scipy.ndimage import map_coordinates as mc,distance_transform_edt as edt
import sys
if'explan'in sys.modules:X=sys.modules['explan']
else:_=importlib.util.spec_from_file_location('explan','maia/exchange/plan.py');X=importlib.util.module_from_spec(_);sys.modules['explan']=X;_.loader.exec_module(X)
B=X.B;B.U=B.solve()
sm=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
name=lambda n:[q for q in X.ST if q[0]==n]
dock=name('Dock Street')[0][4];A,ax,ay=X.A,X.ax,X.ay
def polys(g,a=.05):return[q for q in sh.get_parts(g)if q.geom_type=="Polygon"and q.area>a]
def rect(s0,s1,v0,v1):return Polygon([A+ax*s+ay*v for s,v in((s0,v0),(s0,v1),(s1,v1),(s1,v0))])
# kept roads: carriageway stays as it is, the kerb strip, verge and footway on our side are built again
ROAD=dict(avenue=10.25,collector=6.75);KERB=dict(avenue=12.75,collector=9.25);VERGE=dict(avenue=16.25,collector=11.5)
main=[(k,g)for k,g in X.main if g.distance(X.S)<5]
band=lambda w:unary_union([g.buffer(w[k])for k,g in main])
south=X.S
P=max(polys(X.S.difference(band(ROAD))),key=lambda q:q.area).simplify(.15)
# ---- levels: three terraces from the tower down to the steps
L1,L2,L3,L4=353.4,351.4,349.2,341.7;TR=.42
COURT,STEPS,HALF=X.COURT,X.STEPS,X.HALF;FLOOR=unary_union([COURT,STEPS])
class Ground:
 def __init__(g,fix):
  x0,y0,x1,y1=P.bounds;g.o=(x0-30,y0-30);g.s=1.5;w,h=int((x1-x0+60)/g.s)+1,int((y1-y0+60)/g.s)+1;g.P=P
  Xg,Yg=np.meshgrid(g.o[0]+np.arange(w)*g.s,g.o[1]+np.arange(h)*g.s);g.N=B.street(Xg,Yg)+fix(P,Xg,Yg);g.Hg=g.N
  s=(Xg-A[0])*ax[0]+(Yg-A[1])*ax[1];inn=sh.contains_xy(FLOOR,Xg,Yg)
  want=np.select([s<2,s<66,s<147,s<168,s<252],[g.N,L1,L2,L3,L3+(L4-L3)*(s-168)/84],g.N)
  want=np.where(s<2,g.N+(L1-g.N)*np.clip((s+8)/10,0,1),want);d,(j,i)=edt(~inn,return_indices=True);d=d*g.s
  from scipy.ndimage import gaussian_filter as gf
  off=(want-g.N)[j,i];soft=gf(off,4);off=np.where(inn,off,off+(soft-off)*sm(d/12));e=edt(sh.contains_xy(P,Xg,Yg))*g.s
  g.Hg=g.N+off*(1-sm(d/36))*np.where(inn,1,sm(e/22))
  # halfway square: level with the street at its middle, eased only into the plots beside it
  c=HALF.centroid;cl=name('Climb Street')[0][4];m=cl.interpolate(cl.project(c));g.LH=float(g.H([(c.x+m.x)/2],[(c.y+m.y)/2])[0]);inn=sh.contains_xy(HALF,Xg,Yg);d,(j,i)=edt(~inn,return_indices=True)
  g.Hg=g.Hg+(g.LH-g.Hg)[j,i]*(1-sm(d*g.s/7))
 def read(g,G,x,y):return mc(G,[(np.asarray(y,float)-g.o[1])/g.s,(np.asarray(x,float)-g.o[0])/g.s],order=1,mode='nearest')
 def H(g,x,y):return g.read(g.Hg,x,y)
 def nat(g,x,y):return g.read(g.N,x,y)
def sv(x,y):dx,dy=np.asarray(x)-A[0],np.asarray(y)-A[1];return dx*ax[0]+dy*ax[1],dx*ay[0]+dy*ay[1]
def court(g):
 """(polygon, height function or level, colour, skirt) for every floor of the court and steps."""
 out=[];W=Polygon();lev=lambda h:(lambda x,y:np.full(np.shape(x),float(h)));PAVE=48;STEP=49
 def ramp(s0,s1,h0,h1):
  def f(x,y):
   s,_=sv(x,y);a=h0 if np.isscalar(h0)else h0(x,y);b=h1 if np.isscalar(h1)else h1(x,y);return a+(b-a)*np.clip((s-s0)/(s1-s0),0,1)
  return f
 atS=lambda s0:(lambda x,y:(lambda v:g.nat(A[0]+ax[0]*s0+ay[0]*v,A[1]+ax[1]*s0+ay[1]*v))(sv(x,y)[1]))
 add=lambda q,f,c,k=4.5:[out.append((z,f,c,k))for z in polys(q)]
 def stairs(s0,top,n,rise,zone):
  for k in range(n-1):add(rect(s0+TR*k,s0+TR*(k+1),-60,60).intersection(zone),lev(top-rise*(k+1)),STEP if k%2 else PAVE,1.2)
 # head: steps rise from Ring Street; the sloping pavement swallows the lowest ones
 side=unary_union([rect(-12,26,-60,-36),rect(-12,26,36,60)]);head=COURT.intersection(rect(-12,2,-60,60)).difference(side)
 add(head,g.nat,4);r=.156
 for k in range(24):add(rect(2-TR*(k+1),2-TR*k,-60,60).intersection(head),lev(L1-r*(k+1)),STEP if k%2 else PAVE,1.2)
 add(COURT.intersection(side),ramp(-9,26,atS(-9),L1),STEP)
 R1=rect(64,88,-36,-30);R2=rect(126,150,-36,-30)
 add(COURT.intersection(rect(2,64,-60,60)).difference(side),lev(L1),PAVE)
 n=13;stairs(64,L1,n,(L1-L2)/n,COURT.difference(R1));add(R1,ramp(64,88,L1,L2),STEP)
 add(COURT.intersection(rect(64+TR*(n-1),144,-60,60)).difference(unary_union([R1,R2])),lev(L2),PAVE)
 n=14;stairs(144,L2,n,(L2-L3)/n,COURT.difference(R2));add(R2,ramp(126,150,L2,L3),STEP)
 zone=COURT.intersection(rect(144+TR*(n-1),200,-60,60)).difference(R2);top=STEPS.intersection(rect(160,172,-40,40));add(unary_union([zone,top.difference(rect(168,180,-60,60))]).difference(STEPS.intersection(rect(168,300,-60,60))),lev(L3),PAVE)
 # the great steps: three flights with level landings, a ramp on each side
 S=STEPS.intersection(rect(168,300,-60,60));mid=S.intersection(rect(168,252,-10.5,10.5));add(S.intersection(rect(168,252,-60,60)).difference(mid),ramp(168,252,L3,atS(252)),STEP)
 h=L3;n=16;r=(L3-L4)/3/n;s=168
 for a,b in((172,200),(200,228),(228,252)):
  add(rect(s,a,-60,60).intersection(mid),lev(h),PAVE);stairs(a,h,n,r,mid);h-=r*n;s=a+TR*(n-1)
 add(rect(s,252,-60,60).intersection(mid),ramp(s,252,h,atS(252)),PAVE);add(S.intersection(rect(252,300,-60,60)),g.nat,PAVE)
 return out
def surfaces(g):
 """Streets, kerb strips, verges, footways, yards: (polygon, colour, mesh source, height above ground, kerb)."""
 st=[(n,w,r,k,l)for n,w,r,k,l in X.ST if l.intersects(P)]
 lines=[(n,l)for n,w,r,k,l in st if k=='street'];road=[]
 def reach(l,n):
  # carry an open end on to the edge of the piece, but never across another street
  c=[np.array(q)for q in l.coords];rest=unary_union([o for m,o in lines if o is not l])
  for end in(0,-1):
   a=c[end];b=np.array(l.interpolate(25 if end==0 else l.length-25).coords[0])
   if rest.distance(Point(a))<6:continue
   u=(a-b)/np.hypot(*(a-b));z=LineString([a,a+u*45]);hit=z.intersection(rest);L=45 if hit.is_empty else Point(a).distance(hit);c=[a+u*L]+c if end==0 else c+[a+u*L]
  return LineString(c)
 for n,w,r,k,l in st:
  if k=='street':road.append(reach(l,n).buffer(r/2,cap_style='flat'))
 R=unary_union(road).intersection(P).difference(FLOOR);R=unary_union([R,unary_union([R,P.boundary.buffer(.3).intersection(P)]).buffer(5).buffer(-5).intersection(P).intersection(R.buffer(5)).difference(unary_union([b.buffer(.3)for b in X.blocks]+[FLOOR]))])
 BL=unary_union([b for b in X.blocks if b.centroid.within(P)]).intersection(P);green=X.GARDEN.intersection(P);yard=unary_union([X.YARD,HALF])
 ks=band(KERB).intersection(P).difference(R);vg=band(VERGE).intersection(P).difference(unary_union([R,ks,FLOOR.buffer(8)]))
 lanes=unary_union([l.buffer(w/2)for n,w,r,k,l in st if k=='lane']).intersection(P).difference(unary_union([R,ks,vg,BL,yard,FLOOR]));walk=unary_union([l.buffer(w/2,cap_style='flat')for n,w,r,k,l in st if k=='walk']).intersection(P).difference(unary_union([R,ks,vg,BL,FLOOR,lanes]))
 foot=P.difference(unary_union([R,ks,vg,BL,green,yard,lanes,walk,FLOOR]))
 ways=unary_union([l.buffer(2.3)for l in X.PASS]).intersection(BL);cg=unary_union(X.COURTS).intersection(BL).difference(ways);rest=BL.difference(unary_union([ways,cg]))
 return dict(road=R,parts=[(R,27,'asphalt',0,0),(ks,5,'parking',0,0),(vg,6,'green',.11,.5),(foot,4,'walk',.11,.5),(lanes,26,'walk',.11,.5),(walk,48,'walk',.11,.5),(X.YARD,48,'walk',.11,.5),(HALF,48,'walk',.11,1.6),(green,46,'green',.11,.5),(ways,48,'walk',.11,.5),(cg,43,'green',.11,.5),(rest,49,'parking',.11,.5)])
def blocks(g):
 """Boxes: polygon, bottom, top, colour. Passages are cut out under the buildings that cross them."""
 hs=[dict(h)for h in X.houses if h['p'].centroid.within(P)];hs.sort(key=lambda h:('shaft'in h,h['p'].area),reverse=True)
 T=sh.STRtree([h['p']for h in hs])
 for i,h in enumerate(hs):
  for j in T.query(h['p'],predicate='intersects'):
   if j<i and h['p'].intersection(hs[j]['p']).area>.02:h['p']=max(polys(h['p'].difference(hs[j]['p'].buffer(.02))),key=lambda q:q.area)
 out=[];ways=unary_union([l.buffer(2.3)for l in X.PASS]);R=np.random.default_rng(6);info=[]
 COL=dict(climb=([31,35,32,34],[.45,.25,.15,.15]),lanes=([31,34,32,35],[.55,.15,.15,.15]),court=([32,33,37,35],[.35,.3,.15,.2]),bond=([33,35,32],[.5,.3,.2]),crest=([33,35,32],[.35,.4,.25]),west=([31,35,32,34],[.5,.2,.2,.1]))
 for h in hs:
  p=h['p'];e=sh.get_coordinates(sh.segmentize(p.exterior,4))[:-1];z=g.H(e[:,0],e[:,1]);f=np.array(h['f']);d=np.hypot(*(e-f).T);front=z[d<max(7,d.min()+3)].max()+.15;foot=z.min()-.8
  top=front+h['h'];c=int(R.choice(COL.get(h['z'],COL['west'])[0],p=COL.get(h['z'],COL['west'])[1]));cut=ways.intersection(p);low=front
  rr=sh.get_coordinates(cut.minimum_rotated_rectangle)if cut.area>3 else None
  if rr is not None and len(rr)>3 and min(np.hypot(*(rr[1]-rr[0])),np.hypot(*(rr[2]-rr[1])))>1.8:
   q=sh.get_coordinates(sh.segmentize(cut,2));clear=min(top-1.5,g.H(q[:,0],q[:,1]).max()+4.4);keep=polys(p.difference(ways));out+=[(k,foot,clear,c,0)for k in keep];out.append((p,clear,top,c,1))
  else:
   if front-foot>2.1:out+=[(p.buffer(.06,join_style='mitre'),foot,front,10,0),(p,front,top,c,0)]
   else:out.append((p,foot,top,c,0))
  if'shaft'in h:
   s=h['shaft'];H=front+h['top'];out.append((s,top,H-5,33 if R.random()<.6 else 13,0));out.append((s.buffer(-2.2,join_style='mitre'),H-5,H,13,0))
  info.append(dict(p=p,front=front,foot=foot,top=top))
 # the tower: a four floor base with a hall straight through it, the shaft stepping in near the top
 gate=rect(10,60,-6,6);out+=[(q,L1-1,L1+11,37,0)for q in polys(X.BASE.difference(gate))]+[(X.BASE,L1+11,L1+16,37,1)]
 sh_=X.SHAFT;out+=[(sh_,L1+16,L1+150,13,0),(sh_.buffer(-1.6,join_style='mitre'),L1+150,L1+184,13,0),(sh_.buffer(-4,join_style='mitre'),L1+184,L1+201,33,0)]
 h=X.HALL;c=h.centroid;out+=[(h.buffer(.8,join_style='mitre'),L2-1,L2+1,10,0),(h,L2+1,L2+13,58,0),(h.buffer(-2,join_style='mitre'),L2+13,L2+15,58,0)]
 dome=(c.x,c.y,L2+15,11.5,8.5);return out,dome,info
def trees(g,road,boxes):
 """Rows on the avenue, collectors, Climb Street and Ring Street, two rows in the court, a grove in the garden."""
 R=np.random.default_rng(9);T=[];solid=unary_union([b[0]for b in boxes]);bad=unary_union([road.buffer(1.1),solid.buffer(2.0),unary_union([l.buffer(3)for l in X.PASS])]);ln=unary_union([l.buffer(w/2+1)for n,w,r,k,l in X.ST if k!='street'])
 def row(l,off,gap,r,skip=True):
  for z in sh.get_parts(l):
   for o in(off,-off):
    q=z.parallel_offset(abs(o),'left'if o>0 else'right')
    for z2 in sh.get_parts(q):
     for s in np.arange(gap/2,z2.length,gap):
      p=z2.interpolate(s)
      if P.buffer(-1).contains(p)and not bad.contains(p)and not ln.contains(p)and not FLOOR.buffer(3).contains(p):T.append((p.x,p.y,r*R.uniform(.85,1.1)))
 for k,l in main:row(l,14.4 if k=='avenue'else 10.9,13,2.9)
 for n,w,r,k,l in X.ST:
  if n=='Climb Street':row(l,8.0,13,2.6)
  if n=='Ring Street':row(l,5.9,15,2.1)
  if n=='Dock Street':row(l,8.6,13,2.6)
  if n in('Weavers Street','Quay Street','Level Street'):row(l,5.7,15,1.9)
 for v in(-25,-18):
  for s in np.arange(76,142,9):q=A+ax*s+ay*v;T.append((*q,2.9))
 x0,y0,x1,y1=X.GARDEN.bounds;G=X.GARDEN.buffer(-3.5);put=[]
 for _ in range(600):
  q=(R.uniform(x0,x1),R.uniform(y0,y1))
  if G.contains(Point(q))and all(np.hypot(q[0]-a,q[1]-b)>7.5 for a,b in put)and not solid.buffer(3).contains(Point(q)):put.append(q);T.append((*q,R.uniform(2.6,3.9)))
 for c in X.COURTS:
  if c.within(P)and c.area>90:q=c.representative_point();T.append((q.x,q.y,R.uniform(1.8,2.6)))
 return T
