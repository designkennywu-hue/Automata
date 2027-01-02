from check66b import *
def notes():
 a=out/'metrics.md';s=read('services');c=read('revision');sk=read('schools')
 v=(oldplan/'B66/metrics.md').read_text().split('## T-138')[0].replace('Four low-margin views of the ten landmarks still need stronger positions.','See the four new street views below.')
 v+=f"""## T-138 · Second review

[Function map](functions.png) · [Schools](schools.png) · [Service comparison](reach.png) · [Longest school walk](access.png) · [Railway](banks.png) · [Two extra districts](districts.png) · [West Mill](mill.png) · [Barns](barns.png)

**Schools.** [Thirteen measured examples](school-examples.json) cover seven Itabashi primary schools, three middle schools, Nördlingen’s combined site and two smaller Milan examples. Open area means land minus mapped school roofs. It includes paths. Itabashi primary sites measure 5,208–16,082 m² with 1,064–3,899 m² under roofs. Its middle schools occupy 11,032–13,898 m². Nördlingen’s shared grounds measure 15,264 m². The former 16,639 m² comparison is a high school.

[All 31 sites](schools.csv) · [Ground and gates](schools.json) · [Primary demand](assignment-Primary.json) · [Middle demand](assignment-Middle.json)

Join street plots along the edge of play fields, greens and yards. Convert the fronts to connected school departments. Keep the existing roofs. Each school has a gate on a smaller street and at least one circle of open ground 26 m across. The schoolYard portion takes precedence over the previous rear use. A full public entrance and internal routes between some departments remain to be detailed. A purple shape in the school drawing is a converted building, and the gate floorplate in services.csv is only one of the wings. The two phases remove {c['removals']} homes from the restored baseline. Some workshops and green land also change use. The converted fronts are more fragmented than the real school buildings.

There are 21 primary schools and 10 middle schools. Old Town keeps its own site within the walls. The nextGate column links each primary school to a nearby middle school. Each residential building has an assigned door for both ages. Use weighted street distances to share demand between schools. The nearest assignment and the final assignments are recorded separately. This costs about 46 m per primary trip and 17 m per middle trip on average. The primary range is now about 1,656–14,526 residents. Small outlying populations and large catchments still differ. Pupil numbers and actual admissions are unknown.

**Shops and response.** [51 tagged supermarket roofs](shop-examples.json) · [Service sites](services.csv) · [Counts and spacing](uses.csv) · [Catchments](services.json). Use a ground floor under homes or a separate shop. The 29 grocery floors span 256–2,082 m². High Court has 427 m², North Steps 376, East Weir 402 and Garden Town 377. The pair at 35282 and 35283 is gone. Exchange has one at 38051. All dense residents now have a supermarket within 2 km, up from 85.9%. Fire coverage within 1,500 m moves from 62.3% to {s['coverage'][2]['city']['servedPct']:.1f}%. Ten fire stations sit on or near main roads. This is street distance, not response time.

Sales or mixed roofs fall from 15,533 to {c['retail']:,}, one per {s['population']/c['retail']:.0f} estimated residents. Separate actual sales from home offices and workshops. Keep shops at centre streets, stops and corners. See [one kilometre samples](districts.json). Commercial tags miss some shops below homes. West Mill still has fewer outlines than Itabashi, where 62.9% of roof area is unclassified.

**People and distance.** Estimate {s['population']:,} people in {s['households']:,} households by allowing 77% usable area and 89 m² per dwelling, capped at one per cottage or two per pair. Use Itabashi’s 1.73 people per household. Subtract school conversions and ground-floor trade. Use the street-length graph, both door approaches and all 11 galleries. Time spent inside lift cabins and detours across campuses are excluded here. The original 9,807 dense residential buildings beyond a 200 m walk to food now have counters or other sellers within reach. Convenience stores separately miss some homes.

| Destination | Sites | Test in m | Dense residents reached | Regional 90th percentile in m | Longest in m |
|---|---:|---:|---:|---:|---:|
"""
 for q in s['coverage'][:12]:v+=f"| {q['use']} | {q['buildings']} | {q['target']} | {q['city']['servedPct']:.2f}% | {q['region']['p90']} | {q['region']['max']} |\n"
 v+="""
Hospital, prison, mall, works, academy, college and central station are one campus apiece with several wings. Emergency demand, classroom capacity and shop viability remain estimates. Parks, service courts, campus gates and the other outdoor rooms follow B63–65. Charging garages take the place of additional fuel stops.

**Railway.** [27 crossings](banks.csv) · [609 plots](banks.json). Street 82 has three wall runs along a cut, with heights sampled from the difference between gate and road. Street 16 has eleven. Each wall divides a 3.5 m inspection strip at its foot from trees above. Where a street separates the plot and rail, collect runoff in a rain garden instead. The 26 separate turning and lift plots remain. No civil engineering or slope stability check is implied.

**Fields.** [Crops](crops.json). The 4,729 original records include 176 completely taken by transport. Small slivers stay as verges. Grass protects banks. Trees and hay take steeper land, vegetables cluster near greenhouses and grain occupies flatter open areas. Crops are proposals. The terrain cannot verify soil or yield.

**Checks.** [Injected cases](revision.json) · [Overlap, borders and views](audit.json). Delete a school yard, put a second store 25 m away and strip High Court of groceries. Each fails separately. Ten border limits and twelve views rechecked. The earlier report checker still fails on the archived T-009 row.
"""
 a.write_text(v)
if __name__=='__main__':notes()

