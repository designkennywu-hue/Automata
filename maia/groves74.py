"""T-170 tree lines and town defences. All coordinates in B77 kilometres."""
from landscape74 import *
import fit73 as fit
def reserve():
 z=b.z
 widths=np.maximum(s.types[:,3]+2.,s.types[:,0]+4.)*.001
 lines=sh.buffer(s.lines,widths,quad_segs=3,join_style='mitre',mitre_limit=1.5)
 def km(g):return sh.transform(g,lambda a:a*.001)
 corridors=[km(g).buffer(.024 if i<4 else .011,quad_segs=3)for i,g in enumerate(fit.fit)]
 corridors.extend([p.buffer(.009)for p in s.rail]+[p.buffer(.005)for p in s.paths])
 corridors.extend([shape(a['outline'])for a in z['glades']])
 corridors.extend([shape(z['water']).buffer(.001),shape(z['wall']).boundary.buffer(.006)])
 for a in z['anchors']:corridors.append(shape(a['path']).buffer(.008))
 # Make an opening between the hill road and each planned viewing point.
 # Thin a glade only as far as the rising terrain enters the sight cone.
 for a in z['lookouts66']+z['views66']:
  p=np.array(a['start']);eye=a['eye']
  corridors.append(Point(p).buffer(.021))
  if 'roadPoint' in a:corridors.append(sh.LineString([a['roadPoint'],p]).buffer(.007))
  if a.get('rest'):
   # A rest still needs room to see across the road and the cutting.
   az=np.deg2rad(a['bearing']);v=np.array([np.sin(az),np.cos(az)])
   corridors.append(Point(p).buffer(.048).union(Point(p+.088*v).buffer(.055)).convex_hull)
   continue
  q=np.array(a['end']);l=np.linalg.norm(q-p);f=np.linspace(0,1,round(l/.007)+1)
  v=p+f[:,None]*(q-p);top=a['top']
  mask=b.level(v)+17>eye+(top-eye-10)*f
  changes=np.flatnonzero(np.diff(np.r_[False,mask,False]))
  for lo,hi in changes.reshape(-1,2):
   start=max(lo-2,0);end=min(hi+1,len(v)-1)
   near=Point(v[start]).buffer(.025+.020*np.exp(-l*f[start]*3))
   far=Point(v[end]).buffer(.025+.020*np.exp(-l*f[end]*3))
   corridors.append(near.union(far).convex_hull)
 combined=sh.union_all([shape(z['wood']),shape(z['scrub'])])
 sh.prepare(combined)
 take=sh.intersects(combined,lines)
 corridors.extend(lines[take])
 buildings=np.where(sh.intersects(combined,sh.buffer(b.fp,.009,quad_segs=2)))[0]
 corridors.extend(sh.buffer(b.fp[buildings],.008,quad_segs=3))
 corridors.extend([sh.LineString(z['functions66'][i]['approach']).buffer(.003) for i in buildings if len(z['functions66'][i]['approach'])>=2])
 return sh.union_all(corridors,grid_size=.0000001)
def pieces(geom):
 p=sh.get_parts(sh.get_parts(geom));return p[(sh.get_type_id(p)==3)&(sh.area(p)>1e-13)]
def divide(g,step):
 # Intersect once per row, then work on short runs across the contour.
 lines=np.arange(-7.,7.+step,step)
 rows=sh.intersection(sh.box(-7.,lines[:-1],7.,lines[1:]),g)
 tiles=[]
 for y,G in zip(lines,rows):
  if G.is_empty:continue
  v=sh.box(lines[:-1],y-.00001,lines[1:],y+step+.00001)
  tiles.extend(pieces(sh.intersection(v,G)))
 return b.tri(np.array(tiles))
