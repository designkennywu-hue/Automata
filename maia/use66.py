from survey66 import *
from collections import Counter
def uses(p):
 z=p.z
 labels=['financial office','flats','shop and home','courtyard flats','workshop','terrace house','studio and home','inn','freight shed','office','mill','weigh house','hill home','retail','paired house','greenhouse','depot','print works','bookshop and home','halt flats','cottage','yard home','garden house','barn','tool store','farmhouse','gate shop and home','dairy','trading office','chapel','college','station','hospital']
 category=[2,0,1,0,3,0,1,4,3,2,3,1,0,1,0,5,3,3,1,0,0,0,0,5,5,0,1,5,2,6,6,6,6]
 # Floor plates include wall and circulation allowance. Never multiply one villa into many homes on account of its lot size.
 living={1:1,2:.68,3:1,5:1,6:.6,12:1,14:1,18:.6,19:1,20:1,21:1,22:1,25:1,26:.61}
 share=np.array([living.get(q['type'],0)for q in p.rows])
 gross=sh.area(p.fp)*1e6*np.array([q['floors']for q in p.rows]);homes=np.where(share>0,np.maximum(1,np.floor(.77*share*gross/89)),0)
 for j,q in enumerate(p.rows):
  if q['type']in [5,12,20,21,22,25]:homes[j]=1
  elif q['type']==14:homes[j]=min(2,homes[j])
  if j>=p.limit:homes[j]=0
 enter={e['building']:e for e in z['interiors65']}
 service={6908:'Petitions Office'};functions=[]
 for j,q in enumerate(p.rows):
  k=q['type'];text=labels[k];group=category[k]
  if 'site'in q:
   text=q['name']if q['site']=='landmark'else q['site'];group=3 if text=='Works'else 6
  if j in enter:
   text=enter[j]['name']
   if enter[j]['rise']>0:group=0;homes[j]=max(1,homes[j])
  if j in service:text=service[j];group=6;homes[j]=0
  functions.append(dict(id=j,district=q['district'],ground=text,group=group,homes=int(homes[j]),gross=round(gross[j]),public=j in enter))
 return functions
def coverage(p,functions):
 # Compare approximate ward service ratios with a weighted walk distance measured along the street graph.
 source='https://www.city.itabashi.tokyo.jp/_res/projects/default_project/_page_/001/062/795/sankou_r7.pdf'
 register=[('Itabashi, Tokyo',f'[Ward statistics]({source})','32.22 km². 578,914 residents, 334,750 households on 1 January 2026. May 2025 school inventory 52 primary and 27 middle schools. 143 nurseries at end FY2024.','Catchments','Use gross service counts only for context. Measure actual distances from Maia doors.')]
 return register

