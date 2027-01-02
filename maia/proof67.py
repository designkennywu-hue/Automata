from draw67 import *
def blind(p):
 w,h=2620,1730;s=page(w,'67 / 11','Can you tell these places apart without the names?','The closest pair in the dense city, then the closest pair across all occupied districts. Each square is 700 m across. The same colours show the use on the ground floor.')
 for j,i in enumerate([10,13,70,89]):
  x=46+642*j;f=Frame(x,278,607,607,*p.centres[i]['focus'],.7);f1=Frame(x,920,607,319,*p.centres[i]['focus'],.35)
  s+=label(x,245,chr(65+j),38,ink,1)+label(x+604,245,'CENTRE' if j<2 else 'COUNTRY',21,teal,1,'end')
  s+=f.border(fill(p,f,True))+scale(f,100)+f1.border(window(p,f1,False))+scale(f1,50)
  tt=np.array([r['district']==i for r in p.z['functions66']])
  s+=label(x,1369,chr(65+j)+'   /   '+p.names[i],31,ink,1)+label(x,1415,f"{tt.sum()} buildings     ·     middle height {np.median(p.ht[tt]):.1f} m",23,mut)+label(x,1458,f"Roof area, m²      {show(q3(sh.area(p.fp[tt])*1e6))}",23,ink,1)
 s+=key(46,1292,dict(zip(leg[:7],colors)),257)+paragraph(46,1554,'Below each square is a 350 m detail, coloured by height. Roof area shows the 10th, 50th and 90th percentiles across each district. The two industrial centres are especially close in height.',190,23,33,mut)
 finish('blind',w,h,s,'Proximity in height, block area, plot frontage, uses and building families. Similarity is a screening test. Recognition still needs a human eye.',out)
def clear(p):
 w,h=2630,1940;s=page(w,'67 / 11','A clear path from the platform to street 363','Read down for the corrected plans. Each route reserves two metres on each side. The line through the station is inside the train hall. Red shows buildings in the way.')
 old=atlas(66)
 for j,(n,m,t,span,note) in enumerate([('Train hall',2,41852,.216,'Leave through the main doors. Two small frontages now leave a four metre path to the street.'),('Cooler stack',4,9423,.095,'The mill gives up 30.8 m². Its working floor still covers 679 m².'),('Paddock stand',6,16670,.059,'Move one doorway 77 cm along the new edge. The yard home keeps 108 m² on the ground.')]):
  x=46+j*855;s+=label(x,242,n,31,ink,1)
  for u,c in enumerate([old,p]):
   y=274+661*u;g=c.paths[2] if j==0 else G(c.z['anchors'][m]['path']);a=pt(p.paths[2].centroid)if j==0 else p.at[t];f=Frame(x,y,827,638,*a,span)
   mat=g.buffer(.002);ii=c.ft.query(mat,predicate='intersects');ii=ii[ii!=(41852 if j==0 else p.limit+m)]
   b=window(c,f,False)+f.geom(mat,yellow,teal,1.4)+line(f,g,2,ink)
   for i in ii:b+=f.geom(c.fp[i],'none',red,3)+f.geom(mat.intersection(c.fp[i]),red)
   b+=circle(*f.pos(*c.rows[t]['door']),7,red if not u else teal)
   if j==0:b+=circle(*f.pos(*g.coords[0]),9,ink)+circle(*f.pos(*g.coords[-1]),9,teal)
   text0=('Now   /   ' if u else 'Before   /   ')+str(len(ii))+' conflicts'
   s+=f.border(b)+scale(f,[25,10,10][j])+box(x+13,y+12,252,46,ink)+label(x+27,y+43,text0,23,snow,1)
  s+=paragraph(x,1637,note,58,26,35,ink)
 s+=label(46,1826,'Also checked 3,094 street lines, 48 ramps, four motorway lines, three railway lines and all ten landmark approaches.',26,teal,1)
 finish('clear',w,h,s,'Blue-green dot at the corrected door. A covered entrance is allowed only inside its own destination. All other touching buildings were tested against the full width.',out)
