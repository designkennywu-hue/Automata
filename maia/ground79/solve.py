import sys,json,gzip,time,numpy as np,shapely as sh,scipy.sparse as sp,pickle
from scipy.sparse.linalg import spsolve
from shapely.geometry import shape
from scipy.ndimage import gaussian_filter as gf,zoom,maximum_filter as mx,minimum_filter as mn,map_coordinates as mc
from rasterio.features import rasterize
from rasterio.transform import Affine
from valley import evolve,n2,f2
D=sys.argv[1];t0=time.time();say=lambda*a:print('%.0fs'%(time.time()-t0),*a,flush=True)
z=np.load(D+'/zone.npz');p=json.load(gzip.open('maia/plan-77.json.gz'));L=np.load('maia/levels-64b.npz')['metres'].astype(float)
LIM=dict(avenue=5.1,collector=6.9,local=9.3,lane=13.)
N={k:[shape(g)for g in p['network'][k]]for k in LIM};hard=sh.union_all([shape(g)for g in p['rail']+p['network']['motor']+p['network']['ramp']])
A=[];B=[];K=[];sid=[]
for k,gs in N.items():
  for i,g in enumerate(gs):
    m=max(1,int(round(g.length/.03)));q=sh.get_coordinates(sh.line_interpolate_point(g,np.linspace(0,g.length,m+1)))
    A.append(q[:-1]);B.append(q[1:]);K+=[k]*m;sid+=[i]*m
A=np.concatenate(A);B=np.concatenate(B);K=np.array(K);sid=np.array(sid);ds=np.hypot(*(B-A).T)*1000;ok=ds>8;A,B,K,sid,ds=A[ok],B[ok],K[ok],sid[ok],ds[ok]
at=lambda G,q,s:mc(G,((q[:,::-1]+8.05)/s).T,order=1,mode='nearest')
old=(at(L[1],B,.023)-at(L[1],A,.023))/ds*100
lim=np.array([LIM[k]for k in K]);nr=at(z['near'].astype(float),(A+B)/2,.023).round();nr=z['near'][tuple(np.rint(((A+B)/2+8.05)/.023).astype(int).T[::-1])];lim=np.where((K=='lane')&np.isin(nr,[2,6,19]),24.,lim);hi=np.maximum(lim,old);lo=np.minimum(-lim,old)
nearx=sh.distance(sh.points((A+B)/2),hard)<.17;hi=np.where(nearx,np.maximum(np.minimum(hi,old+2.5),old),hi);lo=np.where(nearx,np.minimum(np.maximum(lo,old-2.5),old),lo)
say('street pieces',len(A),'old over limit',int((abs(old)>lim+.6).sum()))
def bil(q):
  u=(q+8.05)/.046;i=np.clip(np.floor(u).astype(int),0,n2-2);f=u-i;m=len(q);r=np.repeat(np.arange(m),4)
  c=np.c_[i[:,1]*n2+i[:,0],i[:,1]*n2+i[:,0]+1,(i[:,1]+1)*n2+i[:,0],(i[:,1]+1)*n2+i[:,0]+1];w=np.c_[(1-f[:,0])*(1-f[:,1]),f[:,0]*(1-f[:,1]),(1-f[:,0])*f[:,1],f[:,0]*f[:,1]]
  return sp.csr_matrix((w.ravel(),(r,c.ravel())),(m,n2*n2))
R=sp.diags(100/ds)@(bil(B)-bil(A))
F=[shape(q['geometry'])for q in p['shells']];tr=sh.STRtree(F);Br=[];cap=[]
for q in p['views66']+p['lookouts66']:
  a,b=np.array(q['start']),np.array(q['end']);ln=sh.LineString([a,b]);m=int(ln.length/.02);t=np.linspace(0,1,m+1)[1:-2]
  if not len(t):continue
  pt=a+(b-a)*t[:,None];ray=q['eye']+(q['top']-q['eye'])*t;gr=ray-at(L[0],pt,.023);far=(t*ln.length>.04);tt=list(t[far]);pp=list(pt[far]);cl=list(gr[far])
  for i in tr.query(ln,predicate='intersects'):
    u=ln.project(F[i].centroid)/ln.length
    if u>.01 and ln.length*(1-u)>.06:tt.append(u);pp.append(np.array(F[i].centroid.coords[0]));cl.append(q['eye']+(q['top']-q['eye'])*u-p['shells'][i]['base']-p['shells'][i]['height'])
  tt=np.array(tt);pp=np.array(pp);Br.append(bil(pp)-sp.diags(1-tt)@bil(np.repeat(a[None],len(tt),0))-sp.diags(tt)@bil(np.repeat(b[None],len(tt),0)));cap.append(np.maximum(np.array(cl)-1.3,0))
