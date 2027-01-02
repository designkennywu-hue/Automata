"""Assign open ground from recorded claims, road frontage, stream function and farm access."""
from streets62 import *
from woods62 import corner_share
palette={'River park':'#9aca9f','Quay':'#d4b798','Forecourt':'#ebce98','Garden plots':'#c5cc8f','Sports ground':'#a1c7ae','Service yard':'#b8afb0','Vacant lot':'#d7cec7','Burial ground':'#87a495','Waterworks':'#89b4c2','Pump basin':'#6399a3','Old pit':'#c3a684','Freight yard':'#ae9b90','Scrub':'#cad4a6','Pasture':'#dbe1b9','Orchard':'#b7c881','Farm':'#e8d9ac'}
reservations=[
 ('Fort orchard','Orchard','The fort keeps the sight of approaching carts clear of buildings.'),
 ('Old drove','Pasture','Common grazing along the route up to the pass.'),
 ('Irrigated flats','Farm','Floodable beds retain their connection to west-bank cultivation.'),
 ('Pumping station','Pump basin','Stormwater detention and access surround the pumping plant at the creek mouth.'),
 ('Old pit','Old pit','Steep clay faces and a settling pool prevent infill behind the kilns.'),
 ('Garden leases','Garden plots','Small plots stay in household use on either side of the drain.'),
 ('Freight triangle','Freight yard','Rail and works road trap a wedge used for loading and pallet storage.'),
 ('Waterworks','Waterworks','The east inlet supplies settling ponds and filter beds.'),
 ('High pasture','Pasture','A saddle carries seasonal grazing below the cut.'),
 ('Burial ground','Burial ground','A walled cemetery predates the railway. Preserve the divided plots.'),
 ('Orchard strips','Orchard','Growers keep pear trees on a strip between the feeder road and nursery.'),
 ('Wash','River park','Side valley flood ground remains a public walk.')]
# The first claims are the public river grounds and former railway lots immediately around Exchange.
captures=[
 ('Exchange bank','River park','Set back the public walk at the outside bend between the bridge and tower courts.','.21,-.12 .81,-.04 1.62,-.11 2.24,-.16 2.34,.36 1.29,.7 .75,.53'),
 ('Station square','Forecourt','A public forecourt and pedestrian connection to Central occupy the gap behind the avenue.','.47,-.7 1.34,-.73 1.27,-1.23 .51,-1.19'),
 ('Goods apron','Freight yard','Retain rail access to former warehouses beside the station throat.','1.23,-.88 2.56,-.83 2.57,-1.6 1.23,-1.6'),
 ('Bridge stairs','Quay','Paved landings at the low approach allow people under the bridge.','-.61,.03 .22,.27 .8,.68 .93,-.11 .21,-.4 -.56,-.27'),
 ('Station games','Sports ground','Open recreation between the station branch and racecourse terraces.','-.3,-1.1 .95,-1.07 1.15,-1.86 .91,-2.04 .24,-1.84 -.33,-1.57'),
 ('Glasshouse green','Sports ground','The teaching hospital shares a recreation space with the school.','1.1,-1.2 2.32,-1.36 2.47,-1.67 1.85,-2.27 1.09,-2.11'),
 ('Weir gardens','Garden plots','Mill workers retain small kitchen gardens north of the old weir.','1.02,.38 2.1,.06 2.91,.48 2.84,1.62 1.05,1.66'),
 ('Wharf landings','Quay','Stone handling and barge access run beside the lime wharf.','2.55,.5 3.74,.45 3.92,-.4 2.5,-.12'),
 ('North playing fields','Sports ground','The school and academy share the flat ground above the steps.','-.25,.98 1.76,1.18 1.61,2.27 .02,2.05'),
 ('Garden Town plots','Garden plots','Preserve kitchen gardens between earlier leases.','-1.18,.56 .61,.35 .47,1.56 -.65,2.07 -1.24,1.74')]
