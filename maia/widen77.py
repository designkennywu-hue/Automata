"""Derived block plan. Keep the approved B67 survey and all historic studies intact."""
from pathlib import Path
import hashlib, gzip, json, io, base64
import shapely as sh, numpy as np
from shapely.geometry import shape,mapping
from scipy.ndimage import map_coordinates
from move77 import move,F
from access77 import Paths,reach
here=Path(__file__).resolve().parent
out=here.parent/'capital/chunk/shots/maia/B77'
def scaled(a):return (np.array(a)*F).tolist()
def expand(x):
 if isinstance(x,dict):
  if 'coordinates' in x and 'type' in x:return mapping(sh.transform(shape(x),lambda a:a*F))
  return {k:expand(v) for k,v in x.items()}
 if isinstance(x,list):return [expand(v) for v in x]
 return x
def series(key,prop):
 z[key]={prop:[[[s*F,h]for s,h in row]for row in src[key][prop]]}
def check():
 a,b=tree.query(N,predicate='intersects');ok=a<b
 area=sh.area(sh.intersection(N[a[ok]],N[b[ok]]))*1e6
 assert area.max()<1e-6 and np.max(np.abs(sh.area(B)-sh.area(N)))<1.e-13
 summary['maxOverlapM2']=float(area.max())
 gaps={}
 for k,roads in {**z['network'],'rail':z['rail'],'water':[z['water']],'townWall':[z['wallPlan']['axis']]}.items():
  axes=np.array(list(map(shape,roads)))
  i,j=tree.query(axes,predicate='dwithin',distance=.035)
  d=sh.distance(axes[i],N[j])*1000;gaps[k]=round(float(min(d)),4)
  print(k,gaps[k],flush=True)
  assert gaps[k]>=dict(avenue=11,collector=7,local=4.5,lane=2.5,rail=6,motor=15,ramp=7).get(k,.001)
 summary['minDistanceM']=gaps
def station_links():
 paths=list(map(shape,z['paths']))
 station=sh.get_coordinates(list(map(shape,z['stations'])))
 assert len(station)==8
 hall=41852
 paths[2]=sh.LineString([station[2],z['anchors'][3]['xy'],*walk[hall].coords])
 paths[9]=shape(z['anchors'][0]['path'])
 for i,p in enumerate(paths):
  if i<8:assert np.linalg.norm(p.coords[0]-station[i])<1e-7
  cross=set(map(int,routing.tree.query(p,predicate='intersects')))
  allowed={2:{hall},9:{41849}}.get(i,set())
  assert cross<=allowed,(i,cross)
 z['paths']=list(map(mapping,paths))
 summary['stationConnectorsM']=[round(l.length*1000,2) for l in paths[:8]]
 return paths[:8]
def build():
 global z,src,N,B,t,street,rows,tree,summary,walk,routing,grid
 p=here/'plan-67.json.gz';src=json.load(gzip.open(p))
 sol=np.load('/tmp/m77/t.npz');t=sol['t'];owners=sol['own']
 rows=src['shells']+src['special65']
 B=np.array([shape(q['geometry'])for q in rows]);N=move(B,t);tree=sh.STRtree(N)
 rigid=sum(int(np.max(np.ptp(t[owners==i],axis=0))<1e-8)for i in set(owners)if i!=-1)
 summary=dict(buildings=len(B),ownedBlocks=len(set(owners))-1,rigid=rigid,orphans=int(sum(owners<0)),partyWalls=len(src['walls65']))
 print(summary,flush=True)
 keys='units oldRoad bridge park wall stations rail water streams wood scrub pit contours sites grounds dense sub rural built ds es vs blocks farm reservation newground verge junctionLand openGround network axes slips paths bankWalk named paddock holdings allotments frontFields plantable clearSites glades wallPlan wallHeightM jurisdictions types65 fieldUse66 school66 tram'
 z={k:expand(src[k])for k in keys.split()}
 z.update(title='Maia · expanded street plan',source67=hashlib.sha256(p.read_bytes()).hexdigest(),scale=F,source71=src['source71'],levelGrid={**src['levelGrid'],'origin':[-8.05,-8.05],'pitchM':23},translationKm=t.tolist())
 for k in ['centre','town','fort']:z[k]=scaled(src[k])
 grid=np.load(io.BytesIO(base64.b64decode(z['levelGrid']['b64npz'])))['metres']
 z['centres']=[{**q,'focus':scaled(q['focus']),'area':q['area']*F*F,'reachM':q['reachM']*F}for q in src['centres']]
 z['wallPlan']['metres']*=F
 series('railProfiles','grades');series('motorProfiles','profiles')
 z['links67']=[[i,a*F,b*F,k,r]for i,a,b,k,r in src['links67']]
 z['touch67']=[{**q,'point':scaled(q['point']),'chain':q['chain']*F}for q in src['touch67']]
 z['walls65']=[]
 for i,j,g in src['walls65']:
  assert np.array_equal(t[i],t[j])
  z['walls65'].append([i,j,mapping(sh.transform(shape(g),lambda a:a+t[i]))])
 street=np.array([shape(g)for k,v in list(z['network'].items())[2:] for g in v])
 check()
 fn=src['functions66'];routing=Paths(N)
 door,entry,walk=routing.doors(fn,street,t)
 summary['detours']=int(sum(sh.get_num_coordinates(walk)>2))
 for i,(q,r) in enumerate(zip(fn,rows)):
  q.update(door=door[i].tolist(),entry=entry[i].tolist(),approach=list(walk[i].coords))
  r.update(door=door[i].tolist(),geometry=mapping(N[i]))
  if 'gate'in r:r['gate']=q['entry']
 z.update(shells=src['shells'],special65=src['special65'],functions66=fn)
 z['anchors']=[]
 for i,q in enumerate(src['anchors'],41849):
  xy=q['xy']+t[i];assert sh.covers(N[i],sh.Point(xy))
  path=sh.LineString([xy,*walk[i].coords])
  z['anchors'].append({**q,'xy':xy.tolist(),'gate':entry[i].tolist(),'path':mapping(path),'lengthM':path.length*1000})
 z['fort']=z['anchors'][0]['xy']
 stations=station_links()
 for q in z['school66']:
  q.update(center=scaled(q['center']),area=shape(q['land']).area*1e6)
 summary['reach']=reach(z,street,entry,walk,stations)
 z['load67']=src['load67'];loads=z['load67'];ids=np.array(loads['building'])
 assert len(loads['cells'])==396
 for i,q in enumerate(loads['cells']):
  idx=np.where(ids==i)[0];assert len(idx)==q['count']
  q.update(bounds=sh.total_bounds(N[idx]).tolist(),floor=min(rows[j]['base'] for j in idx),top=max(rows[j]['base']+rows[j]['height']for j in idx))
 summary['loadGroups']=len(loads['cells'])
 z['checks77']=summary
 print('access complete',flush=True)
 import pickle
 pickle.dump((z,src['player66']['routes'],src['outlooks65'],src['views66'],src['lookouts66']),open('/tmp/m77/stage','wb'))
if __name__=='__main__':build()
