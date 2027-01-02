"""Branch lines. Buy named groups of surveyed properties in five periods."""
from links62 import *
# Name, first visible period, plan family, mixed character, purchase brief, survey search window.
book=[
 ('Exchange',5,'split',1,'Banks take the freight frontage above Central. Lane houses survive behind the avenue.','.79,-.88 .9,.31 1.45,.41 1.82,.09 2.11,-.15 2.41,-.29 2.42,-.93 2.01,-1.17 1.34,-1.1'),
 ('Lantern Market',2,'fan',1,'The gate toll moves under the fort. Traders build fans of shop lanes beside bridge warehouses.','.24,-.86 .16,-.5 .32,.04 .79,.48 1.09,.23 .98,-.79 .71,-1.11'),
 ('High Court',1,'arcs',0,'A saddle above the crossing leaves the crest to the fort and its court.','-.49,.15 -.24,.89 .02,1.32 .72,1.43 1.2,1.03 1.21,.59 .58,.47 .36,.19'),
 ('Paper Street',2,'fish',1,'Head races supplied presses. The terraces between them now face print shops.','-1.32,-.1 -.31,-.04 .42,.1 .18,-.55 -.33,-.96 -1.14,-.7'),
 ('West Mill',1,'canals',1,'Two mill ponds divided the strips above the outfall. Repair yards occupy the deeper ends.','-2.63,-.42 -1.78,.06 -1.23,-.19 -1,-.78 -1.55,-1.02 -2.36,-1.05'),
 ('Garden Town',1,'green',0,'The north road splits at the cattle green. Orchard lanes remain open through the backs.','-.96,.78 -.26,1.07 -.21,1.58 -.02,2.04 -.15,2.54 -.7,2.69 -.63,2.15 -.98,1.82 -.81,1.34'),
 ('North Steps',2,'comb',1,'Back stairs climb from the old road to teachers’ houses above the fort.','-.48,1.02 .13,1.18 .92,1.19 1.6,1.53 1.45,1.94 1,2.16 .52,1.93 .24,2.29 -.28,2.14'),
 ('East Weir',1,'fork',0,'A mill leat forks at the hill foot. A pointed court faces the dividing wall.','1.16,.62 1.42,1.73 2.05,1.6 2.26,1.09 2.77,.66 2.64,.31 2.15,.16 1.7,.38'),
 ('Lime Wharf',3,'wharf',1,'Lime barges unloaded here. Glaziers take the upper courts and keep freight alleys.','2.22,.23 2.95,.14 3.69,.27 3.76,.69 3.21,.94 3.12,1.24 2.65,.9 2.39,.87'),
 ('Central',3,'tracks',1,'The platforms replace fairground strips. Hotels on the north, sheds to the south.','-.48,-.67 .21,-.54 .74,-.93 1.8,-1.26 1.68,-1.69 .77,-1.75 .26,-1.56 -.11,-1.61 -.68,-1.28'),
 ('Copper Row',3,'yards',0,'Plating works take broad goods sidings. Returning lanes serve the long loading courts.','-3.61,-1.39 -2.45,-.86 -1.37,-.94 -1.17,-1.51 -2.11,-1.72 -2.72,-1.61 -3.56,-1.85'),
 ('Scales',3,'ladder',1,'A weigh house starts an offset ladder of covered markets and small factories.','-2.37,-1.66 -1.54,-1.14 -.54,-.95 -.59,-1.78 -.94,-2.22 -1.72,-2.15 -1.93,-1.96 -2.35,-2.04'),
 ('Switchback',3,'switch',0,'The stopping train serves houses stepping above the side valley.','-2.98,1.11 -2.35,1.6 -1.94,1.45 -1.73,.88 -2.12,.42 -2.43,.61 -2.56,1.02'),
 ('Kiln Yards',3,'triangles',1,'The branch railway clips the clay pits diagonally. Housing fills triangular remnants.','2.61,-1.36 3.49,-1.01 3.72,-1.48 3.52,-2.16 3.15,-2.7 2.63,-2.48 2.68,-1.98 2.31,-1.73'),
 ('South Common',4,'crescents',0,'Building societies lease both sides of the old racecourse. Curved terraces keep its track.','-.29,-1.49 .55,-1.49 .95,-2.04 .65,-2.46 .81,-2.86 .07,-3.05 -.41,-2.71 -.23,-2.24 -.69,-2.1'),
 ('Glasshouse',4,'squares',1,'A nursery lane links three courts. Clinics take over the glass sheds alongside flats.','.83,-1.58 1.56,-1.58 2.44,-1.2 2.68,-1.81 2.16,-2.16 1.87,-2.57 1.4,-2.41 1.06,-2.03'),
 ('Freight Gate',4,'diagonal',0,'A new wholesale road cuts through an older estate and leaves two diagonal fronts.','2.22,-.48 2.87,-.28 3.5,-.22 3.65,-.49 3.52,-1.36 2.53,-1.37 2.49,-1.08 2.14,-1.01'),
 ('Spindle',4,'hex',0,'Workers’ cooperatives pool six plots at a time beside the feeder road.','-2.5,-.73 -2.19,-.32 -2.25,.34 -2.16,.82 -1.64,.53 -1.54,-.31 -1.66,-.55 -1.48,-.97'),
 ('Ink Court',4,'bow',1,'The school occupies a bend between the two markets. Former gardens become booksellers’ courts.','-.8,-1.11 -1.17,-.87 -.89,-.61 -.38,-.33 -.18,-.51 -.31,-.91'),
 ('East Halt',4,'loops',0,'A tram stop brings estate housing arranged in loops to a previously unbuilt terrace.','2.05,1.29 2.35,1.78 2.71,2.16 3.32,1.69 3.6,1.17 3.28,.92 2.72,1.17 2.38,.85')]
