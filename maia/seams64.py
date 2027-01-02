from joints64 import *
def maps(f):
 x=box(f.x,f.y,f.w,f.h,'#eee8d8')
 for g,col in [(p.wood,'#90ae8d'),(p.sub,'#d9b18d'),(p.dense,'#adbfba'),(p.rural,'#ce9870'),(p.water,'#84bfd1'),(p.wall,'#cca385')]:
  x+=f.geom(pick(sh.get_parts(g),f),col)
 x+=f.geom(pick(p.farm,f),'#f5e3b6','#c1ac7f',.51)+f.geom(v[tree.query(B(*f.b))],'#fbf7df','#a8a594',.49)
 for col,k in [(ink,'local'),('#546269','lane'),(teal,'collector'),('#bd692e','avenue'),(red,'motor'),(red,'ramp')]:
  x+=line(f,pick(p.net[k],f),max(.78,min(7,{'local':5,'lane':3,'collector':9,'avenue':13,'motor':15,'ramp':6}[k]*f.p/1000)),col)
 return x+line(f,pick(p.rail,f),2.8,rail)
def seams():
 rows=[];bounds=[g.boundary for g in p.units];tracks=sh.union_all(p.rail);hw=sh.union_all(p.net['motor']);ftree=sh.STRtree(p.farm)
 for i,b in enumerate(bounds):
  if b.is_empty:continue
  outside=b
  for j,h in enumerate(bounds):
   if i==j or b.disjoint(h):continue
   g=b.intersection(h)
   if g.length<1e-7:continue
   outside=outside.difference(g)
   if j<i:continue
   rows.append((i,j,g))
  if outside.length>1e-6:rows.append((i,-1,outside))
 choices={'track':('39.10','Side paths climb to a bridge or drop to a concourse. Keep the mouths open.'),'arterial':('53.0','Use a refuge, then a broad corner with a second shop door.'),'canal':('4.6','Step the gardens to a towpath, keeping the bridgehead clear.'),'yard':('39.1','Turn short workshops to face the older street. Enter the yard through a gate.'),'wood':('7.4','A common path runs back to the last lane. Keep a strip clear of timber.'),'field':('20.7','Back the last gardens onto a ditch with culverts at gated farm entries.'),'motor':('53.6','Hold the frontage on a parallel street, then cross at the available bridge.'),'wall':('14.0','Keep a wall walk between the gate and orchard. Vehicles use the gate streets.')}
 data=[]
 for i,j,g in rows:
  d=sh.get_parts(g);v0=max(d,key=lambda h:h.length);u=pt(v0.interpolate(.5,normalized=True));x,y=u
  ids=p.stree.query(g,predicate='intersects');q=np.array([P(u).distance(o)for o in [p.water,tracks,hw,p.wood]])
  kind='wall'if i==112 else ['canal','track','motor','wood'][q.argmin()]if min(q)<.065 else 'arterial'if min(ids,default=51)<10 and j>=0 else 'field'if j<0 else 'yard'
  runs=[]
  for t in np.linspace(0,g.length,max(2,int(np.ceil(g.length/.07))+1)):
   o=g.interpolate(t);dist=[o.distance(vv)for vv in [p.water,tracks,hw,p.wood]]
   mode='wall'if i==112 else ['canal','track','motor','wood'][int(np.argmin(dist))] if min(dist)<.087 else 'field'if j<0 and p.farm[ftree.nearest(o)].distance(o)<.1 else 'arterial' if min(p.st[:10],key=lambda h:o.distance(h)).distance(o)<.04 else 'yard'
   runs.append([round(t*1000),mode,*pt(o)])
  if j<0:
   kind=next((q for q in ['wall','motor','track','canal','wood','field']if any(a[1]==q for a in runs)),kind)
   u=next((r[2:]for r in runs if r[1]==kind),u)
  id,rule=choices[kind]
  title=p.names[i]+'   /   '+(p.names[j]if j>=0 else 'outer edge')
  custom=[('37.44','Step down from the bank court into a narrow shop lane. Keep one path through each tower base.'),('1.4','Turn market awnings around the old street and leave the gate axis clear.'),('30.14','Take the wall-side stair down to the public path and use the parallel road for carts.'),('31.8','Turn the long paper shops onto short courts with a gate to the print alley.'),('39.1','Keep the mill gate and workers’ arch as paired doorways beside the bridge.'),('680.8','Continue the orchard path behind the last houses. Cars turn at the garden entrance.'),('30.2','Carry the stair past terrace entrances. A gentler street serves the same landings.'),('4.6','Continue the weir footpath all the way to the bridge mouth beside the quay.'),('15.1','Step back the quay gates and place a shared loading court on the inland side.'),('12.9','Keep one wide station forecourt. Narrow the platform streets at the shop corners.'),('3.3','Keep the large gates on the works street. Walk through a second, smaller arch.'),('19.1','Pull stalls into the arcade on the narrow street. Keep a passing bay outside the gate.'),('39.10','Cross below the rail and land on the first terrace. Provide a lift by the stairs.'),('53.1','Make a triangular yard between the two road directions. Face a workshop onto its short end.'),('680.0','Carry paddock footpaths through a pair of garden entries. Keep horses off the through lane.'),('680.6','Line the school edge with a planted path and a wide waiting corner.'),('53.4','Hold the shops at the street and put the service yard behind them near the junction.'),('42.15','Open a passage from the woven court to the bend. Keep deliveries at the wider entrance.'),('31.2','Turn small printers into the court. Narrow the lane with door recesses at each end.'),('40.1','Leave a straight walk alongside the tracks through the stop and open the bend to the green.')]
  if j>=0 and i<20 and kind in ('yard','arterial'):id,rule=custom[i]
  data.append(dict(pair=[i,j],title=title,kind=kind,photo=id,design=rule,samples=runs,geometry=geo(g),xy=u,roads=sorted(map(int,ids)),m=round(g.length*1e3)))
 return sorted(data,key=lambda a:(a['pair'][1]<0,-len(a['roads']),-a['m']))
