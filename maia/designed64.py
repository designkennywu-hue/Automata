from seams64 import maps,locator,photos0
from tissue64 import *
from shapely.ops import nearest_points
z=loadplan(64);lots=v[z['titleIDs']];owner=ids[z['titleIDs']];lt=sh.STRtree(lots)
level=np.load(home/'levels-64.npz')['metres']
palette={'rail':'#69426a','motorway':'#df5744','field':'#c98616','wood':'#417449','court':'#bb634d','block':'#335273','river':'#138dbc','wall':'#894b27','open':'#7a875a'}
brief=[
('37.44',30,16,6,3,'Podium court','Set the high face back behind a 30 m street wall. A 6 m strip opens to the low market shops.'),
('39.1',15,8,4,2,'Kiln aprons','A working apron faces a row of shallow houses. Open a gap for a cart between the two larger sheds.'),
('4.6',21,0,10,0,'Flood terrace','Keep a 10 m terrace on the dry side. The first roofs stop at 21 m before the high offices rise inland.'),
('39.10',17,0,7,0,'Rail garden','Keep a planted walk on the upper lip of the cut. Short workshops behind it shelter the first residential courts.'),
('20.7',8,0,5,0,'Farm gate','Step down to one-storey work sheds. Leave a 5 m planted margin between the sheds and the last field tracks.'),
('14.0',9,0,6,0,'Wall walk','Face low gables onto the inside walk. Keep a 6 m clearance to the wall and a second path outside it.'),
('0.5',38,23,5,4,'Station arcade','Pull the tall lobbies behind the arcade. The forecourt opens towards a lower line of hotel entrances.'),
('53.1',26,11,7,5,'Loading court','Carry the low warehouse eaves into a covered loading pocket. Pull towers back beyond the second row.'),
('680.8',18,8,4,6,'School forecourt','Keep a planted space at the quiet end. Let a second tier of rooms overlook the railway side.'),
('31.8',12,8,2,3,'Print passage','The low shop and house rows share a narrow back passage. Retreat the upper floors on the house side.')]
def plan(j,d):
 i,k=d['pair'];u=np.array(d['xy']);id,h,h1,r,r1,name,note=brief[j]
 g=G(d['line']);clip=P(u).buffer(.185);axis=g.intersection(clip)
 if k>=0:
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
 w,H=3380,2000;s=page(w,'64b   /   '+str(j+1).zfill(2),name,'330 m per plan. From left    /    former line, new whole plots and setback, real plan and the street view at its red dot. The blue line is the measured cut.')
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
 x=53;y=1750;gain=5.75;u0=samp(cut,.002);base=app(level[0],u0);z0=base.min()-3
 s+=box(x,1146,2300,620,'#e6eee9')+path(points(np.c_[np.linspace(x,x+2300,len(u0)),y-(base-z0)*gain])+f'L{x+2300} {y}H{x}Z','#b4ac83')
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
 s+=label(2421,1209,'First row',32,teal,1)+label(2421,1286,f'{h} m to {h1} m     /     {r} m + {r1} m held',31,ink,1)+paragraph(2421,1387,note,49,29,42)+paragraph(2421,1660,'Ground view    /    '+photos0[id]['pic']['title'][:80],49,24,32,mut)
 finish(f'threshold-{j+1:02}',w,H,s,'Height limits and setbacks only. Open side at zero denotes the non-building strip. The reference map and street image share one location. See steps.json for measured intersections.',out)
 return dict(name=name,pair=[i,k],source=id,axis=geo(axis),hold=geo(keep),section=geo(cut),first=[h,h1],limits=list(zip(idx,hh)),cutTitles=found,note=note)
def design():
 rows=[plan(j,q) for j,q in enumerate(json.load(open(out/'ten.json')))]
 print([(q['pair'],len(q['cutTitles']),len(q['limits']))for q in rows]);write(out/'steps.json',rows)
 z['steps64']=rows;z['jurisdictions']=pack(district);z['edges64']=json.load(open(out/'segments.json'));z['changes'].append('T-158. Majority plot districts. The two Ink Court exceptions preserve the size of Starch. Jurisdictions govern addresses. B71 units remain the historical layer.')
 storeplan(z,64)
if __name__=='__main__':design()
