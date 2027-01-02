import sys,json,gzip,numpy as np
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
D=sys.argv[1];z=np.load(D+'/zone.npz');d=np.load(D+'/delta%s.npz'%sys.argv[2])['d'];L=np.load('maia/levels-64b.npz')['metres'];p=json.load(gzip.open('maia/plan-77.json.gz'))
T=L[0];N=T+d
def m(h,i,j,r=22):
  w=gf(h[max(0,j-r-9):j+r+10,max(0,i-r-9):i+r+10].astype(float),2.6);return w
def rng(h,i,j):w=m(h,i,j)[9:-9,9:-9];return np.ptp(np.percentile(w,[2,98]))
tab=[]
for q in p['centres']:
  i,j=[int(round((v+8.05)/.023))for v in q['focus']];tab.append((q['id'],q['name'],rng(T,i,j),rng(N,i,j),z['target'][j,i]))
for t in tab[:30]+[t for t in tab if t[0]in(30,31,41,42,44,55,56,57,112)]:print(*[round(float(v),1)if not isinstance(v,(str,int))else v for v in t])
v=[t[3]for t in tab if t[1][:4]!='Farm'];print('median district',np.median(v),'under 10:',[(t[1],round(float(t[3]),1))for t in tab if t[3]<10])
def sh(h):
  g=np.gradient(gf(h.astype(float),.7),23);s=np.clip(.8-(g[1]*.7-g[0]*.7)*4,.25,1.2);e=h-gf(h*0+300,1);v=np.clip((h-298)/100,0,1);st=[0,.1,.25,.45,.7,1];c=[(190,218,200),(224,233,190),(244,222,150),(232,172,104),(196,112,84),(150,90,90)]
  o=np.stack([np.interp(v,st,[k[a]for k in c])*s for a in range(3)],-1).clip(0,255).astype('uint8');return o
W=np.array(Image.open(D+'/fixed.png').resize((701,701),0))[::-1];wat=(W==[60,120,220]).all(-1);blk=(W==[40,40,40]).all(-1)|(W==[220,60,40]).all(-1)
def pic(h):o=sh(h);o[wat]=(70,130,210);o[blk]=(60,60,60);return o[::-1]
Image.fromarray(np.hstack([pic(T)[90:610,90:640],pic(N)[90:610,90:640]])).resize((1980,936),1).save(D+'/ba%s.png'%sys.argv[2])
