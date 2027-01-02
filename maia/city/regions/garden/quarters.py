"""The six quarters of the region: where they lie, what they are made of, and how their houses meet the street."""
import sys,numpy as np,shapely as sh
from shapely.geometry import box,Point as Pt,LineString as LS,Polygon as PG
import region,rules as RU,uses as U,streets as S,fronts as F,roofs as RF
from book import yaw
T=RU.T;G_=RU.RULES['garden'];E_=RU.RULES['estate'];UG,UE=U.MIX['garden'],U.MIX['estate']
MOSTLY_TREE=dict(trees=.95,lamp=['lampIron'])
Q=dict(
 linden=dict(G_,fams='rend:6 stone:2.5 walk:2 bayw:1:lo',tints=dict(rend=['f3ead6','e9dcc0','efe3d2','dfe3dd','e6d2bd','f0e6c8'],stone=['ffffff','f1dfc2','d9dde0'],walk=['94604c','a5785a','b89a78'],bayw=['f0eee4','e9dfc4']),roofs='mansard:4 gable:2:home hipany:1.5 flat:2:flats terrace:1:flats',slate=['4d5358','3f464c','5b6066'],rooftints=['4d5358','5b6066','54575a'],species=[T['plane'],T['cherry'],T['plane']],tree_gap=9.,lamp=['lampGlobes','lampIron'],hedge=.35,fences='railing:4 wall_stone:2 wall_brick:1',balcony=.4,climber=.14,window_box=.35,things_gap=8.),
 villas=dict(G_,fams='clap:4:lo rend:3 stone:1.5 walk:1.5 bayw:1:lo',tints=dict(clap=['f4f2ea','b9cbd2','a9bda0','e8dcb8','7f93a8','d8a08a']),roofs='gable:5 hip:4',pitch=(.8,1.2),rooftints=['8f4a36','7a3c32','6b6460','4d5a52','9b5a40'],gh=(3.,3.4),dormer=.55,chimney=.85,climber=.3,hedge=.8,fences='picket:4 wall_stone:2 wall_brick:1',fence_h=(1.0,1.3),species=[T['oak'],T['cherry'],T['oak'],T['mix']],tree_gap=12.,parked=.25,things_gap=14.),
 pastel=dict(G_,fams='bayw:6:lo clap:3:lo rend:2.5 tile:.6',tints=dict(bayw=['a8c0b4','d9a48c','c3cfe0','e9dfc4','b98f9c','c9b6d2','9fb7c8','e2c178'],clap=['d8a08a','a9bda0','b9cbd2','e8dcb8','c9a0a8'],rend=['f0c27a','e6b8a8','a8bfd0','b9c8b0']),roofs='gable:5:home flat:2 terrace:2 mansard:1',pitch=(.9,1.25),rooftints=['5b6066','7a3c32','6b6460','8a4a38'],dormer=.3,window_box=.4,species=[T['small'],T['cherry'],T['small']],tree_gap=8.5,wires=True,wires_in=('pastel',),lamp=['lampLane'],hedge=.25,fences='picket:3 board_fence:2 railing:1',parked=.55),
 brick=dict(G_,fams='walk:7 mill:1:lo rend:1.2 tile:.6',tints=dict(walk=['94604c','7f463a','a5785a','b89a78','8b5140','c08a64'],rend=['e9dcc0','f3ead6','d8cdb4']),roofs='gable:6:home hipany:1.5 flat:2:flats garden:1:flats',pitch=(.8,1.1),rooftints=['a06a4c','9b5a40','8a4a38','b0623f','6b6460'],chimney=.95,dormer=.25,climber=.28,species=[['treeGinkgo'],['treeMapleSmall','treeDogwood'],['treeOak']],tree_gap=9.5,hedge=.5,fences='wall_brick:5 board_fence:2 picket:1',lamp=['lampIron']),
 orchard=dict(G_,fams='rend:4 stone:3 tile:1.5 walk:1.5',tints=dict(rend=['f0c27a','e2b27c','d98f6c','e9dcc0','c9b184'],stone=['e8d2b4','cfc4b0','f1dfc2'],walk=['b89a78','a5785a']),roofs='hip:3:home gable:2:home hipany:3 terrace:2:flats garden:1:flats',pitch=(.5,.7),rooftints=['b0623f','a8553a','c07a50','9b5a40'],balcony=.55,climber=.35,window_box=.3,chimney=.3,species=[['treeOlive','treeCherryGreen'],['treeCrape'],T['plane']],tree_gap=9.,fences='wall_stone:4 railing:1',hedge=.3,lamp=['lampIron','lampLane'],arcade=.06),
 estate=dict(E_,fams='tile:6 grid:3 rend:1.5 pier:1:hi',tints=dict(tile=['f0e2d0','e0cdb4','d8b8a8','c9d9dc','ffffff','e4ece6','c9a98f'],grid=['c9c4b4','b9734e','7389a0','c9a656','4c8784'],rend=['e6b8a8','e9dcc0','d98f6c'],pier=['d9c8a8','e6d6c6']),roofs='flat:4 garden:3 terrace:2',balcony=.97,ac=.16,species=[T['plane'],['treeOak'],['treeZelkova','treeCrape']],trees=.95,tree_gap=8.,parked=.75,vans=.1,taxis=.08,tank=.5,things=RU.THINGS,things_gap=6.5,lamp=['lampModern'],hedge=.5,fences='railing:3 wall_brick:1',awning=.6,blade=.7,boards=.85,park_trees=55.))
