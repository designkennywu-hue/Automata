"""The rest of Exchange and Central in 3D shapes, from wide.py. Simple blocks; build.py turns it into meshes."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from scipy.ndimage import map_coordinates as mc,distance_transform_edt as edt
import wide as W
polys,lines=W.polys,W.lines;B=W.X.B
band=lambda w,rim=True:unary_union([g.buffer(w[k])for k,g in W.mains]+([g.buffer(w['local'])for g in W.rim]if rim else[]))
P=sh.simplify(W.R.difference(band(W.ROAD)),.1).buffer(0);P=sh.MultiPolygon(polys(P,150))
class Ground:
 """Natural ground; the last metres before a kept street meet that street exactly."""
 def __init__(g,seam):
  x0,y0,x1,y1=P.bounds;g.o=(x0-12,y0-12);g.s=2.;w,h=int((x1-x0+24)/g.s)+1,int((y1-y0+24)/g.s)+1
  xs=g.o[0]+np.arange(w)*g.s;ys=g.o[1]+np.arange(h)*g.s;X_,Y_=np.meshgrid(xs,ys);sh.prepare(P);inn=sh.contains_xy(P,X_,Y_);d=edt(inn)*g.s;out=edt(~inn)*g.s
  k=(d<24)&(out<7);g.Hg=B.street(X_,Y_);q=np.c_[X_[k],Y_[k]];t=np.clip(d[k]/24,0,1);g.Hg[k]+=seam(q)*(1-t*t*(3-2*t))
 def H(g,x,y):return mc(g.Hg,[(np.asarray(y,float)-g.o[1])/g.s,(np.asarray(x,float)-g.o[0])/g.s],order=1,mode='nearest')
def surfaces():
 st=W.ST;road=unary_union([l.buffer(r/2,cap_style='flat')for _,w,r,k,l in st if k=='street'and r]+[Point(c).buffer(r/2)for _,w,r,k,l in st if k=='street'for c in(l.coords[0],l.coords[-1])]).intersection(P)
 BL=unary_union(W.blocks).intersection(P);SQ=unary_union(list(W.SQ.values())).intersection(P);GR=unary_union(list(W.GREEN.values())).intersection(P);OP=unary_union([SQ,GR])
 road=road.difference(OP);edge=P.boundary.buffer(.3).intersection(P);road=unary_union([road,unary_union([road,edge]).buffer(4).buffer(-4).intersection(P).intersection(road.buffer(4)).difference(unary_union([BL.buffer(.3),OP]))])
 ks=band(W.KERB).intersection(P).difference(unary_union([road,OP]));vg=band(W.VERGE,False).intersection(P).difference(unary_union([road,ks,OP]));done=unary_union([road,ks,vg,BL,OP])
 lanes=unary_union([l.buffer(w/2)for _,w,r,k,l in st if k=='lane']).intersection(P).difference(done);walk=unary_union([l.buffer(w/2,cap_style='flat')for _,w,r,k,l in st if k=='walk']).intersection(P).difference(unary_union([road,ks,vg,OP,lanes]));foot=P.difference(unary_union([done,lanes,walk]));BL=BL.difference(walk)
 ways=unary_union([l.buffer(2.3)for l in W.PASS]).intersection(BL);cg=unary_union(W.COURTS).intersection(BL).difference(ways);rest=BL.difference(unary_union([ways,cg]))
 return road,[(road,27,'asphalt',0,0),(ks,5,'parking',0,0),(vg,6,'green',.11,.5),(foot,4,'walk',.11,.5),(lanes,26,'walk',.11,.5),(walk,48,'walk',.11,.5),(SQ,48,'walk',.11,.5),(GR,46,'green',.11,.5),(ways,48,'walk',.11,.5),(cg,43,'green',.11,.5),(rest,49,'parking',.11,.5)]
COL=dict(old=([31,34,32,35],[.55,.15,.15,.15]),exch=([33,32,35,37,31],[.3,.25,.2,.1,.15]),quay=([34,31,32,33],[.35,.3,.2,.15]),hotel=([35,32,31,33],[.4,.25,.2,.15]),south=([31,32,34,35],[.5,.2,.2,.1]),works=([34,30,31],[.6,.2,.2]))
def blocks(g):
 R=np.random.default_rng(6);hs=[dict(h)for h in W.houses];hs.sort(key=lambda h:('shaft'in h,h['p'].area),reverse=True);T=sh.STRtree([h['p']for h in hs]);O=[h['p']for h in hs];out=[];drop=[]
 for i,h in enumerate(hs):
  for j in T.query(O[i],predicate='intersects'):
   if j<i and h['p'].intersection(hs[j]['p']).area>.02:
    q=polys(h['p'].difference(hs[j]['p'].buffer(.02)),20)
    if q:h['p']=max(q,key=lambda q:q.area)
    else:h['skip']=1
 WY=[l.buffer(2.3)for l in W.PASS];WT=sh.STRtree(WY)
 for h in hs:
  if'skip'in h:continue
  p=h['p'];e=sh.get_coordinates(sh.segmentize(p.exterior,4))[:-1];z=g.H(e[:,0],e[:,1]);d=np.hypot(*(e-np.array(h['f'])).T);front=z[d<max(7,d.min()+3)].max()+.15;foot=z.min()-.8;top=front+h['h'];c=int(R.choice(COL[h['z']][0],p=COL[h['z']][1]));low=foot;drop.append(front-foot)
  cut=[WY[j]for j in WT.query(p,predicate='intersects')];q=unary_union(cut).intersection(p)if cut else Polygon();thin=True
  if q.area>3:
   r=sh.get_coordinates(q.minimum_rotated_rectangle);thin=len(r)<4 or min(np.hypot(*(r[1]-r[0])),np.hypot(*(r[2]-r[1])))<1.8
  if not thin:
   a=sh.get_coordinates(sh.segmentize(q,2));clear=min(top-1.5,g.H(a[:,0],a[:,1]).max()+4.4);out+=[(k,foot,clear,c,0)for k in polys(p.difference(unary_union(cut)),1)]+[(p,clear,top,c,1)]
  elif front-foot>2.1:out+=[(p.buffer(.06,join_style='mitre'),foot,front,10,0),(p,front,top,c,0)]
  else:out.append((p,foot,top,c,0))
  if'shaft'in h:
   s=h['shaft'];H=front+h['top'];out+=[(s,top,H-5,33 if R.random()<.7 else 13,0),(s.buffer(-2.2,join_style='mitre'),H-5,H,13,0)]
 return out,drop
def places(g):
 """Landmarks as plain solids: ring market, harbour crane, lookout, corn roof."""
 out=[];h=lambda x,y:float(g.H([x],[y])[0]);box=lambda x,y,w,d,a=0:sh.affinity.rotate(sh.box(x-w/2,y-d/2,x+w/2,y+d/2),a)
 c=W.FAIR.centroid;z=h(c.x,c.y);ring=c.buffer(23).difference(c.buffer(13));gates=unary_union([LineString([(c.x-30*np.cos(t),c.y-30*np.sin(t)),(c.x+30*np.cos(t),c.y+30*np.sin(t))]).buffer(3)for t in np.radians([-7,83])])
 out+=[(q,z-1.5,z+5,58,0)for q in polys(ring.difference(gates))];cuts=[sh.affinity.rotate(sh.box(c.x,c.y-40,c.x+40,c.y+40),a,origin=c)for a in(0,180)];out+=[(q,z+5,z+10,47,1)for k in cuts for q in polys(ring.intersection(k))]
 x,y=1818,106;z=h(x,y);out+=[(box(x,y,7,7,-38),z-1,z+22,57,0),(box(x,y,9,9,-38),z+22,z+28,47,1)];u=np.array([np.cos(np.radians(52)),np.sin(np.radians(52))]);out.append((LineString([(x-u[0]*9,y-u[1]*9),(x+u[0]*27,y+u[1]*27)]).buffer(1.3,cap_style='flat'),z+28,z+30.4,11,1))
 x,y=2158,-842;z=h(x,y);out+=[(Point(x,y).buffer(3.2,quad_segs=4),z-1,z+20,57,0),(Point(x,y).buffer(6.5,quad_segs=4),z+20,z+21,10,1),(Point(x,y).buffer(5,quad_segs=4),z+23.6,z+24.4,47,1),(Point(x,y).buffer(2.2,quad_segs=4),z+21,z+23.6,58,0)]
 c=W.CORN.centroid;z=max(h(c.x+i*17,c.y+j*13)for i in(-1,1)for j in(-1,1));out+=[(box(c.x+i*15,c.y+j*11,1,1),z-3,z+6,57,0)for i in(-1,-.33,.33,1)for j in(-1,1)]+[(box(c.x,c.y,36,28),z+6,z+7,47,1),(box(c.x,c.y,20,12),z+7,z+9.5,58,0)]
 return out
def trees(g,road,boxes):
 R=np.random.default_rng(9);T=[];solid=[b[0]for b in boxes];ST_=sh.STRtree(solid);stop=unary_union([road.buffer(1)]+[l.buffer(3)for l in W.PASS]+[l.buffer(w/2+1)for _,w,r,k,l in W.ST if k!='street']+[v.buffer(2)for v in W.SQ.values()]);sh.prepare(stop);IN=P.buffer(-1);sh.prepare(IN)
 def row(l,off,gap,r):
  s=np.arange(gap/2,l.length-3,gap)
  if not len(s):return
  a=sh.get_coordinates(sh.line_interpolate_point(l,s));b=sh.get_coordinates(sh.line_interpolate_point(l,np.minimum(s+1,l.length)));u=b-a;u/=np.maximum(np.hypot(*u.T),1e-6)[:,None]
  for o in(off,-off):
   q=a+np.c_[-u[:,1],u[:,0]]*o;k=sh.contains_xy(IN,q)&~sh.contains_xy(stop,q)
   for x,y in q[k]:
    if not len(ST_.query(Point(x,y).buffer(1.9),predicate='intersects')):T.append((x,y,r*R.uniform(.85,1.1)))
 for k,g_ in W.mains:
  for l in lines(g_):row(l,14.4 if k=='avenue'else 10.9,14,2.9)
 for n,w,r,k,l in W.ST:
  if k=='street':row(l,w/2-4.9,13 if n else 18 if w>25 else 26,2.5 if w>25 else 2.0)
 for a,n in((W.GREEN['BELV'],7.5),(W.GREEN['FAIR'],9)):
  c=a.centroid;x0,y0,x1,y1=a.bounds;G=a.buffer(-4);put=[]
  for _ in range(700):
   q=(R.uniform(x0,x1),R.uniform(y0,y1))
   if G.contains(Point(q))and np.hypot(q[0]-c.x,q[1]-c.y)>(28 if n==9 else 14)and all(np.hypot(q[0]-i,q[1]-j)>n for i,j in put):put.append(q);T.append((*q,R.uniform(2.5,3.7)))
 s=W.STATION
 e=np.array(s.exterior.coords);u=e[1]-e[0];v=e[3]-e[0]
 for i in(.14,.24,.76,.86):
  for j in(.18,.34,.5,.66,.82):T.append((*(e[0]+u*i+v*j),2.8))
 for c in W.COURTS:
  if c.area>110 and P.contains(c):q=c.representative_point();T.append((q.x,q.y,R.uniform(1.8,2.6)))
 return T
