from class66 import *
import inspect
from scipy.spatial.distance import cdist
def choose(p,ids,n,penalty,minimum,lock=(),must=(),bias=0,forward=False):
 # Use actual door-to-door costs, sample by resident and penalise extreme loads.
 pop=np.array([q['homes']for q in p.z['functions66']])*ratio
 if forward:
  pop=np.where(np.array([q['district']for q in p.z['functions66']])<20,pop,0)
 rng=np.random.default_rng(154);sample=rng.choice(len(pop),size=3500,p=pop/sum(pop))
 ids=np.array(ids);arr=p.entry[ids];delta=cdist(arr,arr)
 costs=np.array([dist(p,[int(i)])[0][sample] for i in ids],dtype=np.float32);candidates=list(must);fixed=len(candidates)
 def best(cur):
  mask=np.min(delta[:,cur],axis=1)>=minimum if cur else np.ones(len(ids),bool)
  others=np.min(costs[cur],axis=0)if cur else np.full(len(sample),1.e6)
  score=np.minimum(costs,others)
  val=np.mean(np.sqrt(score+100)*score*.025,axis=1)+penalty
  if bias:val+=bias*np.maximum(score-1500,0).mean(axis=1)
  val[~mask]=1e12
  return int(np.argmin(val))
 while len(candidates)<n:candidates.append(best(candidates))
 for k in range(4):
  old=candidates.copy()
  for i in range(fixed,n):
   cur=candidates[:i]+candidates[i+1:]
   candidates[i]=best(cur)
  if old==candidates:break
 return candidates
