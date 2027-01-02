"""Fixed baseline, controls and diagnostics for T-143. Project all four samples into km."""
from survey62 import *
from relief import elev
import shapely.affinity as af
from shapely.geometry.polygon import orient
from shapely.ops import substring
out=shots.parent/'B62'
out.mkdir(exist_ok=True)
frame=sh.box(-6,-6,6,6)
def pieces(g,d=2):
 g=sh.get_parts(g)
 return g[sh.get_dimensions(g)==d]
def join(a):
 return sh.union_all(list(a),grid_size=.000001)
def largest(g,limit=.01):
 parts=pieces(g)
 return sh.union_all(parts[sh.area(parts)>=limit])
def sealed(g):
 # Close sub-centimetre seams from overlaying independently clipped holdings.
 g=sh.set_precision(g,0)
 return g.buffer(.000005,join_style="mitre").buffer(-.000005,join_style="mitre")
def neighbourhoods(k):
 path=cache/('comparativeClean12'+k)
 if path.exists():return pickle.loads(path.read_bytes())
 a=Atlas(k);c=np.array(xy(k,*refs62[k][:2]));b=rect(*c,6000)
 def read(n,condition=lambda r:True):
  _,t,g=a.read(n,b,True);return sh.transform(g[[condition(i)for i in t]],lambda v:(v-c)/1000)
 streets=read('street')
 main=read('main')
 rail=read('rail',lambda r:r.get('railway')=='rail' and not r.get('service'))
 water=join(sh.buffer(read('water'),0))
 blocks=sh.get_parts(sh.polygonize(sh.get_parts(sh.node(sh.MultiLineString(sh.get_parts([*streets,*main,frame.boundary]).tolist())))))
 # Street polygons, using a smaller reporting cell within large unresolved faces.
 large=sh.area(blocks)>.06
 tiles=np.arange(-6,5.99,.16);x,y=np.meshgrid(tiles,tiles)
 cells=sh.box(x,y,x+.16,y+.16).ravel()
 ix,jx=sh.STRtree(cells).query(blocks[large],predicate='intersects')
 subdivisions=sh.get_parts(sh.intersection(blocks[large][ix],cells[jx]))
 blocks=np.r_[blocks[~large],subdivisions[sh.area(subdivisions)>.0005]]
 r=sh.transform(roofs(k),lambda v:(v-c)/1000)
 i,j=sh.STRtree(r).query(blocks,predicate='intersects')
 frac=np.bincount(i,weights=sh.area(sh.intersection(blocks[i],r[j])),minlength=len(blocks))/sh.area(blocks)
 built=largest(sealed(join(blocks[frac>=.06]).difference(water)))
 dense=largest(sealed(join(blocks[frac>=.25]).intersection(built)))
 green=read('green',lambda t:t.get('natural') in ('wood','wetland','scrub') or t.get('landuse')=='forest' or t.get('leisure')=='park')
 highway=read('main',lambda t:t.get('highway')in ('motorway','trunk','trunk_link','motorway_link'))
 result=dict(dense=dense,sub=built.difference(dense),built=built,wood=sh.buffer(sh.union_all(sh.buffer(green,0)),0),water=water,road=main,rail=rail,highway=highway,flow=read('flow',lambda t:t['waterway']in ('river','canal','stream')),street=streets)
 path.write_bytes(pickle.dumps(result,5));return result
def oldmap():
 import atlas
 r=atlas.getplan('C')
 return dict(dense=r['dense'],sub=r['outer'].difference(r['dense']),built=join([r['outer'],r['town'],r['villages']]),water=r['water'],road=sh.intersection(r['roads'],atlas.bounds),highway=r['hw'].intersection(atlas.bounds),rail=r['railway'].intersection(atlas.bounds),wood=r['wood'],street=r['local'],cause=[r['main'],r['hw'],r['railway'],r['water'].boundary,*r['farmtracks'],*r['local']])
