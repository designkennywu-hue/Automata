"""Compile the approved plan into flat, metre-scale triangles. No editor offsets."""
from pathlib import Path
import numpy as np, shapely as sh
from shapely.geometry import shape,box,LineString as L,Point
from shapely.ops import substring
from scipy.ndimage import map_coordinates
from collections import defaultdict, Counter
import gzip,base64,io,json,hashlib,struct,time
here=Path(__file__).resolve().parent
shots=here.parent/'capital/chunk/shots/maia/B77'
source=here/'plan-77.json.gz'
scale=1.15
bounds=tuple(v*scale for v in (.2,-1.30,1.70,.90))
frame=box(*bounds)
def read():
 global z,grid,streets,kinds,rows,fp,ids
 z=json.load(gzip.open(source))
 grid=np.load(io.BytesIO(base64.b64decode(z['levelGrid']['b64npz'])))['metres']
 kinds=np.array([k for k,q in list(z['network'].items())[2:]for _ in q])
 streets=np.array([shape(g)for k,q in list(z['network'].items())[2:]for g in q])
 rows=z['shells']+z['special65'];fp=np.array([shape(q['geometry'])for q in rows])
 ids=np.where(sh.intersects(fp,frame))[0]
def level(xy,k=0):
 return map_coordinates(grid[k],((np.array(xy).reshape(-1,2)[:,::-1]/scale+7)*50).T,order=1,mode='nearest').astype(float)
def xyz(xy,h):
 xy=np.asarray(xy);return np.stack((xy[...,0]*1000,np.broadcast_to(h,xy.shape[:-1]),-xy[...,1]*1000),-1)
def pieces(g):
 a=sh.get_parts(g);return a[(sh.get_type_id(a)==3)&(sh.area(a)>1e-14)]
def tri(g):
 b=sh.get_parts(sh.constrained_delaunay_triangles(g))
 return sh.get_coordinates(sh.orient_polygons(b)).reshape(-1,4,2)[:,:3].copy()
def sides(g):
 r=sh.get_rings(sh.orient_polygons(pieces(g)));xy,ix=sh.get_coordinates(r,return_index=True)
 return np.stack([xy[:-1],xy[1:]],1)[np.diff(ix)==0]
def wall(e,a,b):
 # Rings are CCW on the top. Face the outside of the prism.
 q=xyz(e,a);t=xyz(e,b)
 return np.stack([q[:,0],q[:,1],t[:,1],q[:,0],t[:,1],t[:,0]],1).reshape(-1,3,3)
def mesh(k,t):
 if not len(t):return
 v=np.asarray(t,dtype='<f4');assert np.isfinite(v).all()
 u=parts[k];i=offsets[k];u.append(v);offsets[k]+=len(v);return [i,len(v)]
