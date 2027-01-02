"""Paper sheets. Identical scales and road inks on the paired city squares."""
from plan69 import *
r=land69()
R,E,paths,rec=through69()
old=before();OS=census.realdata()
a=json.loads((out/'audit.json').read_text())
c69=dict(motor='#ae4029',ramp='#cc6142',avenue='#c68430',collector='#16766c',local='#364e59',lane='#769095')
k69=[('Motorway',c69['motor']),('Ramp',c69['ramp']),('Avenue',c69['avenue']),('Collector',c69['collector']),('Local',c69['local']),('Lane',c69['lane']),('Rail',trackink),('Water','#83bbcf')]
moss='#31775c';blue='#89c3d0';quayInk='#00668a'
def clip(f,g):
 return sh.clip_by_rect(g,*f.b)
def land(f,prior=False,detail=False):
 v=b68 if prior else r
 s=box(f.x,f.y,f.w,f.h,'#f2f1e7')
 b=B(*f.b)
 for n,c in [('Pasture','#e6eaca'),('Garden plots','#dee2c6'),('Orchard','#d2ddab'),('Waterworks','#dfd9c6'),('Pump basin','#c6d8d4'),('Old pit','#b9b2a6'),('Sports ground','#cadcba'),('Burial ground','#cedacb'),('Freight yard','#d5c9c1'),('Forecourt','#ddd2cf')]:
  s+=f.geom(clip(f,soil['mat'][n]),c)
 farm,tones=(soil['agri'],soil['cols'])if prior else (r['farm'],r['tones'])
 keep=sh.intersects(farm,b)
 for i,c in enumerate(fields):
  s+=f.geom(farm[keep&(tones==i)],c,'#c4ba92',max(.52,f.p*.0011))
 trees=b68 if prior or 'wood' not in r else r
 if 'newground' in trees:s+=f.geom(clip(f,r['newground']),'#d1dcb5')+f.geom(clip(f,r['verge']),'#eadaba')
 s+=f.geom(clip(f,trees['scrub']),'#c0cdaa')+f.geom(clip(f,trees['wood']),'#91b59a')+f.geom(clip(f,soil['steep'].intersection(trees['wood'])),'#70977f')+f.geom(clip(f,soil['wetwoods'].intersection(trees['wood'])),'#658e77')
 s+=f.geom(pick(soil['contours'],b),'none','#345f52',max(.68,f.p*.001),'opacity=".38"')
 s+=f.geom(park,'#bdd59e','#92ae7c',1.5)+f.geom(clip(f,v['sub']),'#dfcbb7')+f.geom(clip(f,v['rural']),'#c7997c')
 for i,g in enumerate(v['ds']):
  s+=f.geom(clip(f,g),'#e1a07f'if i==0 else ['#bdcaca','#c7ceca','#b7c5c5','#b5c3bd','#c9c6bc'][i%5])
 if detail and not prior:
  s+=f.geom(pick(r['titles'],b),'none','#657777',.69,'opacity=".48"')
 s+=f.geom(water,blue,'#5d9dab',.92)+f.geom(bars,'#ded0a9')
 s+=f.geom(list(sites.values()),'#c6b7c8','#927d93',1.2)+f.geom(grounds,'#a6c78b','#688458',1.45)
 return s+f.geom(wall.boundary,'none','#974731',max(3,f.p*.012))
def street(f,v,weights=True,mono=False):
 s='';b=B(*f.b);p=f.p
 for i,n in enumerate(census.ranks[::-1]):
  g=pick(v[n],b)
  if not len(g):continue
  d=max([1.23,1.63,2.12,2.82,1.67,3.42][i],p*[.0032,.0047,.0069,.0095,.0063,.011][i])
  if not weights:d=max(1.8,min(d,2.6))
  if mono:c='#1e424b'if i<5 else '#142c37'
  else:c=c69[n]
  if i>=2:s+=f.geom(g,'none',snow,d+max(1.65,d*.47))
  s+=f.geom(g,'none',c,d)
 return s
def transit69(f,v):
 s=street(f,v);b=B(*f.b);p=f.p
 if v is R or v is old:
  s+=haloed(f,pick(railways,b),max(2.9,p*.010),trackink)
  s+=dashed(f,pick(railways,b),max(1.12,p*.0038),snow,'6 7')
  for g in halts:s+=circle(*f.pos(*pair(g)),max(5,p*.012),snow,trackink,2.6)
  if v is R:
   s+=dashed(f,paths[:8]+paths[-1:],max(1.5,p*.0038),ink,'4 4')
   s+=haloed(f,[paths[-2]],max(2.3,p*.0058),quayInk)
   if p>400:
    for key0 in E:
     point=census.pt(key0)
     if b.contains(point):s+=circle(*f.pos(*pair(point)),p*.006,c69['lane'],snow,1)
 else:
  g=pick(v['rail'],b)
  s+=f.geom(g,'none',trackink,max(2.2,p*.006))+dashed(f,g,1.3,snow,'5 6')
 return s
def real(f,v):
 s=box(f.x,f.y,f.w,f.h,'#f2f1e7')
 for n,c in [('field','#e9dfb7'),('green','#c6d9b4'),('site','#e1d7cd'),('water',blue)]:s+=f.geom(pick(v[n],B(*f.b)),c)
 return s+f.geom(v['flow'],'none',blue,3.5)+transit69(f,v)
