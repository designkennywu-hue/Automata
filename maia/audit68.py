"""Repeatable tests on raw boundaries. No screen-space or colour detection."""
from region68 import *
import csv
def woodland(r,q):
 # Account for every ring, including the short patches excluded from the 200 m comparison.
 causes=q['causes']
 land={'frame':frame.boundary,'built':r['built'].boundary,'park':park.boundary,'rail':tracks.boundary,'motorway':cut.boundary,'shore':water.boundary,'road':causes['road'].boundary,'cleared':causes['meadow'].boundary}
 rest={'pasture':causes['grazed'].buffer(.096),'gully':causes['draw'],'slope':causes['rock'],'wet':causes['bank'].buffer(.01)}
 for g in list(land.values())+list(rest.values()):sh.prepare(g)
 rings=[];pts=[];ds=[];n=0
 for i,g in enumerate(pieces(r['wood'])):
  for j,h in enumerate([g.exterior,*g.interiors]):
   if not h.length:continue
   a=np.arange(0,h.length,.01);b=np.minimum(a+.01,h.length)
   xy0=sh.get_coordinates(sh.line_interpolate_point(h,(a+b)/2))
   pts.append(xy0);rings.append((i,j,n,n+len(a),h));n+=len(a);ds.append(b-a)
 z=np.concatenate(pts);wt=np.concatenate(ds)
 labels=np.select([sh.intersects_xy(g.buffer(.0002),*z.T)for g in land.values()]+[sh.contains_xy(g,*z.T)for g in rest.values()],list(land)+list(rest),'contour')
 summary={k:round(wt[labels==k].sum(),4)for k in sorted(set(labels))}
 with (notes/'forest68.csv').open('w')as out1:
  f=csv.writer(out1);f.writerow(['polygon','ring','from_m','to_m','start_x_km','start_y_km','end_x_km','end_y_km','reason'])
  for i,j,a,b,h in rings:
   v=labels[a:b];cutoff=np.r_[0,1+np.where(v[1:]!=v[:-1])[0],b-a]
   for m,p in zip(cutoff[:-1],cutoff[1:]):
    f.writerow([i,j,10*m,round(min(10*p,h.length*1000),3),*np.round(pair(h.interpolate(m*.01)),6),*np.round(pair(h.interpolate(p*.01)),6),v[m]])
 return summary
def change(a,b):
 return dict(old=a.area,proposal=b.area,released=a.difference(b).area,added=b.difference(a).area,retained=a.intersection(b).area,net=b.area-a.area)
def measure_district(i,r):
 g=r['ds'][i]
 links=[p for p in r['local']if p.intersects(g)]
 arcs=pieces(sh.intersection(links,g),1)
 axes=[j for j,l in enumerate(roads+byways) if sh.intersects(arcs,l).any()]
 local=sh.MultiLineString(links)
 return dict(area_ha=g.area*100,local_metres=round(sh.length(arcs).sum()*1000),axes=axes,rail_clearance_m=round(local.distance(sh.MultiLineString(railways))*1000),water_clearance_m=round(local.distance(water)*1000),sites_m2={n:round(k.area*1e6)for n,k in r['grounds'][i]},reference=examples[i][-1],real=measures(source(i)))
def same_layers():
 a,b=[json.load(gzip.open('maia/branch-lines'+g+'.json.gz'))for g in ['', '-68']]
 return {k:a[k]==b[k]for k in 'centre fort town water oldRoad bridge wall park stations rail road lanes sites highway ramps contours'.split()}
def roundtrip():
 raw=json.load(gzip.open('maia/branch-lines-68.json.gz'));errors=[]
 def check(d,k):
  if isinstance(d,dict):
   if 'coordinates'in d:
    g=sh.geometry.shape(d)
    if not g.is_valid:errors.append([k,sh.is_valid_reason(g)])
   else:
    for key,v in d.items():check(v,k+'/'+key)
  elif isinstance(d,list):
   for j,v in enumerate(d):check(v,k+'/'+str(j))
 check(raw,'map')
 print('Reload errors',len(errors),errors[:2])
 return len(errors)==0
