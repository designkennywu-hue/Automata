"""Covered pavements that run on from house to house, metal rooms on roofs, round corner towers, planted middles of avenues."""
import inspect,numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,LineString as LS,Point as Pt
from shapely.ops import unary_union
import fronts as F,roofs as RF,streets as S,signs as SG,region as RG
from book import yaw
from south_tools import paint,rgb
from south_quarters import *
D=3.5;ST=None;STN=[];STQ=[]
h01=lambda*a:RG.zhash(*a)%10007/10007
def strips(R,skip):
 """Choose the sides of blocks that get a covered pavement."""
 global ST,STN,STQ
 R._roads();rd=[r for r in R.roads if r['cls']!='lane'];T=sh.STRtree([r['line']for r in rd]);G=[];n=0
 for i,t in R.pieces.items():
  q=OF[i]
  for k,b in enumerate(t['blocks']):
   if k in t['greens']or any(b.intersects(x)for x in skip):continue
   g=sh.geometry.polygon.orient(b.simplify(1.2));c=np.array(g.exterior.coords)
   for a,e in zip(c[:-1],c[1:]):
    L=np.hypot(*(e-a))
    if L<16:continue
    d=(e-a)/L;nn=np.array([d[1],-d[0]]);m=(a+e)/2;j=T.query(Pt(m+nn*3),predicate='dwithin',distance=24)
    if not len(j):continue
    r=min((rd[x]for x in j),key=lambda r:r['line'].distance(Pt(m))-r['wall']);main=r['cls']in S.LANES
    if r['line'].distance(Pt(m))>r['wall']+4 or h01(*m)>(.95 if main else ARC[q]):continue
    G.append(PG([a+nn*.4,e+nn*.4,e-nn*D,a-nn*D]));STN.append(nn);STQ.append(q)
 ST=sh.STRtree(G or[PG()]);print('covered sides',len(G));return G
def open_ways(R):
 """No garden walls, hedges or railings across a covered pavement: fences and front lots give way, the gaps are paved."""
 W=[sh.make_valid(g.buffer(.35))for g in ST.geometries];T=sh.STRtree(W);n=m=0
 for i,t in R.pieces.items():
  F_=[]
  for l in t['fences']:
   k=T.query(l,predicate='intersects')
   if len(k):
    n+=1;l=l.difference(unary_union([W[j]for j in k]))
    F_+=[q for q in sh.get_parts(l)if q.geom_type=='LineString'and q.length>1.2]
   else:F_.append(l)
  t['fences']=F_
 for q in R.lots:
  k=T.query(q['p'],predicate='intersects')
  if not len(k):continue
  u=unary_union([W[j]for j in k]);p=sh.make_valid(q['p'])
  if p.intersection(u).area<.3:continue
  m+=1;v=max(F.polys(p.difference(u),.5),key=lambda g:g.area,default=None)
  if v is None or v.area<5:q['skip']=True
  else:q['p']=v
 print('fences opened',n,'front lots cut',m)
def pave(out,G,R):
 B=sh.STRtree([b['p']for b in R.buildings]);S_=[]
 for g in ST.geometries:
  k=B.query(g,predicate='intersects');q=sh.make_valid(g.buffer(.3))
  if len(k):q=q.difference(unary_union([B.geometries[j]for j in k]))
  for v in F.polys(q,.6):
   t=flat(v)
   if len(t):z=G(t[...,0],t[...,1])+.04;S_.append(np.stack([t[...,0],z,-t[...,1]],-1))
 if S_:t=np.concatenate(S_);out.tris(t[t[:,:,1].min(1)>-1e8],'slab')
def segs(p):
 """Front lines of a house that lie on a covered pavement."""
 c=np.array(sh.geometry.polygon.orient(p).exterior.coords);o=[]
 for a,e in zip(c[:-1],c[1:]):
  L=np.hypot(*(e-a))
  if L<2.2:continue
  d=(e-a)/L;n=np.array([d[1],-d[0]]);m=(a+e)/2
  for j in ST.query(Pt(m),predicate='dwithin',distance=.3):
   if STN[j]@n>.94:o.append((a,e,d,n,L));break
 return o