def polys(g):return sh.union_all(g,grid_size=1e-8)
def fieldmap():
 global parts,offsets,records
 records=[];parts=defaultdict(list);offsets=Counter()
 ix=np.where(sh.intersects(streets,frame))[0]
 # Half sections in metres, from the road centre to the walk. Only side
 # bands taper at corners. The driving surface is a single connected union.
 cross=dict(avenue=(3,3.35,2.55,3.6,5),collector=(2,3.3,2.55,2.35,4.6),
            local=(1,3.25,2.35,0,4.1),lane=(1,2.3,0,0,0))
 widths=np.array([cross[kinds[i]]for i in ix])
 widths[:,1]*=widths[:,0];bands=np.cumsum(widths[:,1:],axis=1)
 def band(index):
  g=list(sh.buffer(streets[ix],bands[:,index]/1000,quad_segs=4))
  for j,d in [(2829,.03151),(2592,.03867)]:
   if j in ix:g.append(substring(streets[j],0,d*scale).buffer([.00325,.0056,.0056,.0097][index]))
  return polys(g).intersection(frame)
 car=band(0)
 # Clip the strips where a frontage pinches. Keep the full walk where it fits.
 land=band(3);parking=band(1);green=band(2)
 facades=polys(fp[ids])
 assert not sh.intersects(car,facades)
 reserve=land.difference(facades)
 wet=shape(z['water']).intersection(frame)
 # Retain a narrow single span at the old crossing. The shoulders join the banks.
 abut=wet.buffer(.012)
 reserve=reserve.difference(abut).union(reserve.intersection(abut).intersection(car.buffer(.0025)))
 span=reserve.intersection(abut)
 ground=frame.difference(reserve.union(wet)).union(span.difference(wet))
 side=reserve.difference(car).difference(span)
 faces={'soil':ground,'water':wet,'asphalt':car.difference(span),
        'parking':side.intersection(parking),'green':side.difference(parking).intersection(green),
        'walk':side.difference(green),'span':car.intersection(span),'path':span.difference(car)}
 # Split at height grid lines and the 400 m tile boundaries used by map.js.
 def cuts(a,b):
  x=np.r_[a,b,np.arange(-8050,8051,23),np.arange(-7000,7001,400)]
  return np.unique(x[(x>=a)&(x<=b)])*.001
 x,y,X,Y=np.rint(np.array(bounds)*1000).astype(int)
 u,v=cuts(x,X),cuts(y,Y)
 cells=sh.box(u[:-1,None],v[None,:-1],u[1:,None],v[None,1:]).ravel();tree=sh.STRtree(cells)

 sh.prepare(reserve);sh.prepare(wet)
 def surface(a):
  s=level(a);q=sh.points(a)
  rd=sh.dwithin(reserve,q,1e-8)&~sh.dwithin(wet,q,.01199999)
  s[rd]=level(a[rd],1)
  shore=sh.dwithin(wet,q,1e-8);s[shore]=level(a[shore],3)
  return s
 for name,g in faces.items():
  print(name,flush=True)
  g=sh.buffer(g,0)
  chunks=sh.intersection(cells[tree.query(g)],g,grid_size=1e-8)
  # Geometry collections at tile boundaries can contain linework.
  a=sh.get_parts(chunks);a=sh.get_parts(a);a=a[(sh.get_type_id(a)==3)&(sh.area(a)>1e-14)]
  t=tri(a);u=t.reshape(-1,2)
  h=surface(u)if name=='soil'else level(u,3 if name=='water'else 1)
  v=xyz(u,h).reshape(-1,3,3)
  tile=np.floor((t.mean(axis=1)+7)/.4).astype(int);code=tile[:,0]*100+tile[:,1]
  for n in np.unique(code):mesh(name+'_'+str(n),v[code==n])
 # Closed deck ends at the abutment. The river underneath stays continuous.
 for j,g in enumerate(pieces(span)):
  e=sides(sh.segmentize(g,.006));h=level(e,1).reshape(-1,2)
  t=tri(sh.segmentize(g,.006));k='deck_'+str(j)
  mesh(k,wall(e,h-1.12,h));mesh(k,xyz(t,level(t,1).reshape(-1,3)-1.12)[:,::-1])
 lines=[]
 for i in ix:
  l=streets[i].intersection(frame);bridges=sh.get_parts(l.intersection(wet))
  lines.append(dict(id=int(i),kind=kinds[i],metres=l.length*1000,width=2*bands[np.searchsorted(ix,i),-1],section=cross[kinds[i]],bridges=[r.length*1000 for r in bridges if r.length>1e-7]))
 rails=[]
 for i,q in enumerate(z['rail']):
  axis=shape(q);g=axis.intersection(frame)
  if g.is_empty:continue
  s,h=np.array(z['railProfiles']['grades'][i]).T
  def elevation(e):return np.interp(sh.line_locate_point(axis,sh.points(e.reshape(-1,2))),s,h).reshape(e.shape[:-1])
  def rail(a,b):
   g=sh.segmentize(b.difference(a).intersection(frame),.007)
   t=tri(g);mesh('rail_'+str(i),xyz(t,elevation(t)))
  ribbon=axis.buffer(.006,quad_segs=3).intersection(frame);rail(sh.Polygon(),ribbon)
  ribbon=sh.segmentize(ribbon,.007);e=sides(ribbon);t=tri(ribbon)
  mesh('rail_'+str(i),wall(e,elevation(e)-1.8,elevation(e)))
  mesh('rail_'+str(i),xyz(t,elevation(t)-1.8)[:,::-1])
  rails.append(dict(id=i,metres=g.length*1000))
 return lines,rails
def block(i):
 r=rows[i];typ=z['types65'][r['type']];g=fp[i];base=r['base'];height=r['height'];top=base+height
 roof=r.get('crown',typ['roof']);plan=typ['plan'];ang=r['angle']
 key='b%d_%d'%(z['functions66'][i]['group'],z['load67']['building'][i])
 start=offsets[key];e=sides(g);floor=min(base-.25,min(level(e))-.36)
 def prism(a,y,h,cap=True):
  mesh(key,wall(sides(a),y,h))
  if cap:mesh(key,xyz(tri(a),h))
 def inside(q,d):
  b=q.buffer(-d*.001,join_style='mitre')
  return b if not b.is_empty and b.area>q.area*.22 and b.within(q) else q
 body=g;y=floor
 def step(d,limit):
  nonlocal body,y
  nxt=inside(body,d)
  if nxt is body:return
  prism(body,y,limit,False);mesh(key,xyz(tri(body.difference(nxt)),limit));body=nxt;y=limit
 if plan=='podium' or roof=='terrace':step(min(2.5,height*.035),base+min(height*.35,13))
 if roof=='spire':
  step(2.2,top-26);step(1.1,top-12);step(3.5,top-6)
 if roof in ['ridge','glass','steep','hip','mansard','vault','saw','skillion','awning']:
  # Cut a roof on its surveyed axis. End planes are part of the solid too.
  v=np.array([-np.sin(ang),np.cos(ang)]);axis=np.array([v[1],-v[0]])
  vals=sh.get_coordinates(body)@v;lo,hi=min(vals),max(vals);mid=(lo+hi)/2
  dy=min(height*.25,(hi-lo)*180,9 if roof=='vault'else 3.5)
  if roof in ['hip','mansard']:
   step(min(1.1,dy*.5),top-dy)
   shell=max(pieces(body),key=lambda q:q.area)
   ridge=sh.get_coordinates(shell)@v;mid=(min(ridge)+max(ridge))/2
   lo,hi=0,2*max(abs(vals-mid))
  def ht(u):return top-dy*np.abs(((u@v)-mid)*2/(hi-lo))
  halves=[body.intersection(sh.Polygon([v*mid-axis*12,v*mid+axis*12,v*(mid+s)+axis*12,v*(mid+s)-axis*12]))for s in [-1,1]]
  for a in halves:
   t=tri(a)
   if len(t):mesh(key,xyz(t,ht(t)))
   e0=sides(a);e0=e0[~np.all(np.abs(e0@v-mid)<1e-10,axis=1)]
   if len(e0):mesh(key,wall(e0,y,ht(e0)))
 elif roof=='battlements':
  step(3,top-7);prism(body,y,top-4)
  for point in sh.get_coordinates(body.exterior)[:-1]:
   tower=Point(point).buffer(.008,quad_segs=2).intersection(body)
   prism(tower,top-4,top)
 else:prism(body,y,top)
 records.append([int(i),key,start,offsets[key]-start,base,height,r['floors'],roof])
