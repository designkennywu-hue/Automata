"""Second review. All street IDs use the same order as thin70 and the exported plan."""
from evidence70 import *
import csv
def sideBySide():
 w,h,d=3330,2920,775
 s=header(w,'B70    /    SIX STREET PATTERNS','The last six neighbourhoods beside their sources','Each square is 1 km across. Both maps show streets alone, facing north. Numbers give the 10th, 50th and 90th percentiles of enclosed block area in m².')
 q=indexdata()
 for j,i in enumerate(six):
  t=names69[i];code=refs[i][0];x=54+j%2*1637;y=263+(j//2)*884
  for k,(label0,g,p,b) in enumerate([(t,V,centres[i],q['districts'][t]['B70']['window']),(source[code]['name'],vintage[code],(0,0),source[code])]):
   a=x+800*k;f=Frame(a,y,d,d,*p,1)
   s+=label(a,y-20,label0,31,pine if k==0 else ink,1)
   s+=label(a+d,y-20,['MAIA','OSM'][k],22,mut,1,'end')+f.border(naked(f,g))
   s+=label(a,y+d+37,'     /     '.join(f'{v:,.0f}'for v in b['blockM2']),25,ink)+bar(a+d-204,y+d+35,'100 m',d/10)
 finishSheet('six',w,h,s,'Measures exclude incomplete blocks and faces under 500 m². See changes.md for directions, ends and departures from each reference.',True)
def listEdge():
 roads=surf(V);gs=[g for c,g in roads];tree=sh.STRtree(gs)
 names={g:t for t,c,g in book}
 def tag0(j):return (names[gs[j]]+' 'if gs[j]in names else '')+roads[j][0]+' #'+str(j)
 rows=[]
 for j,(c,g) in enumerate(roads):
  if c not in ('local','lane') or g.distance(dense.boundary)>.08:continue
  side=g.intersection(dense).difference(W)
  if side.length<=.000001 or side.distance(dense.boundary)>.080001:continue
  i=int(np.argmax([d.intersection(side).length for d in r['ds']]))
  ends=[]
  for p in [P(g.coords[0]),P(g.coords[-1])]:
   js=sorted(int(k)for k in tree.query(p,predicate='dwithin',distance=.000003)if k!=j)
   ends.append(H.get(key(p)) or ' & '.join(tag0(k)for k in js) or 'boundary continuation')
  use='Access to '+', '.join(H[key(P(p))] for p in (g.coords[0],g.coords[-1])if key(P(p))in H)
  if use=='Access to ':use='Connect '+ends[0]+' to '+ends[1] if ends[0]!=ends[1] else 'Return to '+ends[0]
  rows.append([j,names69[i],names.get(g,''),c,*[round(x,6)for p in [g.coords[0],g.coords[-1]]for x in p],*ends,use])
 with (out70/'edge-list.csv').open('w',newline='')as out:
  z=csv.writer(out);z.writerow(['id','district','name','class','x1_km','y1_km','x2_km','y2_km','from','to','purpose']);z.writerows(rows)
 return len(rows)
if __name__=='__main__':sideBySide();print(listEdge())
def summary():
 q=indexdata()['districts'];d=json.loads((out70/'separation.json').read_text())
 a=['# B70 · Second drawing','',
 '[Eight edges](edges.png) · [Six pairs without colour](six.png) · [Twenty unnamed districts](districts.png) · [All checks](metrics.md)','',
 '## T-147 · Roads at the edge','',
 'I tried the [Copper Row change beside Itabashi](copper.png) before extending the method. The workshop approach crosses the old plot backs. The press shop lane reaches it from Copper Street. The final version is at top left on the edge sheet. No line in the new method traces a setback from the dense boundary. The boundary still limits the land available for cuts.','',
 '| Edge | Centre in km | What sets the route |','|---|---|---|']
 for t,p,b in cases:a.append(f'| {t} | {p[0]}, {p[1]} | {b} |')
 a+=['','The [edge register](edge-list.csv) lists all 1,120 final side streets and lanes with a length inside the dense city, outside the saved square and within 80 m of the outer or inner boundary. It includes earlier streets. It gives the two junctions or the destination at a closed end. Street numbers index the surface network starting at zero, in order of avenue, collector, local and lane. Coordinates in km are for the complete street. The main district is the one holding most of its length in the study area. The candidates in separation.json are earlier proposals, before pruning.',
 '', 'The share of dense land farther than 60 m from a street is 4.08% against a limit of 5%. No one-sided stub rows remain. There is no measured loss of suburban side streets outside the trial.','',
 '## T-148 · Two streets sharing too little space','',
 'I used the same test on each drawing. Clip one centreline to the other’s flat-ended strip just under 20 m to either side, splitting the encounter at crossings. Count each uninterrupted run longer than 40 m with more than 40 m of travel on the other street as well. Count only runs touching dense land. This is a plan test. Road widths, heights and short triangular corners are separate issues.',
 '',
 '| Close runs | First | Revised |','|---|---:|---:|','| Outside the trial, at least one local street or lane | 77 | 0 |','| Outside, both main roads | 7 | 7 |','| Inside the protected square | 21 | 21 |','',
 'The test caught 183.44 m at Spindle (−1.9605, 0.2548) and 199.08 m at South Common (0.7122, −2.0462). The second garden street is gone. The racecourse streets meet the collector at separate, steeper approaches. Both former overlaps outside the square are gone too. Two coincident lengths remain inside it, 32.167 m at (0.7632, −0.9752) and 22.212 m at (0.6993, −0.5691).',
 '', '**Limit on the result.** Seven runs outside the square involve only protected avenues and collectors. Moving those to reach an all-roads zero would change the main roads. Every preserved run is below. [Exact test data](separation.json) includes the first drawing and the final result.','',
 '| Area | Street IDs | Classes | Centre in km | Run in m |','|---|---|---|---|---:|']
 for k,title in [('fixed','Fixed roads'),('trial','Saved square')]:
  for h in d['revision'][k]:
   a.append(f"| {title} | {h['i']} / {h['j']} | {h['a']} / {h['b']} | {', '.join(map(str,h['at']))} | {h['metres']} |")
 a+=['','I ran Claude’s [recount](recount.txt) unchanged. It finds 28 faces with inscribed radius below 11 m. That checks the width of a whole enclosure, including small wedges in the trial. It does not measure how long two streets stay close. Its crossing totals include inherited streets, bridges and access into the pit. The new-line check is in [inspection.json](inspection.json).',
 '', 'Both counts find 5,992 nodes, one connected network, 1,766 dense faces and one face below 350 m². The recount gives 4.09% beyond 60 m and 23.18 km/km². The B69 measure gives 4.08% and 24.13 km/km². The length difference persists with one mask. I get 382.200 km clipping individual lines against the union of districts, 384.276 km clipping the pieces after merging and splitting at junctions, and 367.222 km intersecting that merged geometry in one operation. The cause of this discrepancy remains open. Use the consistent individual-line B69 method to compare versions.','',
 '## T-149 · Six real street patterns','',
 '[Colour maps at the same scale](work.png) · [South Common and Switchback](yards.png) · [Four local details](four.png) · [Street samples](six.json) · [Map sources](../../../../research/maia/references.md)','',
 'Corsico replaces Marunouchi for Lime Wharf. The larger canal-side yards and few short access roads fit a wharf better than the fine office blocks around the station. The same 1 km square gives the following observations for each real place. Areas are in m² at the 10th, 50th and 90th percentiles. The angle is measured from east, treating perpendicular streets as one grid. Share is the length within 10° of either axis. An end is straight when its largest turn is below 20°. A hook turns between 55° and 125°. Other ends count only in the total.','',
 '| Maia | Real map | Real areas | Angle and share | Straight / hook / total ends | Maia areas |','|---|---|---:|---:|---:|---:|']
 fmt=lambda b:' / '.join(f'{v:,.0f}'for v in b)
 for i in six:
  t=names69[i];r0=sixData[t];m0=q[t]['B70']['window']
  a.append(f"| {t} | {r0['place']} | {fmt(r0['range'])} | {r0['bearing']}° · {r0['share']}% | {r0['straight']} / {r0['hooks']} / {r0['ends']} | {fmt(m0['blockM2'])} |")
 a+=['','For new cuts I used the measured median aspect and the share as the chance of following the local alignment. Bend is 0.096 times the square of the remaining share. The end term is 0.013 times the measured end percentage. The observed fraction of hooks limits bent courts. Lime Wharf skips new terminal cuts during the split. Starting area is the measured median times a design adjustment for existing cuts. In table order the factors are 1.23, 1.14, 1.02, 1.02, 1.15 and 1.10. Large retained sites and earlier roads constrain both tails. The directions rotate to meet Maia’s own roads.',
 '',
 '- **Ink Court** has a closed bindery court and small straight passages. The low end is larger than Yizhong because the routes along the railway leave little depth for more shop passages. Its upper end includes the works enclosure between the rail approaches.',
 '- **Paper Street** curves back to the mill beside the river. The strip between water, mill access and the saved market allowed none of six proposed extra crossings at the required clearance. There are fewer tiny blocks and the market streets break up the larger sites earlier than in Porta Genova.',
 '- **East Weir** has a fork running along the leat. Six short passages divide shop fronts at the wider end. All three area measures fall within one third of Fengyuan.',
 '- **Switchback** has two short terraces downhill from the railway. They turn together before the hill road. All three measures fall within one third of Iidabashi.',
 '- **South Common** keeps the sweep of the 7.49 ha paddock. The connections to Central split the north side more often than the railway yard at Steinbühl. Removing the narrow fan at the collector also left fewer tiny blocks. The median stays low. The comparison now centres on the racecourse at (0.484, −2.360). At the previous centre (0.314, −2.078) the revised plan has 105 blocks at '+fmt(d['beforeSouthWindow']['blockM2'])+' m², compared with 135 and a median of 4,418 m² in round one.',
 '- **Lime Wharf** has paired delivery streets between the quay gates. The large yards for two landings raise the upper end above Corsico. Clear loading fronts take priority over an extra cross street.','',
 'All counts use the exported street plan or the matching final survey. Street and field geometry © OpenStreetMap contributors where indicated on the reference sheets. [Attribution](https://www.openstreetmap.org/copyright).']
 (out70/'changes.md').write_text(chr(10).join(a)+chr(10))
if __name__=='__main__':summary()
