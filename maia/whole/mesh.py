"""Builds all of Maia in simple blocks from net.pkl, land.pkl and town.pkl. Writes only maia/whole/world.bin.gz and places.json."""
import sys;sys.path[:0]=['maia/whole','maia/roads','maia/preview80','maia/exchange']
import os,pickle,time,gzip,struct,json,multiprocessing as mp,numpy as np,shapely as sh
t0=time.time();say=lambda *a:print(*a,'%.0fs'%(time.time()-t0),flush=True)
import land as LD # sets the new main roads before the first piece is read
E,B,M=LD.E,LD.B,LD.M
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG,box
from shapely.ops import unary_union,substring,polygonize
from scipy.ndimage import map_coordinates as mc
from scipy.spatial import cKDTree
import net as W
from net import polys,lines,ROAD,KERB,VERGE,WALL,F,C,special,rows,geo,p as PLAN
import town as TW,quarter,base
N=LD.N;L=pickle.load(open('maia/whole/land.pkl','rb'));T=pickle.load(open(os.environ.get('TOWN','maia/whole/town.pkl'),'rb'));HG=L['H'];sm=LD.sm
def H(x,y):
 x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));return mc(HG,[(y.ravel()+8060)/4,(x.ravel()+8060)/4],order=1,mode='nearest').astype(float).reshape(x.shape)
X2=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0]
water=W.water;rail=W.rail;railU=W.railU;V3=lambda x,n,y:(x,y,-n)
# ---------------------------------------------------------------- emitters: every one returns (kind, source, triangles n x 3 x 6)
def six(Tr,col):
 Tr=np.asarray(Tr,float).reshape(-1,3,3);o=np.zeros((len(Tr),3,6));o[:,:,:3]=Tr;o[:,:,3]=col;return o
def flat(bits):
 """Triangles of many polygons, all facing up."""
 tr=sh.get_parts(sh.constrained_delaunay_triangles(bits))
 if not len(tr):return np.zeros((0,3,2))
 c=sh.get_coordinates(tr).reshape(-1,4,2)[:,:3];a=X2(c[:,1]-c[:,0],c[:,2]-c[:,0]);k=abs(a)>1e-4;c=c[k];a=a[k];c[a<0]=c[a<0][:,::-1];return c
def sheet(g,col,src,dy,c=12.,fn=H):
 """A flat shape laid over the ground in squares."""
 out=[]
 for z in polys(g):
  x0,y0,x1,y1=z.bounds
  if x1-x0<c and y1-y0<c and np.floor(x0/c)==np.floor(x1/c)and np.floor(y0/c)==np.floor(y1/c):bits=np.array([z])
  else:
   gx,gy=np.meshgrid(np.arange(np.floor(x0/c),np.ceil(x1/c))*c,np.arange(np.floor(y0/c),np.ceil(y1/c))*c);q=sh.box(gx,gy,gx+c,gy+c).ravel();sh.prepare(z);q=q[sh.intersects(z,q)];inn=sh.contains_properly(z,q);r=sh.get_parts(sh.intersection(z,q[~inn]));bits=np.concatenate([q[inn],r[sh.get_type_id(r)==3]])
  t=flat(bits)
  if len(t):out.append(np.stack([t[...,0],fn(t[...,0],t[...,1])+dy,-t[...,1]],-1))
 return[('ground',src,six(np.concatenate(out),col))]if out else[]
def wall(kind,src,r,top,foot,col):
 a,b=r[:-1],r[1:];ta,tb=top[:-1],top[1:];fa,fb=foot[:-1],foot[1:];A=np.stack([a[:,0],fa,-a[:,1]],-1);B_=np.stack([b[:,0],fb,-b[:,1]],-1);C_=np.stack([b[:,0],tb,-b[:,1]],-1);D=np.stack([a[:,0],ta,-a[:,1]],-1);return(kind,src,six(np.concatenate([np.stack([A,B_,C_],1),np.stack([A,C_,D],1)]),col))
def skirt(g,col,src,dy,down,fn=H,step=12,tile=None,wet=None):
 out=[]
 for z in polys(g):
  for n,r in enumerate([z.exterior,*z.interiors]):
   r=sh.get_coordinates(sh.segmentize(r,step));r=r if sh.is_ccw(sh.linearrings(r))==(n==0)else r[::-1];h=fn(r[:,0],r[:,1])+dy;d=np.full(len(r),float(down))
   if wet is not None:d=np.where(sh.distance(wet,sh.points(r))<.6,5.,d)
   k,s,t=wall('ground',src,r,h,h-d,col)
   if tile is not None:
    a,b=r[:-1],r[1:];e=1e-6;on=np.zeros(len(a),bool)
    for i,v in((0,tile[0]),(1,tile[1]),(0,tile[2]),(1,tile[3])):on|=(abs(a[:,i]-v)<e)&(abs(b[:,i]-v)<e)
    t=t[np.r_[~on,~on]]
   if len(t):out.append((k,s,t))
 return out
def prism(g,lo,hi,col,top,under=False,kinds=('city','distant')):
 g=sh.geometry.polygon.orient(g);r=np.array(g.exterior.coords);n=len(r);l=flat(np.array([g]));w=wall('x','',r,np.full(n,hi),np.full(n,lo),col)[2];P_=[w,six(np.stack([l[...,0],np.full(l.shape[:2],hi),-l[...,1]],-1),top)]
 if under:u=l[:,::-1];P_.append(six(np.stack([u[...,0],np.full(u.shape[:2],lo),-u[...,1]],-1),top))
 t=np.concatenate(P_);return[(k,'b0'if k=='city'else'f0',t)for k in kinds]
ANG=np.linspace(0,2*np.pi,8)[:-1]
def tree(x,y,r,z):
 a=ANG+x%1;ring=lambda l:np.stack([x+np.cos(a)*l[1],np.full(7,l[0]),-(y+np.sin(a)*l[1])],-1);lev=[ring(l)for l in((z+r*.95,r*.55),(z+r*1.5,r),(z+r*2.2,r*.72))];top=np.array([x,z+r*2.6,-y]);bot=np.array([x,z+r*.95,-y]);j=np.roll(np.arange(7),-1);o=[np.stack([np.tile(bot,(7,1)),lev[0][j],lev[0]],1)]
 for l,u in zip(lev,lev[1:]):o+=[np.stack([l,l[j],u[j]],1),np.stack([l,u[j],u],1)]
 o.append(np.stack([lev[2],lev[2][j],np.tile(top,(7,1))],1));b=.16;sq=np.array([(1,1),(-1,1),(-1,-1),(1,-1)])*b;t=[]
 for i in range(4):
  u,w=sq[i],sq[(i+1)%4];q=lambda s,h:(x+s[0],h,-(y+s[1]));t+=[[q(u,z-.3),q(w,z-.3),q(w,z+r)],[q(u,z-.3),q(w,z+r),q(u,z+r)]]
 return[('grove','crown',six(np.concatenate(o),60+(x*7%1>.6))),('grove','wood',six(t,11))]
