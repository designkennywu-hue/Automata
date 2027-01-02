"""Private study index and title records. Keep the original B62 sheets separate."""
from plates68 import *
def ledger(r,q):
 def bounds(g):
  x=pieces(g)
  m=sh.area(x)*1e6;m=m[m>=500]
  return quant(m)
 v=json.loads((out/'audit.json').read_text())
 field=bounds(q['agri'])
 print('fields',field)
 line=['# Branch lines • the new survey','','[Plan](../../chunk/shots/maia/B68/region.png) · [Sources](references.md) · [Tests](tests68.md) · [Forest boundary file](forest68.csv)','','Each group below names a claim from the same five periods as B62. Numbers identify claims in the compressed plan in order, starting at 1. Holdings within the plan use zero-based indexing. Some purchases face earlier claims or cuts that leave no usable ground. The six existing large sites take priority. A surviving area is measured after all cuts. The original farms, byways, main routes, sites and slopes determine which survey divisions are useful.','','| ID | Class | Period | Place | ha | Reason |','|---:|---|---:|---|---:|---|']
 for j,a in enumerate(r['record']):line.append('| {} | {} | {} | {} | {:.2f} | {} |'.format(j+1,a['group'],a['phase'],a['name'],a['km2']*100,a['reason']))
 line+=['','## The places between claims','',f'The {field[0]:,} remaining field pieces of at least 500 m² have areas of {field[1]:,.0f}, {field[2]:,.0f} and {field[3]:,.0f} m² at the 10th, 50th and 90th percentiles. The orchard, garden, service yard and other designations are proposed uses. Earlier B62 limits for open areas have been superseded.','','| Place | Use | ha | Why it stays open |','|---|---|---:|---|']
 for n,k,t,g in q['land']:line.append(f'| {n} | {k} | {100*g.area:.2f} | {t} |')
 line+=['','## Where the trees stop','','[Every continuous run](forest68.csv) is indexed by woodland polygon and ring, exterior first. Follow the ring in the saved geometry from its first coordinate. Distances along the ring are metres. Coordinates are local kilometres. A sample every 10 m takes the closest applicable cut first, then grazing, gully, steep ground, damp margin or hillside. The last sample on each ring may be shorter. Shared edges get one reason, so a road through pasture counts as a road. Exclude the square frame from comparisons. A source for tracing the drawing does not independently prove the edge looks right.','','| Cause | km |','|---|---:|']
 for n,m in v['forest_km'].items():line.append(f'| {n} | {m:.2f} |')
 line+=['','The trial meadows lie on the two sides of Mill valley. Additional clearances follow surveyed heads of fields, stop at steep ground and stay back 40 m from water. The following figures give the part of the drawn clearance line touching trees, measured within 2 m. The ledger also includes the side where clearance stops at a bank or slope.','','| Holding | km beside forest |','|---|---:|']
 buf=r['wood'].boundary.buffer(.002)
 for n,t in cuts68.items():line.append(f'| {n} | {polygon(t).boundary.intersection(buf).length:.2f} |')
 (notes/'survey68.md').write_text('\n'.join(line)+'\n')
def sheet(r):
 w=2480;d=1164;h=3444
 s=header(w,'B68    /    REVIEW','Branch lines     /     The revised region','The same land before and after, north up. Open the plans below at full size for the three district studies and source details.')
 for j,m in enumerate([finalmap(),r]):
  x=54+1206*j;f=Frame(x,267,d,d,0,0,12)
  s+=label(x,243,['B62   /   Before','B68   /   Proposal'][j],30,ink,1)+simple(f,m)+ruler(f,1000)
 for i,(n,t)in enumerate([('trial','Three local trials'),('region','Full plan'),('movement','Built land gained and lost'),('city-edge','Fields and city'),('forest','Clearings and grazing'),('checks','Measurements'),('glasshouse','16    Glasshouse'),('spindle','18    Spindle'),('east-halt','20    East Halt')]):
  x=54+i%3*804;y=1494+i//3*625
  thumb=cache/('thumb68'+n+'.png')
  run(['sips','-Z','940',str(out/(n+'.png')),'--out',str(thumb)],check=True,capture_output=True)
  s+=box(x,y,764,527,pale)+embed(thumb,x+7,y+7,750,513)+label(x,y+570,t,24,ink,1)+label(x+759,y+570,n+'.png',19,pine,1,'end')
 fn=cache/'sheet68.png'
 render(fn,w,h,s+credit(w,h,'B68   /   2D only. Original photo sources and maps in the research register.'))
 run(['sips','-s','format','jpeg','-s','formatOptions','92',str(fn),'--out',str(out/'sheet.jpg')],check=True)
if __name__=='__main__':
 r,q=current();ledger(r,q);sheet(r)

