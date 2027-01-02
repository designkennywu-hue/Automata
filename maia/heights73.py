"""Heights after the final cuts, blending, closure and float32 indexing."""
import json
import audit73 as a, edges73 as ed, streets73 as s, fit73 as f
from edges73 import pack,r,sh,np
s.read();f.read();f.apply()
world,_=pack.load(pack.b.here/'world.bin.gz')
q=np.random.default_rng(167).uniform(-8.049,8.049,(100000,2))
ground=a.sample(world,q,['soil','clay'])
water=a.sample(world,q,['water'])
paving=a.sample(world,q,list(ed.paved))
upper=a.sample(world,q,['gallery',*['ramp'+str(k)for k in range(4,52)],'rail52','rail53','rail54'])
shore=s.wet.boundary;sh.prepare(shore)
points=sh.points(q)
# Half width up to 21.2 m, blend 20 m, outermost coarse triangle 32.53 m.
roads=sh.STRtree(list(s.lines)+list(s.high))
nearRoad=np.zeros(len(q),bool)
nearRoad[roads.query(points,predicate='dwithin',distance=.075)[0]]=True
nearWater=sh.dwithin(shore,points,.033)
missing=~np.isfinite(np.stack([ground,water,paving,upper])).any(axis=0)
wet=np.isfinite(water)
soil=np.isfinite(ground)&~wet
bare=soil&~nearRoad&~nearWater
diff=abs(ground-r.gridheight(q))
error=abs(water-r.gridheight(q,3))
stats=dict(samples=len(q),missing=int(missing.sum()),examples=q[missing][:10].tolist(),bare=a.quantify(diff[bare]),transition=a.quantify(diff[soil&~bare]),water=a.quantify(error[wet]),paving=int(np.isfinite(paving).sum()),deck=int(np.isfinite(upper).sum()))
stats['method']='Same seed as the original ground check. Counts by layer may overlap at decks. Bare samples exclude the grading band within 75 m of a route and the 33 m bank transition. Road height against plan is in lengths.json.'
(r.out/'heights-final.json').write_text(json.dumps(stats,indent=2))
print(stats,flush=True)
assert not stats['missing'] and stats['bare']['peak']<=.13 and stats['water']['peak']<=.063
