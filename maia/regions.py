"""Three flat plan alternatives. One metric geometry feeds every plate and audit."""
from land import *
from shapely import affinity as af
import pickle
from scipy.optimize import brentq
from functools import lru_cache
titles={'A':'Orchard Pass','B':'The Mill Canal','C':'Castle Junction'}
centre={'A':(-.91,-.36),'B':(-1.15,.45),'C':(.7,-.65)}
old={'A':(3.22,-2.04),'B':(2.72,-1.92),'C':(-3,2.08)}
# Local street origin and the bearing of the main financial avenue.
money={'A':(-.68,.27,6),'B':(.04,1.35,35),'C':(1.63,-.58,-12)}
links={
'A':[
 [(-4.2,.04),(-2.5,-.08),(-1.56,-.34),centre['A'],(.1,-.51),(.85,-.97),(1.7,-1.12),(2.42,-1.55),old['A'],(3.68,-2.27),(4.2,-2.36)],
 [(-2,4.2),(-2.1,2.6),(-1.47,1.46),(-1.45,.21),centre['A'],(-.84,-1.7),(-.1,-2.55),(.04,-4.2)],
 [(-4.2,-1.8),(-2.8,-1.29),(-1.65,-1.08),(-.15,-.85),(.52,.08),(1.43,.67),(2.61,.92),(4.2,1.5)],
 [(1.28,4.2),(1.04,2.58),(.58,1.65),(.53,.08),(.84,-.98),(1.31,-1.72),(1.08,-2.61),(1.4,-4.2)],
 [(-4.2,.58),(-2.65,.44),(-1.45,.21),(-.68,.27),(.58,.4),(1.9,.23),(3.01,-.25),(4.2,-.31)]],
'B':[
 [(-4.2,2.45),(-3.05,1.7),(-2.14,1.43),centre['B'],(-.32,.17),(.13,-.53),(.83,-.9),(1.75,-1.01),(2.34,-1.54),old['B'],(3.6,-2.12),(4.2,-2.7)],
 [(-1.99,4.2),(-1.75,2.35),(-1.33,1.21),centre['B'],(-1.16,-.51),(-1.56,-1.58),(-1.45,-2.82),(-1.72,-4.2)],
 [(-4.2,-1.13),(-2.58,-.7),(-1.16,-.51),(-.1,-.35),(.7,.2),(2.4,.5),(3.2,1.36),(4.2,1.57)],
 [(-.22,4.2),(-.65,2.69),(.04,1.35),(.1,.6),(.13,-.53),(.15,-1.92),(-.17,-3.05),(-.27,-4.2)],
 [(-4.2,-.5),(-2.92,.09),(-2.31,.48),(-1.33,1.21),(-.5,1.0),(.04,1.35),(.96,2.04),(2.59,2.54),(4.2,3.21)]],
'C':[
 [(4.2,-1.87),(2.88,-1.38),(1.72,-1.12),centre['C'],(-.05,-.44),(-.47,.15),(-1.25,.56),(-1.81,1.33),(-2.7,1.74),old['C'],(-3.47,2.58),(-4.2,2.8)],
 [(1.03,4.2),(1.43,2.43),(1.42,1.36),(.87,.64),centre['C'],(.16,-1.6),(.11,-2.64),(-.64,-4.2)],
 [(-4.2,-1.25),(-2.04,-.55),(-1.52,-.65),(-.05,-.44),(.87,-.41),(1.35,-.52),(2.46,-.73),(3.35,-.55),(4.2,.11)],
 [(-.96,4.2),(-.39,2.38),(-.62,1.17),(-.47,.15),(-.53,-1.2),(-.22,-2.67),(-1.64,-4.2)],
 [(3.5,4.2),(2.6,2.28),(2.25,.7),(2.46,-.73),(1.72,-1.12),(1.43,-2.34),(1.65,-4.2)]]}