def cut(p,f):
 k=ST.query(p,predicate='intersects')
 if not len(k):return None
 sg=segs(p)
 if not sg:return None
 z=unary_union([ST.geometries[j]for j in k]+[PG([a+n*.3,e+n*.3,e-n*1.2,a-n*1.2])for a,e,d,n,L in sg]);q=p.difference(z).buffer(-.3,join_style='mitre').buffer(.3,join_style='mitre');q=max(F.polys(q,1),key=lambda v:v.area,default=None)
 if q is None or q.area<34 or q.area<.38*p.area or q.interiors:return None
 zone=p.difference(q)
 if zone.area<1.7*sum(s[4]for s in sg):return None
 return sh.geometry.polygon.orient(q),(sg,zone)
def flat(q):
 for g in(sh.segmentize(q,2.2),sh.segmentize(q.buffer(.01).simplify(.03),2.2),q.convex_hull):
  try:return F.flat(g)
  except Exception:pass
 return np.zeros((0,3,2))
FLOOR=[('tileRed','ffffff'),('tileGreen','ffffff'),('granite','ffffff'),('concretePale','ffffff'),('terracotta_t','c89a7a'),('tile_t','d8d4c8'),('slab','ffffff'),('tile_t','b9a48c'),('granite','c9b8a8')]
def arcade(out,K,b,s,R,O,rh):
 """Ceiling, beam, columns, floor, lights and the life under a covered pavement."""
 sg,zone=b['arcade'];lo=b['lo'];z0=lo-s['gh'];sd=s['seed'];ti=s['ti'];G=RG.J_.G;B=b['b']
 zone=zone.buffer(0)
 for q in F.polys(zone,.3):
  if len(flat(q)):O.append(F.lid(q,lo-.01,F.skin(F.PLAIN,ti,sd),True))
 m,c=FLOOR[sd%len(FLOOR)]
 for q in F.polys(zone,.5):
  t=flat(q)
  if not len(t):continue
  z=G(t[...,0],t[...,1])+.045
  if z.min()>-1e8:out.tris(np.stack([t[...,0],z,-t[...,1]],-1),m,c)
 doors=np.array([d[:2]for d in out.D[-12:]]).reshape(-1,2);done=[];pil=['south-pillar-a','south-pillar-b','south-pillar-a','south-pillar-c'][sd%4];col=s['tint']if sd%3 else['f4f2ec','7a2a22','3f6f5a','c9a24a','4a5a66'][sd%5]
 for a,e,d,n,L in sg:
  def X(t,o):return a+d*t+n*o
  k=max(1,round((L-.7)/4.7));T=np.linspace(.35,L-.35,k+1)if L>2.6 else np.array([L/2])
  for t in T:
   p=X(t,-.32)
   if any(np.hypot(*(p-x))<1. for x in done):continue
   done.append(p);g=float(G(*p));O.append(F.solid(PG([p+d*x*.26+n*y*.26 for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]),g-.4,lo,F.skin(F.STONE,ti,sd)));out.put(pil,*p,g-.03,yaw(n),1.,(lo-g+.02)/4.2,1.,col,sd%99)
  O.append(F.solid(PG([X(0,-.02),X(L,-.02),X(L,-.5),X(0,-.5)]),lo-.55,lo,F.skin(F.STONE,ti,sd)));out.put('south-beam',*X(L/2,0),lo-.58,yaw(n),L,1.,1.,s['tint'],0)
  w=min(D,zone.area/max(1,sum(q[4]for q in sg)))
  t=np.arange(1.6,L-.8,4.4);p=X(0,-w*.55)+np.outer(t,d)
  if len(t):
   if sd%4:out.put('south-tube',p[:,0],p[:,1],lo-.01,yaw(n if sd%2 else d),1.,1.,1.,'ffffff',0)
   else:out.put('south-lantern',p[:,0],p[:,1],lo-.05,0.,1.1,1.1,1.1,'ffffff',0)
  # things by the columns and along the wall, clear of doors
  for t in np.arange(1.4,L-1.2,2.6):
   v=R.random()
   if v>.68 or min(abs(T-t),default=9)<.95:continue
   p=X(t,-.75);z=float(G(*p))+.05
   if len(doors)and np.hypot(*(doors-X(t,-w)).T).min()<1.7:continue
   if v>.55 or v<.1:out.put('scooter',*p,z,yaw(d if R.random()<.5 else-d),tint=str(R.choice(['e8e4da','2a2d30','7a1f22','2f6c8f','d9a22e','8fb0a0'])),seed=int(R.integers(999)))
   elif v<.31:q=K.role('pot');out.put(q[int(R.integers(len(q)))],*p,z,R.uniform(0,6),.8,.8,.8)
   elif v<.37:out.put('south-table',*p,z,R.uniform(0,6),.85,1.,.85,str(R.choice(['c8302a','1d5f9a','2f7a4a','e8b030'])))
   elif v<.40:out.put('crateStack',*p,z,yaw(d))
   elif v<.43:out.put('south-altar',*p,z,yaw(-n))
   elif v<.47:out.put('planterTrough',*p,z,yaw(n),.8,.8,.8)
  # upright signs over the pavement
  nf=b['n'];sh_=[q for q in B.get('shops',[])if abs((np.array(q[2:4])-a)@n)<w+1.5 and -.5<(np.array(q[2:4])-a)@d<L+.5]
  if nf>0 and sh_:
   for j,q in enumerate(sh_[:3]):
    if R.random()>s['blade']:continue
    t=(np.array(q[2:4])-a)@d;t=float(np.clip(t+(2.6 if(sd+j)%2 else-2.6),.35,L-.35));p=X(t,0);hh=min(5.,nf*b['F']-.6);txt=SG.NM.TALL[q[0]];v=R.random();cc=str(R.choice(SG.SIGNC))
    if v<.55:
     hh*=R.uniform(.7,1.);out.put('south-sign-v1',*p,lo+.45,yaw(n),1.,hh/5,1.,cc,0)
     for e_ in(1,-1):SG.word(out,txt,p+n*1.05+d*e_*.19,-n*e_,d*e_,lo+.45+hh/2,.72,hh*.86,SG.ink(cc),True)
    elif v<.8:out.put('south-sign-v2',*p,lo+.4,yaw(n),1.,hh/5,1.,cc,0)
    else:out.put('south-sign-round',*p,lo+.5,yaw(n),tint=cc)
   # one more high up, for the doctor, teacher or tea room upstairs
   if nf>=3 and L>6 and R.random()<s['blade']*.5:
    t=L-.5 if sd%2 else .5;p=X(t,0);z=lo+5.9;hh=min(5.,nf*b['F']-6.4)
    if hh>1.8:cc=str(R.choice(SG.SIGNC));out.put('south-sign-v2'if R.random()<.35 else'south-sign-v1',*p,z,yaw(n),1.,hh/5,.8,cc,0)
