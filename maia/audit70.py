# Same 26 controls as plan69 and test69, applied to the new file only.
"""Export the Maia street survey. Real reference geometry stays in private cache."""
from blocks70 import *
out=out70
windows69=[
 ('Central','Shibuya',.57,-.89,'market'),
 ('Exchange','Nantun',1.54,-.41,'exchange'),
 ('East crossing','Daya',3.962,-1.223,'highway'),
 ('Kiln Yards','Concord',2.652,-1.327,'seam'),
 ('Reservoir','Elk Grove',1.696,2.728,'loops'),
 ('Cable','Beitun',-4.128,-1.484,'fringe'),
 ('South dairy','Jackson',.02,-4.971,'jackson'),
 ('East fields','Escalon',5,-2.517,'escalon')]
def write70(r,R,E,paths,rec):
 def geo(g):
  if isinstance(g,(list,np.ndarray)):return [geo(v)for v in g]
  if g.is_empty:return dict(type='Polygon',coordinates=[])
  # Keep full double precision. A second rounding can move a point
  # from one side of a half-millimetre boundary to the other.
  return mapping(g)
 history=[{k:t[k]for k in ['name','reason','phase','group']}for t in b68['record']]
 z=dict(units='local kilometres, x east y north',title='Maia • B70 • small streets',centre=market,fort=fort,town=town,oldRoad=geo(trip),bridge=geo(bridge),park=geo(park),wall=geo(wall),stations=geo(halts),rail=geo(railways),water=geo(water),streams=geo(flows),wood=geo(r['wood']),scrub=geo(r['scrub']),pit=geo(soil['mat']['Old pit']),contours=geo(soil['contours']),history=history,sites={n:geo(g)for n,g in sites.items()},grounds={names69[i]:{n:geo(g)for n,g in v}for i,v in b68['grounds'].items()})
 z.update({k:geo(r[k])for k in ['dense','sub','rural','built','ds','es','vs','blocks','farm','titles','rear','reservation','newground','verge','junctionLand']})
 z.update(openGround={n:geo(g)for n,g in r['reserves'].items()},network={n:geo(R[n])for n in census.ranks},axes=geo(motor),slips=[[n,j,d,geo(g)]for n,j,d,g in junctions],paths=geo(paths),bankWalk=geo(paths[-2]),ends=[[x/1e6,y/1e6,v]for (x,y),v in sorted(E.items())],named=[[n,c,geo(g)]for n,c,g in rec])
 with gzip.GzipFile('maia/streets-70.json.gz','wb',mtime=0)as f:f.write(json.dumps(z,separators=(',',':')).encode())