def ruler69(f,l=200):
 return bar(f.x+22,f.y+f.h-24,str(l)+' m',l*f.p/1000)
def close(f,prior=False):
 return f.border(land(f,prior,True)+transit69(f,old if prior else R))
def foot69(w,h,t):return foot(w,h,t).replace('B62','B69')
def save(n,w,h,s):render(out/(n+'.png'),w,h,s)
def region():
 d=3960;w=d+108;h=d+608;f=Frame(54,212,d,d,0,0,12)
 s=header(w,'B69    /    01     +     REGION','Maia     /     Where the roads meet','12 × 12 km     •     North up     /     26.71 km² built     /     The market and the east bank share a bridge. Follow the old road across the hill to the walled town.')
 z=land(f)+transit69(f,R)
 z+=f.geom(trip,'none','#702e23',5)+f.geom(trip,'none','#ffe78d',2.7)
 for n,g in enumerate(r['ds']):
  p=sh.maximum_inscribed_circle(g,tolerance=.005).coords[0]
  z+=badge(*f.pos(*p),str(n+1),22,ink)
 for pos,t in [((3.04,-2.589),'Old clay pit'),((-4.34,3.58),'WALLED MARKET'),((-3.39,1.84),'Vineyards'),((-.985,.29),'Meadow park'),((1.59,3.861),'Reservoir'),((.515,-4.825),'South dairy'),((5.155,-2.46),'East fields'),((-.08,4.31),'High pass'),((-2.4,3.987),'Mill valley'),((1.225,-4.582),'College'),((4.637,.421),'East ford')]:
  z+=tag(f,pos,t,32,pine)
 z+=tag(f,(.414,.885),'Fort',26,ink)+tag(f,(.644,-1.293),'Central',26,siteink)
 for j in [1,8]:
  p=motor[int(j==8)].intersection(roads[[7,1][int(j==8)]])
  z+=badge(*f.pos(*pair(p)),'E'+str(j+1),25,clay)
 s+=f.border(z)+ruler69(f,1000)
 y=d+282;s+=legend62(65,y,[('City','#bdcaca'),('Exchange','#e1a07f'),('Suburb','#dfcbb7'),('Village','#c7997c'),('Site','#c6b7c8'),('Farm','#e9dfb7'),('Forest','#91b59a'),*k69,('Bank walk',quayInk)],245,25)
 for i,n in enumerate(names69[:20]):
  x=82+i%5*785;y=d+349+i//5*55
  s+=badge(x,y-9,i+1,19,ink)+label(x+37,y,n,29,ink,1)+label(x+357,y,['First lanes','Market','Railway','Estates','Finance'][b68['record'][i]['phase']-1],23,mut)
 save('region',w,h,s+foot69(w,h,'Gold thread from Lantern Market to the old gate    /    E2 and E9 mark the two revised exits.     •     Proposal for Kenny'))
def network(weight):
 w=3508;h=3800;f=Frame(54,213,3400,3400,0,0,12)
 s=header(w,'B69    /    '+('03     +     ORDER'if weight else '02     +     BLIND PLAN'),'Street sizes' if weight else 'Streets only','From field drives to two divided highways. The colours show the role of each street.'if weight else 'The same network without district names, land colour or parcel lines. A thin line still has to reach a street or serve a place.')
 s+=f.border(box(f.x,f.y,f.w,f.h,snow)+street(f,R,weight,not weight))+ruler69(f,1000)
 if weight:s+=legend62(62,3691,k69[:6],495,30)
 else:s+=label(62,3692,'24 surface crossings of motorway corridors     /     608 deliberate ends     /     1 connected surface network',30,mainink,1)
 save('street-size'if weight else 'streets-only',w,h,s+foot69(w,h,'North up    /    12 × 12 km. Through roads continue across the sheet boundary.'))
def compare():
 w=3440;h=2570;d=1638
 s=header(w,'B69    /    04     +     THE SAME LAND','Two ways to reach the bridge','Each pair uses the same scale. Both plans keep the valley, main stations and the long road to Old Town. The three details below show the streets alone.')
 for j,v in enumerate([old,R]):
  x=54+j*1694;f=Frame(x,267,d,d,0,0,12)
  s+=label(x,240,['B68    /    Previous streets','B69    /    Roads first'][j],30,ink,1)
  s+=f.border(land(f,not j)+transit69(f,v))+ruler69(f,1000)
  for k,(t,cx,cy) in enumerate([('Lantern Market',.688,-.44),('East Weir',1.93,.686),('Reservoir',1.79,2.643)]):
   xx=x+k*554;f=Frame(xx,1978,531,455,cx,cy,1.3)
   s+=label(xx,1953,t,25,teal,1)+f.border(box(xx,1978,531,455,snow)+street(f,v))+ruler69(f)
 s+=legend62(54,2485,k69[:6],385,23)
 save('before-after',w,h,s+foot69(w,h,'The previous plan also had walking paths round the edges of sites. Those paths are excluded from both street counts.'))
if __name__=='__main__':region();network(False);network(True);compare()

