"""Independent plan checks, using the actual polylines, districts and measured sites."""
from sight import *
from copy import deepcopy
def require(t,n):
 if not t:raise ValueError(n)
def endpoints(ls,others):
 all1=ls+others;tree=sh.STRtree(all1)
 for i,l in enumerate(ls):
  if l.is_closed:continue
  for x in [l.coords[0],l.coords[-1]]:
   p=sh.Point(x)
   if p.within(bounds.buffer(-1e-6)):require(any(j!=i for j in tree.query(p,predicate='dwithin',distance=.00005)),'unserved line end')
def topology(r):
 for g in r['roads']+[r['railway'],r['hw'],*streams(r['k'])[:1]]:
  require(all(not bounds.contains(sh.Point(p)) for p in [g.coords[0],g.coords[-1]]),'through route stops in region')
  require(g.is_simple,'through line folds')
 require(all(p.distance(r['water'])>.12 and p.distance(r['railway'])>.1 and p.distance(r['hw'])<.001 and p.distance(r['main'])<.001 for p in r['ramps']),'unsafe interchange location')
 require(r['station'].distance(r['railway'])<.001 and r['station'].distance(r['ring'])>.02,'stop off rail or in ring')
 require(len(groups(r))==1,'isolated street component')
 endpoints(r['local'],r['walks']+lines(r['main']))
 endpoints(r['farmtracks'],lines(r['farms'].boundary))
 require(max(sh.length(sh.intersection(r['local'],r['water'].union(r['reserve'].buffer(-.000001)))))<1e-6,'local road through water or rail')
 for shape in polys(r['villages'])+polys(r['outer'])+polys(r['town']):require(shape.distance(r['main'])<.0001,'settlement has no approach')
def areasOK(r):
 k=r['k'];ds=r['ds']
 require(12<=len(ds)<=16 and 1.5<=ds[0].area<=2 and all(p.area>.15 for p in ds),'district missing or wrong size')
 require(abs(sum(g.area for g in ds)-r['dense'].area)<.00001 and sh.union_all(ds).symmetric_difference(r['dense']).area<.00001,'dense mismatch or overlap')
 require(all(g.covers(sh.Point(r['centres'][i])) for i,g in enumerate(ds)),'centre outside its district')
 require(abs(r['dense'].area-11.7)<.1 and abs(r['outer'].area-r['dense'].area-5)<.1,'wrong urban footprint')
 built=sh.union_all([r[v]for v in ['town','outer','villages']])
 require(abs(r['town'].area+r['villages'].area-1)<.1 and abs(built.area-18)<.6,'villages and town area')
 require(r['town'].distance(r['outer'])>1 and 4<=r['chord'].length<=5,'lost rural interval')
 require(built.intersection(r['water']).area<1e-8 and built.difference(bounds).area<1e-7,'water or region spill')
 require(all(r['farms'].covers(v.representative_point())for v in r['fields']),'plot outside farmland')
 require(abs(sh.area(r['fields']).sum()-r['farms'].area)<.01,'field area discrepancy')
 require(r['access'].coords[0]==r['centres'][0] and .012<r['access'].distance(r['water'])<.014,'missing bank link')
 for j in [1,2]:require(yards(r,j).area>.00045,'working court below 450 m²')
def verifyh(r):
 require(len(r['landmarks'])==10 and len({tuple(v)for n,v in r['landmarks']})==10,'landmark coverage')
 heights=r['heights']
 for v in r['towers']:
  require(tuple(v) in heights and v[4]>=2000 and v[0]==0 and sh.Point(v[1:3]).distance(r['ave'])<.165,'tower absent from data or outside front')
 require(r['landmarks'][0][1]==r['towers'][1][1:3],'tower mark disagrees with skyline')
 q=[quant(a[3]for d,a in front(r) if low<=d<hi) for low,hi in [(0,.15),(.15,.24),(.24,.5)]]
 require(q[0][2]>q[1][2]>q[2][2],'no step down')
 return q
def grade(r):
 k=r['k'];u=[]
 for i,l in enumerate(r['roads']+[r['railway'],r['hw']]):
  c=l.intersection(bounds);steps=np.linspace(0,c.length,240)
  h=z(k,*sh.get_coordinates(sh.line_interpolate_point(c,steps)).T)
  u.append(round(np.max(abs(np.diff(h)/np.diff(steps)))*.1,2))
 return u
