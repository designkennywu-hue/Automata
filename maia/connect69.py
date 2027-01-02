"""Finish lanes and stations, draw blocks only from the resulting network."""
from neighbours69 import *
def key(p):return tuple(np.rint(pair(p)*1e6).astype(int).tolist())
def tie(R,aims):
 # Spokes to waterfront warehouses often became a single rear road.
 # Join only compatible heads. Never connect through a park or right of way.
 old=surf(R);raw=[v for c,v in old];tree=sh.STRtree(raw)
 keep=[i for i,(p,why)in enumerate(aims)if why in ['yard','rear court','landing','garden court','rail fence','highway turning head']]
 points=[aims[i][0]for i in keep]
 stems=[]
 for p in points:
  g=raw[tree.nearest(p)]
  u=vec(g,g.length);stems.append(u)
 wet=join([fixed69,wall.boundary.buffer(.008),b68['wood']])
 sh.prepare(wet)
 added=[];linked=defaultdict(list)
 for i,j in sorted(cKDTree(np.array([pair(p)for p in points])).query_pairs(.186),key=lambda ij:(points[ij[0]].distance(points[ij[1]]),ij)):
  a,b=points[i],points[j];length=a.distance(b)
  if length<.035:continue
  d=(pair(b)-pair(a))/length
  if d@stems[i]<-.43 or d@stems[j]>.43:continue
  if any(d@v>-.52 for v in linked[i])or any(d@v<.52 for v in linked[j]):continue
  g=L([a,b])
  if wet.intersects(g):continue
  core=substring(g,.008,g.length-.008)
  if tree.query(core,predicate='dwithin',distance=.006).size or any(core.distance(t)<.006 for t in added):continue
  if tree.query(g.interpolate(length*.5),predicate='dwithin',distance=min(.034,length*.39)).size:continue
  R['local' if length>.095 else 'lane'].append(g);added.append(g)
  linked[i].append(d);linked[j].append(-d)
 print(len(added),'returns')
def bank(R):
 # Follow the south water edge from the old bridge to the upstream side
 # of the last road before the pumping station. Preserve bend vertices.
 g=max(sh.get_parts(water.buffer(.016).boundary.intersection(B(.78,-.365,2.42,.601))),key=lambda g:g.length)
 a=g.intersection(roads[0]);b=g.intersection(roads[6])
 return substring(g,g.project(a),g.project(b))
def approaches(R):
 # Major sites receive a public approach up to the site line. At a station
 # the final piece is on foot, to the nearest platform side.
 access=[];paths=[];table=[]
 network=sh.MultiLineString([v for c,v in surf(R)])
 for n,t in sites.items():
  if network.distance(t)>.001:
   s,e=nearest_points(network,t)
   g=L([s,e]);access.append(g);R['lane'].append(g)
  else:continue
  table.append((e,n+' entrance'))
 for i,t in enumerate(halts):
  for g in sorted([g for c,g in surf(R)],key=t.distance):
   a=L([t,nearest_points(t,g)[1]])
   if not a.intersects(freeway)and not a.intersects(water):
    paths.append(a);break
 bankline=bank(R)
 paths.extend([bankline,walk[-1]])
 return access,paths,table
def splitroads(R,aims):
 # Insert junction vertices in the receiving street even on a long tangent.
 # Only survey roundoff at a join (under 2 cm) is consolidated.
 raw=surf(R);gs=[g for n,g in raw];tree=sh.STRtree(gs);at=defaultdict(dict)
 for i,g in enumerate(gs):
  for p in [P(g.coords[0]),P(g.coords[-1])]:
   for j in tree.query(p,predicate='dwithin',distance=.00002):
    if i==j:continue
    t=gs[j];d=t.project(p)
    if .0000002<d<t.length-.0000002:at[j][d]=list(p.coords[0])
 for i,v in at.items():
  a=sh.get_coordinates(gs[i]);u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(a,axis=0),axis=1))]
  g=L(np.r_[a,np.array(list(v.values()))][np.argsort(np.r_[u,list(v)])])
  gs[i]=sh.remove_repeated_points(g,.0000001)
 for n in census.ranks[2:]:R[n]=[]
 for (n,_),g in zip(raw,gs):R[n].append(g)
 G=census.graph(surf(R))
 heads={key(p):why for p,why in aims}
 loose=[p for p in G if G.degree(p)==1 and frame.contains(census.pt(p)) and p not in heads]
 print('loose',len(loose),loose[:10],'components',sorted(map(len,nx.connected_components(G)),reverse=True)[:10])
 return {p:heads[p]for p in G if G.degree(p)==1 and p in heads}