# ---------------------------------------------------------------- roads: what lies on the ground, what stands on decks
GR=[];DECK=[]
for n,r in enumerate(L['roads']):
 k=r['kind']
 if k=='highway':DECK.append((n,r,0,len(r['s'])-1));continue
 if r['local']:continue
 d=r['deck'];i=0;s=r['s']
 while i<len(d)-1:
  j=i+1
  while j<len(d)-1 and d[j]==d[i]:j+=1
  # a stretch is deck only between two deck stations
  (DECK.append((n,r,i,j if d[j]else j-1))if d[i]and(j if d[j]else j-1)>i else None)
  if not d[i]:GR.append((k,r['name'],substring(r['g'],max(0,s[i-1]if i else 0),s[j])))
  elif j-1==i or not d[j]:GR.append((k,r['name'],substring(r['g'],s[max(i,j-1)],s[j])))
  i=j
HW=[r['g']for r in L['roads']if r['kind']=='highway'];hwU=unary_union(HW)
FR=[l for st,b,l_,e in N['pieces']for l in e]
HILL=[(st[5:],b,e)for st,b,l,e in N['pieces']if st.startswith('hill')]
OH=dict(avenue=12.6,street=9.9,local=5.6)
near=[(k,g)for _,k,g in N['main']if k in OH]
QP={n:max(polys(b.difference(unary_union([g.buffer(OH[k])for k,g in near if g.distance(b)<20]+[l.buffer(5.6)for l in e])).simplify(.3),9),key=lambda q:q.area)for n,b,e in HILL}
PATCH=unary_union([E.P,N['fort']]+list(QP.values()))
RAMP=unary_union([LS(q).buffer(6.5)for q,_,_ in L['ramps']]);LONG=LS([(1282,-1200),(1249,-1760)]).buffer(6.5);OUTOF=unary_union([RAMP,LONG,hwU.buffer(16)]);sh.prepare(OUTOF);OUTOF2=OUTOF.buffer(2);sh.prepare(OUTOF2)
SPEC=[];EXTRA=[] # EXTRA: more ground kinds inside blocks, used by maia/lots
def add(name,g):SPEC.append((name,g,sh.STRtree(g)))
def parts(gs):a=[q for g in gs for q in polys(g)];return np.array(a,dtype=object)
add('road',parts([g.buffer(ROAD[k],cap_style='flat',join_style='round')for k,_,g in GR]+[l.buffer(3.5)for l in FR]+[g.buffer(ROAD['old'])for _,k,g in N['old']if k=='old']))
add('side',parts([l.buffer(r/2,cap_style='square')for t in T['pieces']for w,r,l in t['streets']]))
add('ks',parts([g.buffer(KERB[k],cap_style='flat')for k,_,g in GR]))
add('vg',parts([g.buffer(VERGE[k],cap_style='flat')for k,_,g in GR if k in VERGE]))
add('front',parts([g.buffer(WALL[k],cap_style='flat')for k,_,g in GR if k in VERGE]))
add('sq',parts(N['sq'].values()));add('green',parts(list(N['green'].values())+[t['blocks'][i]for t in T['pieces']for i in t['greens']]))
add('lane',parts([l.buffer(w/2)for t in T['pieces']for w,l in t['lanes']]))
add('ways',parts([l.buffer(2.3)for t in T['pieces']for l in t['passes']]));add('court',parts([g for t in T['pieces']for g in t['courts']]))
soft=('sub','village','garden');hardy=('works','wharf','mill')
for nm,f in(('lawn',lambda s:s in soft),('work',lambda s:s in hardy),('yard',lambda s:s not in soft and s not in hardy)):add(nm,parts([b for t in T['pieces']if f(t['st'])for b in t['blocks']]))
add('piece',parts([b for _,b,*_ in N['pieces']]));add('site',parts(N['site'].values()));add('lone',parts([N['lone']]));add('cyard',parts([N['yard']]));add('track',parts([N['track']]));add('wall',parts([N['wall']]))
add('hwy',parts([g.buffer(15)for g in HW]));add('park',parts([W.LAY['park']]));add('wood',parts([W.LAY['wood'].buffer(22).buffer(-22)]));add('pit',parts([geo(PLAN['pit'])]));add('water',parts([water]));add('patch',parts([PATCH]))
TOWNB=parts([unary_union([N['town'].buffer(25),N['vil'].buffer(10)])]);add('town',TOWNB)
# fields: each country face cut into strips that line up with its roads
def fieldwork(job):
 i,b=job;r=np.random.default_rng(300+i);out=[]
 def cut(q,k):
  if q.area<r.uniform(3.5e4,8e4)or k>11:out.append(q);return
  e=np.array(q.minimum_rotated_rectangle.exterior.coords);u,v=e[1]-e[0],e[2]-e[1]
  if np.hypot(*u)<np.hypot(*v):u,v=v,u
  if np.hypot(*u)<1.6*np.hypot(*v)and r.random()<.35:u,v=v,u
  c=e[:4].mean(0)+u*r.uniform(-.14,.14);d=v/np.hypot(*v);a=r.normal(0,.05);d=np.array([d[0]-d[1]*a,d[1]+d[0]*a]);h=sh.ops.split(q,LS([c-d*2e4,c+d*2e4])).geoms
  if len(h)<2:out.append(q);return
  for z in h:
   if z.area>300:cut(z,k+1)
 th=W.axis(b);b2=sh.affinity.rotate(b,-th,origin=(0,0))
 cut(b2,0);res=[]
 for q in out:
  q=sh.affinity.rotate(q,th,origin=(0,0)).buffer(.02);a=np.array(q.minimum_rotated_rectangle.exterior.coords);m=np.vstack([a[:4],a[:4].mean(0)]);z=H(m[:,0],m[:,1]);s=np.ptp(z)/max(60,np.hypot(*(a[2]-a[0])));res.append((q,int(r.choice([53,54,59,51]))if s>.17 else int(r.choice([40,41,42,44,51,43,39],p=[.2,.1,.22,.2,.16,.07,.05]))))
 return res
def fields():
 edge=box(-8064,-8064,8064,8064);ln=unary_union([edge.exterior]+[r['g']for r in L['roads']if not r['local']and r['kind']!='old']+[LS([np.array(g.coords[0])+(np.array(g.coords[0])-np.array(g.coords[1]))*40,g.coords[0]])for g in rail]+rail+[q.exterior for q in polys(water)]+[sh.affinity.scale(r['g'],1.02,1.02,origin=(0,0))for r in L['roads']if r['kind']in('highway','avenue')and abs(np.array(r['g'].coords)).max()>7900]);cl=N['town']
 return [(i,g)for i,f in enumerate(polygonize(ln))for g in polys(f.difference(unary_union([water,cl])),900)if not water.contains(g.representative_point())]
