"""Exchange, first piece: 2D redraw of the superblock round the tower. Changes no plan file; writes only maia/exchange/.
Hand drawn: streets, squares, tower spots. By rule: plots, buildings, trees, crossings."""
import sys;sys.path[:0]=['maia/preview80']
import base as B
from base import *
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG,MultiPoint
from scipy.interpolate import PchipInterpolator as PI
from shapely.affinity import rotate,translate
rng=np.random.default_rng(580)
# ---- ground: the Lantern Market ridge carries on east through the hilltop, no outline as input
CREST=[[(1560,-830,5),(1640,-770,8),(1730,-710,11),(1800,-690,12),(1880,-705,10.5),(1970,-745,6),(2070,-800,2),(2180,-850,0)],
       [(1800,-690,12),(1790,-620,10),(1786,-540,6),(1786,-460,3),(1790,-380,1)]]
U0=B.Uc.copy();B.RIDGE+=CREST;B.Uc=spline_filter(B.solve(),3);H=lambda x,y:B.street(np.atleast_1d(x),np.atleast_1d(y))
# ---- the piece
main=[(k,g)for k,g in net if k in('avenue','collector')];O=Pt(1775,-640)
S=next(q for q in polygonize(unary_union([g for k,g in main if g.distance(O)<900]))if q.contains(O))
WALL=dict(avenue=49,collector=40)
def curve(pts,step=4):
 q=np.array(pts,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
 if len(q)<3:return LS(q)
 from scipy.interpolate import CubicSpline
 o=np.linspace(0,s[-1],max(2,int(s[-1]/step)));return LS(CubicSpline(s,q,bc_type='natural')(o))
old=lambda i:net[i][1]
ring=LS(np.array(old(346).simplify(1.5).coords));ring=curve([(1555,-880),(1560,-815),(1570,-752),(1594,-694),(1634,-648),(1684,-622),(1737,-612),(1776,-615),(1822,-634),(1868,-664),(1904,-704),(1928,-752),(1936,-810),(1928,-875),(1908,-950)])
# name, wall to wall, roadway, kind, line
ST=[('Climb Street',27,11,'street',curve([(1797,-176),(1790,-330),(1783,-470),(1776,-615)])),
 ('Ring Street',19,8,'street',ring),
 ('Dock Street',26,13,'street',old(85).intersection(S.buffer(1))),
 ('Bond Street',19,8,'street',curve([(1862,-660),(1894,-596),(1922,-530),(1943,-476)])),
 ('Cross Walk west',15,6,'street',curve([(1499,-738),(1535,-752),(1571,-754)])),
 ('Cross Walk',13,0,'walk',curve([(1571,-754),(1625,-748),(1712,-742)])),
 ('Cross Walk',13,0,'walk',curve([(1806,-752),(1868,-765),(1930,-764)])),
 ('Cross Walk east',16,7,'street',curve([(1930,-764),(1985,-757),(2044,-742)])),
 ('Weavers Street',17,8,'street',curve([(1601,-234),(1690,-243),(1793,-262)])),
 ('Quay Street',17,8,'street',curve([(1578,-358),(1680,-364),(1789,-384)])),
 ('Level Street',17,8,'street',curve([(1790,-336),(1870,-352),(1966,-356)])),
 ('Stair lane',7.5,0,'lane',curve([(1700,-155),(1690,-200),(1697,-244),(1680,-300),(1692,-366),(1674,-420),(1690,-476)])),
 ('East lane',8,4,'lane',curve([(1864,-186),(1858,-235),(1872,-290),(1868,-352),(1880,-410),(1870,-470)])),
 ('Tally Lane',7,4,'lane',curve([(1690,-476),(1676,-515),(1688,-555),(1668,-596),(1657,-634)])),
 ('Tally Lane',6.5,4,'lane',curve([(1542,-548),(1596,-566),(1640,-552),(1684,-545),(1730,-556),(1779,-548)])),
 ('Press Lane',5.5,3.5,'lane',curve([(1612,-492),(1622,-530),(1606,-565),(1612,-610),(1601,-684)])),
 ('Notary Passage',8,0,'walk',curve([(1779,-548),(1836,-556),(1904,-574)])),
 ('Notary Lane',9,5,'lane',curve([(1904,-574),(1960,-590),(2019,-588)])),
 ('Loading lane west',8,5,'lane',curve([(1634,-748),(1626,-800),(1632,-850),(1626,-884)])),
 ('Loading lane east',8,5,'lane',curve([(1862,-764),(1856,-820),(1862,-880),(1850,-938)])),
 ('Halt lane',7,4,'lane',curve([(1560,-470),(1568,-440)]))][:-1]
# ---- hilltop frame: s runs from the ring head down to the avenue, v to the east
A=np.array([1773.,-628.]);ax=np.array([1741.,-902.])-A;ax/=np.hypot(*ax);ay=np.array([-ax[1],ax[0]])
loc=lambda q:PG([A+ax*s+ay*v for s,v in q])
COURT=loc([(-9,-44),(-9,44),(50,46),(100,50),(150,47),(168,34),(172,17),(172,-17),(168,-32),(150,-46),(100,-50),(50,-46)]).buffer(-6).buffer(6)
STEPS=loc([(165,-15),(165,15),(262,17),(262,-17)])
BASE=loc([(18,-29),(18,29),(52,29),(52,-29)]);SHAFT=loc([(20,-15),(20,15),(50,15),(50,-15)])
HALL=loc([(92,14),(92,43),(136,43),(136,14)])
GARDEN=PG([(1951,-690),(1985,-676),(2014,-690),(2020,-738),(1985,-748),(1946,-752)]).buffer(-5).buffer(5)
YARD=PG([(1668,-533),(1692,-528),(1703,-540),(1700,-560),(1676,-566),(1664,-553)])
TRI=PG([(1833,-632),(1861,-640),(1880,-622),(1868,-648)]) # open nose where Bond Street meets the ring
outer=unary_union([g.buffer(WALL[k]/2,cap_style='flat')for k,g in main if g.distance(S)<5])
corr=unary_union([l.buffer(w/2,cap_style='round'if k=='lane'else'flat',join_style='round')for _,w,_,k,l in ST])
HALF=PG([(1744,-383),(1777,-387),(1774,-413),(1741,-409)]) # halfway square on the climb
open_=unary_union([COURT,STEPS,GARDEN,YARD,HALF])
blocks=[q.simplify(.25)for q in sh.get_parts(S.difference(unary_union([outer,corr,open_])).buffer(-1).buffer(1))if q.area>150]
# ---- plots: each takes a stretch of frontage; side walls stand square to the street, corners stay whole
def plots(b,width,depth,cw):
 c=np.array(sh.geometry.polygon.orient(b.simplify(.9)).exterior.coords)[:-1];n=len(c);a=np.roll(c,1,0);z=np.roll(c,-1,0)
 u=c-a;v=z-c;t=np.degrees(np.arctan2(u[:,0]*v[:,1]-u[:,1]*v[:,0],(u*v).sum(1)));s=np.r_[0,np.cumsum(np.hypot(*(np.roll(c,-1,0)-c).T))];L=s[-1]
 k=[s[i]for i in range(n)if t[i]>32]
 kk=[]
 for q in k:
  if not kk or q-kk[-1]>9:kk.append(q)
 if len(kk)>1 and kk[0]+L-kk[-1]<9:kk.pop()
 if not kk:kk=[0.]
 cuts=[];
 for i,q in enumerate(kk):
  e=(kk[i+1]if i+1<len(kk)else kk[0]+L)-q;c0=min(cw,e*.5) if e<2.6*cw else cw
  lo,hi=q+c0,q+e-c0;cuts.append(lo%L)
  if hi-lo>3:
   g=hi-lo;w=[];
   while sum(w)<g:w.append(rng.uniform(*width))
   if len(w)>1:w.pop()
   w=np.array(w)*g/sum(w);cuts+=list((lo+np.cumsum(w))%L)
 cuts=np.unique(np.round(cuts,3));R=sh.geometry.polygon.orient(b.simplify(.9)).exterior;d=np.arange(0,R.length,.8);P=sh.get_coordinates(sh.line_interpolate_point(R,d))
 idx=np.searchsorted(cuts,d)%len(cuts);V=sh.get_parts(sh.voronoi_polygons(MultiPoint(P),extend_to=b.buffer(30)));tr=sh.STRtree(V);pi,vi=tr.query(sh.points(P),predicate='intersects');out=[]
 for j in range(len(cuts)):
  q=unary_union([V[x].buffer(.01)for x in np.unique(vi[idx[pi]==j])]);dd=depth()
  q=q.intersection(b.difference(b.buffer(-dd,join_style='mitre')))
  for z in sh.get_parts(q):
   z=z.simplify(.35)
   if z.geom_type=='Polygon'and z.area>38:
    m=P[idx==j];out.append((z,m[len(m)//2]))
 return out
def zone(c):
 x,y=c
 if y>-480:return'climb'
 if x<1772 and y>-640 and ring.distance(Pt(c))>0 and not PG(ring.coords).contains(Pt(c)):return'lanes'if x>1555 else'west'
 if PG(list(ring.coords)).contains(Pt(c)):return'court'
 return'west'if x<1600 else'bond'if y>-690 else'crest'
RULE=dict(lanes=((6.5,11),lambda:rng.uniform(10,13.5),8,(9.5,17)),climb=((10,19),lambda:rng.uniform(14,18),12,(15,29)),court=((15,36),lambda:rng.uniform(20,27),19,(31,42)),bond=((16,36),lambda:rng.uniform(21,28),19,(34,54)),crest=((13,30),lambda:rng.uniform(16,23),16,(26,44)),west=((10,22),lambda:rng.uniform(14,20),12,(18,32)))
# x, y, height, breadth, depth : few towers, close round the hilltop, falling away from it
TOWERS=[(1842,-600,172,32,29),(1912,-622,156,30,32),(1880,-545,138,29,29),(1806,-510,118,28,28),(1960,-645,128,30,27),(1985,-540,104,28,28),
 (1650,-880,112,34,27),(1830,-905,134,33,29),(1900,-905,84,26,25),(1985,-900,106,32,27),(1530,-850,82,28,24),(2025,-800,74,26,26),(1925,-690,92,27,25),(1585,-700,88,27,25),(1800,-360,70,25,22),(1610,-400,76,27,25),(1690,-170,62,25,22),(1600,-170,58,24,22),(1900,-235,64,24,24),(1950,-440,72,25,25)]
houses=[]
for n,b in enumerate(blocks):
 z=zone(b.representative_point().coords[0]);w,dp,cw,hh=RULE[z]
 for q,f in plots(b,w,dp,cw):
  h=rng.uniform(*hh)
  g=min((sh.distance(Pt(f),l)for nm,ww,_,k,l in ST if k=='lane'),default=99)
  if z!='lanes'and g<6:h=min(h,rng.uniform(11,18))
  if min(l.distance(Pt(f))for k,l in main)<22 and z in('climb','west'):h=rng.uniform(26,42)
  if b.boundary.distance(Pt(f))<3 and main[0][1].distance(Pt(f))<27 and z!='climb':h=rng.uniform(46,68)
  houses.append(dict(p=q,f=f,h=h,z=z,b=n))
for x,y,h,bw,bd in TOWERS:
 i=min((i for i in range(len(houses))if'shaft'not in houses[i]),key=lambda i:houses[i]['p'].distance(Pt(x,y)));q=houses[i];blk=blocks[q['b']]
 f=min((Pt(r['f'])for r in houses if r['b']==q['b']),key=lambda p:p.distance(Pt(x,y)));r=blk.exterior;s=r.project(Pt(x,y));a=np.array(r.interpolate(s-6).coords[0]);c=np.array(r.interpolate(s+6).coords[0]);u=(c-a)/np.hypot(*(c-a));m=(a+c)/2;nrm=np.array([-u[1],u[0]])
 if not blk.contains(Pt(m+nrm*3)):nrm=-nrm
 o=m+nrm*(bd/2+3.5);T=PG([o+u*i*bw/2+nrm*j*bd/2 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]);pod=PG([o+u*i*(bw/2+4)+nrm*j for i,j in((-1,-bd/2-3.5),(1,-bd/2-3.5),(1,bd/2+4),(-1,bd/2+4))]).intersection(blk)
 keep=[]
 for r in houses:
  if r['b']==q['b']and r['p'].intersects(pod):
   d=r['p'].difference(pod.buffer(.02))
   for z in sh.get_parts(d):
    if z.geom_type=='Polygon'and z.area>70 and z.buffer(-2.5).area>12:keep.append({**r,'p':z})
  else:keep.append(r)
 houses=keep+[dict(p=pod,f=m,h=26 if h>90 else 20,z=q['z'],b=q['b'],shaft=T.intersection(blk),top=h)]
# ---- block middles: a way through every deep block, back buildings round small courts
PASS=[];COURTS=[]
for n,b in enumerate(blocks):
 z=zone(b.representative_point().coords[0]);built=unary_union([h['p']for h in houses if h['b']==n]);shafts=unary_union([h['shaft']for h in houses if h['b']==n and'shaft'in h]);mid=b.buffer(-3).difference(built.buffer(3.5));mid=mid.buffer(-3).buffer(3)
 for q in sh.get_parts(mid):
  if q.area<330:continue
  e=np.array(q.minimum_rotated_rectangle.exterior.coords);a,c=e[1]-e[0],e[2]-e[1];long,short=(a,c)if np.hypot(*a)>np.hypot(*c)else(c,a);u=short/np.hypot(*short);best=None
  for k in np.linspace(-.3,.3,13):
   for w in np.radians([0,-14,14,-28,28]):
    o=np.array(q.centroid.coords[0])+long*k;d=np.array([u[0]*np.cos(w)-u[1]*np.sin(w),u[0]*np.sin(w)+u[1]*np.cos(w)]);P=min(sh.get_parts(LS([o-d*160,o+d*160]).intersection(b.buffer(2))),key=lambda l:l.distance(Pt(o)))
    c_=P.length+(400 if P.distance(shafts)<4 else 0)+abs(k)*25+rng.uniform(0,6)
    if best is None or c_<best[0]:best=(c_,P)
  P=best[1];PASS.append(P);free=q.difference(P.buffer(3.2));g=np.array(P.coords);d=(g[1]-g[0])/P.length;nn=np.array([-d[1],d[0]]);wr,dr={'lanes':((6,10),(6.5,8.5))}.get(z,((10,18),(9,12)) if z in('climb','west')else((14,24),(12,15)));hh=dict(lanes=(6,11),climb=(8,18),west=(8,18)).get(z,(12,26));put=[]
  for _ in range(260): # back houses stand square to the passage, a small gap between groups
   x0,y0,x1,y1=free.bounds;o=np.array([rng.uniform(x0,x1),rng.uniform(y0,y1)]);w,h_=rng.uniform(*wr)/2,rng.uniform(*dr)/2
   if rng.random()<.5:w,h_=h_,w
   R=PG([o+d*i*w+nn*j*h_ for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
   if free.contains(R)and all(R.distance(x)>2.6 for x in put)and sum(x.area for x in put)<.42*free.area:put.append(R);houses.append(dict(p=R,f=tuple(o),h=rng.uniform(*hh),z=z,b=n,back=1))
  left=free.difference(unary_union(put).buffer(2.2)).buffer(-2.5).buffer(2)
  COURTS+=[g for g in sh.get_parts(left)if 60<g.area][:3]
_=unary_union([h['p']for h in houses if'shaft'in h]+[BASE,HALL])
for h in houses:
 if'shaft'not in h:h['p']=max(sh.get_parts(h['p'].difference(_)),key=lambda q:q.area)
if __name__=='__main__':
 print('piece ha',round(S.area/1e4,1),'blocks',len(blocks),'buildings',len(houses)+2)
 from draw import sheet;sheet()
