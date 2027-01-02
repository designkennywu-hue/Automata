"""Maia B69. Through lines, estate roads, public courts and rights of way.
Distances in km, north positive. No calls to the B62 district filler."""
from region68 import *
import count69 as census
from collections import defaultdict,Counter
from shapely.ops import substring,nearest_points
out=shots.parent/'B69';out.mkdir(parents=True,exist_ok=True)
b68,soil=current()
names69=[x['name']for x in b68['record']]
def shift(g):
 a=sh.get_coordinates(g);t=np.abs(a[:,0]+3.03)
 a[:,1]+=.188*np.where(t<.97,(1+np.cos(t*np.pi/.97))*.5,0)
 return L(a)
motor=[shift(ways[0]),ways[1]]
dual=[[g.offset_curve(-.0063),g.offset_curve(.0063).reverse()]for g in motor]
# Use the B62 ramp construction on the realigned corridor, with two more
# compact diamonds. Keep the old axes for the rest of the line.
def diamonds(westernRun=.243):
 import types,links62 as old
 scope=dict(vars(old),carriages=dual,ways=motor)
 built=types.FunctionType(old.exits.__code__,scope)()
 for e,i,j,run,offsets in [(1,0,7,.251,[-.096,.134]),(8,1,1,westernRun,[-.072,.121])]:
  r=roads[j];p=motor[i].intersection(r);x=r.project(p)
  for d,l in enumerate(dual[i]):
   y=l.project(p)
   for h,sg in enumerate([-1,1]):
    l0=run*(1+sg*.13*(1-2*d));z=y+sg*l0;a=pair(l.interpolate(z))
    t=tangent(l,z);v=tangent(l,y);b=pair(r.interpolate(x+offsets[d]))
    g=cubic(a,a-sg*t*l0*.48,b+sg*v*l0*.32+.016*v[::-1]*[1,-1],b)
    idx=4*e+2*d+h
    built[idx]=(*built[idx][:3],g if sg<0 else g.reverse())
 return built
junctions=diamonds()
slips=[u[-1]for u in junctions]
freeway=join([g.buffer(.026)for g in motor]+[g.buffer(.010)for g in slips])
grounds=[g for arr in b68['grounds'].values()for n,g in arr]
fixed69=join([park,water,tracks,freeway,*sites.values(),*grounds])
# The grade-separated roads in this sketch never generate a surface junction.
def vec(g,d):
 a=pair(g.interpolate(max(0,d-.004)));b=pair(g.interpolate(min(g.length,d+.004)))
 return (b-a)/max(.000001,math.dist(a,b))
def surf(R):return [(c,g)for c in census.ranks[2:]for g in R[c]]
def near(arr,p):
 g=min(arr,key=p.distance);return g.interpolate(g.project(p))
