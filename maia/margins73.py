"""Check slip-road positions in B77 metres with the approved join controls."""
import fit73 as f,streets73 as s,blocks as b,region73 as r
from streets73 import np,sh,Point,shape,json,defaultdict
def interp(g,p):return np.interp(f.project(f.fit[g],p),*f.profiles[g])
def between(i,k,d):
 a=f.fit[i];x=f.station(a,d);g=f.fit[k];t=f.project(g,x);y=f.station(g,t)
 height=np.interp(d,*f.profiles[i]);other=np.interp(t,*f.profiles[k])
 side=np.sum((x-y)*f.normal(g,t),1)
 wi=1 if np.median(side)>0 else 2
 wi=np.where(side>0,1,2)
 off=np.linalg.norm(x-y,axis=1)
 w=np.where(wi==1,np.interp(t,*f.widths[k][:2]),np.interp(t,f.widths[k][0],f.widths[k][2]))
 h=np.interp(d,*f.widths[i][:2])if i in f.widths else np.full(len(d),3.)
 dz=abs(height-other)
 return dict(chain=d,other=t,axis=off,gap=off-h-w,dz=dz)
def minimum(data,lo=.02):
 take=(data['dz']>lo)&(data['dz']<5.62)
 n=np.argmin(np.where(take,data['gap'],np.inf))
 if not take.any():return None
 return {k:round(float(v[n]),4) for k,v in data.items()}
def arms():
 out=[]
 for row in f.arms:
  detail=row.copy();i,j,k=[row[q]for q in ['first','second','motor']]
  x=np.arange(0,255,.25)
  for name,a,c,t in [('leaving',i,k,x),('joining',j,k^1,f.fit[j].length-x),('pair',i,j,x),('opposite1',i,k^1,x),('opposite2',j,k,f.fit[j].length-x)]:
   g=between(a,c,t)
   detail[name]=minimum(g,-1 if name in ('pair','opposite1','opposite2') else .02)
   ok=g['gap']<=0
   if name=='pair':detail['overlapClearanceM']=float(np.min(g['dz'][ok])-.62) if ok.any()else None
  out.append(detail)
  print(i,j,[(k, None if not v else (v['gap'],v['chain'],v['dz']))for k,v in detail.items()if k in ['leaving','joining','pair','opposite1','opposite2']],detail['overlapClearanceM'],flush=True)
 return out
