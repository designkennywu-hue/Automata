"""Test world: preview79 with the two ridges raised, and both quarters redrawn on them. Writes only maia/preview80/world.bin.gz."""
import gzip,struct,json,time,numpy as np,shapely as sh
from scipy.spatial import cKDTree
import base,quarter,plan as pl
from quarter import *
from patch import F,p as P79,rows,SPOTS,choose
X2=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0]
t0=time.time();raw=gzip.open('maia/preview79/world.bin.gz','rb').read();n=struct.unpack_from('<I',raw)[0];W=json.loads(raw[4:4+n]);pos=(7+n)&~3
def at(x,north):return mc(base.U,[(np.atleast_1d(north)+8050)/23,(np.atleast_1d(x)+8050)/23],order=1,mode='nearest')
ground=lambda x,y:mc(M[0]+base.U,[(y+8050)/23,(x+8050)/23],order=1,mode='nearest')
door=np.array([r['door']for r in rows])*1000;up=at(door[:,0],door[:,1]);byg={}
for r in W['buildings']:byg.setdefault(r[1],[]).append(r)
PT=[choose(*v)for v in SPOTS.values()];gone=np.unique(np.concatenate([q[2]for q in PT]));old=sh.union_all(sh.buffer(F[gone],.6));cutout=sh.union_all([q[1]for q in PT]);sh.prepare(cutout);sh.prepare(old);edge=cutout.boundary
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
   tri=sh.polygons(T[:,:,[0,2]]*[1,-1]);hit=sh.intersects(cutout,tri);ins=sh.contains(cutout,tri);keep=~hit
   for i in np.flatnonzero(hit&~ins):
    d=tri[i].difference(cutout)
    if d.area<1e-4:keep[i]=d.area>tri[i].area*.999 if tri[i].area>0 else False;continue
    A=np.c_[T[i][:,0],-T[i][:,2],np.ones(3)]
    if abs(np.linalg.det(A))<1e-6:keep[i]=True;continue
    K=np.linalg.solve(A,T[i]);upw=np.cross(T[i][1,:3]-T[i][0,:3],T[i][2,:3]-T[i][0,:3])[1]>0
    for z in sh.get_parts(sh.constrained_delaunay_triangles(d)):
     q=np.array(z.exterior.coords)[:3]
     if z.area<1e-4:continue
     if (X2(q[1]-q[0],q[2]-q[0])>0)!=upw:q=q[::-1]
     X=np.c_[q,np.ones(3)]@K;X[:,3]=T[i][0,3];extra.append((src[i],X));e=sh.distance(edge,sh.points(q))<.02;ring+=np.c_[q,X[:,1]][e].tolist()
  elif k=='grove':keep=~sh.contains_xy(cutout,cen)
 if name=='ground_4345':w=np.cross(T[:,1,:3]-T[:,0,:3],T[:,2,:3]-T[:,0,:3])[:,1];print('old ground faces up',(w>0).mean())
 T=np.concatenate([T[keep]]+[x[None]for _,x in extra]);s=np.r_[src[keep],[a for a,_ in extra]].astype(int);o=np.argsort(s,kind='stable');out[name]=[T[o],[[rg[i][0],int((s==i).sum())]for i in range(len(rg))if (s==i).any()]]
assert pos==len(raw);ring=np.array(ring);KT=cKDTree(ring[:,:2]);print('cut',len(gone),'old houses, edge points',len(ring),'%.0fs'%(time.time()-t0))
def fix(P,X,Y):
 d=sh.distance(P.exterior,sh.points(X,Y));o=np.zeros(X.shape);k=d<22;q=np.c_[X[k],Y[k]];D,i=KT.query(q,k=6);w=1/(D+.3)**2;dz=ring[i,2]-base.street(ring[i,0],ring[i,1]);o[k]=(dz*w).sum(1)/w.sum(1)*(1-sm(d[k]/22));return o
e=ring[:,2]-base.street(ring[:,0],ring[:,1]);print('seam before closing p5/50/95',np.percentile(e,[5,50,95]).round(2))
quarter.FIX=fix;new={'ground':[],'city':[],'grove':[],'distant':[]}
def tri(kind,src,pts,col):new[kind].append((src,np.c_[np.array(pts,float),np.zeros((3,2))][:,[0,1,2]],col))
V3=lambda x,n,y:(x,y,-n)
def sheet(q,g,col,src,dy,kerb=0):
 """Lay a flat shape over the hill in pieces of about 6 m."""
 for z in sh.get_parts(g):
  if z.geom_type!='Polygon'or z.area<.05:continue
  x0,y0,x1,y1=z.bounds;c=6.;xs=np.arange(np.floor(x0/c),np.ceil(x1/c))*c;ys=np.arange(np.floor(y0/c),np.ceil(y1/c))*c;GX,GY=np.meshgrid(xs,ys);cells=sh.box(GX,GY,GX+c,GY+c).ravel();sh.prepare(z);cells=cells[sh.intersects(z,cells)];bits=np.where(sh.contains_properly(z,cells),cells,sh.intersection(cells,z))
  tr=sh.get_parts(sh.constrained_delaunay_triangles(sh.get_parts(bits)[sh.get_type_id(sh.get_parts(bits))==3]));C=sh.get_coordinates(tr).reshape(-1,4,2)[:,:3];a=X2(C[:,1]-C[:,0],C[:,2]-C[:,0]);C=C[abs(a)>1e-4];a=a[abs(a)>1e-4];C[a<0]=C[a<0][:,::-1]
  h=q.H(C[...,0],C[...,1])+dy;T=np.stack([C[...,0],h,-C[...,1]],-1);new['ground'].append((src,T,col))
  if kerb:
   r=sh.get_coordinates(sh.segmentize(z.exterior,6));h=q.H(r[:,0],r[:,1])+dy;wall('ground',src,r if z.exterior.is_ccw else r[::-1],h if z.exterior.is_ccw else h[::-1],kerb,col)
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
with gzip.GzipFile('maia/preview80/world.bin.gz','wb',mtime=0,compresslevel=2)as f:
 f.write(struct.pack('<I',len(data)));f.write(data);f.write(b' '*(-len(data)%4))
 for b in blob:f.write(b)
# camera places: on the lanes themselves
v={}
for q in QS:
 L=q.bend(q.main);g=lambda s:[round(x,1)for x in L.interpolate(s).coords[0]];v[q.name]=[[g(s),g(s+25)]for s in(np.array([.06,.3,.45])*L.length)]+[[g(L.length*.8),g(L.length*.8-25)]]
json.dump(v,open('maia/preview80/places.json','w'))
print('vertices',V,'triangles',I,'new',{k:sum(len(x[1])for x in l)for k,l in new.items()},'%.0fs'%(time.time()-t0));print(v)
# the steepest long side lane of the hill, looking up it
q=QS[0];best=(0,)
for k,w,l in q.roads:
 if k==0 or w<4:continue
 L=q.bend(l)
 for s in np.arange(4,L.length-50,8):
  a,b,c=[np.array(L.interpolate(s+d).coords[0])for d in(0,25,48)];h=q.H([a[0],c[0]],[a[1],c[1]]);g=(h[1]-h[0])/48
  for g,a,b in((g,a,b),(-g,c,b)):
   if g>best[0]:best=(g,a.round(1).tolist(),b.round(1).tolist(),w)
print('steep lane',best);v['Steep lane']=[best[1:3]];v['paths']=[np.round([q.bend(q.main).interpolate(t).coords[0]for t in np.arange(8,q.main.length-8,6)],1).tolist()for q in QS];json.dump(v,open('maia/preview80/places.json','w'))
