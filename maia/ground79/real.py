import sys,numpy as np,requests,concurrent.futures as cf,time
from io import BytesIO
from PIL import Image
from pathlib import Path
from scipy.ndimage import map_coordinates as mc,gaussian_filter as gf,minimum_filter as mn,rotate,zoom,uniform_filter as uf
D=Path(sys.argv[1]);Zm=13;t0=time.time()
# west Tokyo, Tama, Kawasaki, Yokohama, Miura: 139.20-139.75 E, 35.25-35.80 N
def sl(lon,lat):return (lon+180)/360*2**Zm,(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*2**(Zm-1)
x0,y0=map(int,sl(139.20,35.80));x1,y1=map(int,sl(139.75,35.25))
def t(i):
  p=D/'gsi'/('%d-%d-%d.png'%i)
  if not p.exists():
    for k in range(3):
      r=requests.get('https://cyberjapandata.gsi.go.jp/xyz/dem_png/%d/%d/%d.png'%i,timeout=20)
      if r.status_code==404:return np.full((256,256),-1.)
      if r.ok:p.write_bytes(r.content);break
      time.sleep(1)
  a=np.asarray(Image.open(p).convert('RGB')).astype(float);v=a[...,0]*65536+a[...,1]*256+a[...,2];return np.where(v==2**23,-1,np.where(v>2**23,v-2**24,v)*.01)
ids=[(Zm,i,j)for j in range(y0,y1+1)for i in range(x0,x1+1)]
with cf.ThreadPoolExecutor(6)as e:raw=list(e.map(t,ids))
g=np.array(raw).reshape(y1-y0+1,x1-x0+1,256,256).transpose(0,2,1,3).reshape((y1-y0+1)*256,-1);res=40075016.7/2**Zm/256*np.cos(np.radians(35.52))
h=zoom(gf(g,23/res/2.5),res/23,order=1)[::-1];np.save(D/'kanto.npy',h.astype('float32'));print(len(ids),'tiles',h.shape,'km',np.array(h.shape)*.023,time.time()-t0)
v=np.clip(h/160,0,1);gy,gx=np.gradient(h,23);s=np.clip(1-(gx*.7+gy*-.7)*2.5,.4,1.3);c=np.stack([np.interp(v,[0,.1,.3,.6,1],k)*s for k in((190,226,246,234,140),(218,234,200,140,84),(200,190,130,100,88))],-1).clip(0,255).astype('uint8');c[h<=.3]=(84,140,200);Image.fromarray(c[::-1]).resize((h.shape[1]//2,h.shape[0]//2)).save(D/'kanto.png')