from net66 import *
from scipy.cluster.vq import kmeans2
ratio=578914/334750
serviceNames=['Primary school','Nursery','Fire station','Police','Clinic','Supermarket','Convenience','Restaurant','Hotel','Charging garage']
def place(p,f):
 n=p.limit;z=p.z;xy=p.entry
 a=sh.area(p.fp)*1e6;gross=np.array([q['gross']for q in f]);h=np.array([q['homes']for q in f]);d=np.array([q['district']for q in f]);t=np.array([r['type']for r in p.rows]);main=p.rd<49
 locked=np.array([r['public']or r['id']==6908 or r['id']>=n for r in f])
 # A coach house, inn court or weigh house describes a shell. Distinguish its present tenant.
 hub=np.array([p.centres[j]['focus'] if j in p.centres else [0,0] for j in d])
 centre=np.linalg.norm(hub-xy,axis=1)
 stops=cKDTree(sh.get_coordinates(p.stations)).query(xy)[0]
 industry=sh.distance(sh.points(xy),uni([*p.rail,*p.net['motor'],p.water]))
 nearby=cKDTree(xy)
 for j in np.where(~locked)[0]:
  r=f[j];k=t[j]
  if k==7:
   if centre[j]<.18 or stops[j]<.19:r.update(ground='boarding house')
   else:r.update(ground='court flats',group=0,homes=max(1,int(.77*gross[j]/89)))
  if k==11:
   if d[j]>=20 and d[j]!=112:r.update(ground='farm supplies' if d[j]>=66 else 'garden shop')
   else:r.update(ground='market stall' if centre[j]<.22 else 'repair shop')
  if k in (4,8,10,16)and industry[j]>.26:r.update(ground='maker studio' if a[j]<400 else 'indoor trade hall',group=1)
  if k==18 and d[j]!=3:r.update(ground='shop and home')
  if k==13:r.update(ground='chemist' if centre[j]<.09 else 'local shop')
  if k==17 and d[j]not in [3,18]:r.update(ground='design studio',group=2)
  if k in [9,28]and centre[j]>.48 and stops[j]>.42:r.update(ground='live-work flats',group=1,homes=int(.48*gross[j]/89))
  if k in [4,10,8,16]and r['group']==3:
   if np.any(h[nearby.query(xy[j],k=6)[1]]>0):r.update(ground='light assembly' if k in [4,10]else 'parcel store')
 for j,r in enumerate(f):
  if r['homes'] and not locked[j]:
   mixed=r['group']==1
   if gross[j]<(65 if mixed else 38):
    r.update(ground='repair kiosk' if mixed else 'garden store',group=1 if mixed else 5,homes=0)
   elif mixed and p.rows[j]['floors']==1:
    r.update(ground='lane home',group=0,homes=1)
 h=np.array([q['homes']for q in f]);total=round(h.sum()*ratio);print('initial',total)
 rng=np.random.default_rng(66);demand=rng.choice(len(h),size=14000,p=h/h.sum())
 def select(title,count,valid,group,prefer,unit=False):
  ids=np.where(valid&~locked)[0];assert len(ids)>=count,(title,count,len(ids))
  points=kmeans2(xy[demand],count,iter=18,minit='++',seed=77)[0]
  cost=np.linalg.norm(points[:,None,:]-xy[ids][None,:,:],axis=2)+prefer[None,ids]
  inds=ids[linear_sum_assignment(cost)[1]]
  for j in inds:
   f[j].update(ground=title,group=group)
   if not unit:f[j]['homes']=0
  locked[inds]=True
  return inds
 nonres=(h==0);public=np.isin(t,[1,3,4,7,9,10,16,19,28])
 # Compact urban schools occupy converted wings on quieter streets. Site areas are reported individually.
 select('Primary school',round(total/11133),public&~main&(a>=390)&(gross>=2050),6,.00008*h)
 # The walled town cannot borrow a city school over 4 km away. Refit an inn courtyard for a small branch.
 school=np.where((d==112)&(t==7)&~locked&(p.rd==1549))[0]
 assert sum(gross[school])>=1000
 for j in school:
  f[j].update(ground='Primary school' if j==12507 else 'School annex',group=6,homes=0,branch='East gate');locked[j]=True
 select('Nursery',round(total/4048),public&~main&(a>190)&(gross>380),6,.0004*h)
 select('Fire station',8,main&nonres&(a>=280)&np.isin(t,[4,8,10,16]),6,-a*.00004)
 select('Police',10,main&nonres&(a>110),6,centre*.08)
 select('Clinic',round(total/5400),public&(a>145),6,centre*.04+.004*h)
 select('Supermarket',round(total/20000),main&nonres&(a>=410),1,-a*.00018)
 corners=np.zeros(len(a));corners[:n]=[p.m[p.lot[r['id']],9]for r in p.rows[:n]]
 commercial=np.isin(t,[2,6,7,11,13,17,18,26,28])&(a>59)&((h==0)|(gross>=120))
 select('Convenience',round(total/3000),commercial,1,np.minimum(stops,.25)*.32-.1*corners-.04*main,True)
 select('Hotel',37,(t==7)&(gross>=770),4,np.minimum(stops,.7)*.48+centre*.22)
 select('Charging garage',15,main&nonres&np.isin(t,[4,8,10,16,11,13,15])&(a>185),3,-a*.00005)
 select('Restaurant',175,commercial,1,centre*.04,True)
 # Supplement the population target where the river and long approaches leave large holes.
 for nm,reach,extra,valid in [('Supermarket',2000,3,main&nonres&(a>=410)),('Convenience',500,10,commercial&(corners>0))]:
  for _ in range(extra):
   dst,_=dist(p,[q['id']for q in f if q['ground']==nm])
   uncovered=(dst>reach)&(d<20)&(h>0)
   if not any(uncovered):break
   ids=np.where(valid&~locked&(d<20))[0];tree=cKDTree(xy[ids]);di,near=tree.query(xy[uncovered])
   score=np.bincount(near,weights=h[uncovered]*np.clip(1-di*1000/reach,0,1))
   if max(score)<12:break
   j=ids[np.argmax(score)];f[j].update(ground=nm,group=1);locked[j]=True
 # Fill actual holes along the walk network, adding only a counter in an existing ground-floor unit.
 food=['Convenience','Supermarket','Restaurant','Tea counter','Lantern stall','Farm store']
 h=np.array([q['homes']for q in f]);dense=(d<20)&(h>0)
 cand=set(np.where(~locked & (d<20)&(a>44)&((h==0)|(gross>=95))&~np.isin(t,[0,8,10,16,23,24,27]))[0].tolist())
 ds,_=dist(p,[j for j,q in enumerate(f)if q['ground']in food]);before=int(sum(dense&(ds>200)))
 for j in np.argsort(-ds):
  if ds[j]<=200 or not dense[j]:continue
  reachable=nx.single_source_dijkstra_path_length(p.g,int(j),cutoff=199.999,weight='m')
  opts=[k for k in reachable if k in cand]
  if not opts:continue
  k=min(opts,key=lambda k:reachable[k]+(0 if commercial[k]else 95)+.45*min(200,ds[k])*-1)
  cand.remove(k);locked[k]=True
  f[k].update(ground='Bakery' if commercial[k]else 'Food counter',group=1)
  for l,u in nx.single_source_dijkstra_path_length(p.g,k,cutoff=200,weight='m').items():
   if isinstance(l,int):ds[l]=min(ds[l],u)
 print('food',before,int(sum(dense&(ds>200))),flush=True)
 for j,q in enumerate(f):
  if q['ground'] in ['Bakery','Food counter','Restaurant','Convenience']and q['homes']>0:
   q['homes']=int(max(1,min(q['homes'],np.floor(.77*(gross[j]-min(a[j],60))/89))))
   h[j]=q['homes']
  q.update(street=p.rd[j],entry=p.entry[j],door=p.doors[j],floors=p.rows[j]['floors'],upper=('home'if q['homes']else q['ground'])if p.rows[j]['floors']>1 else None)
  if j==6908:q['gross']-=round(2.75*16)
 z['functions66']=f
 pop=h*ratio;coverage=[];by=[]
 for k in serviceNames+['Food within 200 m','Hospital','Mall','Prison','Central','Academy','College','Works']:
  ids=np.array([j for j,q in enumerate(f)if (q['ground']in food+['Bakery','Food counter']if k.startswith('Food')else q['ground']==k)])
  if not len(ids):continue
  dst,near=dist(p,ids);served=np.bincount(near,weights=pop,minlength=len(f));spacing=cKDTree(xy[ids]).query(xy[ids],k=2)[0][:,1]*1000
  for j,gap in zip(ids,spacing):
   neigh=[f[l]['ground']for l in nearby.query(xy[j],k=8)[1]if l!=j]
   by.append([k,j,p.names[d[j]],p.rd[j],round(a[j]),f[j]['gross'],round(served[j]),round(gap)if np.isfinite(gap)else '',', '.join(neigh[:4])])
  target={'Convenience':500,'Supermarket':2000,'Food within 200 m':200,'Primary school':1000,'Clinic':1200}.get(k,1500)
  def stats(t):
   x=np.where(t&(pop>0))[0];ii=x[np.argsort(dst[x])];cum=np.cumsum(pop[ii]);worst=ii[-1]
   return dict(residents=round(cum[-1]),p50=round(dst[ii[np.searchsorted(cum,cum[-1]*.5)]]),p90=round(dst[ii[np.searchsorted(cum,cum[-1]*.9)]]),max=round(dst[worst]),fromID=worst,toID=near[worst],servedPct=round(100*pop[t&(dst<=target)].sum()/cum[-1],3))
  coverage.append(dict(use=k,buildings=len(ids),target=target,city=stats(dense),region=stats(h>0),perDoor=q3(served[ids]),spacing=q3(spacing)if len(ids)>1 else []))
  if k in ['Primary school','Clinic','Convenience','Food within 200 m','Supermarket']:
   for j in np.where(h>0)[0]:f[j].setdefault('walk',{})[k]=[int(near[j]),round(dst[j],1)]
 with open(out/'services.csv','w')as file:
  w=csv.writer(file);w.writerow('service id district street floorplateM2 grossM2 people nearestM neighbours'.split());w.writerows(by)
 summary=dict(households=sum(h),population=round(sum(pop)),beforeFood=before,counts=Counter(q['ground']for q in f),coverage=coverage)
 write(out/'services.json',summary);z['services66']=summary
 print('total',summary['population'],[(q['use'],q['buildings'],q['city']['servedPct'])for q in coverage])