# Suburban estates are individually chosen sets along a road or railway with one historic purpose.
fringe=[
 ('Nursery',3,2,(-4.4,1.36),(-3.23,1.13),.19,'Nursery road above the split river'),
 ('Ferry',2,16,(-3.36,1.16),(-3.01,.64),.117,'Ferry landing above the wood'),
 ('Malt',3,3,(-1.76,1.97),(-1.75,2.34),.118,'Malt houses at the ford'),
 ('North halt',4,3,(-1.95,2.85),(-1.79,3.6),.28,'Bus interchange for the pass'),
 ('Cutlers',3,11,(-.41,2.5),(-.56,3.05),.25,'Water mill head race'),
 ('Hill school',4,11,(-.65,3.67),(-.47,3.96),.121,'Upper orchard school'),
 ('Reservoir',4,4,(1.61,2.03),(1.98,3.45),.275,'Upland water main'),
 ('Rangers',4,12,(1.33,2.89),(.86,2.97),.22,'Former forest service housing'),
 ('Brick',4,6,(2.52,1.6),(3,2.58),.204,'Bus line up the brick road'),
 ('Slate',5,12,(2.96,2.7),(3.4,2.68),.139,'Former quarry'),
 ('Stone',4,5,(4.26,.97),(4.97,1.18),.155,'Bridge builders’ cottages'),
 ('Gauges',3,21,(-5.47,-2.44),(-4.85,-2.26),.215,'Goods railway stop'),
 ('Cable',4,1,(-5.23,-1.72),(-3.72,-1.19),.24,'Cable sidings'),
 ('Engineers',4,8,(-4.31,-2.45),(-4.25,-1.33),.216,'Engine repair'),
 ('West End',3,1,(-3.43,-.99),(-2.3,-.75),.176,'Carters’ road'),
 ('Foundry',4,7,(-2.96,-2.04),(-2.01,-1.84),.189,'Foundry workers'),
 ('Bowling',4,3,(-1.72,-1.92),(-1.32,-2.9),.338,'Social club beyond the sidings'),
 ('Rowan',5,10,(-1.91,-4.2),(-.78,-3.87),.248,'Cooperative around a dairy'),
 ('Cricket',4,0,(.25,-2.77),(-.28,-4.32),.225,'Sports ground and pavilion'),
 ('College',4,6,(1.5,-2.21),(1.7,-4.15),.25,'College branch beside rail workshops'),
 ('Airfield',5,10,(1.88,-4.09),(2.35,-4.03),.14,'Glider club'),
 ('Sheds',3,15,(3.47,-2.47),(3.02,-3.49),.169,'Packing sheds'),
 ('Goods halt',4,22,(3.86,-2.92),(4.09,-4.01),.217,'South goods stop'),
 ('Brewery',4,18,(3.48,-1.74),(4.91,-1.09),.29,'Brewery and malt terrace'),
 ('East stop',3,20,(4.51,-1.31),(5.84,-1.99),.247,'Main line station'),
 ('Tollgate',5,7,(4.66,-2.7),(5.65,-3.14),.148,'Service stop'),
 ('Dike',4,9,(4.48,-.61),(4.31,-1.39),.11,'Old flood refuge'),
 ('Lock',3,15,(3.53,.35),(3.24,-.44),.161,'Lock keepers’ terraces')]