SV=sp.vstack(Br).tocsr();cap=np.concatenate(cap);ns=len(cap);R=sp.vstack([R,SV*.5]).tocsr();old=np.r_[old,np.zeros(ns)];hi=np.r_[hi,cap*.5];lo=np.r_[lo,np.full(ns,-1e6)];ds=np.r_[ds,np.zeros(ns)]
I=sp.identity(n2);d1=sp.diags([-1,1],[0,1],(n2-1,n2));Gx=sp.kron(I,d1).tocsr();Gy=sp.kron(d1,I).tocsr();Lp=-(Gx.T@Gx+Gy.T@Gy)
# level pads: sites, landmarks, big footprints
pads=[shape(g)for g in p['openGround'].values()]+[shape(s['geometry'])for s in p['special65']]+[g for g in(shape(s['geometry'])for s in p['shells'])if g.area*1e6>1200]
pm=rasterize([(g,1)for g in pads if not g.is_empty],(n2,n2),transform=Affine(.046,0,-8.073,0,.046,-8.073),all_touched=True).astype(float).ravel()
px=np.minimum(pm.reshape(n2,n2)[:,:-1],pm.reshape(n2,n2)[:,1:]).ravel();py=np.minimum(pm.reshape(n2,n2)[:-1],pm.reshape(n2,n2)[1:]).ravel()
calm=z['calm'][::2,::2];target=z['target'][::2,::2].copy();built=z['built'][::2,::2];T2=L[0][::2,::2]
h,_=evolve(int(sys.argv[2])if len(sys.argv)>2 else 11,.8);h=gf(h.astype(float),1.5)
ctr=[(int(round((v['focus'][0]+8.05)/.046)),int(round((v['focus'][1]+8.05)/.046)))for v in p['centres']]
std=lambda q,s=7.5:3.7*np.sqrt(np.maximum(gf(q*q,s)-gf(q,s)**2,0))
q0=h-h.min();amp=target/np.maximum(std(h),.12*np.median(std(h)[built]))
def r1(q,i,j):
  w=gf(q[max(0,j-16):j+17,max(0,i-16):i+17],1.3)[5:-5,5:-5];return np.ptp(np.percentile(w,[2,98]))
yy,xx=np.mgrid[:n2,:n2]
free=np.flatnonzero(~f2.ravel());P=sp.identity(n2*n2).tocsc()[:,free]
def solve(Dt,it=7,D0=None):
  g=Dt.ravel();H=(Gx.T@Gx+Gy.T@Gy)*1.+Lp.T@Lp*.6+sp.identity(n2*n2)*.004
  b=H@g;Q=Gx.T@sp.diags(px*25)@Gx+Gy.T@sp.diags(py*25)@Gy;H=H+Q
  w=np.zeros(len(ds));tg=np.zeros(len(ds));x=None
  for k in range(it):
    M=(P.T@(H+R.T@sp.diags(w)@R)@P).tocsc();x=P@spsolve(M,P.T@(b+R.T@(w*tg)),permc_spec='MMD_AT_PLUS_A')
    s=R@x;tot=s+old;over=np.maximum(tot-hi,lo-tot);bad=over>-.15;tg=np.where(tot-hi>lo-tot,hi,lo)-old;w=np.where(bad,np.minimum(np.maximum(w*2.2,1.5),300),w*.5*(w>.3))
  return x.reshape(n2,n2),over
ring=gf((~f2).astype(float),3)
OUT=8
import heapq
def flood(h):
  o=f2.copy();o[0]=o[-1]=1;o[:,0]=o[:,-1]=1;w=np.full(h.shape,np.inf);q=[(h[j,i],j,i)for j,i in zip(*np.nonzero(o))]
  for v,j,i in q:w[j,i]=v
  heapq.heapify(q);H=h.tolist()
  while q:
    v,j,i=heapq.heappop(q)
    if v>w[j,i]:continue
    for a,b in((0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):
      y,x=j+a,i+b
      if 0<=y<n2 and 0<=x<n2:
        t=max(H[y][x],v)
        if t<w[y,x]:w[y,x]=t;heapq.heappush(q,(t,y,x))
  return w-h
f0=flood(T2);fill=np.zeros((n2,n2))
for outer in range(OUT):
  Dt=h*gf(amp,2.5)*calm+fill;X,over=solve(Dt,5 if outer<OUT-1 else 12)
  new=T2+X;num=np.zeros((n2,n2));den=np.full((n2,n2),.15);miss=[]
  for (i,j),c in zip(ctr,p['centres']):
    if c['name'].startswith('Farm'):continue
    q=target[j,i]/max(r1(new,i,j),2);miss.append(abs(np.log(q)));g=np.exp(-((xx-i)**2+(yy-j)**2)/2/10.**2);num+=g*np.log(np.clip(q,.5,2.2));den+=g
  say(outer,'mean miss',np.mean(miss).round(3),'over>0.5',int((over>.5).sum()),'max',over.max().round(2),'D',X.min().round(1),X.max().round(1))
  if outer in(3,4,5,6):e=np.maximum(flood(new)-f0,0);fill+=np.maximum(mx(e,3)*(e>0),0)*1.15+gf(e,1.5)*.3
  if outer<OUT-1:amp=np.clip(amp*np.exp(num/den),0,5*np.median(amp[built]))
ax=np.arange(701)/2;Y,Xg=np.meshgrid(ax,ax,indexing='ij');fine=mc(X,[Y,Xg],order=3,mode='nearest');fine[z['fix']]=0
np.savez_compressed(D+'/delta%s.npz'%sys.argv[2],d=fine.astype('float32'),amp=amp)