_sf=F.shopfronts;_bd=SG.board;_in=[None]
def board(out,R,p,d,n,z,w,h,name,col,kind,off):
 """Names of shops under a covered pavement hang on the beam at the front, where the street sees them."""
 if _in[0]:
  lo,sg=_in[0];c=[(q,(np.asarray(p)-q[0])@q[3])for q in sg if q[3]@n>.9 and-.5<(np.asarray(p)-q[0])@q[2]<q[4]+.5]
  if c:
   (a,e,d_,n_,L),o=min(c,key=lambda v:abs(v[1]));t=float(np.clip((np.asarray(p)-a)@d_,min(w/2,L/2),max(L-w/2,L/2)));w=min(w,L-.2);h=.95 if kind=='board'else .7;return _bd(out,R,a+d_*t,d_,n_,lo-.5,w,h,name,col,kind,F.Z+.10)
 return _bd(out,R,p,d,n,z,w,h,name,col,kind,off)
def shopfronts(out,K,w,b,s,R,*a):
 if b.get('behind'):
  c=cut(F.clean(b['b']['p']),None);_in[0]=(b['hi'],c[1][0])if c else None;s={**s,'awning':0.}
 _sf(out,K,w,b,s,R,*a);_in[0]=None
# ---------------------------------------------------------------- roofs
_eq=RF.equip;SHEET='8a9094 a9a59c 7d8a86 9c8f84 8fa3ad c8cdc8 5f8a78 3f6f9a b0593c d8d4c4 7a8f6a 9a9fa2'.split()
def equip(b,out,R,g,z,light=False):
 s=b['s'];q=b['b']['z'][2:];A=g.area;K=out.K
 if not light and b['roof']=='flat'and q in SHACK and b['n']<8 and 30<A<400 and R.random()<min(.66,SHACK[q]): # the whole roof under one sheet roof on posts, open at the sides
  S_=RF.Spots(g,R,.25);U,V=S_.hi-S_.lo
  for e in(.94,.84,.72):
   c=S_.find(U*e,V*e,8)
   if c is None:continue
   w,d,ax=(U*e,V*e,S_.v)if U>=V else(V*e,U*e,S_.u);ax=ax if R.random()<.5 else-ax;t=np.array([-ax[1],ax[0]]);c0=SHEET[int(R.integers(len(SHEET)))];hs=R.uniform(.95,1.2);k=R.random()<.4;out.put('south-shack-'+('b'if k else'c'),*c,z,yaw(ax),w/4.4,hs,d/3.7,c0,0);P=lambda x,y:c+t*x*w/2+ax*y*d/2
   for s0,s1 in((-1,0),(0,1))if k else((-1,1),):
    h=lambda y:z+hs*((3.1-abs(y)*.9)if k else(2.95-(y+1)*.27));Q_=[(*P(-1,s0),h(s0)),(*P(1,s0),h(s0)),(*P(1,s1),h(s1)),(*P(-1,s1),h(s1))];T=[]
    for i,j,m in((0,1,2),(0,2,3)):T.append([(Q_[v][0],Q_[v][2],-Q_[v][1])for v in(i,j,m)])
    T=np.array(T);f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])[:,1]<0;T[f]=T[f][:,::-1];out.both(paint(np.concatenate([T-[0,.03,0],(T-[0,.06,0])[:,::-1]]),c0))
   if R.random()<.6:out.put('roof-tank-steel',*P(.5,-.3),z+3.0*hs,yaw(ax))
   return
 if not light and b['roof']=='flat'and q in SHACK and b['n']<9 and 42<A<420 and R.random()<SHACK[q]:
  S_=RF.Spots(g,R,.35);U,V=S_.hi-S_.lo;i=int(R.integers(3))
  for fu,fv in((.95,.6),(.62,.92),(.6,.6),(.45,.5)):
   w,d=min(U*fu,11.),min(V*fv,7.);c=S_.find(w,d,10)if w>2.6 and d>2.2 else None
   if c is None:continue
   if w<d:w,d,ax=d,w,S_.u
   else:ax=S_.v
   ax=ax if R.random()<.5 else-ax;t=np.array([-ax[1],ax[0]]);c0=SHEET[int(R.integers(len(SHEET)))];k=int(R.choice(3,p=[.45,.3,.25]));nm='south-shack-'+'abc'[k];hs=R.uniform(.92,1.15);out.put(nm,*c,z,yaw(ax),w/4,hs,d/3,c0,0)
   P=lambda e:PG([c+t*x*(w/2-e)+ax*y*(d/2-e)for x,y in((-1,-1),(1,-1),(1,1),(-1,1))])
   if k<2:out.both(paint(F.solid(P(.1),z,z+2.25*hs,0),c0))
   else:out.both(paint(F.solid(P(.1),z+2.25*hs,z+2.33*hs,0,under=True),c0))
   r=P(-.45);h=g.difference(r);h=max(F.polys(h),key=lambda v:v.area,default=None)
   if R.random()<.5 and k<2 and w>3.5:p=c+t*w*.25;out.put('roof-tank-steel',*p,z+2.72*hs,yaw(ax))
   if h is not None and h.area>26:_eq(b,out,R,h,z,light)
   return
 _eq(b,out,R,g,z,light)
