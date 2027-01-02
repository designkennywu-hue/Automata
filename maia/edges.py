from cuts import *
# Distances on the section run from A. These are different kinds of edge, not generic rights of way.
reads=[
(373,459,'Tower fronts to rear lanes, north and south','Tagged tall fronts run 86 m north and 117 m south. The 102 m gap includes setbacks. Behind the towers lane heights are unknown.','Keep the main crossing. Turn the service lane behind the podium and leave a public cut through it.'),
(395,512,'Outer street axes of Piazza XXIV Maggio','Tram, gate and converging roads fill the change. Side streets arrive at different positions on the square.','Bring the old radial through the gate on foot. Route traffic and trams around the island.'),
(613,808,'First square edge to far rail boundary','The arch opens into a planted square. Heisterstraße gathers the little streets before ten track crossings on the cut.','Let one collector cross the railway. End the rows at a green court, with a walk through the arch.'),
(410,668,'Largo dei Gelsomini to Via Emanuele Odazio','A planted junction gives way to shared gardens and long apartment rows. Short addresses turn into deep common plots.','Carry the avenue past the green. Stop side drives at the court and continue the footpaths.'),
(536,1100,'Last intersected roof to drainage channel','Farm buildings thin out beyond Seeweg. Crops continue towards the ditch. The next cross road lies beyond it.','Keep an access track on the ditch. Stop residential paving at the last entrance.'),
(474,660,'Last industrial roof to uninterrupted field','The canal road feeds a works district. A verge, a scrap of field and a bent main road separate yards from long fields.','Keep the truck road and the watercourse. Let a farm entrance take over from the last loading court.'),
(600,955,'Last crop sample to the abbey footprint','Farmyard and water channels give way to grass and trees below the abbey. The public square sits on the upper side.','Bring a field path up to the outer court. Put the through road behind it. Keep the working gate separate.'),
(1208,1456,'Final field edge to Ulmer Straße','A second field survives past the first houses. Then come a cemetery and planted ground before the approach to the gate.','Let an old road collect farm tracks, brush the cemetery and narrow at the gate. Keep the bypass outside.'),
(433,800,'Last building to first water on the cut','Olympic-daero occupies the upper bank. Parking and a park reach the lower water edge. The bridge crosses both.','Make the route down as visible as the bridge. Connect the underpass to the bank path in both directions.'),
(404,471,'Opposite fronts across the canal','The road follows the canal opposite the towpath. Water occupies about 18 m here. The next streets turn along it.','Keep the towpath unbroken. Aim a short street at a bridge and bring shops to its head.'),
(484,643,'End of roof line to Vestnertorgraben','Lanes narrow uphill. Gardens and wall land replace houses above the last short fronts. Traffic circles outside.','End the climbing lane at a terrace. Give wheels a contour route round the side.'),
(419,527,'Sopa-ro to continuous woodland','A strip of education land fits between the curving road and forest. The gridded approach breaks into hillside paths.','Keep the contour road. Let the public path pass a campus entrance before entering trees.'),
(380,705,'Station forecourt to Hinterm Bahnhof','Old streets feed a tram forecourt. The station and rail reserve intervene before a different street pattern begins.','Carry a public passage all the way through. Keep the service road on the back of the station.'),
(489,601,'Former station strip and parking','The old footbridge photo shows the previous tracks. The cut now crosses railway land and parking, with trams outside.','Retain the long narrow reserve as a crossing problem. Use the bridge as a precedent, not evidence of live trains.'),
(318,659,'Commercial roof to apartment front','The N4 passes under Otto-Brenner-Brücke. Ramps and a tram stop intervene before the flats. Photo at the city end, facing the square.','Bring the collector over the trunk road. Stop shop drives before the ramps. Keep a crossing to the tram.') ]
def get(j):return json.loads((cache/f'e{j}.json').read_text())
def register():
 lines=[];data=[];md=['# Fifteen crossings of an edge','', 'Read from A to B on the red line. Each bracket names the two anchors used to measure that particular transition. These are lengths along the cut, not prescribed road widths. Photo dots are approximate Commons coordinates. The picture can look along or across the cut. Capture date and present access are unknown unless given by the source.','', 'The small lower profiles use a common horizontal scale within each panel. Heights are relative to the lowest terrain sample in that cut. Dotted profiles use AWS Terrain Tiles z12. At roughly 25–35 m resolution, the samples show the landform and can include buildings and trees. They cannot prove a ramp slope or bridge clearance. An unmeasured roof is a pale symbol. A numeric height tag is plotted to scale. Width of the coloured bands comes from intersecting the plan with the line, except street and track axes which are ticks.','', 'WorldCover 2021 v200 provides a second, older observation along the four rural cuts. Classes 40 and 50 show likely crops and built cover at 10 m intervals. Tree cover, grass, bare soil and water are separate from cropland. Cell boundaries are uncertain by at least a sample. [ESA WorldCover consortium](https://esa-worldcover.org/en/data-access) • CC BY 4.0. Crops cannot identify land ownership or crop variety.','', 'The railway comparison includes two live examples, the Werderau reserve in E03 and Nuremberg Hbf in E13, and a third, former station in E14. The photos are private study copies. Follow their links for dates, credits and licences.','']
 for j,(c,r) in enumerate(zip(cuts,reads)):
  id,k,n,x,y,L,t=c;lo,hi,title,why,change=r;q=get(j);tag=f'E{j+1:02}';p=photo(id)
  url=p['link'].replace('(','%28').replace(')','%29');f=axis(c);ends=[ll(k,*u)for u in f.coords]
  assert (cache/'photos'/(id+'.jpg')).exists()
  assert 0<=lo<hi<L
  assert all(abs(v-w)<1.15 for v in [lo,hi] if not(j==6 and v==600) for w in [min([a[vv]for n1 in q if n1!='height' for a in q[n1] for vv in ['s','e']],key=lambda b:abs(b-v))]),j
  size='86 m north and 117 m south' if j==0 else f'{hi-lo} m'
  lines.append(f'| {tag} · {n} | [Map]({uri(x,y)}) · [Street photograph]({url}) | {size} • {title} | {topics[j//2]} | {change} |')
  md+=['### '+tag+' · '+n,'',f'[Pair of sections](../../chunk/shots/maia/B60/edges/{1+j//2}.png) · [Photograph and author]({url}) · [Map]({uri(x,y)})','',f'**{size}** from {lo} to {hi} m along a {L} m cut. {title}. {why} {change}','']
  if j==0:md+=['The south bracket runs from 561.3 to 678.6 m, 117.3 m deep. The first spans 373.0–459.0 m. The brackets span the outer tagged buildings including the gaps. They do not prove the exact end of tall buildings. [Southern end](https://www.openstreetmap.org/way/561457386).','']
  if j==12:md+=['The Commons location falls on rail tracks. Camera position unknown. The photograph shows the station entrance and no dot is drawn.','']
  q['rawHeights']=q.pop('height')
  if 4<=j<=7:
   q['cover']=json.loads((cache/f'crop{j}.json').read_text())
   lines.append(f"| {tag} · ground cover | [WorldCover tile]({q['cover']['url']}) | {q['cover']['codes'].count(40)*10} m classified as crops across the entire cut | Rural strip | Keep the ditch and working plot distinct |")
  if j==12:p={**p,'x':None,'y':None}
  data.append(dict(id=tag,title=n,ends=ends,photo=p,band=[lo,hi,title],measures=q))
  anchor=[]
  for nm in ['main','street','rail','field','site','water','green','roof','flow']:
   for a in q[nm]:
    if a['e']<lo-2 or a['s']>hi+2:continue
    tag2=a['name'] or a['use']
    if nm=='rail' and any('rail •' in r for r in anchor):continue
    anchor.append(f"[{nm} • {tag2} at {a['s']:.0f}"+(f"–{a['e']:.0f}" if a['e']>a['s'] else '')+f" m]({link(a['osm'])})")
  md+=[' · '.join(anchor[:12]),'']
 (cache/'extra-edges.md').write_text('\n'.join(lines)+'\n')
 (notes/'sections.md').write_text('\n'.join(md).rstrip()+'\n')
 (cache/'section-evidence.json').write_text(json.dumps(data,ensure_ascii=False))
 ref()
