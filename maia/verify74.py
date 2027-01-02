"""Audit the decoded city mesh, entrances, street reservations and ground."""
from mass74 import *
def audit():
 b.read();m,meta=pack.load(b.here/'world.bin.gz')
 records=meta['buildings'];assert sorted(x[0]for x in records)==list(range(len(b.rows))) and len(records)==41961
 fits=json.load(gzip.open(b.here/'building-fits-74.json.gz'))
 marks=set(range(41849,41859))
 pr=Probe(m,['soil','clay','walk','green','parking','asphalt','tram','path','apronroad'])
 door=np.array([q['door']for q in b.rows]);plan=np.array([q['base']for q in b.rows])
 street=pr.query(door,plan);assert np.isfinite(street).all()
 # Independent 1.25 m wall sampler. Measure a wall bottom and roof from
 # the packed vertices. Neither height comes from the inventory bounds.
 xy,j=sh.get_coordinates(sh.segmentize(b.fp,.00125),return_index=True)
 land=pr.query(xy,plan[j]);lo=plan*0+1e5;hi=plan*0-1e5
 np.minimum.at(lo,j,land);np.maximum.at(hi,j,land);assert np.isfinite(hi).all()
 cells=b.z['load67']['building']
 data=[];fail=[];by=Counter();worst=0
 def check(row,t):
  i,key,start,n,level,height,floors,roof=row;q=b.rows[i];fit=fits[i]
  bottom,top=t[:,:,1].min().item(),t[:,:,1].max().item()
  actual=top-q['height'];fault=[]
  if abs(actual-fit['builtM'])>.002 or abs(actual-level)>.002:fault.append('base')
  if bottom>lo[i]+.002 or abs(bottom-fit['footingM'])>.002:fault.append('footing')
  if i not in marks:
   if actual<street[i]-.002 or actual>street[i]+2.001:fault.append('door')
   if hi[i]-actual>5.501 or top-fit['eavesDropM']-hi[i]<.995:fault.append('buried')
   if abs(plan[i]-actual)>7.001 or actual-lo[i]>7.001:fault.append('limit')
  elif abs(actual-plan[i])>.002:fault.append('landmark moved')
  if height!=q['height'] or floors!=q['floors'] or roof!=q.get('crown',b.z['types65'][q['type']]['roof']):fault.append('section')
  if key!='b%d_%d'%(b.z['functions66'][i]['group'],cells[i]):fault.append('use or group')
  bounds=np.r_[t[:,:,0].min(),-t[:,:,2].max(),t[:,:,0].max(),-t[:,:,2].min()]
  if max(abs(bounds-np.array(b.fp[i].bounds)*1000))>.002:fault.append('position')
  return fault
 for row in records:
  i,k,j,n,*_=row;t=m[k][j:j+n]
  result=check(row,t)
  if result:fail.append([i,result])
  by[row[-1]]+=1
  # Project the triangles from above and compare the visible roof area
  # with the footprint. Recessed stoops add a second horizontal layer.
  cross=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])[:,1]
  area=np.sum(cross.clip(min=0),dtype=float)*.5
  if fits[i]['builtM']-street[i]<=.15:
   error=abs(area-b.fp[i].area*1e6)
   worst=max(worst,error)
   if error>max(.12,b.fp[i].area*1e6*.001):fail.append([i,'roof area',error])
 for i in [1735,2267,6450,2828,6822,41849,41852,41857]:
  print(i,fits[i]['builtM']-plan[i],street[i],lo[i],hi[i])
 plant=[]
 for i,z in [(20157,2.),(35402,-2.)]:
  row=records[i];_,k,j,n,*_=row;t=m[k][j:j+n];t[:,:,1]+=z
  plant.append(dict(id=i,move=z,found=check(row,t)));t[:,:,1]-=z
 assert all(v['found'] for v in plant)
 print('geometry',len(fail),fail[:8],'area diff',worst,flush=True)
 # Intersect every street top with the corresponding plan outline,
 # verified above against the emitted faces. Inset only the float32 ulp.
 tree=sh.STRtree(sh.buffer(b.fp,-.00000055,join_style='mitre'))
 conflict=[]
 for name,t in m.items():
  if name.split('_')[0] not in ('asphalt','tram','apronroad'):continue
  p=sh.polygons(t[:,:,[0,2]].astype(float)*[.001,-.001])
  a,c=tree.query(p,predicate='intersects')
  if len(a):
   area=sh.area(sh.intersection(p[a],tree.geometries[c]))*1.e6
   conflict.extend([[int(j),name,float(v)]for j,v in zip(c,area)if v>1.e-6])
 print('road conflict',len(conflict),conflict[:6],flush=True)
 delta=np.array([q['builtM']for q in fits])-plan
 summary=dict(count=len(records),byRoof=by,groups=len(set(cells)),failed=fail,streetHits=conflict,planted=plant,worstRoofAreaDeltaM2=worst,
      moved=int(sum(delta!=0)),up=float(max(delta)),down=float(min(delta)),landmarks=[fits[i] for i in sorted(marks)])
 (r.out/'building-check.json').write_text(json.dumps(summary,indent=1))
 assert not fail and not conflict
if __name__=='__main__':audit()
