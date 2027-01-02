"""What each district is made of. A region changes any of it: Region('old').run({'old':{'wires':True}}) or {'*':{...}} for all its districts.
fams: wall family -> weight; the word after a colon limits it: lo (5 floors or fewer), hi (6 or more), big (wide buildings)."""
from streets import PAINT
T=dict(plane=['treePlane','treeZelkova'],ginkgo=['treeGinkgo'],cherry=['treeCherryGreen','treeCherry'],oak=['treeOak'],small=['treeMapleSmall','treeDogwood','treeCrape','treeOlive'],birch=['treeBirch','pine'],pine=['pine','conifer'],mix=['treeZelkova','treeCherry','treeMapleSmall','treeBirch'])
THINGS=[('bench',.07,1.3,.9,'road'),('bin',.07,.45,.35,'road'),('planter',.08,.6,.5,'road'),('rack',.05,.7,1.0,'with'),('hydrant',.025,.35,.25,'road'),('postbox',.012,.5,.35,'road'),('cabinet',.03,.5,.6,'road'),('bollard',.05,.2,.15,'road'),('meter',.10,.2,.12,'road'),('nopark',.03,.25,.3,'with'),('scooter',.035,.9,.9,'with'),('phone',.006,.9,.6,'road'),('pillar',.01,1.2,.8,'road'),('news',.012,1.3,1.3,'road')]
FEW=[('bin',.05,.4,.35,'road'),('hydrant',.05,.35,.25,'road'),('postbox',.02,.5,.35,'road'),('cabinet',.04,.5,.6,'road'),('speed',.04,.25,.3,'meet'),('bench',.015,1.,.9,'road')]
WORK=[('bin',.03,.4,.35,'road'),('hydrant',.05,.35,.25,'road'),('cabinet',.07,.5,.7,'road'),('pallets',.07,.8,.7,'road'),('bollard',.08,.2,.15,'road'),('skip',.03,1.2,1.8,'with'),('speed',.03,.25,.3,'meet')]
ROOFTINT='8a4a38 9b5a40 7a3c32 6b6460 54575a 8f6a4a 5d4a42 a06a4c'.split();SLATE='4d5358 5b6066 3f464c 6a6e70 565049'.split()
BASE=dict(
 fams='stone:3 walk:3 rend:2 tile:1',tints={},                          # tints: family -> colours; empty = the kit's own
 roofs='flat:6 garden:1 terrace:1',pitch=(.75,1.0),rooftints=ROOFTINT,slate=SLATE,F=None,gh=(3.9,4.5),par=(.9,1.25),
 arcade=.0,balcony=.35,escape=.12,ac=.05,pipe=.5,climber=.06,window_box=.1,wallsign=.06,chimney=.35,dormer=.3,solar=.12,tank=.15,
 boards=.65,awning=.45,blade=.4,cafe=.75,street=None,mix={},
 lamp=['lampIron','lampGlobes'],lamp_avenue=['lampRoadDouble','lampRoad'],lamp_yard=['lampGlobes','lampIron'],lamp_gap=30.,
 trees=.85,tree_gap=11.,species=[T['plane'],T['cherry'],T['ginkgo']],park_species=T['oak']+T['cherry']+T['plane'],park_trees=75.,tree_room=1.9,
 things=THINGS,things_gap=5.5,bus_gap=320.,parked=.6,vans=.07,taxis=.05,wires=False,wires_in=(),
 fences='wall_brick:2 railing:2 board_fence:2 wall_stone:1',fence_h=(1.5,1.9),fence_tints='ffffff d8c9b0 b9a58c 8c8f8a e8e2d4'.split(),hedge=.15)