def strip(t):
 # Keep one directed outer edge for the timber skirt. Match the cap after
 # converting to device precision, so two adjoining tiles share their edge.
 a=np.ascontiguousarray(t.reshape(-1,3)).view('V12').ravel()
 _,i=np.unique(a,return_inverse=True)
 i=i.ravel();j=np.roll(i.reshape(-1,3),-1,1).ravel()
 c=(np.minimum(i,j).astype('uint64')<<32)|np.maximum(i,j).astype('uint64')
 _,k,n=np.unique(c,return_index=True,return_counts=True)
 k=k[n==1];v=t.reshape(-1,3)
 return np.stack([v[k],v[k//3*3+(k+1)%3]],1)
def wood(g,pr,name):
 dry=name=='scrub'
 # Model one sloping forest margin, not a vertical roadside face. The
 # interior break follows the original outline, from glades to river cuts.
 width=.007 if dry else .016
 core=sh.segmentize(clean(g.buffer(-width,quad_segs=2).simplify(.001)),.022)
 border=clean(sh.segmentize(g,.017).difference(core))
 # Both sides of the break must share exactly the same height nodes.
 t=np.concatenate([divide(core,.046),divide(border,.046)])
 points,rev=np.unique(t.reshape(-1,2),axis=0,return_inverse=True)
 rev=rev.ravel()
 base=b.level(points);land=pr.query(points,base)
 edge=sh.STRtree(sh.linestrings(b.sides(g)))
 dist=sh.distance(edge.geometries[edge.nearest(sh.points(points))],sh.points(points))
 x,y=points.T
 crown=np.clip(dist/width,0,1)
 # Use broad stands, with a lower line on exposed ground.
 high=np.sin(63*x+24*y)*np.cos(70*y-15*x)+.6*np.sin(x*136-114*y)
 toe=.32+.24*np.sin(x*73+y*81)+.17*np.sin(x*154-y*143)
 # Low copses at irregular intervals break long margins beside straight roads.
 hollow=np.clip(.44+.38*np.sin(x*39+y*49)+.36*np.sin(x*77-y*56),0,1)
 crown*=1-.66*hollow**2*np.clip((.06-dist)/.04,0,1)
 h=np.where(np.isfinite(land),land,base)+np.maximum(.08,toe)+crown*((3.1+high*.7)if dry else (10.6+3.*high))
 top=b.xyz(t,h[rev].reshape(-1,3)).astype('f4')
 e=strip(top);xy=e[:,:,[0,2]]*[.001,-.001]
 p=xy.reshape(-1,2);z=b.level(p);floor=pr.query(p,z)
 y=np.fmin(z,floor)-2.5
 side=b.wall(xy,y.reshape(-1,2),e[:,:,1])
 print(name,len(top),'crown',len(side),'skirt','missing',np.isnan(floor).sum(),flush=True)
 return np.concatenate([top,side])
def curtain(pr,mesh):
 z=b.z;wall=shape(z['wall']);loop=wall.boundary
 # The four open axes in B77 end in mid-walk after the street widening.
 # Carry the ring above that full walk on a single lintel at each gate.
 band=loop.buffer(.00136,quad_segs=3,join_style='mitre',mitre_limit=1.35)
 results=[];clear=[];mouths=[]
 for i in z['wallPlan']['gateStreets']:
  road=b.streets[i]
  reserve=s.types[s.ids==i,3].max()
  for p in sh.get_parts(road.intersection(loop)):
   opening=road.buffer((reserve+1.25)*.001).intersection(p.buffer(.063))
   throat=clean(band.intersection(opening));assert not throat.is_empty
   wings=road.buffer((reserve+4.9)*.001).intersection(p.buffer(.063))-opening
   towers=clean(loop.buffer(.0021).intersection(wings))
   clear.append(opening);mouths.append((i,reserve,throat,towers))
 def foundation(points):
  xy=points.reshape(-1,2);z=pr.query(xy,b.level(xy));assert np.isfinite(z).all()
  return z.reshape(points.shape[:-1])
 for i,reserve,throat,towers in mouths:
  d=sh.segmentize(throat,.002)
  v=b.sides(d);h=foundation(v);soffit=h.max()+5.9;roof=soffit+2.5
  def closed(g,low,high):
   cut=b.tri(g)
   return np.concatenate([b.xyz(cut,high),b.wall(b.sides(g),low,high),b.xyz(cut,low)[:,::-1]])
  mesh['gate'].append(closed(throat,soffit,roof))
  mesh['gate'].append(closed(towers,foundation(b.sides(towers)).min()-1.1,roof+2.3))
  results.append(dict(street=i,centre=list(throat.centroid.coords[0]),widthM=2*(reserve+1.25),soffitM=soffit,topM=roof))
 body=clean(band-sh.union_all(clear))
 towers=sh.union_all([t for _,_,_,t in mouths])
 # No coincident tower and curtain surfaces.
 body=sh.segmentize(clean(body-towers),.0035)
 t=b.tri(body);y=foundation(t);e=b.sides(body);base=foundation(e)
 mesh['stone'].extend([b.xyz(t,y+z['wallHeightM']),b.wall(e,base-1.8,base+z['wallHeightM'])])
 return results
def generate(dst,trial=False):
 import crowns74
 palette.update(crowns74.colours)
 s.read();fit.read()
 stop=reserve()
 m,_=pack.load(dst/'field.bin.gz')
 # The foot-only approaches around road ends can lie outside the street
 # centreline reserve. Protect their actual widened landings and walks.
 walks=np.concatenate([v for k,v in m.items()if k.startswith('walk_')])
 paths=sh.polygons(walks[:,:,[0,2]].astype(float)*[.001,-.001])
 margin=sh.union_all([shape(b.z['wood']),shape(b.z['scrub'])]).difference(stop)
 sh.prepare(margin)
 exposed=paths[sh.intersects(margin,paths)]
 if len(exposed):
  extra=sh.union_all(exposed).buffer(.0015,quad_segs=3)
  stop=sh.union_all([stop,extra],grid_size=.0000001)
 print('reservations',round(stop.area,3),'extra walk faces',len(exposed),flush=True)
 del walks,paths
 pr=Probe(m,['soil','clay','walk','parking','asphalt','green','tram','apronroad','path']);del m
 mesh=defaultdict(list);stats={}
 for name in ['wood','scrub']:
  g=shape(b.z[name]);a=g.area
  g=clean(g.difference(stop,grid_size=1e-7))
  # Ignore isolated survey flakes smaller than one square metre.
  polys=pieces(g);g=sh.multipolygons(polys[sh.area(polys)>=1.e-6])
  stats[name]=dict(plannedKm2=a,builtKm2=g.area,groups=len(g.geoms))
  stats[name]['masses']=crowns74.edge_blocks(g,pr,name,mesh,trial)
 stats['gates']=curtain(pr,mesh)
 print(stats,flush=True)
 del pr
 result=defaultdict(list)
 for name,parts in mesh.items():r.emit(result,name,np.concatenate(parts))
 cells=defaultdict(list)
 for k,t in r.seal(result).items():
  name,key=k.split('_');cells[key].append((name,palette[name],t))
 meta,data=raw(dst/'field.bin.gz');blobs=[data]
 for key,parts in cells.items():append(meta,blobs,'grove',key,parts)
 meta['stats']['landscape']=stats
 finish(meta,blobs,b.here/'world.bin.gz','trial' if trial else 'landscape')
if __name__=='__main__':generate(Path(sys.argv[1]),'--trial' in sys.argv)
