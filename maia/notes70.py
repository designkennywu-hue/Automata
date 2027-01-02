"""Regenerate the reading notes from the exported numbers."""
from blocksheets70 import *
def notes70():
 q=indexdata();a=json.loads((out70/'audit.json').read_text())
 assert len(a['checks'])==26 and all(a['checks'].values()) and all(q['checks'].values())
 assert max(q['landDeltaM2'].values())==0 and q['trialSame']
 sourcepath='../../../../research/maia/references.md'
 v=['# B70 · Small streets of Maia','',
 '[Whole region](region.png) · [Before and after](before-after.png) · [Network](streets-only.png) · [All sheets](sheet.jpg) · [Export](../../../../../maia/streets-70.json.gz)','',
 'The 2 km Central and Lantern Market square is the saved trial. Surface line lost and added inside it both measure 0.000 m at 1 cm tolerance. The full survey of the square still matches, including 556 enclosed blocks and 26.40 km of street per km². The original 2 km comparison is in [Claude’s trial](trial-70.png).','',
 '[Second review notes](changes.md) · [Eight edges](edges.png) · [Six street patterns](six.png) · [Recount](recount.txt)','','## What changed','',
 '| Dense city | B69 | B70 |','|---|---:|---:|']
 for label0,k,unit in [('Surface streets','length',' km'),('Street length per km²','density',' km'),('Land farther than 60 m from a street','beyond60','%')]:
  v.append('| '+label0+' | '+' | '.join(str(q['builtReach'][z][k])+unit for z in ['B69','B70'])+' |')
 v+=['| Rows of short ends on the same side | 21 | 0 |','',
 'Street reach uses the same 158,419 points on the 10 m grid in both drawings. It includes protected sites. All twenty district footprints improve. The largest share remaining is at Copper Row, where the tracks, workshops and stream still need land.','',
 'Start with the old main roads, named streets and the saved trial. Place the school, mill, courtyard and quay connections first. Cut from street to street, then add courts. Split at the joins before tidying, merge closely spaced junctions and tidy again. A second pass shared 31 rear yards along long runs of boxes. A simple split alone left parallel approaches at several yards. The final pass removed surplus entrances and joined the street fronts at the works and the kiln sidings.','',
 '## Checks on the saved drawing','',
 f"- [All 26 B69 controls](audit.json) pass, including planted errors. [Whole-city check](inspection.json) covers {q['newStreets']:,} new or changed local and lane lines. The surface network has {q['net']['nodes']:,} nodes in one component. All {q['net']['ends']} interior ends have a recorded use. No equal rows and no dense link under 8 m. The regional shortest measured link is {a['shortestLinkM']} m.",
 '- The new one-sided test counts three or more neighbouring mouths up to 130 m apart. Follow each dead end up to 160 m to its first junction. The approach must be mostly transverse to the road and within about 32° of every other approach in its run. This catches open backs. Two facing pairs can remain, as at Switchback. Short ends still exist.',
 '- The separate closed-box test has little margin. The longest chain is 15 against a limit of 15. There are 162 boxes in runs of eight or more, against 327 in the failed first B69 drawing. Neither the test nor its thresholds changed.',
 '- No new small street crosses the protected water, track, motorway, park, site or ground interiors under check70. The test shrinks boundaries by 0.5 m and flags penetration over 1 m. A separate full-line test finds zero surface street length on any of the 4,466 farm polygons. It caught 38.5 m on the first pass at Mill Quay and Spindle. Both were fixed.',
 '- [Six grounds](grounds.png) have no crossings. Four named school links join outside the trial. The nearest centreline to the practice ground is 21.69 m away. The hospital, academy and mall have direct public gates. Rebuilding the survey first missed three gates and rounding it displaced two junction records. The export now retains full precision and the saved network passes the end register test.',
 '- [Repairs and trial boundary](joins.png). Motorway and ramp shifts measure 0. The exit 2 turn uses 88 m of the same avenue, with 4.086 m maximum shift. Collector joins vary by at most 0.064 m. Both are within the original 8 m test. Union has gone from 142.253 m on the pit to zero. Existing roads including Brick Pit and the old collectors still cross pit land. Their levels remain open.',
 '- Dense city, suburb, village, district and field shapes have zero measured area difference. The saved square overrides 646.119 m of earlier suburban side streets inside it. Outside it, a comparison at 5 cm tolerance finds 0 m missing and 365.766 m of new connections on suburban land. Roughly 252 m of that is the required Union diversion. The rest joins city streets to their receiving roads at the district edges. No new layout at Reservoir.',
 f"- Rebuilt street reservations, {a['counts']['blocks']:,} residual blocks and {a['counts']['titles']:,} provisional plots across the region. Zero road cuts through plots. Four rear fragments outside the dense city remain separate, without their own frontage. They are recorded in rear. The B69 parcel method is indicative. Final street-facing strips, levels, structures and the known station footpath crossing are outside this pass.",'',
 '## Blocks that need an explanation','',
 f"The dense check finds {q['blocks']:,} enclosed street faces before removing roads and protected ground. One is under 350 m². The 166 m² triangle at (0.69, −0.99) belongs to the saved station layout. It stays as a traffic island with no plot. Its outline and the forecourt are in openGround. East Weir has no face under 350 m².",'',
 '[The twelve large outlines](large.png) include rail, water and other reserved ground. Areas below come from the whole network. The detailed overlap figures in inspection.json are allowed to overlap each other.','',
 '| Place | Area | Reason |','|---|---:|---|']
 for (t,why),g in zip(causes,q['largeDetail']):v.append(f"| {t} | {g['area']:,} m² | {why} |")
 v+=['','## Key to the [unnamed districts](districts.png)','',
 '[Four close-ups](four.png) · [Source register]('+sourcepath+') · [OSM window centres and measurements](sources.json)','',
 'Each pair shows a full north-up square 1 km wide, so neighbours appear at the edges. The numbers are the 10th, median and 90th percentiles in m² for closed street faces of at least 500 m² wholly in the square. Ends are a percentage of junctions and termini, excluding degree-two geometry points. Real extracts use OpenStreetMap tags, so service roads and mapped detail vary. The reference suggests a pattern. For example, the two big wharf landings require larger loading yards than the Corsico sample, and the smaller Glasshouse school leaves room for more streets than Beitun.','',
 '| Key | Maia | Real place | Maia m² | Real m² | Ends, Maia / real | Design choice |','|---|---|---:|---:|---:|---|']
 for j,i in enumerate(order):
  name=names69[i];code,lesson,idea=refs[i];real0=source[code];b=q['districts'][name]['B70']['window'];slug=next(t for t,_,l in batches if i in l)
  def triplet(d):return ' / '.join(f'{v:,.0f}'for v in d['blockM2'])
  v.append(f"| {chr(65+j)} | [{name}]({slug}.png) | {real0['name']} | {triplet(b)} | {triplet(real0)} | {b['endPct']} / {real0['endPct']}% | {idea} |")
 v+=['','The five inputs in inspection.json are intended area, aspect, bend, alignment and court probability. They apply only to fresh cuts. The saved trial takes priority. The six revised districts use measured rules with local adjustments in changes.md. The rest use design estimates. The measurements above describe the result.','', '© OpenStreetMap contributors · [ODbL and attribution](https://www.openstreetmap.org/copyright) · Region extracts from the existing Maia study.']
 (out70/'metrics.md').write_text('\n'.join(v)+'\n')
if __name__=='__main__':notes70()