def resurvey(R,rec,aims):
 # Survey correction after the forest overlay. Keep the established
 # northern rail crossing. Drop the survey grid from the high west slope.
 remove={'West dairy','Tithe','Pump','Cow lane','Presser','Sheaf','Grain','North pasture','Store'}
 out=[];items={n:g for n,c,g in rec}
 for n,c,g in rec:
  if n in remove:R[c].remove(g)
  else:out.append((n,c,g))
 rec[:]=out
 aims[:]=[(p,t)for p,t in aims if t not in ('grain store','field store') and not(t=='stock gate' and p.x<0)]
 for j in [25,26,27]:R['local'].remove(byways[j])
 for i in [19,21,22]:R['local'].append(byways[i])
 def lane(n,a,t,b=None,reason=''):
  tail=seq(t);k='lane'if reason else 'local'
  for j,p in [(0,a),(-1,b)]:
   if p is not None:tail[j]=pair(about(roads[p]if type(p)==int else items[p],*tail[j]))
  g=L(tail)
  items[n]=g;R[k].append(g);rec.append((n,k,g))
  if reason:aims.append((P(g.coords[-1]),reason))
 # Tithe still reaches the railway cottages. The old ridge road bends away.
 v=items['Tithe'];g=substring(v,0,v.project(P(items['Hay road'].coords[-1])))
 R['local'].append(g);rec.append(('Tithe', 'local',g))
 # Crossroads in the open south. The diagonal market road is older.
 lane('Dairy',10,'-.535,-3.852 -.523,-4.655 -.514,-5.162 -.511,-5.699 0,-5.692',0)
 lane('Pump',10,'-1.467,-4.072 -1.405,-4.342 -1.389,-4.663 -.526,-4.655','Dairy')
 lane('Oats',0,'-.314,-4.65 .321,-4.645 .814,-4.635 1.367,-4.627',6)
 lane('Mill gate',10,'.321,-3.713 .321,-4.645 .312,-5.136 .306,-5.699 .304,-6.21')
 lane('Church farm',0,'-.151,-5.136 .312,-5.136 .79,-5.132 1.04,-5.129',6)
 lane('Stead',0,'.108,-5.70 .306,-5.699 .969,-5.685',6)
 lane('Ditch','Dairy','-.514,-5.162 -.107,-5.153',0)
 lane('Grain','Mill gate','.316,-4.136 .584,-4.129',reason='grain store')
 lane('North pasture','Oats','.761,-4.634 .759,-4.312',reason='stock gate')
 lane('Packing','Church farm','.642,-5.13 .641,-5.288',reason='packing bay')
 lane('Stock','Pump','-1.157,-4.662 -1.158,-4.919',reason='stock gate')
 lane('Dairy gate','Mill gate','.328,-5.413 .173,-5.409',reason='dairy gate')
