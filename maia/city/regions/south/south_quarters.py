"""Seven quarters of the South, each with its own walls, colours, heights, shops, trees and covered pavements."""
import rules as RU,uses as U,streets as S
T=RU.T
OF={**{i:'riv'for i in(83,72)},**{i:'nor'for i in(82,75,69)},**{i:'lin'for i in(66,68,74,86,87,112,115)},**{i:'com'for i in(114,127)},**{i:'gla'for i in(78,93)},**{i:'cop'for i in(172,173,203,204)},**{i:'wes'for i in(125,126,146,148,152,154,162,164,167,171,177)}}
TH=[('scooter',.17,.95,1.5,'with'),('bin',.03,.45,.35,'road'),('planter',.07,.6,.5,'road'),('hydrant',.02,.35,.25,'road'),('cabinet',.05,.5,.6,'road'),('nopark',.03,.25,.3,'with'),('postbox',.01,.5,.35,'road'),('rack',.02,.7,1.,'with'),('bench',.02,1.3,.9,'road'),('bollard',.02,.2,.15,'road')]
W_=tuple('s_'+q for q in('riv','nor','lin','com','gla','cop','wes'))
ALL=dict(escape=0.,window_box=.06,chimney=0.,dormer=0.,wallsign=.12,tank=.85,boards=.93,blade=.75,ac=.3,pipe=.65,climber=.06,wires=True,wires_in=W_,things=TH,things_gap=5.,lamp=['lampLane'],lamp_gap=32.,arcade=1.,gh=(4.05,4.3),F=None,parked=.5,vans=.1,taxis=.07,roofs='flat:9 garden:.7 terrace:.7',cafe=.5,solar=.16)
Q=dict(
 riv=dict(fams='south:5 tile:3 rend:2:lo grid:1.5:hi curt:.5:hi',tints=dict(south='f4f4ee dfe8ec b9cdd6 e9e2cf 9fb7c4 cfdedb'.split(),tile='ffffff dfe9ee c9d9dc 9fb9c8'.split(),rend='f2efe4 cfdde2 e6d3b2'.split()),street='eat',balcony=.5,species=[['treeZelkova'],['south-palm'],['treeCrape']],trees=.8,awning=.6),
 nor=dict(fams='rend:3 south:4 grid:2.5:hi tile:2 bayw:.8:lo',tints=dict(rend='e9c9b8 cfe0c8 f0e2b0 d9c4dc b9d4cc f2ece0'.split(),south='e6d2c6 d4e0cc f3edda cbb9ae d8d0e0'.split(),grid='d9d4c6 b7c9bd c98f74 e8ddc0'.split(),tile='e4ece6 f0e2d0 d8b8a8'.split()),street='local',balcony=.75,climber=.12,species=[['treeCherry'],['treeZelkova'],['treeMapleSmall']],trees=.85,blade=.5,garden=.2),
 lin=dict(fams='south:5 tile:2 grid:2:hi mill:1.5 stone:.8 curt:.9:hi',tints=dict(south='a9a49c c9bfae 8f9aa0 d8d0c0 b5846a 7f8b8f'.split(),tile='c9d9dc d8b8a8 b3ada2'.split(),mill='9c6a54 a98468 7a4a3e'.split(),grid='c9c4b4 9a9e9c 6f7f86'.split()),street='high',balcony=.2,species=[['treeOlive'],['treeBirch']],trees=.4,tree_gap=16.,blade=.95,ac=.45,wallsign=.3,vans=.25),
 com=dict(fams='south:6 tile:3 rend:1.5 walk:1.5',tints=dict(south='f0dcc0 e3b9a0 e9cfd0 f6ecd8 d6a78c cdb89a d9d2a8'.split(),tile='f0e2d0 d8b8a8 ffffff'.split(),rend='f0c27a e6b8a8 e9dcc0'.split(),walk='a5785a 94604c b89a78'.split()),street='busy',balcony=.45,species=[['treePlane'],['treeZelkova'],['treeOak']],trees=.8,blade=.85),
 gla=dict(fams='tile:3 rend:3 south:3 bayw:1.5:lo clap:.6:lo',tints=dict(tile='e4ece6 ffffff c6dccb'.split(),rend='e6ead8 b9c8b0 f4efdf d5dfc6 a9c0a4'.split(),south='dfe8d8 b7ccb4 f1ecdc c9d6c0'.split(),bayw='a8c0b4 f0eee4 e9dfc4'.split()),street='lane',balcony=.6,climber=.34,window_box=.3,roofs='flat:5 garden:4 terrace:2',species=[['treeGinkgo'],['treeCrape'],['treeCherryGreen']],trees=.95,tree_gap=9.,blade=.4,ac=.15,cafe=.9),
 cop=dict(fams='walk:3 south:4 mill:1.5 shed:1.6:lo tile:1.5 grid:1:hi',tints=dict(walk='94604c a5785a 7f463a b89a78'.split(),south='c98f6a b5846a d9b48a 9a8f7a e0c9a8 7fa097'.split(),mill='8c5546 a98468 9c6a54'.split(),shed='8fa3ad b0593c 6b7f6a c8cdc8 5f9a88'.split(),tile='d8b8a8 f0e2d0'.split()),street='work',balcony=.25,species=[['treeBirch'],['treeOlive'],['treeZelkova']],trees=.5,tree_gap=14.,blade=.7,vans=.3,wallsign=.35),
 wes=dict(fams='grid:3:hi curt:1.6:hi south:3.5 stone:1 tile:2.5 pier:1:hi',tints=dict(south='f2eee4 cfc6b8 a8b6bc e5ddd0 8f8a80'.split(),grid='e8e4d8 a89f90 7389a0 c9c4b4'.split(),curt='4a5a66 8a6a4c 7c8c94'.split(),tile='ffffff c9d9dc'.split()),street='busy',balcony=.4,species=[['treePlane'],['treeGinkgo'],['south-palm']],trees=.75,blade=.6,taxis=.14))