RULES=dict(
 exch=dict(fams='stone:5 arch:4:big pier:4:hi grid:1.5:hi curt:2:hi rend:1:lo walk:2 bayw:.6:lo tile:.6',roofs='flat:5 garden:2 terrace:2 mansard:2:stone',arcade=.12,balcony=.22,escape=.08,boards=.5,blade=.3,awning=.5,taxis=.14,species=[T['ginkgo'],T['plane'],T['cherry']]),
 quay=dict(fams='mill:4 stone:2 grid:2:hi curt:2:hi walk:2 rend:1 arch:1:big',roofs='flat:5 garden:2 terrace:3',arcade=.1,species=[T['plane'],T['birch'],T['cherry']],wallsign=.15),
 hotel=dict(fams='stone:3 bayw:3:lo walk:3 tile:3 rend:2 grid:2:hi pier:1.5:hi curt:1:hi arch:1:big',roofs='flat:5 garden:2 terrace:2 mansard:2:stone',arcade=.08,balcony=.5,blade=.55,taxis=.1,species=[T['cherry'],T['ginkgo'],T['plane']]),
 old=dict(fams='rend:5 stone:2 walk:2 bayw:2:lo clap:1.2:lo tile:1',roofs='gable:4 hipany:2 mansard:1 flat:3 terrace:1',gh=(3.3,4.0),chimney=.6,balcony=.3,climber=.16,window_box=.28,wires=True,wires_in=('old',),blade=.5,boards=.75,parked=.2,trees=.35,tree_gap=13.,species=[T['small'],T['cherry']],lamp=['lampIron','lampLane'],lamp_gap=26.),
 south=dict(fams='walk:5 tile:3 rend:3 bayw:2.5:lo stone:1.2 grid:1.5:hi mill:.8 clap:.8:lo',roofs='flat:7 terrace:1.5 garden:1 mansard:.8:stone gable:.7:home',escape=.35,ac=.12,balcony=.42,wires=True,wires_in=('south',),blade=.6,boards=.8,tank=.3,species=[T['ginkgo'],T['cherry'],T['plane'],T['small']],lamp=['lampLane','lampIron']),
 mill=dict(fams='mill:6 walk:3 shed:1.5:big grid:1:hi rend:1',roofs='flat:5 saw:3:big terrace:1 garden:.6',escape=.3,ac=.1,balcony=.12,wallsign=.3,wires=True,wires_in=('mill',),species=[T['birch'],T['plane']],lamp=['lampLane'],things=WORK,trees=.5,tank=.45,vans=.2,fences='wall_brick:3 chain:3 railing:1'),
 garden=dict(fams='rend:3 clap:2:lo walk:3 stone:1.2 bayw:2:lo tile:1',roofs='gable:4:home hip:2:home mansard:1 flat:3:flats terrace:1:flats garden:1:flats',gh=(3.3,3.9),balcony=.45,climber=.16,window_box=.22,chimney=.6,species=[T['oak'],T['cherry'],T['small']],tree_gap=10.,things=FEW,things_gap=9.,hedge=.45,fences='wall_brick:2 picket:2 railing:2 wall_stone:1',lamp=['lampIron'],parked=.5),
 estate=dict(fams='grid:4 tile:3 walk:2 rend:2',roofs='flat:6 garden:2 terrace:1',balcony=.85,species=[T['oak'],T['birch']],things=FEW,things_gap=8.,lamp=['lampModern']),
 works=dict(fams='shed:6:big mill:4 walk:1 grid:1:hi',roofs='flat:4 saw:4:big lean:1:lo gable:1.5:lo',balcony=0.,climber=.03,window_box=0.,wallsign=.35,ac=.06,trees=.25,species=[T['birch']],lamp=['lampLane','lampRoad'],things=WORK,things_gap=10.,wires=True,wires_in=('works',),vans=.35,taxis=0.,parked=.35,fences='chain:5 wall_brick:2',fence_h=(1.8,2.2),hedge=0.,tank=.3),
 wharf=dict(fams='shed:6:big mill:4 walk:1',roofs='flat:4 saw:4:big gable:2:lo lean:1:lo',balcony=0.,window_box=0.,wallsign=.4,trees=.2,species=[T['birch']],lamp=['lampLane','lampRoad'],things=WORK,things_gap=10.,vans=.35,taxis=0.,parked=.3,fences='chain:5 wall_brick:2',fence_h=(1.8,2.2),hedge=0.),
 sub=dict(fams='clap:5 rend:4 walk:2.5 stone:.5 bayw:1',roofs='gable:5 hip:4',gh=(2.8,3.1),F=(2.75,3.0),pitch=(.6,1.05),balcony=.06,escape=0.,ac=.04,pipe=.6,climber=.1,window_box=.12,chimney=.6,dormer=.3,solar=.3,trees=.55,tree_gap=14.,species=[T['oak'],T['cherry'],T['small'],T['ginkgo'],T['mix']],things=FEW,things_gap=16.,lamp=['lampLane'],lamp_gap=46.,parked=.24,taxis=0.,vans=.1,wires=True,wires_in=('sub',),hedge=.4,fences='board_fence:4 picket:3 wall_brick:1',fence_h=(1.3,1.8)),
 village=dict(fams='clap:4 rend:3 stone:2.5 walk:2',roofs='gable:6 hip:2',gh=(2.8,3.1),F=(2.75,3.0),pitch=(.7,1.1),balcony=.04,escape=0.,climber=.2,window_box=.2,chimney=.75,solar=.15,trees=.5,tree_gap=15.,species=[T['oak'],T['pine'],T['small']],things=FEW,things_gap=20.,lamp=['lampIron'],lamp_gap=55.,parked=.15,taxis=0.,wires=True,wires_in=('village',),hedge=.5,fences='wall_stone:3 picket:3 board_fence:2',fence_h=(1.1,1.5)))
def weigh(t):
 """'stone:5 arch:4:big' -> [(name, weight, limit)]"""
 o=[]
 for q in t.split():a=q.split(':');o.append((a[0],float(a[1])if len(a)>1 else 1.,a[2]if len(a)>2 else''))
 return o
def table(own=None):
 own=own or{};o={}
 for k,v in RULES.items():o[k]={**BASE,'street_name':k,**v,**own.get('*',{}),**own.get(k,{})}
 return o
