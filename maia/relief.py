"""Read Terrarium elevation codes as a numeric grid. Arrays in survey CRS."""
from index import *
import requests, concurrent.futures as futures
from PIL import Image
from io import BytesIO
from scipy.ndimage import map_coordinates
def slippy(x,y,z):
 return (x+180)/360*2**z,(1-np.arcsinh(np.tan(y*np.pi/180))/np.pi)*2**(z-1)
dem=cache/'elevation';dem.mkdir(exist_ok=True)
def tile(i):
 z,x,y=i;p=dem/f'{z}-{x}-{y}.png'
 for tries in range(4):
  try:
   if not p.exists():
    r=requests.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=25)
    r.raise_for_status();Image.open(BytesIO(r.content)).verify();p.write_bytes(r.content)
   data=np.asarray(Image.open(p),dtype='float32')
   return data[:,:,0]*256+data[:,:,1]+data[:,:,2]/256-32768
  except Exception as e:
   if tries>=3:raise
   time.sleep(2)
def elev(k,x,y,z=11):
 lon,lat=ll(k,x,y);u,v=slippy(lon,lat,z)
 l,b,r,t=int(np.min(u)),int(np.min(v)),int(np.max(u)),int(np.max(v))
 with futures.ThreadPoolExecutor(4) as pool:raw=list(pool.map(tile,[(z,i,j) for j in range(b,t+1) for i in range(l,r+1)]))
 grid=np.array(raw).reshape(t-b+1,r-l+1,256,256).transpose(0,2,1,3).reshape((t-b+1)*256,-1)
 return map_coordinates(grid,[(v-b)*256-.5,(u-l)*256-.5],order=1,mode='nearest')
if __name__=='__main__':
 for k,(x,y,X,Y,_) in areas.items():
  a,b=xy(k,x,y);c,d=xy(k,X,Y)
  u,v=np.meshgrid(np.linspace(a-4000,c+4000,16),np.linspace(b-4000,d+4000,16))
  h=elev(k,u,v);print(k,h.min(),h.max(),flush=True)