# ---------------------------------------------------------------- round corner towers and big corner signs
CORN={}
def corners(R,skip,share=.62):
 rd=[r for r in R.roads if r['cls']in S.LANES];side=[r for r in R.roads if r['cls']not in('lane',)];T=sh.STRtree([r['line']for r in side]);J=[]
 from shapely.ops import nearest_points
 for r in rd:
  for j in T.query(r['line'],predicate='dwithin',distance=14.):
   q=side[j]
   if q['name']==r['name'] and q['cls']in S.LANES:continue
   x=r['line'].intersection(q['line'])
   if not x.is_empty:
    for g in sh.get_parts(x):c=g.centroid;J.append((c.x,c.y,q['cls']in S.LANES))
   else:
    for e in(q['line'].coords[0],q['line'].coords[-1]):
     if r['line'].distance(Pt(e))<14:c=nearest_points(r['line'],Pt(e))[0];J.append((c.x,c.y,q['cls']in S.LANES))
 J=sorted(J,key=lambda v:-v[2]);keep=[]
 for x,y,m in J:
  if all(np.hypot(x-a,y-b)>25 for a,b,_ in keep):keep.append((x,y,m))
 kinds=Counter()
 for x,y,m in keep:
  near=[]
  for b in R.near(x,y,46):
   if b.get('low')or b['h']<8 or b['area']<80 or any(b['p'].intersects(g)for g in skip):continue
   c=np.array(sh.geometry.polygon.orient(F.clean(b['p'])).exterior.coords)[:-1]
   for i in range(len(c)):
    p,a,e=c[i],c[i-1],c[(i+1)%len(c)];u,v=p-a,e-p;lu,lv=np.hypot(*u),np.hypot(*v)
    if min(lu,lv)<5.5:continue
    u,v=u/lu,v/lv;tr=np.degrees(np.arctan2(u[0]*v[1]-u[1]*v[0],u@v));out_=(u-v);out_/=max(1e-6,np.hypot(*out_));w=np.array([x,y])-p;dd=np.hypot(*w)
    if 55<tr<125 and w@out_>.75*dd:near.append((dd,b['id'],p,out_))
  near.sort(key=lambda v:v[0]);used=[]
  for dd,i,p,o in near:
   if i in CORN or any(np.hypot(*(p-q))<14 for q in used)or len(used)>=(3 if m else 2):continue
   used.append(p)
   if h01(*p,3)<(1. if m else share):k=['drum','drum','drum','board'][RG.zhash(*p,5)%4];CORN[i]=(k,p,o,m);kinds[k]+=1
 print('corner buildings',len(CORN),dict(kinds),'junctions',len(keep));return CORN
