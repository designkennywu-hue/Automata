"""Hold Claude's trial in place. Load only from the previous surveys."""
from places70 import *
import split70 as split
U,F,N,Z,trialTitles,trialSample=pickle.loads((cache/'trial70-70').read_bytes())
dense=r['dense']
pit=soil['mat']['Old pit']
qschool=P(1.41,-2)
prohibit=held(r)
def present(g,tree,tol=.000025):
 return any(g.hausdorff_distance(tree.geometries[i])<tol for i in tree.query(g))
# Area, aspect, bend fraction, continuation, probability term for a court.
# Parameters are design choices. The same windows are sampled before and after.
choices=[
 (6100,1.8,.012,.69,.085),(2300,1.6,.070,.20,.42),(3450,1.85,.079,.18,.34),
 (3950,2.65,.032,.58,.14),(2450,1.80,.026,.55,.19),(4550,1.50,.072,.21,.39),
 (4160,2.32,.031,.48,.16),(3750,1.85,.043,.51,.10),(6400,3.10,.012,.87,.13),
 (4000,1.8,.035,.3,.34),(7400,2.3,.018,.32,.29),(5200,1.47,.033,.47,.21),
 (3180,2.15,.08,.16,.24),(3860,1.68,.042,.38,.25),(5450,2.15,.035,.44,.15),
 (5250,1.53,.05,.28,.33),(7150,1.97,.014,.68,.17),(2680,1.65,.067,.23,.19),
 (2600,1.43,.068,.18,.29),(4270,2.68,.014,.85,.21)]
# Apply measured targets in six pockets. The cutter tests candidates with a random
# stopping area, so use measured medians as the starting scale, then compensate
# for existing cuts. A strong shared bearing calls for straighter streets.
sixData=json.loads((out70/'six.json').read_text())if (out70/'six.json').exists()else {}
for i,gain in [(3,1.14),(7,1.02),(8,1.10),(12,1.02),(14,1.15),(18,1.23)]:
 if names69[i] not in sixData:continue
 d=sixData[names69[i]];co=d['share']/100
 choices[i]=(round(d['range'][1]*gain),d['aspect'],round(.096*(1-co)**2,3),round(co,3),round(d['endsPct']*.013,3))
split.kinds.update(zip(names69,choices))
def register():
 stats=json.loads((out70/'sources.json').read_text())
 file=notes/'references.md'
 pre=file.read_text().split('\n## B70 · Small streets')[0].rstrip()
 v=['','## B70 · Small streets','','Each square is 1 km wide. Measurements use the same street classes and 500 m² minimum enclosed face as the B69 survey. Compare these numbers only with the new 1 km windows. [Distributions and coordinates](../../chunk/shots/maia/B70/sources.json). © OpenStreetMap contributors, regional extracts in the existing study cache.','','| Place | Source | Blocks and dead ends | Used in | Change for Maia |','|---|---|---|---|---|']
 for i,(ref,lesson,change) in enumerate(refs):
  q=stats[ref];x,y=q['lonlat']
  v.append(f"| {q['name']} | [OSM](https://www.openstreetmap.org/#map=16/{y}/{x}) | {q['blocks']} blocks, median {q['blockM2'][1]:,.0f} m², aspect {q['aspect'][1]}, {q['endPct']}% ends | {names69[i]} · {lesson} | {change} |")
 file.write_text(pre+'\n'+'\n'.join(v)+'\n')
if __name__=='__main__':register()
