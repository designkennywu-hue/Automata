"""Calibrate the B67 cost study without rewriting the approved plan."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]/'capital/chunk/shots/maia'
out=root/'B72/speed'
city,trial=[json.loads((out/('summary-'+stamp+'.json')).read_text())['pages'][0]for stamp in ['1798760557163','1798760850884']]
model=json.loads((out/'visible-1798760557163.json').read_text())['pages'][0]['formula']
tri,draw=city['views'][0]['main']
t=tri/model['triangles'];d=draw/model['calls']
inv=json.loads((root/'B72/inventory.json').read_text())
groups={k.split('_')[1] for k,n in inv['meshes']if k.startswith('b')}
perGroup=sum(k.startswith('b')for k,n in inv['meshes'])/len(groups)
perBlock=sum(n for k,n in inv['meshes']if k.startswith('b'))/len(inv['buildings'])
revised=[]
for r in json.loads((root/'B67/views-cost.json').read_text())['all']:
 # At distance use one merged outer hull per group, no inside faces. Budget
 # 12 triangles per rectangular hull. A skyline group can require more.
 close=sum(r['cells'][:2]);far=r['cells'][2]
 revised.append(dict(name=r['name'],oldDetail=[r['tri'],r['calls']],cityScaledDetail=[round(t*r['tri']),round(d*r['calls'])],
   blocksOnlyEstimate=[round(sum(r['roofs'][:2])*perBlock+12*far),round(close*perGroup+far)]))
report=dict(units=['triangles','eye draws'],cityFormula=model,cityMeasured=[tri,draw],detailFactors=[t,d],
  trialTrianglesPerBuilding=perBlock,trialMaterialDrawsPerGroup=perGroup,calibrated=revised,
  limits='Detailed City proxy only. Blocks estimate covers building geometry only, with adjacent bands possibly counting a group twice. Excludes land, road, water, fleet, shadows and full-screen work. No frame predictions.')
(out/'corrections.json').write_text(json.dumps(report,indent=2))
print(len(revised),revised[0],perBlock,perGroup)