Q=768
_m=lambda l:sh.multipolygons(l)if l else PG()
_c=lambda g:_m(polys(g,1e-3))if g.geom_type!='Polygon'else g
def UU(gs):return _c(sh.union_all([_c(g)for g in gs],grid_size=.01))if len(gs)else PG()
def II(a,b):return _c(sh.intersection(a,b,grid_size=.01))
def DD(a,b):return _c(sh.difference(a,b,grid_size=.01))
def ground(job):
 x0,y0=job;tb=(x0,y0,x0+Q,y0+Q);bx=box(*tb);big=box(x0-16,y0-16,x0+Q+16,y0+Q+16);out=[];U={}
 for n,g,t in SPEC:
  i=t.query(big,predicate='intersects');U[n]=II(UU(list(g[i])),big)if len(i)else PG()
 A=DD(bx,UU([U['water'],U['patch']]))
 if A.is_empty:return out
 road=UU([U['road'],U['side']]);road=UU([road,DD(road.buffer(4.5).buffer(-4.5),UU([U['lawn'],U['yard'],U['work']]))]);left=[A]
 def take(g):g=_m(polys(II(g,left[0]),.08));left[0]=DD(left[0],g);return g
 town=U['town'];R=take(road);hw=take(U['hwy']);ks=take(U['ks']);kt=II(ks,town);kc=DD(ks,town);out+=sheet(R,27,'asphalt',0)+sheet(kt,5,'parking',0)+sheet(kc,43,'green',0,24)+sheet(hw,45,'soil',0,24)
 lay=[]
 def put(g,c,src):g=take(g);lay.append((g,c,src));return g
 blocks=UU([U['yard'],U['work'],U['lawn']]);put(II(U['vg'],town),43,'green');put(U['sq'],48,'walk');put(U['green'],46,'green');put(U['lane'],26,'walk');put(II(U['ways'],blocks),48,'walk');put(II(U['court'],blocks),43,'green');[put(U[n_],c_,s_)for n_,c_,s_ in EXTRA];put(U['yard'],49,'parking');put(U['work'],52,'parking');put(U['lawn'],38,'green');put(U['site'],49,'parking');put(U['lone'],49,'parking');put(U['cyard'],52,'parking');put(UU([U['piece'],II(U['front'],town)]),4,'walk')
 for g,c,src in lay:out+=sheet(g,c,src,.11)
 out+=skirt(UU([g for g,*_ in lay]),4,'walk',.11,.55,tile=tb,wet=U['water'])
 low=[]
 def soil(g,c,cell=24.):g=take(g);low.append(g);out.extend(sheet(g,c,'soil',0,cell))
 soil(U['wall'],49,12.);soil(U['track'],45);soil(U['park'],46);soil(U['pit'],59);soil(U['wood'],55)
 i=FT_.query(bx,predicate='intersects');by={}
 for j in i:by.setdefault(int(FC[j]),[]).append(FG[j])
 for c,gs in by.items():soil(UU(gs),c)
 soil(left[0],44);out+=skirt(UU([*low,hw,kc]),44,'soil',0,.8,tile=tb,wet=U['water'],step=24);out+=skirt(R,27,'asphalt',0,.5,tile=tb,wet=U['water'],step=24)
 return merge(out)
def merge(o):
 d={}
 for k,s,t in o:d.setdefault((k,s),[]).append(t.astype('<f4'))
 return[(k,s,np.concatenate(t))for(k,s),t in d.items()]
# ---------------------------------------------------------------- buildings
COL=dict(old=([31,34,32,35],[.55,.15,.15,.15]),exch=([33,32,35,37,31],[.3,.25,.2,.1,.15]),quay=([34,31,32,33],[.35,.3,.2,.15]),hotel=([35,32,31,33],[.4,.25,.2,.15]),south=([31,32,34,35],[.5,.2,.2,.1]),works=([34,30,31,33],[.55,.2,.1,.15]),mill=([34,31,32,33],[.45,.25,.2,.1]),garden=([31,35,34,32],[.6,.15,.15,.1]),wharf=([34,33,32,30],[.4,.25,.2,.15]),estate=([33,31,35,37],[.35,.3,.2,.15]),sub=([31,34,35,32],[.7,.12,.1,.08]),village=([31,36,34,35],[.6,.15,.15,.1]))
def boxes(hs,passes,seed):
 hs=[h for h in hs if not OUTOF.intersects(h['p'])and not any(SPEC[1][1][j].intersection(h['p']).area>1 for j in SPEC[1][2].query(h['p'],predicate='intersects'))];R=np.random.default_rng(seed);out=[];WY=[l.buffer(2.3)for l in passes];WT=sh.STRtree(WY);drop=[]
 for h in hs:
  p_=h['p'];e=sh.get_coordinates(sh.segmentize(p_.exterior,5))[:-1];z=H(e[:,0],e[:,1]);d=np.hypot(*(e-np.array(h['f'])).T);front=z[d<max(7,d.min()+3)].max()+.15;foot=z.min()-.8;top=front+h['h'];c=int(R.choice(COL[h['z']][0],p=COL[h['z']][1]));drop.append(front-foot);cut=[WY[j]for j in WT.query(p_,predicate='intersects')]if WY else[];q=unary_union(cut).intersection(p_)if cut else PG();thin=True
  if q.area>3:
   r=sh.get_coordinates(q.minimum_rotated_rectangle);thin=len(r)<4 or min(np.hypot(*(r[1]-r[0])),np.hypot(*(r[2]-r[1])))<1.8
  if not thin:
   a=sh.get_coordinates(sh.segmentize(q,2));clear=min(top-1.5,H(a[:,0],a[:,1]).max()+4.4);out+=[(k,foot,clear,c,0)for k in polys(p_.difference(unary_union(cut)),1)]+[(p_,clear,top,c,1)]
  elif front-foot>2.1 and top-front>1:out+=[(p_.buffer(.06,join_style='mitre'),foot,front,10,0),(p_,front,top,c,0)]
  else:out.append((p_,foot,top,c,0))
  if'tiers'in h:
   lo=top
   for n_,(s,u)in enumerate(h['tiers']):out.append((s,lo,front+u,(33 if n_<len(h['tiers'])-1 else 13)if'shaft'in h else c,0));lo=front+u
  elif'shaft'in h:s=h['shaft'];t=front+h['top'];out+=[(s,top,t-5,33 if R.random()<.7 else 13,0),(s.buffer(-2.2,join_style='mitre'),t-5,t,13,0)]
 return out,drop
def gable(g,T_,col):
 """A pitched roof on a four cornered house."""
 e=np.array(sh.geometry.polygon.orient(g).exterior.coords)[:-1];l=np.hypot(*(np.roll(e,-1,0)-e).T);e=e if l[0]+l[2]>=l[1]+l[3]else np.roll(e,-1,0);a,b,c,d=e;m1,m2=(b+c)/2,(d+a)/2;z=T_+min(l.min()*.34,2.6);return six([[V3(*a,T_),V3(*b,T_),V3(*m1,z)],[V3(*a,T_),V3(*m1,z),V3(*m2,z)],[V3(*c,T_),V3(*d,T_),V3(*m2,z)],[V3(*c,T_),V3(*m2,z),V3(*m1,z)],[V3(*b,T_),V3(*c,T_),V3(*m1,z)],[V3(*d,T_),V3(*a,T_),V3(*m2,z)]],col)
