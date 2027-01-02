from draw65 import *
def audit(p):
 z=p.z;rows=p.rows;g=p.fp;tests={};h=json.load(open(out/'build.json'));rooms=z['interiors65'];spaces=z['spaces65']
 h.update(source=digest(home/'plan-64.json.gz'),rooms=len(rooms),spaces=len(spaces),sightCourts=len(z['courts65']))
 h['inside']=[]
 for w in rooms:
  i=w['building'];v=vec([r['geometry']for r in w['rooms']]);l=G(w['inside']);walk=G(w['outer'])
  hits=[int(k)for k in p.ft.query(walk,predicate='intersects')if k!=i]
  h['inside'].append(dict(place=w['name'],outside=float((sh.area(v).sum()-sh.intersection(sh.union_all(v),g[i]).area)*1e6),routeInside=bool(g[i].buffer(.000001).covers(l)),other=hits,street=all(sh.distance(sh.points([t.coords[0]for t in sh.get_parts(walk)]),p.st[w['road']])<1e-7)))
 tests['interior']=len(rooms)==11 and all(abs(r['outside'])<.000001 and r['routeInside'] and not r['other']and r['street']for r in h['inside'])
 tests['apart']=h['interiorClashes']==h['streetHits']==h['wetHits']==h['wallHits']==0
 caps=defaultdict(lambda:1e3)
 for r in z['steps64']:
  for s,v in r['limits']:caps[s]=min(caps[s],v)
 tests['edge']=not any(e['height']>caps[e['id']]+.001 for e in z['shells']) and h['holdHitAreaM2']<.0001
 tests['rays']=h['visible']==12;tests['sets']=len(z['mix65'])==100 and len(set(tuple(sorted(v))for v in z['mix65'].values()))==100
 tests['centres']=len(set(r['id']for r in spaces))==100 and all(len(p.ft.query(G(r['walk']),predicate='intersects'))==0 for r in spaces)
 tests['squares']=len(z['large65'])==8 and all(len(r['entries'])==2 and not len(p.ft.query(G(r['geometry']),predicate='intersects'))for r in z['large65'])
 j=np.array([p.lot[e['id']]for e in z['shells']]);tests['angle']=np.allclose(p.m[j,5],[e['angle']for e in z['shells']]);h['corners']=[int(sum(p.m[j,9])),int(sum(p.m[:,9]))]
 short=dims(p.fp)[:,0];ii=np.where((p.ht>55)&(np.arange(len(rows))<p.limit))[0];worst=ii[np.argmax(p.ht[ii]/short[ii])]
 h['thin']=[int(worst),rows[worst]['id'],short[worst],p.ht[worst],g[worst].area*1e6]
 h['checks']=tests;print(tests,h['corners'],h['thin']);write(out/'audit.json',h)
 assert all(tests.values())
def index():
 items=[('skyline','Four elevations'),('corners','The turn, the yard and the wall'),('views','Ten landmarks and two ridges'),('families-01','Exchange to Paper Street'),('families-05','Freight Gate to East Halt'),('families-25','At the outer edge'),('sources-1','Measured plates'),('local','Rail walk and turning heads')]+[(f'threshold-{i:02}',label0)for i,label0 in zip([4,5,6,9],['Garden across the tracks','Farm gate','Wall walk','School garden'])]+[('public-1','Square, market, park, landing'),('public-2','Station, repairs, play, orchard'),('bays-1','Small entries'),('bays-5','Farm entries'),('thresholds-1','Covered edges'),('thresholds-2','Passages and halls')]+[(f'walk-{i+1:02}',r['name'])for i,r in enumerate(json.load(open(out/'inside.json')))]
 board(out,'Maia     /     The roof and the room',items,'Start at the skyline and the corner study. The complete building register is families-01 to 25. Small public rooms are in bays-1 to 5. Eleven street walks follow.')
if __name__=='__main__':audit(atlas());index()