tracks={'A':[(-4.3,-.39),(-2.48,-.47),(-1.47,-.65),(-.63,-.68),(.28,-.83),(1.37,-1.39),(2.88,-2.38),(4.25,-2.63)],
'B':[(-.83,4.3),(-.95,2.76),(-.49,1.75),(-.4,1.16),(-.66,.36),(-.39,-.5),(.47,-1.04),(1.54,-1.44),(2.37,-2.25),(4.3,-3)],
'C':[(4.3,-1.04),(2.67,-1.27),(.75,-1.24),(-.37,-.98),(-1.45,.23),(-1.96,1.24),(-2.71,2.51),(-4.3,3.53)]}
bypass={'A':[(-4.3,-1.27),(-3.27,-1.82),(-1.52,-2.31),(.14,-2.23),(1.3,-1.87),(2.81,-1.12),(4.3,-.95)],
'B':[(-4.3,3.14),(-3.44,1.82),(-3.27,.1),(-2.57,-1.5),(-1.58,-2.21),(-.08,-2.64),(1.8,-3.34),(4.3,-3.38)],
'C':[(-4.3,-1.09),(-2.44,-1.32),(-1.35,-2.04),(.22,-2.82),(1.8,-2.73),(3.48,-2.01),(4.3,-.79)]}
# Each lobe represents one period of growth along a route. Radii correlate, but do not set areas.
lobes={'A':[(-.77,-.23,2.14,1.42,1),(-2.51,.0,.8,.86,.54),(.73,.35,1.33,.76,.71),(-.63,-1.41,1.42,.52,.59),(-1.63,1.48,.58,.69,.56),(.32,1.52,.57,.64,.4)],
'B':[(-1.17,.61,1.62,1.7,1),(-2.48,.03,.87,.71,.62),(-.3,1.74,1.09,.77,.75),(-.54,-.45,1.12,.83,.48),(-1.71,-1.16,.69,.79,.55),(-1.66,2.44,.58,.78,.45)],
'C':[(.76,-.7,1.82,1.35,1),(1.72,.65,1.03,1.02,.71),(-.29,.38,.88,.96,.63),(.37,-2.04,.98,.65,.61),(2.74,-.89,.73,.63,.51),(-.99,-.75,.85,.51,.4)]}
# Eleven neighbourhood centres in addition to finance.
sites={
'A':[centre['A'],(-1.99,-.14),(.64,.14),(-.88,-.791),(-1.57,1.47),(.39,-1.26),(-2.52,.44),(.43,1.09),(-1.71,-1.08),(1.35,.5),(-.93,-1.53)],
'B':[centre['B'],(-1.91,.82),(-.43,-.19),(-.72,.71),(-1.48,2.12),(-1.48,-.62),(-2.59,.05),(.18,.33),(-1.65,-1.29),(-.35,2.19),(-2.11,1.68)],
'C':[centre['C'],(-.28,-.58),(2.53,-.78),(.66,-1.36),(.34,.79),(1.53,-1.75),(-.41,.53),(1.64,.91),(-1.11,-.73),(2.68,-1.18),(.26,-2.09)]}
# Width and length in metres. Reference is a precedent, not an imported block.
base=[
 ('Exchange','S1',77,123,30,82,'banking · trading hall'),
 ('Lantern Market','J2',57,109,12,47,'old shops + offices · night market'),
 ('Paper Street','J3',52,88,6,15,'shops + flats · shaded walk'),
 ('Garden Town','I4',69,129,8,20,'homes + workshops · church steps'),
 ('Central Station','J1',66,135,16,63,'rail + business · concourse'),
 ('High Court','D7',80,104,7,15,'heritage + housing · upper court'),
 ('Kiln Yards','I3',74,159,8,24,'factory + studios · loading yard'),
 ('Academy','T2',52,112,12,32,'school · enclosed playing field'),
 ('Water Gardens','S3',92,148,8,25,'river park · pavilion'),
 ('Wholesale','D3',62,146,7,21,'produce · morning sheds'),
 ('Forum','D2',88,140,12,30,'civic rooms · assembly square'),
 ('Rail Homes','J4',65,106,6,18,'flats + shops · planted court')]
def local(o,a,u,v):
 t=np.radians(a);return (o[0]+np.cos(t)*u-np.sin(t)*v,o[1]+np.sin(t)*u+np.cos(t)*v)
def geo(k):
 return money[k][:2],money[k][2]
def block(o,a,w,h):return af.translate(af.rotate(sh.box(-w/2,-h/2,w/2,h/2),a),*o)
def polys(g,limit=.001):
 return [u for u in sh.get_parts(sh.make_valid(g)) if u.geom_type=='Polygon'and u.area>=limit]
