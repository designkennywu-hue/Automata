from build65 import *
from collections import defaultdict
def atlas(n=65):
 p=survey(n);p.rows=p.z['shells']+p.z['special65'];p.fp=vec([r['geometry']for r in p.rows]);p.ft=sh.STRtree(p.fp);p.id={r['id']:i for i,r in enumerate(p.z['shells'])};p.lot={j:i for i,j in enumerate(p.z['titleIDs'])}
 p.ht=np.array([e['height']for e in p.rows]);p.at=sh.get_coordinates(sh.centroid(p.fp));p.limit=len(p.z['shells']);p.rr=vec([r['geometry']for r in p.z['rear']]);p.rt=sh.STRtree(p.rr);p.lt=sh.STRtree(p.v)
 return p
def dims(gs):
 w=sh.get_coordinates(sh.oriented_envelope(gs)).reshape(len(gs),5,2);return np.sort(np.linalg.norm(np.diff(w[:,:3],axis=1),axis=2)*1000,axis=1)
def window(p,f,ridges=True):
 near=p.ft.query(B(*f.b));s=p.land(f)+p.street(f)
 if f.p>600:
  s+=f.geom(p.rr[p.rt.query(B(*f.b))],'#c5d8aa','#a5bb92',.56)+f.geom(p.v[p.lt.query(B(*f.b))],'#fff9e9','#cbc3ae',.73)
 for lo,hi,c in [(0,8,'#89a799'),(8,15,'#577c78'),(15,25,'#345972'),(25,55,'#23394f'),(55,500,'#ad5237')]:
  ids=near[(p.ht[near]>lo)&(p.ht[near]<=hi)]
  s+=f.geom(p.fp[ids],c,snow,.6 if f.p>600 else .13)
 if f.p>700 and ridges:
  for j in near:
   r=p.rows[j];a=r['angle'];dx=np.array([np.cos(a),np.sin(a)]);g=p.fp[j];pt0=pt(g.representative_point());ll=g.intersection(L([pt0-dx*.015,pt0+dx*.015]))
   if r['type']not in (1,13,19,28,30,32):s+=line(f,ll,1.25,'#bbd0bd')
   if f.p>1400:s+=circle(*f.pos(*r['door']),2.8,yellow,ink,.45)
 if p.wall.intersects(B(*f.b)):
  for k,c in [('walk',yellow),('orchard','#88aa65')]:s+=f.geom(G(p.z['wallPlan'][k]),c)
  s+=line(f,G(p.z['wallPlan']['axis']),max(3,.002*f.p),red)
 return s
def list65(p):
 ids=defaultdict(list);v=dims(p.fp);table=defaultdict(list)
 for i,e in enumerate(p.z['shells']):ids[e['district'],e['type']].append(i)
 for k in p.centres:
  for t in p.z['mix65'][str(k)]:
   a=np.array(ids[k,t]);assert len(a)
   md=np.median(v[a],0)
   score=np.linalg.norm(v[a]-md,axis=1)+.35*abs(p.ht[a]-np.median(p.ht[a]))
   j=int(a[score.argmin()])
   table[k].append(dict(type=t,count=len(a),index=j,short=q3(v[a,0]),long=q3(v[a,1]),heights=q3(p.ht[a]),minmax=[p.ht[a].min(),p.ht[a].max()],floors=q3([p.rows[i]['floors']for i in a])))
 write(out/'samples.json',table)
 return table