def audit():
 R,E,rec,paths,r=load70('plan')
 write70(r,R,E,paths,rec)
 old=before()
 z=json.loads(gzip.decompress(Path('maia/streets-70.json.gz').read_bytes()))
 def read(p):return [sh.geometry.shape(a)for a in p]
 R1={n:read(g)for n,g in z['network'].items()}
 e1={(round(x*1e6),round(y*1e6)):v for x,y,v in z['ends']}
 verdict=tests(R1,e1);prior=tests(old,{})
 faults=planted(R1,e1)
 print('written',verdict,flush=True)
 print('prior',prior['checks'],flush=True)
 rows=json.loads((notes/'streets69.json').read_text())
 intervals={}
 for a,b,x,y,t in windows69:
  intervals[a]=dict(centre=[x,y],ref=b,osm=rows[b],B70=census.sample(R1,(x,y)),B68=census.sample(old,(x,y)))
  print(a,intervals[a]['B70']['total'],flush=True)
 region={n:census.sample(data,(0,0),6)for n,data in [('B70',R1),('B68',old)]}
 graph=census.graph(surf(R1));streets=sh.MultiLineString([g for c,g in surf(R1)])
 tally=[]
 for i,g in enumerate(r['ds']):
  lens={c:sum(l.intersection(g).length for l in R1[c]if g.intersects(l))for c in census.ranks[2:]}
  lots=r['blocks'][sh.contains(g,sh.point_on_surface(r['blocks']))]
  tally.append(dict(name=names69[i],km2=round(g.area,4),kmPerKm2=round(sum(lens.values())/g.area,2),km={n:round(a,3)for n,a in lens.items()},blocks=len(lots),m2=census.quantile(sh.area(lots),1e6)))
 exits=[]
 for j,i in enumerate([0]*6+[1]*4):
  for u in [0,1]:
   a,b=junctions[4*j+u*2:4*j+u*2+2]
   p=P(a[3].coords[-1])
   exits.append(dict(exit=j+1,direction=u,offOnDistanceMetres=round(p.distance(P(b[3].coords[0]))*1000,3),fromMotorM=round(motor[i].distance(p)*1000,1),fromTrackReserveM=round(p.distance(tracks)*1000,1),fromWaterM=round(p.distance(water)*1000,1),roadM=round(p.distance(streets)*1000,3),onSlipM=round(P(b[3].coords[-1]).distance(dual[i][u])*1000,3),offSlipM=round(P(a[3].coords[0]).distance(dual[i][u])*1000,3)))
 steps={k:[step_test(a['built'],tolerance=j)['pct']for j in (12,45)]for k,a in [('B68',b68),('B70',r)]}
 patch=[g for g in pieces(r['built']) if g.area>=.01]
 was=[g for g in pieces(b68['built'])if g.area>=.01]
 miss=[g for g in patch if g.distance(streets)>.0005]
 title_hits=int(sh.intersects(r['titles'],sh.MultiLineString(R1['avenue']+R1['collector'])).sum())
 def same(k,g):return sh.geometry.shape(z[k]).hausdorff_distance(g)<.000001
 checks=dict(**verdict['checks'],oldFailsAll=not any(prior['checks'].values()),caughtStamp=bool(faults['stamp']),caughtCut=faults['severed']['unassigned']>0,caughtEstate=sum(x['mouths']for x in faults['open'])>13,
  unchanged=all(same(k,g)for k,g in [('water',water),('wood',r['wood']),('scrub',r['scrub']),('oldRoad',trip),('bridge',bridge),('wall',wall),('park',park)])and all(g.hausdorff_distance(h)<1e-6 for k,f in [('rail',railways),('stations',halts),('contours',soil['contours'])]for g,h in zip(read(z[k]),f))and z['fort']==list(fort),
  forestOutside=all(r[k].symmetric_difference(b68[k]).difference(r['junctionLand'].buffer(.000005)).area<.00002 for k in ['wood','scrub']),
  stations=len(paths)==10,twenty=len(tally)==20 and all(t['kmPerKm2']>0 for t in tally),access=len(miss)==0,
  savedPatches=all(g.intersection(r['built']).area>.0001 for g in was),allSites=all(t.difference(r['built']).area<.00002 and t.distance(streets)<.0001 for t in sites.values()),noTitleCut=title_hits==0,
  bank=paths[-2].distance(water)>.01 and all(P(paths[-2].coords[k]).distance(streets)<.00002 for k in [0,-1]),
  rampPairs=all(max(t[k]for k in ['offOnDistanceMetres','roadM','onSlipM','offSlipM'])<.05 for t in exits),
  fixes=all(min(t['fromWaterM'],t['fromTrackReserveM'])>=20 for t in exits if t['exit'] in (2,9)),
  edgeTests=steps['B70'][0]<7.013 and steps['B70'][1]<11.153,gap=r['sub'].distance(wall)>1,extent=26<r['built'].area<28)
 a=dict(checks={n:bool(v)for n,v in checks.items()},network=dict(B68=prior,B70=verdict,faults=faults),study=intervals,region=region,districts=tally,slips=exits,steps=steps,area={n:r[n].area for n in ['built','dense','sub','rural']},patches=[len(was),len(patch)],movement=change(b68['built'],r['built']),gap=r['sub'].distance(wall),walk=paths[-2].length,termini=dict(Counter(e1.values())),titleHits=title_hits,counts={n:len(r[n]) for n in ['farm','blocks','titles','rear']},plainFields=r['plainCount'],sqm={k:census.quantile(sh.area(r[k]),1e6)for k in ['farm','blocks','titles']},shortestLinkM=round(1000*min(v for u,w,v in graph.edges(data='length')),3))
 (out/'audit.json').write_text(json.dumps(a,indent=2,default=float)+'\n')
 print(checks,flush=True)

"""Re-read the public drawing. Test repeated boxes independently of pitch."""
from coverage69 import chain
def check2():
 data=json.loads(gzip.decompress(Path('maia/streets-70.json.gz').read_bytes()))
 old=json.loads(gzip.decompress((cache/'B69-first.gz').read_bytes()))
 def read(d):return {k:[sh.geometry.shape(a) for a in v]for k,v in d['network'].items()}
 A=read(old);Z=read(data)
 a,b=chain(A),chain(Z)
 def ok(t):
  # Two short block groups on either side of a break are acceptable.
  # No unbroken line of 16 boxes. At least half the old exposure removed.
  return t['longest']<16 and t['large']*2<=a['large']
 wet=sh.geometry.shape(data['water'])
 anchors=[P(-3.277,-1.904),P(-3.401,-1.817)]
 net=census.graph(surf(Z))
 j=[min(net,key=lambda k:p.distance(census.pt(k)))for p in anchors]
 clear=[round(census.pt(k).distance(wet)*1000,1)for k in j]
 ends={(round(x*1e6),round(y*1e6))for x,y,n in data['ends'] if n}
 clipped={k for k in net if net.degree(k)==1 and frame.contains(census.pt(k))}
 checks=dict(firstFailsBoxTest=not ok(a),revisedPassesBoxTest=ok(b),dryJunctions=min(clear)>100 and all(net.degree(k)>=3 and p.distance(census.pt(k))<.001 for k,p in zip(j,anchors)),exactEndRegister=ends==clipped)
 print(checks,clear)
 d=json.loads((out/'audit.json').read_text())
 d['rowTest']=dict(first=a,revision=b)
 d['westJunctionsM']=clear
 d['checks'].update(checks)
 (out/'audit.json').write_text(json.dumps(d,indent=2,default=float)+'\n')
 assert all(d['checks'].values())
if __name__=='__main__':audit();check2()
