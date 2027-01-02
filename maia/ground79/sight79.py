"""Real sight check on plan-79: eye to landmark top, over ground and every building."""
import json,gzip,io,base64,numpy as np,shapely as sh
from shapely.geometry import shape
from scipy.ndimage import map_coordinates as mc
q=json.load(gzip.open('maia/plan-79.json.gz'));o=json.load(gzip.open('maia/plan-77.json.gz'))
def run(p):
 M=np.load(io.BytesIO(base64.b64decode(p['levelGrid']['b64npz'])))['metres'][0].astype(float);R=p['shells']+p['special65'];F=np.array([shape(r['geometry'])for r in R]);T=sh.STRtree(F);out=[]
 for v in p['views66']+p['lookouts66']:
  a,b=np.array(v['start']),np.array(v['end']);l=sh.LineString([a,b]);t=np.linspace(0,1,int(l.length/.005)+2)[1:-1];pt=a+(b-a)*t[:,None];ray=v['eye']+(v['top']-v['eye'])*t
  gr=ray-mc(M,((pt[:,::-1]+8.05)/.023).T,order=1);m=(t*l.length>.04)&((1-t)*l.length>.04);c=gr[m].min();w='ground'
  for i in T.query(l,predicate='intersects'):
   g=F[i].intersection(l);us=[l.project(sh.Point(x))/l.length for x in sh.get_coordinates(g)]
   if min(us)*l.length<.01 or max(us)*l.length>l.length-.03:continue
   k=min(v['eye']+(v['top']-v['eye'])*u for u in us)-R[i]['base']-R[i]['height']
   if k<c:c,w=k,'building %d'%i
  out.append((v.get('name')or v.get('target'),round(float(c),2),w))
 return out
for a,b in zip(run(o),run(q)):print('%-36s old %6.2f  new %6.2f  %s'%(a[0],a[1],b[1],b[2]),'  <-- BLOCKED'if b[1]<0 else'')
