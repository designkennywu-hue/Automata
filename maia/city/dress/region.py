"""One region of Maia: reads its part of the town, chooses a look and a use for every building, and builds the detail. See GUIDE.md.
 from region import Region;  R=Region('exchange');  R.run()"""
import os,sys,json,pickle,time,multiprocessing as mp,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));CITY=os.path.dirname(HERE);MAIA=os.path.dirname(CITY);sys.path[:0]=[HERE,CITY,MAIA+'/whole']
os.environ.setdefault('TOWN',MAIA+'/lots/town.pkl')
import shapely as sh
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG,box
from shapely.ops import unary_union
from collections import Counter
import fronts as F,roofs as RF,streets as S,yards as Y,uses as U,rules as RU,signs as SG,names as NM,tiles as TL
from book import Book,Out,yaw
from ground import Ground
polys=F.polys;CPU=6
ROOFLOW=('gable','hip','hipany','lean','mansard','saw')
def zhash(*a):return int(np.random.default_rng([abs(int(q))for q in a]).integers(2**31))
def first_piece(M):
 X,P=M.E.X,M.E.P;Z=dict(climb='exch',lanes='south',court='hotel',bond='exch',west='exch',crest='exch');hs=[{k:v for k,v in h.items()if k in('p','f','h','b','shaft','top')}|{'z':Z.get(h['z'],'exch')}for h in X.houses if h['p'].centroid.within(P)]
 return dict(st='exch',b=P,streets=[(w,r,l)for n,w,r,k,l in X.ST if k=='street'],lanes=[(w,l)for n,w,r,k,l in X.ST if k!='street'],blocks=list(X.blocks),greens=[],houses=hs,passes=list(X.PASS),courts=[],bulbs=[],lots=[('court',g)for c in X.COURTS for g in polys(c[-1]if isinstance(c,tuple)else c)if g.area>20],fences=[],trees=[],paths=[])
def hill_piece(M,n):
 """The two hill quarters of Central, rebuilt just as mesh.hill() lays them out."""
 import quarter
 P=M.QP[n];kind,seed=M.CL[n];x0,y0,x1,y1=P.bounds;keep=(quarter.choose,quarter.FIX,M.bins,M.sheet);got={};Q=quarter.Quarter
 def grab(*a):got['q']=Q(*a);return got['q']
 quarter.Quarter=grab
 try:M.hill(n)
 finally:quarter.Quarter=Q
 q=got['q'];st='south'if kind=='villa'else'old';hs=[]
 for h in q.houses:
  e=np.array(h['p'].exterior.coords);c=np.array(h['p'].centroid.coords[0]);d=(e-c)@h['c'];f=c+h['c']*(d.max()+2.5);hs.append(dict(p=sh.geometry.polygon.orient(h['p']),f=tuple(f),h=h['h'],b=0,z=st))
 L=[(k,w,q.bend(l))for k,w,l in q.roads];return dict(st=st,b=P,streets=[(w,w+2,l)for k,w,l in L if k==0],lanes=[(w,l)for k,w,l in L if k],blocks=[q.bend(b)for b in q.blocks],greens=[],houses=hs,passes=[],courts=[],bulbs=[],lots=[('plaza'if i%2 else'gardenA',g)for i,m in enumerate(q.gardens)for g in polys(m)if g.area>20],fences=[],trees=[tuple(z)for z in q.trees],paths=[])
def save_(o,f):
 pickle.dump(o,open(f+'.part','wb'),4);os.replace(f+'.part',f)