def rounded(p):return [round(x,5)for x in p]
def classify(r):
 topology(r);areasOK(r);h=verifyh(r);k=r['k'];d={};v=lots(r)
 d['areasKm2']={name:round(r[name].area,5)for name in ['dense','outer','town','villages','water','wood','farms']}
 d['areasKm2']['financial']=round(r['ds'][0].area,5)
 d['areasKm2']['allBuilt']=round(sum(r[z1].area for z1 in ['outer','villages','town']),5)
 d['districts']=[dict(id=i+1,district=t[0],source=t[1],centre=rounded(r['centres'][i]),km2=round(g.area,5),blocks=r['counts'][i],areaOfPublicReserveM2=round(r['spaces'][i].area*1e6))for i,(t,g)in enumerate(zip(base,r['ds']))]
 d['heightSamplesN10Median90']=h;d['plotsN10Median90']=quant(sh.area(v)*1e6)
 d['fieldsN10Median90']=quant(g.area*1e6 for g in r['fields']if g.area>.00015)
 d['peakNaturalGradePct']=grade(r);d['goldSectionsKm']=[(i,round(l.length,3))for i,l in steep(r)]
 d['landmarks']=[(n,rounded(p))for n,p in r['landmarks']];d['bridges']=[]
 for i,l in enumerate(r['roads']+[r['railway'],r['hw']]):
  for g in lines(l.intersection(r['water'])):
   d['bridges'].append([i,round(g.length*1000),rounded(g.coords[0]),rounded(g.coords[-1])])
 d['wetCrossingsM']=sum(u[1]for u in d['bridges']);d['ramps']=[rounded(xyat(v))for v in r['ramps']]
 d['lines']={n:len(r[n])for n in ['roads','local','walks','farmtracks','crossings']}
 d['linksKm']=[round(v.length,4)for v in r['crossings']]
 trip=r['travel'].length;chord=r['chord'].length;gate=r['travel'].project(sh.Point(r['gate']))
 ref1=json.loads((cache/(refsites[k][0]+'.trace')).read_text())
 d['journey']={a:round(b,4)for a,b in dict(chordKm=chord,roadKm=trip,roadToGateKm=gate,fromGateM=1000*(trip-gate),developmentGapKm=r['gap'].length,farmKm=r['open'].length,plotsCut=r['nfields'],acrossMedianLengths=r['open'].length*1000/load(fam(k))['fieldLongM'][2],oldStationToMarketM=r['station'].distance(sh.Point(old[k]))*1000,straightCutPct=100*(1-chord/ref1['straight_km']),roadCutPct=100*(1-trip/ref1['km']),botMin=trip*1000/120,carMin=gate*2,flyerMin=chord/1.2).items()}
 d['views']=[];p=sh.points(np.array(r['heights'])[:,1:3])
 for nm,l in viewlines(r):
  dist=sh.distance(p,l);near=int((dist<.16).sum());far=int(((dist>=.16)&(dist<.60)).sum())
  d['views'].append(dict(n=nm,length=round(l.length,3),a=rounded(l.coords[0]),b=rounded(l.coords[-1]),near=near,far=far,estimate=220+near*3+int(np.ceil(far/8))))
 d['sizesM']={'ring':rounded(np.subtract(r['ring'].bounds[2:],r['ring'].bounds[:2])*1000),'landing':round(r['access'].length*1000)}
 d['profile']=dict(throughMarkets=np.round(samplecut(k,r['chord'],81)[0],1).tolist(),southNorth=np.round(samplecut(k,line([(centre[k][0],-4),(centre[k][0],4)]),81)[0],1).tolist(),westEast=np.round(samplecut(k,line([(-4,centre[k][1]),(4,centre[k][1])]),81)[0],1).tolist())
 d['caught']={}
 def fail(t,fn,**edits):
  try:fn({**r,**edits})
  except ValueError as e:d['caught'][t]=str(e);return
  raise RuntimeError(t+' missed')
 fail('cut railway short',topology,railway=substring(r['railway'],1,4))
 fail('truncate local',topology,local=r['local']+[line([centre[k],(.03123,.11313)])])
 fail('drop station passage',topology,spurs=r['spurs'][:2])
 fail('move access into river',topology,ramps=[streams(k)[0].interpolate(.5,normalized=True)])
 fail('double count finance',areasOK,ds=r['ds']+[r['ds'][0]])
 fail('move tower mark',verifyh,landmarks=[('tower',old[k])]+r['landmarks'][1:])
 fail('break link to bank',areasOK,access=substring(r['access'],0,.01))
 fail('clear agricultural parcels',areasOK,fields=[])
 material={'units':'km from map centre, east and north positive. Height samples are metres above terrain.','blocks':r['heights'],'landmarks':d['landmarks']}
 for name in ['outer','water','wood','town','villages','ring','railway','hw','ave','travel','access','chord','gap','reserve','main','farms']:
  material[name]=json.loads(sh.to_geojson(sh.set_precision(r[name],.00001)))
 for n,groups1 in [('ds',r['ds']),('streets',r['local']),('plots',v),('spaces',r['spaces']),('crossings',r['crossings']),('farmTracks',r['farmtracks']),('workingCourts',[yards(r,j)for j in [1,2]])]:
  material[n]=[json.loads(sh.to_geojson(sh.set_precision(q,.00001)))for q in groups1]
 (out/k/'plan.json').write_text(json.dumps(material,separators=(',',':')))
 return d
def audit():
 a={}
 for k in 'ABC':
  d=classify(getplan(k));a[k]=d;print(k,d['journey'],d['heightSamplesN10Median90'],d['wetCrossingsM'],d['fieldsN10Median90'],d['plotsN10Median90'],[j['estimate']for j in d['views']],flush=True)
 (out/'audit.json').write_text(json.dumps(a,indent=2,ensure_ascii=False)+'\n')
if __name__=='__main__':audit()