# Lanes carry both the last urban plots and detached, very small inhabited groups. Entries are survey km.
villages=[
 ('Toll',1,8,(-4.68,-4.45),.217),('Pines',1,0,(-5.66,4.11),.14),('Bells',1,9,(5.06,3.17),.184),('Cut',2,10,(4.42,-4.11),.206),('Ford',1,8,(-4.64,4.71),.139),('Weavers',2,3,(-1.79,4.7),.176),('Hops',1,2,(-5.63,1.3),.152),('Grain',1,0,(-.12,-5.42),.164),('Pit',3,9,(4.67,1.98),.168),('Tank',3,13,(-2.53,-2.69),.143)]
# Small crossroads, signal boxes and farmyards, each anchored on an existing line.
for j,arr in {0:[(-3.1,2.77),(-3.69,2.9),(-.33,-4.8)],1:[(-5.79,-1.82),(5.54,-1.42)],2:[(-4.92,1.41),(-2.95,1.19)],3:[(-1.66,4.04),(-1.87,5.53),(-2.25,-4.64),(-1.74,-3.61)],4:[(1.79,4.44),(1.9,5.56)],5:[(5.67,1.4)],6:[(3.27,3.83),(1.04,-4.93)],7:[(-5.42,-4.24),(-3.55,-2.46)],8:[(-4.35,2.31),(-4.46,-3.89),(-4.21,-.82)],9:[(5.67,3.78),(4.7,-3.01)],10:[(-3.37,-4.53),(.75,-3.78),(5.66,-4.48)],11:[(-.35,4.7)],12:[(-2.46,3.33),(.15,3.03),(4.33,2.85)],15:[(2.71,-5.23)],16:[(-3.04,-.39)],20:[(-2.78,1.96),(-5.37,2.75)],21:[(-5.91,-2.55)],22:[(4.07,-4.72)]}.items():
 for p in arr:villages.append(('Farm '+str(len(villages)-9),2 if j<20 else 3,j,p,.083+.009*(len(villages)%4)))