def panel(a,j,x,y):
 id,k,n,lon,lat,L,t=cuts[j];lo,hi,title,why,change=reads[j];p=photo(id);q=get(j)
 s=label(x,y+26,f'E{j+1:02}   /   '+n,29,ink,1)
 x0,y0=xy(k,lon,lat);f=Frame(x,y+55,628,564,x0,y0,L*1.21)
 s+=f.map(a);line=axis(cuts[j]);P=f.pos(*xy(k,p['x'],p['y']))
 assert x<=P[0]<=x+628 and y+55<=P[1]<=y+619
 s+=f.geom(line,'none',snow,6)+f.geom(line,'none',red,3.6)
 for i,m in enumerate(line.coords):s+=badge(*f.pos(*m),'AB'[i],15)
 if j!=12:s+=circle(*P,9,'#f7cb4e',ink,3)
 s+=bar(x+18,y+595,'200 m',200*f.p)
 X=x+662
 s+=box(X,y+55,440,300,pale)+embed(cache/'photos'/(id+'.jpg'),X,y+55,440,300)
 s+=label(X,y+386,('86 / 117 m' if j==0 else str(hi-lo)+' m'),32,red,1)+label(X+432,y+385,'EDGE ALONG A–B',16,mut,1,'end')
 s+=paragraph(X,y+420,title,39,20,25,ink)+paragraph(X,y+488,why,43,19,24,mut)
 s+=stroke(x,y+647,x+1102,y+647,'#abbcb8')
 # Long section with measured heights, an explicit unknown symbol and the cross-cut land strips.
 g=np.array(q['height']);zmin=min(g);zmax=max(g)
 H=max([r['h'] or 0 for r in q['roof']]+[12]);base=y+972;sy=min(3.6,223/(zmax-zmin+H))
 x1=x+16;scale=1068/L
 def Xat(m):return x1+scale*m
 def Yat(m):return base-(np.interp(m,np.linspace(0,L,len(g)),g)-zmin)*sy
 s+=label(x,y+683,f'Surface   {zmin:.0f}–{zmax:.0f} m     /     vertical scale ×{sy/scale:.1f}     /     section length {L:,} m',19,mut,1)
 s+=box(Xat(lo),y+725,(hi-lo)*scale,base-y-725,'#fae2d6')+stroke(Xat(lo),y+725,Xat(hi),y+725,red,3)
 for m in [lo,hi]:s+=stroke(Xat(m),y+718,Xat(m),y+732,red,2)
 s+=label((Xat(lo)+Xat(hi))/2,y+715,str(hi-lo)+' m',17,red,1,'middle')
 if j==0:
  s+=box(Xat(561.3),y+725,117.3*scale,base-y-725,'#fae2d6')+stroke(Xat(561.3),y+725,Xat(678.6),y+725,red,3)+label(Xat(620),y+715,'117 m',17,red,1,'middle')
 if j==12:s+=label(X,y+626,'Camera location unknown',18,red,1)
 curve=points([(Xat(m),Yat(m))for m in np.linspace(0,L,len(g))])
 s+=path(curve+f'L{Xat(L)} {base}H{x1}Z','#d4e1ce')+path(curve,'none',teal,2,'stroke-dasharray="4 4"')
 for r in q['roof']:
  m=(r['s']+r['e'])/2;h=sy*r['h'] if r['h'] else 13
  s+=box(Xat(r['s']),Yat(m)-h,max(1,(r['e']-r['s'])*scale),h,ink if r['h'] else '#92a6ae')
 for lane,clr in [('field',field),('green',leaf),('site','#dda582'),('water','#60adc4'),('flow','#60adc4'),('path','#948776'),('street',charcoal),('main',red),('rail',rail)]:
  for r in q[lane]:
   s+=box(Xat(r['s']),base+3 if r['s']!=r['e'] else base-9,max(2 if lane!='path' else 1,(r['e']-r['s'])*scale),16 if r['s']!=r['e'] else 28,clr)
 s+=stroke(x1,base,Xat(L),base,ink)
 if 4<=j<=7:
  for m,v in enumerate(json.loads((cache/f'crop{j}.json').read_text())['codes']):
   s+=box(Xat(m*10),base+25,10*scale+.2,11,{40:'#e2b546',50:charcoal,10:'#7fab79',30:'#c2d5a9'}.get(v,sky))
 for m in range(5):s+=label(Xat(L*m/4),base+62,('A    0' if m==0 else f'{L} m    B' if m==4 else f'{m*L/4:.0f}'),17,mut,0,'middle' if 0<m<4 else 'start' if m==0 else 'end')
 s+=label(x,y+1093,'DRAWING RULE',17,teal,1)+paragraph(x,y+1133,change,85,23,29)
 return s
