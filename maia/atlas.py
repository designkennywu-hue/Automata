from links61 import *
from shapely.ops import nearest_points
burg='#be5a40';wine='#8c3828';sea='#7cbeca';fir='#4b7660';palm='#8fab75';slate='#2b4851';farm='#ecdaab';paper='#fcfbf5';grass='#b4c6a1';road='#ba6b3d';sub='#c6ccc4'
summary={
'A':('A market in a mountain bowl','Orchards run up to the railway. The banks occupy a terrace between the old market and a river crossing.','The rim frames the towers. The pass needs long cuts and tunnels.'),
'B':('A mill town that became a port','A canal brought grain to the mills. The exchange grew beside the canal road, above the rail approach to the river.','The clearest journey to a separate town. A long bridge and narrow bank passages need care.'),
'C':('A castle facing a rail city','An old crossing lies below a hill fort. Offices replace freight land between the south bank and the rail yards.','The strongest contrast across water. The crowded south bank leaves little room for yards.')}
growth={'A':[
('Water first','A hillside spring feeds orchard strips. The separate press town trades at the eastern pass.'),
('Market road','Caravans stop where the pass road meets the river road. Stalls become Lantern Market.'),
('Packing line','The railway takes fruit out of the basin. Kilns and new houses follow the southern sidings.'),
('Second bank','Schools cross the water and workshops climb towards Garden Town. The bypass avoids the gate.'),
('Exchange','The crossing and the merchants bring finance to the level terrace. Steps lead back down to the park.')],
'B':[
('First ford','A farming settlement controls the eastern approach above the wooded floodplain.'),
('Mill channel','A headgate diverts water southwest. Mills and a market occupy the raised bank beside the old road.'),
('Canal port','Warehouses and garden courts form long strips. Rail cuts across the channel to the outer town.'),
('Freight moves','Lorries use the outer arc. The yards behind the station become workshops and apartments.'),
('Trading houses','Canal merchants finance the diagonal office avenue. The old quays become a public route to the locks.')],
'C':[
('Hill lookout','A fort watches a bend. Far to the northwest, a walled market collects tolls at a separate pass.'),
('Bridge market','The road descends from the gate. Shops cluster on the lower south bank across from the fort.'),
('Rail junction','The station draws warehouses to the flatter south. Workers settle the side valley.'),
('Outer route','Freight moves to the bypass. Housing and terraces climb the slopes between the streams.'),
('Station offices','The freight road becomes a bank avenue. Cut-throughs in the former yards connect it to the bridge.')]}
def indexed(k,r):
 h=list(r['heights']);o,a=geo(k);icons=[]
 for i,(off,H) in enumerate([(-.32,130),(.13,174),(.43,112)]):
  target=sh.Point(local(o,a,off,.09 if i!=1 else -.085))
  hit=min((j for j,b in enumerate(h)if b[0]==0 and b[4]>=2000 and b[3]>41),key=lambda j:target.distance(sh.Point(h[j][1:3])))
  rec=list(h[hit]);rec[3]=H;h[hit]=tuple(rec);icons.append(rec)
 r['heights']=h;r['towers']=icons
 def mark(j):return r['centres'][j]
 r['landmarks']=[('Exchange tower',icons[1][1:3]),('Station clock',r['central']),(['Terrace bell','Lock house','Hill fort']['ABC'.index(k)], mark(5)if k!='B'else r['access'].coords[-1]),('Market lights',mark(1)),('Garden porch',mark(3)),('Pavilion',mark(8)),('Gate tower',r['gate']),('Print stall',mark(2)),('Mill repair',old[k]),('Statue',mark(0))]
 # Junction symbols refer to two explicitly selected grade-separated access sites.
 r['ramps']=[r['hw'].intersection(r['roads'][i])for i in {'A':[1,3],'B':[1,2],'C':[1,4]}[k]]
 v=line([centre[k],old[k]]);r['chord']=v
 g=v.difference(r['outer'].union(r['town']).union(r['villages']));r['gap']=max(lines(g),key=lambda a:a.length)
 r['open']=v.intersection(r['farms']);r['nfields']=sum(t.intersection(v).length>.0001 for t in r['fields'])
 # Five actual long axes, with exact endpoints on road, rail, the river or named places.
 r['views']=[('River',streams(k)[0].intersection(bounds)),('Avenue',r['ave']),('Gate',line([centre[k],r['gate']])),('Rail',r['railway'].intersection(bounds)),('Hill',line([mark(5),icons[1][1:3]]))]
 return r
