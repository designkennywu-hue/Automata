from transit64 import *
q=loadplan(64);dropped=vec([x['geometry']for x in q['exclusions']]);changed=v[[r['title']for r in q['gradeDoors']]]
ext=q['exits']
def now(f):
 return maps(f)+f.geom(pick(dropped,f),'#a2bf92','#658954',.8)+f.geom(pick(changed,f),'#df9d5b','#9c724e',.9)
def graph(x,y,w,h,g,start,end,zz=1,track=None):
 u=samp(substring(g,start,end),.004);b=app(level[0],u)
 if track is None:road=app(level[zz],u)
 else:road=np.interp(np.linspace(start,end,len(u)),*track.T)
 base=np.floor(min(b.min(),road.min())-2);peak=max(b.max(),road.max())+2;sc=(h-55)/(peak-base)
 xs=np.linspace(x,x+w,len(u));yy=y+h-40
 return box(x,y,w,h,snow)+path(points(np.c_[xs,yy-(b-base)*sc])+f'L{x+w} {yy}H{x}Z','#aac4a2')+path(points(np.c_[xs,yy-(road-base)*sc]),'none',red,4)+label(x+11,y+h-11,f'{base:.0f}–{peak:.0f} m    /    {1000*(end-start):.0f} m along road',18,ink)
def transit():
 w,h=3560,3360;s=page(w,'64    /    NETWORK','Across the river, into the hills','Orange avenues, green collectors, black local streets. Red is motorway, purple railway, turquoise tram. Numbered circles mark ten return junctions. All alignments shown at their plan position.')
 f=Frame(47,217,2930,2930,0,0,13.45)
 b=p.land(f)+p.street(f)+line(f,G(q['tram']['axis']),7,'#00c4cc')
 for st in p.stations:b+=circle(*f.pos(*pt(st)),12,rail)
 for j,r in enumerate(ext):b+=badge(*f.pos(*pt(G(r['returnRoad']).centroid)),j+1,26,red)
 for st in q['tram']['stops']:b+=circle(*f.pos(*st['xy']),7,teal)
 for r in q['passes']['lookouts']:b+=circle(*f.pos(*r['xy']),9,'#e7c03c',ink)
 s+=f.border(b)+scale(f,1000)
 for j,r in enumerate(ext):
  x=3060;y=345+j*126;s+=badge(x,y,j+1,20,red)+label(x+45,y+9,r['name'],30,ink,1)+label(x+45,y+49,f"Street {r['road']}    /    {r['betweenM']} m",23,mut)
 s+=label(3043,1720,'TRAM',26,teal,1)
 for j,st in enumerate(q['tram']['stops']):
  y=1790+j*81;s+=label(3043,y,'%02d    '%(j+1)+st['name'],25,ink,1)
 s+=paragraph(3043,2820,'Gold dots mark pull-offs. Platform walks are below the rail. The outer boundary is open on each through route.',32,24,37)
 finish('network',w,h,s,'Exit distances follow the crossroad between the two terminals. The slip-road atlas gives both directions and the re-entry sequence.',out)
def ramps(f,idx):
 b=now(f)
 for j in idx:
  h=R[j];col=red if j%2==0 else teal
  b+=line(f,h,6,col)
  for d in (.27,.7):
   u,t=np.array([f.pos(*pt(h.interpolate(d+q0,normalized=True)))for q0 in [-.01,.01]])
   d0=t-u;d0/=np.linalg.norm(d0);n=np.array([-d0[1],d0[0]])
   b+=path(points([t+d0*8,t-d0*9+n*7,t-d0*9-n*7])+'Z',col,snow,1)
 return b
def interchange():
 w,h=3340,3140;s=page(w,'64    /    EXITS','Off in red, back on in green','Each plan is 1.25 km across. The gold line is the crossroad between the two ramp terminals. The two pairs of lengths are exit plus re-entry in each direction.')
 for i,r in enumerate(ext):
  x=45+i%3*1092;y=263+i//3*699;c0=pt(G(r['returnRoad']).centroid);f=Frame(x,y,1056,529,*c0,1.25)
  b=ramps(f,r['ramps'])+line(f,G(r['returnRoad']),5,'#ffbc32')
  s+=f.border(b)+scale(f,100)+label(x,y-15,str(i+1)+'    /    '+r['name']+'     •     Street '+str(r['road']),27,ink,1)+label(x,y+581,f"{r['offToOnM']} m    /    {r['otherM']} m     •     {r['betweenM']} m between terminals",23,mut)
 for j,(name,d)in enumerate([('Beitun    /    Highway 74',real['Beitun']),('Daya    /    ramp fan',real['Daya'])]):
  f=Frame(1137+1092*j,2360,1056,529,0,0,1.25);s+=f.border(osm(f,d))+scale(f)+label(f.x,2345,name,28,ink,1)
 finish('exits',w,h,s,'At either terminal continue onto the same-direction entry, or take the gold road to the other terminal to reverse direction. These are directed paths, independent of signal timing.',out)
