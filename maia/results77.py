"""Travel and sight-line survey of the expanded map, then freeze the build plan."""
from widen77 import *
import pickle
z,routes,views,changes,lookouts=pickle.load(open('/tmp/m77/stage','rb'))
summary=z['checks77']
rows=z['shells']+z['special65'];t=np.array(z['translationKm'])
fp=np.array([shape(r['geometry'])for r in rows]);top=np.array([r['base']+r['height']for r in rows])
rt=Paths(fp);ft=sh.STRtree(fp)
# The wings have rigid footprints. Land, yards and planting need fresh cuts.
for q in z['school66']:
 land=shape(q['land']);wings=q['wings']
 built=sh.union_all(fp[wings])
 land=land.union(built)
 other=sorted(set(ft.query(land,predicate='intersects'))-set(wings))
 if other:land=land.difference(sh.union_all(fp[other]))
 yard=land.difference(built)
 play=sh.maximum_inscribed_circle(yard,tolerance=.0001)
 q.update(center=list(play.coords[0]),land=mapping(land),yard=mapping(yard),open=round(yard.area*1e6),area=round(land.area*1e6),
          roof=round(built.area*1e6),radius=round(play.length*1000,1))
yards=np.array([shape(q['yard'])for q in z['school66']])
i,j=ft.query(yards,predicate='intersects')
assert sh.area(sh.intersection(yards[i],fp[j])).max()<1e-12
land=np.array([shape(q['land'])for q in z['school66']])
i,j=sh.STRtree(land).query(land,predicate='intersects')
summary['schoolLandOverlapM2']=float(sh.area(sh.intersection(land[i[i<j]],land[j[i<j]])).sum()*1e6)
assert summary['schoolLandOverlapM2']<1e-5
grid=np.load(io.BytesIO(base64.b64decode(z['levelGrid']['b64npz'])))['metres']
def level(x,k=0):return map_coordinates(grid[k],((np.array(x).reshape(-1,2)[:,::-1]/F+7)*50).T,order=1,mode='nearest').astype(float)
net=z['network']
structures=sum([list(map(shape,a))for a in [net['motor'],net['ramp'],z['rail'],[z['wallPlan']['axis']]]],[])
rail=sh.STRtree(structures)
profiles=z['motorProfiles']['profiles']+z['railProfiles']['grades']
def profile(line,exclude):
 d=np.linspace(0,line.length,int(np.ceil(line.length/.002))+1)
 heights=level(sh.get_coordinates(sh.line_interpolate_point(line,d)))
 start=sh.Point(line.coords[0]);ids=ft.query(line,predicate='dwithin',distance=.0009)
 obs=[(start.distance(fp[i])-.0009,top[i])for i in ids if i!=exclude]
 for i in rail.query(line,predicate='intersects'):
  g=structures[i]
  for x in sh.get_coordinates(line.intersection(g)):
   pt=sh.Point(x)
   h=level(x)[0]+8 if i>=len(profiles)else np.interp(g.project(pt),*np.array(profiles[i]).T)+1.4
   obs.append((line.project(pt),h))
 if obs:
  dist,h=np.array(obs).T
  return np.r_[d,dist],np.r_[heights,h]
 return d,heights
def visibility(a,b,eye,idx):
 line=sh.LineString([a,b]);d,h=profile(line,idx)
 if np.any(d<0)or h[0]>=eye:return 0
 ok=d>0
 ceiling=max(eye+(h[ok]-eye)*line.length/d[ok])
 return round(float(np.clip(top[idx]-ceiling,0,rows[idx]['height'])),2)
classes=np.array([k for k,v in list(net.items())[2:]for _ in v])
streets=np.array([shape(g)for k,v in list(net.items())[2:]for g in v])
for v in changes:views[v['id']-1]=v
def sight(q,idx):
 a=np.array(q['start'])*F;b=np.array(z['anchors'][idx-41849]['xy']);eye=q['eye']
 visible=visibility(a,b,eye,idx);original=visible
 if visible<1:
  # Search the same public street for a clear eye point when the old one is screened.
  k=q.get('road')
  if k is None or streets[k].distance(sh.Point(a))>.04:k=sh.STRtree(streets).nearest(sh.Point(a))
  r=streets[k];s=r.project(sh.Point(a))
  for delta in [i*.002*j for i in range(41)for j in (1,-1)]:
   x=sh.get_coordinates(r.interpolate(np.clip(s+delta,0,r.length)))[0]
   h=level(x,1)[0]+1.65
   m=visibility(x,b,h,idx)
   if m>=min(5,.25*rows[idx]['height']):
    a=x;eye=h;visible=m;break
 return dict(name=q['name'],index=idx,start=a.tolist(),end=b.tolist(),eye=eye,top=top[idx],lengthM=round(np.linalg.norm(b-a)*1000,2),visibleM=visible,atOriginalEyeM=original,shiftM=round(np.linalg.norm(a-np.array(q['start'])*F)*1000,2))
