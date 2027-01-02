"""Reconcile the two terminal fits with the unmodified B77 plan."""
from checkroads73 import *
from shapely.geometry import LineString
def report():
 fit=dict(turn=f.streetFit5)
 for i in [5,42]:
  row=f.rows[i];a,z=f.profiles[i];old=np.asarray(row['xyz'])
  lo,hi=row['cut'];end=len(old)-hi
  d=f.distances(old[:,:2]);station=np.interp(a,d[lo:end],row['sourceM'])
  on=(a>=d[lo])&(a<=d[end-1])
  dz=(z-f.profile(i,station))[on]
  u=(a if f.ends[i]['start']else f.fit[i].length-a)[on]
  ref=f.gz[i];climb=np.abs(np.diff(ref[1])/np.diff(ref[0]))
  high=int(np.argmax(dz))
  fit[str(i)]=dict(peakAbovePlanM=float(dz[high]),atM=float(u[high]),peakAbsoluteM=float(max(abs(dz))),
   oldMaxGradePct=100*float(max(climb)),newMaxGradePct=100*float(max(abs(np.diff(z)/np.diff(a)))),
   startM=f.ends[i]['flat'],motorwayEdgeChangeM=float(np.max(abs(np.interp(d,a,z)-old[:,2])[abs(d-(d[-1] if i==5 else 0))<=next(x['sharedToM']+x['extension'] for x in f.info if x['ramp']==i)])))
 # Compare the whole modified bend, not only the motorway merge.
 change=f.km(substring(f.fit[5],0,422)).buffer(.003,cap_style='flat').difference(f.km(f.old[5]).buffer(.003))
 elements=dict(building=b.fp,block=list(map(shape,b.z['blocks'])),holding=[shape(x['geometry'])for x in b.z['holdings']],field=[shape(x) for x in b.z['farm']+b.z['allotments']],rail=sh.buffer(s.rail,.006),water=[s.wet],
  otherStreet=sh.buffer(s.lines[~np.isin(s.ids,[1,16,19])],s.types[~np.isin(s.ids,[1,16,19]),-1]*.001),otherExpress=[a for k,a in enumerate(f.surfaces)if k!=5])
 fit['newOverlapsM2']={}
 for key,v in elements.items():
  tree=sh.STRtree(v);ids=tree.query(change,predicate='intersects')
  fit['newOverlapsM2'][key]=float(sum(sh.area(sh.intersection(tree.geometries[ids],change)))*1.e6)
 fit['existingJunctions']=[]
 for j in [1,16,19]:
  for ix in np.flatnonzero(s.ids==j):
   x=change.intersection(s.lines[ix].buffer(s.types[ix,-1]*.001))
   if x.area>1.e-12:fit['existingJunctions'].append(dict(street=j,grossM2=x.area*1.e6,sharedBefore=bool(s.lines[ix].buffer(s.types[ix,-1]*.001).intersects(f.km(f.old[5]).buffer(.003)))))
 g=f.metres(b.streets[19]);u=np.arange(21.,148.,.25)
 xy=f.station(g,u);n=f.normal(g,u)
 # From the street kerb, measure contiguous walk across each section.
 # Use the clipped walk triangles from the final pack.
 m,_=pack.load(b.here/'world.bin.gz')
 from edges73 import walls
 t=walls(m,{'walk'});p=t[:,:,[0,2]]*[1.,-1.]
 subset=np.linalg.norm(p.mean(1)-xy.mean(0),axis=1)<130
 geom=sh.union_all(sh.polygons(p[subset]),grid_size=.0001)
 seg=sh.linestrings(np.stack([xy-n*6.601,xy-n*22.],axis=1))
 spans=sh.intersection(seg,geom);width=sh.length(spans)
 fit['walk']=dict(fromM=u[0],toM=u[-1],n=len(u),minM=float(width.min()),atM=float(u[np.argmin(width)]))
 print(fit)
 assert all(x['sharedBefore'] for x in fit['existingJunctions'])
 assert not any(v>1.e-6 for v in fit['newOverlapsM2'].values())
 assert width.min()>=2 and all(fit[str(i)]['peakAbsoluteM']<=2 and fit[str(i)]['newMaxGradePct']<=6.5 and fit[str(i)]['motorwayEdgeChangeM']<.001 for i in (5,42))
 (r.out/'street-fits.json').write_text(json.dumps(fit,indent=2,default=f.clean))
if __name__=='__main__':
 s.read();f.read();report()