def commons(r,q):
 residual=frame.difference(join([water,r['built'],tracks,cut,park,r['wood'],r['scrub']]))
 land=[];remaining=residual;sh.prepare(r['dense'])
 def put(n,use,reason,g):
  nonlocal remaining
  g=g.intersection(remaining)
  if g.area>1e-7:
   land.append((n,use,reason,g))
   remaining=remaining.difference(g)
 for n,c,why,s in captures[:3]:put(n,c,why,polygon(s))
 for (n,c,why),(name,t) in zip(reservations,preserved):
  assert n==name
  put(n,c,why,join(q['plots'][sh.contains_xy(polygon(t),*q['xy'].T)]))
 for n,c,why,s in captures[3:]:put(n,c,why,polygon(s))
 put('Bank path','River park','Waterfront easements keep the near bank open to walkers and floods.',quay.buffer(.025))
 put('Cut edges','Service yard','Space for ballast, rail maintenance and emergency vehicle access.',tracks.buffer(.042))
 put('Road verges','Scrub','Grassed clearance at the road cuts and slip lanes.',cut.buffer(.044))
 # Only mapped farm catchments can receive crop ink. A large exterior field must feed an inner finger.
 farms=[
 ('West pass terraces','-6.2,6.2 -1.6,6.2 -1.24,3.82 -.8,2.57 -1.14,1.72 -2.17,1.13 -2.82,.44 -5.32,.46 -6.2,.2'),
 ('Mill valley','-2.4,6.2 .29,6.2 -.14,3.04 -.39,2.34 -.9,1.8 -2.03,1.95'),
 ('Pass farms','.69,6.2 4.61,6.2 4.22,3.99 2.53,1.75 1.56,2.36'),
 ('Island plain','-6.1,.16 -4.99,.66 -3.62,.32 -2.22,.25 -2.15,-.46 -2.73,-.66 -3.16,-.86 -4.6,-2.99 -6.2,-2.54'),
 ('Southern wheat','-6.1,-6.1 -6.2,-3.51 -3.24,-2.12 -2.46,-2 -1.86,-2.74 -.68,-2.62 -.02,-3.18 .21,-3.8 2.1,-3 3.15,-2.28 4.19,-3.13 5.27,-5.25 6.2,-5.47 6.2,-6.1'),
 ('East plots','4.46,4.1 6.3,3.87 6.2,-5.21 4.22,-3.97 3.87,-2.41 4.33,-1.21 3.95,-.11 3.46,.87')]
 for n,t in farms:
  # Require real access through a broad run, eliminating the isolated field islands.
  ext=remaining.intersection(polygon(t))
  keep=join(g for g in pieces(ext) if (g.area>.068 and g.distance(r['dense'])>.08 or g.area>.31) and g.distance(sh.MultiLineString(roads+byways))<.025 and g.representative_point().distance(P(0,0))>1.5)
  put(n,'Farm','Contiguous low ground with a route to working land beyond the built edge.',keep)
 # Closed or small gaps have their own local job. Classify by adjacent use, never by a background field colour.
 put('Station sidings','Freight yard','Unbuilt land beside sidings serves goods transfer.',tracks.buffer(.124))
 put('District service courts','Service yard','Work space beside the mall, works, clinic, prison or campus.',join(sites.values()).buffer(.133))
 put('Wet commons','River park','Open ground along the creek and sheltered portions of the riverbank.',water.buffer(.109))
 street=sh.MultiLineString(roads+byways)
 cleared=remaining
 cells=q['plots'][sh.contains_xy(cleared,*q['xy'].T)]
 cells=cells[sh.area(cells)>1e-8]
 p=sh.get_coordinates(sh.point_on_surface(cells));x,y=p.T
 near=sh.points(p)
 # Distance to centres of holdings, so an orchard can run past a neighbourhood boundary.
 d=sh.distance(near,r['dense'])
 ground=height(x,y)-312-2.65*x-5*abs(y)
 groups=np.select([ground>42, (d<.16)&(sh.area(cells)<.003),d<.25,(d<.5)&(y<0), (y>1.4)&(ground<35)],['Scrub','Vacant lot','Garden plots','Sports ground','Orchard'],'Pasture')
 for n,why in [('Scrub','Steep ground and unmanaged woodland margins.'),('Vacant lot','Small remnant too narrow for a new frontage.'),('Garden plots','Residents use the back of the last built plot.'),('Sports ground','Playing fields occupy level ground shared between estates.'),('Orchard','Fruit trees occupy the sheltered upper valley.'),('Pasture','Grazing on grass outside irrigated or drained field systems.')]:
  put(n,n,why,join(cells[groups==n]))
 put('Woodland margin','Scrub','Unmanaged low growth on the edge of woodland.',r['wood'].buffer(.08))
 put('Lease edges','Garden plots','Short allotments along the last residential streets.',r['dense'].buffer(.25))
 if remaining.area>0:land.append(('Grazed margins','Pasture','Grazing on remaining grass outside the crop systems.',remaining))
 mat={c:join(g for n,k,w,g in land if k==c)for c in palette}
 return land,mat
if __name__=='__main__':
 r=finalmap();q=base();land,mat=commons(r,q)
 print([(n,round(g.area,3))for n,g in mat.items()],flush=True)
 print('check',[(p,[n for n,k,w,g in land if g.covers(P(p))])for p in [(1.1,.4),(1,-1),(2,-1.25)]])
 print('named',[(n,round(g.area,3))for n,c,w,g in land[:16]])
 (cache/'uses62c').write_bytes(pickle.dumps((land,mat),5))

