from gate67 import *
def bank67(p):
 z=p.z;by=defaultdict(list)
 for r in z['exclusions']:
  if 'role66'in r:by[r['site66']].append(r)
 w,h=2680,2100;real=observed()
 s=page(w,'67 / 09','A path on the low side, trees on the bank','Red strokes show only the retaining face. A pale path runs along its foot. Trees hold the ground above. Garden plots face housing. Work yards face workshops. All windows span 360 m.')
 dd={'inspection path and trees':'#60946c','grass bank':'#b3ca77','lift forecourt':'#e7b752','inspection walk':'#b193bf','filter trench':'#50969f','allotments':'#328553','tool yard':'#96382c','delivery yard':'#a38967','field path':'#dbc69c','tree buffer':'#1c533a'}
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
 s+=key(46,1970,dd,265)
 finish('banks',w,h,s,'Rail geometry compared at one scale. The real maps do not establish wall heights. Width of foot strip 3.5 m.',out)
def passes(p):
 w,h=2930,2070;s=page(w,'67 / 10','Ten landmark views and five places to rest','Each number is a street stop on the player map. Lines run from the side landing to visible ground or a roof. A high bank needs a stair or lift. Bearings clockwise from north.')
 for i,r in enumerate(p.z['lookouts66']):
  x=46+569*(i%5);y=218+605*(i//5);a,b=r['start'],r['end'];b=np.add(a,[.0001,.0001])if r.get('rest')else b;l=L([a,b]);f=Frame(x,y+55,541,357,*pt(l.centroid),max(.37,*np.abs(np.subtract(a,b))*[1.2,1.78]))
  v=(window(p,f,False) if l.length<1.1 else p.land(f)+p.street(f,minor=False))+line(f,l,6,snow)+line(f,l,3,red)+badge(*f.pos(*a),i+1,17,ink)+circle(*f.pos(*b),7,red)
  s+=label(x,y+22,f"{i+1:02}    {r['name']}",23,ink,1)+f.border(v)+scale(f,500 if f.p<350 else 50)
  s+=label(x,y+457,f"Street {r['road']}   /   {r['target']}   /   {str(r['bearing'])+'°' if not r.get('rest')else 'no view'}",22,teal,1)+label(x,y+496,('Keep a seat and charging point' if r.get('rest') else f"{r['metres']:,} m    ·    rise to landing {r['landingRise']:.1f} m"),21)
 finish('pass',w,h,s,'A terrain reading with roofs, crossings and wall. The target is an actual building crest. Canopy visibility remains unknown.',out)
def local(p):
 w,h=2860,2030;z=p.z;t=z['player66'];s=page(w,'67 / 10','Three places to live, three ways to work nearby','Monthly rent and purchase bands in game credits. Area sums the named private rooms. Storage counts equipment slots. The measured windows are on the next sheet.')
 for i,a in enumerate(t['homes']):
  x=46+i*925;y=246;f=Frame(x,291,888,470,*p.at[a['id']],.33);v=fill(p,f)
  v+=f.geom(p.fp[a['id']],yellow,ink,2)+badge(*f.pos(*p.doors[a['id']]),'ABC'[i],17,red)
  s+=label(x,y,'ABC'[i]+'   '+a['name']+'    /    '+a['tier'],32,ink,1)+f.border(v)+scale(f,50)
  for j,text in enumerate([f"{a['area']} m²    ·    floor {a['level']}    ·    {a['quality']}",'Rent %d–%d     /     buy %d–%d'%tuple(a['rent']+a['buy']),f"{a['storage']} slots   /   {a['charging']}   /   {a['signal']}",f"Food  {a['food']} m     •     Nearby work    {a['jobs'][0][0]}"]):s+=label(x,816+43*j,text,23,teal if j==1 else ink,j==1)
  r=t['routes'][[1,4,2][i]];l=G(r['line']);u,v0,V,U=l.bounds;f=Frame(x,1130,888,409,(u+V)/2,(v0+U)/2,max(.14,(V-u)*1.2,(U-v0)*2.62))
  v=window(p,f,False)+f.geom(G(r['carriageway']),'#69757d')+f.geom(G(r['paving']),yellow)+f.geom(G(r['gallery']),rail)+line(f,l,9,snow)+line(f,l,5,red)
  for j,q in enumerate(r['finds']):v+=badge(*f.pos(*q['xy']),j+1,15,ink)
  s+=label(x,1080,['01   Supper to the studio','02   Under street 82','03   From Sky flat to the bank'][i],29,ink,1)+f.border(v)+scale(f,50)
  for j,q in enumerate(r['finds']):s+=label(x,1581+31*j,str(j+1)+'     '+str(q['at'])+' m     '+q['proposal'],22,ink)
  s+=label(x,1918,f"{r['lengthM']} m   /   {r['seconds']} s including {r['wait']} s waiting   /   {r['vertical']} m climb",21,teal,1)
 finish('homes',w,h,s,'Lower panels are independent routes. Red marks a proposed stop at a measured address. See routes and room records in player.json.',out)
def fire(p):
 w,h=2880,2130;s=page(w,'67 / 09','Two services outside the wall','The north gate has room for three engine doors and a clear apron. Food arrives from the east. Both sites take land at the field edge. The wall, main routes and existing shops stay in place.')
 z=p.z;ff=z['functions66'];d=observed()['D7'];f=Frame(46,235,1250,1250,-4.24,3.12,1.21);v=fill(p,f)
 for i,q in enumerate(z['gateSites67']):v+=badge(*f.pos(*p.at[q['id']]),i+1,21,red)
 s+=f.border(v)+scale(f,100)
 for i,q in enumerate(z['gateSites67']):
  y=238+i*647;g=p.fp[q['id']];r=next(g for k,h0,t,g in d['features']if k==q['source'])
  for j,u in enumerate([g,r]):
   x=1344+754*j;f=Frame(x,y+37,719,492,*pt(u.centroid),.155)
   if j:title='Nördlingen   /   %.0f m² roof'%(u.area*1e6);v=osm(f,d)
   else:
    title=str(i+1)+'    '+p.rows[q['id']]['name']+'   /   %.0f m²'%(g.area*1e6);v=window(p,f,False)+f.geom(G(q['yard']),field,mut,1)+line(f,G(q['access']),4,ink)
   v+=f.geom(u,red,ink,2)
   if not j:v+=line(f,vec(q['bays']),9,yellow)
   s+=label(x,y+7,title,25,ink,1)+f.border(v)+scale(f,20)
  s+=label(1344,y+572,f"{q['distanceM']} m from the wall     /     street {q['road']}    /    {q['fieldM2']:,} m² of field transferred    /    OSM {q['source']}",22,mut)
 for i,m in enumerate(['Dense city','Whole region','Walled market']):
  x=46+i*922;y=1584;r=json.load(open(out/'gate-audit.json'))['service'][0];key=['city','region','old'][i];v=r['after'][key];prev=r['before'][key]['servedPct']if i!=2 else 0
  s+=label(x,y,m,31,ink,1)+label(x,y+60,f"Within 1,500 m    /    {prev:.1f}% to {v['servedPct']:.1f}%",26,teal,1)+label(x,y+106,f"Longest route   {v['max']:,} m",22)
  s+=paragraph(x,y+179,['Crews in North Steps and Garden Town also cover the northern approaches. Reservoir still has two thirds of its residents beyond 1.5 km.','The most distant house in Farm 26 relies on the Exchange crew. North Halt uses Wool, Garden Town and Old Town. Long rural trips remain a weakness.','All residents can reach both new services. The volunteers also cover Pines, where the longest approach is 2,059 m.'][i],57,23,34)
 finish('reach',w,h,s,'Same-scale pairs span 155 m. Access measured by street distance, including foot connections. No measured emergency drive times.',out)
if __name__=='__main__':
 p=atlas(67);attach(p);bank67(p);passes(p);local(p);fire(p)

