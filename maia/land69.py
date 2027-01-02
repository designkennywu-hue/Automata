"""After roads, settle blocks, deeds, the last house and open fields."""
from connect69 import *
from audit68 import change
def threshold(g,area=.00025):
 a=pieces(g)
 return join(a[sh.area(a)>area])
def edge(R,rec):
 d,e,v=(b68[n].copy()for n in ('ds','es','vs'))
 ax={n:g for n,c,g in rec}
 def side(n,w):return ax[n].buffer(w,cap_style='flat',join_style='bevel')
 def take(g,box0):return g.difference(B(*box0))
 # End the wedge on the last crossing not on the old point.
 d[5]=take(d[5],(-.85,2.574,-.18,2.78)).union(side('Long orchard',.036))
 d[14]=take(d[14],(-.57,-3.2,.045,-2.73)).union(side('South allotments',.041))
 d[17]=take(d[17],(-2.37,-.1,-1.66,.221)).union(side('Hops',.029))
 d[19]=d[19].difference(B(2.16,.93,2.693,1.15).difference(side('Head race',.029))).union(side('Upland',.029))
 # Weld earlier survey fragments to the sidings, or release them for loading.
 d[15]=threshold(d[15],.035).union(side('Glass lane',.045))
 d[15]=d[15].difference(B(1.76,-1.735,2.41,-1.37).difference(join([side('Fair',.095),side('Sidings',.067),side('Bond',.05)])))
 d[15]=d[15].union(side('Nursery',.048).intersection(B(1.04,-2.396,1.54,-1.68)))
 d[15]=d[15].difference(polygon('.85,-1.753 1.144,-1.86 1.302,-2.299 1.3,-2.45 .8,-2.45'))
 # Keep a compact plot north of the branch around the two sidings
 # entrances. Release the three thin tails, including the one below rail.
 d[15]=d[15].union(polygon('2.194,-1.362 2.194,-1.281 2.333,-1.238 2.421,-1.23 2.452,-1.319 2.405,-1.362'))
 d[15]=d[15].union(polygon('1.774,-1.648 1.774,-1.491 1.985,-1.411 2.26,-1.418 2.367,-1.481 2.311,-1.667 2.095,-1.72'))
 # Long arms are purchases from roads now on the ground. Hold earlier
 # agreements beside crossings, leave specific gaps for field access.
 e[21]=take(e[21],(-1.825,2.58,-1.33,3.182)).union(side('Mill ford',.048))
 e[21]=take(e[21],(-2.34,3.35,-1.983,3.79))
 e[24]=e[24].difference(polygon('1.742,2.23 1.918,2.319 2.05,2.51 1.92,2.533 1.855,2.416'))
 e[24]=e[24].union(join([side(n,.048)for n in ['Hollow','Lower orchards','View','Reservoir west','Horn','Beck']]))
 # The nursery meadow stays open to north of the road.
 e[18]=e[18].difference(polygon('-4.04,1.361 -3.762,1.26 -3.51,1.22 -3.376,1.16 -3.422,1.56 -4.016,1.58'))
 e[30]=take(e[30],(-5.49,-1.944,-4.909,-1.632)).union(side('West service',.046).intersection(B(-4.73,-2,-4.354,-1.338)))
 e[31]=take(e[31],(-4.29,-2.74,-4.122,-2.146)).union(side('Hay road',.041).intersection(B(-4.656,-2.57,-4.243,-2.297)))
 e[35]=e[35].difference(polygon('-1.582,-4.103 -1.359,-4.052 -1.301,-4.298 -1.624,-4.342'))
 e[36]=take(e[36],(-.578,-3.851,-.064,-3.569)).union(side('Cricket lane',.046))
 e[37]=take(e[37],(1.298,-3.563,1.511,-3.25)).union(join([side(n,.051)for n in ['Dons','West wing','Hall']]))
 e[37]=take(e[37],(1.67,-3.136,1.966,-2.88))
 e[41]=take(e[41],(4.685,-1.968,5.244,-1.476))
 e[42]=join([side('North station',.071),side('Parcels',.077),e[42].intersection(B(4.906,-1.899,5.619,-1.352)),e[42].intersection(B(5.626,-2.236,5.872,-1.953)),side('East dyke',.076).intersection(B(5.329,-2.004,5.61,-1.48))])
 e[43]=e[43].difference(polygon('4.511,-2.715 5.202,-2.895 5.133,-3.12 4.471,-2.929'))
 # Complete blocks where most of the frontage has already been bought.
 links=[l for c,l in surf(R)]
 closed=pieces(sh.polygonize(sh.get_parts(join(links))))
 gross=join([*d,*e])
 pockets=closed[(sh.area(closed)>.001)&(sh.area(closed)<.055)]
 pcts=sh.area(sh.intersection(pockets,gross))/sh.area(pockets)
 index=sh.STRtree(d+e)
 for g in pockets[(pcts>.57)&(pcts<.987)]:
  j=max(index.query(g),key=lambda k:g.intersection(index.geometries[k]).area)
  if j<20:d[j]=d[j].union(g)
  else:e[j-20]=e[j-20].union(g)
 # Settle priority of land claims. Existing woods and site boundaries survive.
 locked=join([park,water.buffer(.008),tracks,freeway,b68['wood'],b68['scrub'],wall])
 held=sh.Polygon()
 tree=sh.STRtree(pieces(locked))
 for a in [d,e,v]:
  for i,g in enumerate(a):
   b=tree.query(g)
   local=sh.make_valid(sh.clip_by_rect(locked,*g.buffer(.03).bounds))if len(b)else sh.Polygon()
   geom=threshold(g.difference(local).difference(held).intersection(frame),.0014)
   geom=threshold(sealed(geom),.0014)
   a[i]=geom
   held=join([held,geom])
 # Rail easements run inside these two station sites in the original deed.
 for i,n in [(9,'Central'),(10,'Works')]:d[i]=sealed(join([d[i],sites[n]]))
 d0,e0,v0=[sealed(join(q))for q in [d,e,v+[wall]]]
 r=dict(ds=d,es=e,vs=v,dense=d0,sub=e0,rural=v0,built=sealed(join([d0,e0,v0])))
 return r