z['views66']=[sight(v,41849+i) for i,v in enumerate(views[:10])]
for v,a in zip(z['views66'],z['anchors']):a['eye']=v['start']
z['lookouts66']=[]
for q in lookouts:
 if q.get('rest'):
  q.update(start=scaled(q['start']),end=scaled(q['end']))
 else:
  q.update(sight(q,q['index']));q['metres']=q['lengthM']
  q['bearing']=float(np.degrees(np.arctan2(*(np.array(q['end'])-q['start'])))%360)
 q['roadPoint']=scaled(q['roadPoint']);z['lookouts66'].append(q)
print('sight',[(q['name'],q['visibleM']) for q in z['views66']+z['lookouts66']],flush=True)
summary['landmarkViews']=z['views66'];summary['lookouts']=z['lookouts66']
jobs=[]
for q in routes:
 mode=q['mode'];a=q['start'];b=q['end'];v=q['speed'];name=q['id'];h=q['vertical']
 xy=sh.get_coordinates(shape(q['line']))
 if mode in ['climb','indoor']:
  l=sh.LineString(xy+t[a]);seconds=l.length*1000/v+h/1.1
 elif mode=='air':
  l=sh.LineString(xy+t[[a,b]])
  clear=max(profile(l,-1)[1].max(),top[a],top[b])+18
  h=2*clear-top[a]-top[b];seconds=l.length*1000/v+h/dict(palm=3,scout=4,strike=7,valkyrie=9)[name]
 elif mode=='road':
  l=sh.LineString(xy*F);ids=np.array(q['roads']);segments=sh.linestrings(np.stack([xy[:-1],xy[1:]],1)*F)
  which=ids[sh.STRtree(streets[ids]).nearest(sh.centroid(segments))]
  speed=np.array([min(v,dict(avenue=14,collector=10,local=6,lane=3)[classes[i]])for i in which])
  seconds=sum(sh.length(segments)*1000/speed)
 else:
  xy*=F
  for j,i in [(0,a),(-1,b)]:xy[j]=z['functions66'][i]['door']
  path=[xy[0]]
  for x,y in zip(xy,xy[1:]):
   if np.linalg.norm(x-y)<1e-10:continue
   part=rt.connect(x,y)
   if part is not None:path.extend(list(part.coords)[1:])
   else:break
  l=sh.LineString(path)
  assert np.linalg.norm(path[-1]-xy[-1])<1e-8
  seconds=l.length*1000/v
 job={k:q[k]for k in ('id','job','mode','start','end','speed','wait')}
 job.update(previousS=q['seconds'],seconds=round(seconds+q['wait'],1),vertical=round(h,2),lengthM=round(l.length*1000,1))
 if mode=='air':job['levels']=[top[a],clear,top[b]]
 jobs.append(job.copy());job['line']=mapping(l);job['roads']=q.get('roads',[])
 q.clear();q.update(job)
summary['trips']=jobs
z['player66']={'routes':routes}
def slopes():
 spans=sh.segmentize(streets,.005);xy,ix=sh.get_coordinates(spans,return_index=True)
 d=np.linalg.norm(np.diff(xy,axis=0),axis=1)*1000
 ok=(np.diff(ix)==0)&(d>.05)
 slope=abs(np.diff(level(xy,1))[ok])*100/d[ok]
 return {k:np.percentile(slope[classes[ix[1:][ok]]==k],[50,95,100]).round(4).tolist() for k in net if k not in ['ramp','motor']}
summary['gradePct']=slopes()
summary['beyondNorthFineGrid']=int(sum(sh.bounds(fp)[:,3]>4.8))
for q in z['fieldUse66']:
 for k,f in [('area',F*F),('slope',1/F),('bankM',F)]:
  if type(q.get(k))in (float,int):q[k]*=f
print('grades',summary['gradePct'],flush=True)
(out/'survey.json').write_text(json.dumps(summary,indent=2,allow_nan=False))
with gzip.GzipFile(here/'plan-77.json.gz','wb',mtime=0,compresslevel=5)as stream:
 stream.write(json.dumps(z,separators=(',',':'),allow_nan=False).encode())