def through():
 R,A,aims,rec=grown()
 R['ramp']=slips
 tie(R,aims)
 p=P(3.926,-2.768)
 for n,a,t in [('Goods east',near([g for c,g in surf(R)],p),'3.947,-2.892 4.017,-3.178'),('Goods west',about(roads[7],3.591,-2.421),'3.656,-2.585 3.763,-2.84 3.878,-3.2')]:
  g=bend([pair(a),*seq(t)])
  assert not g.intersects(join([tracks,freeway,water]))
  R['lane'].append(g);aims.append((P(g.coords[-1]),n+' unloading bay'));rec.append((n,'lane',g))
 # Rail cottages and suburban rights of way, drawn before their back deeds.
 roads0={n:g for n,c,g in rec}
 for n,u,v,t in [
 ('North station',1,'East dyke','5.081,-1.314 5.148,-1.492 5.272,-1.591 5.475,-1.709'),
 ('Parcels',9,'East dyke','4.379,-1.548 4.64,-1.529 4.822,-1.57 5.14,-1.731 5.339,-1.824 5.46,-1.899'),
 ('Hay road',8,'Tithe','-4.296,-2.457 -4.521,-2.424 -4.862,-2.416'),
 ('Cricket lane',10,0,'-.534,-3.806 -.446,-4.166 -.328,-4.223'),
 ('Mill ford',3,3,'-1.787,2.526 -1.721,2.865 -1.767,3.065 -1.897,3.139'),
 ('Long orchard',11,11,'-.35,2.354 -.505,2.392 -.605,2.56 -.461,2.585'),
 ('South allotments',13,0,'-.221,-2.85 -.109,-2.705 .131,-2.713 .215,-2.802')]:
  z=seq(t)
  for j,c in [(0,u),(-1,v)]:
   l=roads[c]if type(c)==int else roads0[c]
   z[j]=pair(about(l,*z[j]))
  g=bend(z)
  if g.intersects(join([water,tracks,freeway])):print('blocked',n,[round(g.intersection(t).length,3) for t in (water,tracks,freeway)]);continue
  R['local'].append(g);rec.append((n,'local',g))
 resurvey(R,rec,aims)
 # The shared gardens took back these proposed back drives. Drop the
 # whole drive at its mouth, never slice off the part outside a parcel.
 for x,y in [(-1.837,.150),(-1.915,.187),(-4.97,-1.726),(-1.404,-4.19),(-1.092,1.426),(-2.669,-.92),(1.988,2.162)]:
  p=P(x,y)
  n,g=min(surf(R),key=lambda a:a[1].distance(p))
  assert g.distance(p)<.001 and P(g.coords[-1]).distance(p)<.001
  R[n].remove(g);rec[:]=[a for a in rec if a[2]!=g]
  aims[:]=[(q,t)for q,t in aims if q.distance(p)>.001]
 for i,(p,why)in enumerate(aims):
  if min(p.distance(P(-.653,2.596)),p.distance(P(2.505,1.546)))<.001:aims[i]=(p,'wood gate')
 # Six offset junctions in the survey were separated by less than four
 # metres. Seat both entries at one crossing, preserving every old axis.
 for x,y,X,Y in [(.736871,-.128142,.736298,-.131977),(-2.05244,.258784,-2.052330,.259411),(3.630686,.55021,3.63,.55),(-.576651,2.468836,-.580486,2.46976),(1.787605,-.734134,1.787614,-.734195),(5.35313,-1.639874,5.35327,-1.636109),(1.693935,-.722686,1.693941,-.722663)]:
  p=P(x,y);t=P(X,Y)
  for c in ['collector','local','lane']:
   for j,g in enumerate(R[c]):
    if g.distance(p)>.000002 or g.distance(t)<.000003:continue
    a=sh.get_coordinates(g);d=g.project(p)
    if d<.00001:a[0]=[X,Y]
    elif d>g.length-.00001:a[-1]=[X,Y]
    else:
     u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(a,axis=0),axis=1))]
     a=np.vstack([a[u<d-.008],[X,Y],a[u>d+.008]])
    R[c][j]=L(a)
    rec=[(s,k,R[c][j]if q==g else q)for s,k,q in rec]
 access,paths,siteheads=approaches(R);aims+=siteheads
 ends=splitroads(R,aims)
 print('bank',paths[-2].length,paths[-2].distance(water),list(paths[-2].coords)[::100][:3])
 print('ends',Counter(ends.values()))
 print('sites',[(g.length,g.intersects(freeway)) for g in access])
 print('unserved',[(i,round(g.area,3))for i,g in enumerate(pieces(b68['built']))if g.area>.01 and g.distance(sh.MultiLineString([l for _,l in surf(R)]))>.001])
 (cache/'roads69').write_bytes(pickle.dumps((R,ends,paths,rec)))
def through69():return pickle.loads((cache/'roads69').read_bytes())
if __name__=='__main__':through()

