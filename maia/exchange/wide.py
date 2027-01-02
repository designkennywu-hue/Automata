"""The rest of Exchange and Central, 2D. The first piece (plan.py) stays as it is. Changes no plan file.
Hand drawn: the walk from river to station, squares, landmarks, tower spots. By rule: lanes, plots, buildings. Kept: avenues, collectors, local street lines."""
import sys;sys.path[:0]=['maia/preview80','maia/exchange']
import importlib.util,json,gzip,struct,numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG,MultiPoint
from shapely.ops import unary_union,polygonize,linemerge
if'explan'in sys.modules:X=sys.modules['explan']
else:_=importlib.util.spec_from_file_location('explan','maia/exchange/plan.py');X=importlib.util.module_from_spec(_);sys.modules['explan']=X;_.loader.exec_module(X)
from patch import net,F,C,rows,special,p,choose,SPOTS,m as geo
curve=X.curve;rng=np.random.default_rng(912);X.rng=rng # plots() draws from this from here on
polys=lambda g,a=.05:[q for q in sh.get_parts(g)if q.geom_type=='Polygon'and q.area>a]
lines=lambda g:[q for q in sh.get_parts(g)if q.geom_type=='LineString'and q.length>.5]
ROAD=dict(avenue=10.25,collector=6.75,local=3.5);KERB=dict(avenue=12.75,collector=9.25,local=5.75);VERGE=dict(avenue=16.25,collector=11.5);WALL=dict(avenue=24.5,collector=20,local=13.5)
EX,CE=[geo(p['ds'][i]).buffer(0)for i in(0,9)];ZONE=unary_union([EX,CE])
# ---- what is redrawn: whole street faces, without the first piece, Lantern Market and the railway land
near=[(k,g)for k,g in net if k!='lane'and g.distance(ZONE)<60]
pick=[q for q in polygonize(unary_union([g for _,g in near]))if q.intersection(ZONE).area>.5*q.area and q.area>1500]
LU=choose(*SPOTS['Lantern Market'])[0];R=unary_union([q.buffer(.3)for q in pick]).buffer(-.3)
edge=[q for q in polys(ZONE.difference(R).buffer(-6).buffer(6),8000)if q.centroid.x>1900 and q.centroid.y>-1200 or q.centroid.y>200]
R=unary_union([R]+[q.buffer(7).difference(geo(p['water']).buffer(26))for q in edge]).difference(unary_union([X.S,LU.buffer(.2)]))
rail=unary_union([geo(g)for g in p['rail']]);sheds=unary_union([F[i]for i in np.flatnonzero(special)if str(rows[i].get('name','')).startswith(('Central','Train'))])
YARD_=unary_union([rail.buffer(52).intersection(sh.box(-900,-2200,2300,-700)),sh.convex_hull(unary_union([q for q in polys(sheds)if q.centroid.x>600])).buffer(9),sh.convex_hull(unary_union([q for q in polys(sheds)if q.centroid.x<600]+[sh.box(420,-1470,470,-1330)])).buffer(9)])
R=unary_union([q for q in polys(R.difference(YARD_).buffer(-4).buffer(4),2500)])
mains=[(k,g)for k,g in near if k!='local'and g.distance(R)<30]
bd=R.boundary;inner=[];rim=[]
for k,g in near:
 if k!='local':continue
 rim+=lines(g.intersection(bd.buffer(1.2)))
 inner+=lines(g.intersection(R).difference(bd.buffer(1.5)))
