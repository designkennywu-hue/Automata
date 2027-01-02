"""The plot round a house: drive, path, lawn, planting, hedges and fences, and what people keep behind it. Works in the house's own frame (x, v)."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,LineString as LS,Point as Pt,box
import yards as Y,streets as S,fronts as F,house as HO
from plots import MOODS,wpick,polys
CARS=dict(vans=.07,taxis=0.)
BED=dict(palm=['suburbs-agave','grassBlue','flowerBedYellow','shrubJuniper','grassTall','flowerBedPurple'],oak=['shrubBall','flowerHydrangea','shrubLoose','shrubFern','flowerAzalea','grassGreen'],hedge=['shrubBall','flowerRose','suburbs-topiary','flowerBedWhite','shrubLaurel','flowerBedPurple'],estate=['grassBlue','shrubBall','grassTall','flowerBedRed','grassGreen','shrubPurple'],cottage=['flowerRose','flowerHydrangea','flowerBedMeadow','flowerForsythia','flowerBedPurple','flowerBedRed','flowerAzalea'],farm=['flowerBedMeadow','flowerRose','shrubLoose','flowerBedWhite','grassTall','flowerHydrangea'])
BACKT=dict(palm=['treeOlive','treeCherryGreen','suburbs-date','treeDogwood'],oak=['treeOak','treeZelkova','treeCherryGreen','treeBirch'],hedge=['treeCherryGreen','conifer2','treeBirch','treeDogwood'],estate=['treeBirch','treeOlive','treeCherryGreen','treeDogwood'],cottage=['treeCherry','treeMapleSmall','treeDogwood','treeOlive','treeBirch'],farm=['treeOlive','treeOak','treeCherryGreen','pine','treeBirch'])
class Plot:
 def __init__(s,h,g,rects):s.h=h;s.g=g;s.b=g.boundary;s.r=[list(q)for q in rects];s.R=h.R;s.bd=g.bounds;sh.prepare(s.g)
 def free(s,x,v,w,d,pad=.25,edge=.3):
  """Which of many places have room for a w by d thing."""
  x,v=np.asarray(x,float),np.asarray(v,float);ok=sh.contains_xy(s.g,x,v)
  if not ok.any():return ok
  ok&=sh.distance(s.b,sh.points(x,v))>min(w,d)/2+edge
  for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):ok&=sh.contains_xy(s.g,x+a*w/2,v+b*d/2)
  for a,b,c,e in s.r:ok&=~((x+w/2+pad>a)&(x-w/2-pad<b)&(v+d/2+pad>c)&(v-d/2-pad<e))
  return ok
 def spot(s,w,d,zone,n=26,turn=True,edge=.3,take=True,near=None,pad=.25):
  """A free place in zone (x0, x1, v0, v1). Returns x, v, turned or nothing."""
  x0,x1,v0,v1=zone
  if x1-x0<.5 or v1-v0<.5:return None
  for t in((False,True)if turn else(False,)):
   W,D=(d,w)if t else(w,d);x=s.R.uniform(x0,x1,n);v=s.R.uniform(v0,v1,n);ok=np.flatnonzero(s.free(x,v,W,D,pad,edge))
   if len(ok):
    i=ok[0]if near is None else ok[int(np.argmin(np.hypot(x[ok]-near[0],v[ok]-near[1])))]
    if take:s.r.append([x[i]-W/2,x[i]+W/2,v[i]-D/2,v[i]+D/2])
    return float(x[i]),float(v[i]),t
  return None
def shed(h,x0,x1,v0,v1,kind=0,hi=2.3):
 """A detached garage, garden studio or small barn."""
 R=h.R;g=h.g(np.linspace(x0,x1,3),np.full(3,v0));zf=float(g.max())+.05;lo=float(h.g([x0,x1,x0,x1],[v0,v0,v1,v1]).min())-.5;i=h.vol(x0,x1,v0,v1,lo,zf+hi);w=x1-x0;d=v1-v0;return i,zf
def garden(h,P,Q,tree,r):
 R=h.R;M=MOODS[P['mood']];md=P['mood'];farm=md=='farm';q=Q[P['q']];ring=np.array(q['p'].exterior.coords)-h.O;g=PG(np.c_[ring@h.X,ring@h.V]);u,k=P['unit'];x0,x1=P['x'];inner=[]
 if h.mx<0:x0,x1=-x1,-x0
 if k>1:
  b=g.bounds;e0=(u==0)if h.mx>0 else(u==k-1);e1=(u==k-1)if h.mx>0 else(u==0);a0=b[0]-1 if e0 else x0;a1=b[2]+1 if e1 else x1;g=max(polys(g.intersection(box(a0,b[1]-1,a1,b[3]+1)))or[g],key=lambda z:z.area);inner=[e for e,on in((a0,not e0),(a1,not e1))if on]
 g=g.buffer(0);g=g if g.geom_type=='Polygon'else max(polys(g),key=lambda z:z.area);gb=g.bounds;sb=P['sb'];vf=-sb;dr=r.get('drive');dx,dv=r['door'];V=h.rects();hx0,hx1=min(q[0]for q in V),max(q[1]for q in V);hv=max(q[3]for q in V);al=g.intersection(box(gb[0],hv*.3,gb[2],hv*.6)).bounds or gb
 lots=[];side=0
 if dr is None and R.random()<(.75 if not farm else .5): # a drive past the house
  rl,rr=hx0-al[0],al[2]-hx1
  if max(rl,rr)>3.1:
   side=1 if rr>rl else-1;w=min(3.3,max(rl,rr)-.35);a=hx1+.2 if side>0 else hx0-.2-w;end=max(3.5,hv*.55);dr=(a,a+w,end)
   if R.random()<.4 and not farm:
    e=end+5.8;c=g.intersection(box(a,end,a+w,e+.4))
    if c.area>.97*w*(e+.4-end):
     i,zf=shed(h,a+.05,a+w,end+.1,e);h.on(i,'f',w/2,zf,'d-garage1'if R.random()<.5 else'd-carriage',h.acc if R.random()<.5 else h.trim,far=h.trim,force=True,sx=min(1,(w-.3)/2.6),sy=.93);h.gable(a+.05,a+w,end+.1,e,zf+2.3,w/2*.7,'v',ov=.25,gv=.2,vent='w-small')
 V=h.rects();busy=[[a,b,c,d]for a,b,c,d in V]+[list(q)for q in h.dk];dp=pt=pa=None
 if dr:dp=box(dr[0],vf-4,dr[1],dr[2]+.15).intersection(g);busy.append([dr[0],dr[1],vf-4,dr[2]])
 stone=md in('cottage','farm')
 if dr and abs((dr[0]+dr[1])/2-dx)<9 and R.random()<.6 and not farm:
  e=dr[0]if dx<dr[0]else dr[1];a,b=sorted((e,dx));pr=[a-.0,b+.65 if b==dx else b,dv-1.25,dv+.1]if dx>e else[dx-.65,b,dv-1.25,dv+.1]
 else:pr=[dx-.62,dx+.62,vf-4,dv+.1]
 pt=box(pr[0],pr[2],pr[1],pr[3]).intersection(g);busy.append(pr);busy.append([dx-1.,dx+1.,dv-2.3,dv+.1])
 if h.back:
  bx,bv=h.back;pw,pd=R.uniform(2.2,3.6),R.uniform(2.4,3.8);pa=box(bx-pw,bv+.05,bx+pw,bv+pd).intersection(g);par=[bx-pw,bx+pw,bv,bv+pd]
 foot=sh.union_all([box(a,c,b,d)for a,b,c,d in V]);rest=g.difference(foot)
 def take(use,s_):
  nonlocal rest
  if s_ is None:return
  s_=s_.intersection(rest)
  for z in polys(s_,.6):lots.append((use,z))
  rest=rest.difference(s_)
 take('drive',dp);take('path'if not stone else'patio',pt);take('patio',pa);lawn=['gardenA','gardenC','gardenB'];fr=box(gb[0]-1,gb[1]-1,gb[2]+1,hv*.45);fu=lawn[int(R.choice(3,p=[.55,.25,.2]))]
 dry=md=='palm'and R.random()<.3
 take('patio'if dry else fu,fr);take(lawn[int(R.choice(3,p=[.45,.25,.3]))],rest)
 p=Plot(h,g,busy);front=(gb[0],gb[2],gb[1],hv*.4);backz=(gb[0],gb[2],hv+.6,gb[3]);ground=(gb[0],gb[2],gb[1],gb[3]);it=h.item;rnd=R.random;ch=lambda a:a[int(R.integers(len(a)))]
 if P['type']=='framed': # a building plot: bare earth, timber and sand
  lots[:]=[('yard'if a!='drive'else a,z)for a,z in lots]
  for n,w,d in(('woodpile',2.4,1),('woodpile',2.4,1),('deckFloor',4.2,3.2),('woodpile',2.4,1)):
   c=p.spot(w,d,ground);c and it(n,c[0],c[1],h.facing(1,0)if c[2]else h.facing(0,1))
  if dr and rnd()<.5:z=h.P((dr[0]+dr[1])/2,dr[2]-3);S.cars(h.o,z[None],np.array([h.V]),h.G(z[:1],z[1:]),R,dict(vans=.9,taxis=0.))
  return[(a,PG(h.O+np.outer(sh.get_coordinates(z.exterior)[:,0],h.X)+np.outer(sh.get_coordinates(z.exterior)[:,1],h.V)))for a,z in lots]
 # ---- planting at the foot of the front
 bd=BED[md];kinds=[ch(bd),ch(bd)];xs=np.arange(hx0+.5,hx1-.3,1.25+.5*rnd());full=lambda n:not n.startswith('suburbs-')
 for j,x in enumerate(xs):
  fv=min([c for a,b,c,d in V+h.dk if a-.1<=x<=b+.1]or[0]);v=fv-.72
  if p.free([x],[v],.7,.6,.05,.1)[0]and abs(x-dx)>1.:it(kinds[j%2],x,v,k=R.uniform(.62,.9),full=full(kinds[j%2]))
 if md=='hedge'and rnd()<.6 or rnd()<.06:
  for e in(-1.,1.):
   if p.free([dx+e*1.05],[dv-.5],.5,.5,0.,.1)[0]:it('topiary'if rnd()<.6 else'planterBowl',dx+e*1.05,dv-.5,k=R.uniform(.7,.95),full=False)if rnd()<2 and 0 else it('topiary',dx+e*1.05,dv-.5,k=R.uniform(.7,.95))
 # ---- front lawn
 tp=lambda x,v,room,sp:(lambda z:S.put_trees(h.o,z[:1],z[1:],h.G(z[:1],z[1:]),room,sp,R))(h.P(x,v))
 depth=sb
 if md=='palm'or md in('estate','oak')and rnd()<.12:
  n=int(R.integers(1,4));c=p.spot(1.6,1.4,front,edge=.5)
  if c:
   nm=ch(['fanA','fanB','fanC','dateA','dateB','fanSmall','dateSmall','fanB'])
   for j in range(n):it(nm,c[0]+j*.9*np.cos(j*2.),c[1]+j*.9*np.sin(j*2.),k=R.uniform(.75,1.1))
   it(ch(['agave','dateSmall','fanSmall']),c[0]+1,c[1]-.5,k=.7)
 if md=='palm'and P['type']=='spanish':
  for e in(0,1,2):
   c=p.spot(1.1,1.1,front,edge=.4)
   if c and rnd()<.6:it(ch(['cypressA','cypressB']),c[0],c[1],k=R.uniform(.7,1))
 elif rnd()<(.8 if depth>4 else .4):
  c=p.spot(1.2,1.2,front,edge=1.,pad=1.)
  if c:
   if md=='estate'and rnd()<.6:it('sapling',c[0],c[1],k=R.uniform(.85,1.3))
   else:tp(c[0],c[1],min(5.2,1.5+depth*.55),[ch(BACKT[md]if md!='palm'else['treeOlive','treeCherryGreen'])])
 if dry:
  for _ in range(7):
   c=p.spot(.9,.9,front)
   if c:n=ch(['agave','grassBlue','grassTall','shrubJuniper','agave','grassTuft']);it(n,c[0],c[1],k=R.uniform(.7,1.1),full=n!='agave')
 else:
  for _ in range(int(R.integers(1,4))):
   c=p.spot(1.3,1.1,front,take=True)
   if c:n=ch(bd);it(n,c[0],c[1],k=R.uniform(.7,1.1),full=full(n))
 o=rnd()
 orn=('gnomeBath'if o<.07 else'flamingos'if o<.10 and not farm else'yardLamp'if o<.24 else'arbour'if o<.27 and md in('cottage','hedge')else'flagPole'if o<.285 else'mailBird'if o<.30 else'cart'if o<.36 and farm else'well'if o<.41 and farm else'gardenBench'if o<.44 else None)
 if orn=='gardenBench':
  c=p.spot(1.9,.8,front,turn=False)
  if c:it('benchPark',c[0],c[1],h.facing(0,-1),full=True)
 elif orn:
  c=p.spot(1.6 if orn!='yardLamp'else .4,1.2 if orn!='yardLamp'else .4,front)
  if c:it(orn,c[0],c[1],h.facing(0,-1),full=orn=='flagPole',k=.8 if orn=='flagPole'else 1.)
 # mail, bins, cars
 if not farm or rnd()<.3:
  mx_=(dr[1]+.55 if dr and dr[1]+1<gb[2]else dr[0]-.55)if dr else dx+1.1;vm=vf+.35;nm='mailRow'if md=='estate'and rnd()<.2 else ch(dict(hedge=['mailBrick','mailPost'],cottage=['mailBird','mailPost','mailPost']).get(md,['mailPost','mailPost','mailBrick']))
  for dv_ in(0,.5,1.,1.6):
   if p.free([mx_],[vm+dv_],.3,.3,.0,.1)[0]:it(nm,mx_,vm+dv_,h.facing(0,-1),tint=ch(['2a2d30','e8e8e4','2f5a46','3d5a73','8c2f33'])if nm=='mailPost'else ch(['b07058','8c5546','cfc4b0'])if nm=='mailBrick'else ch(['e8dcb8','a8bfd0','d98f6c']));break
 if dr:
  wd=dr[1]-dr[0];ln=dr[2]-vf
  if rnd()<.34:
   x=dr[1]+.5;v=dr[2]-.6
   for j in range(2):
    if p.free([x],[v-j*.8],.5,.5,0.,.1)[0]:it('binWheelie',x,v-j*.8,h.facing(0,-1),full=True,tint=ch(['2f5a46','31506e','4a4d50']))
  slots=[(dr[0]+wd*.27,),(dr[0]+wd*.73,)]if wd>4.6 else[((dr[0]+dr[1])/2,)]
  if r.get('park'):ln+=0
  for j,(x,)in enumerate(slots):
   if rnd()<(.5 if j==0 else .28)and ln>5.1:
    v=dr[2]-2.75 if not r.get('park')else min(dr[2]+.0,dr[2]-2.6);z=h.P(x,v);f=h.V if rnd()<.55 else-h.V
    if rnd()<.05 and ln>7.5 and wd>3:it(ch(['camper','boat']),x,v-.6,h.facing(0,-1),tint=ch(['f4f2ea','e8dcb8','23406b','2f5d57']));continue
    S.cars(h.o,z[None],np.array([f]),h.G(z[:1],z[1:]),R,CARS)
  if rnd()<.1 and not farm and p.free([dr[0]-.35],[dr[2]-1.6],.2,.8,0.,.1)[0]:it('hoop',dr[0]-.35,dr[2]-1.9,h.facing(1,0))
 # ---- behind the house
 B=gb[3]-hv;area=g.intersection(box(gb[0],hv+.3,gb[2],gb[3])).area
 if h.back and pa is not None and pa.area>6:
  bx,bv=h.back;t=rnd();c=(par[0]+par[1])/2,(par[2]+par[3])/2+.5
  if t<.4:it('gardenTable',c[0]-.6,c[1],h.facing(0,1),full=True);rnd()<.6 and it(ch(['parasolRound','parasolSquare']),c[0]-.6,c[1],full=True,tint=ch(['c8452f','efe9da','2f6b52','d9a22e','2f6c8f']))
  elif t<.6:it('deckChairs',c[0],c[1],h.facing(0,1),tint=ch(['f4f2ea','2f7f86','d9b25a']))
  elif t<.8:
   it('firepit',c[0],c[1])
   for e in(0,2.1,4.2):it('adirondack',c[0]+1.35*np.cos(e),c[1]+1.35*np.sin(e),h.facing(-np.cos(e),-np.sin(e)),tint=h.acc)
  else:it('gardenLounger',c[0]-.5,c[1],h.facing(0,1),full=True);it('gardenLounger',c[0]+.5,c[1],h.facing(0,1),full=True)
  if rnd()<.4:it('barbecue',par[1]-.45,par[2]+.5,h.facing(-1,0),full=True)
  p.r.append([par[0],par[1],par[2],par[3]])
 def put(n,w,d,full=False,face=None,zone=backz,**k):
  c=p.spot(w,d,zone)
  if c is None:return None
  f=(1,0)if c[2]else(0,1);f=f if rnd()<.5 and face is None else(-f[0],-f[1]);it(n,c[0],c[1],h.facing(*f),full=full,**k);return c
 if area>70 and rnd()<M['pool']:
  kn=ch(['poolKidney','poolRect','poolRect','poolTub'if md!='palm'else'poolKidney']);w,d=dict(poolKidney=(8.9,6.4),poolRect=(8.2,4.7),poolTub=(5,6.2))[kn];k=1. if area>150 else .8;c=p.spot(w*k,d*k,backz,60)
  if c:
   z=h.g([c[0]-2,c[0]+2,c[0],c[0]],[c[1],c[1],c[1]-1.6,c[1]+1.6])
   if z.max()-z.min()<.45:
    it(kn,c[0],c[1],h.facing(1,0)if c[2]else h.facing(0,1),k=k,dz=.06)
    if kn!='poolTub':
     if rnd()<.4:it('poolRound',c[0]+(0 if not c[2]else d*k/2+.6),c[1]+(d*k/2+.6 if not c[2]else 0),dz=.05)if area>190 else None
     for _ in range(2):put('deckChairs',1.9,1.9,tint=ch(['f4f2ea','2f7f86','d9b25a','c8643c']))
 ideas=dict(farm=[('vegBed',2.5,1.4,.5),('beehives',3,1.,.12),('coop',1.8,2.6,.25),('woodpile',2.4,.9,.4),('hayStack',2.2,1.4,.15),('laundryLine',4,1.,.35),('trough',2.2,1.3,.12),('greenhouse',2.7,3.7,.15),('cart',2,4,.08),('gardenTable',2,2,.25)]).get(md,[('trampoline',3.9,3.9,.17),('swingSet',3.8,3.9,.15),('playSet',4.2,2,.1),('treehouse',3.,3.6,.05),('vegBed',2.5,1.4,.24),('greenhouse',2.7,3.7,.07),('shedGarden',2.6,2.3,.3),('woodpile',2.4,.9,.12),('doghouse',1.,1.3,.1),('gnomeBath',.9,.9,.08),('laundryLine',4,1.,.14),('arbour',2.2,1.4,.06),('sandPit',2.7,2.7,.08),('firepit',1.6,1.6,.1),('gardenTable',2,2,.16),('goal',5.2,1.9,.03)])
 town={'laundryLine','playSet','shedGarden','sandPit','gardenTable'};made=0
 for j in R.permutation(len(ideas)):
  n,w,d,s_=ideas[j]
  if rnd()<s_*(1.5 if area>160 else 1.1 if area>70 else .6):
   c=put(n,w,d,n in town,tint=ch(['a33a2c','e8dcb8','5b6f52','3d5a73','c8643c','f4f2ea']))
   if c and n=='vegBed':
    for e in(1,2):p.free([c[0]+(e*1.7 if c[2]else 0)],[c[1]+(0 if c[2]else e*1.7)],1.4 if c[2]else 2.3,2.3 if c[2]else 1.4)[0]and it('vegBed',c[0]+(e*1.7 if c[2]else 0),c[1]+(0 if c[2]else e*1.7),h.facing(1,0)if c[2]else h.facing(0,1))
   made+=c is not None
  if made>3+(area>200)*2:break
 if farm and area>420: # orchard rows
  sp=ch([['treeOlive'],['treeCherryGreen'],['treeCherry','treeOlive']]);a=R.uniform(4.6,5.6);gx,gv=np.meshgrid(np.arange(gb[0]+2,gb[2]-1,a),np.arange(hv+4,gb[3]-1.5,a));gx,gv=gx.ravel(),gv.ravel();ok=p.free(gx,gv,1.2,1.2,.6,1.)&(R.random(len(gx))<.9);n=40
  for x,v in list(zip(gx[ok],gv[ok]))[:n]:tp(x,v,a*.46,sp)
 else:
  for _ in range(1+(area>110)+(area>190)+(area>320)*2):
   c=p.spot(1.,1.,backz,edge=1.2,pad=.9)
   if c:
    t=ch(BACKT[md])
    if t=='suburbs-date':it(ch(['dateB','fanB','fanSmall']),c[0],c[1],k=R.uniform(.7,1))
    else:tp(c[0],c[1],R.uniform(2.6,4.6),[t])
 for _ in range(int(min(9,2+area/30))): # planting along the edges
  c=p.spot(1.,1.,(gb[0],gb[2],hv*.5,gb[3]),8,edge=.1,near=(ch([gb[0],gb[2]]),R.uniform(hv,max(hv+.1,gb[3]))))
  if c:n=ch(bd+['shrubLaurel','shrubLoose','flowerForsythia']);it(n,c[0],c[1],k=R.uniform(.7,1.1),full=full(n))
 for _ in range(7):
  x,v=R.uniform(gb[0],gb[2]),R.uniform(gb[1],gb[3])
  if p.free([x],[v],.4,.4,.1,.1)[0]:it(ch(['grassTuft','grassTuft','grassGreen']),x,v,k=R.uniform(.5,1.1),full=True)
 if rnd()<.3:z=h.P(hx0-.05,hv*.6);h.hang('ac-unit',hx0,hv*.6,float(h.g(hx0-.5,hv*.6))+.05,(-1,0),full=True,off=-.15)if p.free([hx0-.6],[hv*.6],.6,1.,-.3,.05)[0]else None
 # ---- fences and hedges
 low=wpick(R,M['low'])if sb>1.6 or farm else'none';st=wpick(R,M['fence']);hh=R.uniform(.55,1.)if md!='hedge'else R.uniform(.9,1.55);vc=min(hv*.35,3.);gaps=sh.union_all([box(a-.15,vf-9,b+.15,hv)for a,b in([(dr[0],dr[1])]if dr else[])+([(pr[0],pr[1])]if pr[2]<vf else[])]or[PG()]);t2=ch(['ffffff','d8c9b0','b9a58c','8c8f8a','c49a6c','a8764e']);white=ch(['f4f2ea','f4f2ea','a9bda0','e8dcb8']);sd=int(R.integers(2**20));c=sh.get_coordinates(sh.geometry.polygon.orient(g).exterior)
 ROLE=dict(hedge=('hedge',hh),picket=('picket',1.),wall=('wall_brick',.8),stone=('wall_stone',R.uniform(.8,1.1)))
 def run(l,role,ht):
  for z in sh.get_parts(l):
   if z.geom_type!='LineString'or z.length<.9:continue
   w=LS(h.O+np.outer(sh.get_coordinates(z)[:,0],h.X)+np.outer(sh.get_coordinates(z)[:,1],h.V));tn=white if role=='picket'else t2 if role!='hedge'else'ffffff'
   Y.fence(h.o,w,role,ht,h.G,R,F.tint_of(tn if tn!='ffffff'else'96664f'if role=='board_fence'else'a5aea2'if role!='hedge'else'655746'),sd,None,tn)
 half=box(gb[0]-9,vc,gb[2]+9,gb[3]+9);fh={'board_fence':R.uniform(1.6,1.95),'picket':1.1,'hedge':max(1.3,hh*1.15),'chain':1.6,'wall_brick':1.7,'wall_stone':R.uniform(.9,1.3)}
 for a,b in zip(c[:-1],c[1:]):
  L=np.hypot(*(b-a))
  if L<.6:continue
  d=(b-a)/L;n=np.array([d[1],-d[0]]);m=(a+b)/2+n*.6;w=h.P(*m);l=LS([a-n*.12+d*.05,b-n*.12-d*.05]);isin=any(abs(a[0]-e)<.02 and abs(b[0]-e)<.02 for e in inner)
  j=[int(z)for z in tree.query(Pt(w),predicate='within')if int(z)!=P['q']]
  if isin:
   if n[0]>0:run(l.intersection(half),st,fh[st])
  elif j:
   if P['q']<j[0]or Q[j[0]].get('empty'):run(l.intersection(half),st,fh[st])
   if low in('hedge','stone')and P['q']<j[0]and rnd()<.5:run(l.difference(half).difference(gaps),ROLE[low][0],ROLE[low][1]*.9)
  elif n[1]<-.6:
   if low!='none':run(l.difference(gaps),*ROLE[low])
  else: # along a side street or an open edge
   run(l.intersection(half).difference(gaps),st,fh[st])
   if low!='none':run(l.difference(half).difference(gaps),*ROLE[low])
 return[(a,PG(h.O+np.outer(sh.get_coordinates(z.exterior)[:,0],h.X)+np.outer(sh.get_coordinates(z.exterior)[:,1],h.V)))for a,z in lots]