MX=dict(riv=(.92,.5,.95),nor=(.85,.34,.85),lin=(.97,.72,.97),com=(.95,.6,.95),gla=(.85,.35,.85),cop=(.92,.5,.9),wes=(.92,.45,.92))
# covered pavements: share of block sides on side streets; roof rooms of metal sheet; slim towers; height factor
ARC=dict(riv=.45,nor=.5,lin=.85,com=.7,gla=.3,cop=.6,wes=.5);SHACK=dict(riv=.45,nor=.4,lin=.45,com=.6,gla=.22,cop=.7,wes=.35);SLIM=dict(riv=.02,nor=.022,lin=.012,com=.008,gla=.004,cop=.004,wes=.05);TALL=dict(riv=1.05,nor=1.,lin=1.12,com=.96,gla=.82,cop=.86,wes=1.15)
def setup(R):
 import fronts as F
 F.FAM['south']=F.FAM['tile'] # the same drawn wall far away, own bays near by
 for q,d in Q.items():
  d={k:v for k,v in d.items()if k!='garden'};RU.RULES['s_'+q]={**RU.RULES['south'],**ALL,**d};U.MIX['s_'+q]={**U.MIX['south'],'shop':MX[q]};S.URBAN.add('s_'+q)
 U.MIX['s_cop'].update(s='flats:3 home:2 workshop:4',m='flats:4 workshop:4',l='workshop:4 flats:2 market:.5');U.MIX['s_wes'].update(m='flats:5 office:4 hotel:.5',l='office:4 flats:3 hotel:1');U.MIX['s_lin'].update(m='flats:5 office:3 workshop:1')
 for i in R.ids:t={**R.T[i],'st':'s_'+OF[i]};R.T[i]=t;R.pieces[i]=t
 for b in R.buildings:b['z']='s_'+OF[b['piece']]
 for l in R.lots:l['st']='s_'+OF[l['piece']]
 save=R.save
 def plain():
  for i in R.ids:R.T[i]['st']='south'
  for b in R.buildings:b['z']='south'
  save()
  for i in R.ids:R.T[i]['st']='s_'+OF[i]
  for b in R.buildings:b['z']='s_'+OF[b['piece']]
 R.save=plain
