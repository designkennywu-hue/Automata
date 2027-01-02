from sections61 import *
from shapely.ops import nearest_points
edgeText={'A':[
('Avenue to river terrace','Keep the tall fronts south of the crossing. Follow the statue walk down to Naru and the river park. East of the square, small shops open to a quieter parallel lane.'),
('Packing sheds to orchards','Put the packing court on the last collector. The old road crosses the bypass without a ramp. A field track serves the narrow plots between highway and railway.'),
('Press gate and station','The market started beside a press on the pass road. Let the orchard track reach its working court. Visitors take the gate. The station stays below the ring.')],
'B':[
('Canal steps to market','The bridge approach carries offices. The canal towpath passes below it. Steps leave the square for the lock. Smaller workshops and a rail crossing lead to Lantern Market.'),
('Nursery to river wood','Keep the nursery at the end of the local road. A strip of fields reaches the river wood. The old road and the train cross separately. No house rows enter the floodplain.'),
('Mill lane and east court','The old settlement guards the road beyond the river. A side court accepts farm deliveries before the gate. The station stands to the southwest. Enter the square on foot.')],
'C':[
('Freight street to banks','A former freight street becomes the tower front. Give the old bridge a view to the statue and reopen a path to the bank. Lower shop lanes turn west towards the market.'),
('Garden plots at the fork','Houses take the shelf above the tributary. Keep gardens on the last plots. The old road meets the railway at a separate level. A track follows the growing edge.'),
('Toll gate below the ridge','A small hill market grew on the pass. Send visitors between the gate and the stair court. Farm carts turn off before the shops. The train stops outside the northeast wall.')]}
def last(r,area):
 return max((v for v in sh.get_parts(r['travel'].intersection(area.boundary))if not v.is_empty),key=r['travel'].project)
def focus(r):
 k=r['k'];o,a=geo(k);C=centre[k]
 mid=np.mean([o,C,r['access'].coords[-1]],axis=0)
 return [(mid,2.02),(last(r,r['outer']).coords[0],1.55),(old[k],1.46)]
def lots(r):
 k=r['k'];o,a=geo(k)
 setbacks=sh.union_all([r['ave'].buffer(.025),r['main'].buffer(.0125),r['reserve'],r['access'].buffer(.006),*r['spaces']]+[v.buffer(.003)for v in r['local']if v.intersects(r['ds'][0])])
 mask=r['ds'][0].buffer(-.009).difference(setbacks)
 rng=np.random.default_rng(421);arr=[]
 for sign in (-1,1):
  # Short frontages facing a 6 m service lane. Omit fragments at rail and water.
  for off in [.147,.223,.345,.49]:
   for side in (-1,1):
    x=-.87
    while x<.86:
     w=rng.uniform(.0105,.0155);d=rng.uniform(.017,.022)
     site=block(local(o,a,x+w/2,sign*(off+side*(.003+d/2))),a,w,d);x+=w
     if mask.covers(site):arr.append(site)
 return arr
def callout(f,p,n,c):return circlemark(f,p,n,c,15)
def reference(r,i):
 d=sh.Point(focus(r)[i][0])
 pts=sorted([a for a in r['heights']if a[0]==(12 if i==1 else 13)],key=lambda a:d.distance(sh.Point(a[1:3])))
 if i==1:return next(v[1:3]for v in pts if v[4]>1900 and .022<r['main'].distance(sh.Point(v[1:3]))<.12 and d.distance(sh.Point(v[1:3]))>.105)
 return next(v[1:3]for v in sorted(pts,key=lambda a:sh.Point(a[1:3]).distance(sh.Point(r['gate'])))if not r['ring'].contains(sh.Point(v[1:3])) and v[4]>1500 and .02<r['main'].distance(sh.Point(v[1:3]))<.085 and sh.Point(v[1:3]).distance(sh.Point(r['gate']))>.071)
def pointsFor(r,j):
 k=r['k']
 if j==0:return [(r['centres'][0],'Exchange and statue'),(r['access'].coords[-1],'Park landing'),(centre[k],'Lantern Market')]
 if j==1:
  pt=last(r,r['outer'])
  g=r['travel'];x2=g.interpolate(g.project(pt)+.365)
  return [(reference(r,1),dict(A='Packing court',B='Nursery',C='Garden plots')[k]),(pt.coords[0],'Last urban frontage'),(x2.coords[0],'Old road beyond')]
 return [(reference(r,2),'Farm court'),(r['gate'],'Gate'),(xyat(r['station']),'Station outside ring')]
def yards(r,j):
 # Reserve actual sites in the last blocks. The street side stops at a gate, the field side at a track.
 k=r['k'];origin=reference(r,j);pt=sh.Point(origin)
 mask=(r['outer'].difference(r['dense'])if j==1 else r['town'].difference(r['ring'])).difference(sh.union_all([r['reserve'],r['main'].buffer(.009)]+[v.buffer(.003)for v in r['local']if v.distance(pt)<.16]))
 yard=max(polys(mask.intersection(pt.buffer(.084)),.00002),key=lambda v:v.area-.4*v.distance(pt))
 return yard
