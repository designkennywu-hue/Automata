"""Test world: preview80 (both hill quarters) plus all of Exchange and Central. From maia/preview80/build.py. Writes only maia/exchange/world.bin.gz and places.json."""
import sys;sys.path[:0]=['maia/preview80','maia/exchange']
import court as E,wide3d as E2
import gzip,struct,json,time,numpy as np,shapely as sh
from scipy.spatial import cKDTree
import base,quarter,importlib.util
_=importlib.util.spec_from_file_location('hillplan','maia/preview80/plan.py');pl=importlib.util.module_from_spec(_);_.loader.exec_module(pl)
from quarter import *
from patch import F,C,p as P79,rows,SPOTS,choose
X2=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0]
t0=time.time();raw=gzip.open('maia/preview79/world.bin.gz','rb').read();n=struct.unpack_from('<I',raw)[0];W=json.loads(raw[4:4+n]);pos=(7+n)&~3
def at(x,north):return mc(base.U,[(np.atleast_1d(north)+8050)/23,(np.atleast_1d(x)+8050)/23],order=1,mode='nearest')
ground=lambda x,y:mc(M[0]+base.U,[(y+8050)/23,(x+8050)/23],order=1,mode='nearest')
door=np.array([r['door']for r in rows])*1000;up=at(door[:,0],door[:,1]);byg={}
for r in W['buildings']:byg.setdefault(r[1],[]).append(r)
PT=[choose(*v)for v in SPOTS.values()]+[(None,E.P,np.flatnonzero(sh.contains(E.south,C)),None),(None,E2.P,E2.W.gone,None)];gone=np.unique(np.concatenate([q[2]for q in PT]));old=sh.union_all(sh.buffer(F[gone],.6));cutout=sh.union_all([q[1]for q in PT]);sh.prepare(cutout);sh.prepare(old);EG=sh.STRtree([LineString(s)for q in sh.get_parts(cutout)for r_ in[q.exterior,*q.interiors]for s in zip(r_.coords,r_.coords[1:])])
gx,gy=np.meshgrid(np.arange(-1000,3100,80.),np.arange(-2400,3100,80.));TL=sh.intersection(cutout,sh.box(gx,gy,gx+80,gy+80).ravel());TL=sh.get_parts(TL);TL=TL[sh.get_type_id(TL)==3];TT_=sh.STRtree(TL);CUTP=sh.get_parts(cutout);CPT=sh.STRtree(CUTP)
bx=[g.bounds for g in sh.get_parts(cutout)];ring=[];out={};keptbase=[]
for name,nv,ni,rg in W['meshes']:
 v=np.frombuffer(raw,'<f4',nv*6,pos).reshape(-1,6).astype(float);pos+=nv*24;t=np.frombuffer(raw,'<u4',ni,pos).astype(np.int64);pos+=ni*4;k,c=name.split('_');lift=at(v[:,0],-v[:,2]);src=np.repeat(np.arange(len(rg)),[q[1]for q in rg])
 if k=='city'and (lift.max()>.01):
  own=np.full(ni//3,-1);s=0
  for a,q in rg:
   for r in byg.get(a+'_'+c,[]):own[s+r[2]:s+r[2]+r[3]]=r[0]
   s+=q
  key=np.repeat(own,3)*(nv+1)+t;u,ix,inv=np.unique(key,return_index=True,return_inverse=True);o=np.repeat(own,3)[ix];v=v[t[ix]];t=inv.reshape(-1)
  b=np.zeros(len(rows))
  for a,_ in rg:
   for r in byg.get(a+'_'+c,[]):b[r[0]]=r[4]
  low=v[:,1]<=b[o]+.6;y=v[:,1]+up[o];g=ground(v[:,0],-v[:,2])-.6;v[:,1]=np.where(low&(up[o]>.01),np.minimum(y,g),y)
 else:v[:,1]+=lift
 T=v[t].reshape(-1,3,6);cen=T[:,:,[0,2]].mean(1)*[1,-1];keep=np.ones(len(T),bool);extra=[]
 if any(v[:,0].max()>b[0]and v[:,0].min()<b[2]and -v[:,2].min()>b[1]and -v[:,2].max()<b[3]for b in bx):
  if k in('city','distant'):keep=~sh.contains_xy(old,cen)
  elif k=='ground':
   tri=sh.polygons(T[:,:,[0,2]]*[1,-1]);hit=sh.intersects(cutout,tri);ins=np.zeros(len(tri),bool);ins[hit]=sh.contains(cutout,tri[hit]);keep=~hit
   for i in np.flatnonzero(hit&~ins):
    d=tri[i].difference(sh.union_all(TL[TT_.query(tri[i])]))
    if d.area<1e-4:keep[i]=d.area>tri[i].area*.999 if tri[i].area>0 else False;continue
    A=np.c_[T[i][:,0],-T[i][:,2],np.ones(3)]
    if abs(np.linalg.det(A))<1e-6:keep[i]=True;continue
    K=np.linalg.solve(A,T[i]);upw=np.cross(T[i][1,:3]-T[i][0,:3],T[i][2,:3]-T[i][0,:3])[1]>0
    for z in sh.get_parts(sh.constrained_delaunay_triangles(d)):
     q=np.array(z.exterior.coords)[:3]
     if z.area<1e-4:continue
     if (X2(q[1]-q[0],q[2]-q[0])>0)!=upw:q=q[::-1]
     X=np.c_[q,np.ones(3)]@K;X[:,3]=T[i][0,3];extra.append((src[i],X));ring+=np.c_[q,X[:,1]].tolist()
  elif k=='grove':keep=~sh.contains_xy(cutout,cen)
 if name=='ground_4345':w=np.cross(T[:,1,:3]-T[:,0,:3],T[:,2,:3]-T[:,0,:3])[:,1];print('old ground faces up',(w>0).mean())
 T=np.concatenate([T[keep]]+[x[None]for _,x in extra]);s=np.r_[src[keep],[a for a,_ in extra]].astype(int);o=np.argsort(s,kind='stable');out[name]=[T[o],[[rg[i][0],int((s==i).sum())]for i in range(len(rg))if (s==i).any()]]
assert pos==len(raw);ring=np.array(ring);ring=ring[np.unique(EG.query(sh.points(ring[:,:2]),predicate='dwithin',distance=.02)[0])];KT=cKDTree(ring[:,:2]);print('cut',len(gone),'old houses, edge points',len(ring),'%.0fs'%(time.time()-t0))
def fix(P,X,Y):
 d=sh.distance(P.exterior,sh.points(X,Y));o=np.zeros(X.shape);k=d<22;q=np.c_[X[k],Y[k]];D,i=KT.query(q,k=6);w=1/(D+.3)**2;dz=ring[i,2]-base.street(ring[i,0],ring[i,1]);o[k]=(dz*w).sum(1)/w.sum(1)*(1-sm(d[k]/22));return o
e=ring[:,2]-base.street(ring[:,0],ring[:,1]);print('seam before closing p5/50/95',np.percentile(e,[5,50,95]).round(2))
quarter.FIX=fix;new={'ground':[],'city':[],'grove':[],'distant':[]}
def tri(kind,src,pts,col):new[kind].append((src,np.c_[np.array(pts,float),np.zeros((3,2))][:,[0,1,2]],col))
V3=lambda x,n,y:(x,y,-n)
def sheet(q,g,col,src,dy,kerb=0,fn=None,c=6.):
 """Lay a flat shape over the hill in pieces of about 6 m."""
 for z in sh.get_parts(g):
  if z.geom_type!='Polygon'or z.area<.05:continue
  x0,y0,x1,y1=z.bounds;xs=np.arange(np.floor(x0/c),np.ceil(x1/c))*c;ys=np.arange(np.floor(y0/c),np.ceil(y1/c))*c;GX,GY=np.meshgrid(xs,ys);cells=sh.box(GX,GY,GX+c,GY+c).ravel();sh.prepare(z);cells=cells[sh.intersects(z,cells)];bits=np.where(sh.contains_properly(z,cells),cells,sh.intersection(cells,z))
  tr=sh.get_parts(sh.constrained_delaunay_triangles(sh.get_parts(bits)[sh.get_type_id(sh.get_parts(bits))==3]));C=sh.get_coordinates(tr).reshape(-1,4,2)[:,:3];a=X2(C[:,1]-C[:,0],C[:,2]-C[:,0]);C=C[abs(a)>1e-4];a=a[abs(a)>1e-4];C[a<0]=C[a<0][:,::-1]
  h=(fn or q.H)(C[...,0],C[...,1])+dy;T=np.stack([C[...,0],h,-C[...,1]],-1);new['ground'].append((src,T,col))
  if kerb:
   r=sh.get_coordinates(sh.segmentize(z.exterior,6));h=(fn or q.H)(r[:,0],r[:,1])+dy;wall('ground',src,r if z.exterior.is_ccw else r[::-1],h if z.exterior.is_ccw else h[::-1],kerb,col)
def wall(kind,src,r,top,down,col,foot=None):
 a,b=r[:-1],r[1:];ta,tb=top[:-1],top[1:];fa,fb=(ta-down,tb-down)if foot is None else(np.full(len(a),foot),)*2
 A=np.stack([a[:,0],fa,-a[:,1]],-1);B=np.stack([b[:,0],fb,-b[:,1]],-1);C=np.stack([b[:,0],tb,-b[:,1]],-1);D=np.stack([a[:,0],ta,-a[:,1]],-1);new[kind].append((src,np.concatenate([np.stack([A,B,C],1),np.stack([A,C,D],1)]),col))
def lid(kind,src,g,y,col):
 C=sh.get_coordinates(sh.get_parts(sh.constrained_delaunay_triangles(g))).reshape(-1,4,2)[:,:3];a=X2(C[:,1]-C[:,0],C[:,2]-C[:,0]);C[a<0]=C[a<0][:,::-1];new[kind].append((src,np.stack([C[...,0],np.full(C.shape[:2],y),-C[...,1]],-1),col))
def prism(g,lo,hi,col,top,kinds=('city','distant')):
 g=sh.geometry.polygon.orient(g);r=np.array(g.exterior.coords)
 for k in kinds:wall(k,'b0'if k=='city'else'f0',r,np.full(len(r),hi),0,col,lo);lid(k,'b0'if k=='city'else'f0',g,hi,top)
ROOF=[11,28,26,14];QS=pl.both();ANG=np.linspace(0,2*np.pi,8)[:-1]
for q in QS:
 R=np.random.default_rng(4);lots=sh.union_all([sh.make_valid(l)for l in q.lots]).intersection(q.P);gar=sh.union_all(q.gardens).intersection(lots)if q.gardens else Polygon()
 sheet(q,q.P.difference(lots),27,'asphalt',0);sheet(q,lots.difference(gar),5,'parking',.11,.6);sheet(q,gar,6,'green',.13)
 r=sh.get_coordinates(sh.segmentize(sh.geometry.polygon.orient(q.P).exterior,6));wall('ground','asphalt',r,q.H(r[:,0],r[:,1]),1.5,27)
 for h in q.houses:
  g=sh.geometry.polygon.orient(h['p']);b=h['base'];T=b+h['h']
  if b-h['foot']>1.3:prism(g.buffer(.06,join_style='mitre'),h['foot'],b,10,10)
  lo=b if b-h['foot']>1.3 else h['foot']
  e=np.array(g.exterior.coords)[:-1]
  if h['gable']and len(e)==4:
   L=np.hypot(*(np.roll(e,-1,0)-e).T);e=e if L[0]+L[2]>=L[1]+L[3]else np.roll(e,-1,0);prism(g,lo,T,h['col'],h['col'],('city','distant'));a,b_,c,d=e;m1,m2=(b_+c)/2,(d+a)/2;z=T+min(L.min()*.36,2.6)
   Z=[np.array(w)for w in([V3(*a,T),V3(*b_,T),V3(*m1,z)],[V3(*a,T),V3(*m1,z),V3(*m2,z)],[V3(*c,T),V3(*d,T),V3(*m2,z)],[V3(*c,T),V3(*m2,z),V3(*m1,z)])];Y=[np.array(w)for w in([V3(*b_,T),V3(*c,T),V3(*m1,z)],[V3(*d,T),V3(*a,T),V3(*m2,z)])]
   for k,s_ in(('city','b0'),('distant','f0')):new[k]+=[(s_,np.array(Z),h['col']),(s_,np.array(Y),h['col'])]
  else:
   prism(g,lo,T,h['col'],h['col']);
   if h['hut']:
    i=g.buffer(-1.1,join_style='mitre');c=e.mean(0);w=Polygon([c+h['a']*x+h['c']*y for x,y in((-1.7,-3),(1.7,-3),(1.7,.6),(-1.7,.6))]).intersection(i)
    if w.geom_type=='Polygon'and w.area>5:prism(w,T,T+2.5,h['col'],10,('city',))
 for x,y,r in q.trees:
  z=float(q.H([x],[y])[0]);t=R.uniform(0,1);a=ANG+t
  lev=[(z+r*.75,r*.55),(z+r*1.35,r),(z+r*2.1,r*.72),(z+r*2.5,0)]
  for i in range(7):
   f=lambda j,l:V3(x+np.cos(a[j%7])*l[1],y+np.sin(a[j%7])*l[1],l[0]);T=[[V3(x,y,lev[0][0]),f(i+1,lev[0]),f(i,lev[0])]]
   for l,u in zip(lev,lev[1:]):
    T.append([f(i,l),f(i+1,l),f(i+1,u)]);
    if u[1]:T.append([f(i,l),f(i+1,u),f(i,u)])
   new['grove'].append(('crown',np.array(T),60))
  b=lambda s_,c_,h_:V3(x+s_*.16,y+c_*.16,h_);sq=[(1,1),(-1,1),(-1,-1),(1,-1)]
  for i in range(4):u,w=sq[i],sq[(i+1)%4];new['grove'].append(('wood',np.array([[b(*u,z-.3),b(*w,z-.3),b(*w,z+r)],[b(*u,z-.3),b(*w,z+r),b(*u,z+r)]]),55))
# ---- Exchange, the first piece
g=E.Ground(fix);SF=E.surfaces(g);BX,DOME,INFO=E.blocks(g);TREES=E.trees(g,SF['road'],BX)
for s,col,src,dy,kerb in SF['parts']:sheet(g,s,col,src,dy,kerb)
for z,f,col,k in E.court(g):sheet(g,z,col,'walk',0,k,f)
r=sh.get_coordinates(sh.segmentize(sh.geometry.polygon.orient(E.P).exterior,3));wall('ground','asphalt',r,g.H(r[:,0],r[:,1]),1.5,27)
def under(p,y,col):
 C=sh.get_coordinates(sh.get_parts(sh.constrained_delaunay_triangles(p))).reshape(-1,4,2)[:,:3];a=X2(C[:,1]-C[:,0],C[:,2]-C[:,0]);C[a>0]=C[a>0][:,::-1]
 for k in('city','distant'):new[k].append(('b0'if k=='city'else'f0',np.stack([C[...,0],np.full(C.shape[:2],y),-C[...,1]],-1),col))
for p,lo,hi,col,up_ in BX:
 for z in E.polys(p):
  prism(z,lo,hi,col,col)
  if up_:under(z,lo,col)
x,y,z,r,rise=DOME;a=np.linspace(0,2*np.pi,25);lev=[(z,r),(z+2.5,r)]+[(z+2.5+rise*np.sin(t),r*np.cos(t))for t in np.linspace(.3,np.pi/2,6)];T=[]
for(h0,r0),(h1,r1)in zip(lev,lev[1:]):
 for i in range(24):
  f=lambda j,h,r_:V3(x+np.cos(a[j])*r_,y+np.sin(a[j])*r_,h);T.append([f(i,h0,r0),f(i+1,h0,r0),f(i+1,h1,r1)])
  if r1>.01:T.append([f(i,h0,r0),f(i+1,h1,r1),f(i,h1,r1)])
for k in('city','distant'):new[k].append(('b0'if k=='city'else'f0',np.array(T),47))
def tree(x,y,r,g=g):
 z=float(g.H([x],[y])[0]);z=E.L2 if E.COURT.contains(Point(x,y))else z;a=ANG+x%1;lev=[(z+r*.95,r*.55),(z+r*1.5,r),(z+r*2.2,r*.72),(z+r*2.6,0)]
 for i in range(7):
  f=lambda j,l:V3(x+np.cos(a[j%7])*l[1],y+np.sin(a[j%7])*l[1],l[0]);T=[[V3(x,y,lev[0][0]),f(i+1,lev[0]),f(i,lev[0])]]
  for l,u in zip(lev,lev[1:]):
   T.append([f(i,l),f(i+1,l),f(i+1,u)])
   if u[1]:T.append([f(i,l),f(i+1,u),f(i,u)])
  new['grove'].append(('crown',np.array(T),60))
 b=lambda s_,c_,h_:V3(x+s_*.16,y+c_*.16,h_);sq=[(1,1),(-1,1),(-1,-1),(1,-1)]
 for i in range(4):u,w=sq[i],sq[(i+1)%4];new['grove'].append(('wood',np.array([[b(*u,z-.3),b(*w,z-.3),b(*w,z+r)],[b(*u,z-.3),b(*w,z+r),b(*u,z+r)]]),11))
for t_ in TREES:tree(*t_)
print('exchange: boxes',len(BX),'trees',len(TREES),'foot drop max %.1f'%max(i['front']-i['foot']for i in INFO))
# ---- the rest of Exchange and Central
# heights of the old ground all along the edge, straight between its own corners
PT_=sh.STRtree(sh.points(ring[:,:2]));RK=[]
for q_ in sh.get_parts(cutout):
 for r in[q_.exterior,*q_.interiors]:
  c=sh.get_coordinates(r);d=np.diff(c,axis=0);l=np.hypot(*d.T);at0=np.r_[0,np.cumsum(l)];g_,i=PT_.query(sh.linestrings(np.stack([c[:-1],c[1:]],1)),predicate='dwithin',distance=.02)
  if len(i)<2:continue
  s=at0[g_]+np.clip(((ring[i,:2]-c[g_])*d[g_]).sum(1)/np.maximum(l[g_],1e-9),0,l[g_]);o=np.argsort(s);s,h_=s[o],ring[i,2][o];a=np.arange(0,at0[-1],1.);k=np.clip(np.searchsorted(at0,a,'right')-1,0,len(l)-1);RK.append(np.c_[c[k]+d[k]*((a-at0[k])/np.maximum(l[k],1e-9))[:,None],np.interp(a,s,h_,period=at0[-1])])
RK=np.vstack(RK);RT_=cKDTree(RK[:,:2]);RD=RK[:,2]-base.street(RK[:,0],RK[:,1])
def seam(q):D,i=RT_.query(q,k=4);w=1/(D+.2)**2;return(RD[i]*w).sum(1)/w.sum(1)
g2=E2.Ground(seam);ROAD2,PARTS=E2.surfaces();print('surfaces %.0fs'%(time.time()-t0))
for s,col,src,dy,kerb in PARTS:
 for z in E.polys(s):
  if z.area>7000:
   x0,y0,x1,y1=z.bounds;X_,Y_=np.meshgrid(np.arange(np.floor(x0/60)*60,x1,60),np.arange(np.floor(y0/60)*60,y1,60));sh.prepare(z);bits=sh.box(X_,Y_,X_+60,Y_+60).ravel();bits=sh.get_parts(sh.intersection(z,bits[sh.intersects(z,bits)]))
  else:bits=[z]
  for b in bits:sheet(g2,b,col,src,dy,0,None,10.)
  if kerb:
   for n_r,r in enumerate([z.exterior,*z.interiors]):
    r=sh.get_coordinates(sh.segmentize(r,10));r=r if sh.is_ccw(sh.linearrings(r))==(n_r==0)else r[::-1];wall('ground',src,r,g2.H(r[:,0],r[:,1])+dy,kerb,col)
for q_ in E.polys(E2.P):
 for n_r,r in enumerate([q_.exterior,*q_.interiors]):
  r=sh.get_coordinates(sh.segmentize(r,6));r=r if sh.is_ccw(sh.linearrings(r))==(n_r==0)else r[::-1];wall('ground','asphalt',r,g2.H(r[:,0],r[:,1]),1.5,27)
print('ground %.0fs'%(time.time()-t0));BX2,DROP=E2.blocks(g2);PL=E2.places(g2);TR2=E2.trees(g2,ROAD2,BX2)
for p,lo,hi,col,up_ in BX2+PL:
 for z in E.polys(p):
  prism(z,lo,hi,col,col)
  if up_:under(z,lo,col)
for t_ in TR2:tree(*t_,g2)
print('wide: boxes',len(BX2),'trees',len(TR2),'plinth median %.1f max %.1f over 3 m: %d'%(np.median(DROP),max(DROP),sum(d>3 for d in DROP)),'%.0fs'%(time.time()-t0))
# the long bridge: two straight ramps and a level span over the tracks
RT=max(v[:,:,1][np.hypot(v[:,:,0]-E2.W.at(E2.W.railS)[0],-v[:,:,2]-E2.W.at(E2.W.railS)[1])<14].max(initial=0)for n_,(v,rg_)in out.items()if n_.startswith('solid'));top=RT+6.7;W_=E2.W;a,b=W_.BR;L=np.hypot(*(b-a));u=(b-a)/L;n_=np.array([-u[1],u[0]]);sr=(W_.at(W_.railS)-a)@u;ha,hb=[float(g2.H([q[0]],[q[1]])[0])+.13 for q in(a,b)];LINE=[(0,ha),(sr-12,top),(sr+12,top),(L,hb)];BL_=L;pt=lambda s,v,a=a,u=u,n_=n_:a+u*s+n_*v
def quad(A,B_,C_,D_,col):
 for k in('city','distant'):new[k].append(('b0'if k=='city'else'f0',np.array([[A,B_,C_],[A,C_,D_]]),col))
_s=np.arange(0,L+1,.5);_h=np.interp(_s,*zip(*LINE));_w=np.array([_h[max(0,i-min(i,16,len(_s)-1-i)):i+min(i,16,len(_s)-1-i)+1].mean()for i in range(len(_s))]) # the crest is rounded so a low car passes
KN=sorted({0.,sr-12,sr+12,L,*np.arange(0,16,2.),*np.arange(sr-24,sr+24,2.),*np.arange(L-16,L,2.)});PROF=[(s,float(np.interp(s,_s,_w)))for s in KN]
for(s0,h0),(s1,h1)in zip(PROF,PROF[1:]):
 span=abs((s0+s1)/2-sr)<12;f0,f1=(h0-1.1,h1-1.1)if span else(min(ha,hb)-4,)*2;v=4.5;P_=lambda s,w,h:V3(*pt(s,w),h)
 quad(P_(s0,-v,h0),P_(s1,-v,h1),P_(s1,v,h1),P_(s0,v,h0),10);quad(P_(s0,-v,f0),P_(s1,-v,f1),P_(s1,-v,h1),P_(s0,-v,h0),57);quad(P_(s1,v,f1),P_(s0,v,f0),P_(s0,v,h0),P_(s1,v,h1),57)
 if span:quad(P_(s0,v,f0),P_(s1,v,f1),P_(s1,-v,f1),P_(s0,-v,f0),57);quad(P_(s0,v,f0),P_(s0,-v,f0),P_(s0,-v,h0),P_(s0,v,h0),57);quad(P_(s1,-v,f1),P_(s1,v,f1),P_(s1,v,h1),P_(s1,-v,h1),57)
 for w0,w1 in((-v,-v+.3),(v-.3,v)): # parapets
  for o,i_ in((w0,w1),(w1,w0)):quad(P_(s0,o,h0),P_(s1,o,h1),P_(s1,o,h1+1.1),P_(s0,o,h0+1.1),57);quad(P_(s1,o,h1),P_(s0,o,h0),P_(s0,o,h0+1.1),P_(s1,o,h1+1.1),57)
  quad(P_(s0,w0,h0+1.1),P_(s1,w0,h1+1.1),P_(s1,w1,h1+1.1),P_(s0,w1,h0+1.1),57)
for s_ in(sr-12.5,sr+12.5):q_=Polygon([pt(s_+i*.7,j*4.4)for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]);prism(q_,RT-8,top-1.5,57,57)
print('bridge: rail top %.1f deck %.1f ramps %.1f %% and %.1f %% length %.0f'%(RT,top,(top-ha)/(sr-12)*100,(top-hb)/(L-sr-12)*100,L))
# into the nearest existing tile of each kind
mid={k:([],[])for k in new}
for nm,(T,_)in out.items():
 k=nm.split('_')[0]
 if k in mid and len(T)and(k!='city'or 'maia')and np.abs(T[:,0,[0,2]].mean(0)*[1,-1]-[1180,600]).max()<2600:mid[k][0].append(nm);mid[k][1].append(T[:,:,[0,2]].reshape(-1,2).mean(0))
ct={n.split('_')[1]:np.array(c)for n,c in zip(*mid['city'])};add={};cn=list(ct);ck=cKDTree(np.array(list(ct.values())))
for k,L in new.items():
 tr=cKDTree(np.array(mid[k][1]))
 for s,T,col in L:
  c=T[:,:,[0,2]].mean((0,1))if k!='ground'else None
  if k in('city','distant'):nms=[k+'_'+cn[ck.query(c)[1]]]*len(T)
  elif k=='grove':nms=[mid[k][0][tr.query(c)[1]]]*len(T)
  else:nms=[mid[k][0][i]for i in tr.query(T[:,:,[0,2]].mean(1))[1]]
  X=np.concatenate([T,np.zeros(T.shape[:2]+(3,))],-1);X[...,3]=col
  nms=np.array(nms)
  for nm in np.unique(nms):add.setdefault(nm,{}).setdefault(s,[]).append(X[nms==nm])
meshes=[];blob=[];V=I=0
for nm,(T,rg)in out.items():
 TT=[T];rg=list(rg)
 for s,L in add.get(nm,{}).items():L=np.concatenate(L);TT.append(L);rg.append([s,len(L)])
 T=np.concatenate(TT).astype('<f4').reshape(-1,6)
 if not len(T):continue
 u,inv=np.unique(T.view('V24').ravel(),return_inverse=True);v=u.view('<f4').reshape(-1,6);t=inv.astype('<u4').ravel();meshes.append([nm,len(v),len(t),rg]);blob+=[v.tobytes(),t.tobytes()];V+=len(v);I+=len(t)//3
S=W['stats'];S['vertices'],S['triangles']=V,I;W['meshes']=meshes;W['buildings']=[]
for o in S.get('outlooks')or[]:o['y']+=float(at(o['x'],-o['z'])[0])
data=json.dumps(W,separators=(',',':')).encode()
with gzip.GzipFile('maia/exchange/world.bin.gz','wb',mtime=0,compresslevel=2)as f:
 f.write(struct.pack('<I',len(data)));f.write(data);f.write(b' '*(-len(data)%4))
 for b in blob:f.write(b)
# camera places and drives: start, look at
at_=lambda l,s:np.round(l.interpolate(s).coords[0],1).tolist();S_=lambda s,v:np.round(E.A+E.ax*s+E.ay*v,1).tolist();st=lambda n,i=0:E.name(n)[i][4]
cl,rg,bd,ta=st('Climb Street'),st('Ring Street'),st('Bond Street'),st('Tally Lane',1);pr=st('Press Lane');c0=cl.project(Point(1783,-470))
v={'Foot of the climb':[at_(cl,6),at_(cl,120)],'Halfway square':[[1748,-398],[1786,-380]],'Dock Street':[at_(st('Dock Street'),40),at_(st('Dock Street'),130)],'Climb Street':[at_(cl,c0-60),at_(cl,c0+60)],'Court':[S_(138,-12),S_(40,2)],'Hall':[S_(76,-8),S_(114,28)],'Steps from avenue':[S_(262,0),S_(180,0)],'Lanes':[at_(pr,pr.length-25),at_(pr,pr.length-75)],'Bond Street':[at_(bd,bd.length-12),at_(bd,40)],'Crest Garden':[[1966,-748],[1985,-700]]}
ct=lambda g_:[g_.centroid.x,g_.centroid.y];sw=W_.WALK
v.update({'River quay':[[1806,62],[1822,118]],'Ledger Square':[[1630,-1050],[1560,-1085]],'Station Walk':[at_(sw,sw.length-330),at_(sw,sw.length-230)],'Station Square':[[866,-1222],[812,-1300]],'Long Bridge':[np.round(pt(6,0),1).tolist(),np.round(pt(120,0),1).tolist()],'Ring Market':[[1040,-1672],[985,-1668]],'Lookout':[[2112,-838],[2158,-842]],'Corn Court':[[2420,-1100],[2446,-1122]],'West lanes':[[1168,-540],[1120,-585]]})
st2=W_.HAND[0][4];WL=[l for *_,k_,l in W_.ST if k_=='lane'and l.length>90][:10];WS=sorted((l for n__,w,_r,k_,l in W_.ST if k_=='street'and not n__ and l.length>180),key=lambda l:-l.length)[::9][:12]
q=lambda l,a,b,step=6:[at_(l,s)for s in np.arange(a,b,step*np.sign(b-a))]
d_=np.arange(0,E.P.exterior.length,4);a_=[sh.get_coordinates(sh.line_interpolate_point(E.P.buffer(o,join_style='mitre').exterior,d_))for o in(.35,-.35)];RNG_=np.random.default_rng(2);q2=[q__ for q__ in E.polys(E2.P,3000)];seam=[[*np.round(x_,2).tolist(),*np.round(np.array(sh.ops.nearest_points(sh.Point(x_),E.P.buffer(-.35))[1].coords[0]),2).tolist()]for x_ in a_[0]]
for q__ in q2:
 b_=q__.exterior;s_=np.arange(0,b_.length,30);A1=sh.get_coordinates(sh.line_interpolate_point(b_,s_));A2=sh.get_coordinates(sh.line_interpolate_point(b_,np.minimum(s_+.5,b_.length)));u_=(A2-A1)/np.maximum(np.hypot(*(A2-A1).T),1e-6)[:,None]*.35;n2=np.c_[-u_[:,1],u_[:,0]];seam+=np.round(np.c_[A1+n2,A1-n2],2).tolist()
json.dump(dict(seam=seam,wide={**{'street %d'%i:q(l,6,l.length-6)for i,l in enumerate(WS)},**{'lane %d'%i:q(l,2,l.length-2)for i,l in enumerate(WL)},'Climb Street north':q(st2,16,st2.length-4),'Station Walk':q(sw,4,sw.length-4),'Long Bridge':[np.round(pt(s_,0),1).tolist()for s_ in np.arange(0,BL_,6)]},views=v,paths={'Climb Street':q(cl,2,cl.length),**{n:q(st(n),6,st(n).length-4)for n in('Dock Street','Weavers Street','Quay Street','Level Street','Stair lane','East lane')},'Ring Street':q(rg,20,rg.length-10),'Bond Street':q(bd,bd.length-4,6),'Tower steps':[S_(s,0)for s in range(-6,64,5)],'Terrace ramps':[S_(s,-33)for s in range(58,160,5)],'Great ramp':[S_(s,13)for s in range(160,262,5)],'Great steps':[S_(s,0)for s in range(262,160,-5)],'Head ramp':[S_(s,40)for s in range(-7,40,5)],'Tally Lane':q(ta,8,ta.length-4),'Cross Walk':q(st('Cross Walk'),4,st('Cross Walk').length)+[S_(118,v_)for v_ in(-40,-20,0)]}),open('maia/exchange/places.json','w'))
print('vertices',V,'triangles',I,'new',{k:sum(len(x[1])for x in l)for k,l in new.items()},'%.0fs'%(time.time()-t0))
