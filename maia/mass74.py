"""B74. Generate the 396 near and distant cell meshes from B77 in one pass."""
from collections import Counter,defaultdict
import blocks as b, pack73 as pack,region73 as r
from blocks import np,sh,Path,Point,struct,gzip,json
from checkroads73 import Probe
import sys
from shapely.ops import substring
def strata(m):
 # Take the lowest actual ground along each foundation. A cellar skirt
 # accommodates land graded between a frontage and the old survey.
 pts,ix=sh.get_coordinates(sh.segmentize(b.fp,.003),return_index=True)
 base=np.array([q['base'] for q in b.rows])
 pr=Probe(m,['soil','clay','walk','green','parking','asphalt','tram','path','apronroad'])
 H=pr.query(pts,base[ix])
 missing=np.where(~np.isfinite(H))[0]
 if len(missing):
  print('no land sample',len(missing),np.unique(ix[missing])[:15],flush=True)
  H[missing]=b.level(pts[missing])
 lo=base.copy();hi=base.copy()
 np.minimum.at(lo,ix,H);np.maximum.at(hi,ix,H)
 print('grade at walls',min(lo-base),max(hi-base),'above roof',np.where(hi>=base+[q['height']for q in b.rows])[0][:8],flush=True)
 return lo-.35,hi
def strips(g,normal,a,c):
 along=normal[::-1]*[1,-1]
 return g.intersection(sh.Polygon([normal*a-along*20,normal*a+along*20,normal*c+along*20,normal*c-along*20]))