def test():
 r,q=current();old=finalmap()
 baseline=json.loads((out/'baseline.json').read_text())
 s=stats(r);st={**baseline,'B68':s}
 limits=[max(st[k]['stairs']['pct']for k in ['I','D']),min(st[k]['forest']['CV']for k in ['I','D'])]
 def gate(v):
  f=v['forest']
  return dict(stairs=bool(v['stairs']['pct']<=limits[0]),wood=bool(f['CV']>=limits[1] and min(f['calm'],f['torn'])>0))
 verdicts={k:gate(v)for k,v in st.items()}
 print('PASS / FAIL',verdicts,flush=True)
 split={k:{t:step_test(g[t])for t in ['dense','sub','rural']} for k,g in [('B62',old),('B68',r)]}
 a=diagnose('B68',r);c=audit62.continuity(r);m=same_layers()
 move={k:change(old[k],r[k])for k in ['dense','sub','rural','built','wood']}
 d={names[i]:measure_district(i,r)for i in names}
 orig=[g for g in pieces(old['built'])if g.area>=.01]
 over=[g.intersection(r['built']).area/g.area for g in orig]
 pos=[(1.1,.4),(1,-1),(2,-1.25)]
 uses=[[n for n,k,t,g in q['land']if g.covers(P(p))]for p in pos]
 conn=sh.MultiLineString(roads+byways)
 def clean(c):return c['main_connected'] and not any(c[t]for t in ['local_loose','main_loose','missing_access'])
 broken=dict(r,local=r['local']+[L([(-4.65,5.851),(-4.593,5.89)])])
 test_bad=dict(s,forest={**s['forest'],'CV':0.,'torn':0.})
 right=corner_share(r['wood'])
 tests=dict(saved_geometry=roundtrip(),controls_pass=all(all(verdicts[k].values()) for k in ['I','D']),reject_old=not any(verdicts['B62'].values()),accept_proposal=all(verdicts['B68'].values()),reject_uniform=not gate(test_bad)['wood'],dense_and_suburb=all(split['B68'][t]['pct']<min(limits[0],split['B62'][t]['pct'])for t in ['dense','sub']),reject_loose=not clean(audit62.continuity(broken)),reject_missing_ramp=not audit62.access_test(turns[:-1]),access=clean(c),approaches=all(g.disjoint(z) for g in r['access']for z in [water,cut,tracks]),approach_ends=all(P(g.coords[-1]).distance(conn)<.0005 for g in r['access']),all_turns=audit62.access_test(turns),unchanged=all(m.values()),city_sizes=all(abs(move[k]['net']/move[k]['old'])<.01 for k in ['dense','sub','rural','built']),exchange=1.5<r['ds'][0].area<2,still_separate=wall.distance(r['sub'])>1,all_old_patches=min(over)>.2,exchange_uses=uses==[['Exchange bank'],['Station square'],['Goods apron']],street_ties=all(set(d[names[i]]['axes'])>=g for i,g in [(17,{3}),(19,{6,17}),(15,{7,58})]),no_forest_stairs=right['percent']<8.9,survey_area=abs(sh.area(q['plots']).sum()-144)<.0001,geometry_valid=all(r[k].is_valid for k in ['built','sub','rural','dense','wood','water']))
 print('failed', [k for k,v in tests.items() if not v],'frozen',m,flush=True)
 tally=woodland(r,q)
 data=dict(measurements=s,limits=limits,verdicts=verdicts,classes=split,diagnostic=a,patch_overlap=over,areas=move,unchanged=m,access=c,exchange=uses,exchange_km2=r['ds'][0].area,wall_to_sub_km=wall.distance(r['sub']),holdings=len(q['plots']),districts=d,forest_km=tally,forest_corner=right,tests={k:bool(v)for k,v in tests.items()})
 (out/'audit.json').write_text(json.dumps(data,indent=1,default=lambda v:v.item()))
 print(tally,flush=True)
 assert all(tests.values())
if __name__=='__main__':test()
