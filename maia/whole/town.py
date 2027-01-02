"""Blocks, lanes and simple buildings for every piece of Maia, by the rules first used in Exchange and Central. Reads net.pkl, writes town.pkl."""
import sys;sys.path[:0]=['maia/whole']
import pickle,time,numpy as np,shapely as sh,multiprocessing as mp
import net as W
from net import polys,lines,LS,Pt,PG,box,unary_union,ROAD,KERB,VERGE,WALL,F,special,style
from shapely.geometry import MultiPoint
N=pickle.load(open('maia/whole/net.pkl','rb'));M_=N['main'];OPEN=unary_union(list(N['sq'].values())+list(N['green'].values()))
# wall to wall and roadway of a side street, block middle that calls for a lane
STREET=dict(exch=(24,11),quay=(24,11),hotel=(22,10),old=(15,6.5),south=(20,9),mill=(21,10),garden=(18,8),wharf=(26,12),works=(25,12),estate=(22,9),sub=(17,7.5),village=(15,7))
LIM=dict(quay=88,exch=94,old=56,hotel=80,south=68,mill=96,garden=80,wharf=150,works=150,estate=130,sub=400,village=400)
RULE=dict(quay=((16,32),(17,22),17,(15,25)),exch=((13,28),(17,25),16,(20,36)),old=((6.5,11.5),(10,13.5),8.5,(9,17)),hotel=((12,25),(14,19),14,(16,29)),south=((8,17),(12,18),10,(10,20)),works=((18,38),(18,28),18,(7,12)),
 mill=((13,27),(13,19),14,(9,18)),garden=((8,15),(10,13.5),10,(7,12.5)),wharf=((20,40),(18,28),18,(8,15)),estate=((24,46),(12,15),14,(13,25)),sub=((13,19),(13,17),13,(5.5,8.8)),village=((13,22),(13,17),14,(4.8,8)))
BACK=dict(old=((6,10),(6.5,8.5),(6,11)),south=((7,13),(7,10),(7,13)),exch=((13,22),(11,14),(10,20)),quay=((12,22),(11,14),(10,18)),works=((20,42),(14,26),(6,11)),wharf=((20,44),(15,26),(7,12)),mill=((10,22),(9,15),(6,12)),hotel=((9,17),(9,12),(10,18)))
TOWERS=[(2095,-560,92,28,27),(2105,-905,104,31,28),(2215,-730,78,26,25),(2330,-935,84,28,25),(2420,-560,62,25,23),(2560,-770,58,25,23),(2250,-420,66,25,23),(2480,-955,66,26,23),(1565,-455,88,28,26),(1530,-290,70,26,24),(1445,-610,94,29,26),(1330,-400,60,24,23),(1405,-820,82,27,25),(1805,-990,98,30,27),(1890,-1010,84,27,25),(1560,-955,90,28,26),(1660,-1205,64,25,23),(1960,-1195,70,26,23),(2010,-1010,76,26,24),(1475,-1120,72,26,24),(2160,-1030,72,26,24),(2310,-1050,58,24,22),(2240,-1230,54,24,22),(1720,20,56,26,22),(2250,-180,52,25,22),(1330,70,48,24,22),(925,-1222,106,27,24),(715,-1180,86,28,25),(960,-1300,66,25,20),(1500,-1310,58,23,20),(640,-1640,62,25,22),(1440,-1800,54,24,21),(350,-1610,48,23,20),(1010,-1745,46,22,20),
 (3150,1560,46,22,18),(3420,1620,52,22,18),(3620,1500,44,22,18),(3290,1400,40,22,18),(3650,700,42,24,20),(-1750,-790,46,22,20),(1040,1250,44,22,20),(-600,1550,38,20,18)]