class Region:
 def __init__(s,name,of=None,area=None,seed=1,first=None):
  """name: folder under regions/. of: the region whose part of the town is used (default: name). area: only what lies in this shape (for tests).
  first: also the older middle of the Exchange (Climb Street and its court), which is not in the town file; its pieces have the number 'first'."""
  import mesh as M
  s.M=M;s.name=name;s.of=of or name;s.area=area;s.seed=seed;REG=json.load(open(CITY+'/regions.json'));s.order=list(REG);s.ids=REG[s.of]['pieces'];s.reg=REG;s.T=M.T['pieces'];s.H=lambda x,y:s.G(x,y)-.11;s.K=Book();s.out=Out(s.K)
  s.extra={};s.ids=list(s.ids)
  if first is None:first=s.of=='exchange'
  for k,f in[('first',lambda:first_piece(M))]*bool(first)+[(n,lambda n=n:hill_piece(M,n))for n in('North Steps','Lantern Market')if s.of=='central']:s.T=list(s.T)+[f()];s.extra[k]=len(s.T)-1;s.ids.append(len(s.T)-1)
  s.pieces={i:s.T[i]for i in s.ids};s.changed=set();s.buildings=[];s.lots=[];s._also=[];s._on=[];s._rep={};s.on_lot={};s.holes=[];s.extra_roads=[];s.log=[]
  hs=[(i,j,h)for i,t in s.pieces.items()for j,h in enumerate(t['houses'])];P=np.array([h['p']for _,_,h in hs],dtype=object);bad=np.zeros(len(hs),bool)
  if M.OUTOF is not None and not M.OUTOF.is_empty:bad|=sh.intersects(P,M.OUTOF)if len(hs)<400 else np.isin(np.arange(len(hs)),sh.STRtree(P).query(M.OUTOF,predicate='intersects'))
  a,b=M.SPEC[1][2].query(P,predicate='intersects')
  if len(a):q=sh.area(sh.intersection(P[a],np.asarray(M.SPEC[1][1],dtype=object)[b]))>1;bad[a[q]]=True
  for(i,j,h),x in zip(hs,bad):
   if x and i not in s.extra.values()or area is not None and not area.contains(h['p'].centroid):continue
   s._make(i,j,h)
  for i,t in s.pieces.items():
   for u,g in t['lots']:
    if area is None or area.contains(g.centroid):s.lots.append(dict(use=u,p=g,piece=i,st=t['st']))
  s._tree=None
 def _make(s,i,j,h):
  p=h['p'];b={**h,'id':f'{i}-{j}','piece':i,'n':j,'xy':np.array(p.centroid.coords[0]),'area':p.area,'over':{}};s.buildings.append(b)
  if b.get('shaft')is not None and hasattr(b['shaft'],'area')and not b.get('tiers'):b['tiers']=[(b['shaft'],b['top'])];b['shaft']=1;b.pop('top')
  return b
 # ------------------------------------------------ hooks: finding and changing what is there
 def _t(s):
  if s._tree is None:s._tree=sh.STRtree([b['p']for b in s.buildings])
  return s._tree
 def find(s,x,y):
  """The building at a plan point, or the nearest one."""
  return s.buildings[int(s._t().nearest(Pt(x,y)))]
 def near(s,x,y,r):return[s.buildings[int(i)]for i in s._t().query(Pt(x,y),predicate='dwithin',distance=r)]
 def within(s,g):return[s.buildings[int(i)]for i in s._t().query(g,predicate='intersects')]
 def style(s,b,**k):
  """Fix any part of a building's look or use: fam, tint, roof, use, shops, name, floors, F, gh, arcade, balcony, awning, cafe, seed..."""
  for q in(b if isinstance(b,list)else[b]):q['over'].update(k)
 def drop(s,b):
  for q in(b if isinstance(b,list)else[b]):s.buildings=[x for x in s.buildings if x is not q];s.changed.add(q['piece'])
  s._tree=None
 def move(s,b,dx,dy,turn=0.):
  from shapely import affinity as A
  f=lambda g:A.translate(A.rotate(g,turn,tuple(b['xy'])),dx,dy);q=f(Pt(b['f']));b['p']=f(b['p']);b['f']=(q.x,q.y)
  if b.get('tiers'):b['tiers']=[(f(g),u)for g,u in b['tiers']]
  if b.get('shaft')is not None and hasattr(b['shaft'],'area'):b['shaft']=f(b['shaft'])
  b['xy']=np.array(b['p'].centroid.coords[0]);s.changed.add(b['piece']);s._tree=None
 def add(s,p,h,face,st=None,tiers=None,low=False,**look):
  """A new building: plan, height, the street point it faces. Further words fix its look, as in style()."""
  i=min(s.ids,key=lambda i:s.pieces[i]['b'].distance(p));b=s._make(i,-len(s.buildings)-1,dict(p=sh.geometry.polygon.orient(p),f=tuple(face),h=h,z=st or s.pieces[i]['st'],b=0,**(dict(tiers=tiers)if tiers else{}),**(dict(low=1)if low else{})));b['over'].update(look);s.changed.add(i);s._tree=None;return b
 def skip_lot(s,g=None,use=None):
  """Leave lots empty: those that touch a shape, or all of one use."""
  for q in s.lots:
   if(g is None or q['p'].intersects(g))and(use is None or q['use']==use):q['skip']=True
 def lot(s,use,p):
  """Give a shape to one use. It is cut out of the lots that were there."""
  for q in s.lots:
   if q['p'].intersects(p):q['p']=q['p'].difference(p);s.changed.add(q['piece'])
  i=min(s.ids,key=lambda i:s.pieces[i]['b'].distance(p));s.lots=[q for q in s.lots if q['p'].area>.5];s.lots.append(dict(use=use,p=p,piece=i,st=s.pieces[i]['st']));s.changed.add(i)
 def clear(s,g,buildings=False):
  """Nothing automatic stands inside this shape (trees, furniture, cars, yards). With buildings=True the buildings go too."""
  s.holes.append(g);s.skip_lot(g.buffer(-.3))
  if buildings:s.drop(s.within(g.buffer(-.3)))
 def replace(s,b,fn):
  """Your own building: fn(out,b,G) is called in place of the automatic one. It must add base walls with out.both(...)."""
  s._rep[b['id']]=fn
 def on_building(s,fn):
  """fn(out,b,boxes,G) is called after every automatic building, to add to it."""
  s._on.append(fn)
 def also(s,fn):
  """fn(out,C,G,s) is called last. C.ok(points, radius) tells where there is room."""
  s._also.append(fn)
 # own pieces, straight into the region
 def put(s,piece,x,y,h=None,a=0.,sx=1.,sy=1.,sz=1.,tint='ffffff',seed=0):s.out.put(piece,x,y,h if h is not None else s.height(x,y),a,sx,sy,sz,tint,seed)
 def tris(s,t,mat,tint='ffffff'):s.out.tris(t,mat,tint)
 def solid(s,g,lo,hi,style=F.PLAIN,tint='cfc8b8',top=None,under=False):
  """A plain solid of the base world: it is seen from afar and stops drones."""
  s.out.both(F.solid(g,lo,hi,F.skin(style,F.tint_of(tint)),None if top is None else F.skin(top,F.tint_of(tint)),under))
 def height(s,x,y):
  if not hasattr(s,'G'):s._ground()
  return s.G(x,y)
 def _ground(s):
  q=[t['b'].bounds for t in s.pieces.values()if not t['b'].is_empty]if s.area is None else[s.area.buffer(40).bounds];g=Ground(q);h=s.M.H;s.G=lambda x,y,o=None:g(x,y,h);s.GR=g
 # ------------------------------------------------ the roads
 def _roads(s):
  M=s.M;o=[];own=set(s.ids);cov=unary_union([t['b'].buffer(1)for t in s.pieces.values()]);near=sh.STRtree([t['b']for t in s.T]);J=set(near.query(cov.buffer(30),predicate='intersects').tolist())
  def add(name,cls,half,wall,l,st,mine,pk):
   for q in S.lines(l,2.):o.append(dict(name=name,cls=cls,half=half,wall=wall,line=q,st=st,own=mine,pk=pk))
  k=0
  for i in sorted(J):
   t=s.T[i]
   for w,r,l in t['streets']:
    k+=1;pk=(1,1)if r>=9.9 else((1,0)if k%2 else(0,1))if r>=7.8 else((1,0)if k%2 else(0,1))if r>=6.4 and t['st']in('sub','village','garden','estate')else(0,0);add(f's{i}-{k}','side',r/2,w/2,l,t['st'],i in own,pk)
   for w,l in t['lanes']:k+=1;add(f'l{i}-{k}','lane',w/2,w/2,l,t['st'],i in own,(0,0))
  prev=[t['b'].buffer(32)for r in s.order[:s.order.index(s.of)]for i in s.reg[r]['pieces']for t in[s.T[i]]if t['b'].distance(cov)<80];prev=unary_union(prev)if prev else PG();mine=cov.buffer(34).difference(prev)
  for kind,name,l in M.GR:
   if l.distance(cov)>60:continue
   ps=Pt(l.intersection(cov.buffer(40)).representative_point().coords[0])if l.intersects(cov.buffer(40))else l.centroid;st=s.T[int(near.nearest(ps))]['st'];cls=kind if kind in S.LANES else'side';h=S.HALF.get(kind,3.5);w=S.WALLS.get(kind,h+3.);pk=(1,1)if cls in S.LANES else(0,0);a=l.intersection(mine);b=l.intersection(cov.buffer(70)).difference(mine)
   add(name,cls,h,w,a if a.geom_type=='LineString'else sh.line_merge(a),st,True,pk);add(name,cls,h,w,b if b.geom_type=='LineString'else sh.line_merge(b),st,False,pk)
  if s.area is not None:
   for r in o:r['own']=r['own']and s.area.contains(r['line'].interpolate(.5,normalized=True))
  s.roads=o+s.extra_roads;return s.roads
 # ------------------------------------------------ looks
 def _specs(s):
  B=s.buildings;R=np.random.default_rng([s.seed,len(s.name),7]);ru=s.ru;n=len(B);P=np.array([b['p']for b in B],dtype=object);K=s.K
  main=sh.STRtree([r['line']for r in s.roads if r['cls']in S.LANES]or[LS([(1e6,1e6),(1e6+1,1e6)])]);allr=sh.STRtree([r['line']for r in s.roads]);hw=np.array([r['wall']for r in s.roads]);a,j=allr.query(P,predicate='dwithin',distance=26);d=sh.distance(P[a],np.array([r['line']for r in s.roads],dtype=object)[j]);ok=d<hw[j]+3.;touch=[set()for _ in B]
  for q,k in zip(a[ok],j[ok]):touch[q].add(s.roads[k]['name'])
  ismain=np.zeros(n,bool);ismain[np.unique(main.query(P,predicate='dwithin',distance=29)[0])]=True
  for i,b in enumerate(B):b['main']=bool(ismain[i]);b['corner']=len(touch[i])>1;b['z']=b['z']if b['z']in ru else'south'
  use=U.assign(B,R,{k:v['mix']for k,v in ru.items()if v['mix']})
  for b in B:
   for k in('use','shop'):
    if k in b['over']:b[k]=b['over'][k]
  a,c=sh.STRtree(P).query(P,predicate='dwithin',distance=4.);N=[[]for _ in B]
  for q,k in zip(a,c):
   if q!=k:N[q].append(k)
  W={k:dict(f=RU.weigh(v['fams']),r=RU.weigh(v['roofs']))for k,v in ru.items()};order=np.argsort([-b['area']for b in B],kind='stable');tints={};used=Counter()
  for i in order:
   b=B[i];r=ru[b['z']];w=W[b['z']];u=b['use'];hl=b['h']/3.6;c=np.array(b['p'].minimum_rotated_rectangle.exterior.coords)if b['p'].area>1 else np.zeros((3,2));sd=np.hypot(*np.diff(c[:3],axis=0).T);short,long=min(sd),max(sd);R_=np.random.default_rng([s.seed,zhash(*(b['xy']*10))]);b['seed']=int(R_.integers(1,2**20));low=b.get('low')
   fit=lambda t:dict(lo=hl<=5.6,hi=hl>5.4,big=b['area']>260 and short>9,home=u=='home'or b['area']<170,flats=u!='home',stone=True).get(t,True)
   fo=[(f,v)for f,v,t in w['f']if fit(t)and K.fam(f,'bay-a')and not(f=='curt'and u in('home','flats')and hl<9)]or[('rend',1.)];nb=[B[k]['spec']for k in N[i]if'spec'in B[k]];best=None
   for _ in range(14):
    f=fo[int(R_.choice(len(fo),p=np.array([v for _,v in fo])/sum(v for _,v in fo)))][0];ct=r['tints'].get(f)or K.tints(f);c_=ct[int(R_.integers(len(ct)))]
    rs=[(k,v)for k,v,t in w['r']if fit(t)and(t!='stone'or f in('stone','arch','rend'))and not(k in('gable','hip')and(b['area']>330 or hl>6 or RF.quadlike(b['p'])is None))and not(k=='hipany'and(hl>6 or b['area']>700))and not(k=='mansard'and(hl<2.5 or hl>9 or short<8))]or[('flat',1.)];rk=rs[int(R_.choice(len(rs),p=np.array([v for _,v in rs])/sum(v for _,v in rs)))][0];rt=r['rooftints'if b['z']in('old','sub','village','garden')and rk!='mansard'or R_.random()<.3 else'slate'];rt=rt[int(R_.integers(len(rt)))]
    q=sum(4*(t['fam']==f and t['tint']==c_)+1.2*(t['fam']==f)+.8*(t['tint']==c_)+.5*(t['roof']==rk)+.7*(t['rooftint']==rt and rk in ROOFLOW)+8*(t['fam']==f and t['tint']==c_ and t['roof']==rk)for t in nb)+used[f,c_,b['z']]/40
    if best is None or q<best[0]:best=(q,f,c_,rk,rt)
    if q<.6:break
   _,f,c_,rk,rt=best;o=b['over'];f=o.get('fam',f);c_=o.get('tint',c_);rk=o.get('roof',rk);used[f,c_,b['z']]+=1
   if low:rk='lean'if rk in ROOFLOW and RF.quadlike(b['p'])is not None and R_.random()<.6 else'flat'
   fr=r['F']or F.FAM[f][3];home=u=='home';ch=lambda k,m=1.:float(r[k])*m;pal=SG.SIGNC;res=u in('home','flats','hotel')
   sp=dict(fam=f,tint=c_,ti=F.tint_of(c_),seed=b['seed'],F=float(R_.uniform(*fr)),gh=float(R_.uniform(*r['gh'])),par=float(R_.uniform(*r['par']))if rk not in('gable','hip','hipany','lean')else 0.,rh=F.rhythm(R_,f),roof=rk,home=home,use=u,shops=bool(b['shop']and not low),arcade=bool(R_.random()<r['arcade']and hl>3),
    foot=['8f8a80','77736b','a39c8e','6a6864'][b['seed']%4],mat={'ashlar_t':'ashlar_t'}.get(F.FAM[f][5],F.FAM[f][5]),rooftint=rt,rti=F.tint_of(rt),roofmat='slate'if rt in r['slate']else'roof'if rk not in('lean','saw')else'metal',pitch=float(R_.uniform(*r['pitch'])),
    balcony=bool(R_.random()<ch('balcony',1 if res else .3)),escape=ch('escape'),ac=ch('ac'),pipe=ch('pipe'),climber=ch('climber'),window_box=ch('window_box',1 if res else 0),chimney=ch('chimney',1 if rk in('gable','hip')else .4),dormer=ch('dormer'),solar=ch('solar'),tank=ch('tank'),wallsign=ch('wallsign'),
    boards=ch('boards'),awning=ch('awning'),blade=ch('blade'),cafe=bool(R_.random()<r['cafe']),street=r['street']or b['street'],signcol=pal[int(R_.integers(len(pal)))],lettercol=['2a2a2c','e8dcc0','c9a24a','f4f2ec'][int(R_.integers(4))])
   if b.get('tiers')and f in('stone','walk','rend','tile','arch','mill','bayw','clap'):
    g=['pier','grid','curt','stone'][int(R_.choice(4,p=[.35,.2,.3,.15]))];tc=K.tints(g)[int(R_.integers(len(K.tints(g))))]if g!=f else c_;sp['tower']=None if g==f else 1;tw=(g,tc)
   else:tw=None
   sp.update({k:v for k,v in o.items()if k not in('use','shop','name')});sp['ti']=F.tint_of(sp['tint'])
   if sp.get('tower')==1:
    g,tc=tw;fr=F.FAM[g][3];sp['tower']={**{k:v for k,v in sp.items()if k!='tower'},'fam':g,'tint':tc,'ti':F.tint_of(tc),'F':float(R_.uniform(*fr)),'rh':F.rhythm(R_,g),'mat':F.FAM[g][5]}
   elif isinstance(sp.get('tower'),dict):sp['tower']={**{k:v for k,v in sp.items()if k!='tower'},**sp['tower']}
   if low:sp['par']=min(.3,sp['par'])
   b['spec']=sp;nl=NM.B.get(u)if u not in('home','flats')or u=='flats'and R_.random()<.35 else None
   b['name']=o.get('name')or(nl[int(R_.integers(len(nl)))]if nl and not low else None)
  s.count=use;return N
 # ------------------------------------------------ run
 def run(s,rules=None,cpu=CPU,save=True,quiet=False):
  global J_
  t0=time.time();say=lambda *a:None if quiet else print('%5.1fs'%(time.time()-t0),*a,flush=True);s.ru=RU.table(rules);ctx=mp.get_context('fork');OUT=[s.out]
  if not hasattr(s,'G'):s._ground()
  s._roads();N=s._specs();say(s.name,len(s.buildings),'buildings',len(s.lots),'lots',sum(r['own']for r in s.roads),'roads',dict(s.count));J_=s;nb=len(s.buildings)
  cut=lambda n,k:[(a,min(n,a+k))for a in range(0,n,k)]
  for b in s.buildings:b.pop('shops',None)
  s.ways=sh.STRtree([l.buffer(2.3)for t in s.pieces.values()for l in t['passes']]or[PG()])
  with ctx.Pool(cpu)as p:BX=[q for r in p.imap(_boxes,cut(nb,120))for q in r]
  for i,q in enumerate(BX):
   if q:
    b=s.buildings[i];b['top'],b['fr']=q[0]['b']['top'],q[0]['b']['fr']
    for x in q:x['b']=b
  s.box=[];s.at=[]
  for q in BX:s.at.append((len(s.box),len(q)));s.box+=q
  rl=[r for r in s.roads];s.surf=np.array([r['line'].buffer(S.KERB.get(r['cls'],r['half']),cap_style='flat')for r in rl],dtype=object);blocks=[g for t in s.pieces.values()for g in t['blocks']];s.town=F.Town(s.box,blocks or[PG()],s.surf);s.net=S.Net(rl);own=[i for i,r in enumerate(rl)if r['own']];say('planned',len(s.box),'boxes')
  with ctx.Pool(cpu)as p:
   a=p.map_async(_build,cut(nb,40),chunksize=1);b=p.map_async(_paint,[own[i:j]for i,j in cut(len(own),30)],chunksize=1);a,b=a.get(),b.get()
  for o,sh_ in a:
   OUT.append(o)
   for i,q in sh_:s.buildings[i]['shops']=q
  s.shut={};s.arms={};s.cross=[]
  for o,q in b:
   OUT.append(o)
   for i,x,y,z in q:s.shut[i]=x;s.arms[i]=y;s.cross+=z
  say('buildings and paint');s.doors=[d for o in OUT for d in(o['D']if isinstance(o,dict)else o.D)];s.notes=[d for o in OUT for d in(o['N']if isinstance(o,dict)else o.N)if d[0]in('cafe','goods')]
  s.C=S.Clear([b['p']for b in s.box if b['tier']==0]+s.holes or[PG()],[r['line'].buffer(S.KERB.get(r['cls'],r['half']),cap_style='flat'if r['cls']in S.LANES else'square')for r in s.roads],s.doors,s.cross,[q['p']for q in s.lots if q['use']=='drive'])
  green=[(t['blocks'][n],t['st'],i)for i,t in s.pieces.items()for n in t['greens']if s.area is None or s.area.contains(t['blocks'][n].centroid)];lt=sh.STRtree([q['p']for q in s.lots]or[PG()]);s.yl=[q for q in s.lots if not q.get('skip')]
  for g,st,i in green:
   h=[s.lots[k]['p']for k in lt.query(g,predicate='intersects')]if s.lots else[];g=g.difference(unary_union(h))if h else g
   if g.area>60 and not any(g.intersects(x)for x in s.holes):s.yl+=[dict(use='park',p=q,piece=i,st=st)for q in polys(g,40)]
  s.fl=[(l,t['st'],i)for i,t in s.pieces.items()for l in t['fences']if s.area is None or s.area.intersects(l)];s.tl=[(x,y,r,t['st'])for t in s.pieces.values()for x,y,r in t['trees']if s.area is None or s.area.contains(Pt(x,y))]
  jobs=[('road',own[i:j])for i,j in cut(len(own),20)]+[('yard',q)for q in cut(len(s.yl),250)]+[('fence',q)for q in cut(len(s.fl),250)]+[('tree',q)for q in cut(len(s.tl),500)]+[('cafe',q)for q in cut(len(s.notes),200)]
  with ctx.Pool(cpu)as p:OUT+=p.map(_dress,jobs,chunksize=1)
  say('streets and yards')
  for fn in s._also:fn(s.out,s.C,s.G,s)
  s.result=s._join(OUT);say('pieces',sum(map(len,s.result['P'].values())),'special triangles',sum(len(t)for t,_,_ in s.result['T']),'base triangles',sum(len(t)for *_,t in s.result['B']))
  for k,v in s.result['M'].most_common(60):print('  missing in the kit:',k,f'({v} times)')
  if save:s.save();say('saved')
  r=s.repeats();say('adjacent buildings that look alike:',len(r));return s.result
 def _join(s,OUT):
  P={};T={};B=[];M=Counter()
  for o in OUT:
   o=o.pack()if isinstance(o,Out)else o
   for n,v in o['P'].items():P.setdefault(n,[]).append(v)
   for t,m,c in o['T']:T.setdefault((m,c),[]).append(t)
   B+=o['B'];M+=o['M']
  return dict(P={n:np.concatenate(v)for n,v in P.items()},T=[(np.concatenate(v),m,c)for(m,c),v in T.items()],B=B,M=M)
 def save(s):
  d=CITY+'/regions/'+s.name;os.makedirs(d,exist_ok=True);t=TL.Tiles(s.name)
  for n,v in s.result['P'].items():t.P[n]=v[np.lexsort(np.asarray(v,float).T)]if len(v)else v # same order every run
  for q,m,c in s.result['T']:t.tris(q,m,c)
  np_save(t,d);save_(s.result['B'],d+'/base.pkl');json.dump(U.table(s.buildings),open(d+'/uses.json','w'))
  if s.area is None:save_(list(s.holes),d+'/clear.pkl') # join.py keeps the map's old trees out of these
  f=d+'/town.pkl'
  if os.path.exists(f):os.remove(f)
  if s.changed and s.area is None: # a test of a small area never rewrites the town
   o={}
   for i in s.changed:
    if i in s.extra.values():continue
    hs=[{k:v for k,v in b.items()if k in('p','f','h','z','b','low','tiers','shaft','top')and(k!='top'or'shaft'in b)}for b in s.buildings if b['piece']==i];o[i]={**s.T[i],'houses':hs,'lots':[(q['use'],q['p'])for q in s.lots if q['piece']==i]}
   pickle.dump(o,open(f,'wb'),4)
 def repeats(s,r=4.):
  """Pairs of buildings within r metres that share wall family, colour and roof."""
  B=[b for b in s.buildings if not b.get('low')and'spec'in b];P=np.array([b['p']for b in B],dtype=object)
  if len(B)<2:return[]
  a,c=sh.STRtree(P).query(P,predicate='dwithin',distance=r);k=lambda b:(b['spec']['fam'],b['spec']['tint'],b['spec']['roof'],b['spec']['rooftint']if b['spec']['roof']in ROOFLOW else'');return[(B[i]['id'],B[j]['id'],*k(B[i]))for i,j in zip(a,c)if i<j and k(B[i])==k(B[j])]