def tidy(g,m=.001):return sh.union_all(polys(g,m))
def cover(k,water,core):
 v=np.linspace(-4,4,321);x,y=np.meshgrid(v,v)
 vals=sum(w*np.exp(-((x-u)/r)**2-((y-vv)/s)**2)for u,vv,r,s,w in lobes[k])
 vals+=.027*np.sin(8*x+2*y)*np.cos(6*y)+.013*np.sin(14*y+11*x)+.009*np.sin(17*y-6*x)
 vals-=.16*np.clip((hills(k,x,y)-24)/40,0,1)
 cg=contourpy.contour_generator(x=v,y=v,z=vals)
 def at(t):
  g=[]
  for p,idx in zip(*cg.filled(t,5)):
   a=[p[j:h]for j,h in zip(idx,idx[1:])]
   g.append(sh.Polygon(a[0],a[1:]))
  return tidy(sh.union_all(g+[core]).difference(water.buffer(.036)),.042).simplify(.009)
 def size(area):
  return at(brentq(lambda t:at(t).area-area,.08,.75,xtol=.000015))
 d=size(11.7);outer=size(16.7).union(d)
 return d,outer
def construct(k):
 r={};w=headwater(k);roads=[line(v)for v in links[k]];railway=curve(tracks[k]);hw=curve(bypass[k]);C=centre[k];O=old[k];o,a=geo(k)
 target={'A':1.69,'B':1.79,'C':1.63}[k]
 def shape(scale):
  return sh.Polygon([local(o,a,u*scale,v*scale)for u,v in [(-.76,-.55),(.59,-.55),(.65,-.41),(.75,.54),(.31,.73),(-.64,.72),(-.75,.36)]]).difference(w.buffer(.036))
 m=shape(brentq(lambda h:shape(h).area-target,.7,1.55));dense,outer=cover(k,w,m);m=m.intersection(dense)
 seeds=[sh.Point(s) for s in sites[k]]
 regional=sh.voronoi_polygons(sh.MultiPoint(seeds),extend_to=bounds,ordered=True)
 ds=[m]+[q.intersection(dense).difference(m) for q in regional.geoms]
 angle={'A':-23,'B':-43,'C':-48}[k]
 a1=np.arange({'A':15,'B':11,'C':19}[k])*math.tau/{'A':15,'B':11,'C':19}[k]
 bulge=1+.062*np.cos(3*a1+ord(k))+.047*np.sin(5*a1)
 ring=sh.Polygon([local(O,angle,x,y) for x,y in zip(.392*bulge*np.cos(a1),.346*bulge*np.sin(a1))])
 station=railway.interpolate(railway.project(sh.Point(O)))
 apron=sh.Point(station).buffer(.132)
 town=ring.buffer(.036).union(apron).union(line([station.coords[0],O]).buffer(.059))
 town=town.union(substring(roads[0],roads[0].project(sh.Point(O))-.52,roads[0].project(sh.Point(O))+.49).buffer(.068))
 village=[]
 for j,(i,frac) in enumerate({'A':[(3,.22),(3,.78),(4,.85)],'B':[(0,.07),(1,.89),(2,.897),(3,.092)],'C':[(2,.084),(1,.842),(3,.134),(4,.9)]}[k]):
  rr=roads[i];d=rr.length*frac
  f=1.16 if k=='A'else 1.
  half=[.18,.24,.15,.216][j]*f
  p=substring(rr,d-half,d+half).buffer([.106,.082,.118,.085][j]*f,quad_segs=4)
  p=p.union(af.rotate(af.scale(rr.interpolate(d+.042*(-1)**j).buffer(.141*f,quad_segs=4),.86,1.21),32+38*j))
  village.append(p.difference(outer.buffer(.1)).difference(w.buffer(.065)).difference(town))
 villages=sh.union_all(village)
 travel=substring(roads[0],roads[0].project(sh.Point(C)),roads[0].project(sh.Point(O)))
 r.update(k=k,water=w,roads=roads,railway=railway,hw=hw,dense=dense,outer=outer,ds=ds,town=town,ring=ring,station=station,villages=villages,travel=travel)
 return r
if __name__=='__main__':
 for k in 'ABC':
  r=construct(k)
  print(k,*(round(r[v].area,3)for v in ['dense','outer','town','villages']),[round(g.area,2)for g in r['ds']])
  print('centres off',[(j,round(sh.Point(s).distance(r['ds'][j+1]),2))for j,s in enumerate(sites[k]) if not r['ds'][j+1].contains(sh.Point(s))],r['station'],r['town'].distance(r['outer']))
