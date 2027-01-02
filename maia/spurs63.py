from terrain63 import *
anchors=json.loads((out/'anchors.json').read_text())
glades=json.loads((out/'glades.json').read_text())
def topo():
 w,h=3520,3200;s=page(w,'63    /    01','The valley and its passes','12 km inside the dark line, with another kilometre of terrain on every side. Heights in metres above the local datum. North up.')
 f=Frame(46,213,2850,2850,0,0,14)
 v=np.linspace(-7,7,701);cg=contourpy.contour_generator(x=v,y=v,z=a[0],fill_type='OuterOffset')
 tones=['#dbebdc','#e9eddb','#e7e6c3','#d4d8a8','#b1c692','#87ab84','#6d9480','#62827c','#45676a','#334959']
 bands=[250,300,315,330,355,390,430,485,550,635,850]
 z=''
 for i,col in enumerate(tones):
  lines,off=cg.filled(bands[i],bands[i+1]);z+=path(''.join(points(np.column_stack(f.pos(*l[u:v].T)))+'Z'for l,off0 in zip(lines,off)for u,v in zip(off0,off0[1:])),col,ex='fill-rule="evenodd"')
 for lev in range(300,825,20):
  for l in cg.lines(lev):z+=path(points(np.column_stack(f.pos(*l.T))),'none','#284b49',1.75 if lev%100==0 else .6,'opacity=".52"')
 z+=f.geom(p.farm,'#e8cc8b','#ae995f',.45,'fill-opacity=".34"')+f.geom(p.wood,'none','#336453',.85)+f.geom(p.built,'#fbf7e7',ex='fill-opacity=".61"')+f.geom(p.water,'#64b8ce','#317ea1',.9)
 for i,r in enumerate(p.streams):
  for side in sh.get_parts(r.difference(p.bounds)):z+=line(f,side,18 if i==0 else 3,'#64b8ce')
 z+=p.street(f,minor=False)+line(f,p.bounds.boundary,3,ink)
 for j,d in enumerate(anchors):z+=badge(*f.pos(*d['xy']),j+1,21,red)
 for k,t in enumerate(json.loads((out/'cuts.json').read_text())):
  l=G(t['axis']);z+=f.geom(l,'none','#90383e',2.5,'stroke-dasharray="14 10"')
  for u in [.019,.981]:z+=badge(*f.pos(*pt(l.interpolate(u,normalized=True))),chr(65+k),20,ink)
 s+=f.border(z)+scale(f,1000)
 x=2944
 s+=label(x,271,'LAND    /    m',30,ink,1)
 for j,k in enumerate(tones):s+=box(x,310+58*j,85,48,k)+label(x+112,346+58*j,f'{bands[j]} – {bands[j+1]}',27,ink)
 for y,t,col in [(955,'20 m contours',teal),(1010,'Railway',rail),(1065,'Farm strips','#b88f54'),(1120,'Water','#389abc'),(1175,'Section line','#90383e')]:s+=stroke(x,y,x+84,y,col,8)+label(x+108,y+9,t,27,ink)
 s+=label(x,1320,'LANDMARKS',30,ink,1)
 for j,d in enumerate(anchors):s+=badge(x+18,1391+j*62,j+1,20)+label(x+61,1400+j*62,d['name'],27,ink)
 for j,(t,b)in enumerate([('NORTH','Orchards give way to a high saddle. A road cuts through the ridge.'),('EAST','Flood channels split among bars before the field roads reach the hills.'),('SOUTH','Dairy land climbs to timber and the freight pass.'),('WEST','A lower river plain opens beyond the gorge at Old Town.')]):
  y=2100+j*238;s+=label(x,y,t,26,teal,1)+paragraph(x,y+47,b,37,25,35)
 finish('terrain',w,h,s,'B71 streets and holding lines. Slopes and elevations are proposals. Real relief comparisons on sections.png.')