def building(i):
 t=T['pieces'][i]if i>=0 else dict(st='village',houses=T['farms'],passes=[],streets=[],lanes=[],greens=[],blocks=[],courts=[],b=PG());R=np.random.default_rng(900+i);bx,drop=boxes(t['houses'],t['passes'],60+i);out=[]
 soft_=t['st']in('sub','village')
 for p_,lo,hi,c,u in bx:
  for z in polys(p_):
   o=prism(z,lo,hi,c,c,bool(u))
   if soft_ and c!=10 and len(z.exterior.coords)==5 and z.area<230 and R.random()<.75:g=gable(z,hi,32 if R.random()<.5 else 35);o+=[('city','b0',g),('distant','f0',g)]
   out+=o
 # trees: rows on the side streets, gardens, greens and courts
 tr=[];solid=sh.STRtree([h['p']for h in t['houses']]);stop=unary_union([l.buffer(r/2+.9)for w,r,l in t['streets']]+[l.buffer(w/2+.6)for w,l in t['lanes']]+[l.buffer(3)for l in t['passes']]+[g.buffer(KERB[k]+.5)for k,_,g in NEARG(t['b'])]+[sh.intersection(OUTOF2,box(*t['b'].buffer(5).bounds))if not t['b'].is_empty else PG()]);sh.prepare(stop)
 def ok(q,r=1.9):return not stop.contains(Pt(q))and not len(solid.query(Pt(q).buffer(r),predicate='intersects'))
 if t['st']not in('old','works','sub','village'):
  for w,r,l in t['streets']:
   for s in np.arange(9,l.length-6,27):
    a=np.array(l.interpolate(s).coords[0]);b=np.array(l.interpolate(s+1).coords[0])-a;nn=np.array([-b[1],b[0]])
    for o in(1,-1):
     q=a+nn*o*(r/2+2.4)
     if ok(q,1.5):tr.append((*q,R.uniform(1.8,2.3)))
 for n in t['greens']:
  b=t['blocks'][n];x0,y0,x1,y1=b.bounds;sh.prepare(b)
  for _ in range(int(b.area/130)):
   q=(R.uniform(x0,x1),R.uniform(y0,y1))
   if b.buffer(-3).contains(Pt(q)):tr.append((*q,R.uniform(2.4,3.8)))
 if t['st']in('sub','village','garden'):
  for b in t['blocks']:
   x0,y0,x1,y1=b.bounds
   for _ in range(int(b.area/(700 if t['st']=='garden'else 900))):
    q=(R.uniform(x0,x1),R.uniform(y0,y1))
    if b.contains(Pt(q))and ok(q,2.6):tr.append((*q,R.uniform(1.9,3.2)))
 for c in t['courts']:
  if c.area>150:q=c.representative_point();tr.append((q.x,q.y,R.uniform(1.8,2.5)))
 if tr:
  a=np.array(tr);z=H(a[:,0],a[:,1])
  for q,h in zip(tr,z):out+=tree(*q,h)
 return bins(out),(len(bx),len(tr),max(drop,default=0),sum(d>3.9 for d in drop))
GT=sh.STRtree([g for *_,g in GR])
def NEARG(b):return[GR[j]for j in GT.query(b.buffer(20),predicate='intersects')]if not b.is_empty else[]
SIZE=dict(near=100,city=400,distant=400,grove=800,ground=Q,solid=800)
def bins(o):
 """Sort triangles into map squares. A solid thing goes whole into the square of its middle."""
 d={}
 for k,s,t in o:
  q=SIZE[k];
  if k in('city','distant','near'):c=t[:,:,[0,2]].mean((0,1));i=int((c[0]+8064)//q)*100+int((-c[1]+8064)//q);d.setdefault((k,i,s),[]).append(t.astype('<f4'));continue
  c=t[:,:,[0,2]].mean(1)if k!='grove'else np.tile(t[:,:,[0,2]].mean((0,1)),(len(t),1));i=((c[:,0]+8064)//q).astype(int)*100+((-c[:,1]+8064)//q).astype(int)
  for j in np.unique(i):d.setdefault((k,int(j),s),[]).append(t[i==j].astype('<f4'))
 return{k:np.concatenate(v)for k,v in d.items()}
# ---------------------------------------------------------------- decks, highways, ramps
JOIN=[r['g'].coords[e]for r in L['roads']if not r['local']and r['kind']!='highway'for e in(0,-1)]+[tuple(q[i])for q,_,_ in L['ramps']for i in(0,-1)]+[HW_.coords[e]for HW_ in HW for e in(0,-1)]
JT=cKDTree(np.array([c[:2]for c in JOIN]));CROSS=sh.STRtree([g.buffer(ROAD[k]+2)for k,_,g in GR]+[r['g'].buffer(5)for r in L['roads']if r['local']]+[railU.buffer(5)])
def ribbon(q,h,half,name,col,th,rails,piers,along=0.,mark=0,own=None):
 u=np.gradient(q,axis=0);u/=np.maximum(np.hypot(*u.T),1e-6)[:,None];n=np.c_[-u[:,1],u[:,0]];l,r=q+n*half,q-n*half;s=along+np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];up=lambda a,z:np.c_[a[:,0],z,-a[:,1]];o=[]
 def strip(a,b,ya=0,yb=0,c=col,src='under'+name):
  v=lambda p_,y:np.c_[p_,np.full(len(p_),float(c)),np.full(len(p_),float(y)),s];A,B_=v(a,ya),v(b,yb);o.append(('solid',src,np.concatenate([np.stack([A[:-1],B_[:-1],B_[1:]],1),np.stack([A[:-1],B_[1:],A[1:]],1)])))
 L_,R_=up(l,h),up(r,h);strip(L_,R_,half*mark,-half*mark,col,name);Ld,Rd=up(l,h-th),up(r,h-th);strip(Ld,L_,c=10);strip(R_,Rd,c=10);strip(Rd,Ld,c=10)
 for i,d in((0,1),(-1,-1)): # closed ends
  a=[R_[i],L_[i],Ld[i],Rd[i]][::d];o.append(('solid','under'+name,six([[a[0],a[1],a[2]],[a[0],a[2],a[3]]],10)))
 if rails is not None:
  for sd,e in((1,l),(-1,r)):
   i_=e-n*sd*.35;k=rails[0 if sd==1 else 1]
   for a in np.flatnonzero(k[:-1]&k[1:]):
    z=slice(a,a+2);P0,P1,P2,P3=up(e[z],h[z]),up(e[z],h[z]+.95),up(i_[z],h[z]+.95),up(i_[z],h[z]-.02)
    for f,g in(((P0,P1),(P1,P2),(P2,P3))if sd==1 else((P1,P0),(P2,P1),(P3,P2))):o.append(('solid','under'+name,six([[f[0],g[0],g[1]],[f[0],g[1],f[1]]],57)))
 if piers:
  for d in np.arange(16,s[-1]-along-10,32):
   c=np.array([np.interp(d,s-along,q[:,i])for i in(0,1)]);hh=np.interp(d,s-along,h);j=int(np.clip(np.searchsorted(s-along,d),1,len(q)-1));uu,nn=u[j],n[j];g=float(H([c[0]],[c[1]])[0])
   if hh-g<3.2 or len(CROSS.query(Pt(c).buffer(2.5),predicate='intersects'))or any(RP[x_,4]!=own and np.hypot(*(RP[x_,:2]-c))<RP[x_,3]+(9 if half>=8 else 3)and RP[x_,2]<hh-2 for x_ in RT_.query_ball_point(c,24)):continue
   for off in((0,)if half<8 else(-half*.5,half*.5)):b=PG([c+nn*off+uu*i*.8+nn*j_*1.3 for i,j_ in((-1,-1),(1,-1),(1,1),(-1,1))]);o.append(('solid','under'+name,prism(b,min(g,hh-4)-2.5,hh-th+.05,57,57,kinds=('city',))[0][2]))
 return o
RP=[]
for n,r_ in enumerate(L['roads']):
 d=np.arange(0,r_['g'].length,4.);c=sh.get_coordinates(sh.line_interpolate_point(r_['g'],d));RP.append(np.c_[c,np.interp(d,r_['s'],r_['h']),np.full(len(d),(6 if r_['local']else 4)if r_['kind']not in ROAD or r_['local']else 13 if r_['kind']=='highway'else ROAD[r_['kind']]),np.full(len(d),n)])
for m,(q,h,_)in enumerate(L['ramps']):
 l=LS(q);s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];d=np.arange(0,l.length,4.);RP.append(np.c_[sh.get_coordinates(sh.line_interpolate_point(l,d)),np.interp(d,s,h),np.full(len(d),4.),np.full(len(d),-1-m)])