def build(i,g,low,seat):
 q=b.rows[i];typ=b.z['types65'][q['type']];roof=q.get('crown',typ['roof'])
 angle=q['angle'];axis=np.array([np.cos(angle),np.sin(angle)]);n=axis[::-1]*[-1.,1.]
 height=q['height'];base=q['base'];top=height+base
 parts=[]
 def cap(poly,y,flip=False):
  a=b.tri(poly)
  if len(a):parts.append(b.xyz(a,y)[:,::-1] if flip else b.xyz(a,y))
 def sides(poly,a,c):
  e=b.sides(poly)
  if len(e):parts.append(b.wall(e,a,c))
 def step(poly,y,z,amount):
  inset=poly.buffer(-amount*.001,join_style='mitre')
  if inset.is_empty or inset.area<poly.area*.16 or z<=y:return poly,y
  sides(poly,y,z);cap(poly.difference(inset),z)
  return inset,z
 def block(poly,a,z):
  sides(poly,a,z);cap(poly,z)
 def profile(poly,y,knots,apex):
  # Cut the faces at every roof break and extrude the original perimeter
  # to the same vertices. No interior gable faces.
  for l,h in zip(knots[:-1],knots[1:]):
   slab=strips(poly,n,l-1e-7 if l==knots[0]else l,h+1e-7 if h==knots[-1]else h)
   if slab.is_empty or slab.area<1e-14:continue
   t=b.tri(slab)
   def z(p):return np.interp(p@n,knots,apex)
   if len(t):parts.append(b.xyz(t,z(t)))
   e=b.sides(slab)
   keep=np.ones(len(e),bool)
   for boundary in (l,h):
    if knots[0]<boundary<knots[-1]:keep&=~np.all(abs(e@n-boundary)<1.e-10,axis=1)
   if keep.any():parts.append(b.wall(e[keep],y,z(e[keep])))
 body=g;y=low
 if roof=='spire' and typ['entry']=='bank lobby':
  # Recess the public room inside the podium, on the planned door axis.
  # Its open floor is the continuous grade, no second slab over the walk.
  d=np.array(q['door']);edge=b.sides(g)
  v=edge[np.argmin(sh.distance(sh.linestrings(edge),Point(d)))]
  side=v[1]-v[0];side/=np.linalg.norm(side);run=side[::-1]*[-1,1]
  half=.0065*side;front=d-.001*run;back=d+.0055*run
  portico=g.intersection(sh.Polygon([front-half,front+half,back+half,back-half]))
  assert portico.area>.000055
  supports=g.difference(portico);y=base+7.6
  sides(supports,low,y);cap(supports,low,True);cap(portico,y,True)
  body,y=step(g,y,base+13,1.75)
 elif roof in ('awning','canopy','arch','vault'):
  # Keep the foot of a canopy open. The arch and station are flanked
  # by two end masses and span the approved entry axis.
  local=sh.get_coordinates(g)
  if roof in ('arch','vault'):
   d=np.asarray(q['door']);centre=np.array(g.centroid.coords[0])
   run=d-centre;run/=np.linalg.norm(run)
   side=run[::-1]*[-1,1];mid=d@side
   hw=min(.012 if roof=='vault' else .003,(np.ptp(local@side))*.27)
   opening=strips(g,side,mid-hw,mid+hw)
   supports=g.difference(opening)
  else:
   # Two narrow supports on each side with the central walk open.
   rect=sh.get_coordinates(g.minimum_rotated_rectangle)[:-1]
   centre=np.array(g.centroid.coords[0])
   posts=[Point(centre+(a-centre)*.72).buffer(min(.00145,np.sqrt(g.area)*.065),quad_segs=1)for a in rect]
   supports=g.intersection(sh.union_all(posts))
  assert supports.area>1.e-7
  y=base+height*(.58 if roof in ('arch','vault')else .79)
  sides(supports,low,y);cap(supports,low,True);cap(g.difference(supports),y,True)
 elif seat['builtM']-seat['doorM']>.15 and q.get('site')!='landmark':
  # A simple recessed stoop, entirely within this lot. Never extrude an
  # approach onto the walk, even where the door sits near a corner.
  foot=np.array(q['door']);edges=b.sides(g)
  e=edges[np.argmin(sh.distance(sh.linestrings(edges),Point(foot)))]
  tang=(e[1]-e[0])/np.linalg.norm(e[1]-e[0]);inward=tang[::-1]*[-1,1]
  rise=base-seat['doorM'];count=int(np.ceil(rise/.17))
  def threshold(depth):return foot+inward*(depth*.001)
  def cut(a,c):
   u=threshold(a);v=threshold(c);side=.00115*tang
   return sh.Polygon([u-side,u+side,v+side,v-side]).intersection(g)
  opening=cut(-.002,count*.30+.7)
  main=g.difference(opening)
  # Close the entry recess once above the ground storey. Upper sections
  # and all roof breaks keep their exact plan projection.
  y=base+min(2.35,height*.30)
  if typ['plan']=='podium'or roof=='terrace':y=min(y,base+min(height*.35,13)-.01)
  cap(g,low,True);cap(opening,y,True)
  sides0=b.sides(main)
  ext=sh.dwithin(g.boundary,sh.points(sides0.mean(1)),1.e-9)
  if ext.any():parts.append(b.wall(sides0[ext],low,y))
  for j in range(count):
   tread=cut(-.002 if j==0 else j*.30,(j+1)*.30+(.7 if j==count-1 else 0))
   z=base-rise*(count-j-1)/count
   if tread.area>1e-12:
    # Emit only the exposed treads and risers, with no coincident
    # double walls where two steps meet.
    cap(tread,z);e=b.sides(tread)
    exterior=sh.dwithin(g.boundary,sh.points(e.mean(1)),1.e-9)
    face=((e.mean(1)-foot)@inward<=(j*.3+.001)*.001)
    if exterior.any():parts.append(b.wall(e[exterior],low,z))
    keep=face&~exterior
    if j and keep.any():parts.append(b.wall(e[keep],z-rise/count,z))
    back=(e.mean(1)-foot)@inward
    inner=~exterior&~face
    if j<count-1:inner&=(back<((j+1)*.30-.001)*.001)
    if inner.any():parts.append(b.wall(e[inner,::-1],z,y))
 else:cap(g,low,True)
 if (typ['plan']=='podium' or roof=='terrace') and not q.get('crown'):
  body,y=step(body,y,base+min(height*.35,13),min(2.5,height*.035))
 if roof=='battlements':
  # A recessed court block and the four solid corner masses.
  body,y=step(body,y,top-7,3)
  z=top-4;sides(body,y,z)
  corners=sh.union_all([Point(p).buffer(.008,quad_segs=2).intersection(body)for p in sh.get_coordinates(body.exterior)[:-1]])
  cap(body.difference(corners),z);block(corners,z,top)
 elif roof in ('bell','spire','chimney'):
  steps={'bell':[(.53,1.9),(.78,1.1),(.90,1.0)],'spire':[(.24,1.7),(.83,2.2),(.94,1.1),(.97,3.5)],'chimney':[(.14,3.1),(.75,.5)]}
  for h,w in steps[roof]:body,y=step(body,y,base+h*height,w)
  block(body,y,top)
 elif roof in ('hip','mansard'):
  # Project a level ridge strip from the plan. The hip lowers at both ends.
  d=sh.get_coordinates(body)@n
  fall=min(height*.25,np.ptp(d)*180,3.5)
  inner=body.buffer(-min(np.ptp(d)*.39,fall*.0012),join_style='mitre')
  if inner.is_empty or inner.area<body.area*.04:inner=body.buffer(-np.ptp(d)*.12,join_style='mitre')
  if inner.is_empty:
   profile(body,y,[min(d),np.mean([min(d),max(d)]),max(d)],[top-fall,top,top-fall])
  else:
   sides(body,y,top-fall)
   t=b.tri(body.difference(inner));xyz=t.reshape(-1,2)
   upper=sh.dwithin(inner,sh.points(xyz),1.e-10).reshape(-1,3)
   parts.append(b.xyz(t,np.where(upper,top,top-fall)));cap(inner,top)
 elif roof in ('ridge','glass','steep','vault','saw','skillion','awning','canopy'):
  d=sh.get_coordinates(body)@n;lo,hi=min(d),max(d);mid=(lo+hi)/2
  dy=min(height*.21,(hi-lo)*180,9 if roof=='vault' else 3.5)
  if roof=='vault':knots=np.linspace(lo,hi,7);z=top-dy*(1-np.sin(np.linspace(0,np.pi,7)))
  elif roof=='saw':knots=lo+(hi-lo)*np.array([0,.42,.5,.92,1]);z=[top-dy,top,top-dy,top,top-dy]
  elif roof in ('skillion','awning','canopy'):knots=[lo,hi];z=[top-min(dy,height*.12),top]
  else:knots=[lo,mid,hi];z=[top-dy,top,top-dy]
  profile(body,y,knots,z)
 else:block(body,y,top)
 t=np.concatenate(parts).astype('<f4')
 cross=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
 t=t[np.sum(cross*cross,1)>1.e-12]
 if not np.isfinite(t).all() or abs(t[:,:,1].max()-top)>.005:raise ValueError((i,roof,t[:,:,1].max(),top))
 return t,roof