def detailmarks(r,j,f):
 hood=sh.box(*f.b)
 s='';area=r['outer'].difference(r['dense'])if j==1 else r['town']
 fac=sh.union_all([r['main'].buffer(.011),r['reserve'],*r['spaces']]+[g.buffer(.003)for g in r['local']if g.intersects(hood)])
 pads=area.intersection(hood).difference(fac)
 yard=yards(r,j)
 s+=f.geom(yard,'#f0cb7b',wine,1.3)
 # Local occupation symbols are representative ground uses only.
 pads=pads.difference(yard)
 seeds=[v[1:3]for v in r['heights']if v[0]==(12 if j==1 else 13) and hood.contains(sh.Point(v[1:3]))]
 rng=np.random.default_rng(610+j);forms=[]
 for pt in seeds:
  px,py=pt;u=math.degrees(math.atan2(py-old[r['k']][1],px-old[r['k']][0])) if j==2 and r['k']!='B' else dict(A=7,B=31,C=17)[r['k']] if j==1 else -42
  for side in [-1,1]:
   for v in [-.036,-.018,0,.018,.036]:
    if rng.random()<(.33 if j==1 else .18):continue
    p=local(pt,u,v+rng.uniform(-.002,.002),side*rng.uniform(.009,.014))
    shape=block(p,u,rng.uniform(.006,.012),rng.uniform(.008,.015))
    if pads.covers(shape):forms.append(shape)
 s+=f.geom(forms,'#4c6260')
 return s
def front(r):
 o,a=geo(r['k']);s=[]
 for v in r['heights']:
  if v[0]!=0:continue
  d=r['ave'].distance(sh.Point(v[1:3]));s.append((d,v))
 return s
def plate(k):
 r=getplan(k);W,H=2820,1810;lots1=lots(r)
 s=head(W,titles[k]+'    /    Three difficult edges','Each panel is north up. The red road runs between the two markets. The purple line is rail. White lines are local routes, green lines are walking links.','DETAILS   /   '+k)
 for j,(ctr,span) in enumerate(focus(r)):
  x=46+j*921;f=Frame(x,271,887,887,*ctr,span)
  t,p=edgeText[k][j]
  s+=label(x,232,f'0{j+1}    /    '+t,30,ink,1)
  g=background(f,r,detail=True)+paths(f,r,detail=True)
  if j==0:
   g+=f.geom(lots1,'#f3ddb3','#8d633a',.65)
   for d,v in front(r):
    if v[3]>=40:g+=circle(*f.pos(*v[1:3]),3.8 if v[3]<90 else 9,wine,paper,1)
  if j>0:g+=detailmarks(r,j,f)
  if j==2:g+=f.geom(r['ring'],'none',wine,4)
  pts=pointsFor(r,j)
  for i,(p1,txt) in enumerate(pts):
   rad=16
   g+=circlemark(f,p1,i+1,teal if i==0 else wine if i==1 else ink,rad)
   xx=x+[19,350,625][i]
   s+=badge(xx,1206,i+1,14,teal if i==0 else wine if i==1 else ink)+label(xx+24,1214,txt,20,ink,1)
  s+=f.border(g)+bar(x+19,1135,'200 m',f.p*.2)
  s+=paragraph(x,1282,p,71,23,31)
  if j==0:
   area=sh.area(lots1)*1e6
   note=f'{len(lots1)} small plots    /    {np.median(area):.0f} m² median'
   phrase='Gold marks plots behind the tall fronts. Red dots mark heights of 40 m and above. The green line is the walk from the square to water.'
  if j==1:
   note=f"{r['open'].length:.2f} km of working land    /    {r['nfields']} plots"
   phrase=f"Along the direct line between markets. Field dimensions follow {dict(A='Puli north',B='Abbiategrasso',C='the Ries plain')[k]}. The street view and sections in E05 and E06 explain the last working frontage."
  if j==2:
   a,b,c,d=r['ring'].bounds
   note=f'{(c-a)*1000:.0f} × {(d-b)*1000:.0f} m inside the ring'
   phrase=f"The old road reaches the gate after {r['travel'].project(sh.Point(r['gate'])):.2f} km. Station to market is {sh.Point(old[k]).distance(r['station'])*1000:.0f} m on the linking street. Compare E07 and E08."
  s+=stroke(x,1482,x+887,1482,mut)+label(x,1544,note,30,teal,1)+paragraph(x,1601,phrase,72,22,30,mut)
 s+=credit(W,H,'Study precedents    /    S1–2 and E01, E05–08, D7   •   All geometry on this sheet belongs to the proposal.')
 render(out/k/'edges.png',W,H,s)
 print(k,len(lots1),[[(round(v,3),round(u,3))for (v,u),m in pointsFor(r,j)]for j in range(3)],flush=True)
if __name__=='__main__':
 for k in 'ABC':plate(k)