def survey():
 R=defaultdict(list,motor=sum(dual,[]),ramp=slips)
 axes={};aims=[];notes=[]
 def lay(n,c,t,a=None,b=None,why='',smooth=True):
  points=seq(t) if type(t)==str else np.array(t,float)
  for end,road in [(0,a),(-1,b)]:
   if road is None:continue
   v=P(points[end]);u=(axes[road]if isinstance(road,str)else roads[road] if isinstance(road,int)else road)
   points[end]=pair(u.interpolate(u.project(v)))
  g=bend(points)if smooth and len(points)>2 else L(points)
  axes[n]=g;R[c].append(g);notes.append((n,c,g))
  if why:aims.append((P(g.coords[-1]),why))
  return g
 # Highway edge access, separated from the ramp noses.
 for n,t,a,b in [
 ('Brick frontage','3.29,1.27 3.34,1.113 3.445,.89 3.602,.604 3.702,.368 3.707,.078 3.642,-.358 3.548,-.702 3.51,-1.03',17,1),
 ('West service','-4.68,-1.59 -4.45,-1.726 -4.074,-1.805 -3.742,-1.954 -3.57,-2.135 -3.49,-2.299',1,7),
 ('Goods bypass','2.91,-3.6 3.23,-3.35 3.62,-3.43 3.88,-3.49 4.04,-3.53 4.38,-3.68',15,9),
 ('Orchard road','-.94,-3.46 -.67,-3.55 -.35,-3.58 .03,-3.64',10,0),
 ('Kiln frontage','3.56,-2.38 3.78,-2.32 3.95,-2.12 3.99,-1.77',7,18)]:
  lay(n,'collector',t,a,b)
 # Earlier cross-country lanes, with survey roads in the two plains.
 # Replace existing sweeping diagonals here, retain links beyond the plain.
 resurvey={19,20,21,22,31,32,33,34,35,37,41,45}
 for i,g in enumerate(byways):
  if i not in resurvey:R['local'].append(g)
 for n,t,a,b in [
 ('West dairy','-5.55,-1.7 -5.54,-2.75 -5.5,-3.77 -5.31,-4.2',1,7),
 ('Tithe','-4.87,-1.58 -4.86,-2.38 -4.85,-3.23 -4.85,-3.93',1,7),
 ('Pump','-5.55,-2.79 -4.86,-2.78 -4.24,-2.77','West dairy',8),
 ('Cow lane','-5.52,-3.59 -4.85,-3.58 -4.38,-3.57','West dairy',7),
 ('Sheaf','-4.29,-3.26 -3.53,-3.265 -3.18,-3.26 -2.43,-3.21 -2,-3.25',8,13),
 ('Presser','-3.22,-4.5 -3.19,-3.99 -3.18,-3.26 -3.17,-2.98 -3.01,-2.82',10,13),
 ('East dyke','5.48,-1.38 5.46,-1.98 5.44,-2.7 5.44,-2.98',1,7),
 ('Lint','4.46,-2.21 5.45,-2.25 6.25,-2.26',9,None),
 ('Scales farm','4.3,-4.24 4.67,-4.42 4.68,-4.129 4.68,-3.914',9,None),
 ('Barns','3.01,-3.78 3.69,-3.8 4.31,-3.82',15,9),
 ('South meadow','1.64,-3.71 2.28,-3.68 2.29,-4.02',6,10),
 ('New cut','-.95,-3.09 -.51,-3.14 -.25,-3.28 -.25,-3.82',13,10),
 ('Old Wharf','1.02,-.72 1.10,-.6 1.28,-.47 1.52,-.41 1.84,-.42 2.18,-.36',1,6)]:
  lay(n,'local',t,a,b,why='stock gate' if n=='Scales farm' else '',smooth=n=='Old Wharf')
 lay('Ridge','local','2.366,2.961 2.238,2.72 2.122,2.26 1.922,1.776 1.24,1.59',12,5)
 for i,g in enumerate(roads):
  R['avenue' if i in [0,1,3,4,5,6,7,9,11,15] else 'collector'].append(g)
 # Collectors run between actual destinations. Keep the north and south
 # forecourts independent, feed the two platform sides from different angles.
 for n,t,a,b in [
 ('East bank','.79,-.14 1.01,-.09 1.33,-.11 1.672,-.18 2.155,-.25',0,6),
 ('Bond','1.91,-1.72 1.88,-1.19 1.80,-.81 1.74,-.43 1.67,-.18',7,'East bank'),
 ('Central north','-.14,-.66 .14,-.88 .48,-1.009 .81,-1.055 1.21,-1.10 1.74,-1.146 2.39,-1.158',1,6),
 ('Fair','-.52,-1.22 -.05,-1.38 .47,-1.51 1,-1.57 1.52,-1.62 1.99,-1.54',11,6),
 ('Market fan','.765,.28 .595,-.013 .54,-.401 .462,-.76 .392,-1',0,'Central north'),
 ('Press','-1.9,-.6 -1.515,-.623 -1.22,-.535 -.54,-.32 -.126,-.235 .34,-.145 .76,-.26',3,0),
 ('Toll','.21,-.54 .32,-.34 .49,-.263 .582,-.205 1.072,-.423 1.26,-.48',1,'Old Wharf'),
 ('High gate','-.41,.947 -.138,1.116 .173,1.126 .572,1.086 1.142,.973',0,4),
 ('Orchard rise','-.821,1.148 -.708,1.381 -.545,1.631 -.339,1.76 -.302,2 -.197,2.157 -.27,2.503 -.576,2.522',0,11),
 ('Scholars','.262,1.12 .391,1.356 .382,1.85 .634,2.128 1.241,2.093 1.684,2.068','High gate',4),
 ('Head race','1.174,1.19 1.587,1.054 1.986,1.064 2.373,1.06 2.924,.914 3.464,.755',4,5),
 ('Weir','1.382,1.387 1.696,.842 1.941,.529 2.46,.329 3.14,.315 3.558,.27',4,15),
 ('Drain','-2.487,-1.87 -2.98,-1.586 -3.469,-1.287 -3.846,-1.216 -4.24,-1.212',7,8),
 ('Weigh','-2.849,-.929 -2.71,-1.347 -2.401,-1.391 -1.928,-1.425 -1.48,-1.4 -.879,-1.243 -.53,-1.27',1,11),
 ('Steam','-2.35,1.51 -2.422,1.097 -2.374,.808 -2.184,.596 -1.788,.519',19,3),
 ('Clay','2.684,-.951 2.789,-1.313 3.01,-1.531 3.31,-1.668 3.567,-1.729',1,15),
 ('Freight','2.182,-.379 2.42,-.416 2.66,-.32 3.102,-.368 3.438,-.561',6,15),
 ('Load','2.516,-1.12 2.91,-1.106 3.186,-1.082 3.564,-1.074 3.723,-1.105',6,1),
 ('Nursery','1.277,-1.595 1.285,-1.828 1.32,-2.012 1.462,-2.18 1.547,-2.632','Fair',13),
 ('Orchard lane','.67,-2.098 1.123,-2.053 1.435,-2.133 1.756,-2.249 2.216,-2.35 2.707,-2.5',byways[38],13),
 ('Racecourse','.064,-1.544 -.112,-1.94 .061,-2.274 .41,-2.45 .695,-2.3 .803,-2.03 .6,-1.79 .405,-1.54',7,7),
 ('Book sale','-1.2,-.842 -.989,-.991 -.633,-.848 -.331,-.697 .157,-.807',1,14),
 ('Tram hill','2.13,1.283 2.346,1.322 2.772,1.255 3.035,1.271 3.283,1.403',6,17)]:
  lay(n,'collector',t,a,b)
  if n=='Central north':lay('Dealers','collector','1.25,-1.06 1.29,-.713 1.36,-.385 1.41,-.09','Central north','East bank')
 # Residential streets that need a specific origin. Each connection refers to
 # a road, never to an administrative boundary.
 for n,a,b,t in [
 ('Hollow','Ridge',4,'2.128,2.379 2.019,2.383 1.934,2.31 1.898,2.165 1.802,2.022 1.657,2.002'),
 ('Lower orchards',4,'Hollow','1.709,2.467 1.813,2.452 1.847,2.314 1.782,2.182 1.856,2.108'),
 ('Mill Row',3,3,'-1.884,2.904 -2.037,2.887 -2.072,3.061 -2.048,3.174 -1.918,3.199'),
 ('Cider',3,12,'-1.843,3.636 -1.725,3.561 -1.695,3.421 -1.692,3.3'),
 ('Willow bend',7,3,'-1.477,-1.764 -1.44,-1.875 -1.624,-2.091 -1.61,-2.233 -1.344,-2.378 -1.491,-2.556 -1.301,-2.606'),
 ('Little moat',0,8,'-4.496,3.242 -4.47,3.12 -4.44,3.003 -4.325,2.894 -4.25,2.856'),
 ('Hides',8,0,'-4.31,3.27 -4.156,3.299 -4.033,3.199 -4.008,3.087 -4.047,2.987'),
 ('Reservoir west',4,4,'1.694,2.121 1.526,2.153 1.436,2.206 1.475,2.32 1.526,2.407 1.545,2.528 1.689,2.714 1.828,2.704'),
 ('Reservoir east',4,12,'1.808,2.635 1.957,2.614 2.044,2.72 2.035,2.831 1.966,2.973'),
 ('Crest',12,4,'1.753,3.028 1.77,3.22 1.785,3.416 1.861,3.515 1.916,3.478'),
 ('View',4,12,'1.904,3.321 2.028,3.338 2.064,3.251 2.023,3.076 2.122,2.941'),
 ('West wing',6,10,'1.535,-3.565 1.442,-3.628 1.459,-3.768 1.482,-3.96 1.41,-4.072'),
 ('Dons',6,6,'1.565,-3.477 1.716,-3.524 1.752,-3.646 1.666,-3.82 1.593,-3.861'),
 ('Lodge',0,0,'-.026,-3.758 -.278,-3.788 -.294,-3.976 -.249,-4.108 -.334,-4.252'),
 ('Glass lane','Nursery','Orchard lane','1.301,-1.904 1.494,-1.913 1.617,-1.984 1.6,-2.186'),
 ('Sidings',7,'Fair','1.742,-1.742 1.716,-1.574 1.865,-1.505'),
 ('Loom',3,'Steam','-2.01,.446 -1.915,.456 -1.829,.51'),
 ('Upland','Tram hill',17,'2.725,1.269 2.778,1.37 2.94,1.433'),
 ('Slip quay',6,'Bond','2.132,-.573 1.991,-.591 1.818,-.62'),
 ('Alleys','Market fan',0,'.49,-.656 .616,-.498 .71,-.453'),
 ('Depot','Load','Clay','3.238,-1.084 3.121,-1.283 3.086,-1.448 3.11,-1.581')]:
  lay(n,'local',t,a,b)
 for n,a,t,why in [
 ('Wall garden','Hollow','2.017,2.383 2.016,2.211 1.988,2.162','orchard court'),
 ('Horn','Lower orchards','1.847,2.35 1.755,2.341 1.72,2.276','vine court'),
 ('Blossom','Reservoir east','2.042,2.817 1.937,2.82 1.911,2.897','park court'),
 ('Stone','Reservoir east','2.023,2.689 1.919,2.713 1.903,2.752','stone court'),
 ('Ferry','Crest','1.778,3.391 1.839,3.371 1.85,3.412','ridge court'),
 ('Beck','Reservoir west','1.455,2.281 1.548,2.264 1.563,2.327','orchard court'),
 ('Meadow','Reservoir west','1.545,2.548 1.631,2.498 1.663,2.543','pond court'),
 ('Lamb','Reservoir west','1.502,2.16 1.462,2.082 1.418,2.109','orchard court'),
 ('Crossbow','Crest','1.779,3.289 1.852,3.235 1.838,3.133','crest court'),
 ('Green','View','2.048,3.238 1.969,3.209 1.969,3.114','hill court'),
 ('South row','Dons','1.741,-3.599 1.694,-3.557 1.653,-3.578','lecture yard'),
 ('Hall','West wing','1.462,-3.738 1.402,-3.82 1.407,-3.929','college court'),
 ('South dairy',15,'2.775,-5.257 2.85,-5.244','farm gate'),
 ('Grain','Tithe','-4.85,-2.222 -5.15,-2.217','grain store'),
 ('North pasture','Pump','-4.557,-2.777 -4.56,-2.511','stock gate'),
 ('Store','Sheaf','-3.777,-3.241 -3.772,-2.999','field store'),
 ('Dairy','Lint','5.16,-2.232 5.152,-2.418','dairy gate'),
 ('Sheds','Lint','5.836,-2.253 5.845,-2.564','packhouse'),
 ('Garden','Loom','-1.913,.45 -1.933,.433 -1.936,.407','shared court'),
 ('Trackside','Clay','3.022,-1.539 2.891,-1.55 2.775,-1.495','clay yard')]:
  lay(n,'lane',t,a,why=why)
 # Former quay, hillside contour lanes, rail-side loading streets.
 for n,a,b,t in [
 ('Fish quay',0,'East bank','.867,.416 1.054,.392 1.238,.314 1.416,.152 1.613,-.032 1.797,-.202'),
 ('Bank steps','Fish quay','East bank','1.221,.318 1.139,.17 1.111,-.089'),
 ('Exchange wharf',0,'Fish quay','.857,.121 1.037,.122 1.281,.114 1.413,.154'),
 ('Writers','Market fan',0,'.619,.055 .691,-.08 .756,-.131'),
 ('Mould',3,'Press','-2.016,-.458 -1.756,-.512 -1.475,-.523 -1.257,-.535'),
 ('Hill','High gate',5,'.603,1.076 .734,1.28 1.063,1.409 .97,1.603'),
 ('Abbey',0,'High gate','.19,.545 .09,.79 .203,1.112'),
 ('Tanners','Weir',5,'1.704,.864 1.941,.809 2.197,.74'),
 ('Slate','Head race',17,'2.628,1.011 2.775,1.21 2.841,1.51'),
 ('Founders',16,3,'-3.192,-1.631 -2.761,-1.517 -2.452,-1.553 -2.123,-1.611 -1.892,-1.701'),
 ('Turners',1,1,'-3.659,-1.151 -3.516,-1.317 -3.23,-1.171 -2.85,-1.025 -2.659,-.784'),
 ('Brick pit',7,15,'2.326,-1.838 2.519,-1.629 2.836,-1.771 3.101,-1.989 3.337,-2.266 3.471,-2.294'),
 ('Dockers','Freight',1,'3.21,-.427 3.144,-.576 3.144,-.778 3.164,-.912'),
 ('Garden row',3,'Steam','-2.05,.259 -2.162,.283 -2.198,.378 -2.114,.491 -2.093,.552'),
 ('Hops',3,3,'-1.993,.485 -1.84,.637 -1.758,.557 -1.774,.453 -1.844,.288 -2.048,.258'),
 ('Upper estate','Tram hill',17,'3.201,1.373 3.276,1.539 3.415,1.475 3.479,1.195'),
 ('Orchard north',7,'Fair','1.075,-1.826 1.146,-1.716 1.42,-1.708 1.512,-1.621'),
 ('Paper mill','Press',1,'-.773,-.378 -.876,-.58 -1.142,-.63 -1.464,-.72 -1.54,-.854')]:
  lay(n,'local',t,a,b)
 return R,axes,aims,notes
if __name__=='__main__':
 R,A,aims,record69=survey()
 for n,c,g in record69:
  print(n,*[round(g.intersection(t).length*1000)for t in [tracks,water,freeway,join(list(sites.values())),join(grounds),park]])if any(g.intersects(t)for t in [tracks,water,freeway,join(list(sites.values())),join(grounds),park])else None
 for i in [1,8]:
  for n,d,t,g in junctions[4*i:4*i+4:2]:
   p=P(g.coords[-1]);print(i+1,d,np.round(p.coords[0],3),*[round(p.distance(y)*1000)for y in [tracks,water,join([q for q in roads if q.distance(p)>.001]),motor[i==8]]])