def do(p):
 z=p.z;f=z['functions66'];orig=uses(p);fixed=set()
 for j,q in enumerate(f):
  if q['ground'] in ['Fire station','Primary school','School annex','Middle school','Supermarket']:
   x=orig[j];q.update(ground=x['ground'],group=x['group'],homes=x['homes'])
   if q['ground']=='inn':q.update(ground='boarding house',group=4)
  if q['enterable']or q['ground']in ['Nursery','Clinic','Convenience','Restaurant','Food counter','Bakery','Police','Charging garage','Hotel','Petitions Office','Farm store']or j>=p.limit:fixed.add(j)
 for r in z['player66']['routes']:fixed.update([r['start'],r['end']])
 fixed.update([18833,18834]);slots=pickle.load(open('/tmp/m63/options','rb'));blocks=set();schools=[]
 for stage,n,sep in [('Primary school',20,.43),('Middle school',10,.62)]:
  opts={}
  for r in slots:
   if r['stage']!=stage or r['block']in blocks or set(r['wings'])&fixed:continue
   if r['radius']<13 or r['open']>(12183 if stage.startswith('P')else 11440):continue
   k=r['block'];q=opts.get(k)
   def cost(y):return y['loss']*.12+len(y['wings'])*.5-y['radius']*.12
   if not q or cost(r)<cost(q):opts[k]=r
  choices=list(opts.values());must=[i for i,r in enumerate(choices)if r['district']==112][:1] if stage.startswith('P')else []
  ids=[q['gate']for q in choices];print(stage,len(ids),must,flush=True)
  kk=choose(p,ids,n,np.array([max(0,cost(y))*.24 for y in choices]),sep,must=must)
  if stage.startswith('P'):
   # A second south catchment keeps the largest demand away from a single gate.
   mask=np.array([q['district']==14 and np.min(np.linalg.norm(p.entry[np.array(ids)[kk]]-p.entry[q['gate']],axis=1))>.32 for q in choices])
   if mask.any():
    ds,ix=dist(p,np.array(ids)[kk]);h=np.array([q['homes']for q in f])
    best=max(np.where(mask)[0],key=lambda i:np.dot(h,np.maximum(ds-dist(p,[ids[i]])[0],0)))
    kk.append(int(best))
  for i in kk:
   r=choices[i];blocks.add(r['block']);j=r['gate']
   q=deepcopy(r);q.update(loss=sum(f[h]['homes'] for h in r['wings']),name=p.names[r['district']]+' '+stage.lower());schools.append(q)
   for l in q['wings']:
    f[l].update(ground=stage if j==l else 'School annex',group=6,homes=0,upper='classrooms',school=j);fixed.add(l)
   z['rear'][r['rear']].update(assignedTo=j,schoolYard=r['yard'],remainderUse=r['use'])
  ds,ix=dist(p,[ids[k]for k in kk]);print('served',np.round(np.bincount(ix,weights=[q['homes']*ratio for q in f])[[ids[k]for k in kk]]).astype(int),'loss',sum(r['loss']for r in schools),flush=True)
 z['school66']=schools
 distance,which=dist(p,[r['gate']for r in schools if r['stage']=='Middle school'])
 for r in schools:
  if r['stage']=='Primary school':r.update(nextGate=which[r['gate']],nextWalkM=round(distance[r['gate']]))
 with open(out/'schools.csv','w')as file:
  w=csv.writer(file);keys='stage gate name block area roof open radius loss use wings nextGate nextWalkM'.split();w.writerow(keys);w.writerows([[q.get(k,'')for k in keys]for q in schools])
 write(out/'schools.json',schools)
 # At least one residential grocery per dense district. Small ones can use a ground floor under flats.
 ar=sh.area(p.fp)*1e6;district=np.array([r['district']for r in f]);gross=np.array([q['gross']for q in f])
 ids=np.array([j for j in range(p.limit)if j not in fixed and ar[j]>=230 and ar[j]<=2980 and p.rows[j]['type']not in [23,24,25,27]])
 chosen=[];h=np.array([q['homes']for q in f]);demand=p.entry[h>0];from scipy.spatial import cKDTree
 tt=cKDTree(demand);weight=h[h>0];rng=np.random.default_rng(144)
 for d in sorted(range(20),key=lambda k:sum(district[ids]==k)):
  ok=ids[district[ids]==d];assert len(ok),d
  if chosen:ok=ok[np.min(cdist(p.entry[ok],p.entry[chosen]),axis=1)>.33]
  if not len(ok):print('no store',d);continue
  score=[]
  for j,near in zip(ok,tt.query_ball_point(p.entry[ok],.37)):
   a=np.linalg.norm(p.entry[j]-demand[near],axis=1)
   score.append(np.sum(weight[near]*(1-a/.37))**.7*min(ar[j],1250)**.55*(1+.12*(p.rd[j]<49)))
  chosen.append(int(ok[np.argmax(score)]))
 for _ in range(9):
  ds,_=dist(p,chosen);ii=ids[(ds[ids]>1200)&(district[ids]>=20)&(ar[ids]>330)]
  if not len(ii):break
  pts=tt.query_ball_point(p.entry[ii],.65);k=np.argmax([sum(weight[q])*(ar[j]**.24)for q,j in zip(pts,ii)])
  chosen.append(int(ii[k]))
 for j in chosen:
  q=f[j];q.update(ground='Supermarket',group=1,homes=int(min(q['homes'],max(0,math.floor((gross[j]-ar[j])*.77/89)))),shopM2=round(ar[j]))
  q.update(upper='home'if q['homes']else 'stock'if q['floors']>1 else None);fixed.add(j)
 print('grocers',len(chosen),np.round(ar[chosen]).astype(int),flush=True)
 # Stations face an avenue or collector, or a local street with an intersection near the gate.
 gtree=sh.STRtree(sh.points([r['xy']for r in z['junctions64']if min(r['arms'])<49]))
 close=sh.distance(sh.points(p.entry),gtree.geometries[gtree.nearest(sh.points(p.entry))])
 ids=np.array([j for j in range(p.limit) if j not in fixed and ar[j]>280 and p.rows[j]['floors']<=6 and (p.rd[j]<49 or (p.kinds[p.rd[j]]=='local'and close[j]<.095))])
 kd=cKDTree(p.entry[ids]);ix=kd.query(rng.choice(demand,480))[1];ids=ids[np.unique(ix)]
 fire=choose(p,ids,10,1.3*(p.rd[ids]>=49),.64,bias=5,forward=True)
 for j in ids[fire]:f[j].update(ground='Fire station',group=6,homes=0,upper='crew room');fixed.add(j)
 # Count storefronts separately from studio, repair or office tenants.
 for j,q in enumerate(f):
  if j in fixed:continue
  name=q['ground'];t=p.rows[j]['type'];d=q['district']
  if name in ['shop and home','bookshop and home','gate shop and home','garden shop','local shop','retail','market stall','chemist','repair shop','weigh house','farm supplies']:
   a=p.m[p.lot[p.rows[j]['id']]];main=p.rd[j]<49;close=np.linalg.norm(p.entry[j]-p.centres[d]['focus'])<.17
   if not ((main and close)or (a[9] and (main or close)) or (name=='market stall'and close)):
    if q['homes']:q.update(ground='lane flats'if q['homes']>1 else 'row house',group=0,upper='home')
    else:q.update(ground='craft workshop'if not main else 'service office',group=3 if not main else 2)
  if name in ['maker studio','indoor trade hall','studio and home','live-work flats']:q['group']=3 if not q['homes']else 0
 for r in f:
  if r['upper']and not r.get('school') and r['ground']not in ['Supermarket','Fire station']:r['upper']='home'if r['homes']else r['ground']
  if r['ground']=='School annex':r['jobs']=['outside handoff only']
  if r['ground']=='Middle school':r['jobs']=['outside handoff only']
  r.pop('walk',None)
 h=np.array([r['homes']for r in f]);d=district;dense=(h>0)&(d<20);before=9807;food=['Convenience','Supermarket','Restaurant','Tea counter','Lantern stall','Farm store']
 # Former school and fire addresses can be homes again. Re-test the resulting walks.
 food0=[r['id']for r in f if r['ground']in food+['Food counter','Bakery']]
 candidates=set(r['id']for r in f if r['id'] not in fixed and r['district']<20 and r['gross']>=110 and not r.get('school'))
 while True:
  worst=dist(p,food0)[0];missing=np.where(dense&(worst>200))[0]
  if not len(missing):break
  i=int(missing[0]);choice=nx.single_source_dijkstra_path_length(p.g,i,cutoff=200,weight='m')
  j=min([x for x in choice if x in candidates],key=lambda x:choice[x])
  f[j].update(ground='Food counter',group=1);food0.append(j);candidates.remove(j)
 # Repeat the same coverage statistics as round one, including new middle schools.
 a=ar;xy=p.entry;nearby=cKDTree(xy)
 pop=h*ratio;coverage=[];by=[]
 for k in serviceNames+['Food within 200 m','Middle school','Hospital','Mall','Prison','Central','Academy','College','Works']:
  ids=np.array([j for j,q in enumerate(f)if (q['ground']in food+['Bakery','Food counter']if k.startswith('Food')else q['ground']==k)])
  if not len(ids):continue
  dst,near=dist(p,ids);served=np.bincount(near,weights=pop,minlength=len(f));spacing=cKDTree(xy[ids]).query(xy[ids],k=2)[0][:,1]*1000
  if k in ['Primary school','Middle school']:
   # Draw enrolment lines using weighted shortest paths. Keep the sparse Old Town catchment local.
   weights=np.zeros(len(ids));length=np.array([dist(p,[j])[0]for j in ids]);start=served[ids].copy()
   for _ in range(85):
    win=np.argmin(length+weights[:,None]+1e5*((length>2300)&(length>length.min(axis=0)+250)),axis=0);demand=np.bincount(win,weights=pop,minlength=len(ids))
    lower=np.full(len(ids),.53*pop.sum()/len(ids));lower[d[ids]==112]=2200
    bias=np.maximum(demand-1.44*pop.sum()/len(ids),0)+np.minimum(demand-lower,0)
    if np.max(abs(bias))<60:break
    weights=np.clip(weights+np.sign(bias)*np.minimum(45,1+abs(bias)*.03),-950,950)
   near=ids[win];dst=length[win,np.arange(len(f))];served=np.bincount(near,weights=pop,minlength=len(f))
   print(k,'served range',int(min(demand)),int(max(demand)),'additional',round(np.average(dst-length.min(axis=0),weights=pop)),flush=True)
   write(out/('assignment-'+k.split()[0]+'.json'),dict(doors=ids,nearest=start,assigned=demand,offsetM=weights,extraM=np.average(dst-length.min(axis=0),weights=pop)))
  for j,gap in zip(ids,spacing):
   neigh=[f[l]['ground']for l in nearby.query(xy[j],k=8)[1]if l!=j]
   by.append([k,j,p.names[d[j]],p.rd[j],round(a[j]),f[j]['gross'],round(served[j]),round(gap)if np.isfinite(gap)else '',', '.join(neigh[:4])])
  target={'Convenience':500,'Supermarket':2000,'Food within 200 m':200,'Primary school':1000,'Clinic':1200}.get(k,1500)
  def stats(t):
   x=np.where(t&(pop>0))[0];ii=x[np.argsort(dst[x])];cum=np.cumsum(pop[ii]);worst=ii[-1]
   return dict(residents=round(cum[-1]),p50=round(dst[ii[np.searchsorted(cum,cum[-1]*.5)]]),p90=round(dst[ii[np.searchsorted(cum,cum[-1]*.9)]]),max=round(dst[worst]),fromID=worst,toID=near[worst],servedPct=round(100*pop[t&(dst<=target)].sum()/cum[-1],3))
  coverage.append(dict(use=k,buildings=len(ids),target=target,city=stats(dense),region=stats(h>0),perDoor=q3(served[ids]),spacing=q3(spacing)if len(ids)>1 else []))
  if k in ['Primary school','Middle school','Fire station','Clinic','Convenience','Food within 200 m','Supermarket']:
   for j in np.where(h>0)[0]:f[j].setdefault('walk',{})[k]=[int(near[j]),round(dst[j],1)]
 with open(out/'services.csv','w')as file:
  w=csv.writer(file);w.writerow('service id district street floorplateM2 grossM2 people nearestM neighbours'.split());w.writerows(by)
 summary=dict(households=sum(h),population=round(sum(pop)),beforeFood=before,counts=Counter(q['ground']for q in f),coverage=coverage)
 write(out/'services.json',summary);z['services66']=summary
 print('total',summary['population'],[(q['use'],q['buildings'],q['city']['servedPct'])for q in coverage])

if __name__=='__main__':
 p=original();streets(p);do(p);inventory(p);storeplan(p.z,66)
