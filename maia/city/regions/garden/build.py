"""Garden Town and East Halt.  sh maia/preview80/run.sh maia/city/regions/garden/build.py [x0,y0,x1,y1 for a small test]"""
import sys,os,json,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H+'/../../dress',H]
from shapely.geometry import box,Point as Pt
import region,check,quarters as QU,fronts_own as FO,garden_places as PL
R=QU.Garden('garden');R.quarters();PL.prepare(R);R._roads();used=FO.corners(R)
R.on_building(FO.own(R));R.also(lambda out,C,G,r:PL.build(r,C))
R.run(save=False);R.box+=R.mason.floors
# the automatic rules leave a handful of things in walls, lanes or the ground: take them out
MINE={'reeds'}
def prune():
 F=check.check(R,40);P=R.result['P'];n=0
 for k in('inside a building','in a driving lane','buried over 0.3 m','floating over 0.3 m'):
  for nm,x,y,_ in F[k]:
   if nm in MINE or nm.startswith('garden-')or k[:4]=='floa'and any(f['p'].distance(Pt(x,y))<3 for f in R.mason.floors):continue # my own work is mended, not hidden
   v=P[nm];a=(np.abs(v[:,0]-x)<.06)&(np.abs(-v[:,2]-y)<.06);n+=int(a.sum());P[nm]=v[~a]
   if not len(P[nm]):del P[nm]
 return n
print('taken out:',prune())
for k,v in R.result['P'].items():v=np.asarray(v);R.result['P'][k]=v[np.lexsort(v.T[::-1])] # same order every time
R.save()
print('corners',len(used),used);print('junction things',R.junk_);print('pockets',len(R.pk_),sorted(R.pk_,reverse=True)[:12])
v={k:[round(float(a),1)for a in q]for k,q in R.V_.items()};json.dump(v,open(H+'/all-views.json','w'));check.check(R)
