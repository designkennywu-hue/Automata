import sys,json,gzip,time,numpy as np,shapely as sh,scipy.sparse as sp,pickle
from scipy.sparse.linalg import spsolve
from shapely.geometry import shape
from scipy.ndimage import gaussian_filter as gf,zoom,maximum_filter as mx,minimum_filter as mn,map_coordinates as mc
from rasterio.features import rasterize
from rasterio.transform import Affine
from valley import so,n2,f2 as fall
D=sys.argv[1];t0=time.time();say=lambda*a:print('%.0fs'%(time.time()-t0),*a,flush=True)
z=np.load(D+'/zone.npz');p=json.load(gzip.open('maia/plan-77.json.gz'));L=np.load('maia/levels-64b.npz')['metres'].astype(float)
from rasterio.features import rasterize as RZ
AF=Affine(.046,0,-8.073,0,.046,-8.073);rs=lambda gs,t=True:RZ([(g,1)for g in gs if not g.is_empty],(n2,n2),transform=AF,all_touched=t).astype(bool)
wg=[shape(p['water'])]+[shape(g)for g in p['streams']];wat=rs([g.buffer(.008)for g in wg]);wu=sh.union_all(wg);sh.prepare(wu)
cr=[w.centroid.buffer(.075)for k in('avenue','collector','local','lane')for g in p['network'][k]for w in sh.get_parts(shape(g).intersection(wu))if not w.is_empty]
f2=fall|wat|rs(cr)|rs([shape(p['water']).buffer(.035)])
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
  tt=np.array(tt);pp=np.array(pp);Br.append(bil(pp)-sp.diags(1-tt)@bil(np.repeat(a[None],len(tt),0))-sp.diags(tt)@bil(np.repeat(b[None],len(tt),0)));cap.append(np.maximum(np.array(cl)-2.1,0))
SV=sp.vstack(Br).tocsr();cap=np.concatenate(cap);ns=len(cap);R=sp.vstack([R,SV*.5]).tocsr();old=np.r_[old,np.zeros(ns)];hi=np.r_[hi,cap*.5];lo=np.r_[lo,np.full(ns,-1e6)];ds=np.r_[ds,np.zeros(ns)]
I=sp.identity(n2);d1=sp.diags([-1,1],[0,1],(n2-1,n2));Gx=sp.kron(I,d1).tocsr();Gy=sp.kron(d1,I).tocsr();Lp=-(Gx.T@Gx+Gy.T@Gy)
# level pads: sites, landmarks, big footprints
pads=[shape(g)for g in p['openGround'].values()]+[shape(s['geometry'])for s in p['special65']]+[g for g in(shape(s['geometry'])for s in p['shells'])if g.area*1e6>1200]
pm=rasterize([(g,1)for g in pads if not g.is_empty],(n2,n2),transform=Affine(.046,0,-8.073,0,.046,-8.073),all_touched=True).astype(float).ravel()
px=np.minimum(pm.reshape(n2,n2)[:,:-1],pm.reshape(n2,n2)[:,1:]).ravel();py=np.minimum(pm.reshape(n2,n2)[:-1],pm.reshape(n2,n2)[1:]).ravel()
calm=z['calm'][::2,::2];target=z['target'][::2,::2].copy();built=z['built'][::2,::2];T2=L[0][::2,::2]
import ctypes
seed=int(sys.argv[2]);rg=np.random.default_rng(seed)
# level of the fixed things, spread smoothly between them
fl=f2.ravel();fr=np.flatnonzero(~fl);Bs=np.zeros(n2*n2);Bs[fl]=T2.ravel()[fl];A_=(-Lp).tocsr();town=rs([sh.Point(p['fort']).buffer(.2)])
pinB=(wat|rs([shape(g).buffer(.02)for g in p['rail']]))&~town;pb=pinB.ravel();fb=np.flatnonzero(~pb);Bs=np.zeros(n2*n2);Bs[pb]=T2.ravel()[pb];Bs[fb]=spsolve(A_[fb][:,fb].tocsc(),-(A_[fb][:,np.flatnonzero(pb)]@Bs[pb]));Bs=Bs.reshape(n2,n2)
from scipy.ndimage import distance_transform_edt as edt
tr_d=edt(~(fall&~wat))*46.;quiet=.3+.7*np.clip((tr_d-60)/420,0,1)
mtn=np.maximum(gf(T2-Bs,9),0);want=np.maximum(.42*target*built+.30*target*(1-built),0)
want=gf(want,5);want=np.maximum(want,mtn*1.08*np.clip((mtn-14)/25,0,1))*np.where(mtn>45,1,quiet)
def evolve2(U,N,h):
  a=np.zeros_like(h);fx=wat.astype('uint8').copy()
  for k in range(N):
    so.step(h,fx,U,n2,46.,.02,.42,14.,a);h=gf(h,.62);h[wat]=0;h=np.ascontiguousarray(h,'float32')
  return h