def loading(p):
 z=p.z;t=json.load(open(out/'views-cost.json'));rows=t['worst'];w,h=3170,2160
 s=page(w,'67 / 11    ESTIMATES','Which views ask the most of the map?','Colours group whole blocks that can load together. Numbered lines mark the five most demanding directions in 34 trials. Dashes mark the longest tower, river and avenue tests.')
 f=Frame(46,211,1784,1784,0,0,12.64);v=p.land(f)+p.street(f,minor=False);ids=np.array(z['load67']['building']);pal=['#1b5358','#bd8158','#338b80','#7f6876','#103b55','#7b833c','#bd5148']
 for j,c in enumerate(pal):v+=f.geom(p.fp[ids%len(pal)==j],c)
 extra=[max((r for r in t['all']if r['category']==k),key=lambda r:r['km'])for k in ['tower','river','avenue']]
 for i,r in enumerate(extra):
  g=L([r['start'],r['end']]);v+=line(f,g,5,snow)+f.geom(g,'none',ink,3,'stroke-dasharray="8 7"')+badge(*f.pos(*pt(g.interpolate([.25,.73,.52][i],normalized=True))),'ABC'[i],21,ink)
 for i,r in enumerate(rows):
  g=L([r['start'],r['end']]);v+=line(f,g,7,snow)+line(f,g,3.5,red)+circle(*f.pos(*r['end']),8,ink)+badge(*f.pos(*r['start']),i+1,25,red)
 s+=f.border(v)+scale(f,1000)
 x=1884;s+=label(x,261,'Five heaviest estimates',36,ink,1)+key(x,311,{'Draw calls   /   1,500':teal,'Triangles   /   3 million':red},440)
 for j,r in enumerate(rows):
  y=381+j*201
  s+=badge(x+22,y-9,j+1,22,red)+label(x+61,y,r['name'],29,ink,1)+label(w-53,y,f"{r['km']:.2f} km",25,mut,0,'end')
  for k,(a,b,c) in enumerate([('calls',1500,teal),('tri',3000000,red)]):
   u=y+34+k*35;s+=box(x+62,u,837,19,'#dce2db')+box(x+62,u,837*r[a]/b,19,c)+label(x+933,u+19,f"{r[a]:,}",25,c,1)
  s+=label(x+61,y+146,'Buildings near, middle, far     /     '+show(r['roofs']),23,mut)
 s+=stroke(x,1379,w-48,1379,mut)+label(x,1436,'Keep these openings in long views',32,ink,1)
 for j,(t0,r)in enumerate(zip(['Tower   /   Keep the crown and distant clock.','River   /   Keep the bridge openings and quay.','Avenue   /   Keep the gap up to the ridge.'],extra)):
  y=1499+j*66;s+=badge(x+22,y-7,'ABC'[j],21,ink)+label(x+61,y,t0,25,ink,1)+label(w-53,y,f"{r['km']:.2f} km",25,mut,0,'end')
 s+=paragraph(x,1742,'396 groups follow district and block edges, with breaks at rail, motorway and water. Keep the skyline in place. Add simple roofs inside 750 m and door detail inside 170 m. Keep the Cooler stack visible from High heath.',87,26,37,ink)
 s+=label(x,1980,'An 80° cone with no allowance for hidden roofs. No frame times measured.',24,teal,1)
 finish('loading',w,h,s,'The direction lines mark stress tests. A distant target may be hidden at street level. Counts, assumptions and sensitivity are in views-cost.json and metrics.md.',out)
def transfers(p):
 w,h=2400,1530;s=page(w,'67 / 11','Lime Wharf    /    The last few metres on foot','The two pedestrian streets stay closed to vehicles. Green dots mark the closest street junction a vehicle can reach. Follow the yellow line to the numbered door.')
 arr=json.load(open(out/'transfers.json'))
 for j,k in enumerate([1233,750]):
  x=46+1170*j;s+=label(x,240,f'Foot lane {k}',30,ink,1);g=p.st[k];f=Frame(x,269,1136,810,*pt(g.centroid),.257);v=window(p,f,False)+line(f,g,18,ink)
  for i,r in enumerate([q for q in arr if q['street']==k]):
   a=G(r['line']);v+=line(f,L([r['door'],*list(a.coords)]),8,yellow)+circle(*f.pos(*r['meet']),14,teal)
   s+=label(x+3,1138+54*i,str(i+1)+'     /     '+str(r['id'])+'    '+p.z['functions66'][r['id']]['ground'],25,ink,1)+label(x+1060,1138+54*i,f"{r['walk']:.1f} m on foot",25,teal,1,'end')
  for i,r in enumerate([q for q in arr if q['street']==k]):v+=badge(*f.pos(*r['door']),i+1,19,red)
  s+=f.border(v)+scale(f,25)
 finish('transfers',w,h,s,'Walking distance includes the private approach and the path to the junction. Exact curb stops and engine manoeuvres are unverified.',out)
def sheet():
 board(out,'From the Old Town gates to the longest view',[('region','01   /   The region beside two real cities'),('skyline','02   /   Four rooflines'),('functions','03   /   Uses and services'),('reach','04   /   Old Town gets a crew and a shop'),('banks','05   /   Rail land on streets 16 and 82'),('pass','06   /   Ten views and five places to rest'),('homes','07   /   Nine things to stop for'),('clear','08   /   From the train hall to the street'),('blind','09   /   Two pairs with similar buildings'),('transfers','10   /   Eight doors on two foot lanes'),('loading','11   /   Five view estimates'),(folder(66)/'schools.png','12   /   Unchanged school sites from B66')],'41,961 buildings    /    20 dense districts    /    12 × 12 km    /    2D only    /    The views are estimates. No game performance has been measured.')
if __name__=='__main__':
 p=atlas(67);attach(p);prep(p);blind(p);clear(p);loading(p);transfers(p);sheet()

