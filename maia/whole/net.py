"""Maia, whole map in 2D: main roads from maia/roads, then side streets, squares and blocks by rule. Metres, x east, y north.
Writes net.pkl. Rules: grids line up with the nearest trunk, river or rail; spacing uneven; some T ends; denser to the centres; ragged town edge."""
import sys;sys.path[:0]=['maia/roads','maia/preview80']
import pickle,numpy as np,shapely as sh,time
from under import p,net as OLD,F,C,rows,special,geo,water,rail,LAY
from roads import build
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG,box
from shapely.ops import unary_union,linemerge
rng=np.random.default_rng(2027)
polys=lambda g,a=.05:[q for q in sh.get_parts(g)if q.geom_type=='Polygon'and q.area>a]
lines=lambda g,a=.5:[q for q in sh.get_parts(g)if q.geom_type=='LineString'and q.length>a]
def biggest(g):return max(polys(g),key=lambda q:q.area)
# half widths: carriageway, kerb strip, verge, building line
ROAD=dict(highway=13,avenue=10.25,street=6.75,hill=4,local=3.5,old=3);KERB=dict(avenue=12.75,street=9.25,local=5.75,hill=5,old=4);VERGE=dict(avenue=16.25,street=11.5);WALL=dict(highway=30,avenue=24.5,street=20,local=13.5,hill=12,old=5)
MAIN=build();wall=LAY['wall'];WIN=wall.buffer(-2)
M_=[]
for n,k,g,_ in MAIN:
 for q in lines(g.difference(wall),8):M_.append((n,k,q))
oldtown=[(k,q)for k,g in OLD if g.intersects(wall)for q in lines(g.intersection(wall),4)]
OT=[('Old Town','street'if k in('avenue',)else'old',q)for k,q in oldtown]
railU=unary_union(rail)
# ---- kept places
SITE={k:geo(v).buffer(0)for k,v in p['sites'].items()}
col=unary_union([F[i]for i in np.flatnonzero(special)if'College'in str(rows[i]['name'])]);SITE['College']=sh.convex_hull(col).buffer(22)
bands=unary_union([g.buffer(ROAD[k]+1)for _,k,g in M_]);SITE={k:unary_union(polys(v.difference(bands),400))for k,v in SITE.items()if k!='Central'}
sheds=[F[i]for i in np.flatnonzero(special)if str(rows[i]['name']).startswith(('Central','Train'))]
YARD=unary_union([railU.buffer(52).intersection(box(-250,-2200,2300,-700)),sh.convex_hull(unary_union([q for q in sheds if q.centroid.x>600])).buffer(9),sh.convex_hull(unary_union([q for q in sheds if q.centroid.x<600]+[box(420,-1470,470,-1330)])).buffer(9)])
TRACK=unary_union([railU.buffer(15),YARD])
fort=np.array([442.871,681.689]);fa=np.array([-.222941,.974832]);fs=np.array([.974832,.222941])
loc=lambda u,s:fort+fa*u+fs*s
FORT=unary_union([F[i].buffer(26)for i in np.flatnonzero(special)if rows[i]['name']=='Spur fort']+[PG([loc(13,-9),loc(13,11),loc(215,11),loc(215,-9)])]).buffer(8).buffer(-8)
single=[(str(rows[i]['name']),F[i])for i in np.flatnonzero(special)if rows[i]['site']not in p['sites']and'College'not in str(rows[i]['name'])and str(rows[i]['name'])not in('Spur fort','Exchange','Train shed')]
LONE=unary_union([g.buffer(13 if g.area<1500 else 9)for _,g in single]).difference(bands)
# first finished piece: superblock round the tower
mainU=unary_union([g for _,k,g in M_ if k in('avenue','street')])
from shapely.ops import polygonize
S=next(q for q in polygonize(mainU)if q.contains(Pt(1775,-640)))
# ---- the town: old built land, opened up so that strips along the old roads go, with new edges
W26=water.buffer(20);park=LAY['park']
T=unary_union([LAY['dense'],LAY['sub']]).buffer(70).buffer(-70);T=T.buffer(-95).buffer(95);core=LAY['dense'].buffer(60).buffer(-60).buffer(-70).buffer(70);T=unary_union([T,core]);T=unary_union(polys(T,9e4))
hwy=unary_union([g.buffer(WALL['highway'])for _,k,g in M_ if k=='highway'])
base=T.difference(unary_union([W26,park.buffer(4),geo(p['pit']).buffer(40),wall.buffer(34)]))
# villages where country roads meet, and where the old ones stood near a new road
cm=[(n,k,g)for n,k,g in M_ if k!='highway'];spots=[]
tr=sh.STRtree([g for *_,g in cm])
for i,(n,k,g)in enumerate(cm):
 for j in tr.query(g,predicate='intersects'):
  if j>i:
   for q in sh.get_parts(g.intersection(cm[j][2])):
    if q.geom_type=='Point':spots.append((q,rng.uniform(170,290)))