# real Yokohama/Tama ground at the best river match seeds both the starting surface and where hills grow
from scipy.ndimage import rotate
q=json.load(open(D+'/match.json'))[seed];ang,fx_,sc,rj,ri=q[1:6];KA=np.load(D+'/rel.npy').astype(float);sc=1.0
m0=rotate(np.ones((701,701)),ang,order=0,reshape=True).shape;pt=KA[rj:rj+m0[0],ri:ri+m0[1]];pt=np.pad(pt,((0,m0[0]-pt.shape[0]),(0,m0[1]-pt.shape[1])),'reflect')
rb=rotate(pt,-ang,order=1,reshape=True,mode='nearest');c=[(v-701)//2 for v in rb.shape];rl=rb[c[0]:c[0]+701,c[1]:c[1]+701]
if fx_:rl=rl[:,::-1]
rl=gf(rl,2)[::2,::2];say('patch',q[:6]);RP=((gf(rl,1.)+3)/(gf(rl,26)+3)).clip(.12,2.6);fm=np.clip((60-mtn)/40,0,1);RP=RP**(.3+.7*fm)
env=want*gf(RP,1.5);U=(env*.004+.002).astype('float32');h=(rg.random((n2,n2))*1.5+want*RP*1.15).astype('float32')
for k in range(3):
  h=evolve2(U,int(sys.argv[3]),h);r=gf(env,4)/np.maximum(gf(h.astype(float),6),.5);U=(U*np.clip(r,.3,3)).astype('float32');say('carve',k,'envelope error',np.median(abs(np.log(np.clip(r,.01,99)))[built]).round(2))
h=evolve2(U,int(sys.argv[3]),h).astype(float)
# valley-to-ridge shape from real ground: same ranks, Yokohama heights
KR=np.load(D+'/rel.npy')[1300:1900,1300:1900].astype(float);KR=gf(KR,2)[::2,::2];loc=np.maximum(gf(h,11),.5);kl=np.maximum(gf(KR,11),.5)
a_=(h/loc);b_=np.sort((KR/kl).ravel());rk=np.argsort(np.argsort(a_[~wat]))/max(1,(~wat).sum()-1);e_=a_.copy();e_[~wat]=np.interp(rk,np.linspace(0,1,len(b_)),b_);flat=np.clip((60-mtn)/40,0,1)
h=(flat*(.75*e_+.25*a_)+(1-flat)*a_)*loc;h[wat]=0;h=gf(h,1.);hraw=h.copy();cm=1-flat*1.;cm=gf(cm,2)
base=Bs-T2
# mountains keep today's height: even out the broad height, then bring the peak to today's 743.3 m
big=np.clip((mtn-30)/40,0,1);h=h*(1-big+big*np.clip(gf(mtn,5)/np.maximum(gf(h,5),1),.4,2));tt=Bs+h;pk=T2.max();over_=tt>560;k_=(pk-560)/max(tt.max()-560,1);h=np.where(over_,560+(tt-560)*k_-Bs,h);say('peak',(Bs+h).max(),'was',pk)
ctr=[(int(round((v['focus'][0]+8.05)/.046)),int(round((v['focus'][1]+8.05)/.046)))for v in p['centres']]
std=lambda q,s=16:3.7*np.sqrt(np.maximum(gf(q*q,s)-gf(q,s)**2,0))
q0=h;amp=np.ones((n2,n2))*np.median((target/np.maximum(std(h),1))[built])
def r1(q,i,j):
  w=gf(q[max(0,j-16):j+17,max(0,i-16):i+17],1.3)[5:-5,5:-5];return np.ptp(np.percentile(w,[2,98]))
yy,xx=np.mgrid[:n2,:n2]
free=np.flatnonzero(~f2.ravel());P=sp.identity(n2*n2).tocsc()[:,free]
def solve(Dt,it=7,D0=None):
  g=Dt.ravel();H=(Gx.T@Gx+Gy.T@Gy)*1.+Lp.T@Lp*2.5+sp.identity(n2*n2)*.004
  b=H@g;Q=Gx.T@sp.diags(px*7)@Gx+Gy.T@sp.diags(py*7)@Gy;H=H+Q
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
  Dt=h*(gf(amp,10)*(1-cm)+cm)+base+fill;X,over=solve(Dt,5 if outer<OUT-1 else 12)
  new=T2+X;num=np.zeros((n2,n2));den=np.full((n2,n2),.15);miss=[]
  for (i,j),c in zip(ctr,p['centres']):
    if c['name'].startswith('Farm'):continue
    q=target[j,i]/max(r1(new,i,j),2);miss.append(abs(np.log(q)));g=np.exp(-((xx-i)**2+(yy-j)**2)/2/15.**2);num+=g*np.log(np.clip(q,.5,2.2));den+=g
  say(outer,'mean miss',np.mean(miss).round(3),'over>0.5',int((over>.5).sum()),'max',over.max().round(2),'D',X.min().round(1),X.max().round(1))
  if outer in(3,4,5,6):e=np.maximum(flood(new)-f0,0);fill+=gf(e*(e>.4),2.)*1.5
  if outer<OUT-1:amp=np.clip(amp*np.exp(.8*num/den),.4*np.median(amp[built]),2.6*np.median(amp[built]))
ax=np.arange(701)/2;Y,Xg=np.meshgrid(ax,ax,indexing='ij');fine=mc(X,[Y,Xg],order=3,mode='nearest');fine[z['fix']]=0
np.savez_compressed(D+'/deltaR%s.npz'%('%s_%s'%(sys.argv[2],sys.argv[3])),real=hraw,d=fine.astype('float32'),amp=amp,fill=fill,pads=pm.reshape(n2,n2))
