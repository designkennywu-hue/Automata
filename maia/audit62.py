"""Independent probes and negative controls. Uses geometry before annotation."""
from details62 import *
from shapely.geometry import mapping
import gzip
def evidence(k,r):
 # Disaggregate the original residual 'open' observation using the next twelve metres of land.
 p,v,w=sample(r['dense'],.010);valid=np.abs(p).max(1)<5.9999
 p,v,w=p[valid],v[valid],w[valid];near=p+.012*v
 if k in refs62:
  a=Atlas(k);c=np.array(xy(k,*refs62[k][:2]))
  g=a.read('field',rect(*c,6000),True)[2]
  mapped=sh.transform(g,lambda t:(t-c)/1000)
  agr=join(sh.buffer(mapped,0))
  infra=join([*sh.buffer(r['rail'],.014),*sh.buffer(r['highway'],.025)])
  unknown='unclassified'
 elif k=='C':
  import atlas
  agr=atlas.getplan('C')['farms'];infra=join([r['rail'].buffer(.014),r['highway'].buffer(.025)])
  unknown='other'
 else:
  q=basecol(r);agr=q['mat']['Farm'];infra=join([cut,tracks]);unknown='other'
 def contact(g,z=near):sh.prepare(g);return sh.contains_xy(g,*z.T)
 tests=[contact(r['sub'],p+.003*v),contact(r['water'].buffer(.065),p),hill(k,p,v),contact(infra),contact(r['wood']),contact(agr)]
 if k=='B62':tests.append(contact(park))
 labels=['suburb','water','hill','transport','woods','fields','park'][:len(tests)]
 if k=='B62':
  tests.append(contact(r['scrub']));labels.append('Scrub')
  for n,g in q['mat'].items():
   if n!='Farm':tests.append(contact(g));labels.append(n)
 tag=np.select(tests,labels,unknown)
 return {str(n):round(100*w[tag==n].sum()/w.sum(),2)for n in sorted(set(tag))}
def shape(q):
 x=np.array(q['samples_xy_nxny_metres'])[:,-1];x=x[x>0]
 return dict(positive_cv=round(np.std(x)/np.mean(x),3),positive_p10_p50_p90_m=np.round(np.percentile(x,[10,50,90])).astype(int).tolist(),area_bins_under_005_025_1_over=np.histogram(q['patches_km2'],bins=[.01,.05,.25,1,200])[0].tolist())
def cost(g,trip):
 x,y=np.meshgrid(np.arange(-g,g,.5),np.arange(-g,g,.5));cells=sh.box(x,y,x+.5,y+.5).ravel()
 touched=sh.intersects(cells,trip.buffer(.5))
 frames=sh.line_interpolate_point(trip,np.arange(0,trip.length,.05))
 peak=sh.dwithin(cells[:,None],frames,.5).sum(axis=0).max()
 return dict(total=len(cells),passed=int(touched.sum()),peak=int(peak))
