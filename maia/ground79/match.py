import sys,numpy as np,time,json
from scipy.ndimage import gaussian_filter as gf,minimum_filter as mn,rotate,zoom
from scipy.signal import fftconvolve as fc
from PIL import Image
D=sys.argv[1];t0=time.time();K=np.load(D+'/kanto.npy').astype(float);sea=K<=.3
base=zoom(gf(mn(gf(K,2)[::4,::4],33),10),4,order=1);base=np.pad(base,((0,max(0,K.shape[0]-base.shape[0])),(0,max(0,K.shape[1]-base.shape[1]))),'edge')[:K.shape[0],:K.shape[1]]
rel=np.maximum(gf(K,2)-base,0);np.save(D+'/rel.npy',rel.astype('float32'))
z=np.load(D+'/zone.npz');fix=z['fix'];built=z['built']&(z['d']>230);L=np.load('maia/levels-64b.npz')['metres'][0]
import json as _j,gzip
water=np.array(Image.open(D+'/fixed.png').resize((701,701),0))[::-1];wat=(water==[60,120,220]).all(-1)
out=[]
def job(a):
  ang,fl,sc=a;st=4*sc # template px in real grid at 92 m/sc
  res=[];R=rel[::4,::4];Sx=sea[::4,::4].astype(float)
  def tm(m):
    q=m.astype(float)[::-1]if 0 else m.astype(float)
    if fl:q=q[:,::-1]
    q=rotate(q,ang,order=1,reshape=True);q=zoom(gf(q,2*sc/1.5),1/(4*1)/1*1/sc*1,order=1);return q
  # scale sc>1: real ground is stretched, so Maia covers a smaller real patch
  A,B,C,M=[tm(x)for x in(wat*3.+fix*1.,built,np.ones_like(fix),(L>430)&(~fix))]
  f=lambda X,T:fc(X,T[::-1,::-1],mode='valid')/T.sum()
  lo,hi,se,mt=f(R,A),f(R,B),f(Sx,C),f(R,M);hh=hi*1
  s=(hi-lo*1.0)/(lo+6)+.25*np.clip(mt/40,0,1.5);s[(se>.005)|(hi<9)|(hi>42)]=-9
  for _ in range(3):
    j,i=np.unravel_index(s.argmax(),s.shape);res.append((float(s[j,i]),ang,fl,sc,int(j)*4,int(i)*4,float(lo[j,i]),float(hi[j,i]),float(mt[j,i])));s[max(0,j-12):j+13,max(0,i-12):i+13]=-9
  return res
if __name__=='__main__':
  import multiprocessing as mp
  with mp.get_context('fork').Pool(6)as p:r=sum(p.map(job,[(a,f,s)for a in range(0,360,10)for f in(0,1)for s in(1.,1.4,1.8)]),[])
  r.sort(reverse=True);json.dump(r[:60],open(D+'/match.json','w'));print(time.time()-t0)
  for q in r[:14]:print([round(v,2)for v in q])
  for s in(1.,1.4,1.8):print(s,[round(v,2)for v in next(q for q in r if q[3]==s)])
