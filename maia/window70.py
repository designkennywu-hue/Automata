"""Read back the submitted drawing. Recheck all levels and count at identical scales."""
from blocks70 import *
from coverage69 import cover
from rows69 import rows
centres=[(1.472,-.55),(.535,-.456),(.32,.88),(-.355,-.235),(-1.756,-.659),(-.42,2.172),(.825,1.74),(1.904,.787),(3.091,.555),(.67,-1.234),(-2.452,-1.116),(-1.652,-1.581),(-2.296,1.09),(2.953,-1.605),(.484,-2.36),(1.453,-1.972),(2.945,-.663),(-1.982,.414),(-.907,-.785),(2.723,1.217)]
order=[16,0,4,18,9,10,6,12,3,8,11,5,15,1,19,13,17,2,14,7]
def readback():
 z=json.loads(gzip.decompress(Path('maia/streets-70.json.gz').read_bytes()))
 v={c:[sh.geometry.shape(h)for h in gs]for c,gs in z['network'].items()}
 e={(round(x*1e6),round(y*1e6)):why for x,y,why in z['ends']}
 return z,v,e
def verify():
 z,v,e=readback()
 q=check(v,e,dense)
 print(q,flush=True)
 docs={}
 for n,u in [('B69',R),('B70',v)]:
  groups=combs(u);docs[n]=groups
 print('combs',len(docs['B69']),len(docs['B70']))
 tree=sh.STRtree([l for c,l in surf(v)])
 def net(u,g):return sh.union_all([l.intersection(g)for c,l in surf(u) if g.intersects(l)],grid_size=.000001)
 trial=net(U,W);final=net(v,W)
 differences=[round(g.difference(h.buffer(.00001)).length*1e3,3)for g,h in [(trial,final),(final,trial)]]
 print('trial changes m',differences)
 hits={}
 for i,g in enumerate(grounds):
  h=g.buffer(-.0005)
  local=tree.geometries[tree.query(g,predicate='dwithin',distance=.075)]
  hits[next(t for lst in b68['grounds'].values()for t,k in lst if k.equals(g))]=dict(crossings=int((sh.length(sh.intersection(local,h))>.001).sum()),distance=round(sh.distance(local,g).min()*1000,2),nearby=len(local))
 print('grounds',hits,flush=True)
 q['grounds']=hits
 q['combs']=docs
 q['trialLostAddedM']=differences
 q['trialSample']=census.sample(v,C)
 q['trialSame']=trialSample==q['trialSample'] and max(differences)<.01
 dates=[('dense',dense),('sub',r['sub']),('build',r['built']),('districts',r['ds']),('fields',r['farm']),('villages',r['vs'])]
 q['landDeltaM2']={}
 for a,b in dates:
  k={'build':'built','districts':'ds','fields':'farm','villages':'vs'}.get(a,a)
  h=z[k]
  delta=sum(sh.geometry.shape(t).symmetric_difference(l).area for t,l in zip(h,b))if type(h)==list else sh.geometry.shape(h).symmetric_difference(b).area
  q['landDeltaM2'][a]=round(delta*1e6,3)
 # Look for lost suburban centreline after clipping the frozen trial separately.
 def absent(u,idx,patch):
  missing=0.
  for c,g in surf(u):
   if c not in ['local','lane'] or not g.intersects(patch):continue
   candidates=idx.geometries[idx.query(g.buffer(.00005))]
   if any(t.hausdorff_distance(g)<.00001 for t in candidates):continue
   missing+=g.intersection(patch).difference(sh.union_all(candidates).buffer(.00005)).length
  return round(missing*1000,3)
 q['suburbanLossM']={'outsideTrial':absent(R,tree,r['sub'].difference(W)),'insideTrial':absent(R,tree,r['sub'].intersection(W))}
 farms=sh.STRtree(r['farm'])
 q['surfaceThroughFieldM']=round(1000*sum(g.intersection(b).length for c,g in surf(v)for b in farms.geometries[farms.query(g)]),4)
 originals=sh.STRtree([g for c,g in surf(R)])
 q['suburbanLossM']['newConnectionsOutsideTrial']=absent(v,originals,r['sub'].difference(W))
 q['mainDeviationM']={c:round(1000*max(a.hausdorff_distance(b)for a,b in zip(R[c],v[c])),4)for c in ['motor','ramp','avenue','collector']}
 q['approachDistancesM']=[round(1000*P(h['coordinates'][-1]).distance(tree.geometries[tree.nearest(P(h['coordinates'][-1]))]),4)for h in z['paths']]
 q['stationKm']=[round(sh.geometry.shape(h).length,5)for h in z['paths']]
 q['pitUnionM']={n:round(next(g for t,c,g in L0 if t=='Union').intersection(pit).length*1e3,3)for n,L0 in [('B69',rec),('B70',load70('plan')[2])]}
 old=sh.STRtree([l for c,l in surf(R)])
 q['newInsidePitM']=round(sum(g.intersection(pit).length for c,g in surf(v)if c in ('local','lane') and not present(g,old))*1e3,3)
 area=sorted(rings(v),key=lambda g:-g.area)
 q['largeDetail']=[]
 for g in area[:12]:
  d={key:round(g.intersection(l).area*1e6)for key,l in dict(**sites,rail=tracks,water=water,wood=r['wood'],pit=pit,dense=dense,suburb=r['sub']).items() if g.intersects(l)}
  q['largeDetail'].append(dict(area=round(g.area*1e6),at=np.round(pair(g.representative_point()),3).tolist(),includes=d))
 print('pit',q['pitUnionM'],q['newInsidePitM'],'same',q['trialSame'],'land',q['landDeltaM2'],flush=True)
 q['builtReach']={};q['districts']={}
 for i,(code,idea,decision) in enumerate(refs):
  q['districts'][names69[i]]=dict(source=code,centre=centres[i],reason=idea,choice=decision,parameters=choices[i])
 for n,u in [('B70',v),('B69',R)]:
  measure=cover(u)
  q['builtReach'][n]=measure(dense)
  for i,p in enumerate(centres):
   q['districts'][names69[i]][n]=dict(window=census.sample(u,p,radius=.5),full=measure(r['ds'][i]))
  print(n,q['builtReach'][n],flush=True)
 q['checks']={'fields':q['surfaceThroughFieldM']==0,'crossings':not q['cross'],'main':q['mainRoadsSame'],'oneNetwork':q['net']['components']==1,'ends':not q['net']['unassigned'],'rows':not q['equalRows'],'minLink':not q['shortLinks'],'oldCombs':len(docs['B69'])>0,'newCombs':not docs['B70'],'trial':q['trialSame'],'grounds':all(t['crossings']==0 for t in hits.values()),'stationEnds':max(q['approachDistancesM'])<.05,'pit':q['newInsidePitM']<.05 and q['pitUnionM']['B70']==0,'fixedLand':max(q['landDeltaM2'].values())<1}
 (out70/'inspection.json').write_text(json.dumps(q,indent=2,default=float)+'\n')
 print(q['checks'])
 assert all(q['checks'].values())
if __name__=='__main__':verify()