def draw():
 for i,t in enumerate(topics):
  W=2380;H=1510
  s=head(W,t,'Red line shows the section. Gold dot locates the photograph. North is up. Each bracket measures the particular change between the named features.',f'EDGES   /   0{i+1}')
  for j in ([0]if i==7 else [0,1]):
   m=i*2+j;k=cuts[m][1];a=Atlas(k);s+=panel(a,m,54+j*1167,204);del a
  if i==7:
   s+=label(1240,240,'Four street widths',33,ink,1)+label(1240,286,'Metres across the road. The lower two are mapped surface tags.',22,mut)
   for z,(name,val,why) in enumerate([('Teheran-ro    /    city avenue',50,'The 102 m opening between buildings includes the setbacks.'),('Seolleung-ro    /    district main',25,'Nonhyeon-ro is a wider district example at 35 m.'),('Kleingründlacher Straße    /    collector',6,'Two sections measure 5 and 6 m. Allow separate walking space.'),('Buch fields    /    asphalt track',3,'A neighbouring dirt access measures 2 m.')]):
    Y=390+226*z
    s+=label(1240,Y,name,27,teal,1)+box(1240,Y+30,val*18,36,'#bbd4cb')+label(1254+val*18,Y+58,str(val)+' m',23,ink,1)+label(1240,Y+113,why,22,mut)
   s+=label(1240,1320,'Sources and width conventions in rules.md and references.md',20,teal)
  s+=legend(50,1419)+label(1198,1419,('Lower strip   /   ESA WorldCover 2021    •    gold crops    •    dark built    •    green vegetation' if i in [2,3] else 'Roof symbols   /   dark measured height    •    pale unknown height    •    road and rail ticks'),18,mut)
  s+=credit(W,H,'Terrarium relief   /   photographs via Wikimedia Commons   •   credits and links in sections.md')
  render(shots/'edges'/f'{i+1}.png',W,H,s)
if __name__=='__main__':register();draw()
