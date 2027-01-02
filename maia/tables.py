from register import *
from plates import keys
import itertools
def report():
 data={c:load(c) for c in windows()}
 def row(*args):return '| '+' | '.join(map(str,args))+' |\n'
 def header(*s):return row(*s)+row(*['---']*len(s))
 def fmt(q):
  if not q:return '—'
  return (f'{q[2]:g}' if q[0]==1 else txt(q,1))+f' ({q[0]})'
 body="""# A kilometre on each side

[Source register](references.md) · [All measurements](windows.json) · [Street and contour plates](../../chunk/shots/maia/B60/)

Numbers give the 10th percentile / median / 90th percentile, followed by sample size. A single value is one object. A dash means unknown or no usable sample, never a typical zero. Interpret fewer than ten observations as examples only. These are purposeful samples. Windows overlap in Seoul. Never pool them as independent estimates of city averages.

## Street patterns

Surfaces use OSM main roads through to unclassified, pedestrian, living and residential streets. Length includes both sides of a divided road. Bridges, tunnels and area ways drop out of the surface statistics. Service drives, farm tracks and paths appear as fine threads on the map. A junction has at least three unique neighbours. Follow degree-two bends to the next junction, retain whole reaches at least 12 m long inside the square. This removes some small splitter fragments and genuine short alleys. A block is a full face of this surface network over 500 m². Dimensions are the short and long sides of its minimum rotated rectangle. No artificial blocks close against the crop.

Widths use only numeric width tags in metres, once per way. These can describe one carriageway. A second measure, front gap, casts paired perpendicular rays at the midpoint of mapped street pieces longer than 15 m. Both sides must hit a mapped footprint between 1 and 40 m away. It includes setbacks and can span an intersection. It cannot supply missing carriageway widths.

"""
 body+=header('ID','Street km','Width m','Front gap m','Junction m','Short block m','Long block m','Block m²')
 for c,q in data.items():body+=row(c,q['roadKm'],*[fmt(q[j]) for j in ['widthM','frontGapM','junctionM','blockShortM','blockLongM','blockM2']])
 body+="""
## Plots, buildings and height

Taiwan roofs are too incomplete to use for coverage or size. Their mapped samples remain in windows.json for the audit only. Front gaps and height tags are observations on that incomplete set.\n\nSite means a mapped institutional, trade, infrastructure or parking polygon wholly in the window, at least 80 m². A footprint is a complete mapped building outline at least 10 m². Annexes and sheds can appear separately. Neither is a legal plot. Cadastral distributions for the individual windows are unknown. Keep the independently documented 200–300 m² Gangnam plot band distinct from the 185 m² median mapped footprint in S1. In the Taipei filing 69 titles share 5,041 m² with 27 buildings, about 73 m² per title on average. In Ginza a consolidated site reaches 9,080 m². All three are linked in the register.

Height and storeys come from their own numeric tags. Never convert floors with a default floor height. Tags favour prominent towers in Seoul. A 10-storey median among the 81 tagged examples at S2 describes a small, biased subset. It cannot establish the height of the untagged lanes. Roof counts and mapped green area in Taiwan are incomplete.

"""
 body+=header('ID','Site m²','Footprint m²','Short m','Long m','Height m','Levels')
 for c,q in data.items():body+=row(c,*[('—' if c[0]=='T' and j.startswith('roof') else fmt(q[j])) for j in ['siteM2','roofM2','roofShortM','roofLongM','heightM','levels']])
 body+="""
## Land in the window

Shares are clipped polygon unions within each class, as percentages of 100 ha. They may overlap. Green includes recreation, wood, grass and cemeteries. Water counts polygons only. Neither establishes public access. Zero means no mapped coverage under the definition. A blank area cannot establish vacancy. Agricultural sizes use whole land-use polygons of 150 m² or more. One may enclose several worked strips. The crop, boundary rights and individual furrow sizes stay unknown unless tagged. Check the object links for the biggest complete programme sites.

"""
 body+=header('ID','Roof %','Green %','Water %','Farm %','Field m²','Use and count','Largest full site m²')
 for c,q in data.items():
  i,t,m,n=q.get('largest',[0,'',0,''])
  body+=row(c,*[('—' if c[0]=='T'and j=='roof'else q[j+'Pct'])for j in ('roof','green','water','field')],fmt(q['fieldM2']),', '.join(f'{n} × {v}'for n,v in q['fieldUse'].items())or '—',f'[{t} {m:,}]({link(i)})' if i else '—')
 body+='\n## What holds each route together\n\n'
 for k in 'JTIDS':
  title,*paras=keys[k]
  body+=f"### {names[k]}\n\n[Whole study](../../chunk/shots/maia/B60/routes/{k}.png) · [Seven zones](../../chunk/shots/maia/B60/zones/{k}.png)\n\n".replace('Seven zones','Six windows' if k=='S' else 'Seven zones')
  body+=' '.join(paras)+'\n\n'
  if k!='S':
   q=json.loads((cache/(k+'.trace')).read_text());l=sh.from_geojson(q['line'])
   body+=f"Connected trace {q['km']:.2f} km. End chord {q['straight_km']:.2f} km. Sampled surface {min(q['elevations'])}–{max(q['elevations'])} m. Furthest network snap {max(q['snaps']):.0f} m. Centre of window to trace in metres, including deliberate side trips, "+', '.join(f"{c} {l.distance(sh.Point(xy(k,x,y))):.0f}" for c,(_,x,y,z) in windows().items() if c[0]==k)+'.\n\n'
 body+="""
No route was replaced. The Taiwan dogleg reveals two different ways to leave a city. Japan tests a wet agricultural pocket amid development. Italy tests a crossing beyond canals. Germany tests a long rural interval with more than one service town. Selecting only the most rural part of each would hide the suburban approaches.

Road traces connect ordered waypoints on the largest connected OSM component. Bidirectional weighted length prefers primary roads, then trunk, secondary, tertiary and local streets. Motorways cost more so the study sees street changes. Shared coordinate vertices connect. No repeated segment is allowed outside the deliberate 864 m return from Fengyuan. No turn restrictions or schedules were applied. Samples along the traces read Terrarium elevation, including the land above tunnels. These are approximate surface profiles, unsuitable for grades at crossings. Thin lines, incomplete tags and GIS boundaries must be rechecked before detailed design.
"""
 (notes/'measurements.md').write_text(body)
 (notes/'windows.json').write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
if __name__=='__main__':report()
