"""Sequence, linework, close views and movement plates from one survey."""
from show62 import *
families=['Offset office blocks','Market fan','Hill arcs','Herringbone','Mill races','Nested greens','Stair comb','Forked lanes','Wharf courts','Platform strips','Loading yards','Staggered ladder','Hairpin terraces','Clay triangles','Paired crescents','Linked squares','Wholesale diagonal','Six-sided courts','Bow lanes','Tram loops']
def districts(r):
 d=585;w=3240;h=3020
 s=header(w,'05     /     STREET PATTERNS','Twenty pieces of the same city','Each cut spans 680 m. White streets, dark through routes, dotted paths and a pale wash outside the district. Read across before checking the key.')
 for i,(u,v,a) in enumerate(centres):
  if i in [2,6,10,13,16,19]:u,v={2:(.83,.84),6:(.82,1.58),10:(-1.71,-1.38),13:(3.18,-1.52),16:(2.82,-1),19:(2.76,1.28)}[i]
  x=54+i%5*635;y=210+i//5*630;f=Frame(x,y,d,d,u,v,.68)
  b=B(*f.b)
  g=box(x,y,d,d,'#ebe8d9')+f.geom(r['built'],'#c1c7c0')+f.geom(r['ds'][i],'#42646a')
  g+=f.geom(water,wet)+f.geom(pick(r['local'],b),'none',snow,4.3)+dashed(f,pick(r['paths'],b),2.5,'#456651','3 5')
  g+=f.geom(pick(roads+byways,b),'none','#253e45',7)+f.geom(pick(railways,b),'none',trackink,10)
  g+=f.geom(list(sites.values()),'#bcb2c4',siteink,2)
  s+=f.border(g)+badge(x+25,y+25,i+1,19,pine)
 for i,n in enumerate(families):
  x=54+i%5*635;y=2747+i//5*51
  s+=label(x,y,str(i+1).zfill(2)+'     '+book[i][0],22,ink,1)+label(x+252,y,n,21,pine)
 render(out/'districts.png',w,h,s+foot(w,h,'680 m squares  /  North up  /  Street intent at regional scale. Frontages and individual junctions come later.'))
def history(r,q):
 w=3150;h=1030;d=580
 s=header(w,'06     /     GROWTH','One bridge drew the market. Two railways changed its size.','Ochre shows the new land in each period. Earlier purchases turn slate. The final highway cuts across fields and earlier streets.')
 for i,(n,t) in enumerate([
 ('Tolls and mills','Two towns guard different crossings. The first mill villages use the level banks.'),
 ('The bridge road','Sellers collect below the fort. Workshops occupy drained strips on the south bank.'),
 ('Station land','The first line follows the side valley. A freight branch reaches the copper works.'),
 ('Filling the gaps','Housing takes selected garden leases and former yards. The flood meadows stay open.'),
 ('A new front','Freight moves to the bypass. Banks replace sheds. The south rail cut splits the kiln plots.')]):
  x=54+615*i;y=215;f=Frame(x,y,d,d,0,0,12)
  g=box(x,y,d,d,mist)+f.geom(q['wood'],forest)+f.geom(water,wet)
  # Remove the future cuts until they actually happen.
  for j in range(i+1):
   key=tuple(z for z in r['record']if z['phase']==j+1 and z['km2'])
   if i<4:
    a=join(q['plots'][sum([t['lots']for t in key],[])]).difference(join([quay,q['steep'],park]))
    if i>=2:a=a.difference(join([margin(l,.014)for l in railways[:2]]))
   else:a=join([b for b,z in zip(r['ds']+r['es']+r['vs'],r['record']) if z['phase']==j+1])
   g+=f.geom(a,'#be5230' if j==i else '#656e72')
  g+=f.geom(wall,'#be5230'if not i else '#656e72')+f.geom([roads[k]for k in [[0,1,2,8],[0,1,2,3,4,5,8,11],list(range(15)),list(range(20)),list(range(20))][i]],'none',umber,1)
  if i>=2:g+=haloed(f,railways[:2 if i<4 else 3],1.6,trackink)
  if i==4:g+=haloed(f,ways,2.6,clay)
  s+=f.border(g)+label(x,838,str(i+1)+'    '+n,29,ink,1)+paragraph(x,878,t,52,22,29,mut)
 render(out/'growth.png',w,h,s+foot(w,h,'All five frames span 12 km. The dates are relative. Early frames show land claims before the later railway and highway cuts.'))
