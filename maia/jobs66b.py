from vista66 import *
from validate66 import locate,section
def named(p,q):
 l=G(q['line']);z=p.z;ff=z['functions66'];items=[]
 def add(tag,g,key,dist=None):
  u=nearest_points(l,g)[0];d=l.project(u)if dist is None else dist
  a=pt(l.interpolate(d));items.append(dict(at=round(d*1000,1),xy=a,proposal=tag,find=tag,ref=key,target=pt(nearest_points(P(a),g)[1]),offM=round(P(a).distance(g)*1000,2)))
 for r in q['crossed']:add('Crossing '+str(r['link']),G(r['line']),'crossing')
 if q['id']=='walk':
  a=z['crossings64'][38]
  for e,t in zip(a['ends'],['West lift','East lift']):add(t,P(e['xy']),'landing')
  add('Gallery below track 3',P(a['xy']),'gallery')
 if q['id']=='delivery':add('Arcade studio stair',P(p.doors[8597]),8597)
 if q['id']=='prowl':add('Satchel at bank door',P(p.doors[37321]),37321)
 tags=set(a['proposal']for a in items)
 for d in np.arange(.013,l.length,.047):
  if min([abs(a['at']-1000*d)for a in items]+[999])<29:continue
  x=l.interpolate(d);choices=[]
  for j in p.ft.query(x.buffer(.029),predicate='intersects'):
   nm=ff[j]['ground'];pt0=P(ff[j]['door']);s=pt0.distance(x)
   if s<.03:choices.append((s+.02*(nm in tags),j,nm))
  if choices:
   _,j,nm=min(choices);tags.add(nm);add(nm+' · '+str(j),P(ff[j]['door']),int(j),d)
  else:
   for e in z['exclusions']:
    if e.get('site66')!=38:continue
    if e['role66']not in tags and x.distance(G(e['geometry']))<.025:
     add(e['role66'],G(e['geometry']),e['title'],d);tags.add(e['role66']);break
   else:
    k=np.argmin(sh.distance(p.farm,x));g=p.farm[k]
    if x.distance(g)<.035:add(z['fieldUse66'][k]['use']+' · field '+str(k),g,'field',d)
 items.sort(key=lambda x:x['at']);print(q['id'],[(r['at'],r['find'])for r in items],flush=True);q['finds']=items
def hazards(q):
 l=G(q['line']);return l.intersection(G(q['carriageway']).difference(uni([G(q['paving']),G(q['gallery'])]))).length*1000
def gallery(z,a):
 site=z['crossings64'][38];l=G(site['line']);x=P(a['xy']);return x.distance(l)<.0021 and x.distance(P(site['xy']))<.005
def sweep(p,q):
 g=G(p.z['interiors65'][0]['rooms'][0]['geometry']);v=sh.get_coordinates(g);a,b=v[1]-v[0],v[3]-v[0];n=int(np.ceil(np.linalg.norm(a)/.00045));start=v[0];pts=[]
 for i in range(n):
  for t in ([.04,.96] if i%2==0 else [.96,.04]):pts.append(start+(i+.5)/n*a+t*b)
 l=L(pts);assert g.covers(l)
 coverage=min(1.,g.intersection(l.buffer(.00034)).area/g.area)
 q.update(line=geo(l),coverage=coverage,lengthM=round(l.length*1000,1),seconds=round(l.length*1000/q['speed']+n-1,1),job='Clean the entire stall floor before closing',wait=n-1,finds=[dict(at=0,xy=pts[0],find='charging strip')])
 print('floor',coverage,q['seconds'])
def climb(p,q):
 j=37321;g=p.fp[j];x=P(p.doors[j]);a=nearest_points(x,g.boundary)[1];b=g.representative_point();u=max([P(v)for v in sh.get_coordinates(g.buffer(-.0015))if g.buffer(.000001).covers(L([a,v]))],key=lambda v:v.distance(a));l=L([x,a,u]);h=p.ht[j]
 q.update(start=j,end=j,job='Climb the bank wall to inspect its roof seal',line=geo(l),vertical=h,lengthM=round(l.length*1000,1),seconds=round(h/1.1+l.length*1000/1.4,1),wait=0,roads=[],controls=[],face=[pt(a),p.rows[j]['base'],h],finds=[dict(at=0,xy=pt(a),find='door lintel',proposal='door lintel'),dict(at=round(h,1),xy=pt(a),find='parapet',proposal='parapet'),dict(at=round(h+l.length*1e3,1),xy=pt(u),find='roof seal',proposal='roof seal')])