inner=[q for q in lines(linemerge(unary_union(inner)))if q.length>25];rim=[q for q in rim if q.length>12]
# ---- hand drawn streets and places
H=X.H;A,ax,ay=X.A,X.ax,X.ay
STATION=PG([(771,-1206),(893,-1219),(884,-1296),(762,-1284)])
LEDGER=PG([(1588,-1034),(1634,-1046),(1628,-1088),(1596,-1094),(1572,-1066)])
QUAY=PG([(1764,82),(1846,46),(1872,92),(1800,140),(1764,140)])
BELV=PG([(2098,-812),(2160,-806),(2212,-826),(2206,-872),(2150,-880),(2100,-862)]).buffer(-5).buffer(5)
SCRIBES=PG([(1146,-520),(1188,-508),(1204,-548),(1164,-570)])
CORN=PG([(2418,-1092),(2470,-1098),(2464,-1146),(2412,-1140)])
FAIR=sh.affinity.rotate(sh.affinity.scale(Pt(985,-1668).buffer(1),88,37),-7)
TINKER=PG([(1060,-1900),(1098,-1888),(1112,-1924),(1074,-1940)])
PORTERS=PG([(268,-1232),(312,-1240),(306,-1274),(262,-1266)])
SQ=dict(STATION=STATION,LEDGER=LEDGER,QUAY=QUAY,SCRIBES=SCRIBES,CORN=CORN,TINKER=TINKER,PORTERS=PORTERS);SQ={k:v.intersection(R)for k,v in SQ.items()};GREEN=dict(BELV=BELV,FAIR=FAIR);GREEN={k:v.intersection(R)for k,v in GREEN.items()};open_=unary_union(list(SQ.values())+list(GREEN.values()))
WALK=curve([(1735,-930),(1722,-985),(1672,-1032),(1604,-1066),(1540,-1112),(1486,-1166),(1436,-1206),(1402,-1252),(1372,-1300),(1290,-1302),(1190,-1286),(1080,-1270),(980,-1256),(888,-1250)])
AX=LS([(1282,-1290),(1252,-1700)]);railS=AX.project(AX.intersection(rail)) # the long bridge over the tracks, from street to street
_s=sorted(AX.project(Pt(c))for c in sh.get_coordinates(AX.intersection(unary_union(inner))));S0=max(s for s in _s if s<railS);S1=min(s for s in _s if s>railS);at=lambda s:np.array(AX.interpolate(s).coords[0]);BR=[at(S0+15),at(S1-15)]
HAND=[('Climb Street north',27,11,'street',curve([(1797,-176),(1803,-60),(1808,84)])),('Station Walk',14,0,'walk',WALK),
 ('Long Bridge north',13,0,'walk',LS([at(0),at(S0+60)])),('Long Bridge south',13,0,'walk',LS([at(S1-60),at(S1)]))]
# ---- kept local lines: cut by squares, loose ends carried on to the next street
inner=[q for g in inner for q in lines(g.difference(open_.buffer(4)))if q.length>25]
allm=unary_union([g for _,g in mains]+rim)
def carry(l):
 c=[np.array(q)for q in l.coords];rest=unary_union([allm,bd]+[o for o in inner if o is not l]+[HAND[0][4]])
 for e in(0,-1):
  a=c[e];b=np.array(l.interpolate(min(30,l.length*.6)if e==0 else l.length-min(30,l.length*.6)).coords[0])
  if rest.distance(Pt(a))<4 or open_.distance(Pt(a))<8:continue
  u=(a-b)/np.hypot(*(a-b));hit=LS([a+u,a+u*130]).intersection(rest)
  if not hit.is_empty:L=Pt(a).distance(hit);c=[a+u*L]+c if e==0 else c+[a+u*L]
 return LS(c)
inner=[carry(l)for l in inner]
south_=lambda y,x:y<np.interp(x,[-700,0,800,1600,2300],[-1120,-1260,-1400,-1530,-1580])
ST=[('',*((24,10)if south_(l.centroid.y,l.centroid.x)else(27,11)),'street',l)for l in inner]+HAND
outer=unary_union([g.buffer(WALL[k],cap_style='flat')for k,g in mains]+[g.buffer(WALL['local'],cap_style='flat')for g in rim])
corr=unary_union([l.buffer(w/2,cap_style='flat',join_style='round')for _,w,_,k,l in ST]+[Pt(c).buffer(w/2)for _,w,_,k,l in ST if k=='street'for c in(l.coords[0],l.coords[-1])if allm.distance(Pt(c))>8])
NORTH=next(g for k,g in net if k=='collector'and g.distance(Pt(1797,-176))<30)
ny=np.array(unary_union([g for k,g in mains if k=='collector'and 1000<g.centroid.x<2700 and g.centroid.y>-420 and g.length>300]).segmentize(20).geoms[0].coords if False else[(900,-148),(1250,-100),(1620,-120),(1797,-176),(2150,-240),(2470,-300),(2800,-340)])
TOP=np.array([1769.,-663.])
def zone(c):
 x,y=c
 if EX.distance(Pt(c))<12:
  if y>np.interp(x,ny[:,0],ny[:,1]):return'quay'
  if x<1290 and y>-900 and y<-430:return'old'
  return'exch'
 if YARD_.distance(Pt(c))<46:return'works'
 if y<-1750 and 860<x<1200:return'old'
 return'south'if south_(y,x)else'hotel'