def zoom(r,q):
 w=3060;h=1440;d=950
 s=header(w,'07     /     THREE EDGES','Where the pieces meet','Each panel spans 2.4 km. The same road colours and field dimensions carry through all three.')
 for j,(u,v,n,t,pins)in enumerate([
  ((.48),.09,'01   The old bridge','From Lantern Market the old road crosses 94 m of water and turns under the fort. Steps climb through the orchard. The bank path runs on below the first offices.',[(fort,'Fort'),(market,'Market'),((1.31,-.42),'Exchange'),((.09,.12),'River walk')]),
  (-2.32,-1.24,'02   Copper Row','A branch line threads between the prison road and loading courts. Houses stop at the drainage ditch. The goods road passes over the tracks and reaches a full exit.',[((-2.18,-1.09),'Copper works'),((-1.56,-1.85),'Scales'),((-2.79,-.52),'Mill ditch'),((-3.01,-2.11),'Exit')]),
  (-3.88,2.79,'03   The second gate','The rail stop stays below the wall. A farm lane leaves the gate road before it enters the market. Orchards and the mill stream hold the gap between the railway and the town.',[(town,'Old market'),((-4.23,2.47),'Station'),((-3.87,3.04),'Gate'),((-3.29,2.16),'Mill stream')])]):
  x=54+j*999;y=217;f=Frame(x,y,d,d,u,v,2.4)
  g=landpaint(f,r,q)+townpaint(f,r)+transit(f,r)
  g+=haloed(f,trip,5,pine)
  if j==0:
   g+=haloed(f,bridge,9,pine)+circle(*f.pos(*fort),9,pine)+circle(*f.pos(*market),9,clay)
  if j==2:g+=circle(*f.pos(*pair(gate)),9,clay)
  for p,l in pins:g+=tag(f,p,l,21,ink,-14 if p in [town,market,fort] else 0)
  s+=f.border(g)+bar(x+22,1145,'500 m',f.p*.5)+label(x,1216,n,32,ink,1)+paragraph(x,1261,t,82,22,30,mut)
 render(out/'edges.png',w,h,s+foot(w,h,'Green stroke = old road    /    Red double line = motorway    /    Plum broken line = railway    /    Lilac = reserved grounds.'))
def access(r,q):
 w=2660;h=1710;s=header(w,'08     /     ACCESS','Through routes and all turns','Two divided highways, ten local exits, a crossing with eight directed turns and a station outside the gate. Other road crossings have no ramps.')
 f=Frame(54,211,1350,1350,0,0,12)
 g=landpaint(f,r,q,False)+f.geom(r['built'],'#c9bcae')+transit(f,r)+haloed(f,trip,3,pine)
 for i in range(10):
  a=turns[i*4][0];j,k=[int(x[1:])-1 for x in a.split(' × ')]
  l=ways[j].intersection(roads[k])
  g+=badge(*f.pos(*pair(l)),i+1,14,clay)
 s+=f.border(g)+bar(78,1539,'2 km',225)
 for i in range(11):
  x=1450+i%3*390;y=216+i//3*347
  if i==10:p=ways[0].intersection(ways[1]);n='Stack';width=1.27
  else:
   n=turns[i*4][0];j,k=[int(x[1:])-1 for x in n.split(' × ')];p=ways[j].intersection(roads[k]);width=1.11
  f=Frame(x,y,362,270,p.x,p.y,width)
  g=box(x,y,362,270,'#e9ebdf')+f.geom(water,wet)+f.geom(r['built'],'#d7cbbb')
  g+=f.geom(roads,'none',umber,4)+dashed(f,railways,3,trackink,'4 3')+haloed(f,express,3,ink)
  for j,a in enumerate(ramps):
   if (i<10 and j//4!=i) or (i==10 and j<40):continue
   col=clay if j%2 else pine
   g+=haloed(f,a,2.9,col)
   A,D=[np.array(f.pos(*pair(a.interpolate(v,normalized=True)))) for v in (.51,.56)]
   v=(D-A)/np.linalg.norm(D-A);k=v[::-1]*[1,-1]
   g+=path(points([D+8*v,D-6*v+k*5,D-6*v-k*5])+'Z',col)
  s+=f.border(g)+label(x,y+304,(str(i+1).zfill(2)+'   'if i<10 else '')+n,23,ink,1)
 s+=label(2237,1321,'Every exit',27,pine,1)+paragraph(2237,1361,'Two off, two on. Arrows show direction. Each detail spans 1.11 km. The stack spans 1.27 km.',28,22,31)
 render(out/'access.png',w,h,s+foot(w,h,'Directions are a plan for access. Grades, sight distance and bridge clearances have not been checked.'))
if __name__=='__main__':
 r=finalmap();q=basecol(r);districts(r);history(r,q);zoom(r,q);access(r,q)