import axes
def scan(m,lines,rails,targets,report=None):
 err=[];expected=set(map(int,np.where(sh.intersects(fp,frame))[0]))
 if set(q[0]for q in records)!=expected or len(expected)!=len(records):err.append('inventory')
 for i,k,j,n,b,h,f,roof in records:
  t=m[k][j:j+n];r=rows[i];x,y,X,Y=fp[i].bounds
  if not len(t)or not np.isfinite(t).all()or abs(t[:,:,1].max()-r['base']-r['height'])>.002 or f!=r['floors']:err.append(['height',i])
  if len(t)and np.max(abs(np.r_[t[:,:,0].min(),-t[:,:,2].max(),t[:,:,0].max(),-t[:,:,2].min()]-np.array([x,y,X,Y])*1000))>.002:err.append(['extent',i])
 for item,axis in [(lines,streets),(rails,np.array(list(map(shape,z['rail']))))]:
  if set(r['id']for r in item)!=set(np.where(sh.intersects(axis,frame))[0]):err.append('road list')
  for r in item:
   if abs(r['metres']-axis[r['id']].intersection(frame).length*1000)>.001:err.append('length')
 err.extend(axes.intrusion(m,records,streets,kinds))
 err.extend(axes.probe(m,targets,report if report is not None else {}))
 return err
def build():
 read();lines,rails=fieldmap();print(len(ids),'buildings',flush=True)
 for i in ids:block(i)
 m={k:np.concatenate(a)for k,a in parts.items()}
 targets=axes.axes(z,frame,streets,level);axisStats={};errors=scan(m,lines,rails,targets,axisStats);print(axisStats,flush=True)
 print('errors',len(errors),errors[:8],flush=True)
 i,k,j,n,*_=records[len(records)*3//4];s=m[k][j:j+n];prior=s.copy();s[:,:,1]+=10
 planted=scan(m,lines,rails,targets);s[:]=prior
 assert ['height',i]in planted and not errors
 for issue in ['missing','level']:
  rid,save=axes.plant(m,targets['asphalt'],issue)
  caught=scan(m,lines,rails,targets);m.update(save)
  rec=next(e for e in caught if e[:3]==['asphalt',issue,rid])
  planted.append(rec)
 # Move one real building over its street, leaving the plan untouched.
 point=streets[z['functions66'][i]['street']].interpolate(streets[z['functions66'][i]['street']].project(fp[i].centroid))
 delta=(np.array(point.coords[0])-fp[i].centroid.coords[0])*[1000,-1000]
 s[:,:,[0,2]]+=delta
 caught=scan(m,lines,rails,targets);s[:]=prior
 planted.append(next(e for e in caught if e[:2]==['street through wall',i]))
 assert not scan(m,lines,rails,targets)
 widths=axes.widths(m,records,streets,kinds,frame);print('widths',widths,flush=True)
 stats=dict(widths=widths,sha256=hashlib.sha256(source.read_bytes()).hexdigest(),bounds=bounds,buildings=len(ids),streets=len(lines),bridges=sum(len(r['bridges'])for r in lines),rails=rails,triangles=sum(len(t)for t in m.values()),meshCount=len(m),errors=errors,planted=planted,axisStats=axisStats,landmarks=[q for q in records if 41849<=q[0]<41859])
 manifest=dict(stats=stats,meshes=[[k,len(t)]for k,t in m.items()],buildings=records,roads=lines)
 data=json.dumps(manifest,separators=(',',':')).encode()
 with gzip.GzipFile(here/'world.bin.gz','wb',mtime=0,compresslevel=5)as f:
  f.write(struct.pack('<I',len(data)));f.write(data);f.write(b' '*(-len(data)%4))
  for t in m.values():f.write(t.tobytes())
 for name,v in [('counts',stats),('inventory',manifest)]:(shots/(name+'.json')).write_text(json.dumps(v,indent=1))
 print(stats)
if __name__=='__main__':build()