def index(data):
 write(out/'edges.json',data)
 step=12
 for j in range(0,len(data),step):
  w,h=3250,2670;s=page(w,'64   /    EDGES    '+str(1+j//step),'The last street on either side','Each window fits the complete red edge. Blue dots mark road intersections. Distances are measured along the border. The design register gives the treatment and photo.')
  for n,e in enumerate(data[j:j+step]):
   x=47+n%4*800;y=253+n//4*793;g=G(e['geometry']);a0,b0,a1,b1=g.bounds
   span=max(a1-a0,(b1-b0)*1.27,.28)*1.15
   f=Frame(x,y,757,609,(a0+a1)/2,(b0+b1)/2,span)
   b=maps(f)+line(f,g,3.1,red)
   for i in e['roads']:
    for r in sh.get_coordinates(p.st[i].intersection(g))[:3]:b+=circle(*f.pos(*r),3.6,'#155392',snow,1)
   s+=f.border(b)+scale(f,100 if span<1.6 else 250)+label(x,y-14,f"{j+n+1:03}    "+e['title'],25,ink,1)
   s+=label(x,y+649,f"{e['kind'].title()}    /    {e['m']} m    /    {len(e['roads'])} streets    /    photo {e['photo']}",23,mut)+paragraph(x,y+688,e['design'],62,22,27)
  finish(f'border-{1+j//step:02}',w,h,s,'Blue points indicate contact, including lane ends. A boundary is a change of street character. It never cuts the network.',out)
def close(data):
 write(out/'edge-key.json',{q['kind']:q['design']for q in data})
 choose=[data[0],dict(data[1],photo="53.1"),dict(data[2],photo="31.8")]+[next(q for q in data if q['kind']==k)for k in ['wall','field','canal','track','wood','motor']]
 for j in range(3):
  w,h=3230,2310;s=page(w,'64    /    EDGES   '+str(j+1),'How the street changes at the edge','Paired 420 m windows. The red line is the boundary. The red dot locates the real view. The first three crossings have the most street contacts between districts.')
  for k,e in enumerate(choose[j*3:j*3+3]):
   y=236+k*661;f=Frame(43,y,674,592,*e['xy'],.42);id=e['photo']
   s+=f.border(maps(f)+line(f,G(e['geometry']),5,red))+scale(f,50)+locator(Frame(747,y,674,592,0,0,.42),id)+embed(cache/'photos'/(id+'.jpg'),1443,y,804,592)
   s+=label(2286,y+77,e['title'],29,ink,1)+paragraph(2286,y+143,e['design'],49,29,42)+label(2286,y+376,f"{e['m']} m edge    /    {len(e['roads'])} streets",26,teal,1)+paragraph(2286,y+446,id+'   '+photos0[id]['pic']['title'],48,23,32,mut)
  finish(f'join-{j+1}',w,h,s,'Contacts are indexed street lines touching the border, including cul-de-sacs. See edges.json for each line and treatment.',out)
def mouths():
 w,h=2990,2840;s=page(w,'64    /    SHARED PAVING','Seven close approaches, six junctions','Where reserves touch, pave one surface. Stop the second marking at the nose. Run parallel traffic only beyond it. All windows are 290 m across.')
 jj=json.load(open(out/'nodes.json'))
 for j,(i,b,x,y,length,n,txt)in enumerate(pairs):
  a0=45+(j%2)*1470;b0=218+(j//2)*624
  f=Frame(a0,b0,762,557,x,y,.29)
  g0=G(unified[j]['reach']);u=pt(P(unified[j]['node']));patch=G(unified[j]['reach']).buffer(rw[i]/1000).intersection(p.st[b].buffer(rw[b]/1000))
  s+=f.border(pavement(f,jj)+f.geom(patch,'#e89951',ex='fill-opacity=".75"')+line(f,g0,3,yellow)+badge(*f.pos(*u),j+1,16,red))+scale(f,50)
  s+=label(a0+803,b0+89,n,30,ink,1)+label(a0+803,b0+157,f'{i} + {b}   /   {length:.1f} m',26,teal,1)+paragraph(a0+803,b0+225,txt,37,26,37)
 s+=locator(Frame(1515,2090,762,557,0,0,.29),'1.4')+embed(cache/'photos/1.4.jpg',2318,2124,595,404)+label(2320,2585,'Porta Ticinese   /   1.4',26,ink,1)
 finish('mouths',w,h,s,'Gold shows the shared approach length, orange the shared right of way. 3 and 4 mark the same central nose from the two sides.',out)
if __name__=='__main__':
 data=seams();print(len(data),Counter(e['kind']for e in data),flush=True);close(data);mouths();index(data)
