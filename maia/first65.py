from designed64 import *
import reclaim64 as prev
out=folder(65)
refs('B65 · Parapet and passage',[('Nördlingen','[City museum](https://www.noerdlingen.de/fileadmin/noerdlingen/prospekte/pdf/2024_Ortsprospekt_EN_ES-1.pdf), [BLfD](https://www.blfd.bayern.de/mam/information_und_service/publikationen/denkmalpflege_informationen_172.pdf)','2,632 m accessible wall walk, covered gallery. Height unknown.','Old Town','8 m total proposed, walk at 5 m. See D7 for plan.'),('Kiln yards','[Dianaplatz and Itabashi](../../chunk/shots/maia/B64/spacing.png)','Use B64 rail spacing and photo 39.10 for setting.','104 and 74','Keep track level, connect lower doors directly.')])
for e in z['crossings64']:
 if e['role']=='foot':
  for a in e['ends']:a['turn']=geo(P(a['xy']).buffer(.009))
  if e['street']in (104,74):
   a,b=e['ends'];e['slope']=100*(b['level']-a['level'])/((b['at']-a['at'])*1000)
   e['gallery']=np.interp(e['km'],[a['at'],b['at']],[a['level'],b['level']])
   e['clearM']=e['rail']-1.8-e['gallery']
   for t in e['ends']:t['lift']=0
   print(e['street'],e['slope'],e['clearM']);assert abs(e['slope'])<5 and e['clearM']>3.3
prev.rev['details']=z['crossings64']
write(out/'passages.json',z['crossings64'])
def coalesce():
 raw=z['edges64'];v=vec([e['line']for e in raw]);t=sh.STRtree(v)
 heads={i:[i]for i,r in enumerate(raw)if r['m']>=10}
 for i,e in enumerate(raw):
  if i in heads:continue
  cand=[j for j in t.query(v[i],predicate='dwithin',distance=.09)if j in heads and set(raw[j]['pair'])&set(e['pair'])-{-1}]
  if not cand:cand=[j for j in heads if e['pair'][0]in raw[j]['pair']]
  j=min(cand,key=lambda j:v[i].distance(v[j])+.006*(raw[j]['type']!=e['type'])+.002*(raw[j]['pair']!=e['pair']))
  heads[j].append(i)
 def reason(e):
  i,j=e['pair'];k=e['type'];near=p.st[e['nearest']];d=P(e['xy']).distance(near)*1000
  a=p.names[i];b=p.names[j]if j>=0 else k
  how={'rail':'plant the fence and set entrances back','motorway':'berm facing traffic, doors behind','wall':'carry the gallery over openings','river':'step up from a dry towpath','wood':'keep a fire strip outside the yards','field':'drain the last gardens into a ditch','open':'leave a grass verge','court':'open a rear path','block':'carry the corner round' }[k]
  if j>=0:
   lo,hi=sorted([i,j],key=lambda n:height[n]);tight,wide=sorted([i,j],key=lambda n:med[n])
   how+=f'. Pull {p.names[hi]} upper floors back towards {height[lo]} m on {p.names[lo]} side'if height[i]!=height[j]else f'. Continue the {height[i]} m eaves'
   how+=f'. Divide the {p.names[wide]} face into bays facing {int(med[tight])} m² lots'if med[wide]>med[tight]*1.35 else '. Continue similar bays'
  return f'{a} / {b} · {how}. '+(f'Face street {e["nearest"]} across {d:.0f} m.'if d<22 else f'Keep service access from street {e["nearest"]} behind.')
 result=[]
 for i,group in heads.items():
  a=dict(raw[i]);a.update(m=sum(raw[l]['m']for l in group),line=geo(sh.line_merge(sh.union_all(v[group]))),rule=reason(a),parts=group)
  if len(group)>1:a['returns']=[dict(index=l,rule=reason(raw[l]))for l in group[1:]]
  result.append(a)
 z['edges64']=result;write(out/'edges.json',result);print(len(result),min(e['m'] for e in result))
coalesce()
rev=prev.rev
now=prev.now

def local():
 w,h=3290,2780;s=page(w,'65    /    LOCAL ROUTES','Eleven passages under the tracks','White circles are the full 18 m turning heads. Purple dots mark lifts. Streets 104 and 74 go straight through on a slope. Gold marks returned plots.')
 for j,n in enumerate(rev['foot']+[24]):
  r=rev['details'][n];x=49+(j%4)*808;y=280+j//4*819
  f=Frame(x,y,774,650,*r['xy'],.28);b=now(f)+f.geom(pick(v[rev['restored']],f),'#f4c45c','#b48b2a',1)
  if j<11:
   b+=line(f,G(r['line']),14,teal)
   for e in r['ends']:b+=circle(*f.pos(*e['xy']),.009*f.p,snow,ink,3)+(circle(*f.pos(*e["xy"]),9,rail)if e["lift"]else "")
  else:b+=line(f,p.st[62],11,red)
  s+=label(x,y-21,f"{n}    /    street {r['street']}",26,ink,1)+f.border(b)+scale(f,50)
  s+=label(x,y+698,f"{r['clearM']:.1f} m clear    /    {str(round(r.get("slope",0),2))+"% direct" if "slope" in r else "lift pair" if j<11 else "car deck"}",22,mut)
 finish('local',w,h,s,'Bot paths are shown separately from the base street centrelines. The road register controls where the vehicle route ends.',out)
