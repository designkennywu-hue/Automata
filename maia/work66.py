from land66 import *
colors=['#497f81','#df893a','#294a6d','#754f62','#b34543','#777d35','#7446a0','#bcc4c0']
leg=['Home','Shop or mixed','Office','Work','Lodging','Farm','Public','Unknown']
crops={'market garden':'#bdd28c','orchard':'#91b787','barley':'#f1daa2','wheat':'#e7bf72','hay':'#b7c49c','ditch grass':'#7bb8ac','verge':'#e6e6cb'}
def key(x,y,dd,step):
 return ''.join(box(x+i*step,y-17,20,19,c)+label(x+i*step+29,y,t,18,ink,1)for i,(t,c)in enumerate(dd.items()))
def fill(p,f,fields=False):
 ids=p.ft.query(B(*f.b));v=p.land(f)
 if fields:
  ar=vec(p.z['plantable']);names=np.array([r['use']for r in p.z['fieldUse66']])
  for nm,c in crops.items():v+=f.geom(pick(ar[names==nm],f),c,'#f7f2df',.38)
 v+=p.street(f)
 code=np.array([p.z['functions66'][j]['group']for j in ids])
 for k,c in enumerate(colors):v+=f.geom(p.fp[ids[code==k]],c,snow,.46 if f.p>500 else .09)
 return v
def maps(p):
 w=3030;h=2710;s=page(w,'66 / 09','Where Maia works and lives','Ground floor and cultivated land   /   Homes above shops appear in orange. The circles show neighbourhood services. Each purple ring marks one campus.')
 f=Frame(46,207,2350,2350,0,0,12);v=fill(p,f,True);z=p.z
 tags={'Primary school':'#622899','Clinic':'#b13b30','Supermarket':'#0b5053','Fire station':'#fdad35','Police':ink}
 for r in z['functions66']:
  if r['ground'] in tags:v+=circle(*f.pos(*r['entry']),8,tags[r['ground']],snow,2)
 for nm in set(r['site']for r in z['special65'])-{'landmark'}:
  xx=np.mean([p.at[i]for i,r in enumerate(p.rows)if r.get('site')==nm],axis=0);x,y=f.pos(*xx);v+=circle(x,y,28,'none',rail,4)+box(x+31,y-14,104,28,snow)+label(x+36,y+6,nm,18,rail,1)
 s+=f.border(v)+scale(f,1000)+key(55,2610,crops,300)
 x=2450;summary=z['services66']
 for i,(nm,c) in enumerate(zip(leg,colors)):
  if i==7:break
  n=sum(q['group']==i for q in z['functions66']);y=265+54*i;s+=box(x,y-23,27,26,c)+label(x+46,y,nm,24,ink,1)+label(w-66,y,f'{n:,}',24,mut,0,'end')
 s+=label(x,742,'People within reach',32,ink,1)+paragraph(x,790,'Estimated from floor area and households. Distance follows the streets from each front door.',36,23,32)
 for i,(nm,c) in enumerate(tags.items()):
  r=next(t for t in summary['coverage']if t['use']==nm);y=959+i*166
  s+=circle(x+12,y-10,11,c)+label(x+37,y,f"{r['buildings']}   {nm}",24,ink,1)+label(x,y+44,f"Within {r['target']:,} m     /     dense city",23,mut)+box(x,y+67,350,13,'#e1dfd9')+box(x,y+67,3.5*r['city']['servedPct'],13,c)+label(x+380,y+82,f"{r['city']['servedPct']:.1f}%",23,ink,1)
 for i,(n,t)in enumerate([(summary['population'],'estimated residents'),(summary['households'],'households'),(len(p.rows),'buildings'),(4553,'field records with land'),(176,'transport reservations')]):
  y=1884+i*119;s+=label(x,y,f'{n:,}',39,teal,1)+label(x,y+35,t,22,mut)
 finish('functions',w,h,s,'Every shell and field carries a use in plan-66. Building index starts at zero.',out)
def district(p):
 w=2450;h=1870;s=page(w,'66 / 09','West Mill and Itabashi     /     One kilometre each','Itabashi keeps many small homes behind its main streets. West Mill gives more land to production. Grey roofs have no reliable use tag.')
 d=observed()['J3'];comp=[];xy=p.centres[4]['focus']
 for j,title in enumerate(['01    West Mill     /     Maia','02    Itabashi     /     Tokyo']):
  x=46+1196*j;f=Frame(x,259,1160,1160,*(xy if not j else [0,0]),1);s+=label(x,227,title,28,ink,1)
  if not j:
   v=fill(p,f);ids=p.ft.query(B(*f.b),predicate='intersects');u=p.fp[ids];cod=np.array([p.z['functions66'][i]['group']for i in ids])
  else:
   v=osm(f,d,False);lookup={a:i for i,h in enumerate(['house apartments residential detached terrace semidetached_house','retail commercial supermarket','office bank','industrial warehouse','hotel','barn greenhouse','public government train_station school college university hospital church'])for a in h.split()}
   items=[(g,lookup.get(t.get('building'),7))for i,k,t,g in d['features']if k=='roof'and g.is_valid and g.intersects(B(*f.b))]
   u=np.array([q[0]for q in items]);cod=np.array([q[1]for q in items])
   for k,c in enumerate(colors):v+=f.geom(u[cod==k],c,snow,.48)
  a=sh.area(sh.intersection(u,B(*f.b)));total=sum(a);cnt=[sum(a[cod==k])/total*100 for k in range(8)];comp.append(dict(name=title,count=len(u),cover=total*100,mix=cnt))
  s+=f.border(v)+scale(f,100)+label(x,1475,f'{len(u):,} roof outlines    /    {100*total:.1f}% summed coverage    /    {cnt[7]:.1f}% of roof area unknown',24,ink,1)
  xa=x
  for c,k in zip(colors,cnt):
   s+=box(xa,1508,k*11.6,45,c);xa+=k*11.6
  s+=label(x,1600,'Home %.1f%%      Shops %.1f%%      Office %.1f%%      Work %.1f%%      Public %.1f%%'%(cnt[0],cnt[1],cnt[2],cnt[3],cnt[6]),21)
 pop=p.z['services66']['population'];n=p.z['services66']['counts']['Primary school']
 s+=key(46,1694,dict(zip(leg,colors)),281)+label(46,1764,f'Itabashi ward    /    578,914 people per 52 primary schools   ≈   11,133 each.      Maia    /    {pop:,} estimated residents per {n} schools   ≈   {pop/n:,.0f} each.',22,mut)
 finish('mill',w,h,s,'OSM building tags only. Outlines clipped to 1 km². Ward figures and dates in references.md.',out);write(out/'mill.json',comp)
