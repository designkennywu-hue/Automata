"""Prepare the plate of observations and the readable register of acquisitions."""
from audit62 import *
def chart(z):
 w=2990;h=1610;d=680
 s=header(w,'10     /     CHECK THE EDGE','How far does the next street reach?','Red dots mark a zero reading. Dark lines run through the first stretch of suburb. Sampling restarts on each separate edge. All frames span 12 km.')
 cmap=[('suburb','#b47750'),('fields','#dabb6c'),('woods','#5b895a'),('park','#94b678'),('water',wet),('hill','#796b4f'),('transport','#554060'),('other','#c5c7c2'),('unclassified','#c5c7c2')]
 s+=legend62(54,234,[('Lower cover',cmap[0][1]),('Fields',cmap[1][1]),('Woods',cmap[2][1]),('Park',cmap[3][1]),('Water',wet),('Hill',cmap[5][1]),('Rail / highway',cmap[6][1]),('Other or unknown','#c5c7c2')],354,23)
 for j,(k,r,n)in enumerate([('C',oldmap(),'C   /   8 km inside frame'),('B62',finalmap(),'Branch lines'),('I',neighbourhoods('I'),'Vigevano'),('D',neighbourhoods('D'),'Nuremberg')]):
  row=z[k];x=54+728*j;y=326
  s+=label(x,y-21,n,30,pine if j==1 else ink,1)
  f=Frame(x,y,d,d,0,0,12)
  g=box(x,y,d,d,mist)
  if k=='C':g=box(x,y,d,d,'#dcded8')+f.geom(B(-4,-4,4,4),mist)
  g+=f.geom(r['built'],'#dcbfa5')+f.geom(r['dense'],'#809396')+f.geom(r['water'],'#91c6d1')
  for a,b,u,v,l in row['samples_xy_nxny_metres']:
   if l==0:g+=circle(*f.pos(a,b),2,clay,'none')
   else:g+=stroke(*f.pos(a,b),*f.pos(a+l*u/1000,b+l*v/1000),ink,1.28)
  s+=f.border(g)+bar(x+22,y+d-24,'2 km',d/6)
  left=x
  for name,c in cmap:
   l=(row['contact'].get(name,0)+ (sum(v for n,v in row['contact'].items()if n not in dict(cmap))if name=='other' else 0))*d/100;s+=box(left,1040,l,35,c);left+=l
  field=row['contact'].get('fields',0)+row['contact'].get('woods',0)
  s+=label(x,1119,f"{row['contact']['suburb']:.1f}% lower cover    /    {field:.1f}% fields or woods",25,ink,1)
  for i,t in enumerate([f"{row['n']:,} readings   ·   {row['zero']}% at zero",f"Where present     {'   /   '.join(map(str,row['positive_p10_p50_p90_m']))} m",f"Longest {row['depth_m'][-1]:,} m   ·   variation {row['positive_cv']:.2f}",f"{row['patches']} patches   ·   biggest holds {row['largest_pct']}%",f"Counts by area     {'   /   '.join(map(str,row['area_bins_under_005_025_1_over']))}"]):
   s+=label(x,1172+i*48,t,25,mut)
 s+=label(54,1436,'Readings every 200 m. Positive depths show the 10th, 50th and 90th percentiles. Variation is standard deviation divided by mean.',23,ink,1)
 s+=label(54,1482,'Patch groups start at 1, 5, 25 and 100 hectares. Mapped fields and woods are a lower bound in both real samples. Grey includes unknowns.',23,ink)
 render(out/'depth.png',w,h,s+credit(w,h,'Plan and real cover use different evidence. See the methods before interpreting the differences.'))
def ledger(r):
 li=['# What occupied each piece of land?','','[Region](../../chunk/shots/maia/B62/region.png) · [Five periods](../../chunk/shots/maia/B62/growth.png) · [Twenty street patterns](../../chunk/shots/maia/B62/districts.png) · [Drawing sources](references.md)','','Period 1 covers tolls and early mills, 2 the bridge market, 3 the station and freight line, 4 infill and 5 the bypass, rail cut and financial centre. A phase marks the origin of a parcel group. Buildings can change afterwards. Eleven of twenty city districts mix uses or ages.','','Each row records the surviving area after later cuts. Edge lengths are approximate. The last column identifies the leading constraints within 4 m on 10 m samples. An existing bank, grade, public site or transport corridor takes precedence over a coincident original parcel. A purchase can have several fragments. See the compressed plan for the exact holding numbers and surviving shapes.','','| Group | Period | Place | ha | Street pattern | Why here | Edges by length |','|---|---:|---|---:|---|---|---|']
 names=['water','rail','highway','hill','park','site','wall','holdings']
 tree=sh.STRtree([quay.boundary,tracks.boundary,cut.boundary,base()['steep'].boundary,park.boundary,sh.union_all(sh.boundary(list(sites.values()))),wall.boundary,*sh.boundary(base()['plots'])])
 for i,(t,a)in enumerate(zip(r['record']+[dict(name='Gate market',group='rural',phase=1,km2=wall.area,reason='Two roads meet at the pass above the mill stream')],r['ds']+r['es']+r['vs']+[wall])):
  if a.is_empty:continue
  p,v,w=sample(a,.01);pts=sh.points(p);near=tree.nearest(pts);ok=sh.distance(pts,tree.geometries[near])<.004
  counts=np.bincount(np.minimum(near[ok],7),weights=w[ok],minlength=8)
  edge=', '.join(f'{names[j]} {counts[j]/w.sum():.0%}'for j in np.argsort(-counts)if counts[j]/w.sum()>=.015)
  n=t['name'];group=t['group']
  pat=families[i]+(' · mixed'if book[i][3]else '')if i<20 else ('wall lanes'if a is wall else 'local lanes')
  li.append(f"| {group} | {t['phase']} | {n} | {a.area*100:.2f} | {pat} | {t['reason']} | {edge} |")
 (notes/'holdings62.md').write_text('\n'.join(li)+'\n')
def sheet():
 w=2360;h=3010
 s=header(w,'B62     /     INDEX','Castle Junction    /    Branch lines','Kenny’s redraw after review    •    12 km square    /    Private 2D study    /    Open individual plates for details.')
 for i,(n,t) in enumerate([('beside','C, redraw and Vigevano'),('region','Regional plan'),('growth','Five periods'),('edges','Fort, goods yard and gate'),('sketches','Three trials, three real maps'),('blind','Find the proposal'),('districts','Twenty pieces'),('depth','Test the edge'),('access','Ten exits and one stack'),('exchange','Exchange and river'),('trial','First forest trials'),('mill-valley','Mill valley'),('north-pass','North pass'),('exchange-bank','What replaced the crop strips')]):
  x=54+i%2*1143;y=222+i//2*384
  thumb=cache/('thumb62'+n+'.png');run(['sips','-Z','980',str(out/(n+'.png')),'--out',str(thumb)],check=True,capture_output=True)
  s+=box(x,y,1102,319,'#eae8de')+embed(thumb,x+6,y+7,1090,305)+label(x,y+350,t,23,ink,1)+label(x+1102,y+350,n+'.png',19,pine,1,'end')
 p=cache/'sheet62.png'
 render(p,w,h,s+credit(w,h,'Source register, limitations and exact probes in the research handoff.'))
 run(['sips','-s','format','jpeg','-s','formatOptions','91',str(p),'--out',str(out/'sheet.jpg')],check=True)
if __name__=='__main__':
 z=json.loads((out/'audit.json').read_text())['samples']
 chart(z);ledger(finalmap());sheet()