local()
brief=[
('37.44',30,16,6,3,'Podium court','Set the high face back behind a 30 m street wall. A 6 m strip opens to the low market shops.'),
('39.1',15,8,4,2,'Kiln aprons','A working apron faces a row of shallow houses. Open a gap for a cart between the two larger sheds.'),
('4.6',21,0,10,0,'Flood terrace','Keep a 10 m terrace on the dry side. The first roofs stop at 21 m before the high offices rise inland.'),
('39.10',17,13,7,4,'Rail garden','Walk down the Kiln side of the cut to the passage. At street 104 the rail deck clears the path by 5.58 m.'),
('20.7',5,0,5,0,'Farm gate','Step down to one-storey work sheds. Leave a 5 m planted margin between the sheds and the last field tracks.'),
('14.0',9,0,6,0,'Wall walk','Face low gables onto the inside walk. Keep a 6 m clearance to the wall and a second path outside it.'),
('0.5',38,23,5,4,'Station arcade','Pull the tall lobbies behind the arcade. The forecourt opens towards a lower line of hotel entrances.'),
('53.1',26,11,7,5,'Loading court','Carry the low warehouse eaves into a covered loading pocket. Pull towers back beyond the second row.'),
('680.8',18,8,4,6,'School forecourt','Keep a planted space at the quiet end. Let a second tier of rooms overlook the school garden.'),
('31.8',12,8,2,3,'Print passage','The low shop and house rows share a narrow back passage. Retreat the upper floors on the house side.')]
def plan(j,d):
 i,k=d['pair'];u=np.array(d['xy']);id,h,h1,r,r1,name,note=brief[j]
 g=G(d['line']);clip=P(u).buffer(.185);axis=g.intersection(clip)
 if j==3:
  u=np.array(z['crossings64'][3]['xy']);clip=P(u).buffer(.185)
  axis=sh.union_all([district[n].boundary.intersection(clip)for n in [i,k]]).intersection(p.rail[0].buffer(.018))
 elif k>=0:
  # actual shared block or both banks of an intervening public strip
  a=district[i].boundary.intersection(district[k].boundary).intersection(clip)
  if a.length>.05:axis=sh.line_merge(a)
 else:axis=district[i].boundary.intersection(clip)
 cand=lt.query(clip,predicate='intersects');cand=cand[np.isin(owner[cand],[i,k])]
 v0=lots[cand];side=owner[cand];dist=sh.distance(sh.point_on_surface(v0),axis)*1000
 R=[axis.buffer(w*.001).intersection(district[ii])for w,ii in [(r,i),(r1,k)]if w]
 keep=sh.union_all(R);hh=[];fp=[];idx=[]
 for g0,l0,dis,b in zip(v0,cand,dist,side):
  roof=g0.buffer(-.0016,join_style='mitre').difference(keep)
  if roof.area<.00002:continue
  hh0=h if b==i else h1
  high=height[b]
  hh.append(round(hh0+(high-hh0)*np.clip((dis-34)/91,0,1),1))
  fp.append(roof);idx.append(int(z['titleIDs'][l0]))
 fp=np.array(fp);hh=np.array(hh)
 # Use the section which catches actual frontage on both sides and the intervening feature.
 other=[p.water,sh.union_all(p.rail),sh.union_all(p.farm),p.wall.boundary][j-2]if j in [2,3,4,5]else None
 def score(a):
  vec0=np.array([np.cos(a),np.sin(a)]);l=L([u-.165*vec0,u+.165*vec0]);at=sh.intersects(fp,l)
  n0=[sum(ids[np.array(idx)[at]]==s)for s in (i,k)]
  return 15*min(n0)+sum(n0)+int(other is not None and l.intersects(other))*28,l
 _,cut=max([score(t)for t in np.arange(0,np.pi,.08)],key=lambda r:r[0])
 if j==3:
  t=z['crossings64'][3];unit=np.subtract(t['ends'][1]['xy'],t['ends'][0]['xy']);unit/=np.linalg.norm(unit)
  cut=L([u-unit*.165,u+unit*.165])
 if j==5:
  g=p.wall.boundary;off=g.project(P(u));u=pt(g.interpolate(off));v1=pt(g.interpolate(off+.003))-pt(g.interpolate(off-.003));unit=np.array([-v1[1],v1[0]])/np.linalg.norm(v1)
  cut=L([u-unit*.165,u+unit*.165])
 w,H=3380,2000;s=page(w,'65   /   '+str(j+1).zfill(2),name,'330 m per plan. From left    /    former line, new whole plots and setback, real plan and the street view at its red dot. The blue line is the measured cut.')
 for a0,t in enumerate(['First line','Ground and height limits','Street precedent','View '+id]):
  x=44+a0*835;y=266;f=Frame(x,y,791,787,*(u if a0<2 else (0,0)),.33);s+=label(x,237,t,27,ink,1)
  if a0==0:s+=f.border(maps(f)+line(f,ds[i].boundary,4.3,red))+scale(f,50)
  if a0==1:
   b=maps(f)+f.geom(keep,'#e3b149',ex='fill-opacity=".88"')
   for c0,test in [('#839c91',hh<=12),('#426e71',(hh>12)&(hh<=24)),('#213b52',hh>24)]:b+=f.geom(fp[test],c0,snow,.6)
   b+=line(f,axis,4,red)+f.geom(cut,'none','#297ede',4,'stroke-dasharray="9 5"')
   s+=f.border(b)+scale(f,50)
  if a0==2:s+=locator(f,id)
  if a0==3:s+=embed(cache/'photos'/(id+'.jpg'),x,y,791,787)
 x=53;y=1750;gain=5.75;u0=samp(cut,.002);base=app(level[0],u0);z0=base.min()-14
 s+=box(x,1146,2300,620,'#e6eee9')+path(points(np.c_[np.linspace(x,x+2300,len(u0)),y-(base-z0)*gain])+f'L{x+2300} {y}H{x}Z','#b4ac83')
 if j in (3,5):
  mid=x+1150;H0=app(level[0],[u])[0];b0=y-(H0-z0)*gain
  if j==5:
   s+=box(mid-11,b0-8*gain,22,8*gain,red,ink,2)+box(mid-22,b0-5*gain,36,5,snow)+label(mid+38,b0-112,'8 m parapet  /  walk +5 m',24,red,1)+stroke(mid,b0-8*gain,mid+36,b0-103,red,3)
  else:
   t=z["crossings64"][3]
   bot=y-(t['gallery']-z0)*gain;top=y-(t['rail']-z0)*gain
   line0=[(mid-224,y-(t['ends'][0]['level']-z0)*gain),(mid+224,y-(t['ends'][1]['level']-z0)*gain)]
   s+=box(mid-224,min(top,b0)-35,448,max(0,bot-min(top,b0)+37),'#e6eee9')+stroke(*line0[0],*line0[1],teal,6)+box(mid-44,top,88,gain*1.8,rail)
   for x0 in (mid-25,mid-15,mid+15,mid+25):s+=box(x0-2,top-6,4,6,ink)
   s+=label(mid,top-72,'Tracks  /  5.58 m clear',24,rail,1,'middle')+stroke(mid,top-7,mid,top-62,rail,2)
 found=[]
 for k0 in np.where(sh.intersects(fp,cut))[0]:
  for g in sh.get_parts(fp[k0].intersection(cut)):
   if not g.length:continue
   a,b=sorted(cut.project(P(v))for v in [g.coords[0],g.coords[-1]])
   left=x+2300*a/.33;wd=2300*(b-a)/.33;up=hh[k0]*gain;bottom=y-(app(level[0],[pt(g.centroid)])[0]-z0)*gain
   s+=box(left,bottom-up,wd,up,'#28485b'if hh[k0]>24 else '#5c827a',snow,.6)
   if wd>46:s+=label(left+wd/2,bottom-up-10,f'{hh[k0]:.0f}',19,ink,1,'middle')
   found.append(idx[k0])
 for g in sh.get_parts(keep.intersection(cut)):
  s+=box(x+cut.project(g.centroid)*2300/.33-g.length*1150/.33,y+14,g.length*2300/.33,19,'#e3b149')
 s+=label(x,1841,'Cut    /    330 m      •      gold is the kept margin      •      height above each plot in metres',27,mut)
 s+=label(2421,1209,'First row',32,teal,1)+label(2421,1286,f'{h} m to {h1} m     /     {r} m + {r1} m held',31,ink,1)+paragraph(2421,1387,note,49,29,42)+paragraph(2421,1660,'Ground view    /    '+photos0[id]['pic']['title'].split('_')[0][:38],49,24,32,mut)
 finish(f'threshold-{j+1:02}',w,H,s,'Height limits and setbacks only. Open side at zero denotes the non-building strip. The reference map and street image share one location. See steps.json for measured intersections.',out)
 return dict(name=name,pair=[i,k],source=id,axis=geo(axis),hold=geo(keep),section=geo(cut),first=[h,h1],limits=list(zip(idx,hh)),cutTitles=found,note=note)

ten=json.load(open(folder(64)/'ten.json'));ten[3]=next(e for e in z['edges64']if e['type']=='rail'and e['m']>770 and e['pair']==[13,16])
for j in [3,4,5,8]:z['steps64'][j]=plan(j,ten[j])
z['changes'].append('B65. Direct slopes at streets 104 and 74, retain the turning heads. Join short returns, reset the rail study beside 104, lower farm eaves and cut across Old Town wall.')
z['wallHeightM']=8;z['source64']=digest(home/'plan-64.json.gz')
write(out/'steps.json',z['steps64']);storeplan(z,65)
