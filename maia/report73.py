"""Render the measured section, join and vehicle tables beside the pictures."""
import json
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'capital/chunk/shots/maia/B73'
def get(name):
 return json.loads((out/(name+'.json')).read_text())
def table(title,headers,rows):
 print('\n## '+title+'\n')
 print('| '+' | '.join(headers)+' |')
 print('| '+' | '.join(['---']*len(headers))+' |')
 for row in rows:print('| '+' | '.join(map(str,row))+' |')
def m(x):return 'open' if x is None else f'{x:.3f}'
print("""# Maia · Land, road and rail

[From the car](stack/under45.jpg) · [Crossing from above](stack/join.jpg) · [Approach](stack/arm1.jpg) · [Whole map](views/region.jpg) · [Old bridge](views/bridge.jpg)

The station drive passed within 2.2 m of the station mark, 4.4 m of Old Town and 1.1 m of the pass. The vehicle then went around the motorway. The car and foot networks each form one connected component. The graph uses plan links. Separate probes tested their support in the shipped triangles every 3 m or less, including bends. An independent 5 m high solid sweep covered all 52 motorway and ramp routes with 2 mm lateral tolerance and a 15 cm step limit.

The plan column gives level distances. The next two give distances projected onto the map and travelled on the triangles. Only ramps have extra shared tapers. The local street peak excludes stairs in the eleven lower pedestrian galleries. Including them gives 54.15% on foot link 71. [Full length check](lengths.json) · [Every bridge](clearances.json) · [Sweep](sweep.json) · [Deliberate faults](faults.json)""")
length=get('lengths')['categories']
table('Network',['Class','Count','Plan m','Built in plan m','Along deck m','Peak %','Missing samples','Worst height error m'],
 [(key,v['axes'],m(v['planM']),m(v['projectedM']),m(v['travelM']),m(v['excludingGalleriesPct']),v['missing'],m(v['maxDeltaM'])) for key,v in length.items()])
v=length['ramp']
print(f"\nThe fitted ramps measure {v['fittedM']:.2f} m plus {v['additionalTaperm']:.2f} m of taper beyond the old ends. The motorway axes stay in place.")
rows=get('clearances')['crossings']
table('Crossing checks',['Crossing type','Count','Least clear m','Largest shortfall from nominal mm'],
 [(key,len(g),m(min(x['clearM'] for x in g)),m(1000*max(max(0,x['required']-x['clearM'],x.get('planned',0)-x.get('gap',0))for x in g))) for key in sorted({x['kind']for x in rows})for g in [[x for x in rows if x['kind']==key]]])
print('\nClearance uses the floor and soffit at the planned crossing, with no shortfall allowed. Water spans on surface streets and railway lines use samples at most a metre apart.')
walk=get('walks')
table('Built sides',['Street','Checks','Usual walk m','Minimum m','Away from crossings m','Under 2 m'],
 [(v['name'],v['measured'],v.get('nominal','shared'),v.get('minimum','—'),v.get('outsideCrossings','—'),v.get('exceptions','—')) for v in walk['rows']])
print("""
[Every narrow spot and reason](walks.json). The probe measures a perpendicular at each nearby frontage. It does not guarantee the width between probes. At tight frontages verge and parking give way before the walk. A zero in the table means no separate walk at that point. The back lane shares its surface.

| Same location | B77 | B73 |
| --- | --- | --- |""")
for name in ['avenue','collector','local','lane']:
 print(f'| {name} | [Before](../B77/after/{name}.jpg) | [After](after/{name}.jpg) |')
print('\n[Six lanes](after/boulevard.jpg) · [Four](after/market.jpg) · [Two](after/court.jpg) · [Ten from above](over/)')
d=get('fit-report')
table('Inside merges, in metres',['Motor','Ramps','Start','End','Axis gap','Each slide','Outer shoulder','Leaving','Opposing ramps','Joining','Clear below'],
 [(a['motor'],str(a['first'])+' / '+str(a['second']),*[m(a[k])for k in ['fromM','toM','axisMinM','slideM','outerShoulderM']],*[m(a[k]['gap'])for k in ['leaving','pair','joining']],m(a['overlapClearanceM'])) for a in d['arms']])
print(f"""
[Shoulder trims and individual probes](fit-report.json) · [Gaps on each arm](arms.json). The slide eases over 42 m on either end. Only the median side loses shoulder. Total length of trimmed sections across the different decks is {d['trimmedLengthM']:.1f} m. On the stack the opposing ramps have a solid divider. The ground vehicles kept two 3.3 m motorway lanes in each direction and one 3.6 m ramp lane.

Ramp 36 has the largest sideways fit. Ramp 28 has the largest height change. The fit left {len(d['unchanged'])} of the 56 mouths unchanged. The worst shared edge differs by {1000*max(v['edgeMismatchM'] for v in d['joins']):.3f} mm. The table below gives intervals on the fitted path. Before and after lengths refer to the whole ramp excluding any extra taper, so ramps with two mouths occur twice. Open means no underside directly above the sampled axis in that interval.""")
table('Merge measurements',['Ramp','Motor','From m','To m','Before m','After m','Extension m','Side m','Height m','Before %','After %','Taper 1 in','Clear m'],
 [(v['ramp'],v['motor'],*[m(v[k])for k in ['fromM','toM','beforeM','afterM','extension','offsetM','verticalM','previousPct','gradePct']],v['taper'],m(v['minOverheadM']))for v in d['joins']])
drive=[json.loads(p.read_text())for p in sorted((out/'drive').glob('*.json'))]
table('Vehicle tests',['Run','Finished','Travel m','Low speed m/s','Peak gap m','Lost grip steps','Impact'],
 [(f"[{v['name']}](drive/{v['name']}.json)",v['finished'],m(v['dist']),m(v['minSpeed']),m(v['maxGap']),v['lost'],v['hit'])for v in drive])
print('\nThe controller steers and supplies throttle at 120 Hz. The first 10 m are excluded from the low speed and lost grip counts. These are simulated drives. Frame timing is separate.')

