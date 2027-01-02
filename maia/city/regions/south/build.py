"""The South. sh maia/preview80/run.sh maia/city/regions/south/build.py   (AREA='x0,y0,x1,y1' tries a part)"""
import sys,os,json;sys.path[:0]=['maia/city/dress','maia/city/regions/south']
import numpy as np,shapely as sh
from shapely.geometry import box,Point as Pt
import region,check,fronts as F,streets as S
import south_quarters as Q,south_arcades as A,south_places as P
AR=os.environ.get('AREA');R=region.Region('south',area=box(*map(float,AR.split(',')))if AR else None);Q.setup(R);R._ground();inside=lambda x,y:not AR or R.area.buffer(-20).contains(Pt(x,y))
def block(i,k):return R.pieces[i]['blocks'][k]
# hand-made places: (piece, block) whose ground they take
SITE=[(93,22,P.winter),(127,5,P.night),(172,23,P.temple),(125,18,lambda o,G:P.deck(o,G,156,-1626,-88)),(69,18,P.hall),(125,14,lambda o,G:P.school(o,G,306,-1582,2,47.,23.)),(86,33,P.lake)]
SITE+=[(167,17,lambda o,G:P.school(o,G,-1173,-1702,7,62.,22.,'HILL FOOT SCHOOL','dfe6e0',2)),(82,114,lambda o,G:P.deck(o,G,1529,1440,4,41.,20.,'PARK 9','3f8f8a',2)),(87,35,lambda o,G:P.podium(o,G,1583,-1977,173,62.,22.))]
P.LAKE[0]=block(86,33);hand=[]
for i,k,fn in SITE:
 g=block(i,k);c=g.centroid
 if not inside(c.x,c.y):continue
 R.clear(g.buffer(.5),buildings=True);hand.append((fn,g))
taken=[g for _,g in hand]
# heights and floors by quarter; slim towers among the houses; roof and wall changes that need the whole building
AV=[x for x in R._roads()or R.roads if x['cls']=='avenue'];A.strips(R,taken);A.patch(R,taken);rows=[]
for b in R.buildings:
 q=Q.OF[b['piece']];r=np.random.default_rng([7,region.zhash(*(b['xy']*10))])
 if b.get('low'):continue
 if b['h']<7.5 and b['area']>70 and b['h']>4.4 and len(A.ST.query(b['p'],predicate='intersects')):b['h']=float(r.uniform(9.5,13.5)) # no one-storey houses over a covered pavement
 h=b['h']*Q.TALL[q]*r.uniform(.9,1.12)
 if b['h']>7.5 and not b.get('tiers'):
  b['h']=h
  av=170<b['area']<620 and any(x['cls']=='avenue'and x['line'].distance(Pt(b['f']))<27 for x in AV)
  if 170<b['area']<620 and r.random()<(.075 if av else Q.SLIM[q]):R.style(b,floors=int(r.integers(10,17)),fam=str(r.choice(['south','grid','south','curt'])),roof='flat',use='flats',balcony=True);b['h']=40.
R.K.cache['gas']=['south-gas'];R.K.cache['forklift']=['palletStack']
CO=A.corners(R,taken);R.on_building(A.corner)
# filling stations and little temples on single plots
fuel=[];shr=[]
for b in R.buildings:
 if b.get('low')or b.get('tiers')or b['id']in CO or any(g.distance(Pt(b['xy']))<60 for g in taken):continue
 r=np.array(b['p'].minimum_rotated_rectangle.exterior.coords);a,c=sorted(np.hypot(*np.diff(r[:3],axis=0).T));full=b['p'].area>.93*a*c;h=region.zhash(*(b['xy']*10),4)%1000
 if full and a>14.5 and 280<b['area']<800 and h<400 and min((x['line'].distance(Pt(b['f']))for x in R.roads if x['cls']=='avenue'),default=99)<27 and all(np.hypot(*(b['xy']-q['xy']))>420 for q in fuel)and len(fuel)<11:fuel.append(b)
 elif full and 9.5<a<16 and 15<c<30 and h<300 and all(np.hypot(*(b['xy']-q['xy']))>330 for q in shr)and len(shr)<22:
  e=np.array(b['f'])-b['xy'];u=(r[1]-r[0])if np.hypot(*(r[1]-r[0]))>np.hypot(*(r[2]-r[1]))else r[2]-r[1];u=u/np.hypot(*u)
  if abs(u@e)>.9*np.hypot(*e):shr.append(b)