def samples(p,table):
 for j in range(25):
  w=3710;h=2640;s=page(w,'65     /     ROOF REGISTER    '+str(j+1).zfill(2),'Four places, four families of buildings','Pairs show the selected Maia building in teal beside the real footprint in grey at one scale. Yellow is the entrance, white the roof direction. Size and height triples show the 10th, 50th and 90th percentiles in metres.')
  for i,k in enumerate(list(table)[4*j:4*j+4]):
   y=246+i*576;s+=label(44,y,p.names[k],32,ink,1)+paragraph(44,y+53,p.centres[k]['origin'],28,21,29,mut)
   ctr=p.centres[k]['focus'];f=Frame(48,y+192,305,247,*ctr,.24)
   s+=f.border(window(p,f,False))+scale(f,50)
   for m,b in enumerate(table[k]):
    x=422+652*m;r=p.rows[b['index']];typ=types[b['type']];id=b['index'];g=p.fp[id];e=(p.z['oldTypes65'].get(str(b['type']),typ['examples'])if k==112 else typ['examples'])[0];q=G(e['shape']);span=max(.044,.00165*max(e['span'][1],b['long'][2]))
    s+=label(x,y,str(b['type']).zfill(2)+'   '+typ['name'],26,teal,1)+label(x+590,y,str(b['count'])+' built',21,mut,0,'end')
    for n,obj in enumerate([g,q]):
     f=Frame(x+n*302,y+24,287,226,*pt(obj.centroid),span);body=box(f.x,f.y,f.w,f.h,'#f0eddf')+f.geom(obj,teal if n==0 else '#727f8c')
     if n==0:
      a=r['angle'];dx=np.array([np.cos(a),np.sin(a)])*.05;u=pt(g.representative_point())
      body+=line(f,L([u-dx,u+dx]).intersection(g),2,snow)+circle(*f.pos(*r['door']),6,yellow,ink,.9)
     s+=f.border(body)+scale(f,10)
    s+=label(x,y+282,f"Title {r['id']}    /    {r['floors']} floors",21,ink,1)+label(x+302,y+282,f"{e['site']}   {e['span'][0]} × {e['span'][1]} m",21,ink,1)
    s+=label(x,y+327,'Short   '+show(b['short'])+'    •    long   '+show(b['long']),21,ink)+label(x,y+364,'Height   '+show(b['heights'])+f"    •    typical floor {typ['storey']} m",21,ink)+label(x,y+404,typ['entry']+'   /   '+typ['roof']+' roof   /   '+typ['plan'],21,mut)
   s+=stroke(45,y+490,w-45,y+490,'#b1b9ac',2)
  finish(f'families-{j+1:02}',w,h,s,'Local detail at left is 240 m wide. Each pair uses the same width. See types.json for both mapped references, floor counts and unknowns. Sizes use minimum rotated envelopes.',out)
def books(p):
 for j in range(3):
  w=3520;h=2630;s=page(w,'65   /   MEASURED SOURCES','Real floor plates and their heights    /    '+str(j+1),'Both examples in a row share a scale. Dashes mean the source gives no measurement. Where both figures exist, the section divides total height by floors. It is an estimate of the gross floor interval.')
  for k in range(11*j,11*j+11):
   typ=types[k];y=212+(k%11)*207;s+=label(45,y+39,str(k).zfill(2)+'  '+typ['name'],28,ink,1)+label(45,y+85,typ['entry']+'  /  '+typ['roof'],21,teal)+label(45,y+129,f"Design floor   {typ['storey']} m",21,mut)
   span=max(max(e['span']) for e in typ['examples'])*1.15
   for m,e in enumerate(typ['examples']):
    x=510+m*1465;g=G(e['shape']);f=Frame(x,y,182,182,*pt(g.centroid),span/1000);s+=f.border(f.geom(g,ink))
    a,b=e['span'];h0=e['height'];n=e['levels']
    s+=label(x+220,y+38,f"{e['place'][:32]}   /   {e['id']}",25,teal,1)+label(x+220,y+87,f"{a} × {b} m     •     {e['area']} m²     •     {e['use']}     •     roof {e['roof']}",23,ink)+label(x+220,y+141,f"{h0 or '—'} m     /     {n or '—'} floors     /     {e['perFloor'] or '—'} m gross",23,mut)
    if h0:
     k1=min(165/h0,252/a);u0=x+1127;v0=y+172
     s+=box(u0,v0-h0*k1,a*k1,h0*k1,'#87aca1',teal,2)
     if n:
      for l in range(1,int(n)):s+=stroke(u0,v0-h0*k1*l/n,u0+a*k1,v0-h0*k1*l/n,snow,1.5)
   s+=stroke(46,y+194,w-44,y+194,'#c7c9bd',1)
  finish(f'sources-{j+1}',w,h,s,'Building tags and mapped outlines only. Section scales vary. Door position, structure and internal arrangement are unverified. See the references register for individual way links.',out)
if __name__=='__main__':
 p=atlas();table=list65(p);books(p);samples(p,table)
