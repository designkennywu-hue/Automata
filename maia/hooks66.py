from journey66 import *
def read(n):return json.load(open(out/(n+'.json')))
def save(p):
 z=p.z;f=z['functions66'];jobs=read('routes');z['views66']=read('improved');z['lookouts66']=read('passes')
 acts={'delivery':['Supper hatch under the paired stair','Studio lift with the narrow landing'],'prowl':['Laundry pulley','Reflecting office panel','Recessed staff door','Garden stair','Lit corner till','Satchel at the lobby'],'crawl':['Cable hood','Seam in the glazing','Maintenance rail','Planter bracket','Corner blind','Bank roof seal'],'walk':['Shop shutter','West lift landing','East lift and inspection walk','Gallery windows','Drain beside the first field','Turn in the crop rows','Yard gate']}
 docks=[];signals=[];recovery=[]
 for q in jobs:
  l=G(q['line']);start,end=q['start'],q['end']
  if q['id']in acts:
   assert len(q['finds'])==len(acts[q['id']])
   for a,t in zip(q['finds'],acts[q['id']]):a.update(proposal=t)
  if q['id']=='palm':q['job']='Photograph the Sky flat roof aerial'
  if q['id']=='rover':q['job']='Move a pump from Mill repair to dispatch'
  if q['id']=='school':
   # Stop the minibus before the narrow lane. Leave the last short walk from the junction.
   last=q['roads'][-1];end=P(l.coords[-1]);segment=l.intersection(p.st[last].buffer(.001));endpart=min(sh.get_parts(segment),key=lambda g:end.distance(g))
   cutoff=min(l.project(P(pt0))for pt0 in sh.get_coordinates(endpart));q['lastWalkM']=round(1000*(l.length-cutoff),1)
   q['busStops']=[l.coords[0],pt(l.interpolate(cutoff))];q['endWalk']=geo(substring(l,cutoff,l.length));q['seconds']=round(q['seconds']+q['lastWalkM']*(1/1.35-1/3),1);print('bus final walk',q['lastWalkM'])
  for which,j,xy in [('start',q['start'],l.coords[0]),('end',q['end'],l.coords[-1])]:
   dockType={'air':'roof cradle','road':'kerb handoff','bot':'door shelf','indoor':'tile dock','climb':'facade clip','walk':'walk'}[q['mode']]
   if q['id']=='school'and which=='end':xy=q['busStops'][1];dockType='bus stop'
   if q['id']=='walk':continue
   docks.append(dict(vehicle=q['id'],at=which,building=j,xy=xy,kind=dockType,levelM=(p.rows[j]['base']+p.ht[j] if q['mode']=='air'or (which=='end'and q['mode']=='climb') else float(app(p.lvl[1],[xy])[0])),power=which=='start'))
  if q['mode']=='climb':
   q['face']=[l.coords[-1],p.rows[q['end']]['base'],p.ht[q['end']]]
  if q['id']=='strike':q['job']='Survey the mill stack on the restricted patrol'
 for a in z['spaces65']:
  recovery.append(dict(place=a['name'],xy=a['centre'],charge=True,parking=2,relay=a['id']<20 or a['id']==112))
 signals=[dict(name='Rail gallery '+str(a['id']),shape=a['line'],strength='lost below track')for a in z['crossings64']if a['role']=='foot']
 for i in np.where(p.ht>100)[0]:signals.append(dict(name='Tower '+str(i),shape=geo(p.fp[i].buffer(.018)),strength='weak at street level'))
 role=['delivery and cleaning','shop reset','inspection','lift and dispatch','room reset','crop survey','public service']
 for j,r in enumerate(f):
  r['jobs']=[role[r['group']]]+(['home delivery']if r['homes']else [])
  r['priceClass']='upper' if p.ht[j]>=32 else 'middle'if r['gross']>140 else 'entry'
  r['enterable']=r.pop('public',r.get('enterable',False))
  if r['ground'] in ['Prison','Hospital','Primary school','School annex','Nursery','Police']:r['jobs']=['outside handoff only']
 homes=[]
 for i,a in enumerate(z['homes66']):
  v=a['plan'];j=v['building'];r=f[j];rooms=[u for u in v['rooms']if u['name']not in ['Lift','Stair']]
  area=sum(G(g['geometry']).area*1e6 for g in rooms);tier=['entry','middle','upper'][i];r['priceClass']=tier
  near=p.ft.query(P(r['entry']).buffer(.25),predicate='intersects');nearjobs=Counter(h for k in near for h in f[k]['jobs'])
  homes.append(dict(id=j,name=v['name'],tier=tier,rent=[[60,85],[140,195],[330,480]][i],buy=[[5800,8200],[14500,20100],[37000,55000]][i],area=round(area,1),level=v['level']+1,storage=[1,3,5][i],charging=['wall pad','paired socket','equipment bay'][i],signal=['shared relay','yard repeater','private roof relay'][i],quality=['one street window','garden bedrooms','long rear view'][i],jobs=nearjobs.most_common(4),food=r['walk']['Food within 200 m'][1],views=a['views']))
 zones=[]
 for q in z['interiors65']:
  for r in q['rooms']:
   n=r['name'];work=n in ['Tools','Repair','Garage','Bench','Packing'];wet=n in ['Kitchen','Bath','Foyer','Atrium','Sales','Counter']
   zones.append(dict(id=q['building'],room=n,geometry=r['geometry'],surface='steel' if work else 'tile' if wet else 'carpet'if 'Bed'in n else 'wood',breakable=['glass','furniture','fixtures'],pickup='lost ticket' if n=='Sales'else 'waste' if work else 'dishes'if n in ['Counter','Kitchen']else 'keepsake' if 'Bed'in n else 'bottle'))
 crossings=[]
 for a in z['junctions64']:
  for i,x,y,u,v,width in a['crossings']:
   m=math.hypot(x-u,y-v)*1000;crossings.append([i,x,y,u,v,round(m,2),round(m/1.35,1),a['control']])
 data=dict(routes=jobs,docks=docks,recovery=recovery,shadows=signals,homes=homes,rooms=zones,crossings=crossings,markingFields='street x y x2 y2 metres walkSeconds control')
 print('homes',[(a['name'],a['area'],a['food'])for a in homes]);print('crossings',len(crossings),q3([c[6]for c in crossings]),'signals',len(signals))
 z['player66']=data;write(out/'player.json',data);storeplan(z,66)
if __name__=='__main__':save(atlas(66))

