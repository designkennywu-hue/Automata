"""Readable companion to the two B69 audit records."""
from plan69 import *
def reach():
 z=json.loads((out/'second.json').read_text());u,v=[z[t]['reach']for t in ['first','revision']]
 w=json.loads((out/'first.json').read_text());b=json.loads((out/'audit.json').read_text())
 s=[];note=s.append
 note("""# B69 • Streets within reach

[Six edges](suburbs.png) · [Trial](trial.png) · [Six districts](work.png) · [Region](region.png) · [Whole squares and sources](metrics.md) · [First survey](first.json) · [Second survey](audit.json) · [Coverage data](second.json)

**Across the suburbs the share beyond 60 m fell from 17.66% to 8.58%.** New courts run off the original loops in Reservoir. At the station they follow the railway. At Wool they lie around the mill. Retiring the strips too close to ramps for a safe driveway also changes the denominator. The grey pit covers 0.557 km². Only 0.005 km² overlaps the settlement footprint in either survey. Several roads cross the ground in both versions. The revision carries another 142 m of Union Street across its western side. Ground levels and the feasibility of the crossings still need checking.

**City streets lost length.** Removing speculative delivery links makes the backs of blocks less alike. It also leaves a little more ground beyond 60 m. Most of the large gaps occur on the hospital and academy grounds, Central station, the prison and copper works, and the mall. The row without those six sites gives the scale of their effect. The primary comparison includes them.

## Surface streets inside built land

Length is the length of avenue, collector, local street and lane centre lines inside the polygon divided by its area. Exclude motorways, ramps and paths. The last two columns count the share of land farther than 60 m in a straight line from any such street, including one across a boundary. Use the centres of fixed 10 m squares inside the polygon in each survey. Water and fences can make the actual route longer. This measures land area. It cannot tell us how many people have street access.
""")
 def table(names):
  note('| Place | First km² | Now km² | First km/km² | Now km/km² | First beyond 60 m | Now beyond 60 m |')
  note('|---|---:|---:|---:|---:|---:|---:|')
  for k,desc in names:
   columns=['—' if not q[k] else f"{q[k][a]:.3f}" if a=='area' else f"{q[k][a]:.2f}"+('%'if a=='beyond60' else '')for a in ['area','density','beyond60']for q in [u,v]]
   note('| '+desc+' | '+' | '.join(columns)+' |')
 table([(k,k)for k in ['Built','Dense','Dense less major sites','Suburb','Village',*names69[:20]]])
 note('\n## The same eight windows\n')
 table([(n+' square',n)for n,*_ in windows69])
 note("""
### Real land mapped inside each square

OpenStreetMap gives **partial coverage only**. Union residential, industrial, retail and commercial land use polygons and clip to the same 4 km² window. No national cadastre is assumed. The denominator below is only the land so tagged. Major roads often form its edge or sit outside it, so the density can be low even where most land is close to a street. A blank area is unknown. Shibuya especially lacks enough land use tags here to infer a whole built area. The two agricultural windows also have very little labelled built land. For all eight, use the [unmasked street comparison](metrics.md) for the whole square. No reliable full built-area percentage can be reported for any of the real sites from this layer.

| Reference | Mapped km² | % of square | km/km² mapped | Beyond 60 m on mapped land |
|---|---:|---:|---:|---:|""")
 for n,ref,x,y,file in windows69:
  t=z['real'][ref]
  if not t:note(f'| {ref} | — | — | — | — |');continue
  note(f"| [{ref}]({file}.png) | {t['area']:.3f} | {25*t['area']:.1f}% | {t['density']:.2f} | {t['beyond60']:.2f}% |")
 note("""
## The backs of blocks

[Row detector](../../../../../maia/rows69.py) · [Read-back test](../../../../../maia/test69.py) · [Reach method](../../../../../maia/coverage69.py)

Polygonise the surface lines. Look at compact cells from 900 to 36,000 m² filling over 62% of their own rotated rectangle, with at most six sides after 8 m simplification. On each side of an avenue or collector, order cells by projected frontage. A row needs at least three neighbours, each adjacent pair sharing at least 18 m of side. Corner cells can count on two streets. A 1.5 m strip tests frontage. Spacing need never repeat. Genuine grids can still score. The test misses repeated rows of open lanes. The [second review](../../../../../Plan/collab/reviews/2026-12-31-0157-maia.md) flagged those along the tracks and in Switchback, North Steps and East Weir.

One long sequence means eight or more such cells in a row. The revision budget allows no uninterrupted run of 16 and requires at least half the previous long-row count to go. These are declared design limits for this revision. They have no claim to be real-world standards. The first survey must fail and the revised one must pass when both compressed drawings are read back.

| Survey | Rows of 3+ | Cell appearances | In rows of 8+ | Longest | Result |
|---|---:|---:|---:|---:|---|""")
 for i,t in enumerate(b['rowTest'].values()):
  note(f"| {['First','Revised'][i]} | {t['rows']} | {t['cells']} | {t['large']} | {t['longest']} | {['Fail','Pass'][i]} |")
 note("""
Some regular cells remain, especially along the tracks. Short side passages survive where they serve a shared yard, old market or through route. A street now often ends at the shop or warehouse. The 2 km windows count the following percentages of dead ends among non-through junctions and ends. The extra courts at Reservoir take it **above** Elk Grove. No extra direct access was made to the hill road.

| Area | First | Revised | Reference | Real |
|---|---:|---:|---|---:|""")
 for n,ref,x,y,file in windows69:
  t=b['study'][n]
  note(f"| {n} | {w['study'][n]['B69']['endPct']}% | {t['B69']['endPct']}% | {ref} | {t['osm']['endPct']}% |")
 note("""
## Individual suburbs

Names follow the district register in the compressed survey. Several entries in one settlement can share an approach. A dash marks an empty holding or one under 100 m². The last part of [the data](second.json) for each survey records the number of sample points and clipped centre-line length for every holding.
""")
 table([(f'Arm {i+1}',f'{i+1} · {n}')for i,n in enumerate(names69[20:66])])
 note('\n© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · ODbL. Regional extracts via Geofabrik. [Coordinates and source register](metrics.md). Results calculated from the saved 2D plans and the B60 study cache.\n')
 (out/'coverage.md').write_text('\n'.join(s))
if __name__=='__main__':reach()