def save(path):
 b.read()
 seats=json.loads((path/'seat.json').read_text())
 assert len(seats)==len(b.rows)
 floor=np.array([s['footingM']for s in seats])
 for i,(q,s) in enumerate(zip(b.rows,seats)):
  assert s['id']==i and s['baseM']==q['base']
  q['base']=s['builtM']
 with gzip.GzipFile(b.here/'building-fits-74.json.gz','wb',mtime=0)as out:
  out.write(json.dumps(seats,separators=(',',':')).encode())
 cells=np.array(b.z['load67']['building']);uses=np.array([q['group'] for q in b.z['functions66']])
 xy=sh.get_coordinates(sh.centroid(b.fp));base=np.array([q['base'] for q in b.rows]);tops=base+np.array([q['height'] for q in b.rows])
 assert len(cells)==41961 and len(set(cells))==396
 near=defaultdict(list);far=defaultdict(list);buckets=defaultdict(list);offset=Counter();records=[]
 for i,q in enumerate(b.rows):
  if i%5000==0:print('blocks',i,flush=True)
  g=b.fp[i];cell=int(cells[i]);u=int(uses[i])
  try:t,roof=build(i,g,floor[i],seats[i])
  except Exception:print('ERROR',i,q['type'],q.get('crown'),g.bounds,flush=True);raise
  k='b%d_%d'%(u,cell)
  records.append([i,k,offset[k],len(t),q['base'],q['height'],q['floors'],roof])
  near[k].append(t);offset[k]+=len(t)
  # Distant landmarks and tall silhouettes retain their exact crowns.
  if q['height']>=52 or i>=41849:far['f%d_%d'%(u,cell)].append(t)
  else:
   x,y=xy[i];buckets[cell,int(x//.05),int(y//.05),int(tops[i]//10)].append(i)
 for (cell,*_),ids in sorted(buckets.items()):
  u=Counter(uses[ids]).most_common(1)[0][0]
  g=sh.oriented_envelope(sh.geometrycollections(b.fp[ids]))
  a=min(floor[ids]);z=max(tops[ids]);p=sh.get_coordinates(sh.orient_polygons(g))
  v=b.xyz(p,a);w=b.xyz(p,z)
  t=np.r_[np.stack([v[:-1],v[1:],w[1:],v[:-1],w[1:],w[:-1]],1).reshape(-1,3,3),w[[0,1,2,0,2,3]].reshape(-1,3,3)]
  far['f%d_%d'%(u,cell)].append(t.astype('<f4'))
 print('groups',len(set(cells)),'distant volumes',len(buckets),flush=True)
 np.savez(path/'buildings.npz',**{k:np.concatenate(v)for d in [near,far]for k,v in d.items()})
 (path/'records.json').write_text(json.dumps(records,separators=(',',':')))
if __name__=='__main__':save(Path(sys.argv[1]))