RULE=dict(quay=((16,32),lambda:rng.uniform(17,22),17,(15,25)),exch=((13,28),lambda:rng.uniform(17,25),16,(20,36)),old=((6.5,11.5),lambda:rng.uniform(10,13.5),8.5,(9,17)),hotel=((12,25),lambda:rng.uniform(14,19),14,(17,31)),south=((8,17),lambda:rng.uniform(12,18),10,(10,20)),works=((15,30),lambda:rng.uniform(13,18),15,(7,13)))
# ---- lanes: a deep block is opened by a bending lane, again and again until every yard is small
LANES=[];LIM=dict(quay=88,exch=94,old=56,hotel=80,south=68,works=90)
def split(b,k=0):
 z=zone(b.representative_point().coords[0]);ins=sh.maximum_inscribed_circle(b).length*2
 if k>5 or b.area<3200 or(ins<LIM[z]and b.area<LIM[z]**2*2.3):return[b]
 e=np.array(b.minimum_rotated_rectangle.exterior.coords);u,v=e[1]-e[0],e[2]-e[1]
 if np.hypot(*u)<np.hypot(*v):u,v=v,u
 L,W=np.hypot(*u),np.hypot(*v);u=u/L;v=v/W;o=np.array(b.centroid.coords[0]);best=None
 for a,c,l,off in((u,v,L,W),(v,u,W,L)):
  if a is u and ins<LIM[z]:continue
  for s in(-.16,-.08,0,.08,.16):
   t=np.linspace(-l*.75,l*.75,7);j=np.r_[0,np.cumsum(rng.uniform(-1,1,5))*min(8,off*.08),0];ln=curve([o+a*q+c*(s*off+w)for q,w in zip(t,j)],6);w=rng.uniform(5.5,8)if z in('old','south')else rng.uniform(7,9.5)
   cut=b.difference(ln.buffer(w/2));q=polys(cut,1)
   if len(q)<2:continue
   sc=max(sh.maximum_inscribed_circle(x).length for x in q)+(40 if min(x.area for x in q)<900 else 0)+.16*ln.intersection(b).length+rng.uniform(0,7)
   if best is None or sc<best[0]:best=(sc,ln,w,q)
 if best is None:return[b]
 _,ln,w,q=best;LANES.extend(('',round(w,1),min(4.5,w-2),'lane',g)for g in lines(ln.intersection(b.buffer(1)))if g.length>12);return[y for x in q for y in split(x,k+1)]
blocks=[]
for q in polys(R.difference(unary_union([outer,corr,open_])).buffer(-2).buffer(2),260):blocks+=[x.simplify(.25)for x in split(q)if x.area>200]
ST+=LANES;streets=unary_union([l for *_,l in ST]+[g for _,g in mains]+rim);stree=[(w/2,l)for _,w,_,_,l in ST]+[(WALL[k],g)for k,g in mains]+[(13.5,g)for g in rim];WT=sh.STRtree([l.buffer(w+.8,cap_style='flat')for w,l in stree]);OB=open_.buffer(1.5);mainU=unary_union([g for _,g in mains])
houses=[]
for n,b in enumerate(blocks):
 z=zone(b.representative_point().coords[0]);w,dp,cw,hh=RULE[z]
 for q,f in X.plots(b,w,dp,cw):
  P_=Pt(f)
  if not(len(WT.query(P_,predicate='intersects'))or OB.contains(P_)):continue # a side without a street gets no front
  h=rng.uniform(*hh)
  if z=='exch':h*=np.interp(np.hypot(*(f-TOP)),[350,700,1150],[1.12,.95,.72])
  d=mainU.distance(P_)
  if d<26 and z!='works':h*=1.3 if z!='south'else 1.45
  houses.append(dict(p=q,f=f,h=h,z=z,b=n))