RP=np.vstack(RP);RT_=cKDTree(RP[:,:2])
def clear_(e,h,own,pad=0):
 """True where no other road crosses this spot at the same level."""
 o=np.ones(len(e),bool)
 for i,near_ in enumerate(RT_.query_ball_point(e,18)):
  q=RP[near_];o[i]=not((q[:,4]!=own)&(np.hypot(*(q[:,:2]-e[i]).T)<q[:,3]+2.5+pad)&(abs(q[:,2]-h[i])<3)).any()
 return o
def decks():
 o=[];ng=0
 rp=cKDTree(np.vstack([q for q,_,_ in L['ramps']]+[np.zeros((1,2))+1e7]))
 for m,(n,r,i,j)in enumerate(DECK):
  s,h,d=r['s'],r['h'],r['deck'];hw=r['kind']=='highway';a=np.arange(max(0,i-2),min(len(s)-1,j+2)+1);a=a[np.r_[True,np.diff(s[a])>.6]]
  e_=min(len(s)-1,j+2)
  if a[-1]!=e_:a[-1]=e_
  if len(a)<2:continue
  q=sh.get_coordinates(sh.line_interpolate_point(r['g'],s[a]));half=13 if hw else dict(avenue=12.75,street=9.25,hill=5.2)[r['kind']]
  if r['kind']=='old':continue
  u=np.gradient(q,axis=0);u/=np.hypot(*u.T)[:,None];nn=np.c_[-u[:,1],u[:,0]];keep=[]
  for sd in(1,-1):
   e=q+nn*half*sd;k=np.ones(len(a),bool)
   k&=d[a]
   k&=(JT.query(e)[0]>(30 if hw else 9));k&=rp.query(e)[0]>6.5;k&=clear_(e,h[a],n);keep.append(k)
  z=h[a]+.02;k=a<i;z[k]-=np.where(a[k]==i-1,.17,.75);k=a>j;z[k]-=np.where(a[k]==j+1,.17,.75);o+=ribbon(q,z,half,'motor%d'%(100+m),12 if hw else 27,1.1 if d[a].any()else .6,keep,True,0,1 if hw else 0,n)
 for m,(q,h,_)in enumerate(L['ramps']):
  f=np.ones(len(q),bool);g=H(*q.T);f=(h-g>1.2)&clear_(q,h,-1-m,4)&(np.arange(len(q))*8>75)&(np.arange(len(q))<len(q)-3);z=h-.02;z[-1]-=.16;z[-2]-=.04;o+=ribbon(q,z,4.,'ramp%d'%(300+m),13,.7,[f,f],True,own=-1-m)
 return o
def long_bridge():
 """The foot and cycle bridge over the station tracks."""
 A=LS([(1282,-1200),(1249,-1760)]);rS=A.project(A.intersection(railU));cs=[]
 for r in L['roads']:
  x=A.intersection(r['g'])
  if not x.is_empty:cs+=[A.project(Pt(c))for c in sh.get_coordinates(x)]
 a=max([s for s in cs if s<rS-60],default=rS-200)+12;b=min([s for s in cs if s>rS+60],default=rS+200)-12;s=np.arange(a,b+4,6.);q=sh.get_coordinates(sh.line_interpolate_point(A,s));top=float(L['railh'][1][cKDTree(L['railh'][0]).query(A.interpolate(rS).coords[0])[1]])+6.7;h0,h1=H(*q[0])+.12,H(*q[-1])+.12
 h=np.interp(s,[a,rS-16,rS+16,s[-1]],[h0,top,top,h1]);k=np.array([h[max(0,i-min(i,3,len(h)-1-i)):i+min(i,3,len(h)-1-i)+1].mean()for i in range(len(h))]);f=np.ones(len(s),bool);print('long bridge',round(s[-1]-a),'m grade %.0f%% %.0f%%'%((top-h0)/(rS-16-a)*100,(top-h1)/(s[-1]-rS-16)*100));return ribbon(q,k,4.5,'motor900',48,1.,[f,f],True),q
def piers():
 o=[]
 for g in rail:
  for s in np.arange(10,g.length,30):
   c=np.array(g.interpolate(s).coords[0]);e=np.array(g.interpolate(min(s+2,g.length)).coords[0])-c
   if np.hypot(*e)<.1:continue
   z=float(H(*c));t=float(L['railh'][1][cKDTree_.query(c)[1]])
   if t-z<2.6 or PIER_OFF.contains(Pt(c))or N['yard'].contains(Pt(c)):continue
   u=e/np.hypot(*e);n=np.array([-u[1],u[0]]);b=PG([c+u*i*1.+n*j*3 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]);o.append(('solid','under900',prism(b,z-3,t-1.05,57,57,kinds=('city',))[0][2]))
 return o
cKDTree_=cKDTree(L['railh'][0]);PIER_OFF=unary_union([r['g'].buffer(ROAD[r['kind']]+3)for r in L['roads']if r['g'].distance(railU)<5]);sh.prepare(PIER_OFF)
# ---------------------------------------------------------------- the first piece and the hill quarters
def fixer(P):
 r=np.vstack([sh.get_coordinates(sh.segmentize(x,3))for x in[P.exterior,*P.interiors]]);KT=cKDTree(r);dz=H(*r.T)-base.street(*r.T)
 def fix(P_,X,Y):
  d=sh.distance(P.boundary,sh.points(X,Y));o=np.zeros(X.shape);k=d<40;q=np.c_[X[k],Y[k]];D,i=KT.query(q,k=6);w=1/(D+.3)**2;o[k]=(dz[i]*w).sum(1)/w.sum(1)*(1-sm(d[k]/40));return o
 return fix
def first():
 g=E.Ground(fixer(E.P));SF=E.surfaces(g);BX,DOME,INFO=E.blocks(g);o=[]
 for s,col,src,dy,kerb in SF['parts']:o+=sheet(s,col,src,dy,6.,g.H);o+=skirt(s,col,src,dy,kerb,g.H,6)if kerb else[]
 for z,f,col,k in E.court(g):o+=sheet(z,col,'walk',0,6.,f)+skirt(z,col,'walk',0,k,f,6)
 o+=skirt(E.P,27,'asphalt',0,1.5,g.H,3)
 for p_,lo,hi,col,u in BX:
  for z in polys(p_):o+=prism(z,lo,hi,col,col,bool(u))
 x,y,z,r,rise=DOME;a=np.linspace(0,2*np.pi,25);lev=[(z,r),(z+2.5,r)]+[(z+2.5+rise*np.sin(t),r*np.cos(t))for t in np.linspace(.3,np.pi/2,6)];T_=[]
 for(h0,r0),(h1,r1)in zip(lev,lev[1:]):
  for i in range(24):
   f=lambda j,h,r_:V3(x+np.cos(a[j])*r_,y+np.sin(a[j])*r_,h);T_.append([f(i,h0,r0),f(i+1,h0,r0),f(i+1,h1,r1)])
   if r1>.01:T_.append([f(i,h0,r0),f(i+1,h1,r1),f(i,h1,r1)])
 o+=[('city','b0',six(T_,47)),('distant','f0',six(T_,47))]
 for x,y,r in E.trees(g,SF['road'],BX):o+=tree(x,y,r,E.L2 if E.COURT.contains(Pt(x,y))else float(g.H([x],[y])[0]))
 return bins(o),('first piece',len(BX))