def access_test(turns):
 if len(turns)!=48:return False
 for j in range(10):
  group=turns[j*4:j*4+4];ix,iy=[int(x[1:])-1 for x in group[0][0].split(' × ')]
  if {(n,d)for _,n,d,_ in group}!={(n,d)for n in [0,1]for d in ['on','off']}:return False
  for _,n,d,l in group:
   a,b=(l.coords[0],l.coords[-1]) if d=='off' else (l.coords[-1],l.coords[0])
   if P(a).distance(carriages[ix][n])>.000001 or P(b).distance(roads[iy])>.000001:return False
 for _,n,d,l in turns[40:]:
  if P(l.coords[0]).distance(express[n])>.000001 or P(l.coords[-1]).distance(carriages[1-n//2][int(d[-1])])>.000001:return False
 return len({(n,d)for _,n,d,l in turns[40:]})==8
def continuity(r):
 trunk=sh.MultiLineString(roads+byways)
 # Test junctions with a half-metre tolerance, keeping walk ends separate.
 dangling=[]
 for i,g in enumerate(roads+byways):
  links=roads+byways
  for v in [g.coords[0],g.coords[-1]]:
   if frame.contains(P(v))and sh.MultiLineString(links[:i]+links[i+1:]).distance(P(v))>.0005:dangling.append(v)
 def node_key(p):return tuple(np.round(p,5))
 degree=Counter(node_key(t)for g in r['local']for t in [g.coords[0],g.coords[-1]])
 edges=sh.MultiLineString([*roads,*byways,*r['paths']])
 loose=[p for p,n in degree.items()if n==1 and P(p).distance(edges)>.00065]
 net=sh.MultiLineString(roads+byways+r['access'])
 missed=[g.area for g in pieces(r['built'])if g.area>=.01 and g.distance(net)>.0005]
 # Whole interurban network connectivity with endpoint snaps.
 G=nx.Graph();links=roads+byways
 for i,l in enumerate(links):
  for j,k in enumerate(links[:i]):
   if k.distance(l)<.0005:G.add_edge(i,j)
 return dict(main_loose=dangling,local_loose=loose,missing_access=missed,main_connected=nx.is_connected(G)and len(G)==len(links),approach_over_rail=sum(g.intersects(tracks)for g in r['access']))
def makeplan(r):
 # All plan layers in local km. Never include reference geometries in the design file.
 def geo(g):
  if isinstance(g,(list,np.ndarray)):return [geo(a)for a in g]
  return mapping(sh.set_precision(g,.000001,mode='pointwise'))
 a={k:geo(r[k])for k in ['ds','es','vs','dense','sub','built','water','wood','paths','local','access','road','rail']}
 a.update(centre=market,fort=fort,town=town,oldRoad=geo(trip),bridge=geo(bridge),wall=geo(wall),park=geo(park),stations=geo(halts),lanes=geo(byways),sites={n:geo(g)for n,g in sites.items()},highway=geo(express),ramps=[[n,i,d,geo(g)]for n,i,d,g in turns],growth=r['record'],holdings=geo(base()['plots']),contours=geo(base()['contours']),preserved=[n for n,t in preserved])
 q=basecol(r)
 a.update(scrub=geo(r['scrub']),openGround=[dict(name=n,use=c,why=why,km2=round(g.area,7),geometry=geo(g)) for n,c,why,g in q['land']],landKey=palette)
 with gzip.open(Path('maia')/'branch-lines.json.gz','wt') as f:json.dump(a,f,separators=(',',':'))
def audit():
 r=finalmap();base_stats=json.loads((out/'baseline.json').read_text())
 a=diagnose('B62',r);qs={**base_stats,'B62':a}
 for k,g in [('C',oldmap()),('I',neighbourhoods('I')),('D',neighbourhoods('D')),('B62',r)]:
  qs[k].update(shape(qs[k]),contact=evidence(k,g));print(k,qs[k]['contact'],qs[k]['positive_cv'],qs[k]['area_bins_under_005_025_1_over'],flush=True)
 main=sh.MultiLineString(roads+byways+r['access']);ac=continuity(r)
 print('connectivity',ac)
 import atlas
 c=atlas.getplan('C')
 q=basecol(r)
 fields62=sh.get_parts(q['agri']);farms=fields62[sh.area(fields62)>.0005]
 built_checks=dict(area=round(r['built'].area,4),dense=round(r['dense'].area,4),sub=round(r['sub'].area,4),rural=round(r['rural'].area,4),finance=round(r['ds'][0].area,4),old=round(wall.area,4),park=round(park.area,4),sites={n:round(g.area,5)for n,g in sites.items()},field_m2=quant(sh.area(farms)*1e6),suburb_gap_km=round(wall.distance(r['sub']),3),direct_km=P(market).distance(P(town)),road_km=trip.length,gate_km=trip.project(gate),bridge_m=bridge.length*1000,fort_bridge_m=bridge.centroid.distance(P(fort))*1000,fields_along_road_km=trip.intersection(join(farms)).length,monument_inside=r['ds'][0].difference(r['dense']).area<.00001,highway_km=sum(l.intersection(frame).length for l in ways),main_km=sum(l.intersection(frame).length for l in roads),minor_km=sum(l.intersection(frame).length for l in byways),stations=len(halts),islands=len(water.interiors),C_load=cost(4,c['travel']),B62_load=cost(6,trip))
 print(built_checks)
 def qualifies(t):
  return [t['shares']['open']>0,t['positive_cv']>=qs['I']['positive_cv']and t['zero']>0 and t['depth_m'][-1]>1000,t['patches']>=24 and t['largest_pct']<60,t['line_pct']>50]
 tests=dict(matches_three_observations=all(qualifies(a)[:3]),prior_line_consistency=qualifies(a)[3],C_fails_all=not any(qualifies(qs['C'])),exit_ends=access_test(turns),deleted_ramp_rejected=not access_test(turns[:-1]),correct_bridge=trip.intersection(bed).geom_type=='LineString' and bridge.centroid.distance(P(fort))<.55,old_crossing_rejected=c['travel'].intersection(c['water']).distance(P(fort))>.55,site_ground=all(g.distance(main)<.0005 and g.difference(r['dense']).area<.00001 and not any(l.crosses(g)for l in r['local'])for g in sites.values()),routes=not any(ac[k]for k in ['main_loose','local_loose','missing_access'])and ac['main_connected'],gap=wall.distance(r['sub'])>1 and built_checks['fields_along_road_km']>1,finance=1.5<r['ds'][0].area<2 and built_checks['monument_inside'],no_water=r['built'].intersection(water).area<.00001,no_double_count=abs(sum(r[k].area for k in ('dense','sub','rural'))-r['built'].area)<.00001,one_river=len(pieces(water))==1)
 old=pickle.loads((cache/'castle62Before').read_bytes())
 trees={k:corner_share(g['wood'],atlas.bounds if k=='B61_C' else frame)for k,g in [('B62_first',old),('B62',r),('Ticino',neighbourhoods('I')),('B61_C',c)]}
 sites_check=[(x,y,[k for n,k,t,g in q['land']if g.contains(P(x,y))])for x,y in [(1.1,.4),(1,-1),(2,-1.25)]]
 changes={k:round(old[k].symmetric_difference(r[k]).area*1e6,4)for k in ['built','water','dense','sub','rural']}
 mask=join([r['wood'],r['scrub'],r['built'],water,park,cut,tracks]+list(q['mat'].values())).intersection(frame)
 delta=(144-mask.area)*1e6
 tests.update(old_wood_fails=trees['B62_first']['percent']>trees['Ticino']['percent'],new_wood=trees['B62']['percent']<trees['Ticino']['percent'],old_shapes_unchanged=max(changes.values())<1,assigned=delta<2,exchange_land=[u for x,y,u in sites_check]==[['River park'],['Forecourt'],['Freight yard']],five_sites={'Pumping station','Burial ground','Waterworks','Freight triangle','Old pit'}.issubset({n for n,c,w,g in q['land'] if g.area>.001}))
 print(trees,delta,sites_check,changes)
 print(tests)
 (out/'audit.json').write_text(json.dumps(dict(samples=qs,proposal=built_checks,routes=ac,tests=tests,forest=trees,exchangeChecks=sites_check,change_m2=changes,unassigned_m2=round(delta,5)),indent=1,default=lambda v:v.item()))
 makeplan(r)
 assert all(tests.values())
if __name__=='__main__':audit()

