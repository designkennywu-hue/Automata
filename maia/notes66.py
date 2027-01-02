from work66 import *
def details():
 s=json.load(open(out/'services.json'));r=s['coverage'][0];f=s['coverage'][10]
 a=f"""
## T-138 · Who uses the city

[All uses](functions.png) · [Itabashi and West Mill](mill.png) · [Longest walk](access.png) · [Uses and neighbours](uses.csv) · [Service doors](services.csv) · [Service catchments](services.json) · [Examples](examples.json)

Every one of the 41,959 building indices has an address, purpose, floor count, door and household count in functions66. Count campuses once. Hospital, Mall, Central, Prison, Academy, College and Works each occupy one site with several wings. Entries in services.csv count wings. The station also has an enterable atrium. A single hospital serves the region with neighbourhood clinics. Charging garages take the place of new filling stations. Small meeting places, larger parks, gardens and their dimensions are carried from B63 and B65.

**Demand.** About {s['population']:,} residents in {s['households']:,} households. This is a scenario. Allow 77% usable space, 89 m² per dwelling, one household per small house, at most two in a pair. Convert only a share of a mixed building. Reserve a portion for the shop. Very small units become stores. Apply the Itabashi ward average of 1.73 people per household to the result. Itabashi has about 11,133 residents per primary school. Maia has about {s['population']/r['buildings']:,.0f}. School rolls and catchment boundaries are unknown. The two street 1549 wings at Old Town’s east gate share 1,082 m² gross. The previous 7,018 m maximum walk from Pines is now {r['region']['max']:,} m at worst across the region.

**Distance.** Use population clusters, then test assigned sites on the B64 street network. Cut links at the projected gate chainage, include the door approach and count all 11 galleries as open. No invented crossings of the river. No lift delays, school admissions, campus detours or traffic. Service distances between like doors in the CSV are straight lines. First pass left {s['beforeFood']:,} dense residential buildings more than 200 m from food. Put {s['counts']['Bakery']} bakers and {s['counts']['Food counter']} small counters inside existing frontages. The last city walk is {f['city']['max']} m. There is no 200 m promise in the countryside.

| Destination | Sites | Test distance in m | City residents within it | Regional 90th percentile in m | Longest in m |
|---|---:|---:|---:|---:|---:|
"""
 for q in s['coverage'][:11]:a+=f"| {q['use']} | {q['buildings']} | {q['target']} | {q['city']['servedPct']:.2f}% | {q['region']['p90']} | {q['region']['max']} |\n"
 a+="""
The grocery and convenience targets still miss some homes. The 1,500 m rows are comparisons, not emergency response predictions. More shopfronts reduce residential capacity. The city has many small sellers. The West Mill window has 934 outlines against Itabashi’s 3,318. The latter has 62.9% of its roof area unclassified, so a precise mix comparison is impossible.

**[Rail banks](banks.png)** · [All strips](banks.csv) · [By former title](banks.json). The 609 withdrawn titles lie around 27 crossings. Street 82 first, with 60 titles over 27,702 m². Ten serve the lifts, ten keep the inspection strip free, 16 take retaining walls, 15 take planted slopes and nine filter runoff. Other crossings follow the same rule. Give the lifts the land closest to the gallery, then take the rail edge for inspection. Anchor cuts above 4 m, plant 2.5–4 m, drain the rest. Ground to road differences are sampled at each gate. The 26 additional turns and lift titles stay separate. Widths, stability and drainage design need engineering.

**[Barns at one scale](barns.png)** · [Crops](crops.json). The 4,729 original field records include 176 taken entirely by transport. Each remaining field has a use by its index in plantable. Small slivers remain verges. Grass protects water, steeper land takes hay or trees, greenhouse neighbours take vegetables and flatter open land carries grain. Wheat and barley are design choices. A 20 m terrain sample cannot identify soil or crop yield.
"""
 return a
if __name__=='__main__':
 file=out/'metrics.md';file.write_text(file.read_text().split('## T-138')[0].rstrip()+'\n'+details())