CL={'North Steps':('villa',5),'Lantern Market':('market',8)}
def hill(n):
 P=QP[n];kind,seed=CL[n];quarter.choose=lambda c,r:(P,P,np.array([],int),[]);quarter.FIX=fixer(P)
 x0,y0,x1,y1=P.bounds
 if n=='North Steps':main=[(1322,y0-15),(1318,2060),(1340,2115),(1318,2165),(1332,2215),(1300,2262),(1310,2305),(1272,2345),(1262,2395),(1240,2425),(1236,y1+15)];main=[q for i,q in enumerate(main)if i in(0,len(main)-1)or y0+25<q[1]<y1-25]
 else:main=[(735,-1098),(800,-1082),(850,-1108),(900,-1112),(935,-1085),(985,-1075),(1030,-1035),(1085,-1022),(1135,-985),(1180,-990),(1240,-965),(1300,-975),(1385,-958),(1480,-960)];main=[(x0-15,-1098)]+[q for q in main if x0+25<q[0]<x1-25]+[(x1+15,-962)]
 q=quarter.Quarter(n,(0,0),0,kind,[(0,0)],main,seed);R=np.random.default_rng(4);o=[];lots=sh.union_all([sh.make_valid(l)for l in q.lots]).intersection(P);gar=sh.union_all(q.gardens).intersection(lots)if q.gardens else PG()
 o+=sheet(P.difference(lots),27,'asphalt',0,6.,q.H)+sheet(lots.difference(gar),5,'parking',.11,6.,q.H)+skirt(lots.difference(gar),5,'parking',.11,.6,q.H,6)+sheet(gar,6,'green',.13,6.,q.H)+skirt(P,27,'asphalt',0,1.5,q.H,6)
 for h in q.houses:
  g=sh.geometry.polygon.orient(h['p']);b=h['base'];T_=b+h['h']
  if b-h['foot']>1.3:o+=prism(g.buffer(.06,join_style='mitre'),h['foot'],b,10,10)
  o+=prism(g,b if b-h['foot']>1.3 else h['foot'],T_,h['col'],h['col'])
  if h['gable']and len(g.exterior.coords)==5:r=gable(g,T_,h['col']);o+=[('city','b0',r),('distant','f0',r)]
  elif h['hut']:
   e=np.array(g.exterior.coords)[:-1];c=e.mean(0);w=PG([c+h['a']*x+h['c']*y for x,y in((-1.7,-3),(1.7,-3),(1.7,.6),(-1.7,.6))]).intersection(g.buffer(-1.1,join_style='mitre'))
   if w.geom_type=='Polygon'and w.area>5:o+=prism(w,T_,T_+2.5,h['col'],10,kinds=('city',))
 for x,y,r in q.trees:o+=tree(x,y,r*.85,float(q.H([x],[y])[0]))
 ln=q.bend(q.main);return bins(o),(n,len(q.houses),np.round(ln.coords,1)[::4].tolist())
# ---------------------------------------------------------------- rows along the main roads, landmarks
def rows_():
 R=np.random.default_rng(9);o=[];k=0;town=TOWNB;TT=sh.STRtree(town);allb=[h['p']for t in T['pieces']for h in t['houses']];BT=sh.STRtree(allb);RT=sh.STRtree(SPEC[0][1]);RS=sh.STRtree(SPEC[1][1]);LA=sh.STRtree(SPEC[7][1]);hz=OUTOF2;sp_=sh.STRtree(F[special]);pt=sh.STRtree(polys(PATCH));tr=sh.STRtree(polys(N['track']));sq=sh.STRtree(SPEC[5][1])
 for kd,_,g in GR:
  if kd not in('avenue','street'):continue
  gap=17;s=np.arange(gap/2,g.length-3,gap);a=sh.get_coordinates(sh.line_interpolate_point(g,s));b=sh.get_coordinates(sh.line_interpolate_point(g,s+1))-a
  for o_ in(1,-1):
   for q in a+np.c_[-b[:,1],b[:,0]]*o_*(14.4 if kd=='avenue'else 10.9):
    P_=Pt(q);c=P_.buffer(1.6)
    if not len(TT.query(P_,predicate='intersects'))and(R.random()<.72):continue
    if any(len(t_.query(c,predicate='intersects'))for t_ in(RT,RS,BT,LA,sp_,pt,tr,sq))or hz.contains(P_)or water.distance(P_)<4:continue
    o+=tree(*q,2.8*R.uniform(.85,1.1),float(H(*q)));k+=1
 for g,n in((N['green']['BELV'],14),(N['green']['FAIR'],28)):
  x0,y0,x1,y1=g.bounds;c=g.centroid;put=[];G=g.buffer(-4)
  for _ in range(500):
   q=(R.uniform(x0,x1),R.uniform(y0,y1))
   if G.contains(Pt(q))and np.hypot(q[0]-c.x,q[1]-c.y)>n and all(np.hypot(q[0]-i,q[1]-j)>8 for i,j in put):put.append(q);o+=tree(*q,R.uniform(2.5,3.6),float(H(*q)))
 e=np.array([(771,-1206),(893,-1219),(884,-1296),(762,-1284)],float)
 for i in(.14,.24,.76,.86):
  for j in(.18,.34,.5,.66,.82):
   q=e[0]+(e[1]-e[0])*i+(e[3]-e[0])*j
   if N['sq']['STATION'].buffer(-2).contains(Pt(q)):o+=tree(*q,2.8,float(H(*q)))
 h=lambda x,y:float(H(x,y));bo=lambda x,y,w,d,a=0:sh.affinity.rotate(box(x-w/2,y-d/2,x+w/2,y+d/2),a);out=[];c=N['green']['FAIR'].centroid;z=h(c.x,c.y);ring=c.buffer(23).difference(c.buffer(13));gates=unary_union([LS([(c.x-30*np.cos(t),c.y-30*np.sin(t)),(c.x+30*np.cos(t),c.y+30*np.sin(t))]).buffer(3)for t in np.radians([-7,83])])
 out+=[(q,z-1.5,z+5,58,0)for q in polys(ring.difference(gates))];out+=[(q,z+5,z+10,47,1)for a in(0,180)for q in polys(ring.intersection(sh.affinity.rotate(box(c.x,c.y-40,c.x+40,c.y+40),a,origin=c)))]
 x,y=1818,106;z=h(x,y);u=np.array([np.cos(np.radians(52)),np.sin(np.radians(52))]);out+=[(bo(x,y,7,7,-38),z-1,z+22,57,0),(bo(x,y,9,9,-38),z+22,z+28,47,1),(LS([(x-u[0]*9,y-u[1]*9),(x+u[0]*27,y+u[1]*27)]).buffer(1.3,cap_style='flat'),z+28,z+30.4,11,1)]
 x,y=2158,-842;z=h(x,y);out+=[(Pt(x,y).buffer(3.2,quad_segs=4),z-1,z+20,57,0),(Pt(x,y).buffer(6.5,quad_segs=4),z+20,z+21,10,1),(Pt(x,y).buffer(5,quad_segs=4),z+23.6,z+24.4,47,1),(Pt(x,y).buffer(2.2,quad_segs=4),z+21,z+23.6,58,0)]
 c=N['sq']['CORN'].centroid;z=max(h(c.x+i*17,c.y+j*13)for i in(-1,1)for j in(-1,1));out+=[(bo(c.x+i*15,c.y+j*11,1,1),z-3,z+6,57,0)for i in(-1,-.33,.33,1)for j in(-1,1)]+[(bo(c.x,c.y,36,28),z+6,z+7,47,1),(bo(c.x,c.y,20,12),z+7,z+9.5,58,0)]
 for p_,lo,hi,c_,u_ in out:
  for z in polys(p_):o+=prism(z,lo,hi,c_,c_,bool(u_))
 return bins(o),('avenue trees',k)
