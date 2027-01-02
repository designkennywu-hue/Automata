"""Test actual research records. Mutants exist in memory only."""
from edges import *
import stock,hashlib,copy
anchors=[
 ('roof',557469334,'roof',557469341),('main',352969044,'main',312566299),
 ('street',128294933,'site',805811539),('main',265220116,'street',1026689162),
 ('roof',197595097,'flow',138994135),('roof',456788638,'field',41534971),
 ('crop',40,'roof',-2082288),('field',1246597092,'main',1410003487),
 ('roof',1597494334,'water',-152336),('roof',454908234,'roof',274293539),
 ('roof',364743002,'street',24636571),('main',775222468,'green',244397333),
 ('main',136981217,'street',1437131442),('site',427033468,'site',427033468),('roof',31113360,'roof',32240464)]
def exists(v,msg):
 if not v:raise ValueError(msg)
def checkcut(j,q):
 c=cuts[j];tag,k,n,x,y,L,t=c;A=axis(c);src=q['measures']
 if j==12:exists(q["photo"]["x"] is None,"E13 geotag must be unknown")
 d=None if j==12 else A.distance(sh.Point(xy(k,q['photo']['x'],q['photo']['y'])))
 exists(d is None or d<=150,'photo outside 150 m study strip')
 exists(len(src['rawHeights'])==101 and np.isfinite(src['rawHeights']).all(),'surface sample missing')
 loc=[]
 for z in [0,1]:
  layer,way=anchors[j][2*z:2*z+2];val=q['band'][z]
  if layer=='crop':points=[max(i+1 for i,v in enumerate(src['cover']['codes']) if v==40)*10]
  else:points=[r[a]for r in src[layer]if r['osm']==way for a in ['s','e']]
  exists(points and min(abs(v-val) for v in points)<=.56,f'edge {j+1} anchor {val} off feature {way}')
  loc.append([layer,way,val])
 exists(0<q['band'][0]<q['band'][1]<L,'invalid edge order')
 if j==0:
  for id,key,val in [(561457396,'s',561.3),(561457386,'e',678.6)]:
   exists(any(a['osm']==id and a[key]==val for a in src['roof']),'south tower depth')
   loc.append(['roof',id,val])
 return dict(southDepth=117.3 if j==0 else None,length=L,anchors=loc,name=n,photoOffsetM=None if d is None else round(d,1),width=q['band'][1]-q['band'][0],cutEnds=q['ends'],photo=q['photo']['link'])
def repeats(k,q):
 coords=list(sh.from_geojson(q['line']).coords)
 hub=xy('T',*samples['T'][2][1:])
 turn=min(range(len(coords)),key=lambda i:math.dist(coords[i],hub)) if k=='T' else -1
 seen={};extra=0.;allowed=0.
 for i,(a,b) in enumerate(zip(coords,coords[1:])):
  edge=tuple(sorted((a,b)))
  if edge in seen:
   if k=='T' and seen[edge]+i+1==2*turn and math.dist(coords[turn],hub)<60 and max(math.dist(u,hub)for u in edge)<850:
    allowed+=math.dist(a,b)
   else:extra+=math.dist(a,b)
  seen[edge]=i
 exists(extra<.01 and allowed<900,f'{extra:.1f} m retraced outside the Fengyuan stop')
 return round(allowed,1)
def checktrace(q):
 g=sh.from_geojson(q['line'])
 exists(abs(g.length/1000-q['km'])<.001,'trace length changed')
 exists(abs(math.dist(*[g.coords[v]for v in [0,-1]])/1000-q['straight_km'])<.001,'chord inconsistent')
 exists(len(q['elevations'])==640 and np.isfinite(q['elevations']).all(),'bad profile')
def checkwindow(c,q):
 exists(q['sample']==c and (q['name'],q['lon'],q['lat'],q['zone'])==windows()[c],'mislabelled window')
 ev=json.loads((cache/(c+'.evidence')).read_text())
 for key,arr in ev.items():
  sample=q[key+('M2' if key in ['roof','field','site'] else '')]
  exists((not arr and sample is None)or (arr and sample and len(arr)==sample[0] and np.allclose(quant(arr.values())[1:],sample[1:],atol=.11)),c+' '+key+' does not match object records')
 for v in ['fieldPct','waterPct','greenPct','roofPct','sitePct']:exists(0<=q[v]<=100,'bad land share')