# Former smallholdings that remain low even after neighbouring properties are redeveloped.
pockets=[
 ('Stalls','Stables where the market road meets the common','.15,-1.46 .34,-1.61 -.03,-1.7 -.4,-1.43 -.37,-1.39'),
 ('Founders','Low brick cottages on the incline above the copper works','-2.69,-1.45 -1.45,-1.65 -1.52,-1.77 -2.08,-1.71 -2.67,-1.54'),
 ('Bakers','Mill village between causeway and ditch','-2.57,-.74 -2.09,-.53 -1.36,-.64 -1.81,-.6 -2.18,-.44 -2.56,-.61'),
 ('Sawyers','Single row on the old timber drift','-.95,1.48 -.62,1.33 -.66,1.23 -1.17,1.46 -1.04,1.57'),
 ('Canons','Long leases on the collegiate pasture','.08,2.16 .53,1.98 1.12,2.06 1.4,2.18 .87,2.12 .28,2.21'),
 ('Starch','Mill cottages below the station','-1.07,-.51 -.62,-.7 -.43,-.61 -.66,-.79 -1.07,-.63'),
 ('Pilots','A few plots spared by wharf clearance','2.75,.16 3.5,.37 3.36,.49 2.65,.31'),
 ('Orchard','Fruit growers above the switchback','-3.23,1.15 -2.72,1.18 -2.49,1.42 -2.8,1.27 -3.24,1.28'),
 ('Gardeners','Old glasshouse leases at the nursery gate','1.22,-2.35 1.9,-2.54 1.96,-2.73 1.68,-2.58 1.28,-2.54'),
 ('Coopers','Yards behind the cooperage','2.84,-1.44 2.97,-1.55 3.64,-1.97 3.66,-1.81 3.04,-1.49'),
 ('Beech','Retained villa leases above High Court','-.33,.38 -.32,1.06 .29,1.39 .05,.93 .16,.57'),
 ('Reed','Reed beds let as garden tenancies','1.73,1.85 1.98,2 2.21,1.27 2.4,1.09 2.6,.81 2.31,.8 2,1.24'),
 ('Wool','Mill housing along the wool road','-2.57,.98 -2.05,.74 -2.2,.54 -2.68,.41'),
 ('Bush','Garden terraces beside the lower station','-.23,-2.84 .64,-2.67 .86,-2.42 1.18,-2.53 .68,-2.99 .27,-3.1'),
 ('Willow','Rail allotment cottages in former gardens','-.78,-1.8 -.99,-1.84 -1.24,-2.07 -1.82,-2.25 -1.69,-2.46 -.85,-2.29'),
 ('Grange','Smallholdings sold individually along the glass road','1.74,-1.76 2.06,-1.65 2.46,-1.98 2.73,-2.54 2.22,-2.43 1.51,-2.37'),
 ('Pool','Baths on the old oxbow','2.85,.73 3.06,1.18 3.45,1.14 3.5,.92 3.32,.79'),
 ('Slip','Canal workers above the old slipway','2.99,-.58 3.49,-.61 3.58,-1.24 3.93,-.96 3.67,-.02 3.18,-.16')]
# Held out of the first land sale. These are buyer instructions, never the resulting boundary.
preserved=[
 ('Fort orchard','.08,.77 .33,.59 .61,.81 .79,1.56 .53,1.87 .42,1.19 .14,1.03'),
 ('Old drove','-.81,1.51 -.21,1.83 -.4,2.36 -.93,2.12 -1.4,2.01 -1.32,1.72'),
 ('Irrigated flats','-2.34,-.29 -1.95,-.62 -1.38,-.46 -1.01,-.51 -1.03,-.14 -1.92,.16 -2.61,.41'),
 ('Pumping station','2.21,-.24 2.25,-.45 2.62,-.72 2.92,-.11 2.89,.37 2.33,.3'),
 ('Old pit','2.74,-1.55 3.15,-1.72 3.2,-2.16 3.72,-2.34 3.47,-2.66 2.55,-2.89 2.89,-2.13'),
 ('Garden leases','-.91,-2.72 -.58,-1.84 -.1,-1.6 -.14,-2.21 .26,-2.56 -.33,-2.71'),
 ('Freight triangle','-2.91,-1.25 -2.56,-1.34 -2.21,-1.85 -2.92,-1.97'),
 ('Waterworks','2.33,.89 2.86,.54 2.71,.25 2.2,.11 2.22,.56'),
 ('High pasture','2.02,1.55 2.8,1.31 3.58,1.88 2.78,2.89'),
 ('Burial ground','-.08,-.73 -.01,-.98 -.65,-1.49 -.98,-1.38 -.57,-.99'),
 ('Orchard strips','1.7,-2.18 2.05,-2.21 2.26,-2.12 2.49,-2.78 1.93,-2.83'),
 ('Wash','-2.38,1.63 -2.1,1.16 -2.19,.91 -1.92,.93 -1.73,1.44 -1.97,1.8')]