TOP=np.array([1769.,-663.]);mt=sh.STRtree([g for *_,g in M_]);FT=sh.STRtree(F[special])
def curve(pts,step=4):
 from scipy.interpolate import CubicSpline
 q=np.array(pts,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];return LS(CubicSpline(s,q,bc_type='natural')(np.linspace(0,s[-1],max(2,int(s[-1]/step)))))
def plots(b,width,depth,cw,rng):
 """Each plot takes a stretch of frontage; side walls stand square to the street, corners stay whole."""
 c=np.array(sh.geometry.polygon.orient(b.simplify(.9)).exterior.coords)[:-1];n=len(c);a=np.roll(c,1,0);z=np.roll(c,-1,0);u=c-a;v=z-c;t=np.degrees(np.arctan2(u[:,0]*v[:,1]-u[:,1]*v[:,0],(u*v).sum(1)));s=np.r_[0,np.cumsum(np.hypot(*(z-c).T))];L=s[-1];kk=[]
 for q in(s[i]for i in range(n)if t[i]>32):
  if not kk or q-kk[-1]>9:kk.append(q)
 if len(kk)>1 and kk[0]+L-kk[-1]<9:kk.pop()
 kk=kk or[0.];cuts=[]
 for i,q in enumerate(kk):
  e=(kk[i+1]if i+1<len(kk)else kk[0]+L)-q;c0=min(cw,e*.5)if e<2.6*cw else cw;lo,hi=q+c0,q+e-c0;cuts.append(lo%L)
  if hi-lo>3:
   g=hi-lo;w=[]
   while sum(w)<g:w.append(rng.uniform(*width))
   if len(w)>1:w.pop()
   w=np.array(w)*g/sum(w);cuts+=list((lo+np.cumsum(w))%L)
 cuts=np.unique(np.round(cuts,3));R=sh.geometry.polygon.orient(b.simplify(.9)).exterior;d=np.arange(0,R.length,1.);P=sh.get_coordinates(sh.line_interpolate_point(R,d));idx=np.searchsorted(cuts,d)%len(cuts);V=sh.get_parts(sh.voronoi_polygons(MultiPoint(P),extend_to=b.buffer(30)));pi,vi=sh.STRtree(V).query(sh.points(P),predicate='intersects');out=[];ring={}
 for j in range(len(cuts)):
  m=P[idx==j]
  if not len(m):continue
  q=unary_union([V[x].buffer(.01)for x in np.unique(vi[idx[pi]==j])]);dd=round(rng.uniform(*depth),1)
  q=q.intersection(b.difference(b.buffer(-dd,join_style='mitre')))
  for z in polys(q.simplify(.35),38):out.append((z,m[len(m)//2]))
 return out
def work(job):
 i,(st0,b,L,_)=job;rng=np.random.default_rng(7000+i)
 if st0.startswith('hill'):return None
 near=[M_[j]for j in mt.query(b.buffer(70),predicate='intersects')];zs=lambda c:style(c)if st0 not in('sub','village')else st0
 w0,r0=STREET[st0];ST=[(w0,r0,l)for l in L];outer=unary_union([g.buffer(WALL[k],cap_style='flat')for _,k,g in near if k!='highway']);corr=unary_union([l.buffer(w/2,cap_style='flat',join_style='round')for w,_,l in ST])
 LN=[]
 def split(b,k=0):
  z=zs(b.representative_point().coords[0]);ins=sh.maximum_inscribed_circle(b).length*2
  if k>5 or b.area<3200 or(ins<LIM[z]and b.area<LIM[z]**2*2.3):return[b]
  e=np.array(b.minimum_rotated_rectangle.exterior.coords);u,v=e[1]-e[0],e[2]-e[1]
  if np.hypot(*u)<np.hypot(*v):u,v=v,u
  l0,w_=np.hypot(*u),np.hypot(*v);u=u/l0;v=v/w_;o=np.array(b.centroid.coords[0]);best=None
  for a,c,l,off in((u,v,l0,w_),(v,u,w_,l0)):
   if a is u and ins<LIM[z]:continue
   for s in(-.16,-.08,0,.08,.16):
    t=np.linspace(-l*.75,l*.75,7);j=np.r_[0,np.cumsum(rng.uniform(-1,1,5))*min(8,off*.08),0];ln=curve([o+a*q+c*(s*off+w)for q,w in zip(t,j)],8);w=rng.uniform(5.5,8)if z in('old','south','garden')else rng.uniform(7,9.5);q=polys(b.difference(ln.buffer(w/2)),1)
    if len(q)<2:continue
    sc=max(sh.maximum_inscribed_circle(x).length for x in q)+(40 if min(x.area for x in q)<900 else 0)+.16*ln.intersection(b).length+rng.uniform(0,7)
    if best is None or sc<best[0]:best=(sc,ln,w,q)
  if best is None:return[b]
  _,ln,w,q=best;LN.extend((round(w,1),g)for g in lines(ln.intersection(b.buffer(1)))if g.length>12);return[y for x in q for y in split(x,k+1)]
 blocks=[]
 for q in polys(b.difference(unary_union([outer,corr,OPEN.buffer(.01)])).buffer(-2).buffer(2),260):blocks+=[x.simplify(.25)for x in split(q)if x.area>200]
 tree=[(w/2,l)for w,_,l in ST]+[(w/2,l)for w,l in LN]+[(WALL[k],g)for _,k,g in near if k!='highway'];WT=sh.STRtree([l.buffer(w+.8,cap_style='flat')for w,l in tree]);OB=OPEN.buffer(1.5);mainU=unary_union([g for _,k,g in near if k in('avenue','street')]);houses=[];greens=[];trees_=[]
 sts=unary_union([l for _,l in tree])
 for n,q in enumerate(blocks):
  z=zs(q.representative_point().coords[0]);wd,dp,cw,hh=RULE[z]
  if z not in('exch','quay','hotel')and 1800<q.area<22000 and rng.random()<(.035 if z in('old','south')else .05):greens.append(n);continue
  for g,f in plots(q,wd,dp,cw,rng):
   P_=Pt(f)
   if not(len(WT.query(P_,predicate='intersects'))or OB.contains(P_)):continue
   h=rng.uniform(*hh)
   if z=='exch':h*=np.interp(np.hypot(*(f-TOP)),[350,700,1150],[1.12,.95,.72])
   if not mainU.is_empty and mainU.distance(P_)<26:h*={'works':1,'wharf':1,'sub':1.25,'village':1.1,'south':1.45}.get(z,1.3)
   if z in('sub','village','garden','works'):
    if z!='garden'and rng.random()<(.06 if z!='works'else .15):continue
    back={'garden':1.2,'works':3}.get(z,3.6);g=g.buffer({'garden':-.01,'works':-1.5}.get(z,-1.7),join_style='mitre').difference(q.exterior.buffer(back))
    g=max(polys(g,30),key=lambda x:x.area,default=None)
    if g is None:continue
    if z in('sub','village'):
     r=g.minimum_rotated_rectangle
     if g.area/r.area<.6:g=g.buffer(-2).buffer(2)
     if g.is_empty or g.geom_type!='Polygon':continue
   houses.append(dict(p=g,f=f,h=h,z=z,b=n))
 for x,y,h,bw,bd in TOWERS:
  if b.distance(Pt(x,y))>1 or not blocks:continue
  near_=sorted((i for i in range(len(houses))if'shaft'not in houses[i]and abs(houses[i]['f'][0]-x)<150 and abs(houses[i]['f'][1]-y)<150),key=lambda i:houses[i]['p'].distance(Pt(x,y))+.3*np.hypot(houses[i]['f'][0]-x,houses[i]['f'][1]-y))[:24];fit=None
  for i_ in near_:
   q=houses[i_];blk=blocks[q['b']];r=blk.exterior;s=r.project(Pt(q['f']));a=np.array(r.interpolate((s-6)%r.length).coords[0]);c=np.array(r.interpolate((s+6)%r.length).coords[0]);u=(c-a)/max(.1,np.hypot(*(c-a)));mm=(a+c)/2;nn=np.array([-u[1],u[0]])
   if not blk.contains(Pt(mm+nn*3)):nn=-nn
   o=mm+nn*(bd/2+3.5);T=PG([o+u*i*bw/2+nn*j*bd/2 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]);pod=PG([o+u*i*(bw/2+4)+nn*j for i,j in((-1,-bd/2-3.5),(1,-bd/2-3.5),(1,bd/2+4),(-1,bd/2+4))]).intersection(blk);sf=T.intersection(pod.buffer(-1.5,join_style='mitre'))
   if pod.geom_type=='Polygon'and sf.area>.9*T.area and sf.geom_type=='Polygon'and not any(h_['b']==q['b']and'shaft'in h_ and h_['p'].distance(pod)<6 for h_ in houses):fit=1;break
  if not fit:continue
  keep=[]
  for r in houses:
   if r['b']==q['b']and r['p'].intersects(pod):keep+=[{**r,'p':w}for w in polys(r['p'].difference(pod.buffer(.02)),60)if w.buffer(-2.5).area>12]
   else:keep.append(r)
  houses=keep+[dict(p=pod,f=mm,h=22 if h>80 else 15,z=q['z'],b=q['b'],shaft=sf,top=h)]
 PASS=[];COURT=[];by={}
 for h in houses:by.setdefault(h['b'],[]).append(h)
 for n,q0 in enumerate(blocks):
  hb=by.get(n,[])
  if not hb or hb[0]['z']not in BACK:continue
  z=hb[0]['z'];built=unary_union([h['p']for h in hb]);shafts=unary_union([h['shaft']for h in hb if'shaft'in h]);wr,dr,hh=BACK[z]
  for q in polys(q0.buffer(-3).difference(built.buffer(3.5)).buffer(-3).buffer(3),330):
   e=np.array(q.minimum_rotated_rectangle.exterior.coords);a,c=e[1]-e[0],e[2]-e[1];long,short=(a,c)if np.hypot(*a)>np.hypot(*c)else(c,a);u=short/np.hypot(*short);best=None;bb=q0.buffer(2)
   for k in np.linspace(-.3,.3,5):
    for w in np.radians([0,-16,16]):
     o=np.array(q.centroid.coords[0])+long*k;d=np.array([u[0]*np.cos(w)-u[1]*np.sin(w),u[0]*np.sin(w)+u[1]*np.cos(w)]);ps=lines(LS([o-d*200,o+d*200]).intersection(bb))
     if not ps:continue
     P=min(ps,key=lambda l:l.distance(Pt(o)));ends=sum(sts.distance(Pt(c))>28 and OPEN.distance(Pt(c))>4 for c in P.coords);c_=P.length+ends*120+(400 if P.distance(shafts)<4 else 0)+abs(k)*25+rng.uniform(0,6)
     if best is None or c_<best[0]:best=(c_,P)
   if best is None:continue
   P=best[1];PASS.append(P);free=q.difference(P.buffer(3.2));g=np.array(P.coords);d=(g[1]-g[0])/P.length;nn=np.array([-d[1],d[0]]);put=[];x0,y0,x1,y1=free.bounds;sh.prepare(free)
   for _ in range(110):
    o=np.array([rng.uniform(x0,x1),rng.uniform(y0,y1)]);w,h_=rng.uniform(*wr)/2,rng.uniform(*dr)/2
    if rng.random()<.5:w,h_=h_,w
    Q=PG([o+d*i*w+nn*j*h_ for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
    if free.contains(Q)and all(Q.distance(x)>2.6 for x in put)and sum(x.area for x in put)<.42*free.area:put.append(Q);houses.append(dict(p=Q,f=tuple(o),h=rng.uniform(*hh),z=z,b=n,back=1))
   COURT+=polys(free.difference(unary_union(put).buffer(2.2)).buffer(-2.5).buffer(2),60)[:3]
 # no overlaps, nothing on kept buildings or streets
 solid=unary_union([corr.buffer(-.2),outer.buffer(-.2)]+[l.buffer(w/2-.1)for w,l in LN]);sh.prepare(solid);hs=sorted(houses,key=lambda h:('shaft'in h,h['p'].area),reverse=True);O=[h['p']for h in hs];T=sh.STRtree(O);out=[]
 for i_,h in enumerate(hs):
  p=h['p'];bad=[hs[j]['p'].buffer(.02)for j in T.query(O[i_],predicate='intersects')if j<i_ and hs[j].get('ok')]
  if solid.intersects(p):bad.append(solid)
  if bad:
   p=max(polys(p.difference(unary_union(bad)),24),key=lambda q:q.area,default=None)
   if p is None:continue
   h['p']=p
  h['ok']=1;out.append(h)
 return dict(st=st0,b=b,streets=ST,lanes=LN,blocks=blocks,greens=greens,houses=out,passes=PASS,courts=COURT)
def farms():
 """Farmsteads beside the country roads."""
 r=np.random.default_rng(44);off=unary_union([N['town'].buffer(260),N['vil'].buffer(120),W.water.buffer(45),W.railU.buffer(45),N['wall'].buffer(150)]+[g.buffer(50)for _,k,g in M_ if k=='highway']);sh.prepare(off);roads=unary_union([g.buffer(22)for _,_,g in M_]);sh.prepare(roads);wood=W.LAY['wood'];sh.prepare(wood);out=[]
 for _,k,g in M_:
  if k=='highway':continue
  for s in np.arange(r.uniform(150,500),g.length-100,620):
   s+=r.uniform(-160,160);s=np.clip(s,5,g.length-5);a,b=[np.array(g.interpolate(q).coords[0])for q in(s-3,s+3)];u=(b-a)/np.hypot(*(b-a));n=np.array([-u[1],u[0]])*r.choice([-1,1]);c=a+n*r.uniform(42,80)
   if off.contains(Pt(c))or wood.contains(Pt(c))or max(abs(c))>7700:continue
   for x,y,w,d,h in((0,0,13,10,7.5),(r.uniform(18,24),r.uniform(-6,6),24,12,7),(r.uniform(-4,6),r.uniform(20,26),11,18,5.5))[:r.integers(2,4)]:
    o=c+u*x+n*y;p=PG([o+u*i*w/2+n*j*d/2 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
    if not roads.intersects(p):out.append(dict(p=p,f=tuple(o-n*d/2),h=h,z='village',b=0))
 return out
if __name__=='__main__':
 t0=time.time()
 with mp.get_context('fork').Pool(16)as pool:R=pool.map(work,list(enumerate(N['pieces'])),chunksize=1)
 R=[r for r in R if r];fm=farms();from collections import Counter;c=Counter();fl=0
 for r in R:
  for h in r['houses']:c[h['z']]+=1;fl+=h['p'].area*max(1,round(h['h']/3.7))+(h['shaft'].area*round((h['top']-h['h'])/3.9)if'shaft'in h else 0)
 print(dict(c),'total',sum(c.values()),'farm boxes',len(fm),'towers',sum('shaft'in h for r in R for h in r['houses']),'of',len(TOWERS),'blocks',sum(len(r['blocks'])for r in R),'greens',sum(len(r['greens'])for r in R),'lanes km',round(sum(l.length for r in R for _,l in r['lanes'])/1000),'floor ha',round(fl/1e4),'%.0fs'%(time.time()-t0))
 old=sum(F[i].area*W.rows[i]['floors']for i in np.flatnonzero(~special));print('old floor ha',round(old/1e4))
 pickle.dump(dict(pieces=R,farms=fm),open('maia/whole/town.pkl','wb'))