def getplan(k):return indexed(k,join(restore(k)))
def dashes(f,g,c,w,dash):return f.geom(g,'none',c,w,'stroke-dasharray="'+dash+'"')
def circlemark(f,p,n,clr=slate,rad=14):return badge(*f.pos(*p),n,rad,clr)
def paths(f,r,small=False,detail=False):
 k=r['k'];s=''
 w=max(2.2,.026*f.p)
 if not small:
  s+=f.geom(r['farmtracks'],'none','#a0926c',max(.63,f.p*.0028))
  s+=f.geom(r['walks'],'none','#748475',max(.65,f.p*.004))
  s+=f.geom(r['local'],'none',snow,max(.95,.008*f.p))
  if detail:s+=f.geom(r['local'],'none','#9da398',.85)
 s+=f.geom(r['main'],'none',snow,w+1.6)+f.geom(r['main'],'none',road,w*.66)
 s+=f.geom(r['ave'],'none',burg,max(2,.05*f.p))
 s+=f.geom(r['travel'],'none',wine,max(2.4,.022*f.p))
 s+=f.geom(r['hw'],'none',snow,w+2.7)+f.geom(r['hw'],'none',slate,w+1.1)+f.geom(r['hw'],'none',snow,max(.65,w*.28))
 s+=f.geom(r['railway'],'none',snow,w+1.2)+f.geom(r['railway'],'none',rail,w)+dashes(f,r['railway'],snow,w*.4,'5 6')
 s+=f.geom(r['access'],'none',teal,max(1.8,.009*f.p))
 s+=dashes(f,r['crossings'],teal,max(2,.009*f.p),'4 3')
 for g in r['ramps']:
  if not g.is_empty:s+=circle(*f.pos(*g.coords[0]),max(4,.053*f.p),'none',ink,2)
 for c in (r['central'],xyat(r['station'])):
  x,y=f.pos(*c);d=max(4,.046*f.p);s+=box(x-d,y-d,d*2,d*2,snow,rail,max(2,d*.24))
 return s
def background(f,r,small=False,detail=False):
 k=r['k'];s=contours(f,k,False)
 s+=f.geom(r['wood'],'#96b58f','none',0,'opacity=".65"')
 if not small:
  gs=r['fields']
  if detail:gs=[g for g in gs if g.intersects(sh.box(*f.b))]
  for j,c in enumerate(['#ecd39b','#eadcb4','#ecdba6','#d5d59d','#efe4bf','#e2ce99']):
   s+=f.geom(gs[j::6],c,'#b2a377',.58 if not detail else 1.1,'opacity=".74"')
 s+=f.geom(r['outer'],sub)
 for i,g in enumerate(r['ds']):
  s+=f.geom(g,['#e5a07f','#819597','#8da4a4','#96a8a4','#8a999f','#87a19a','#92a19f','#8a999c','#9cb5a6','#a5a4a0','#8ca7a8','#859a9f'][i],slate,.82)
 s+=f.geom(r['villages'],'#c4936f')+f.geom(r['town'],'#d9a777')+f.geom(r['ring'],'#c18455',wine,2)
 s+=f.geom(r['reserve'].intersection(bounds),'#e5d8c1')
 s+=f.geom(r['spaces'],'#e1e7bc','#73886d',.8)
 s+=f.geom(r['water'],sea,'#4888a1',1)
 return s
def overview(f,r,labels=True,small=False):
 k=r['k'];s=background(f,r,small)+paths(f,r,small)
 if labels:
  for j,p in enumerate(r['centres'][:12]):s+=circlemark(f,p,j+1,wine if j==0 else ink,16)
  s+=circlemark(f,old[k],13,wine,17)
  for i,p in [(0,'N  ↑')]:s+=box(f.x+18,f.y+18,70,36,snow)+label(f.x+31,f.y+44,p,22,ink,1)
  s+=bar(f.x+26,f.y+f.h-27,'1 km',f.p)
 return f.border(s)
def facts(r):
 k=r['k'];return [f"{r['dense'].area:.2f} dense",f"{r['ds'][0].area:.2f} financial inside it",f"{r['outer'].area-r['dense'].area:.2f} suburban",f"{r['town'].area+r['villages'].area:.2f} rural built",f"{r['outer'].area+r['town'].area+r['villages'].area:.2f} total"]
def key(s,x,y):
 for c,w,l in [(slate,120,'City'),('#e5a07f',165,'Finance'),(sub,175,'Suburb'),('#c18455',200,'Old Town'),(farm,165,'Fields'),('#96b58f',170,'Woods'),(sea,155,'Water'),(wine,195,'Old road'),(road,158,'Main'),(rail,142,'Rail'),(ink,204,'Highway')]:
  s+=box(x,y-17,24,17,c)+label(x+33,y,l,20,mut);x+=w
 return s
def pair(k):
 r=getplan(k);a,x,y,real=refsites[k];o=Atlas(a)
 W,H=2890,2010
 s=head(W,k+'    /    '+titles[k],summary[k][1], 'REGION    /    '+k)
 f=Frame(46,255,1374,1374,0,0,8);g=Frame(1470,255,1374,1374,*xy(a,x,y),8000)
 s+=label(46,226,'Maia    /    '+summary[k][0],32,ink,1)+label(1470,226,'Real place    /    '+real,32,ink,1)
 s+=overview(f,r)+g.map(o,'medium')+bar(g.x+25,g.y+g.h-27,'1 km',g.p*1000)
 s+=key('',47,1689)+label(2005,1689,'Double line   /   bypass       ○   access       □   rail station       N ↑',22,mut)
 for j,name in enumerate([v[0]for v in base]+['Old Town']):
  x=68+398*(j%7);y=1756+64*(j//7);s+=badge(x,y-8,j+1,17,wine if j in [0,12]else ink)+label(x+34,y,name,24,ink,1)
 s+=stroke(45,1852,W-45,1852,mut)+label(48,1916,'Land in km²    /    '+'    •    '.join(facts(r)),28,teal,1)
 s+=label(W-50,1916,'8 × 8 km each    /    same scale',26,ink,1,'end')
 render(out/k/'region.png',W,H,s+credit(W,H,'Concept at left, mapped land use at right    /    blank land in OSM may lack tags'))
if __name__=='__main__':
 for k in 'ABC':pair(k)
