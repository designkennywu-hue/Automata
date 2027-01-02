from cuts import *
import rasterio as rio
from rasterio.windows import from_bounds
def get(c,j):
 _,k,_,x,y,L,_=c
 tile=f'N{int(y//3)*3:02}E{int(x//3)*3:03}'
 url=f'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{tile}_Map.tif'
 line=axis(c)
 d=np.arange(5,L,10)
 u,v=sh.get_coordinates(sh.line_interpolate_point(line,d)).T
 lons,lats=ll(k,u,v)
 with rio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_TIMEOUT=30):
  with rio.open(url) as f:
   w=from_bounds(min(lons)-.001,min(lats)-.001,max(lons)+.001,max(lats)+.001,f.transform).round_offsets().round_lengths()
   vals=f.read(1,window=w)
   i,h=rio.transform.rowcol(f.window_transform(w),lons,lats)
   samples=vals[i,h].tolist()
 q=dict(url=url,codes=samples)
 (cache/f'crop{j}.json').write_text(json.dumps(q))
 print(j,url,[(key,samples.count(key))for key in set(samples)],flush=True)
for j in [6,7,4,5]:get(cuts[j],j)
