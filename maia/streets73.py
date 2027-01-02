"""B73 street reservations and cross sections in the B77 frame."""
import numpy as np, shapely as sh, json, gzip, time, hashlib
from shapely.geometry import shape, box, Polygon, Point, LineString
from shapely.ops import substring
from collections import defaultdict,Counter
from pathlib import Path
import blocks as b, region73 as r
# Half widths in metres: running surface, parking/apron, verge, footway.
# B64 identifies uses. The section dimensions come from M-02.
bands=np.array([[10.05,2.55,3.6,5],[10.05,2.55,3.6,5],
 [6.6,2.55,2.35,4.6],[6.6,3.3,1.6,4.6],
 [3.25,2.35,0,4.1],[3.25,2.35,1.1,3.5],[3.25,0,0,3.5],[2.3,0,0,0],
 [3.25,0,2.35,3.5],[10.05,0,6.15,5],[0,0,0,2.5]])
def read():
 global cross,types,lines,ids,role,category,closed,paths,tram,rail,express,high,sections,exits,wet,events,railworks
 b.read();z=b.z
 # Only the 45 crossing roles, design references and exit names are
 # missing from the compact file. Verify B77's exact parent first.
 src=b.here/'plan-67.json.gz'
 assert hashlib.sha256(src.read_bytes()).hexdigest()==z['source67']
 old=json.load(gzip.open(src));cross=old['crossings64'];sections=old['sections64'];exits=old['exits'];events=old['motorProfiles']['events'];railworks=old['railWorks']['spans']
 del old
 closed={q['street']:q for q in cross if q['role']=='foot'}
 assert len(closed)==11 and len(cross)==45
 paths=[shape(q)for q in z['paths']]
 tram=shape(z['tram']['axis']);wet=shape(z['water'])
 rail=list(map(shape,z['rail']))
 express=list(map(shape,z['network']['motor']+z['network']['ramp']))
 high=express+rail
 # Merge adjacent links of the same section. The gallery itself remains
 # part of the named street, with a separate lower floor.
 runs=[]
 for i,a,c,k,tag in z['links67']:
  if tag=='walk':k=10
  if runs and runs[-1][0]==i and runs[-1][3]==k and abs(runs[-1][2]-a)<1e-7:runs[-1][2]=c
  else:runs.append([i,a,c,k])
 parts=[]
 for i,a,c,k in runs:
  g=b.streets[i]
  intervals=[(a,c)]
  if i in closed:
   q=closed[i];u,v=[e['at']*1.15 for e in q['ends']]
   intervals=[(a,min(u,c)),(max(v,a),c)]
  for lo,hi in intervals:
   if hi-lo>1e-7:parts.append((i,k,substring(g,lo,hi)))
 ids,category,lines=map(np.asarray,zip(*parts))
 types=np.cumsum(bands[category],axis=1)
def join(g):
 if not len(g):return Polygon()
 return sh.union_all(g)
def prep():
 global surfaces,ftp,tree,tramway,wetedge,footway
 # Use a separate spatial index for each course to keep boolean operations local.
 surfaces=[]
 for i in range(4):
  q=sh.buffer(lines,types[:,i]*.001,quad_segs=3,join_style='mitre',mitre_limit=1.5)
  turns=[Point(np.array(e['xy'])*1.15).buffer(.009+(.002 if i==3 else 0),quad_segs=5)for a in closed.values()for e in a['ends']]
  q=np.r_[q,turns];surfaces.append(sh.STRtree(q))
 tree=sh.STRtree(lines);ftp=sh.STRtree(b.fp)
 footway=join(sh.buffer(lines[category==10],.0025,quad_segs=3))
 tramway=tram.buffer(.00335,quad_segs=4)
 wetedge=wet.buffer(.009,quad_segs=2)
def local(tree,clip):
 a=tree.geometries[tree.query(clip)]
 if not len(a):return Polygon()
 p=sh.clip_by_rect(a,*clip.bounds)
 return join(sh.make_valid(p[~sh.is_empty(p)]))
def poly(g):
 if g.geom_type in ('Polygon','MultiPolygon') and g.is_valid:return g
 return join(b.pieces(sh.get_parts(sh.make_valid(g))))
def walk_beside_ramp():
 # The south kerb of street 19. Keep a walk between the kerb
 # and the climbing ramp. Widen after the ramp clears the walk.
 import fit73 as f
 road=f.metres(b.streets[19])
 d=np.arange(15.,134.,1.);c=f.station(road,d);n=-f.normal(road,d)
 w=np.interp(d,[15.,92.,133.],[8.68,8.68,16.1])
 def band(low,high):
  return Polygon(np.r_[c+n*np.broadcast_to(low,d.shape)[:,None],(c+n*high)[::-1]]*.001)
 return band(w,18.0),band(6.5,16.2)
def courses(bounds):
 # A narrow frontage loses verge, then parking. Preserve the outside
 # walk with a clearance envelope around every actual building.
 clip=box(*(np.array(bounds)+[-.015,-.015,.015,.015]))
 car,park,green,full=[local(t,clip)for t in surfaces]
 if full.is_empty:return {}
 e=ftp.query(clip)
 if len(e):
  # Only facades close enough to affect this street section matter.
  sh.prepare(full);near=b.fp[e];near=near[sh.intersects(full,near)]
  if len(near):
   fac=join(near)
   full=poly(full.difference(fac))
   # Limit the pedestrian reserve for each tier independently.
   shelter=fac.buffer(.0046,quad_segs=1,join_style='mitre',mitre_limit=1.2)
   park=park.difference(shelter);green=green.difference(shelter)
 # Narrow spans omit parking and planting. Walks stay on both banks.
 if wetedge.intersects(clip):
  w=wetedge.intersection(clip)
  full=poly(full.difference(w).union(full.intersection(w).intersection(car.buffer(.00255,quad_segs=2))))
  park=park.difference(w);green=green.difference(w)
 if clip.intersects(b.streets[19].interpolate(.065).buffer(.09)):
  cut,reuse=walk_beside_ramp()
  full=poly(full.difference(cut.difference(car)))
  park=park.difference(reuse);green=green.difference(reuse)
 slab=box(*bounds)
 full=poly(full.intersection(slab))
 car=poly(car.intersection(full))
 side=poly(full.difference(car))
 track=poly(tramway.intersection(full))
 car=poly(car.union(track))
 side=poly(full.difference(car))
 if footway.intersects(clip):
  park=park.difference(footway);green=green.difference(footway)
 return dict(full=full,asphalt=poly(car.difference(track)),tram=track,
  parking=poly(side.intersection(park)),green=poly(side.intersection(green).difference(park)),
  walk=poly(side.difference(green.union(park))))
def tile(i,j):
 return (i*.575,j*.575,(i+1)*.575,(j+1)*.575)
def plan():
 read();prep()
def generate(dst):
 # WKB scratch files are a regenerable intermediate, never a plan input.
 dst.mkdir(exist_ok=True,parents=True);start=time.time();n=0
 for i in range(-14,14):
  for j in range(-14,14):
   bounds=tile(i,j)
   if not surfaces[-1].query(box(*bounds),predicate='intersects').size:continue
   g=courses(bounds)
   if g:
    np.savez(dst/f'{i}_{j}.npz',**{name:np.frombuffer(a.wkb,dtype='u1')for name,a in g.items()})
    n+=1
  print(i,n,round(time.time()-start,2),flush=True)
if __name__=='__main__':
 import sys
 plan();generate(Path(sys.argv[1]))