allc=unary_union([g for *_,g in cm])
for q in polys(LAY['rural'],8000)+[x for x in polys(LAY['sub'],8000)if not T.intersects(x.representative_point())]:
 c=q.centroid;d=allc.distance(c)
 if d<420:spots.append((allc.interpolate(allc.project(c))if allc.geom_type=='LineString'else sh.ops.nearest_points(allc,c)[0],np.clip(np.sqrt(q.area)*.62,110,260)))
V=[];seen=[]
for c,r in spots:
 if T.distance(c)<430 or any(c.distance(o)<620 for o in seen)or max(abs(c.x),abs(c.y))>7500 or wall.distance(c)<300:continue
 seen.append(c);a=np.linspace(0,2*np.pi,15)[:-1];rr=r*rng.uniform(.6,1.2,14);V.append(PG(np.c_[c.x+rr*np.cos(a),c.y+rr*np.sin(a)]).buffer(30).buffer(-30))
VIL=unary_union(V).difference(unary_union([W26,park,LAY['wood'].buffer(-15),wall.buffer(34)]))
free=unary_union([base,VIL])
# ---- pieces between main roads
cut=unary_union([g.buffer(ROAD[k])for _,k,g in M_ if k!='highway']+[hwy,TRACK,FORT,LONE,S]+list(SITE.values()))
P=[q for q in polys(free.difference(cut).buffer(-6).buffer(6),2500)]
print('pieces',len(P),'town ha',round(sum(q.area for q in P)/1e4),'villages',len(V))
# ---- squares and greens, hand placed in the centre
SQ=dict(STATION=PG([(771,-1206),(893,-1219),(884,-1296),(762,-1284)]),LEDGER=PG([(1588,-1034),(1634,-1046),(1628,-1088),(1596,-1094),(1572,-1066)]),QUAY=PG([(1764,82),(1846,46),(1872,92),(1800,140),(1764,140)]),SCRIBES=PG([(1146,-520),(1188,-508),(1204,-548),(1164,-570)]),CORN=PG([(2418,-1092),(2470,-1098),(2464,-1146),(2412,-1140)]),TINKER=PG([(1060,-1900),(1098,-1888),(1112,-1924),(1074,-1940)]),PORTERS=PG([(268,-1232),(312,-1240),(306,-1274),(262,-1266)]))
GREEN=dict(BELV=PG([(2098,-812),(2160,-806),(2212,-826),(2206,-872),(2150,-880),(2100,-862)]).buffer(-5).buffer(5),FAIR=sh.affinity.rotate(sh.affinity.scale(Pt(985,-1668).buffer(1),88,37),-7))
keep_off=unary_union([g.buffer(KERB[k])for _,k,g in M_ if k!='highway']+[TRACK])
SQ={k:v.difference(keep_off)for k,v in SQ.items()};GREEN={k:v.difference(keep_off)for k,v in GREEN.items()}
# ---- districts and their character
DS=[geo(g).buffer(0)for g in p['ds']];DT=sh.STRtree(DS);DN=[c['name']for c in p['centres'][:20]]
STYLE={'Exchange':'exch','Central':'hotel','Lantern Market':'old','High Court':'hotel','Paper Street':'old','West Mill':'mill','Garden Town':'garden','North Steps':'garden','East Weir':'south','Lime Wharf':'wharf','Copper Row':'works','Scales':'south','Switchback':'garden','Kiln Yards':'works','South Common':'south','Glasshouse':'south','Freight Gate':'mill','Spindle':'mill','Ink Court':'old','East Halt':'estate'}
# block width, block length, house plot rules live in town.py
GRID=dict(exch=(92,128),quay=(88,130),hotel=(84,122),old=(74,96),south=(78,128),mill=(92,140),garden=(82,136),wharf=(104,160),works=(124,190),estate=(112,168),sub=(92,172),village=(88,150))
dense=LAY['dense'].buffer(40)
def style(c):
 q=Pt(c);i=DT.nearest(q);d=DS[i].distance(q);n=DN[i]
 if d>60:
  return'village'if VIL.contains(q)and not T.contains(q)else'sub'
 if n in('Exchange','Central')and c[1]>np.interp(c[0],[900,1250,1620,1797,2150,2470,2800],[-148,-100,-120,-176,-240,-300,-340]):return'quay'
 if n=='Central'and c[1]<np.interp(c[0],[-700,0,800,1600,2300],[-1120,-1260,-1400,-1530,-1580]):return'south'
 return STYLE[n]
