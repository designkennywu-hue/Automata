"""T-133. B71 linework, retained B62 relief controls, new hydraulic and grade planes."""
from survey63 import *
from basin62 import height as rim
from relief import elev
from scipy.ndimage import gaussian_filter as blur,distance_transform_edt as edt,minimum_filter1d
from rasterio.features import rasterize
from rasterio.transform import Affine
import contourpy
axis=np.linspace(-7,7,701)
X,Y=np.meshgrid(axis,axis)
def mask(gs):return rasterize(((v,1)for v in gs if not v.is_empty),out_shape=X.shape,transform=Affine(.02,0,-7.01,0,.02,-7.01)).astype(bool)
def limit(a,m):
 # Greatest surface below a with per-axis gradient at most m m/m.
 u=np.arange(a.shape[0])*20*m
 for _ in range(2):
  a=np.minimum.accumulate(a-u,axis=1)+u
  a=np.minimum.accumulate((a+u)[:,::-1],axis=1)[:,::-1]-u
  a=a.T
 return a
def river(p):
 # All five braided arms share the same stage at each easting. Feeder 6 enters 5.
 levels=[];tie=[];cols=[]
 for i,g in enumerate(p.streams):
  pts=samp(g);ds=np.linspace(0,g.length,len(pts))
  if i<5:h=304+1.6*pts[:,0]
  else:
   j=5 if i==6 else 0
   a,b=nearest_points(g,p.streams[j]);d=g.project(a)
   if not g.intersection(p.streams[j]).is_empty:a=g.intersection(p.streams[j]);d=g.project(a);b=a
   stage=304+1.6*b.x if not j else np.interp(p.streams[j].project(b),cols[j][0],cols[j][1])
   h=stage+(ds-d)*[3.8,2.25,3.55,3.4,3.55,3.2][i-5]
   tie.append(dict(id=i,into=j,xy=pt(a).tolist(),stage=stage,axisOffsetM=1000*a.distance(b),waterAtMouth=p.water.covers(a)))
  cols.append((ds,h));levels.append(np.c_[pts,h])
 # Continue across the sheet on all sides, even where the B71 polygon ends.
 return levels,tie
def grid(p):
 from tracks63 import tracks,bench,prior
 land,base=bench(p);street,train=tracks(p,base)
 return np.array([land,street,train,prior[3]]),*river(p)
def profile(g,a,j,kind):
 pts=samp(g,.009);z=app(a[j],pts);t=app(a[0],pts)
 grade=abs(np.diff(z))*len(np.diff(z))/(g.length*10)
 return dict(kind=kind,spanKm=g.length,peakPct=float(grade.max()),at=pts[grade.argmax()].tolist(),range=[z.min(),z.max()],cutM=(t-z).max(),fillM=(z-t).max(),samples=np.round(np.c_[pts,t,z],6).tolist())
def realcuts():
 rows=[]
 for k,lon,lat,dx,dy,n,L0 in [('T',120.966,23.971,1,0,'Puli • basin rim',14),('D',11.076,49.451,0,1,'Nuremberg • Pegnitz',14),('D',11.075,49.456,0,1,'Nuremberg • castle spur',1.6),('T',120.736,24.24,1,0,'Fengyuan • foothills',4),('I',8.886,45.337,1,0,'Vigevano • terrace',4)]:
  a,b=xy(k,lon,lat);u=np.linspace(-500*L0,500*L0,401)
  z=elev(k,a+dx*u,b+dy*u,12)
  rows.append(dict(region=k,centre=[lon,lat],unit=[dx,dy],name=n,span=L0,metres=z.round(2).tolist()))
 return rows
def holes(p):
 # Protect every existing clearing and forest perimeter. Only subdivide inside the openings.
 result=[]
 roads=sh.STRtree(p.all)
 for g in sh.get_parts(p.wood):
  for ring in g.interiors:
   q=sh.Polygon(ring)
   if q.area<.0005:continue
   j=roads.nearest(q);l=p.all[j]
   if q.intersects(p.water):cause='riparian meadow';h=p.water.buffer(.024)
   elif l.distance(q)<.016:cause='mown sight verge';h=l.buffer(.024,cap_style='flat')
   elif q.intersects(p.built):cause='village gardens';h=p.built.buffer(.012)
   else:
    x,y=pt(q.representative_point());crop=sh.affinity.rotate(B(x-.26,y-.032,x+.26,y+.032),-26 if x<0 else 13)
    cause='hay strip' if q.area>.004 else 'coppice ride';h=crop if cause=='hay strip' else q.buffer(-.008,join_style='bevel')
   d=q.intersection(h)
   if d.is_empty:d=q.intersection(q.representative_point().buffer(.004))
   result.append(dict(kind=cause,outline=geo(q),managed=geo(d)))
 return result
def build():
 p=init();a,l,tie=grid(p)
 np.savez_compressed(home/'levels-63.npz',metres=a.astype('float32'))
 cross=[]
 for i,h in enumerate(p.rail):
  for k in p.stree.query(h,predicate='intersects'):
   for x in sh.get_coordinates(p.st[k].intersection(h)):
    cross.append([i,int(k),*x,*(app(a[j],[x])[0]for j in (1,2))])
 walked=[]
 for i,h in enumerate(p.paths[:8]):
  s=p.stations[i]
  lift=app(a[2],[pt(s)])[0]-app(a[1],[pt(s)])[0]
  walked.append(dict(stop=i,xy=pt(s).tolist(),streetM=h.length*1e3,endMissM=1000*min(P(h.coords[-1]).distance(p.st[k])for k in p.stree.query(h.buffer(.002))),stopMissM=1000*s.distance(P(h.coords[0])),stepFreeLiftM=lift,headroomM=lift-1.8))
 rows=[]
 for j,k,lines in [(2,'rail',p.rail),(1,'avenue',p.net['avenue']),(1,'collector',p.net['collector'])]:
  for i,g in enumerate(lines):rows.append(profile(g,a,j,k+' '+str(i)))
 water=[]
 for i,v in enumerate(l):
  water.append(dict(id=i,fall='west' if i<5 else 'towards mouth',minDropM=float(np.min(np.diff(v[:,2]))),range=[v[:,2].min(),v[:,2].max()],samples=np.round(v,6).tolist()))
 gap=np.array([v[-1]-v[-2]for v in cross]);c=holes(p)
 # Measure surface road headroom over the whole traversed water polygon.
 free=[]
 for i,g in enumerate(p.st):
  for u in sh.get_parts(g.intersection(p.water)):
   if u.length>0:
    x=samp(u,.004);free.append([i,round(1000*u.length,2),round((app(a[1],x)-app(a[3],x)).min(),3)])
 q=dict(railRoad=cross,waterRoad=free,stations=walked,streams=water,joins=tie,profiles=rows,real=realcuts(),clearings=freq([h['kind']for h in c]),summit=a[0].max(),fort=app(a[0],[p.z['fort']])[0],bridge=app(a[1],[pt(p.bridge.centroid)])[0])
 print('min rail',gap.min(),'cross',len(gap),'lowest gap over water',sorted(free,key=lambda t:t[2])[:5],'steepest',[(r['kind'],r['peakPct'])for r in sorted(rows,key=lambda r:-r['peakPct'])[:3]],q['clearings'],q['fort'],q['bridge'])
 print('walks',[(h['endMissM'],h['stepFreeLiftM'])for h in walked],tie)
 write(out/'levels.json',q);write(out/'glades.json',c)
if __name__=='__main__':build()