TOWERS=[(2095,-560,92,28,27),(2105,-905,104,31,28),(2215,-730,78,26,25),(2330,-935,84,28,25),(2420,-560,62,25,23),(2560,-770,58,25,23),(2250,-420,66,25,23),(2480,-955,66,26,23),
 (1565,-455,88,28,26),(1530,-290,70,26,24),(1445,-610,94,29,26),(1330,-400,60,24,23),(1405,-820,82,27,25),
 (1805,-990,98,30,27),(1890,-1010,84,27,25),(1560,-955,90,28,26),(1660,-1205,64,25,23),(1960,-1195,70,26,23),(2010,-1010,76,26,24),(1475,-1120,72,26,24),
 (2160,-1030,72,26,24),(2310,-1050,58,24,22),(2240,-1230,54,24,22),(1720,20,56,26,22),(2250,-180,52,25,22),(1330,70,48,24,22),
 (925,-1222,106,27,24),(715,-1180,86,28,25),(960,-1300,66,25,20),(1500,-1310,58,23,20),(640,-1640,62,25,22),(1440,-1800,54,24,21),(350,-1610,48,23,20),(1010,-1745,46,22,20)]
HB={}
for x,y,h,bw,bd_ in TOWERS:
 near_=sorted((i for i in range(len(houses))if'shaft'not in houses[i]and abs(houses[i]['f'][0]-x)<120 and abs(houses[i]['f'][1]-y)<120 and houses[i]['z']!='works'),key=lambda i:houses[i]['p'].distance(Pt(x,y))+.3*np.hypot(houses[i]['f'][0]-x,houses[i]['f'][1]-y))[:16];fit=None
 for i in near_:
  q=houses[i];blk=blocks[q['b']];r=blk.exterior;s=r.project(Pt(q['f']));a=np.array(r.interpolate((s-6)%r.length).coords[0]);c=np.array(r.interpolate((s+6)%r.length).coords[0]);u=(c-a)/np.hypot(*(c-a));mm=(a+c)/2;nn=np.array([-u[1],u[0]])
  if not blk.contains(Pt(mm+nn*3)):nn=-nn
  o=mm+nn*(bd_/2+3.5);T=PG([o+u*i*bw/2+nn*j*bd_/2 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]);pod=PG([o+u*i*(bw/2+4)+nn*j for i,j in((-1,-bd_/2-3.5),(1,-bd_/2-3.5),(1,bd_/2+4),(-1,bd_/2+4))]).intersection(blk);sf=T.intersection(pod.buffer(-1.5,join_style='mitre'))
  if sf.area>.9*T.area and sf.geom_type=='Polygon'and not any(h['b']==q['b']and'shaft'in h and h['p'].distance(pod)<6 for h in houses):fit=1;break
 if not fit:print('no place for tower',x,y);continue
 keep=[]
 for r in houses:
  if r['b']==q['b']and r['p'].intersects(pod):
   keep+=[{**r,'p':w}for w in polys(r['p'].difference(pod.buffer(.02)),60)if w.buffer(-2.5).area>12]
  else:keep.append(r)
 houses=keep+[dict(p=max(polys(pod),key=lambda q:q.area),f=mm,h=22 if h>80 else 17,z=q['z'],b=q['b'],shaft=sf,top=h)]