Q={k:dict(RU.BASE,**v)for k,v in Q.items()};RU.RULES.update(Q)
for k in('linden','pastel','brick','orchard'):U.MIX[k]=dict(UG,shop=dict(linden=(.62,.10,.6),pastel=(.6,.1,.55),brick=(.5,.07,.5),orchard=(.6,.09,.55))[k])
U.MIX['villas']=dict(UG,shop=(.2,.0,.1));U.MIX['estate']=dict(UE,shop=(.8,.22,.75),street='busy')
S.URBAN|={'estate','linden'}
VILLAS=[PG([(-400,750),(-400,1120),(-305,1120),(-305,1262),(0,1262),(0,750)]),box(3515,1190,3706,1306)]
def zone(piece,x,y):
 if piece in(36,42,64):return'villas'if VILLAS[1].contains(Pt(x,y))or piece==64 and x<2680 and y<1325 and x<2665 else'estate'
 if piece==139:return'villas'if VILLAS[0].contains(Pt(x,y))else'linden'
 return{159:'linden',157:'pastel',200:'pastel',212:'pastel',215:'pastel',198:'pastel',128:'brick',142:'brick',160:'brick',100:'orchard'}[piece]
_boxes=F.boxes
def lifted(b,H,ways=None):
 """Terrace houses stand a few steps above the street."""
 u=b['over'].get('lift',0)
 if not u:return _boxes(b,H,ways)
 B=_boxes(b,lambda x,y:H(x,y)+u,ways)
 for q in B:
  if q.get('tier')==0:
   if q['lo']==q['foot']:q['lo']-=u
   q['foot']-=u
 return B
F.boxes=lifted
class Garden(region.Region):
 """The region with its quarters in place of the plan's two districts."""
 def quarters(s):
  s.pieces={i:dict(t,st=zone(i,*t['b'].centroid.coords[0]))for i,t in s.pieces.items()}
  P=np.array([b['p']for b in s.buildings],dtype=object);a,c=sh.STRtree(P).query(P,predicate='dwithin',distance=.6);n=np.bincount(a,minlength=len(P))-1
  for b,k in zip(s.buildings,n):b['z']=zone(b['piece'],*b['xy']);b['alone']=k==0
  for q in s.lots:q['st']=zone(q['piece'],*q['p'].centroid.coords[0])
 def _roads(s):
  super()._roads()
  ids=list(s.pieces);B=sh.STRtree([s.pieces[i]['b']for i in ids])
  for r in s.roads:
   if r['own']:m=r['line'].interpolate(.5,normalized=True);r['st']=zone(ids[int(B.nearest(m))],m.x,m.y)
  return s.roads
 def _specs(s):
  N=super()._specs();B=s.buildings
  for i,b in enumerate(B):
   sp=b['spec'];r=s.ru[b['z']];g=np.random.default_rng([b['seed'],5]);near={B[k]['spec'].get('own_rt')for k in N[i]}
   if sp['roof']in region.ROOFLOW and'rooftint'not in b['over']:
    a=[c for c in r['rooftints']if c not in near]or r['rooftints'];c=a[int(g.integers(len(a)))];sl=b['z']=='linden'and g.random()<.85 or c[0]in'456'and g.random()<.5;sp.update(rooftint=c,rti=F.tint_of(c),roofmat='slate'if sl else'roof',own_rt=c)
   # front steps: most terraces stand above the pavement; villas a little; shops at street level
   if not b.get('low')and not sp['shops']and'lift'not in b['over']:
    u=dict(linden=(.35,.75),brick=(.1,.5),pastel=(.3,.7),orchard=(0,.35),villas=(.1,.35),estate=(0,.0))[b['z']];b['over']['lift']=float(g.uniform(*u))if b['area']<420 else 0.
  # no neighbours alike in wall, colour and roof
  for i,b in enumerate(B):
   sp=b['spec'];k=lambda q:(q['fam'],q['tint'],q['roof'])
   if any(j<i and k(B[j]['spec'])==k(sp)for j in N[i])and'tint'not in b['over']:
    c=[t for t in(s.ru[b['z']]['tints'].get(sp['fam'])or s.K.tints(sp['fam']))if all(B[j]['spec']['tint']!=t for j in N[i])]
    if c:sp['tint']=c[b['seed']%len(c)];sp['ti']=F.tint_of(sp['tint'])
  return N
 def save(s):
  keep=[b['z']for b in s.buildings]
  for b in s.buildings:b['z']='estate'if b['piece']in(36,42,64)else'garden'
  super().save()
  for b,z in zip(s.buildings,keep):b['z']=z