def sample(geom,step):
 a=[];w=[];d=[]
 for poly in pieces(geom):
  p=orient(poly)
  for ring in [p.exterior,*p.interiors]:
   # take a first half-interval and a final weighted remainder
   start=np.arange(0,ring.length,step)
   weights=np.minimum(step,ring.length-start)
   t=start+weights/2
   def at(d):return sh.get_coordinates(sh.line_interpolate_point(ring,(t+d)%ring.length))
   v=at(min(.009,ring.length*.05))-at(-min(.009,ring.length*.05))
   a.extend(at(0));d.extend(v[:,::-1]*[1,-1]/np.maximum(1.e-10,np.linalg.norm(v,axis=1)[:,None]));w.extend(weights)
 return np.array(a),np.array(d),np.array(w)
def hill(k,p,v):
 xy1=np.array([p,p+.2*v])
 x,y=xy1.transpose(2,0,1)
 if k in refs62:
  a,b=xy(k,*refs62[k][:2]);h=elev(k,a+x*1000,b+y*1000)
 elif k=='C':
  from land import z
  h=z('C',x,y)
 else:
  from basin62 import height
  h=height(x,y)
 return h[1]-h[0]>=20
def matches(k,r):
 p,v,w=sample(r['built'],.010)
 lines=sh.get_parts(r['cause']);tree=sh.STRtree(lines)
 hit=np.ones(len(w),bool)
 for q in (0,-.008,.008):
  a=sh.points(p+q*v[:,::-1]*[1,-1]);idx=tree.nearest(a)
  hit&=sh.distance(a,lines[idx])<=.004
 return round(100*w[hit].sum()/w.sum(),2)
def diagnose(k,r):
 dense,sub,water,built=map(r.get,['dense','sub','water','built'])
 sh.prepare(sub);sh.prepare(dense)
 shore=water.buffer(.065);sh.prepare(shore)
 def edge(step):
  p,v,w=sample(dense,step);valid=np.abs(p).max(1)<5.9999
  p,v,w=p[valid],v[valid],w[valid]
  contact=sh.contains_xy(sub,*(p+.003*v).T)
  tags=np.select([contact,sh.contains_xy(shore,*p.T),hill(k,p,v)],['suburb','water','hill'],'open')
  return p,v,w,tags
 p,v,w,tags=edge(.01)
 contact={n:round(100*w[tags==n].sum()/w.sum(),2) for n in ['suburb','open','water','hill']}
 p,v,w,tags=edge(.2)
 # Intersect with actual outskirts. A vacant break terminates a depth reading.
 depth=[];sblocks=pieces(sub);index=sh.STRtree(sblocks)
 for a,n,t in zip(p,v,tags):
  g=sh.LineString([a,a+n*12])
  if t!='suburb':depth.append(0);continue
  q=sh.Point(a+n*.003)
  local=sblocks[index.nearest(q)]
  line=next((l for l in pieces(local.intersection(g),1) if l.distance(q)<.00001),None)
  depth.append(round(line.length*1000)if line else 0)
 areas=sorted([round(g.area,5)for g in pieces(built)if g.area>=.01],reverse=True)
 pct=np.round(np.percentile(depth,[10,50,90,100])).astype(int).tolist()
 result=dict(dense_km2=round(dense.area,3),built_km2=round(built.area,3),edge_km=round(w.sum(),3),shares=contact,n=len(p),zero=round(100*depth.count(0)/len(p),1),depth_m=pct,patches=len(areas),largest_pct=round(100*areas[0]/sum(areas),1),line_pct=matches(k,r)if 'cause'in r else None)
 print(k,result,flush=True)
 return dict(**result,patches_km2=areas,samples_xy_nxny_metres=np.c_[p,v,depth].round(5).tolist())
if __name__=='__main__':
 base={}
 for k in ['C','I','D']:
  base[k]=diagnose(k,oldmap()if k=='C' else neighbourhoods(k))
  (out/'baseline.json').write_text(json.dumps(base,indent=1))
 neighbourhoods('T')