def checkhull(r,target):
 area=sh.MultiPoint(r[:,:2]).convex_hull.area/1e6
 exists(abs(area/target-1)<=.10,'outline area outside 10%')
 return round(area,5)
def reject(fn,*args):
 try:fn(*args)
 except ValueError as e:return str(e)
 raise RuntimeError('missed planted error')
def check():
 report={};details={};bad={};s=json.loads((notes/'windows.json').read_text())
 exists(set(s)==set(windows()) and len(s)==34,'zone coverage')
 refs=(notes/'references.md').read_text()
 for c,q in s.items():
  checkwindow(c,q)
  exists(f'| {c} ·' in refs,c+' no table entry')
 for k in 'JTID':
  q=json.loads((cache/(k+'.trace')).read_text());checktrace(q)
  approach=json.loads((cache/(k+'.arrival')).read_text());exists(len(approach['field'])==60 and approach['last']==next(j*100 for j,v in enumerate(approach['field'][::-1])if v>=10),'farm approach')
  bad['former '+k+' line']=reject(repeats,k,json.loads((cache/('old-'+k+'.trace')).read_text()))
  details[k]=dict(intentionalReturnM=repeats(k,q),traceKm=round(q['km'],3),chordKm=round(q['straight_km'],3),maxSnapM=round(max(q['snaps'])),lastFarmM=approach['last'],snapsM=q['snaps'],farmPct=approach['field'],roofPct=None if k=='T' else approach['roof'])
 report['routes']=details;report['windows']=len(s)
 q['km']*=.5;bad['halve D trace']=reject(checktrace,q)
 w=copy.deepcopy(s['S1']);w['heightM'][2]+=50;bad['raise S1 height median by 50 m']=reject(checkwindow,'S1',w)
 w=copy.deepcopy(s['J2']);w['widthM']=[1,12,12,12];bad['insert unknown width']=reject(checkwindow,'J2',w)
 records=json.loads((cache/'section-evidence.json').read_text());exists(len(records)==15,'missing sections')
 report['cuts']={r['id']:checkcut(j,r)for j,r in enumerate(records)}
 q=copy.deepcopy(records[0]);q['band'][1]+=16;bad['shift Gangnam wall by 16 m']=reject(checkcut,0,q)
 q=copy.deepcopy(records[8]);q['photo']=records[0]['photo'];bad['swap Banpo photo for Gangnam']=reject(checkcut,8,q)
 q=copy.deepcopy(records[13]);q['measures']['rawHeights'].pop();bad['drop final surface sample']=reject(checkcut,13,q)
 keep=(notes/'keep.md').read_text();report['stock']={}
 for k,name,c,target,_ in stock.keys:
  q,r,h=stock.data(k)
  missing=[n for x,z,n in q['sites'] if n not in keep.split('## '+name+'\n')[-1].split('\n## ')[0]]
  exists(not missing,'missing rooms '+str(missing))
  report['stock'][k]=dict(seed=q['seed'],n=len(r),area=checkhull(r,target),target=target,span=np.ptp(r[:,:2],axis=0).round(1).tolist(),interiors=len(q['sites']))
 bad['include remote Old Town boxes']=reject(checkhull,np.array(q['raw']),target)
 report['caught']=bad
 figs=sorted(shots.glob('**/*.png'))
 exists(len(figs)==23 and (shots/'sheet.jpg').stat().st_size>10000,'plate count')
 report['files']={str(p.relative_to(shots)):hashlib.sha256(p.read_bytes()).hexdigest() for p in figs+[shots/'sheet.jpg']}
 (shots/'audit.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
 print(len(figs),'plates',len(report['cuts']),'cuts',len(bad),'faults caught')
if __name__=='__main__':check()