from collections import Counter
CAPC=dict(a=['5f9a88','b0593c','3f6f9a','8a8f92','c9a24a'],b=['5f9a88','b0593c','3f6f9a'],c=['c8302a','1d5f9a','f0c030','2f7a4a'])
def corner(out,b,X,G):
 if b['id']not in CORN or not X:return
 k,p,o,m=CORN[b['id']];U=next((x for x in X if x['gh']==0 and x['tier']==0),None)or next((x for x in X if x['tier']==0),None);s=U['s'];sd=s['seed'];K=out.K;y=yaw(o)
 if U['n']<1:return
 z=U['fr']+U['gh']-(0 if U['gh']==0 else 0);top=U['hi']-U['par'];n=U['n'];Fh=U['F']
 if k=='drum':
  c=p-o*1.15;nm='south-drum-'+'ab'[sd%2];t=s['tint']if sd%3 else['f4f2ec','b5846a','5f8a90','c9a24a','8a3d3a'][sd%5];nn=n+(1 if sd%5<2 or m else 0);hs=np.arange(nn)
  out.put('south-drumfoot',*c,z-.02,y);out.put(nm,np.full(nn,c[0]),np.full(nn,c[1]),z+hs*Fh,y,1.,Fh/3.6,1.,t,0);cp='abc'[(sd//5)%3];ct=CAPC[cp][sd%len(CAPC[cp])];zt=z+nn*Fh;out.put('south-drumcap-'+cp,*c,zt,y,tint=ct)
  g=Pt(c).buffer(2.45,quad_segs=4);out.both(F.solid(g,z,zt,F.skin(4,F.tint_of(t),sd),F.skin(F.ROOF,0),True));g2=Pt(c).buffer(2.3,quad_segs=3);out.both(paint(F.solid(g2,zt,zt+.9,0),'d8d0c0'))
  if cp=='a':
   e=np.array(g2.exterior.coords);T=[]
   for a,q in zip(e[1:],e[:-1]):T+=[[(a[0],zt+.9,-a[1]),(q[0],zt+.9,-q[1]),(c[0],zt+3.2,-c[1])]]
   T=np.array(T);f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])[:,1]<0;T[f]=T[f][:,::-1];out.both(paint(T,ct))
  elif cp=='b':out.both(paint(F.solid(Pt(c).buffer(1.,quad_segs=1),zt+.9,zt+3.9,0),'a84a38'))
  else:out.both(paint(F.solid(g,zt+1.0,zt+2.5,0,under=True),ct))
  q=b.get('name')or(b.get('shops')or[('','')])[0][1]
  if q and cp=='c':
   for a_ in(-.9,0,.9):r=np.array([o[0]*np.cos(a_)-o[1]*np.sin(a_),o[0]*np.sin(a_)+o[1]*np.cos(a_)]);SG.word(out,q.split()[-1],c+r*2.5,np.array([-r[1],r[0]]),r,zt+1.75,2.1,.9,SG.ink(ct))
 else: # a stack of boards on a frame over the corner
  d=np.array([-o[1],o[0]]);c=p-o*3.;H=5.2;z=top+.1;W=min(8.,4.5+sd%4)
  if U['tier']==0 and not b.get('tiers')and b['p'].buffer(.5).contains(LS([c-d*W/2,c+d*W/2])):
   for t in(-W/2+.2,0,W/2-.2):q=c+d*t-o*.3;out.both(paint(F.solid(Pt(q).buffer(.1,quad_segs=1),z,z+2.2+H,0),'6f7478'));out.tris(F.solid(Pt(q).buffer(.12,quad_segs=1),z,z+2.2+H,0)[:,:,:3],'galv')
   rows=[(0,.62),(.66,1.)];cs=SG.SIGNC;nmz=[q[1]for q in b.get('shops')or[]]or[b.get('name')or'GOOD MORNING']
   for j,(a_,b_)in enumerate(rows):
    cc=cs[(sd+j*7)%len(cs)];g=PG([c-d*W/2-o*.12,c+d*W/2-o*.12,c+d*W/2+o*.12,c-d*W/2+o*.12]);z0,z1=z+2.2+H*a_,z+2.2+H*b_;out.both(paint(F.solid(g,z0,z1,0,under=True),cc));out.tris(F.solid(g.buffer(.015,join_style='mitre'),z0-.01,z1+.01,0,under=True)[:,:,:3],'paint_t',cc);SG.word(out,nmz[j%len(nmz)],c+o*.15,d,o,(z0+z1)/2,W*.84,(z1-z0)*.5,SG.ink(cc))