def np_save(t,d):
 """Same file as Tiles.save, written quickly."""
 names=sorted(t.P);R=[np.c_[np.full(len(t.P[n]),i),t.P[n]]for i,n in enumerate(names)];c=lambda q,e:np.concatenate(q)if q else e
 np.savez(d+'/part.npz',materials=np.array([m['name']for m in TL.kit()['materials']]),names=np.array(names),put=c(R,np.zeros((0,10))),tris=c([q.astype('<f4')for q,_,_ in t.T],np.zeros((0,3,8))),mat=c([np.full(len(q),m)for q,m,_ in t.T],np.zeros(0)).astype(int),tint=c([np.full(len(q),k)for q,_,k in t.T],np.zeros(0)).astype(int));os.replace(d+'/part.npz',d+'/near.npz')
# ---------------------------------------------------- jobs; J_ is the region, shared with the helpers
J_=None
def _try(what,f,*a):
 try:return f(*a)
 except Exception as e:
  if os.environ.get('DRESS_STOP'):raise
  import traceback;q=traceback.extract_tb(e.__traceback__)[-1];J_.K.missing[f'FAILED {what}: {type(e).__name__} {e} ({os.path.basename(q.filename)}:{q.lineno})'[:170]]+=1
def _new():J_.K.missing=Counter();return Out(J_.K)
def _boxes(r):
 o=[]
 for b in J_.buildings[slice(*r)]:
  q=J_.ways.geometries[J_.ways.query(b['p'],predicate='intersects')];o.append([]if b['id']in J_._rep else _try('plan '+b['id'],F.boxes,b,J_.H,list(q))or[])
 return o
