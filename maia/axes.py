"""Check the actual triangle buffers against independent plan-axis samples."""
import numpy as np
import shapely as sh
from shapely.geometry import shape

def axes(plan,frame,streets,level):
 wet=shape(plan['water'])
 result={}
 def sample(line):
  for part in sh.get_parts(frame.intersection(line)):
   if not part.length:continue
   n=max(1,int(np.ceil(part.length*1000/3)))
   yield sh.line_interpolate_point(part,(np.arange(n)+.5)/n,normalized=True)
 def add(group,i,pts,y):
  if len(pts):result.setdefault(group,[]).append(np.column_stack([np.full(len(pts),i),sh.get_coordinates(pts)*[1000,-1000],y]))
 for i in np.flatnonzero(sh.intersects(streets,frame)):
  for pts in sample(streets[i]):
   h=level(sh.get_coordinates(pts),1);on=sh.dwithin(pts,wet,.012)
   add('asphalt',i,pts[~on],h[~on])
   add('span',i,pts[on],h[on])
   water=sh.contains(wet,pts)
   add('deck',i,pts[water],h[water]-1.12)
 for i,axis in enumerate(plan['rail']):
  line=shape(axis);s,h=np.array(plan['railProfiles']['grades'][i]).T
  for pts in sample(line):
   add('rail',i,pts,np.interp(sh.line_locate_point(line,pts),s,h))
 return {k:np.concatenate(v) for k,v in result.items()}

def probe(meshes,targets,stats):
 errors=[]
 for kind,s in targets.items():
  buffers=[v for k,v in meshes.items()if k.startswith(kind+'_')]
  v=np.concatenate(buffers).astype(float) if buffers else np.empty((0,3,3))
  # Only the top faces of the track or road, and the underside of the deck.
  v=v[np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0])[:,1]*(-1 if kind=='deck'else 1)>1.e-9]
  xy=v[:,:,[0,2]]
  tree=sh.STRtree(sh.polygons(xy))
  a,b=tree.query(sh.points(s[:,1:3]),predicate='dwithin',distance=.0002)
  o,u,w=xy[b].transpose(1,0,2)
  def cross(p,q):return p[:,0]*q[:,1]-p[:,1]*q[:,0]
  dx=s[a,1:3]-o;det=cross(u-o,w-o)
  j=cross(dx,w-o)/det;k=cross(u-o,dx)/det
  y=(v[b,:,1]*np.column_stack([1-j-k,j,k])).sum(axis=1)
  deviation=np.full(len(s),np.inf)
  np.minimum.at(deviation,a,abs(s[a,3]-y))
  missing=~np.isfinite(deviation);bad=(~missing)&(deviation>.15)
  stats[kind]=dict(points=len(s),axes=len(set(s[:,0])),missing=int(missing.sum()),wrong=int(bad.sum()),
    worstMetres=round(float(deviation[~missing].max(initial=0)),5))
  for issue,bits in [('missing',missing),('level',bad)]:
   for i in np.unique(s[bits,0]):
    p=int(np.argmax(np.where(bits&(s[:,0]==i),deviation,-1)))
    errors.append([kind,issue,int(i),s[p,1:].round(4).tolist(),None if missing[p]else round(float(deviation[p]),5)])
 return errors

def plant(meshes,s,which):
 # Pick the middle of a late, long local axis and edit every triangle at
 # that point. Restore from the exact arrays after running the normal scan.
 ids,counts=np.unique(s[:,0],return_counts=True)
 i=ids[counts>40][int(len(ids[counts>40])*(.74 if which=='missing' else .87))]
 p=s[s[:,0]==i][int(counts[ids==i][0])//2,1:3]
 save={}
 for k,v in list(meshes.items()):
  if not k.startswith('asphalt_'):continue
  g=v[:,:,[0,2]]
  keep=(g.min(axis=1)<=p+4).all(axis=1)&(g.max(axis=1)>=p-4).all(axis=1)
  if not keep.any():continue
  save[k]=v
  if which=='missing':meshes[k]=v[~keep]
  else:
   meshes[k]=v.copy();meshes[k][keep,:,1]+=3
 return int(i),save

def frontages(meshes,records):
 # Only the near vertical faces that start below the surveyed ground floor.
 # The first triangle of each wall has two copies of its far XY corner.
 segments=[];indices=[]
 for i,k,j,n,base,*_ in records:
  t=meshes[k][j:j+n]
  xy=t[:,:,[0,2]]
  mask=(t[:,0,1]<base-.01)&(t[:,2,1]>t[:,0,1])&(xy[:,1]==xy[:,2]).all(1)
  segments.append(xy[mask,:2]);indices.extend([i]*int(mask.sum()))
 return sh.linestrings(np.concatenate(segments)*[.001,-.001]),np.array(indices)

def intrusion(meshes,records,streets,kinds):
 lines,ids=frontages(meshes,records);tree=sh.STRtree(lines)
 road,wall=tree.query(streets,predicate='dwithin',distance=.0101)
 gap=sh.distance(streets[road],lines[wall])*1000
 limit=np.array([dict(avenue=10.05,collector=6.6,local=3.25,lane=2.3)[s]for s in kinds])
 hit=gap<limit[road]-.001
 return [['street through wall',int(i),int(j)]for i,j in sorted(set(zip(ids[wall[hit]],road[hit])))]

def widths(meshes,records,streets,kinds,frame):
 lines,ids=frontages(meshes,records)
 assert set(ids)=={r[0]for r in records}
 return wall_survey(lines,streets,kinds,frame)

def wall_survey(lines,streets,kinds,frame):
 tree=sh.STRtree(lines);report={}
 for kind in ('avenue','collector','local','lane'):
  runs=streets[kinds==kind]
  r=sh.get_parts(sh.intersection(runs,frame))
  r=r[sh.length(r)>.00001];length=sh.length(r)
  # Every two metres along the original surveyed tangent. Both rays must hit.
  i=np.repeat(np.arange(len(r)),np.ceil(length*500).astype(int))
  t=np.concatenate([(np.arange(n)+.5)/n for n in np.ceil(length*500).astype(int)])*length[i]
  def at(s):return sh.get_coordinates(sh.line_interpolate_point(r[i],s))
  p=at(t);u=at(np.minimum(t+.0023,length[i]))-at(np.maximum(0,t-.0023))
  normal=np.c_[-u[:,1],u[:,0]]/np.linalg.norm(u,axis=1)[:,None]
  sides=[]
  for sign in [-1,1]:
   rays=sh.linestrings(np.stack([p,p+sign*.06*normal],1))
   a,b=tree.query(rays,predicate='intersects')
   d=np.full(len(i),np.inf)
   np.minimum.at(d,a,sh.distance(sh.points(p[a]),sh.intersection(rays[a],lines[b])))
   sides.append(d)
  w=sum(sides)*1000;w=w[np.isfinite(w)]
  report[kind]=dict(samples=len(i),twoSided=len(w),wallMetresP10P50P90=np.percentile(w,[10,50,90]).round(2).tolist())
 return report