# ---------------------------------------------------------------- avenues with planted middles
def medians(out,C,G,R):
 K=out.K;n=0
 for i,r in enumerate(R.roads):
  if not(r['own']and r['cls']=='avenue')or i not in R.shut or r['st'][:2]!='s_':continue
  l=r['line'];q=r['st'][2:];a=0.;keep=[]
  for s0,s1 in sorted(R.shut[i]):
   if s0>a+9:keep.append((a,s0))
   a=max(a,s1)
  if l.length>a+9:keep.append((a,l.length))
  for s0,s1 in keep:
   s0+=1.5;s1-=1.5;k=int((s1-s0-1.6)//4)
   if k<1:continue
   t=s0+.8+(np.arange(k)+.5)*(s1-s0-1.6)/k;w=(s1-s0-1.6)/k/4;p,u,nn=S.at(l,t,2.);z=(G(*(p-u*1.5).T)+G(*(p+u*1.5).T))/2
   if z.min()<-1e8:continue
   flow=RG.zhash(*p[0])%2;out.put('south-median-'+'ab'[flow],p[:,0],p[:,1],z-.03,yaw_(nn),w,1.,1.,'ffffff',np.arange(k));e,ue,ne=S.at(l,[s0+.8,s1-.8]);out.put('south-median-end',e[:,0],e[:,1],G(e[:,0],e[:,1])-.03,np.arctan2(ue[:,0]*[-1,1],-ue[:,1]*[-1,1]))
   B=[]
   for j in range(k):h=w*2;B.append(F.solid(PG([p[j]-u[j]*h-nn[j]*.8,p[j]+u[j]*h-nn[j]*.8,p[j]+u[j]*h+nn[j]*.8,p[j]-u[j]*h+nn[j]*.8]),z[j]-.5,z[j]+.24,0))
   out.both(paint(np.concatenate(B),'8a9a72'))
   x=t[1::3]if q in('riv','wes')else t[1::4]
   if len(x):
    p,u,nn=S.at(l,x);z=G(p[:,0],p[:,1])+.2;n+=len(x)
    if q in('riv','wes'):j=np.arange(len(x))%3;[out.put('south-palm%d'%(v+1),p[j==v,0],p[j==v,1],z[j==v],p[j==v,0]%6,1.,1.,1.)for v in range(3)]
    else:S.put_trees(out,p[:,0],p[:,1],z,3.2,dict(com=['treeCrape'],gla=['treeCrape','treeOlive'],cop=['treeBirch'],lin=['treeOlive','treeDogwood'],nor=['treeMapleSmall','treeCrape'])[q],np.random.default_rng(i))
 print('median trees',n)
yaw_=lambda n:np.arctan2(n[:,0],-n[:,1])
def patch(R,skip):
 open_ways(R)
 F.arcade_cut=cut;F.arcade=arcade;F.shopfronts=shopfronts;SG.board=board;RF.equip=equip
 src=inspect.getsource(S.paint_road)
 for a,b in(("for o in((.14,-.14)if nl==3 else(0,))","for o in((1.14,-1.14)if nl==3 else(0,))"),("dash(3.35*k,3,6,W);dash(-3.35*k,3,6,W)","[dash(v*((1.14+3.*k)if nl==3 else 3.35*k),3,6,W)for v in(1,-1)]"),("m=c-tw*9-t*((k+.5)*3.35)","m=c-tw*9-t*((1.14+(k+.5)*3.)if nl==3 else(k+.5)*3.35)")):
  assert a in src,a;src=src.replace(a,b)
 exec(src,S.__dict__)
 ib=F.Town.inblock
 def inblock(s,q):
  o=ib(s,q);h=ST.query(sh.points(q),predicate='within')[0];o[np.unique(h)]=False;return o
 F.Town.inblock=inblock
 K=R.K;K.role('tank');K.cache['tank']=['roof-tank-steel']*7+['roof-tank-blue']*2+['roof-tank'];K.cache['tree',('south-palm',)]=['south-palm1','south-palm2','south-palm3']
