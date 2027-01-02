import sys,numpy as np,ctypes,time
from scipy.ndimage import gaussian_filter as gf,zoom,maximum_filter as mx,minimum_filter as mn
from PIL import Image
D=sys.argv[1];z=np.load(D+'/zone.npz');fix=z['fix'];n2=351
f2=np.add.reduceat(np.add.reduceat(np.pad(fix,((0,1),(0,1))).astype(int),np.arange(0,702,2),0),np.arange(0,702,2),1)>0
so=ctypes.CDLL(D+'/ero.so');fp=np.ctypeslib.ndpointer('float32');so.step.argtypes=[fp,np.ctypeslib.ndpointer('uint8'),fp,ctypes.c_int]+[ctypes.c_float]*4+[fp]
def evolve(seed,diff,m=.45,N=220):
  rng=np.random.default_rng(seed);h=(rng.random((n2,n2))*.5+gf(rng.normal(size=(n2,n2)),7)*6).astype('float32');h-=h.min();h[f2]=0
  q=gf(rng.normal(size=(n2,n2)),14);up=(1+.5*q/q.std()).clip(.2,2.2).astype('float32')*.1;a=np.zeros_like(h);fx=f2.astype('uint8').copy()
  for k in range(N):
    so.step(h,fx,up,n2,46.,.02,m,12.,a);h=gf(h,diff);h[f2]=0;h=np.ascontiguousarray(h,'float32')
  return h,a
def shade(h,ex=5,scale=25):
  b=zoom(z['built'].astype(float),n2/701,order=0)>.5;v=h/np.percentile(h[b],97)*scale;g=np.gradient(v,46);s=np.clip(.75-(g[1]*.7-g[0]*.7)*ex,.2,1.15);c=np.stack([s*(165+v*3),s*(205-v),s*(170-v*2.5)],-1).clip(0,255).astype('uint8');c[f2]=(60,120,220);return c[::-1]
if __name__=='__main__':
  t=time.time();o=[]
  for s,d in[(3,.35),(3,.6),(11,.45),(11,.8)]:
    h,a=evolve(s,d);np.save(D+f'/e{s}_{d}.npy',h);print(s,d,h.max(),time.time()-t,flush=True);o.append(shade(h))
  Image.fromarray(np.vstack([np.hstack(o[:2]),np.hstack(o[2:])])).resize((1404,1404)).save(D+'/ero2.png')
