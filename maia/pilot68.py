"""Three comparisons before the regional survey. Coordinates in km, north positive."""
from measure68 import *
from woods62 import clearings,grooves,rf,from_origin,mapping,gaussian_filter
import streets62
# The west deed runs along a catch drain. The east side follows the back lane to its bend.
def reservoir():
 lane=byways[41]
 a=substring(lane,lane.project(P(1.809,1.895)),lane.project(P(2.276,2.77)))
 west=bend('1.731,3.631 1.689,3.378 1.7,3.156 1.62,2.966 1.553,2.714 1.39,2.27 1.355,2.057 1.372,1.93')
 side=bend('2.135,2.748 2.157,2.923 2.128,3.141 2.088,3.3 2.091,3.471')
 return sh.Polygon([*west.coords,(1.617,1.814),*a.coords,*side.coords,(1.936,3.45),(1.899,3.602)]).buffer(0)

# Streets drawn between feeder junctions, cooperative gardens and the railway flank.
spindle=[
 '-2.3,.395 -2.14,.364 -2.032,.34 -1.93,.322 -1.84,.281 -1.75,.22',
 '-2.099,.08 -2.008,.204 -1.958,.264 -1.93,.322 -1.882,.47 -1.795,.63',
 '-1.884,.045 -1.858,.217 -1.84,.281 -1.755,.419 -1.661,.514',
 '-2.26,.532 -2.115,.474 -1.987,.482 -1.882,.47 -1.755,.419',
 '-2.14,.364 -2.094,.293 -2.082,.15',
 '-2.008,.204 -1.921,.164 -1.867,.145 -1.796,.146',
 '-1.995,.572 -1.903,.587 -1.832,.57 -1.747,.532',
 '-2.032,.34 -2.105,.413 -2.115,.474',
 '-1.905,.406 -1.814,.371 -1.797,.351']
def reroute(r,draw):
 original=streets62.pattern
 def drawstreet(n,*p):return [bend(a)for a in draw[n]] if n in draw else original(n,*p)
 try:
  streets62.pattern=drawstreet
  r.update(streets62.routes(r))
 finally:streets62.pattern=original

def canopy68(bounds,regional=False):
 # Trial cut all lanes. In the region the smaller hill tracks keep their canopy.
 radius,minimum=(.135,.15) if regional else (.111,.164)
 # Aligned 8 m grid throughout. No canopy roughness on managed ground.
 a,b,c,d=bounds;step=.008;pad=.48
 u=np.arange(np.floor((a-pad)/step),np.ceil((c+pad)/step))*step
 v=np.arange(np.floor((b-pad)/step),np.ceil((d+pad)/step))*step
 x,y=np.meshgrid(u,v);shape=x.shape;tr=from_origin(u[0]-step/2,v[-1]+step/2,step,step)
 def dist(gs):
  p=rf.rasterize([(mapping(g),1) for g in gs],out_shape=shape,transform=tr,all_touched=True)[::-1]
  return distance_transform_edt(1-p)*step if p.any() else np.full(shape,100.)
 def area(z,limit=.0004):
  r,ix=contourpy.contour_generator(x=u,y=v,z=z,fill_type='OuterOffset').filled(0,1e6)
  ps=[sh.Polygon(p[:i[1]],[p[j:k] for j,k in zip(i[1:],i[2:])])for p,i in zip(r,ix)]
  return largest(sh.simplify(join(sh.buffer(ps,0)).intersection(B(*bounds)),.003),limit)
 z=height(x,y);gy,gx=np.gradient(gaussian_filter(z,3),8)
 grade=np.hypot(gy,gx)
 river=dist(flows[:5]);creek=dist(flows[5:]);gully=dist([bend(t)for t in grooves])
 pasture=join(ribbon(t)[1]for t in clearings)
 cutline=dist([pasture])-dist([B(a-pad,b-pad,c+pad,d+pad).difference(pasture)])
 # Only in the grazed cuts, draws or on rock faces can crowns break the management line.
 ravine=np.minimum(gully,creek);exposed=np.maximum.reduce([(radius-ravine)/.046,(grade-minimum)/.075,(.096-abs(cutline))/.047])
 irregular=np.clip(exposed,0,1)
 rng=np.random.default_rng(708)
 def breeze(s):
  noise=rng.standard_normal((1650,1650))
  return gaussian_filter(noise,s)[int(round(v[0]/step))+825:int(round(v[0]/step))+825+len(v),int(round(u[0]/step))+825:int(round(u[0]/step))+825+len(u)]*3.54*s
 stand,crown=(.136,.102) if regional else (.145,.105)
 edge=(stand*breeze(9)+crown*breeze(1.7))*irregular
 rise=z-312-2.65*x-5*abs(y)
 slope=gaussian_filter(rise/80+grade*3.15+.13*gy+.063*(gaussian_filter(z,14)-z),8 if regional else 9)-(.89 if regional else .94)
 wet=np.maximum.reduce([(.185-river)/.21,(.057-creek)/.095,(.045-gully)/.075])
 wet=np.where((abs(x)<2.58)&(abs(y)<1.9),np.maximum((.025-river)/.07,(.03-creek)/.06),wet)
 score=np.minimum(np.maximum(slope,wet),cutline/.115+edge*1.5)+edge
 # The cleared side of a meadow survives as a continuous edge. Hold the verge clear alongside roads.
 meadow=[polygon(t) for t in hay]
 verge=join(sh.buffer(roads,.010)) if regional else join(sh.buffer(roads+byways,.012))
 cleared=join([water,verge,*meadow])
 wood=area(score).difference(cleared);scrub=area(score+.16).difference(cleared).difference(wood)
 return wood,scrub,dict(road=verge,meadow=join(meadow),grazed=pasture,draw=area(radius-ravine),rock=area(grade-minimum),bank=area(wet))
