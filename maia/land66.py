from use66 import *
def register():
 tags="school kindergarten fire_station police doctors supermarket convenience restaurant hotel fuel hospital mall prison train_station university industrial office shop park".split()
 rows=[];found={};r=observed()
 for key in ['J3','D2','J2','I2','D1','J1','D3','D7','I6','S1',*r]:
  for i,k,t,g in r[key]['features']:
   if k not in ['site','roof','green'] or g.area<.000045 or not g.is_valid:continue
   for a in ['amenity','shop','building','landuse','leisure']:
    u=t.get(a)
    if u not in tags or u in found:continue
    if u in ['school','fire_station','supermarket']and g.area<.0003:continue
    found[u]=(key,i);rows.append((r[key]['name'],f'[Mapped outline](https://www.openstreetmap.org/way/{i})',f'{a}={u}, {g.area*1e6:,.0f} m² {k} outline','Service inventory','Compare use and setting. A site boundary can contain several wings.'))
 refs('B66 · Neighbours',rows);write(out/'examples.json',found);print('unmatched',set(tags)-set(found))
def fields(p):
 z=p.z;v=vec(z['plantable']);ids=np.where(~sh.is_empty(v))[0];f=v[ids];x=sh.get_coordinates(sh.point_on_surface(f));a=sh.area(f)*1e6
 d=sh.distance(f,p.water)*1e3;dx,dy=np.gradient(p.lvl[0],20);grade=100*app(np.hypot(dx,dy),x)
 near=cKDTree(p.at[[j for j,r in enumerate(p.rows)if r['type']==15]]).query(x)[0]
 land=['verge','ditch grass','hay','orchard','market garden','wheat','barley']
 codes=np.select([a<280,d<45,grade>5,grade>3,(near<.24)|(a<3800),x[:,1]<-.5],[0,1,2,3,4,5],default=6)
 rows=[dict(id=i,use='transport reservation',area=0)for i in range(len(v))]
 for j,i in enumerate(ids):rows[i]=dict(id=i,use=land[codes[j]],area=round(a[j],1),slope=round(grade[j],1),bankM=round(d[j]))
 z['fieldUse66']=rows;print(Counter(e['use']for e in rows))
 old=np.array(loadplan(63)['front']);sites=z['crossings64'];tree=cKDTree([r['xy']for r in sites]);items=defaultdict(list)
 held=[e for e in z['exclusions']if e['use']=='rail headwall'];arr=old[[r['title']for r in held]]
 gids=tree.query(arr[:,3:5])[1]
 front=arr[:,3:5];street=p.st[arr[:,2].astype(int)];a0=sh.get_coordinates(sh.line_interpolate_point(street,sh.line_locate_point(street,sh.points(front))))
 depth=app(p.lvl[0],front)-app(p.lvl[1],a0)
 for e,n,delta,xx,u in zip(held,gids,depth,front,a0):
  b=G(e['geometry']);r=sites[n];s=P(r['xy']).distance(b)*1000
  code='lift forecourt'if r['role']=='foot'and s<43 else 'inspection walk'if min(sh.distance(p.rail,b))<.021 else 'anchored wall' if delta>=4 else 'grass bank' if delta>=2.5 else 'filter trench'
  e.update(site66=int(n),role66=code,deltaM=round(float(delta),2),face=geo(b.boundary.intersection(P(xx).buffer(.010))))
  items[n].append([e['title'],code,round(b.area*1e6),e['deltaM']])
 rows=[]
 for n,x in sorted(items.items(),key=lambda a:-len(a[1])):
  r=sites[n];rows.append(dict(site=int(n),street=r['street'],role=r['role'],count=len(x),m2=sum(q[2]for q in x),schedule=Counter(q[1]for q in x),titles=x))
 assert sum(len(r)for r in items.values())==609 and len(items[38])==60
 write(out/'banks.json',rows);print(rows[0]['schedule'],len(rows))
 with open(out/'banks.csv','w')as file:
  w=csv.writer(file);w.writerow(['crossing','street','mode','titles','m2','treatment by plot count'])
  for r in rows:w.writerow([r[k]for k in ['site','street','role','count','m2']]+[', '.join(f'{n} {k}'for k,n in r['schedule'].items())])
 write(out/'crops.json',Counter(q['use']for q in z['fieldUse66']))
if __name__=='__main__':
 register();p=atlas(66);streets(p);place(p,uses(p));fields(p);storeplan(p.z,66)

