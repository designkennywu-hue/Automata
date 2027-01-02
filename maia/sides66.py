from sort66 import *
def more():
 rows=[];r=observed()
 for k,id in [('D2',9224235),('D7',25280103)]:
  g=next(g for i,h,t,g in r[k]['features']if i==id)
  rows.append((r[k]['name'],f'[Rail bridge](https://www.openstreetmap.org/way/{id})',f'{g.length*1000:.1f} m mapped rail segment. The panels compare 360 m. Wall height unknown.','Railway strip','Reserve the inspection edge separately from the back gardens.'))
 for a,k,t,n,m,y in read('tagged'):
  if k in ['T3','I4']:
   lon,lat=r[k]['pos'];rows.append((t,f'[OSM](https://www.openstreetmap.org/#map=16/{lat}/{lon})',f'{n} centres within 1 km². {100*a:.1f}% classified. {m} retail or commercial.','Function mix','Report both shares and untyped stock.'))
 refs('B66 · Two railway edges and two districts',rows)
def banks2(p):
 z=p.z;held=[e for e in z['exclusions']if e['use']=='rail headwall'];by=defaultdict(list);track=sh.STRtree(p.rail);wall=[]
 old=np.array(loadplan(63)['front'])
 for e in held:
  n=e['site66'];b=G(e['geometry']);r=z['crossings64'][n];tr=p.rail[r['track']];u=b.representative_point();l=L([u,nearest_points(u,tr)[1]])
  barrier=p.stree.query(l,predicate='crosses')
  role=e['role66'];e['separatedBy']=barrier.tolist()
  if role=='anchored wall':
   j=int(old[e['title'],2]);g=p.st[j];d=b.distance(g)
   # Only the cut at this address can justify a wall away from the railway.
   lip=g.buffer(d+.0035,quad_segs=6);cut=lip.boundary.intersection(b)
   if not len(barrier) and cut.length>.002:
    e.update(wall66=geo(cut),front66=geo(lip.intersection(b)),back66=geo(b.difference(lip)),role66='inspection path and trees',heightM=round(e['deltaM'],1));wall.append(e)
   else:e['role66']='street rain garden'
  by[n].append(e)
 with open(out/'banks.csv','w')as file:
  w=csv.writer(file);w.writerow(['site','street','titles','uses','wall segments','height min / max m'])
  for n,items in sorted(by.items(),key=lambda x:-len(x[1])):
   heights=[e['heightM']for e in items if 'wall66'in e];w.writerow([n,z['crossings64'][n]['street'],len(items),dict(Counter(e['role66']for e in items)),len(heights),[min(heights),max(heights)]if heights else ''])
 write(out/'banks.json',[{k:v for k,v in e.items()if k not in ['face','geometry']}for e in held]);print('walls',len(wall),Counter(e['role66']for e in by[38]),Counter(e['role66']for e in by[33]))
 w,h=2680,2100;real=observed()
 s=page(w,'66 / 09','A path on the low side, trees on the bank','Red strokes show only the retaining face. A pale path runs along its foot. Trees hold the ground above. The other side of the street drains separately. All windows span 360 m.')
 dd={'inspection path and trees':'#60946c','grass bank':'#b3ca77','lift forecourt':'#e7b752','inspection walk':'#b193bf','filter trench':'#50969f','street rain garden':'#78bdb0'}
 for i,(n,k,center)in enumerate([(38,'D7',[.595,.19873]),(33,'D2',[-.48735,-.00658])]):
  y=238+i*848;r=z['crossings64'][n];a=by[n];b=uni([G(e['geometry'])for e in a])
  for j,pt0 in enumerate([r['xy'],center]):
   x=46+1072*j;f=Frame(x,y+40,1046,734,*pt0,.36)
   if j:v=osm(f,real[k]);title=real[k]['name']+'    /    mapped railway edge'
   else:
    title=f"Street {r['street']}   /   {len(a)} plots   /   {r['role']} passage";v=window(p,f,False)
    for e in a:
     g=G(e['geometry']);v+=f.geom(g,dd[e['role66']],snow,.95)
     if 'wall66'in e:v+=f.geom(G(e['front66']),'#f6e1bb')+line(f,G(e['wall66']),4,red)
    if r['role']=='foot':v+=line(f,G(r['line']),10,ink)
    for j0,e in enumerate([e for e in a if 'wall66'in e]):
     u=G(e['wall66']).centroid
     if j0%4==0 and B(*f.b).contains(u):v+=badge(*f.pos(*pt(u)),str(e['heightM']),19,red)
   s+=label(x,y,title,25,ink,1)+f.border(v)+scale(f,50)
  x=2200;ht=[e['heightM']for e in a if 'wall66'in e];s+=label(x,y+82,'Retaining faces',26,teal,1)+label(x,y+138,f"{len(ht)} runs   /   "+(f"{min(ht)} to {max(ht)} m"if ht else 'none'),24)
  s+=paragraph(x,y+213,'Red discs give selected heights in metres. Each value is the level change at the gate. The detailed line and height for every face are in banks.json.',35,21,30)
  for b0,(nm,val)in enumerate(Counter(e['role66']for e in a).items()):s+=label(x,y+473+40*b0,f'{val}    {nm}',21,ink,1)
 s+=key(46,1970,dd,421)
 finish('banks',w,h,s,'Rail geometry compared at one scale. The real maps do not establish wall heights. Width of foot strip 3.5 m.',out)