def farmland(r,R):
 # Retain the upland leases. On stable ground the edges of holdings share
 # the new long runs. East and west surveys have separate bearings and widths.
 from shapely.affinity import rotate
 gen=np.random.default_rng(165)
 fabric=[B(-1.46,-5.985,1.506,-3.824),B(4.34,-3.07,6,-1.44)]
 land=join(soil['agri'][~sh.is_empty(soil['agri'])])
 limit=join(fabric)
 rout=sh.STRtree([g for n,g in surf(R)])
 def strips(g):
  cuts=[rout.geometries[i]for i in rout.query(g,predicate='intersects')]
  cut=join([l.buffer(.0035,cap_style='square') for l in cuts])
  return threshold(g.difference(cut),.0004)
 all=[]
 for i,g in enumerate(fabric):
  area=land.intersection(g).difference(r['built'])
  origin=pair(g.centroid)
  x,y,X,Y=g.bounds;y-=.17;x-=.17
  while y<Y+.13:
   h=gen.uniform(.142,.33);a=x
   while a<X+.18:
    w=gen.uniform(.054,.144)
    a1=rotate(B(a,y,a+w,y+h),(.62,-1.56)[i],origin=tuple(origin))
    all.extend(pieces(strips(a1.intersection(area))))
    a+=w
   y+=h
 retain=[v for v in soil['agri']if not v.is_empty]
 rest=pieces(sh.difference(retain,join([limit,r['built']])))
 # Carry the upland field deeds forward, splitting them at new access roads.
 old=[h for g in rest if g.area>.0002 for h in pieces(strips(g)if rout.query(g,predicate='intersects').size else g)]
 fs=np.array([g for g in (all+old)if g.area>.0002])
 return fs,gen.integers(0,len(fields),len(fs)),len(all)
def frontages(r,R):
 # The B69 parcels illustrate frontage and rear depth only. All are divided
 # after the street reservation, so no main road can run through a title.
 gs=[g for c,g in surf(R)]
 width=dict(avenue=.012,collector=.008,local=.0045,lane=.0025)
 right=join([g.buffer(width[c],quad_segs=3)for c,g in surf(R)])
 blocks=pieces(r['built'].difference(right).difference(join([*sites.values(),*grounds])))
 blocks=blocks[sh.area(blocks)>.0005]
 streets=sh.STRtree(gs)
 gen=np.random.default_rng(280)
 titles=[];rear=[]
 for g in blocks:
  a=pair(g.centroid)
  span=.014 if P(a).distance(P(market))<.69 or P(a).within(wall)else .034 if P(a).distance(P(1.6,-.53))<.8 else .021
  ring=g.exterior
  n=int(ring.length/span)
  d=np.arange(n)+gen.uniform(.11,.89,n)
  ps=sh.line_interpolate_point(ring,d/n,normalized=True)
  live=sh.distance(ps,streets.geometries[streets.nearest(ps)])<.015
  pts=ps[live]
  if len(pts)<2 or g.area<.0013:
   (titles if len(pts)else rear).append(g);continue
  cells=pieces(sh.voronoi_polygons(sh.multipoints(pts),extend_to=g.envelope))
  pieces0=pieces(sh.intersection(cells,g))
  titles.extend(pieces0[sh.area(pieces0)>.00008])
 return right,blocks,np.array(titles),rear
def finish():
 R,E,paths,rec=through69()
 r=edge(R,rec)
 print('areas',[(n,round(r[n].area,4))for n in ['dense','sub','rural','built']],flush=True)
 for x,y in [(b68,r),(r,b68)]:
  print('lost',[(round(g.area,3),np.round(pair(g.centroid),2).tolist())for g in pieces(x['built'])if g.area>.01 and g.intersection(y['built']).area<.0001])
 print('change',change(b68['built'],r['built']),[step_test(r['built'],tolerance=a)['pct']for a in [12,45]],flush=True)
 net=sh.MultiLineString([l for _,l in surf(R)])
 print('missed',[(np.round(pair(g.centroid),2).tolist(),round(g.area,3),round(g.distance(net),4))for g in pieces(r['built']) if g.area>.01 and g.distance(net)>.001],flush=True)
 (cache/'edge69').write_bytes(pickle.dumps(r))
 r['farm'],r['tones'],r['plainCount']=farmland(r,R)
 print('fields',len(r['farm']),r['plainCount'],flush=True)
 r['reservation'],r['blocks'],r['titles'],r['rear']=frontages(r,R)
 print('blocks, titles, rear',len(r['blocks']),len(r['titles']),len(r['rear']))
 (cache/'land69').write_bytes(pickle.dumps(r))
def land69():return pickle.loads((cache/'land69').read_bytes())
if __name__=='__main__':finish()