def cable():
 w,h=3320,2400;s=page(w,'64    /    TWO EXITS','Room beside the highway','Three 1.15 km plans. Green islands are withdrawn from the building register. The lower plans show the two east approaches and a reference junction at the same scale.')
 for j,t in enumerate(['Cable    /    first titles','Cable    /    drainage and sight land','Beitun    /    Highway 74','East fields    /    exit 10','East fields    /    exit 9','Daya    /    approaches']):
  x=48+1090*(j%3);y=256+1045*(j//3);c0=[(-4.1,-1.38),(-4.1,-1.38),(0,0),(4.55,-2.72),(4.07,-1.29),(0,0)][j]
  f=Frame(x,y,1044,690,*c0,1.15)
  b=maps(f)if not j else osm(f,real['Daya'if j==5 else 'Beitun'])if j in [2,5]else ramps(f,ext[{1:0,3:9,4:8}[j]]['ramps'])
  if j in [0,1]:
   for xy in [(-3.96,-1.23),(-4.14,-1.41)]:b+=circle(*f.pos(*xy),26,'none',red,4)
  if j==3:b+=badge(*f.pos(4.63,-2.7),'A',22,red)+badge(*f.pos(4.626,-2.882),'B',22,red)
  s+=label(x,y-15,t,30,ink,1)+f.border(b)+scale(f)+paragraph(x,y+751,[
   'Two former address groups stood between an exit and the cross street. Centreline buffers alone missed them.',
   'Both islands drain to a planted ditch. Keep the outer frontage on the existing local route. No access from a slip lane.',
   'On the wider 20.5 km elevated scheme, 16.8 km of surface roads take local traffic. Maia has short isolated connections instead.',
   'A    Hold the final 5 m and junction as one signal. No direct left at the off ramp. B    Carry the opposite ramp above Avenue 7 to the merge.',
   'Take the two western connectors under the main railway. The ramp headroom schedule allows a shallow box. Keep foot traffic at the top.',
   'Use the cross street for turn storage and separate each off movement. A continuous parallel street would require a new B71 line.'][j],67,26,36)
 finish('cable',w,h,s,'East fields follows Songzhu’s separate releases. At A use a dedicated exit interval and a signed turn via the other terminal. Actual signal operation has not been simulated.',out)
def pit():
 w,h=3210,2490;s=page(w,'64    /    THE CLAY WORKS','An old road over a worked floor','Crossings use the held road grade. The ground falls away below it. Red is the road deck, green the underlying surface. Each panel fits the crossing and its approaches.')
 f=Frame(47,240,1376,1435,3.16,-2.23,1.62);b=now(f)+f.geom(p.pit,'#bc7e56','#aa6747',2,'fill-opacity=".37"')
 rows=[]
 for n,j in enumerate(sorted(p.stree.query(p.pit,predicate='intersects'))):
  g=p.st[j];u=sh.get_coordinates(g.intersection(p.pit));d=sh.line_locate_point(g,sh.points(u));l=max(0,d.min()-.025);r=min(g.length,d.max()+.025)
  pts0=samp(substring(g,l,r),.004);a0=app(level[1],pts0);gap=a0-app(level[0],pts0)
  rows.append([j,l,r,min(a0),max(a0),max(gap)]);b+=badge(*f.pos(*pt(g.interpolate((l+r)/2))),j,19,red)
  x=1490+(n%2)*844;y=256+n//2*352;s+=label(x,y,f'{j}    /    deck {min(a0):.1f}–{max(a0):.1f} m    /    high {max(gap):.1f} m',22,ink,1)+graph(x,y+22,794,266,g,l,r)
 s+=f.border(b)+scale(f)+paragraph(62,1776,'Brick Pit and the older approaches stay on their original grade. Use an open deck over drops above 4 m. Keep the lower haul path clear under the span. At shallow edges use a retained bank and a dry side path.',81,28,40)
 s+=embed(cache/'photos/4.4.jpg',60,1960,601,361)+embed(cache/'photos/683.6.jpg',711,1960,601,361)
 finish('pit',w,h,s,'Left    /    Naviglio road bridge and Nordostbahnhof underpass. Numbered plan and pit.csv record every B71 street touching the cut, including slivers.',out)
 with open(out/'pit.csv','w')as file:csv.writer(file).writerows([['id','startKm','endKm','low','high','maxGap'],*rows])
if __name__=='__main__':transit();interchange();cable();pit()
