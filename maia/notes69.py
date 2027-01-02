"""Publish the measurement tables directly from the saved audit."""
from plates69 import *
def notes69():
 s=[]
 def line(t=''):s.append(t)
 line("""# B69 · T-145 · Streets first · second survey

[Street reach, repeated blocks and dead ends](coverage.md) · [Reservoir trial](trial.png) · [Six edges twice](suburbs.png) · [Six districts twice](work.png)

[Whole region](region.png) · [Previous plan and proposal](before-after.png) · [Streets only](streets-only.png) · [Street sizes](street-size.png) · [Blind test](districts.png) · [Slip roads and river walk](crossings.png) · [Nine changes at the edge](back-lines.png) · [All pictures](sheet.jpg)

**2D proposal.** [Saved survey](../../../../../maia/crossings-69.json.gz) in local kilometres, x east and y north. [Audit](audit.json) includes both street plans, all measurements, the three deliberate faults, district figures and all 20 pairs of slip roads. Each real comparison covers a 2 × 2 km square per side. The maps are independent drawings from the study data. No screenshot geometry enters Maia.

## What changed

1. Keep the passes, river, fort, walled town, meadow park, large sites, wood outside the two exit sites, all three railways, eight stations and 20 histories. Leave the gate road in place. In B68, several outer lines were drawn by hand. Keep the land agreements as a starting point for demand. Remove the old district grids, perimeter paths and access lines.
2. Reserve two highways and 48 links before neighbourhood roads. Exit 2 had its west pair beside the brook and the multi-way junction. Bow H1 north by up to 188 m around x −3.03. The crossing moves east along R8. The two landings now clear the water by 81 and 208 m. H2 stays put. At exit 9 shorten the ramp run from 409 to 243 m with the west and east throats 72 and 121 m along R2 from the crossing. Rail reserve clearances are 28 and 75 m. No slip there now crosses R19. Preserve the through movements at the remaining eight exits and stack. On the west bank separate the two meetings of R8, R14 and R17. The nearest water is 124 and 267 m away. Rebuild woodland, frontage and verge around the current ramps. See [exit survey](../../../../../maia/banks69.py).
3. Keep the 20 approach lines as the older framework. Ten are avenues. Ten distribute traffic. Add collectors between station sides, yards, hillside approaches and quays. Brick Road and the freight bypass absorb local traffic away from the ramp ends. The Clay and Weir streets and the wharf predate the lots that now face them. In the second survey, consolidate 21 groups of junctions less than 8 m apart. The market road still reaches the original bridge. Its first turn gives the south bank walk an entrance. The walk follows the bank for 1.489 km to R7, at least 15.98 m from the mapped water. The two ends are on streets. The pump site lies beyond.
4. Choose streets from current frontage. Small streets grow from the nearest workable road towards another street. A junction can accept an opposing entry. A stream, right of way, site or old wall prevents a speculative connection. The market, dock, stations and yards change spacing locally. Older lanes can bend. Hand-drawn streets lead to goods sheds, courts and estate entrances. A later delivery street joins compatible heads. Keep the other ends for a specific use. The seven proposed drives that lost their sites were dropped at their mouths. Two small loading lanes reach both sides at Goods Halt. The [route file](../../../../../maia/routes69.py) and [final alignment revisions](../../../../../maia/connect69.py) list each moved rural route. Second survey changes appear in [the comparison](coverage.md). Only the revised ramps reserve ground. Independent delivery courts replace many artificial back roads.
5. Derive blocks and frontage plots after those choices. Carry occupied blocks over a previous seam when over 57% has been bought. Outside the blocks, assign explicit shared back lines and cut off land for rail and roads. These purchase lines are design choices. The orchard road, allotment lane and head race settle the points at Garden Town, South Common and East Halt. At Spindle the cooperative lane turns back above the old hook. Keep the useful north sidings plot beside Glasshouse and release the thin tail. Both platform sites include their rail easements in gross built area.
6. The old mill and the slopes keep bent lanes. Kenny’s Jackson Road map led to the south dairy grid with the bridge road on the diagonal. Escalon informed the eastern dyke, the longer crossroad and drives serving a few holdings. After inspection I withdrew a proposed square survey through the western woods. The 537 new field pieces on these two plains take their bearings separately. Their dimensions are proposals. The screenshots show access. No parcel survey is available from them.

**Land account.** 15.844 km² dense including 1.818 at Exchange, 8.747 suburban and 2.119 rural. Total 26.710 km². Against B68, 0.720 km² released, 0.726 added and 25.984 retained. All 88 former patches of at least one hectare still overlap development. After changes and joins, 86 patches meet that threshold. Each reaches a street. Old Town has 1.256 km of separation from suburb land. The narrow test moves from 0.154% to 0.671%. At 45–135° it goes from 3.071% to 5.357%. Both are under the higher real measurement, 7.013% and 11.153%. The tests check repetitive steps along the edge.

## The differences that matter

The station square has 16.12 km/km² against Shibuya’s 28.62. East crossing remains sparser than Daya. Reservoir and Elk Grove have similar median entrance gaps across the whole window. More of our junctions are dead ends there, and much less of our land is built. East fields and South dairy enclose only four and five complete street blocks. Farm parcel sizes need separate evidence. Real street hierarchy, coverage and private access tags vary.

## Street distance per km²

All lengths use centre lines. Count both motorway carriageways. Totals sum rounded columns. The 144 km² rows include the mountains. The rest are 4 km². Click a location to open the paired study.

| Window | Plan | Motor | Ramp | Avenue | Collector | Local | Lane | All |
|---|---|---:|---:|---:|---:|---:|---:|---:|""")
 rows=[('Whole region',n,v)for n,v in a['region'].items()]
 for u,n,x,y,b in windows69:
  rows.extend([(f'[{u}]({b}.png)'if k!='osm'else f'[{n}]({b}.png)',k if k!='osm'else 'OSM',a['study'][u][k])for k in ['B68','B69','osm']])
 for n,k,m in rows:line('| '+' | '.join([n,k]+[fmt(v,3)for v in [*m['length'].values(),m['total']]])+' |')
 line("""
## Street blocks and junctions

Small, middle and large are P10, P50, P90. Block area in m², gap along the distributor in m. N is the sample size. A dash means insufficient data. T, X and 5+ count arms, regardless of turning restrictions. The final column counts surface crossings of motorways and surface ends within 60 m of one.

| Window | Plan | N | Blocks | End count | End % | T | X | 5+ | Gap N | Gaps | Cross / stop |
|---|---|---:|---|---:|---:|---:|---:|---:|---:|---|---|""")
 def trio(t):return ' / '.join(fmt(m)for m in t)
 for n,k,m in rows:line('| '+' | '.join(map(str,[n,k,m['blocks'],trio(m['blockM2']),m['ends'],m['endPct'],m['T'],m['X'],m['larger'],m['entrances'],trio(m['gateM']),str(m['cross'])+' / '+str(m['stop'])]))+' |')
 line("""
### Measurement rules

[Reference register](../../../../research/maia/references.md) · [Kenny’s map folder](../../../../research/maia/kenny-streets/) · [Two additional maps](../../../../research/maia/kenny-streets/7-8-farms.md) · [Unrounded locations and method](../../../../../maia/count69.py) · [OSM results](../../../../research/maia/streets69.json)

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Source extracts via Geofabrik on 30 December 2026. Taiwan and Kanto in the [B60 register](../../../../research/maia/extracts.txt). [Northern California](https://download.geofabrik.de/north-america/us/california/norcal/norcal-261230.osm.pbf) SHA-256 98b1bb0222216370428c54ce187b2a9864ac0957c968724924622376f057b900. Read in UTM 51N, 54N or 10N. A 5.2 km source window surrounds each 2 km sample. These are study windows at the pictured locations. The original screens differ in extent.

| Reference | Longitude | Latitude | Maia centre in km | Read from Kenny’s map |
|---|---:|---:|---|---|""")
 for u,n,x,y,b in windows69:
  _,_,lon,lat,t,_,_=next(row for row in census.places if row[0]==n)
  line(f'| [{n}](https://www.openstreetmap.org/#map=15/{lat}/{lon}) | {lon} | {lat} | {x}, {y} | {t} |')
 line("""
- Motor and ramp use motorway or trunk and their links. Primary and secondary with links are avenues. Tertiary with links are collectors. Residential, unclassified and road are local. Living street, service and track are lanes, excluding private access on those classes, driveways, parking aisles and drive-throughs. Exclude walking and cycling paths for all street tests. In B68 the surface test therefore ignores the pedestrian paths that joined some ends. The B68 component count is for vehicles in plan, not for people on foot.
- For junctions use the surface graph only. In OSM join common vertices. In Maia node drawn surface crossings at 1 mm precision. Ignore degree two and points on the crop. End % uses the remaining vertices as its denominator. OSM shared coordinates can merge stacked roads. The 2D test cannot verify vertical clearance. Measure successive local or lane mouths along uninterrupted avenues or collectors, stopping at a branching distributor. Crossings within 35 m merge across motorway carriageways. A stop is an observed nearby end, not proof of why it ended.
- Count fully enclosed street rings of at least 500 m² inside each window, independent of the parcel plan. Overpasses can create apparent rings. The 1,487 land blocks use street reservations 5–24 m wide inside settlement, including the back edges of plots. Their medians differ for that reason. The 32,164 indicative plots have P10 / median / P90 of 150 / 505 / 1,279 m². Four remaining pieces lack direct frontage. They are rear ground, outside the plot count. Plot dimensions and ownership remain proposals. The corresponding figures for 4,466 fields are 775 / 5,823 / 17,563 m².

## Checks and counterexamples

The checks operate on the exported network read back from disk. The plan contains all 608 in-map ends as coordinates with a use. See [test code](../../../../../maia/review69.py) and [raw counts](audit.json). Each deliberate fault is inserted into a separate copy.

| Question | B68 | B69 | Deliberate fault |
|---|---:|---:|---|
| Connected surface components | 257 | 1 | Cutting a market street leaves it connected, so this test alone misses the error |
| Ends without a purpose in the register | 2,052 | 0 | Trim a street by 29 m and one new, unexplained end appears |
| Runs of five equal-pitch parallel entries | 25 | 0 | Six oblique strokes on a rotated baseline create two offending runs |
| Reservoir mouths plus uncontrolled rim ends | 35 | 13 | Cross both distributors from both sides and the count gives 22 actual mouths plus one rim end |
| Ends within 11 m of old outlines at Mill valley, Reservoir, College | 19 / 29 / 60 | 0 / 1 / 2 | The separate cut-end check catches interior cuts too |

The stamp detector allows pitch variation up to 3.6% and compares five bearings within about 5°. It can miss an irregular stamp and can flag a real grid. The estate budget is a design test of up to 13 openings in 2.434 km, roughly one per 187 m or more. It merges mouths closer than 18 m and includes unplanned escapes at the former estate rim. That is a different population from the whole-window gap measure. A normalised graph check alone cannot prove that two neighbourhoods look different. Use the unnamed drawings for that judgement.

All ten diamonds give on and off connections on both sides. Their landings meet the road within 5 cm. All 16 stack link ends touch their carriageways. The two new exit positions meet the 20 m test against the stream and track reserves. The only vehicle connections to the motorway are the planned ramps. Surface crossings elsewhere assume separation by height. No arterial or collector cuts through an exported title.

**Limits.** The shortest link between successive junctions is 8.08 m. Grades, sight distances, lane widths, underpasses, platform access and structures need detailed study. Forest rose from 54.183 to 54.267 km² within the region. The highway reservation including the verge overlaps 1.67 ha of tree cover across the full map. The bank walk has no longitudinal profile. Ground uses in the released strips are provisional. Performance and memory remain unverified. No engine work.

## Read the twenty districts

Open [the unnamed sheet](districts.png) first. Each square is 900 m across. The entries below use the full district. The first lanes are phase 1, bridge market 2, rail 3, estate building 4 and finance 5. The last column is what to look for.

| Key | Place | Phase | km² | Street km/km² | Land block median m² | Clue |
|---|---|---:|---:|---:|---:|---|""")
 clues=['Oval forecourt with a passage from Old Wharf','The approach splits round the market and gathers again at the bridge','Streets keep the crown of the fort clear','Mill race and loading courts between Press Street and the bank','Longer repair plots between river and sidings','A lane returns to the orchard road beside the old junction','A break in the streets for the academy above the crossing','Mill roads fork around the wheel and turn to the lock','An upper barge road and two short slips below the quay','Two station fronts with no lanes through the platforms','Broad sidings and plating yards at the rail bend','Weighbridge on the dogleg below the goods line','Climbing lane beside the rail bend','The rail fork leaves a triangular clay yard','A curved terrace around the former racecourse','A bent nursery road meets a short practice lane','Large yard and freight access behind the diagonal','Cooperative garden street east of the feeder','Printer passage with a bindery court under the railway','The approach turns uphill past the tram court']
 for i,j in enumerate(order69):
  t=a['districts'][j]
  line(f"| {chr(65+i)} | {t['name']} | {b68['record'][j]['phase']} | {t['km2']} | {t['kmPerKm2']} | {fmt(t['m2'][1])} | {clues[j]} |")
 line("""
### Rebuild order

The private B60 study cache holds the approved B68 plan and the first B69 survey (roads69-first, land69-first, B69-first.gz and the original growth data). The first survey corresponds to history 9839a41. California69 and count69 index the study squares. Routes69, neighbours69 and connect69 describe the initial network. Land69 divides the ground. Start the second survey from the frozen first one. Run banks69, orchards69, infill69, yards69, trades69 and final69, then coverage69, test69 and reach69. Run maps69, plates69, more69, folio69 and notes69 to draw and describe the results. The exported survey is independent of the cache. Nothing enters the biome library.""")
 (out/'metrics.md').write_text('\n'.join(s)+'\n')
if __name__=='__main__':notes69()