def bus(p,q):
 streets(p,True);j=19;k=p.z['functions66'][j]['walk']['Primary school'][0]
 a=nx.shortest_path(p.g,p.on[j],p.on[k],weight='m');l=weave(p,a);edges=[p.g[u][v]for u,v in zip(a,a[1:])]
 speeds={'avenue':9,'collector':9,'local':6,'lane':3}
 ctr={tuple(a['xy']):a['control']for a in p.z['junctions64']};cross=[(v,ctr[v])for v in a if v in ctr]
 delay=sum({'lights':16,'split':11,'priority':3,'refuge':5,'table':2}[k] for u,k in cross)
 sec=sum(e['m']/speeds[p.kinds[e['i']]]for e in edges)+delay
 q.pop('lastWalkM',None);q.pop('endWalk',None);q.update(end=int(k),job='School shuttle from Farm 26 to Brewery',roads=list(k for k,g in itertools.groupby(e['i']for e in edges)),line=geo(l),controls=cross,wait=delay,seconds=round(sec),lengthM=round(l.length*1e3,1),busStops=[l.coords[0],l.coords[-1]],finds=details(p,l,400));print('bus',q['lengthM'],q['seconds'])
def change(p):
 z=p.z;t=z['player66'];jobs=t['routes'];attach(p)
 z['lookouts66']=read('outlooks2');z['transitions65'][0]=read('access2');a=G(z['transitions65'][0]['access'])
 print('arcade neighbours',[(i,p.z['titleIDs'][i])for i in p.lt.query(a,predicate='intersects')])
 for i,n in [(1,'delivery'),(2,'prowl'),(4,'walk')]:
  q=pickle.load(open('/tmp/m63/'+n,'rb'));named(p,q);jobs[i]=q
 sweep(p,jobs[0]);climb(p,jobs[3]);bus(p,jobs[9])
 for q in jobs:
  l=G(q['line'])
  for a in t['docks']:
   if a['vehicle']!=q['id']:continue
   start=a['at']=='start';a.update(xy=l.coords[0 if start else -1],building=q[a['at']])
   if q['id']=='crawl':a.update(levelM=p.rows[37321]['base']+(0 if start else p.ht[37321]))
   elif q['mode']!='air':a.update(levelM=float(app(p.lvl[1],[a['xy']])[0]))
  if q['mode']in ['air','road']:
   for u in q['finds']:
    if 'building'in u:u['find']=z['functions66'][u['building']]['ground']
 for f in z['functions66']:
  f['jobs']=['outside handoff only']if f['ground'] in ['Hospital','Prison','Police','Nursery'] or 'school'in f else [['home delivery','shop reset','office inspection','tool delivery','room reset','farm supplies','service call'][f['group']]]
 for r in t['homes']:
  xy=p.doors[r['id']];ids=p.ft.query(P(xy).buffer(.25),predicate='intersects');r['jobs']=Counter(h for j in ids for h in z['functions66'][j]['jobs']).most_common(4)
  r['food']=z['functions66'][r['id']]['walk']['Food within 200 m'][1]
 g=next(e for e in jobs[4]['finds']if e['ref']=='gallery');wrong=dict(g,xy=G(jobs[4]['line']).coords[-1])
 fault=dict(jobs[1],line=geo(G(read('routes')[1]['line'])))
 a=G(z['transitions65'][0]['access'])
 data=dict(unmarkedMetres=[hazards(jobs[i])for i in (1,2,4)],plantedMetres=hazards(fault),correctGallery=gallery(z,g),wrongSideCaught=not gallery(z,wrong),terrace=z['transitions65'][0]['landing'],otherYards=[i for i in p.lt.query(a,predicate='intersects')if p.z['titleIDs'][i]!=p.rows[6908]['id']])
 print(data);write(out/'paths.json',data)
 assert max(data['unmarkedMetres'])<.001 and data['plantedMetres']>.2 and data['correctGallery']and data['wrongSideCaught']and not data['otherYards']
 write(out/'player.json',t);write(out/'routes2.json',jobs);write(out/'passes.json',z['lookouts66']);write(out/'transitions.json',z['transitions65']);storeplan(z,66)
 section(p);locate(p,z['spaces65'],z['large65'],z['interiors65'])
if __name__=='__main__':change(atlas(66))

