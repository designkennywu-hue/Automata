"""Isolate study layers and project once into local UTM metres."""
from survey import *
import shapely as sh, numpy as np,pyproj,pickle,sys,time
from functools import lru_cache
@lru_cache(None)
def tr(k):return pyproj.Transformer.from_crs(4326,areas[k][-1],always_xy=True)
def xy(k,x,y):return tr(k).transform(x,y)
def ll(k,x,y):return tr(k).transform(x,y,direction='INVERSE')
def layer(t):
 g=t.get
 if 'building' in t and t['building']!='no':return 'roof'
 if g('highway') in ['motorway','trunk','primary','secondary','tertiary','motorway_link','trunk_link','secondary_link','primary_link','tertiary_link']:return 'main'
 if g('highway') in ['residential','living_street','unclassified','pedestrian','road']:return 'street'
 if g('highway') in ['service','track','path','footway','cycleway','steps','bridleway']:return 'path'
 if g('railway') in ['rail','light_rail','subway','tram','narrow_gauge','monorail']:return 'rail'
 if g('natural')=='water' or g('waterway')=='riverbank' or g('landuse')=='reservoir':return 'water'
 if g('waterway') in ['river','canal','stream','ditch','drain']:return 'flow'
 if g('landuse') in ['meadow','farmland','farmyard','plant_nursery','allotments','orchard','vineyard','greenhouse_horticulture','paddy']:return 'field'
 if g('boundary')=='agricultural_park':return None
 if g('landuse') in ['forest','grass','recreation_ground','village_green','cemetery'] or g('natural') in ['wood','scrub','grassland','wetland'] or g('leisure') in ['park','garden','playground','pitch','sports_centre','recreation_ground','golf_course','nature_reserve']:return 'green'
 if g('amenity') in ['hospital','parking','school','university','college','place_of_worship','prison','marketplace','bus_station','kindergarten','fuel','fire_station','clinic','police'] or g('aeroway')=='aerodrome' or g('landuse') in ['industrial','railway','retail','commercial','construction','education']:return 'site'
 if g('landuse')=='residential':return 'built'
def generate(k):
 seen=set();ls=[]
 for r,a in regions.items():
  if a!=k:continue
  file=cache/(r+'.ways')
  while not file.exists():time.sleep(5)
  with file.open('rb') as f:
   while True:
    try:i,t,b=pickle.load(f)
    except EOFError:break
    j=layer(t)
    if j and i not in seen:
     seen.add(i);ls.append((i,j,t,b))
 ids,L,T,B=zip(*ls);del ls,seen
 G=sh.from_wkb(B);del B
 G=sh.transform(G,tr(k).transform,interleaved=False)
 print(k,len(G),flush=True)
 for name in set(L):
  ii=np.where(np.array(L)==name)[0]
  h=G[ii]
  if name in ('green','site','field','water','roof','built'):
   a=sh.is_closed(h)&(sh.get_num_coordinates(h)>=4)
   coords,ix=sh.get_coordinates(h[a],return_index=True);h=sh.polygons(sh.linearrings(coords,indices=ix));ii=ii[a]
   valid=sh.is_valid(h)
   h[~valid]=sh.buffer(h[~valid],0)
  with (cache/(k+'-'+name+'.pkl')).open('wb') as f:pickle.dump((np.array(ids)[ii],np.array(T,dtype=object)[ii],h,sh.bounds(h)),f,5)
 (cache/(k+'.ok')).touch()
class Atlas:
 def __init__(self,k):
  self.k=k;self.data={}
  p=cache/(k+'.rels')
  self.rel=pickle.load(p.open('rb')) if p.exists() else {}
 def load(self,n):
  if n not in self.data:
   with (cache/(self.k+'-'+n+'.pkl')).open('rb') as f:self.data[n]=pickle.load(f)
   extra=[(i,t,g) for i,(name,t,g) in self.rel.items() if name==n and layer(t)==n]
   if extra:
    i,t,g=map(np.array,zip(*extra))
    self.data[n]=tuple(np.concatenate([a,b]) for a,b in zip(self.data[n],(i,t,g,sh.bounds(g))))
  return self.data[n]
 def read(self,n,b,clip=False):
  ids,t,g,bb=self.load(n);x,y,X,Y=b
  m=(bb[:,0]<X)&(bb[:,1]<Y)&(bb[:,2]>x)&(bb[:,3]>y)
  ids,t,g=ids[m],t[m],g[m]
  if clip:
   g=sh.clip_by_rect(g,*b);a=~sh.is_empty(g)
   ids,t,g=ids[a],t[a],g[a]
  return ids,t,g
def rect(x,y,r):return (x-r,y-r,x+r,y+r)
if __name__=='__main__':
 for k in sys.argv[1:] or 'DTSIJ':
  if not (cache/(k+'.ok')).exists():generate(k)