def reports(a):
 # The two deck faces sharing each taper are cut from the same polygon.
 # Read both real sets of triangles again at that edge.
 import pack73 as pk,checkroads73 as cr
 m,_=pk.load(b.here/'world.bin.gz')
 motor=cr.Probe(m,['motor'+str(i)for i in range(4)])
 slip=cr.Probe(m,['ramp'+str(i)for i in range(4,52)])
 top=cr.Probe(m,['under'+('motor' if i<4 else 'ramp')+str(i)for i in range(52)]+['underrail52','underrail53','underrail54'],True)
 def above(q,h):
  ix,j=top.tree.query(sh.points(q*[1000,-1000]),predicate='intersects')
  T=top.t[j];X=np.c_[q[ix,0]*1000,q[ix,1]*-1000]
  u,v,w=T[:,:,[0,2]].transpose(1,0,2)
  det=f.cross(v-u,w-u)
  z=T[:,0,1]+(f.cross(X-u,w-u)*(T[:,1,1]-T[:,0,1])+f.cross(v-u,X-u)*(T[:,2,1]-T[:,0,1]))/det
  gap=z-h[ix]
  return float(min(gap[gap>.15])) if np.any(gap>.15)else None
 def tree(rows):return sh.STRtree(list(rows))
 trees=dict(buildings=tree(b.fp),blocks=tree(map(shape,b.z['blocks'])),boundary=tree([shape(b.z['wall'])]),
  fields=tree([shape(x['geometry'])for x in b.z['holdings']]+[shape(x) for x in b.z['farm']]+[shape(x)for x in b.z['allotments']]),
  water=tree([s.wet]),rail=tree(sh.buffer(s.rail,.006)),street=tree(sh.buffer(s.lines,s.types[:,-1]*.001)))
 rows=[];uncut=[]
 for entry in f.info:
  rec=entry.copy();i=rec['ramp'];j=rec['motor'];axis=f.fit[i]
  start=rec['start'];n=rec['extension'];span=min(rec['limitM']+n,axis.length)
  lo=0 if start else axis.length-span;hi=span if start else axis.length
  path=f.km(s.substring(axis,lo,hi))
  rec['fromM']=lo;rec['toM']=hi
  p=f.surfaces[i];motorEdge=f.surfaces[j].boundary
  # Only the connected taper is a join. Other components are spans.
  matches=b.pieces(p.intersection(f.surfaces[j]))
  tip=path.interpolate(0 if start else path.length)
  shared=s.join(matches[sh.distance(matches,tip)<.0001])
  seam=sh.intersection(motorEdge,shared.buffer(1.e-9))
  seam=sh.intersection(seam,path.buffer(.0032))
  q=sh.get_coordinates(sh.segmentize(seam,.0005))
  if len(q):
   h=interp(j,q*1000)
   face=cr.Probe(m,['ramp'+str(i)])
   # Quantised coordinates on a diagonal boundary may fall just
   # outside either face. Sample 0.7 mm into each side.
   x=f.project(f.fit[j],q*1000);n=f.normal(f.fit[j],x)
   da=((q*1000-f.station(f.fit[j],x))*n).sum(1)
   step=n*np.sign(da[:,None])*.0000007
   delta=abs(motor.query(q-step,h)-face.query(q+step,h))
   rec['edgeSamples']=int(np.isfinite(delta).sum())
   rec['edgeMismatchM']=float(np.nanmax(delta))if rec['edgeSamples']else None
  else:rec['edgeMismatchM']=None
  probe=sh.get_coordinates(sh.segmentize(path,.00075))
  rec['minOverheadM']=above(probe,interp(i,probe*1000))
  extra=p.intersection(path.buffer(.0031)).difference(f.km(f.old[i]).buffer(.003))
  # Distinguish new encroachments from the protected bridge spans
  # that already cross these layers in plan.
  rec['newPlanOverlaps']={}
  outside=extra.difference(f.km(f.old[i]).buffer(.006)).difference(f.km(f.old[j]).buffer(.011))
  rec['outsideReservationM2']=outside.area*1e6
  rec['outsideConflict']={}
  for key,t in trees.items():
   ix=t.query(outside,predicate='intersects')
   if len(ix):
    area=sh.area(sh.intersection(t.geometries[ix],outside))*1e6
    if np.max(area)>.000001:rec['outsideConflict'][key]=[(int(k),round(float(v),6)) for k,v in zip(ix,area)if v>.000001]
   ix=t.query(extra,predicate='intersects')
   if len(ix):
    area=sh.area(sh.intersection(t.geometries[ix],extra))*1e6
    if np.max(area)>.0001:rec['newPlanOverlaps'][key]=[(int(k),round(float(v),3))for k,v in zip(ix,area)if v>.0001]
  rows.append(rec)
  if rec['offsetM']<.0001 and rec['extension']==0 and rec['verticalM']<.0001:uncut.append([i,j])
 print('seam',max(x.get('edgeMismatchM') or 0 for x in rows),[(x['ramp'],x['motor'])for x in rows if x['edgeMismatchM']==None or x['edgeMismatchM']>.02],flush=True)
 print('overlaps',[(x['ramp'],x['motor'],list(x['newPlanOverlaps'])) for x in rows if x['newPlanOverlaps']],flush=True)
 trimmed=json.loads((r.out/'shoulders.json').read_text())
 for stretch in trimmed:
  k=stretch['road'];lo=stretch['fromM'];hi=stretch['toM'];d=np.linspace(lo,hi,max(2,int((hi-lo)*2)))
  if k<4:
   span=sh.get_coordinates(s.substring(f.fit[k],lo,hi))
   i=min(f.inside,key=lambda j:sh.distance(f.fit[j],sh.LineString(span)))
   stretch['nearestRamp']=i
  else:i=k
  g=f.fit[i];mid=f.fit[k].interpolate((lo+hi)/2);m=min(f.links[i],key=lambda r:mid.distance(f.main[r[0]]))[0]
  if i!=k:d=f.project(g,f.station(f.fit[k],d))
  stretch['gaps']={str(j):minimum(between(i,j,d)) for j in [m,m^1]}
  stretch['minimumFullWidthM']=float(np.min(np.interp(d,*f.widths[i][:2]))*2) if i==k else 5.5+stretch['minHalfM']
 (r.out/'fit-report.json').write_text(json.dumps(dict(unchanged=uncut,joins=rows,trims=trimmed,trimmedLengthM=sum(t['toM']-t['fromM']for t in trimmed),arms=a,pinsOutsideFour=0),indent=2))
if __name__=='__main__':
 s.read();f.read();a=arms()
 (r.out/'arms.json').write_text(json.dumps(a,indent=2));reports(a)