HILLQ={'North Steps':Pt(1262,2360),'Lantern Market':Pt(1090,-985)}
SEG=[(k,s)for _,k,g in M_ if k!='hill'for s in map(LS,zip(g.simplify(4).coords,g.simplify(4).coords[1:]))]+[('rail',s)for g in rail for s in map(LS,zip(g.simplify(8).coords,g.simplify(8).coords[1:]))]+[('bank',s)for q in polys(water)for s in map(LS,zip(q.exterior.simplify(18).coords,q.exterior.simplify(18).coords[1:]))if s.length>40]
ST_=sh.STRtree([s for _,s in SEG]);IMP=dict(highway=.7,avenue=1.3,street=1,rail=.45,bank=.5)
def axis(b):
 """Main direction of a piece: the longest edge it shares with a trunk, the river or the railway."""
 h=np.zeros(90)
 near=b.buffer(34);
 for i in ST_.query(near,predicate='intersects'):
  k,s=SEG[i];l=s.intersection(near).length;a=np.degrees(np.arctan2(s.coords[1][1]-s.coords[0][1],s.coords[1][0]-s.coords[0][0]))%90
  h+=l*IMP[k]*np.exp(-.5*(((np.arange(90)-a+45)%90-45)/3)**2)
 if h.max()<1:
  e=np.array(b.minimum_rotated_rectangle.exterior.coords);d=e[1]-e[0];return np.degrees(np.arctan2(d[1],d[0]))%90
 return float(h.argmax())
def grid(b,st,r):
 """Uneven street grid of one piece: lines with their own spacing, some segments left out, some lines shifted half way."""
 th=np.radians(axis(b));u=np.array([np.cos(th),np.sin(th)]);v=np.array([-u[1],u[0]]);c=np.array(b.centroid.coords[0]);q=(sh.get_coordinates(b.exterior)-c)@np.c_[u,v];lo,hi=q.min(0),q.max(0)
 if hi[1]-lo[1]>hi[0]-lo[0]and r.random()<.75:u,v=v,-u;q=(sh.get_coordinates(b.exterior)-c)@np.c_[u,v];lo,hi=q.min(0),q.max(0)
 w,l=GRID[st];w,l=w+13,l+13
 def cuts(a,z,s):
  n=max(1,round((z-a)/s));d=r.uniform(.8,1.25,n)
  if n>4:d[r.integers(n)]*=1.35
  return a+np.cumsum(d/d.sum()*(z-a))[:-1]
 US=cuts(lo[0],hi[0],l);VS=cuts(lo[1],hi[1],w);X=lambda a,b_:c+u*a+v*b_;out=[]
 ue=np.r_[lo[0]-5,US,hi[0]+5];ve=np.r_[lo[1]-5,VS,hi[1]+5];jog={j:r.uniform(-.3,.3)*l for j in range(len(ve)-1)if r.random()<.2}
 wob=5 if st in('old','garden')else 0
 ph=r.uniform(0,6,4)
 def bend(a,b_):
  g=X(a,b_)
  return g+wob*np.array([np.sin(g[1]/70+ph[0]),np.sin(g[0]/80+ph[1])])if wob else g
 seg=[]
 for j,y in enumerate(VS): # long streets
  for a0,a1 in zip(ue,ue[1:]):seg.append([0,(a0,y),(a1,y)])
 for i,x in enumerate(US): # cross streets
  for j,(b0,b1)in enumerate(zip(ve,ve[1:])):
   o=jog.get(j,0);seg.append([1,(x+o,b0),(x+o,b1)])
 drop=.13 if st not in('works','wharf')else .2;sk=b.exterior
 for k,a,z in seg:
  n=max(2,int(np.hypot(z[0]-a[0],z[1]-a[1])/25));t=np.linspace(0,1,n)if wob else(0,1)
  g=LS([bend(a[0]+(z[0]-a[0])*s,a[1]+(z[1]-a[1])*s)for s in t]).intersection(b)
  for g in lines(g,6):
   touch=sh.distance(sk,sh.points([g.coords[0],g.coords[-1]]))<2;near=g.intersection(sk.buffer(36)).length/g.length
   if near>.6 and g.length>40 and not touch.all():continue # runs beside the edge
   if near>.85 and g.length>70:continue
   if g.length>45 and r.random()<drop*(1 if not touch.any()else .5):continue
   out.append(g)
 return out