def places():
 w,h=3320,2960
 s=page(w,'63    /    04','Ten ways to find your bearings','Each map is 880 m across. The red dot is the site. Gold is the approach from the street. A dashed line starts at the blue lookout. Tier 1 is visible farthest.')
 for j,v in enumerate(anchors):
  x=45+(j%2)*1636;y=258+(j//2)*524
  b=np.array([v['xy'],v['eye'],v['gate']]);c=(b.min(0)+b.max(0))/2
  f=Frame(x,y,672,452,*c,.88);u=f.pos(*v['xy']);e=f.pos(*v['eye'])
  z=p.land(f,True)+p.street(f)+f.geom(L([v['eye'],v['xy']]),'none','#217f9d',4,'stroke-dasharray="9 6"')+line(f,G(v['path']),11,'#fdb82b')+circle(*e,8,'#217f9d')+circle(*u,11)
  s+=f.border(z)+scale(f)+badge(x+716,y+29,j+1,22)+label(x+765,y+39,v['name'],36,ink,1)
  s+=label(x+706,y+106,f"Tier {v['tier']}    /    {v['ref']}    /    {v['height']} m above site    /    {v['lengthM']} m approach",25,teal,1)
  s+=paragraph(x+706,y+165,v['context'],58,28,39)
  for i,l in enumerate(['Approach via '+v['road'],'Site '+showxy(v['xy'])+'     /     Look from '+showxy(v['eye']),'Car to gate    •    Bot to entrance    •    Flyer overhead']):s+=label(x+706,y+310+i*47,l,24,mut)
 finish('landmarks',w,h,s,'Sightlines tested against land only. Proposed crowns and access points feed the later building and route checks.')
def work():
 w,h=3190,2390
 s=page(w,'63    /    05','Access below the tracks and into the woods','Each stop has a concourse under the tracks and a lift to the platform. Orange lines are entries, purple is the railway. All station squares are 380 m across.')
 for j,v in enumerate(q['stations']):
  x=47+(j%4)*608;y=265+(j//4)*679;f=Frame(x,y,585,545,*v['xy'],.38)
  z=p.land(f,True)+p.street(f)+line(f,p.paths[j],10,'#e66523')+circle(*f.pos(*v['xy']),10)
  for e in [p.paths[j].coords[-1]]:z+=circle(*f.pos(*e),8,teal)
  s+=label(x,y-18,str(j+1)+'    '+['Walled market','Switchback','Central','Kilns','East fields','Prison','Works','South freight'][j],27,ink,1)+f.border(z)+scale(f,50)
  s+=label(x,y+39+545,f"Walk {v['streetM']:.0f} m    /    Lift {v['stepFreeLiftM']:.1f} m    /    Clear {v['headroomM']:.1f} m",23,mut)
 x=2500;y=265
 s+=label(x,y-18,'Weigh Street at the west works',26,ink,1)
 old=json.load(gzip.open(home/'branch-lines.json.gz'))
 lost=next(g for g in vec(old['access']) if g.crosses(p.rail[1]))
 f=Frame(x,y,639,545,-2.912,-1.249,.54)
 s+=f.border(p.land(f)+p.street(f)+f.geom(lost,'none',red,5,'stroke-dasharray="12 6"')+line(f,p.st[39],7,teal))+scale(f)
 v=next(e for e in q['railRoad'] if e[1]==39 and e[0]==1)
 s+=paragraph(x,858,'Dashed red is the former access, absent in B71. Weigh Street passes under the branch at '+showxy(v[2:4])+'.',43,24,31)
 y=1100
 s+=box(x,y,640,318,'#eeeadd')+box(x+60,y+109,514,35,rail)+box(x+91,y+144,37,122,'#7c8380')+box(x+506,y+144,37,122,'#7c8380')+box(x,y+266,640,20,teal)
 for i,l in enumerate([f'Rail {v[5]:.1f} m',f'Clear {v[5]-v[4]-1.8:.1f} m',f'Road {v[4]:.1f} m']):s+=label(x+317,y+[89,220,311][i],l,25,ink,1,'middle')
 s+=label(x,1460,'1.8 m deck allowance    /    Diagram',22,mut)
 s+=label(48,1601,'Inside the forest    /    Original boundary at left, managed ground at right',31,teal,1)
 for j,k in enumerate(q['clearings']):
  u=max([v for v in glades if v['kind']==k],key=lambda v:G(v['outline']).area);g=G(u['outline']);x=45+j*1041;y=1712
  s+=label(x,y-21,k.title()+'    /    '+str(q['clearings'][k])+' openings',27,ink,1)
  for i in [0,1]:
   f=Frame(x+504*i,y,489,465,*pt(g.centroid),1.55*max(np.ptp(sh.get_coordinates(g),axis=0)))
   s+=f.border(p.land(f)+f.geom(g,'#f2dfbb')+(f.geom(G(u['managed']),'#9ebb6e','#53744d',2) if i else '')+p.street(f))+scale(f,50 if f.p<3700 else 10)
  s+=label(x,y+512,['Cut the centre, keep the cover at its edge.','Straight cuts follow the hay wagon.','A low verge leaves a clear view at the bend.'][['coppice ride','hay strip','mown sight verge'].index(k)],24,mut)
 finish('access',w,h,s,'All eight platform walks start below the rail. Green dots meet a street. In the forest, green shows the managed part of the opening.')
if __name__=='__main__':topo();places();work()