def banks(p):
 w,h=2450,1780;s=page(w,'66 / 09','Street 82     /     The railway bank becomes a walk','The rails stay high. The street ends twice. Two lifts reach a gallery under the track. Only the low ledge beside the track takes a maintenance path.')
 z=p.z;r=z['crossings64'][38];dd={'anchored wall':'#9a493a','grass bank':'#9bb15e','lift forecourt':'#fecf5c','inspection walk':'#9665a4','filter trench':'#349f9c'}
 held=[e for e in z['exclusions']if e.get('site66')==38];g=uni([G(e['geometry'])for e in held]);x,y,X,Y=g.bounds
 f=Frame(46,200,2358,626,(x+X)/2,(y+Y)/2,max(.65,(X-x)*1.15,(Y-y)*4.65));v=window(p,f,False)
 for e in held:v+=f.geom(G(e['geometry']),dd[e['role66']],snow,.97)
 v+=line(f,G(r['line']),12,ink)+line(f,G(r['line']),5,snow)
 for i,e in enumerate(r['ends']):v+=badge(*f.pos(*e['xy']),i+1,19,red)
 s+=f.border(v)+scale(f,50)+key(46,881,dd,427)
 for i,q in enumerate(json.load(open(out/'banks.json'))[:3]):
  x=46+796*i;a=z['crossings64'][q['site']];s+=label(x,961,f"Street {q['street']}     /     {q['count']} plots    ·    {q['m2']:,} m²",26,ink,1)
  f=Frame(x,993,760,432,*a['xy'],.25);v=window(p,f,False)
  for e in z['exclusions']:
   if e.get('site66')==q['site']:v+=f.geom(G(e['geometry']),dd[e['role66']],snow,1)
  if a['role']=='foot':
   v+=line(f,G(a['line']),11,ink)
   for j,e in enumerate(a['ends']):v+=badge(*f.pos(*e['xy']),j+1,20,red)
  s+=f.border(v)+scale(f,50)+label(x,1479,f"Track {a['track']+1}   /   {a['role']}   /   {a['clearM']:.2f} m clear",23,teal,1)
  s+=paragraph(x,1524,['Keep low planting off the lift landings. Cut the steepest faces back behind a retaining wall. The shallow end takes runoff.','Keep both vehicle lanes. Place the inspection walk beside the bridge. Bank the softer slopes beyond the headwall.','Keep the drive open. Give the maintenance team a path behind the wall. The grass terrace follows the outer curve.'][i],62,21,30)
 finish('banks',w,h,s,'The three largest losses. See banks.csv for all 27 crossings and banks.json for title numbers. Engineering still needs checking.',out)
def sheds(p):
 w,h=2360,1110;s=page(w,'66 / 09','Bale storage     /     A full wagon bay','The same 90 m window each time. The first is a Maia field barn near the median. The other three are agricultural buildings mapped from above.')
 r=observed();cand=[j for j,e in enumerate(p.rows)if e['type']==23];j=cand[np.argmin(np.linalg.norm(dims(p.fp[cand])-[14,24],axis=1))]
 for i,b in enumerate([dict(place='Maia',span=dims(p.fp[[j]])[0],geometry=geo(p.fp[j]),way=j),*p.z['barns66']]):
  x=46+i*575;g=G(b['geometry']);f=Frame(x,271,545,545,*pt(g.centroid),.09)
  if i: v=osm(f,next(a for a in r.values()if any(u==b['way']and k=='roof'for u,k,t,l in a['features'])))
  else:v=window(p,f,False)
  s+=label(x,233,b['place'],26,ink,1)+f.border(v+f.geom(g,red,ink,1.3))+scale(f,10)+label(x,876,'%.1f × %.1f m'%tuple(b['span']),30,teal,1)+label(x,924,('OSM way  'if i else 'Building  ')+str(b['way']),21,mut)
 finish('barns',w,h,s,'Envelope dimensions. Agricultural use tags do not verify the inside layout.',out)
if __name__=='__main__':
 p=atlas(66);banks(p);sheds(p);district(p);maps(p)

