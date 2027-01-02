from jobs66b import *
import sides66,work66,draw66,check66b
out=folder(67)
def sources():
 d=observed()['D7'];r=[]
 for i,h,t,g in d['features']:
  if i in (86110124,1270570674,87018463):
   print(i,g.area*1e6);r.append(('Nördlingen',f'[OSM roof {i}](https://www.openstreetmap.org/way/{i})',('Volunteer fire station'if i==86110124 else 'Supermarket')+f', {g.area*1e6:.0f} m² mapped roof','Old Town gates','Keep a separate yard outside the gate. Take the smaller food shop and one fire crew.'))
 refs('B67 · Old Town gates',r)
def sites67(p):
 z=p.z;ff=z['functions66'];fields=vec(z['plantable']);gs=[];a0=[]
 for i,tag,road,centre,breadth,depth,gap,ref in [(0,'Fire station',16,[-4.337,3.491],.036,.030,.017,86110124),(1,'Supermarket',0,[-3.877,2.883],.024,.015,.009,1270570674)]:
  g=p.st[road];d=g.project(P(centre));origin=pt(g.interpolate(d));axis=pt(g.interpolate(d+.001))-pt(g.interpolate(d-.001));axis/=np.linalg.norm(axis);normal=np.array([-axis[1],axis[0]])
  variants=[]
  for u in [-1,1]:
   for step in [0,.01,-.01,.02,-.02,.03,-.03,.04,-.04]:
    xy=pt(g.interpolate(d+step));e=xy+normal*u*(.008 if road==16 else .012)
    def quad(dx,dy,w,h):return sh.Polygon([e+axis*(dx+w*k)+normal*u*(dy+h*t)for k,t in [(-.5,0),(.5,0),(.5,1),(-.5,1)]])
    site=quad(0,.001,breadth+.009,gap+depth+.005);shell=quad(0,gap+.001,breadth,depth)
    if p.wall.distance(site)<.010 or p.water.distance(site)<.025 or len(p.ft.query(site,predicate='intersects'))or len(p.stree.query(site,predicate='intersects')):continue
    fillarea=sh.area(sh.intersection(fields[sh.intersects(fields,site)],site)).sum()
    score=abs(step)+abs(p.wall.distance(site)-.035)+.25*(1-fillarea/site.area)
    variants.append((score,site,shell,xy,e,u))
  _,site,shell,xy,e,u=min(variants,key=lambda v:v[0])
  door=e+normal*u*(gap+.001);j=len(ff);level=float(app(p.lvl[0],[pt(shell.centroid)])[0]);h=8 if i==0 else 5.2
  q=dict(name=['North Gate volunteers','East Gate food hall'][i],site=tag,district=112,type=[4,13][i],geometry=geo(shell),angle=math.atan2(axis[1],axis[0]),door=door,gate=xy,base=level,height=h,floors=1,crown='ridge')
  z['special65'].append(q);ff.append(dict(id=j,district=112,ground=tag,group=6 if not i else 1,homes=0,gross=round(shell.area*1e6),street=road,entry=xy,door=door,floors=1,upper=None,enterable=False,priceClass='middle',jobs=['pump inspection']if not i else ['delivery']))
  bays=[geo(L([door+axis*(x-.0019),door+axis*(x+.0019)]))for x in ([-.009,0,.009]if i==0 else [0])]
  gs.append(dict(id=j,site=geo(site),yard=geo(site.difference(shell)),bays=bays,access=geo(L([xy,door])),source=ref,road=road,at=xy,distanceM=round(p.wall.distance(site)*1000),fieldM2=0))
  for k in np.where(sh.intersects(fields,site))[0]:
   before=fields[k].area;fields[k]=fields[k].difference(site);z['plantable'][k]=geo(fields[k]);z['fieldUse66'][k]['area']=round(fields[k].area*1e6,1);gs[-1]['fieldM2']+=round((before-fields[k].area)*1e6)
  print(tag,gs[-1]['distanceM'],gs[-1]['fieldM2'],xy,shell.bounds)
 z['gateSites67']=gs;z['source66']=digest(home/'plan-66.json.gz')
 for r in z['exclusions']:
  if r.get('role66')!='street rain garden':continue
  g=G(r['geometry']);near=p.ft.query(g,predicate='dwithin',distance=.06)
  j=min(near,key=lambda j:p.fp[j].distance(g))if len(near)else None
  field=min(sh.distance(fields[sh.intersects(fields,g.buffer(.040))],g),default=999)
  grade=app(p.lvl[0],sh.get_coordinates(g));u=pt(g.representative_point());low=app(p.lvl[0],[u])[0]<min(grade)
  r['next66']=int(j)if j!=None else None
  usage='tree buffer' if j is None else 'allotments' if ff[j]['homes']else 'tool yard'if ff[j]['group']in (3,5)else 'delivery yard'
  if field<.021:usage='field path'
  if low and max(grade)-min(grade)>.2:usage='rain hollow'
  r.update(role66=usage,fieldM=None if field>100 else round(field*1000,2),localLow=bool(low))
 print('strips',Counter(r.get('role66')for r in z['exclusions']if 'next66'in r))
 a=z['lookouts66'][8];a.update(name='Mill watershed rest',rest=True,reason='Only 5.5 m of Exchange visible at 5.09 km.',target='rest stop',metres=0,visibleM=0)
 t=z['player66'];proposals={1:{'crossing':'Bread cart bell at crossing 1942',8597:'Fold-down lift stair at the studio'},2:{37351:'Bicycle hoist at the workshop',37340:'Cold-drink return machine',37321:'Lost satchel under the glass stair'},4:{1370:'Seed packets in the corner window','gallery':'Train counter below track 3',1187:'Hand pump inside the yard gate'}}
 for k,dic in proposals.items():
  l=t['routes'][k]
  for a in l['finds']:
   key=a.get('ref')
   if key in dic:a.update(proposal=dic[key],stop67=True)
  if k==1:l['finds'].insert(0,dict(at=0,xy=G(l['line']).coords[0],proposal='Oven window at the bakery',find='Bakery',ref=l['start'],stop67=True))
  print(k,[(r['ref'],r['at'])for r in l['finds']if 'stop67'in r])
 z['changes'].append('T-162. Join a fire yard to collector 16 and open a small food hall on avenue 0 outside the gates. Redefine the use of 186 bank plots. Seven plus two stops on three walks. Rest at Mill watershed.')
 storeplan(z,67)