def compare(p):
 z=p.z;ff=z['functions66'];w,h=2640,2120
 s=page(w,'66 / 09','Which doors really sell something?','Orange marks retail or commercial roofs and tagged shops. Blue marks housing and other known uses. Grey stays unknown. Each window spans 1 km. Roof centres inside the frame are counted.')
 d=observed();dd=[]
 for i,(k,b)in enumerate([('T3',1),('I4',5)]):
  y=228+874*i
  for j in range(2):
   x=45+j*868;f=Frame(x,y+45,826,826,*(p.centres[b]['focus']if not j else [0,0]),1);u=B(*f.b)
   if j:
    v=osm(f,d[k],False);items=[(g,1 if t.get('building')in ['commercial','retail','supermarket','kiosk','department_store','mall']or bool(t.get('shop'))else 2 if t.get('building')in [None,'yes','roof']else 0)for ii,kind,t,g in d[k]['features']if kind=='roof'and g.is_valid and u.contains(g.centroid)];title=d[k]['name']
   else:
    v=p.land(f)+p.street(f);items=[(p.fp[ii],int(ff[ii]['group']==1))for ii in p.ft.query(u)if u.contains(P(p.at[ii]))];title=p.names[b]
   for code,c in enumerate(['#6f9099','#d7782a','#c7c8be']):v+=f.geom([g for g,t in items if t==code],c,snow,.46)
   s+=label(x,y+17,title,26,ink,1)+f.border(v)+scale(f,100);ct=Counter(t for g,t in items);n=len(items);dd.append(dict(place=title,total=n,retail=ct[1],unknown=ct[2]))
   y0=y+110+j*252;s+=label(1810,y0,title,29,ink,1)+label(1810,y0+61,f"{ct[1]} of {n:,}    /    {100*ct[1]/n:.1f}% commercial",27,teal,1)+label(1810,y0+106,f"{ct[2]} unknown    /    {100*ct[2]/n:.1f}%",22,mut)
  s+=paragraph(1810,y+634,['A covered stall need not be a whole shop building. Count the roof only once. A craft room or a desk at home does not make a retail address.','Shops stay at corners and near the district centre. The household share is modelled. Corsico can still hide businesses under a residential tag.'][i],55,23,34)
 s+=label(48,2032,f"Region     /     {sum(r['group']==1 for r in ff):,} sales or mixed roofs   •   {z['services66']['population']:,} estimated residents",22,ink,1)
 finish('districts',w,h,s,'OSM roof tags and shop tags. A business count is not available.',out);write(out/'districts.json',dd);print(dd)
if __name__=='__main__':
 more();p=atlas(66);banks2(p);compare(p);storeplan(p.z,66)