# ---- block middles: a way through, back buildings, small courts
PASS=[];COURTS=[];by={}
for h in houses:by.setdefault(h['b'],[]).append(h)
for n,b in enumerate(blocks):
 hb=by.get(n,[])
 if not hb:continue
 z=hb[0]['z'];built=unary_union([h['p']for h in hb]);shafts=unary_union([h['shaft']for h in hb if'shaft'in h]);mid=b.buffer(-3).difference(built.buffer(3.5)).buffer(-3).buffer(3)
 for q in polys(mid,330):
  e=np.array(q.minimum_rotated_rectangle.exterior.coords);a,c=e[1]-e[0],e[2]-e[1];long,short=(a,c)if np.hypot(*a)>np.hypot(*c)else(c,a);u=short/np.hypot(*short);best=None
  for k in np.linspace(-.3,.3,9):
   for w in np.radians([0,-16,16,-30,30]):
    o=np.array(q.centroid.coords[0])+long*k;d=np.array([u[0]*np.cos(w)-u[1]*np.sin(w),u[0]*np.sin(w)+u[1]*np.cos(w)]);ps=lines(LS([o-d*170,o+d*170]).intersection(b.buffer(2)))
    if not ps:continue
    P=min(ps,key=lambda l:l.distance(Pt(o)));ends=sum(streets.distance(Pt(c))>28 and open_.distance(Pt(c))>4 for c in P.coords);c_=P.length+ends*120+(400 if P.distance(shafts)<4 else 0)+abs(k)*25+rng.uniform(0,6)
    if best is None or c_<best[0]:best=(c_,P)
  if best is None:continue
  P=best[1];PASS.append(P);free=q.difference(P.buffer(3.2));g=np.array(P.coords);d=(g[1]-g[0])/P.length;nn=np.array([-d[1],d[0]]);wr,dr={'old':((6,10),(6.5,8.5)),'south':((7,13),(7,10)),'exch':((13,22),(11,14)),'quay':((12,22),(11,14))}.get(z,((9,17),(9,12)));hh=dict(old=(6,11),south=(7,13),works=(5,8)).get(z,(10,20));put=[]
  for _ in range(140):
   x0,y0,x1,y1=free.bounds;o=np.array([rng.uniform(x0,x1),rng.uniform(y0,y1)]);w,h_=rng.uniform(*wr)/2,rng.uniform(*dr)/2
   if rng.random()<.5:w,h_=h_,w
   Q=PG([o+d*i*w+nn*j*h_ for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
   if free.contains(Q)and all(Q.distance(x)>2.6 for x in put)and sum(x.area for x in put)<.42*free.area:put.append(Q);houses.append(dict(p=Q,f=tuple(o),h=rng.uniform(*hh),z=z,b=n,back=1))
  COURTS+=polys(free.difference(unary_union(put).buffer(2.2)).buffer(-2.5).buffer(2),60)[:3]
pods=sh.STRtree([h['p']for h in houses if'shaft'in h]);pg=[h['p']for h in houses if'shaft'in h];keep=[]
for h in houses:
 if'shaft'not in h:
  i=pods.query(h['p'],predicate='intersects')
  if len(i):
   q=polys(h['p'].difference(unary_union([pg[j]for j in i])),25)
   if not q:continue
   h['p']=max(q,key=lambda q:q.area)
 keep.append(h)
houses=keep
FT=sh.STRtree(F);keep=[]
for h in houses: # nothing on railway land or on a building that stays
 bad=[YARD_]*h['p'].intersects(YARD_)+[F[i]for i in FT.query(h['p'],predicate='intersects')if special[i]and i!=int(np.flatnonzero([r.get('name')=='Exchange'for r in rows])[0])or not special[i]and not R.contains(C[i])and not X.S.contains(C[i])]
 if bad:
  q=polys(h['p'].difference(unary_union(bad).buffer(.3)),40)
  if not q or'shaft'in h:continue
  h['p']=max(q,key=lambda q:q.area)
 q=h['p'].intersection(corr)
 if q.area>1:
  q=polys(h['p'].difference(corr),40)
  if not q:continue
  h['p']=max(q,key=lambda q:q.area)
 keep.append(h)
houses=keep
gone=np.array([i for i in range(len(F))if not special[i]and R.contains(C[i])])
if __name__=='__main__':
 print('area ha',round(R.area/1e4,1),'pieces',len(polys(R)),'blocks',len(blocks),'streets kept',len(inner),'lanes',len(LANES),'passages',len(PASS),'courts',len(COURTS),'buildings',len(houses),'was',len(gone))
 from collections import Counter;print(Counter(h['z']for h in houses),'towers',sum('shaft'in h for h in houses))
 fl=lambda i:F[i].area*rows[i]['floors'];new=sum(h['p'].area*max(1,round(h['h']/3.7))+(h['shaft'].area*round((h['top']-h['h'])/3.9)if'shaft'in h else 0)for h in houses);print('floor space',round(sum(map(fl,gone))),'->',round(new),'built share',round(sum(h['p'].area for h in houses)/sum(b.area for b in blocks),2))
 from PIL import Image,ImageDraw
 x0,y0,x1,y1=-700,-2200,2850,500;s=.9;im=Image.new('RGB',(int((x1-x0)*s),int((y1-y0)*s)),'#e9e5da');d=ImageDraw.Draw(im);t=lambda c:[((x-x0)*s,(y1-y)*s)for x,y in np.asarray(c)[:,:2]]
 def fill(g,c,o=None):
  for q in polys(g):
   d.polygon(t(q.exterior.coords),fill=c,outline=o)
   for h in q.interiors:pass
 bx=sh.box(x0,y0,x1,y1)
 fill(geo(p['water']).intersection(bx),'#8fb9d9')
 for i,f in enumerate(F):
  if f.intersects(bx)and not R.contains(C[i])and not X.S.contains(C[i]):fill(f,'#cfc8b8')
 fill(R,'#d8d2c2')
 for q in blocks:fill(q,'#dcd8c4')
 for g in COURTS:fill(g,'#a9bd85')
 for _,w,r,k,l in ST+X.ST:fill(l.buffer(w/2,cap_style='flat'),{'street':'#b9b9b6','lane':'#c4b5a4','walk':'#f1dfb6'}[k])
 for k,g in net:
  if k!='lane'and g.intersects(bx):
   fill(g.buffer(ROAD[k]),'#83888c')
 for _,w,r,k,l in ST+X.ST:
  if r and k=='street':fill(l.buffer(r/2,cap_style='flat'),'#83888c')
 for v in list(SQ.values())+[X.COURT,X.STEPS,X.YARD,X.HALF]:fill(v,'#fff3d6')
 for v in list(GREEN.values())+[X.GARDEN]:fill(v,'#7fae5c')
 for l in PASS:fill(l.buffer(2),'#f3e3bd')
 ramp=lambda h:tuple(int(np.interp(h,[6,14,26,45,75,110,200],c))for c in zip((238,216,178),(226,190,140),(212,146,100),(184,98,74),(130,52,58),(78,30,62),(24,16,44)))
 for h in houses+X.houses:
  fill(h['p'],ramp(h['h']),'#6b5a48')
  if'shaft'in h:fill(h['shaft'],ramp(h['top']))
 fill(X.BASE,ramp(20));fill(X.SHAFT,ramp(201));fill(X.HALL,'#c9a044')
 for g in p['rail']:
  for l in lines(geo(g)):d.line(t(l.coords),fill='#111',width=4)
 fill(sheds,'#5577aa');d.line(t([BR[0],BR[1]]),fill='#d33',width=5)
 im.save(sys.argv[1])
 pp=[h['p']for h in houses];T=sh.STRtree(pp);al=unary_union([l.buffer(w/2-.3,cap_style='flat')for _,w,_,_,l in ST]+[g.buffer(WALL[k]-.3)for k,g in mains]);sh.prepare(al)
 print('in a street',sum(1 for q in pp if al.intersects(q)and al.intersection(q).area>1));ij=T.query(pp,predicate='intersects').T;print('overlaps',sum(1 for i,j in ij if i<j and pp[i].intersection(pp[j]).area>1))
 print('on railway land',sum(q.intersects(YARD_)for q in pp),'on kept buildings',sum(1 for q in pp for i in sh.STRtree(F).query(q,predicate='intersects')[:0]))
 FT=sh.STRtree(F);gs=set(gone.tolist());print('on kept buildings',[(round(q.centroid.x),round(q.centroid.y))for q in pp for i in FT.query(q,predicate='intersects')if i not in gs and not X.S.contains(C[i])and q.intersection(F[i]).area>2][:20])
 B=X.B
 for k_ in('street','lane','walk'):
  g=[]
  for nm,w,r_,k,l in ST:
   if k==k_ and l.length>24:
    q=sh.get_coordinates(sh.line_interpolate_point(l,np.arange(0,l.length-12,6)));q2=sh.get_coordinates(sh.line_interpolate_point(l,np.arange(0,l.length-12,6)+12));g.append((float((abs(H(q2[:,0],q2[:,1])-H(q[:,0],q[:,1]))/12*100).max()),nm,[round(v)for v in l.centroid.coords[0]]))
  g.sort(key=lambda v:-v[0]);print(k_,'steepest',[(round(a,1),b,c)for a,b,c in g[:6]],'median of worst',round(float(np.median([v[0]for v in g])),1),'over 10 %:',sum(v[0]>10 for v in g),'of',len(g))