for b in fuel:R.replace(b,P.station);R.style(b,shops=False)
for b in shr:R.replace(b,P.shrine)
# crossings under one roof: the junction of two side streets nearest to a wished-for point
sd=[r for r in R.roads if r['cls']=='side'and r['half']==4.5];X=[]
for want,t in(((1690,-1960),0),((-1700,-2230),1),((1950,1010),2)):
 if not inside(*want):continue
 best=None
 for i,r in enumerate(sd):
  if r['line'].distance(Pt(want))>90:continue
  for q in sd[i+1:]:
   x=r['line'].intersection(q['line'])
   if x.geom_type=='Point'and(best is None or x.distance(Pt(want))<best[0]):u=S.at(r['line'],r['line'].project(x),6.)[1][0];best=(x.distance(Pt(want)),x.x,x.y,float(np.degrees(np.arctan2(u[1],u[0]))),t)
 if best:X.append(best[1:])
print('crossings',[[round(v,1)for v in x]for x in X],'fuel',[b['xy'].round().tolist()for b in fuel],'shrines',[b['xy'].round().tolist()for b in shr])
if not AR:json.dump(dict(strips=[[*map(float,g.centroid.coords[0]),*map(float,n),float(g.area/3.9),q]for g,n,q in zip(A.ST.geometries,A.STN,A.STQ)],crossings=X,fuel=[b['xy'].tolist()for b in fuel],shrines=[b['xy'].tolist()for b in shr],corners=[[*map(float,v[1]),v[0]]for v in CO.values()]),open('maia/city/regions/south/made.json','w'))
def tidy(R):
 """Take away the few hedges the shared yards put inside a house and the poles they put in a lane."""
 B=sh.STRtree([b['p'].buffer(-.2)for b in R.box ]);L=sh.STRtree([r['line'].buffer(max(.5,r['half']-.6))for r in R.roads]);join=R._join;hi=np.array([b['hi']-b['par']-.5 for b in R.box])
 OPEN=sh.union_all([Pt(b['f']).buffer(15)for b in fuel]+[Pt(b['f']).buffer(5.5)for b in shr]+[Pt(495.5,-2473).buffer(8),Pt(428,-2461).buffer(8),Pt(0,0)])
 def j(OUT):
  r=join(OUT)
  for n,a in r['P'].items(): # no tree in front of a filling station, a shrine or a market gate
   if n.startswith('tree'):r['P'][n]=a[~sh.contains_xy(OPEN,a[:,0],-a[:,2])]
  for n,a in r['P'].items():
   h=n in('hedge','planterTrough','planterTrough')or n.startswith('planter');u=n.startswith(('utilityPole','scooter'))
   if not(h or u):continue
   q=sh.points(a[:,0],-a[:,2]);k=np.zeros(len(a),bool);i,o=(B if h else L).query(q,predicate='within');k[i[a[i,1]<hi[o]]if h else i]=True;k&=~sh.contains_xy(PL,a[:,0],-a[:,2]);r['P'][n]=a[~k]
  return r
 R._join=j
PL=sh.union_all([g for _,g in hand]or[Pt(0,0)])
def last(out,C,G,R):
 tidy(R)
 import traceback
 for fn,g in hand:
  try:fn(out,G)
  except Exception:print('FAILED',fn,traceback.format_exc())
 for x,y,a,t in X:P.crossing(out,G,x,y,a,tint=t)
 A.pave(out,G,R);A.medians(out,C,G,R);P.lanes(out,C,G,R)
R.also(last);R.run()
places_=sh.union_all([g for _,g in hand]+[b['p'].buffer(1.5)for b in fuel+shr]+[Pt(x,y).buffer(20)for x,y,*_ in X]).buffer(4)
def mine(F):
 """The check measures from the bare ground. Leave out what stands on purpose: floors of hand-made places, things hung over a street, planted middles."""
 from scipy.spatial import cKDTree
 P=R.result['P'];out={}
 for k,v in F.items():
  if not v or k[:5]in('over ','missi','faile','alike'):out[k]=v;continue
  T={};left=[]
  for q in v:
   n,x,y=q[:3]
   if n not in T:a=np.asarray(P[n]);T[n]=(a,cKDTree(np.c_[a[:,0],-a[:,2]]))
   a,t=T[n];z=float(max(a[i,1]for i in t.query_ball_point((x,y),.3)or[t.query((x,y))[1]])-R.G(np.array([x]),np.array([y]))[0])
   if k.startswith(('floating','in a','car','inside','past'))and sh.contains_xy(places_,x,y):continue
   if k.startswith(('in a','floating'))and(z>3.3 or n.startswith(('south-median','south-palm'))or n.startswith('tree')and any(r['cls']=='avenue'and r['line'].distance(Pt(x,y))<1.5 for r in R.roads)):continue
   left.append(q)
  out[k]=left
 return out
F_=mine(check.check(R));print('left after hand-made places, hung things and planted middles are set aside:')
from collections import Counter
for k,v in F_.items():
 if v:print(' ',k,len(v),Counter(q[0]for q in v).most_common(8),sorted(v,key=lambda q:-abs(q[3]))[:4],[tuple(map(round,q[1:3]))for q in v[::max(1,len(v)//8)]])