def access67(p):
 streets(p);z=p.z;ff=z['functions66'];pop=np.array([q['homes']*ratio for q in ff]);d=np.array([r['district'] for r in ff]);s=z['services66'];summary=[]
 for i,tag in [(2,'Fire station'),(5,'Supermarket'),(10,'Food within 200 m')]:
  q=s['coverage'][i];ids=[r['id']for r in ff if (r['ground']in ['Convenience','Supermarket','Restaurant','Tea counter','Lantern stall','Farm store','Bakery','Food counter']if i==10 else r['ground']==tag)]
  target=q['target'];dst,near=dist(p,ids);n=len(ids)
  def stats(mask):
   j=np.where(mask&(pop>0))[0];ii=j[np.argsort(dst[j])];worst=ii[-1];cum=np.cumsum(pop[ii])
   return dict(residents=round(cum[-1]),p50=round(dst[ii[np.searchsorted(cum,cum[-1]*.5)]]),p90=round(dst[ii[np.searchsorted(cum,cum[-1]*.9)]]),max=round(dst[worst]),fromID=worst,toID=near[worst],servedPct=round(100*pop[j[dst[j]<=target]].sum()/cum[-1],3))
  prior=deepcopy(q);q.update(city=stats(d<20),region=stats(pop>0),buildings=n,old=stats(d==112))
  s['counts'][tag]=n
  for j in np.where(pop>0)[0]:ff[j]['walk'][tag]=[near[j],round(dst[j],1)]
  print(tag,q['city']['servedPct'],q['region']['servedPct'],q['old']['servedPct'],q['region']['max'])
  summary.append(dict(use=tag,before=prior,after=q))
  if i==2:
   with open(out/'response.csv','w')as file:
    w=csv.writer(file);w.writerow(['district','people','within1500pct','furthestM','stations serving','crew at longest approach'])
    for k in p.centres:
     if not sum(pop[d==k]):continue
     x=stats(d==k);w.writerow([p.names[k],x['residents'],x['servedPct'],x['max'],sorted(set(near[(d==k)&(pop>0)].tolist())),p.names[d[x['toID']]]])
 def noFire(v):return not any(q['ground']=='Fire station' and q['district']==112 for q in v)
 fault=deepcopy(ff[-2]);fault['ground']='farm store';e=dict(missing=noFire(ff),caught=noFire(ff[:-2]+[fault,ff[-1]]));print(e);assert e['caught']and not e['missing']
 write(out/'gate-audit.json',dict(service=summary,test=e));write(out/'banks.json',[r for r in z['exclusions']if 'role66'in r]);storeplan(z,67)
 fix65.out=out;audit65.out=out;fix65.check(p,z);audit65.audit(p)
if __name__=='__main__':
 sources();sites67(atlas(66));access67(atlas(67))

