"""Compare plan records with the survey. No geometry or positions are changed in the project."""
from ink import *
keys=[('city','City','J2',2.34,'Keep the night market and the small shop courts. Iidabashi splits the land more often. Break up the two long northern blocks before placing doors.'),
 ('monument','Monument','S1',7,'Keep the square, Exchange and a route to the river. The back streets of Gangnam carry small sites behind the office front. Leave out the repeated outer roofs.'),
 ('town','Town','J3',.31,'Keep the climb from market to garden. Continue one working street past town. Itabashi has many more narrow cross streets and deeper runs of small workshops.'),
 ('oldtown','Old Town','D7',.30,'Keep the gate, climb and trades. Give the old road a market to reach. Compare how the streets of Nördlingen narrow inside the gates and spread outside.')]
def flip(p):return [(x,6800-z)for x,z in p]
def data(k):
 q=json.loads((cache/(k+'.flat')).read_text())
 rows=np.asarray(q.get('plots') or q['raw'])
 if k=='oldtown':rows=rows[np.hypot(rows[:,0],rows[:,1]-6800)<600]
 pts=np.array(flip(rows[:,:2]))
 hull=sh.MultiPoint(pts).convex_hull
 return q,rows,hull
def rects(rows):
 x,z,t,w,d=rows.T
 c=np.cos(t);s=np.sin(t)
 return sh.polygons(np.stack([np.stack([x+i*c*w+j*s*d,6800-z+i*s*w-j*c*d],axis=1)for i,j in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]],axis=1))
def plan(f,q,hull,rect,small):
 k=q['id'];s=box(f.x,f.y,f.w,f.h,snow)
 for poly in q['map'].get('water',[]):s+=f.geom(sh.Polygon(flip(poly)),sky)
 for r in q['map']['lines']:
  p=sh.LineString(flip(r['p']))
  if not sh.intersects(sh.box(*f.b),p):continue
  s+=f.geom(p,'none',rail if r.get('rail') else '#e0cfb9' if r['w']>=20 else '#c8d4cf',max(1,f.p*r['w']))
 R=rect[sh.intersects(rect,sh.box(*f.b))]
 s+=f.geom(sh.union_all(R),charcoal,snow,.35 if small else .1)
 if not small:
  s+=f.geom(hull,'none',red,2.4)+f.geom(sh.box(-500,-500,500,500),'none',teal,2,'stroke-dasharray="7 4"')
  if k=='monument':s+=f.geom(sh.box(-590,-420,590,670),'none',red,2,'stroke-dasharray="4 4"')
 for x,z,t in q['sites']:
  X,Y=f.pos(x,6800-z)
  s+=circle(X,Y,4.1 if small else 2.8,red,yellow,1.15)
 return f.border(s)
def analyse():
 md=['# What fits from seed 8','', 'The [offline export](../../../maia/footprints.mjs) takes existing plan records. The [measurement](../../../maia/stock.py) draws a convex outline around the centres of registered footprints in City and Monument, and around selected structural rectangles in Town and Old Town. The ink on both seed panels uses the filtered structural rectangles with centres within 6 m of this hull. City and Monument area and size statistics use their registered plots because far scenery also contains structural boxes. The area **includes gaps and streets**. Counts are records, never unique building counts. The 1 km panels are centred on (0, 6800) with decreasing z at the top. Each full outline has its own scale bar. Red dots locate registered interiors and may coincide.','', 'The structural audit keeps static non-tenant boxes on structural materials, at least 4 m on both plan axes, at most 165 m and at least 3 m high. Stacked boxes can share a centre. Three remote Old Town records beyond 600 m would enlarge its outline to 1.038 km². The other three maps use every eligible record of their chosen kind. Whole-map spans measure centre to centre. Roof dimensions below are rectangular plan proxies. Town waterways absent from its exported map are unknown.','', '| Existing map | Records | Span m | Hull km² | Brief km² | Difference | Short side p10 / 50 / 90 m | Long side m | Interior count |','|---|---:|---|---:|---:|---:|---|---|---:|']
 for i,(k,name,c,target,note) in enumerate(keys):
  q,rows,hull=data(k)
  raw=np.asarray(q['raw'])
  r=rects(raw[sh.intersects_xy(hull.buffer(6),raw[:,0],6800-raw[:,1])])
  left,bottom,right,top=hull.bounds
  w=right-left;h=top-bottom;area=hull.area/1e6
  def pct(v):return ' / '.join(f'{l:.1f}' for l in np.percentile(v,[10,50,90]))
  short,long=np.sort(rows[:,3:5],axis=1).T
  md.append(f"| [{name}](../../chunk/shots/maia/B60/stock/{k}.png) | {len(rows)} | {w:.0f} × {h:.0f} | {area:.4f} | {target:.2f} | {100*(area/target-1):+.1f}% | {pct(short)} | {pct(long)} | {len(q['sites'])} |")
  a=Atlas(c[0]);n,lon,lat,_=windows()[c];other=load(c)
  W,H=2340,1330
  s=head(W,name+'   /   '+n,'Two 1 × 1 km windows. Same scale, with a separate overview on the right. Red dots mark interiors in the seed plan.','EXISTING STOCK   /   0'+str(i+1))
  for X,t in [(46,'01    '+name+'   /   seed 8'),(926,'02    '+c+'   /   '+n),(1806,'03    Full outline')]:s+=label(X,230,t,28,ink,1)
  f=Frame(46,264,840,840,0,0,1000)
  g=Frame(926,264,840,840,*xy(c[0],lon,lat),1000)
  span=max(1200,math.ceil(max(w,h)*1.13/100)*100)
  o=Frame(1806,264,480,480,(left+right)/2,(top+bottom)/2,span)
  s+=plan(f,q,hull,r,True)+g.map(a)+plan(o,q,hull,r,False)
  for F in [f,g,o]:s+=bar(F.x+22,F.y+F.h-22,'200 m' if F!=o else '500 m',F.p*(200 if F!=o else 500))
  s+=label(1806,799,f'{area:.3f} km²',40,red,1)+label(1806,842,f'{w:.0f} × {h:.0f} m   /   {len(rows):,} records',23,ink,1)
  s+=label(1806,887,'Red outline   •   centre hull',21,mut)+label(1806,919,'Green dashes   •   detail window',21,teal)
  if k=='monument':s+=label(1806,951,'Red dashes   •   1.286 km² core',21,red)
  s+=paragraph(1806,1004,note,42,22,29)
  s+=label(46,1156,'Short side in metres    '+pct(short),25,ink,1)+label(46,1200,'10th, 50th and 90th percentiles across the full plan',21,mut)
  s+=label(926,1156,f"{other['roadKm']} km of street axes in this square",25,ink,1)+label(926,1200,'Footprint gaps may reflect missing map data',21,mut)+credit(W,H,'Seed 8   /   data and limits in stock.md')
  render(shots/'stock'/(k+'.png'),W,H,s)
  del a
 md+=['','The measured City multiplied by five gives 11.74 km². The brief’s 11.7 km² is a good target. Monument’s footprint centres span less than the stated 3.55 km across. The measured area still agrees within 10%. Its core grid spans 1180 × 1090 m, or 1.286 km². A financial district of 1.5–2 km² leaves 0.214–0.714 km² beyond that grid for the bank and approaches. Count that total once within the dense area. Its far terminal can move along the water.','', 'See the [selection and reasons](keep.md) for the pieces to carry over.']
 (notes/'stock.md').write_text('\n'.join(md)+'\n')
if __name__=='__main__':analyse()