# ---------------------------------------------------------------- what stays from the old map
def tiles(g,b=(-8200,-8200,8184,8184)):
 """Cut a huge shape into small squares so that looking things up in it is quick."""
 if g.is_empty:return[]
 if b[2]-b[0]<=256 or sh.get_num_coordinates(g)<40:return polys(g)
 x,y=(b[0]+b[2])/2,(b[1]+b[3])/2;o=[]
 for q in((b[0],b[1],x,y),(x,b[1],b[2],y),(b[0],y,x,b[3]),(x,y,b[2],b[3])):o+=tiles(sh.make_valid(sh.clip_by_rect(g,*q)),q)
 return o
def old():
 raw=gzip.open('maia/preview79/world.bin.gz','rb').read();n=struct.unpack_from('<I',raw)[0];W_=json.loads(raw[4:4+n]);pos=(7+n)&~3;o=[];byg={};b0=np.zeros(len(rows));inw=sh.contains(N['wall'],C);keep=(special|inw)&~np.array([r.get('name')=='Exchange'for r in rows]);cnt={};sd_=SPEC[1][2];blk=np.array([keep[i]and not inw[i]and any(F[i].intersection(SPEC[1][1][j]).area>2 for j in sd_.query(F[i],predicate='intersects'))for i in range(len(rows))]);print('old buildings in a new street, left out:',[rows[i].get('name')for i in np.flatnonzero(blk)],flush=True);keep&=~blk
 for r in W_['buildings']:byg.setdefault(r[1],[]).append(r);b0[r[0]]=r[4]
 drs=np.array([r['door']for r in rows])*1000;front=H(*drs.T)+.15;low=np.zeros(len(rows))
 for i in np.flatnonzero(keep):e=sh.get_coordinates(sh.segmentize(F[i].exterior if F[i].geom_type=='Polygon'else sh.convex_hull(F[i]).exterior,4));low[i]=H(*e.T).min()-.7;front[i]=max(front[i],0)
 fix=np.array([r.get('name')=='Spur fort'for r in rows]);sh_=np.where(fix,0,front-b0);big=[];off=unary_union([PATCH.buffer(3),hwU.buffer(20),N['track'].buffer(1),RAMP.buffer(2)]+[g.buffer(2.5)for g in SPEC[1][1]]+[r['g'].buffer(KERB[r['kind']]+2.5)for r in L['roads']if not r['local']and r['kind']in KERB and r['kind']!='highway']);tn=unary_union([N['town'].buffer(-12).difference(W.LAY['park']),N['vil']]+[h['p'].buffer(3)for h in T['farms']]);bad=sh.STRtree(tiles(unary_union([off,tn])))
 from scipy.sparse.csgraph import connected_components as cc;import scipy.sparse as sp
 for name,nv,ni,rg in W_['meshes']:
  v=np.frombuffer(raw,'<f4',nv*6,pos).reshape(-1,6).astype(float);pos+=nv*24;t=np.frombuffer(raw,'<u4',ni,pos).astype(np.int64);pos+=ni*4;k=name.split('_')[0]
  if k in('rim','access'):o.append((name,rg,v[t].reshape(-1,3,6)));continue
  s=0
  for a,q in rg:
   X=v[t[s*3:(s+q)*3]].reshape(-1,3,6)
   if k=='city':
    for r in byg.get(a+'_'+name.split('_')[1],[]):
     if keep[r[0]]:
      Y=X[r[2]:r[2]+r[3]].copy();i=r[0];l=Y[:,:,1]<=r[4]+.6;Y[:,:,1]+=sh_[i]
      if not fix[i]:Y[:,:,1]=np.where(l,np.minimum(Y[:,:,1],low[i]),Y[:,:,1])
      big+=[('city','b0',Y),('distant','f0',Y)]
   elif k=='solid'and(a.startswith('rail')or a.startswith('underrail')):big.append(('solid',a,X))
   elif k=='ground':
    if a=='water':big.append(('ground',a,X))
    else:
     f=N['fort'];tri=sh.polygons(X[:,:,[0,2]]*[1,-1]);hit=np.flatnonzero(sh.intersects(f,tri))
     for i in hit:
      A_=np.c_[X[i][:,0],-X[i][:,2],np.ones(3)]
      if abs(np.linalg.det(A_))<1e-6:big.append(('ground',a,X[i:i+1]));continue
      if f.contains(tri[i]):big.append(('ground',a,X[i:i+1]));continue
      K=np.linalg.solve(A_,X[i]);d=polys(tri[i].intersection(f),1e-4)
      if d:
       c=flat(np.array(d));upw=np.cross(X[i][1,:3]-X[i][0,:3],X[i][2,:3]-X[i][0,:3])[1]>0;c=c if upw else c[:,::-1];Z=np.concatenate([c,np.ones(c.shape[:2]+(1,))],-1)@K;Z[:,:,3]=X[i][0,3];big.append(('ground',a,Z))
   elif k=='grove':
    u,inv=np.unique(np.round(X[:,:,:3].reshape(-1,3),2),axis=0,return_inverse=True);inv=inv.reshape(-1,3);m=len(u);g=sp.coo_matrix((np.ones(2*len(inv)),(np.r_[inv[:,0],inv[:,0]],np.r_[inv[:,1],inv[:,2]])),(m,m));nc,lab=cc(g,directed=False);lt=lab[inv[:,0]];c=X[:,:,[0,2]].mean(1);w=np.bincount(lt,minlength=nc);cx=np.bincount(lt,c[:,0],nc)/np.maximum(w,1);cy=-np.bincount(lt,c[:,1],nc)/np.maximum(w,1);ok=np.ones(nc,bool)
    if a not in('stone','gate'):ok[np.unique(bad.query((sh.buffer(sh.points(cx,cy),3.5)if a in('crown','copse')else sh.points(cx,cy)),predicate='intersects')[0])]=False
    if a=='wood'and(X[:,0,3]==55).any():
     big_=X[:,0,3]==55;tp=sh.polygons(X[:,:,[0,2]]*[1,-1]);hit_=np.zeros(len(X),bool);ix=np.flatnonzero(big_);hit_[ix[np.unique(bad.query(tp[ix],predicate='intersects')[0])]]=True;v_=X[:,:,[0,2]].mean(1)
     live=ok[lt]|big_;live&=~hit_
     ed=np.sort(np.concatenate([inv[ix][:,[j,(j+1)%3]]for j in range(3)]),1);own_=np.tile(np.arange(len(ix)),3);jj=np.repeat(np.arange(3),len(ix));od=np.lexsort((ed[:,1],ed[:,0]));e2=ed[od];same=np.flatnonzero((e2[1:]==e2[:-1]).all(1));u_,w2=od[same],od[same+1];la,lb=live[ix[own_[u_]]],live[ix[own_[w2]]];c2=np.where(la,u_,w2)[la!=lb]
     wl=[(X[ix[own_[c]],jj[c]],X[ix[own_[c]],(jj[c]+1)%3])for c in c2];wl=[(A_,B_)for A_,B_ in wl if np.hypot(A_[0]-B_[0],A_[2]-B_[2])>.05]
     def nz(P):return float(H(P[0],-P[2])-mc(M[0],[[(-P[2]+8050)/23],[(P[0]+8050)/23]],order=1,mode='nearest')[0])
     Y=X[live].copy();c_=Y[:,:,[0,2]].reshape(-1,2);Y[:,:,1]+=(H(c_[:,0],-c_[:,1])-mc(M[0],[(-c_[:,1]+8050)/23,(c_[:,0]+8050)/23],order=1,mode='nearest')).reshape(-1,3)
     w_=[]
     for A_,B_ in wl:
      A_,B_=A_.copy(),B_.copy();A_[1]+=nz(A_);B_[1]+=nz(B_);a0,b0_=A_.copy(),B_.copy();a0[1]=min(A_[1],float(H(A_[0],-A_[2]))-.8);b0_[1]=min(B_[1],float(H(B_[0],-B_[2]))-.8);w_+=[np.stack([B_,A_,a0]),np.stack([B_,a0,b0_])]
     if w_:Y=np.concatenate([Y,np.array(w_)])
     cnt['walls']=cnt.get('walls',0)+len(w_);cc_=Y[:,:,[0,2]].mean(1);j=((cc_[:,0]+8064)//800).astype(int)*100+((-cc_[:,1]+8064)//800).astype(int)
     for z in np.unique(j):big.append(('G',(int(z),a),Y[j==z]))
     s+=q;continue
    dz=H(cx,cy)-mc(M[0],[(cy+8050)/23,(cx+8050)/23],order=1,mode='nearest');Y=X[ok[lt]].copy();Y[:,:,1]+=dz[lt[ok[lt]]][:,None];cnt[a]=cnt.get(a,0)+len(Y)
    if len(Y):
     j=((Y[:,0,0]+8064)//800).astype(int)*100+((-Y[:,0,2]+8064)//800).astype(int);j=(cx[lt[ok[lt]]]+8064)//800*100+(cy[lt[ok[lt]]]+8064)//800
     for z in np.unique(j):big.append(('G',(int(z),a),Y[j==z]))
   s+=q
 G_={}
 for q in[q for q in big if q[0]=='G']:G_.setdefault(('grove',q[1][0],q[1][1]),[]).append(q[2].astype('<f4'))
 d=bins([q for q in big if q[0]!='G'])
 for k,v in G_.items():d[k]=np.concatenate(v)
 W_['meshes']=[];return d,o,W_,cnt
def pack(job):
 name,rg,t=job;t=np.array(t);a=t[:,:,3]==27;t[a,3]=24;t[a,4]=50;t=np.ascontiguousarray(t.astype('<f4')).reshape(-1,6);u,inv=np.unique(t.view('V24').ravel(),return_inverse=True);return name,rg,len(u),len(t),u.tobytes(),inv.astype('<u4').ravel().tobytes()
def task(j):
 a=time.time();r=globals()[j[0]](*j[1:]);b=time.time()-a
 if b>8:print('slow part',j,'%.0fs'%b,flush=True)
 return r
def dk():
 o,q=long_bridge();return bins(decks()+o+piers()),('decks',len(DECK),np.round(q,1).tolist())
def gr(x,y):return bins(ground((x,y))),None
def main(out='maia/whole'):
 global FG,FC,FT_
 say('read');fj=fields();ctx=mp.get_context('fork')
 with ctx.Pool(16)as pool:ff=[q for r in pool.map(fieldwork,fj,chunksize=4)for q in r]
 FG=np.array([q for q,_ in ff],dtype=object);FC=np.array([c for _,c in ff]);FT_=sh.STRtree(FG);say('fields',len(FG))
 jobs=[('old',),('first',),('hill','North Steps'),('hill','Lantern Market'),('dk',),('rows_',)]+[('building',i)for i in range(-1,len(T['pieces']))]+[('gr',x,y)for x in range(-8064,8064,Q)for y in range(-8064,8064,Q)]
 ALL={};info={};keep=None;bad_=0
 with ctx.Pool(15)as pool:
  R=[pool.apply_async(task,(j,))for j in jobs]
  for j,r in zip(jobs,R):
   try:r=r.get()
   except Exception as e:bad_=bad_+1;print('FAILED',j,repr(e),str(e.__cause__)[-900:]if bad_<4 else'');continue
   d=r[0]
   if j[0]=='old':keep=r[1:];
   elif r[1]is not None:info.setdefault(j[0],[]).append(r[1])
   for k,v in d.items():ALL.setdefault(k,[]).append(v)
 say('shapes')
 if bad_:sys.exit('%d parts failed'%bad_)
 b=np.array([x for x in info['building']]);print('boxes',int(b[:,0].sum()),'trees',int(b[:,1].sum()),'deepest plinth %.1f'%b[:,2].max(),'over 3 m:',int(b[:,3].sum()),[x[:2]for k in('first','hill','dk','rows_')for x in info[k]],'old trees kept tris',keep[2])
 ME={}
 for(k,i,s),v in sorted(ALL.items(),key=lambda q:(q[0][0],q[0][1],q[0][2])):ME.setdefault(k+'_'+str(i),[]).append((s,np.concatenate(v)))
 for n in[n for n in ME if n.startswith('city_')]:
  if 'distant_'+n[5:]not in ME:ME['distant_'+n[5:]]=[('f0',ME[n][0][1][:1])]
 J=[(n,[[s,len(t)]for s,t in v],np.concatenate([t for _,t in v]))for n,v in ME.items()]+[(n,rg,t)for n,rg,t in keep[0]]
 with ctx.Pool(10)as pool:PK=pool.map(pack,J,chunksize=8)
 W_=keep[1];S=W_['stats'];meshes=[];blob=[];V=I=0;ct={}
 for n,rg,nv,ni,a,c in PK:meshes.append([n,nv,ni,rg]);blob+=[a,c];V+=nv;I+=ni//3;k=n.split('_')[0];ct[k]=(ct.get(k,(0,0))[0]+1,ct.get(k,(0,0))[1]+ni//3)
 S['vertices'],S['triangles']=V,I;W_['meshes']=meshes;W_['buildings']=[]
 for o in S.get('outlooks')or[]:o['y']=float(H(o['x'],-o['z']))+2.
 data=json.dumps(W_,separators=(',',':')).encode();raw=struct.pack('<I',len(data))+data+b' '*(-len(data)%4)
 with gzip.GzipFile(out+'/world.bin.gz','wb',mtime=0,compresslevel=1)as f:
  f.write(raw)
  for b in blob:f.write(b)
 say('vertices',V,'triangles',I,ct)
 pickle.dump(dict(info={k:info[k]for k in('hill','dk')}),open(out+'/info.pkl','wb'))
if __name__=='__main__':main()
