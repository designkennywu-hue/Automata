"""Compose the accepted two-dimensional layers in memory, then export the proposal separately."""
from districts68 import *
from shapely.geometry import mapping
import gzip,commons62,show62
# Named clearances surveyed after the Mill valley pilot. These are headlands
# above existing valleys, not a new system of harvest cells inside the wood.
cuts68={
 'Castle hay':'-4.455,3.169 -4.31,3.461 -3.998,3.531 -3.731,3.418 -3.69,3.314 -3.578,3.191 -3.302,3.084 -3.64,2.927 -4.306,2.913',
 'Vineyard shelf':'-5.55,1.457 -5.505,1.922 -5.218,2.121 -4.974,2.235 -4.617,2.332 -4.182,1.761 -5.254,1.465',
 'Pass dairy':'-.953,4.083 -.684,4.172 -.602,4.472 -.679,4.887 -.756,5.184 -1.046,5.034',
 'West bank pasture':'-1.858,4.355 -2.104,4.289 -2.264,4.719 -2.305,5.103 -2.245,5.217 -1.873,5.074',
 'North hay':'2.658,3.989 2.8,4.183 2.957,4.642 2.803,4.984 2.481,4.932 2.36,4.316',
 'Brick road meadow':'3.903,1.221 4.107,1.582 4.737,1.614 5.244,1.749 5.528,1.173 5.042,.917',
 'Saddle holding':'.747,-5.44 1.167,-5.486 1.292,-5.268 1.41,-4.913 1.325,-4.511 1.032,-4.196 .72,-4.611',
 'Toll meadow':'-4.484,-4.795 -4.01,-4.876 -3.818,-4.641 -3.695,-4.333 -3.763,-4.023 -4.49,-4.086',
 'Cutters hay':'-4.917,-1.886 -4.793,-2.35 -4.594,-2.523 -4.168,-2.68 -3.842,-2.86 -3.398,-2.536 -3.62,-2.16',
 'South ridge field':'-1.796,-4.635 -1.309,-4.966 -1.025,-5.31 -.648,-5.231 -.754,-4.897 -1.432,-4.288'}
def complete(keep=False):
 r,q=pickle.loads((cache/'street68').read_bytes())
 if not keep:
  wood,scrub,why=canopy68(frame.bounds,regional=True)
  clearing=join([polygon(t)for t in cuts68.values()]).difference(scarp).difference(water.buffer(.04))
  why['meadow']=join([why['meadow'],clearing])
  wood=wood.difference(clearing);scrub=scrub.difference(clearing)
  held=join([r['built'],park,tracks,cut])
  r.update(wood=wood.difference(held),scrub=scrub.difference(held))
  q.update(causes=why)
 # Shift the public reserve register onto the re-surveyed holdings.
 saved=commons62.polygon
 adjusted={t:g for (_,t),(_,g) in zip(preserved,q['sv'][0])}
 try:
  commons62.polygon=lambda t:adjusted[t] if t in adjusted else saved(t)
  land,mat=commons(r,q)
 finally:commons62.polygon=saved
 land=[(n,k,'The nursery workers keep part of the former growing beds as a shared recreation ground.' if n=='Glasshouse green'else t,g)for n,k,t,g in land]
 u,v=q['xy'].T
 cols=np.mod(np.floor(4*np.sin(u*1.76-v*2.46)+2*np.cos(4*v)).astype(int)+np.random.default_rng(1731).integers(-2,3,len(u)),len(fields))
 wetwoods=r['wood'].intersection(join([margin(g,.34)for g in flows[:5]]))
 pl=q['plots'];farm=mat['Farm'];sh.prepare(farm)
 a=sh.intersects(farm,pl)
 agr=np.full(len(a),sh.Polygon(),dtype=object);agr[a]=sh.intersection(pl[a],farm)
 q.update(cols=cols,agri=agr,land=land,mat=mat,wetwoods=wetwoods)
 print('Open land',[(n,round(g.area,3))for n,k,t,g in land[:15]],flush=True)
 print('Exchange',[[n for n,k,t,g in land if g.covers(P(p))]for p in [(1.1,.4),(1,-1),(2,-1.25)]])
 print('crossings',[(k,sum(g.intersects(z)for g in r['access'])) for k,z in [('water',water),('tracks',tracks),('highway',cut)]])
 (cache/'ready68').write_bytes(pickle.dumps((r,q),5))
 return r,q
def current():return pickle.loads((cache/'ready68').read_bytes())
def save(r,q):
 def geo(g):
  if isinstance(g,(list,np.ndarray)):return [geo(a)for a in g]
  if g.is_empty:return dict(type='Polygon',coordinates=[])
  rounded=sh.set_precision(g,.000001,mode='pointwise')
  # Some tiny woodland gaps collapse to a point at 1 mm. Retain their
  # original precision so polygon and ring indices stay stable in forest68.
  return mapping(rounded if rounded.is_valid else g)
 a={k:geo(r[k])for k in ['ds','es','vs','dense','sub','rural','built','water','wood','scrub','paths','local','access','road','rail','flow']}
 a.update(units='local kilometres, x east y north',centre=market,fort=fort,town=town,oldRoad=geo(trip),bridge=geo(bridge),wall=geo(wall),park=geo(park),stations=geo(halts),lanes=geo(byways),sites={n:geo(g)for n,g in sites.items()},highway=geo(express),ramps=[[n,i,d,geo(g)]for n,i,d,g in turns],growth=r['record'],holdings=geo(q['plots']),contours=geo(q['contours']),preserved=[n for n,t in preserved])
 a.update(openGround=[dict(name=n,use=c,why=w,km2=round(g.area,7),geometry=geo(g))for n,c,w,g in q['land']],landKey=palette,
  localReserves={names[i]:{n:geo(g)for n,g in arr}for i,arr in r['grounds'].items()},surveyLimits={n:geo(g)for n,*_,g in sum(q['sv'],[])},forestLand={k:geo(g) for k,g in q['causes'].items()})
 with gzip.GzipFile('maia/branch-lines-68.json.gz','wb',mtime=0)as h:h.write(json.dumps(a,separators=(',',':')).encode())
def map68(r,q):
 def town68(f,r,*a):
  return townpaint(f,r,*a)+f.geom([g for i in names for n,g in r['grounds'][i]],'#eaddac','#946d3d',.8)
 memo=(show62.foot,show62.out,show62.townpaint)
 try:
  show62.out=out;show62.foot=lambda *a:foot(*a).replace('B62','B68')
  show62.townpaint=town68
  show62.full(r,q)
 finally:show62.foot,show62.out,show62.townpaint=memo
if __name__=='__main__':
 if '--all'in sys.argv:trials();prepare();recalc()
 r,q=complete();map68(r,q);save(r,q)