def _build(r):
 out=_new();S_=[];G=J_.G
 for i in range(*r):
  b=J_.buildings[i];fn=J_._rep.get(b['id'])
  if fn:_try('own building '+b['id'],fn,out,b,G);continue
  a,n=J_.at[i];b.pop('shops',None)
  for k in range(a,a+n):_try('wall',F.facade,J_.town,k,out,G);_try('roof',RF.roof,J_.box[k],out,G)
  for f in J_._on:_try('on_building',f,out,b,J_.box[a:a+n],G)
  if b.get('shops'):S_.append((i,b['shops']))
 return out.pack(),S_
def _paint(ids):
 out=_new();q=[];W,Y_=[],[]
 for i in ids:
  x=_try('paint',S.paint_road,J_.net,i,(W,Y_),None)
  if x:q.append((i,*x))
 for p,m in((W,'lineW'),(Y_,'lineY')):_try('paint',S.lay_paint,out,J_.GR,p,m)
 return out.pack(),q
def _dress(job):
 k,r=job;out=_new();s=J_;G=s.G;C=s.C;ru=lambda st:s.ru[st if st in s.ru else'south']
 if k=='road':
  W=dict(trees=[])
  for i in r:
   if i in s.shut:_try('street',S.dress_road,out,s.net,i,s.shut[i],s.arms[i],C,G,ru,W)
 elif k=='yard':
  for n in range(*r):
   q=s.yl[n];R=np.random.default_rng([s.seed,zhash(*(q['p'].centroid.coords[0]))]);y=Y.Yard(out,C,G,R,ru(q['st']),q['st']);f=s.on_lot.get(q['use'])
   for p in polys(q['p'],.5):_try('lot '+q['use'],f,out,y,p)if f else _try('lot '+q['use'],y.run,q['use'],p)
  L=[q[1:]for q in out.N if q[0]=='line']
  if L:a=np.array(L);z=G(a[...,0],a[...,1])+.016;v=np.stack([a[...,0],z,-a[...,1]],-1);t=np.concatenate([v[:,[0,1,2]],v[:,[0,2,3]]]);e=t[:,1]-t[:,0];f=t[:,2]-t[:,0];up=e[:,2]*f[:,0]-e[:,0]*f[:,2];t[up<0]=t[up<0][:,::-1];out.tris(t,'lineW')
  out.N=[]
 elif k=='fence':
  for n in range(*r):
   l,st,i=s.fl[n];R=np.random.default_rng([s.seed,zhash(*l.coords[0])]);u=ru(st);w=RU.weigh(u['fences']);a=np.array([v for _,v,_ in w]);role=w[int(R.choice(len(w),p=a/a.sum()))][0];h=float(R.uniform(*u['fence_h']));tc=u['fence_tints'];tc=tc[int(R.integers(len(tc)))]
   if R.random()<u['hedge']and s.K.role('hedge'):role='hedge'
   if s.holes and any(l.intersects(g)for g in s.holes):continue
   _try('fence',Y.fence,out,l,role,h,G,R,F.tint_of(tc if tc!='ffffff'else'96664f'),int(R.integers(2**20)),C,tc if role!='hedge'else'ffffff')
 elif k=='tree':
  q=np.array([t[:3]for t in s.tl[slice(*r)]],float);ok=C.ok(q[:,:2],.5,wall=.9);st=[t[3]for t in s.tl[slice(*r)]]
  for d in set(st):
   m=ok&np.array([x==d for x in st])
   if m.any():
    R=np.random.default_rng([s.seed,r[0],len(d)]);u=ru(d);g=(np.floor(q[:,0]/60)*7+np.floor(q[:,1]/60)*13).astype(int)%len(u['species'])
    for j in np.unique(g[m]):mm=m&(g==j);S.put_trees(out,q[mm,0],q[mm,1],G(q[mm,0],q[mm,1]),np.clip(q[mm,2]*u['tree_room'],2.2,8),u['species'][j],R)
 else:_try('cafe',S.cafe,out,s.notes[slice(*r)],C,G,np.random.default_rng([s.seed,r[0]]))
 return out.pack()
SAMPLE=dict(of='exchange',area=box(1690,-500,1890,-300),first=True)
if __name__=='__main__':
 n=sys.argv[1]if len(sys.argv)>1 else'sample';R=Region(n,**(SAMPLE if n=='sample'else{}));R.run()