def tidy(L,b,more=None):
 """Ends that hang loose are carried on to the next street, or cut back when there is none."""
 sk=b.exterior if more is None else unary_union([b.exterior,more]);out=[];L=lines(sh.line_merge(unary_union(L)))if L else[];L=[q for q in L if q.length>14];T_=sh.STRtree(L)
 for i,l in enumerate(L):
  c=[np.array(q)for q in l.coords]
  for e in(0,-1):
   a=c[e];P_=Pt(a)
   if sk.distance(P_)<1 or any(j!=i for j in T_.query(P_,predicate='dwithin',distance=1)):continue
   f=c[1]if e==0 else c[-2];d=(a-f)/max(1e-6,np.hypot(*(a-f)));ray=LS([a+d,a+d*190]);hit=[ray.intersection(sk)]+[ray.intersection(L[j])for j in T_.query(ray,predicate='intersects')if j!=i];hit=[h for h in hit if not h.is_empty]
   if hit:
    h=min(P_.distance(h)for h in hit);q=a+d*h;c=[q]+c if e==0 else c+[q]
  out.append(LS(c))
 return out
def work(job):
 i,b=job;r=np.random.default_rng(5000+i);st=style(b.representative_point().coords[0])
 if st not in('sub','village')and b.area>4e5:st=style(b.centroid.coords[0])
 if max(b.minimum_rotated_rectangle.area,1)<9000 or b.area<7000:return st,b,[]
 open_=unary_union(list(SQ.values())+list(GREEN.values()));hq=[n for n,q in HILLQ.items()if b.buffer(20).contains(q)]
 if hq:return'hill:'+hq[0],b,[]
 L=grid(b,st,r);L=[q for g in L for q in lines(g.difference(open_.buffer(3)),20)]
 return st,b,tidy(L,b,open_ if open_.intersects(b)else None)
if __name__=='__main__':
 import multiprocessing as mp;t0=time.time()
 with mp.get_context('fork').Pool(14)as pool:R=pool.map(work,list(enumerate(P)),chunksize=2)
 # the two hill quarters take the part of their piece round the crest; a pair of streets frames them
 out=[]
 for st,b,L in R:
  if st.startswith('hill:'):
   n=st[5:];c=HILLQ[n];hx,hy=(330,300)if n=='North Steps'else(360,175);th=axis(b);q=sh.affinity.rotate(box(c.x-hx,c.y-hy,c.x+hx,c.y+hy),th if th<45 else th-90)
   H=biggest(b.intersection(q));rest=b.difference(H);H=unary_union([H]+[x for x in polys(rest,1)if x.area<1.6e4]).buffer(.1).buffer(-.1);H=biggest(H)
   edge=[l for l in lines(sh.line_merge(H.exterior.intersection(b.buffer(-2))),30)]if H.exterior.intersection(b.buffer(-2)).geom_type!='LineString'else[H.exterior.intersection(b.buffer(-2))]
   ed=[LS([*l.coords])for l in edge];out.append((st,H,[],ed));
   for k,x in enumerate(polys(b.difference(H),3000)):s,_,l=work((9000+k+len(out),x));s='garden'if s.startswith('hill')else s;out.append((s,x,l,[]))
  else:out.append((st,b,L,[]))
 LOCAL=[l for *_,L,E in out for l in L+E]
 print('streets km',round(sum(l.length for l in LOCAL)/1000),'pieces',len(out),'%.0fs'%(time.time()-t0))
 from collections import Counter;c=Counter()
 for s,b,*_ in out:c[s]+=round(b.area/1e4)
 print(c)
 pickle.dump(dict(main=M_,old=OT,pieces=out,S=S,site=SITE,yard=YARD,track=TRACK,fort=FORT,lone=LONE,sq=SQ,green=GREEN,town=T,vil=VIL,wall=wall),open('maia/whole/net.pkl','wb'))
