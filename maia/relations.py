"""Add complex OSM sites, agricultural parcels and water including islands."""
from index import *
import osmium as osm
def run(k):
 rec={};factory=osm.geom.WKBFactory();a,b,c,d,_=areas[k]
 for r,K in regions.items():
  if K!=k:continue
  def filt():return osm.filter.KeyFilter('landuse','natural','waterway','leisure','amenity','building')
  fp=osm.FileProcessor(cache/(r+'.osm.pbf')).with_locations('sparse_mem_array').with_areas(filt()).with_filter(osm.filter.EntityFilter(osm.osm.AREA)).with_filter(filt())
  for w in fp:
   if w.from_way():continue
   t=dict(w.tags);j=layer(t)
   if j not in ['water','field','green','site','built','roof']:continue
   try:
    p=next(iter(next(iter(w.outer_rings())))).location
    if j!="water" and not (a-.18<p.lon<c+.18 and b-.18<p.lat<d+.18):continue
    g=sh.from_wkb(factory.create_multipolygon(w));g=sh.transform(g,tr(k).transform,interleaved=False)
    if not g.is_valid:g=g.buffer(0)
    if not g.intersects(sh.box(*xy(k,a,b),*xy(k,c,d))):continue
    rec[-w.orig_id()]=(j,t,g)
   except (RuntimeError,ValueError,StopIteration):continue
  del fp
 with (cache/(k+'.rels')).open('wb') as f:pickle.dump(rec,f,5)
 print(k,len(rec),flush=True)
if __name__=='__main__':
 for k in sys.argv[1:] or 'SDTIJ':run(k)