def title(g):return max(pieces(g),key=lambda p:p.area)
def allocate(q):
 # Divide before occupation, then preserve a record of who took which holdings.
 holds=q['plots'];points=q['xy'];record=[]
 left=~sh.contains_xy(join(polygon(t) for _,t in preserved),*points.T)
 def take(ask,n,stage,reason,group):
  ix=np.flatnonzero(sh.contains_xy(ask,*points.T)&left);left[ix]=False
  record.append(dict(name=n,group=group,phase=stage,reason=reason,lots=ix.tolist()))
  return join(holds[ix])
 es=[take(polygon(s),n,4,t,'suburb')for n,t,s in pockets]
 prior=record[:];record=[]
 ds=[None]*len(book)
 for index in [18,*range(18),19]:
  n,j,d,m,t,a=book[index]
  ds[index]=take(polygon(a),n,j,t,'dense')
 record.insert(18,record.pop(0))
 record+=prior
 for n,j,r,a,b,w,t in fringe:
  axis=(roads+railways)[r]
  g=substring(axis,axis.project(P(a)),axis.project(P(b)))
  es.append(take(margin(g,w*(.83 if n in ('Reservoir','West End','College','North halt')else .47)),n,j,t+' on '+('road '+str(r+1)if r<20 else 'track '+str(r-19)),'suburb'))
 vs=[]
 for n,j,i,a,w in villages:
  p=about((roads+railways)[i],*a)
  vs.append(take(p.buffer(w*1.12),n,j,('Farm access' if n.startswith('Farm')else 'Village')+' on '+('road '+str(i+1)if i<20 else 'track '+str(i-19)),'rural'))
 return ds,es,vs,record
def build():
 q=base();ds,es,vs,log=allocate(q)
 # Original holdings clipped by prior site rights, then the rail cut and motorway.
 fixed=join(list(sites.values()))
 dry=frame.difference(join([q['steep'],quay,park,wall,cut,tracks,fixed]))
 land=[]
 for j,order in enumerate([ds,es,vs]):
  arr=[]
  for g in order:
   h=g.intersection(dry)
   arr.append(largest(h,.003 if j<2 else .005))
  land.append(arr)
 for n,i in zip(sites,[6,6,10,16,9,10]):
  land[0][i]=join([land[0][i],sites[n].difference(blocked)])
 reg=[sealed(join(g))for g in land]
 for r,g in zip(log,sum(land,[])):r['km2']=round(g.area,5)
 excluded=join([*reg,wall,park,cut,tracks])
 woods=q['wood'].difference(excluded)
 scrub=q['scrub'].difference(excluded)
 built=sealed(join([*reg,wall]))
 # Retain the prior lines for testing. They include all holdings whether purchased or not.
 pre=[*sh.boundary(q['plots']),q['steep'].boundary,quay.boundary,cut.boundary,tracks.boundary,park.boundary,wall.boundary,*sh.boundary(list(sites.values()))]
 return dict(dense=reg[0],sub=reg[1],rural=join([reg[2],wall]),built=built,ds=land[0],es=land[1],vs=land[2],record=log,cause=pre,wood=woods,scrub=scrub,water=water,highway=ways+ramps,road=roads,rail=railways,flow=flows)
if __name__=='__main__':
 from sketch62 import simple
 r=build()
 for k in ['ds','es','vs']:
  print(k,sum(g.area for g in r[k]),np.round([g.area for g in r[k]],3))
 print('overlap',sum(r[k].area for k in ('dense','sub','rural'))-r['built'].area, 'rural',r['rural'].area)
 diagnose('B62',r)
 render(Path('/tmp/maia62/new.png'),1050,1050,simple(Frame(0,0,1050,1050,0,0,12),r))

