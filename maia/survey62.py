"""Fill out the 12 km windows directly from the same Geofabrik snapshots as B60."""
from ink import *
import osmium as o
refs62={'I':(8.886,45.337,'Vigevano  /  Ticino'),'D':(11.076,49.451,'Nuremberg  /  Pegnitz'),'T':(120.966,23.971,'Puli  /  basin rim')}
def roofs(k):
 p=cache/('full12'+k)
 if p.exists():return pickle.loads(p.read_bytes())
 c=np.array(xy(k,*refs62[k][:2]));b=rect(*c,6250)
 ex,ey=ll(k,*np.array(sh.box(*b).exterior.coords).T)
 factory=o.geom.WKBFactory();raw=[]
 file=cache/(next(n for n,a in regions.items() if a==k)+'.osm.pbf')
 processor=o.FileProcessor(file).with_locations('sparse_mem_array').with_filter(o.filter.EntityFilter(o.osm.WAY)).with_filter(o.filter.KeyFilter('building'))
 for w in processor:
  if len(w.nodes)<4 or not w.is_closed() or w.tags.get('building')=='no':continue
  pt=w.nodes[0].location
  if not pt.valid() or not (ex.min()<pt.lon<ex.max() and ey.min()<pt.lat<ey.max()):continue
  try:raw.append(bytes.fromhex(factory.create_linestring(w)))
  except (RuntimeError,ValueError):pass
 g=sh.transform(sh.from_wkb(raw),tr(k).transform,interleaved=False)
 a,idx=sh.get_coordinates(g,return_index=True)
 g=sh.polygons(sh.linearrings(a,indices=idx));bad=~sh.is_valid(g);g[bad]=sh.buffer(g[bad],0)
 g=sh.clip_by_rect(g,*b);g=g[sh.area(g)>9]
 print(k,len(g),sh.area(g).sum()/1e6,flush=True)
 p.write_bytes(pickle.dumps(g,5));return g
if __name__=='__main__':
 for k in 'DIT':roofs(k)