hay=['-1.54,3.515 -1.337,3.486 -1.105,3.805 -.863,3.933 -.826,4.174 -1.258,4.057 -1.465,3.829',
 '-2.023,3.726 -1.923,3.58 -1.824,3.637 -1.82,4.064 -2.125,4.11 -2.146,3.887']
def pilot():
 r=finalmap();q=base()
 r['es'][24]=reservoir().difference(join([r['dense'],r['rural'],q['steep'],quay,park,cut,tracks,join([polygon(t) for _,t in preserved])]))
 r['sub']=sealed(join(r['es']));r['built']=sealed(join([r[k]for k in ['dense','sub','rural']]))
 reroute(r,{'hex':spindle})
 wood,scrub,marks=canopy68((-2.57,2.72,-.13,5.12))
 r['wood']=wood.difference(join([r['built'],park,cut,tracks]))
 return r
def panel(f,r,i=None,wood=True,roads_only=False):
 g=box(f.x,f.y,f.w,f.h,'#f7f2df')
 def layer(x,c='none',e='none',w=1):
  return f.geom(sh.clip_by_rect(x,*f.b),c,e,w)
 if 'field'in r:g+=layer(r['field'],'#f1e3ac','#beae82',.7)
 if 'plots'in r:g+=layer(r['plots'],'none','#bfae80',.8)
 if wood:g+=layer(r['wood'],'#76a486')
 if 'built'in r:g+=layer(r['built'],'#c6b29c','#907764',1.2)
 if 'dense'in r:g+=layer(r['dense'],'#97a5a1')
 if i!=None and 'ds'in r:g+=layer(r['ds'][i],'#ebc287',clay,2.2)
 if 'roof'in r:g+=layer(r['roof'],'#a4aba4')
 g+=layer(r['flow'],'none','#5791a7',1.1)+layer(r['water'],'#7eb6cd')
 if not roads_only:
  if 'paths'in r:g+=layer(r['paths'],'none','#948666',max(.9,f.p*.0028))
  g+=layer(r.get('street',r.get('local',[])),'none',mainink,max(1.15,f.p*.0047))
 if 'ds'in r:g+=layer(byways+r['access'],'none','#7d6e50',max(1.3,f.p*.005))
 g+=haloed(f,pick(r['road'],B(*f.b)),max(2.2,.009*f.p),'#c16430')
 g+=layer(r['rail'],'none',trackink,max(3,.012*f.p))+dashed(f,pick(r['rail'],B(*f.b)),max(1,.004*f.p),snow,'5 5')
 return g
def trials():
 r=pilot();old=finalmap();i=control('I')
 d=650;w=2110;h=2460
 s=header(w,'B68    /    TRIAL     01','Three small tests before the redraw','North up. Each row keeps one scale. Compare the outside line, the space between streets and the length of uninterrupted woodland.')
 for j,(title,p,span,ref,u,t) in enumerate([('Reservoir',(1.857,2.94),1.58,i,(-2.3,-.5),'Vigevano'),('Spindle',(-1.98,.366),.88,source(17),(0,0),'Gartenstadt'),('Mill valley',(-1.35,3.89),2.3,i,(-1.37,1.5),'Ticino')]):
  for k,a in enumerate([old,r,ref]):
   x=53+k*678;y=253+j*710
   f=Frame(x,y,d,d,*(u if k==2 else p),span)
   g=panel(f,a,17 if j==1 else None,wood=j>0,roads_only=j==2)
   s+=label(x,y-15,[title+'   /   B62','First test',t+'   /   real'][k],26,ink,1)+f.border(g)+bar(x+23,y+d-20,'200 m',f.p*.2)
 s+=legend62(54,h-92,[('Buildings / district','#97a5a1'),('Settlement','#c6b29c'),('Study area','#ebc287'),('Wood','#76a486'),('Water','#7eb6cd'),('Road','#c16430'),('Rail',trackink)],291)
 render(out/'trial.png',w,h,s+credit(w,h,'Study only. The trial uses existing adjacent land. Trees omitted in row one, minor streets in row three.'))
if __name__=='__main__':trials()
