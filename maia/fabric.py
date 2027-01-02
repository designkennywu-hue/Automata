from regions import *
from collections import defaultdict
def lines(g,lim=.00001):return [a for a in sh.get_parts(g)if a.geom_type in ('LineString','LinearRing') and a.length>lim]
def fam(k):return dict(A='T6',B='I6',C='D6')[k]
def xyat(s):return s.coords[0]
def restore(k):return pickle.loads((cache/('region'+k)).read_bytes())
def baren(k,x,y):
 return hills(k,x,y)>{'A':51,'B':15,'C':37}[k]
def rip(k,x,y):
 return abs((x if k=='B' else y)-waterline(k,y if k=='B' else x)) < (.43+.09*np.cos(5*y)if k=='B' else .18)
def forest(k):
 v=np.linspace(-4,4,241);x,y=np.meshgrid(v,v)
 m=np.maximum(hills(k,x,y)-{'A':51,'B':15,'C':37}[k],32*((.43+.09*np.cos(5*y)if k=='B'else .18)-abs((x if k=='B'else y)-waterline(k,y if k=='B'else x))))
 cg=contourpy.contour_generator(x=v,y=v,z=m)
 cells=[]
 for p,idx in zip(*cg.filled(0,2000)):
  rings=[p[s:t]for s,t in zip(idx,idx[1:])]
  cells.append(sh.Polygon(rings[0],rings[1:]))
 return sh.union_all(cells).simplify(.008)
def weave(poly,o,angle,w,d,rng,amp,radial=False,finance=False):
 if poly.is_empty:return []
 xmin,ymin,xmax,ymax=poly.bounds;R=max(math.dist(o,(x,y))for x in (xmin,xmax) for y in (ymin,ymax))+.11
 pieces=[]
 if radial:
  count=12 if radial==1 else 8
  for t in np.arange(count)*360/count+rng.uniform(-6,6,count):
   ll=line([local(o,t+rng.uniform(-8,8),r,0)for r in [0,.08,.24,R]])
   pieces+=lines(ll.intersection(poly))
  for radius in np.arange(.085,R,.088):
   pieces+=lines(af.rotate(af.scale(sh.Point(o).buffer(radius,quad_segs=8),1,.84),angle).boundary.intersection(poly))
  return pieces
 for direction,step in enumerate([d,w]):
  p=[0]
  for sign in [-1,1]:
   a=0
   while abs(a)<R:
    a+=step*sign*rng.uniform(.68,1.36);p.append(a)
  for j,b in enumerate(p):
   t=np.linspace(-R,R,int(2*R/.099)+3)
   phase=rng.uniform(0,6)
   warp=amp*(np.sin(t*5+b*1.5)+.24*np.cos(t*9+phase))
   if finance and not direction and j==0:warp*=0
   u,v=local(o,angle+direction*90,t,b+warp)
   pth=line(np.array([u,v]).T)
   pieces+=lines(pth.intersection(poly))
 return pieces
# Each edge of the road and rail corridors has a boundary path. Only through streets bridge them.
def fields(r,rng):
 k=r['k'];openland=bounds.difference(sh.union_all([r[j]for j in ['water','wood','outer','villages','town']]+[r['reserve'],r['main'].buffer(.013)]))
 dims=load(fam(k));w=dims['fieldShortM'][2]*.001;d=dims['fieldLongM'][2]*.001
 plots=[];tracks=[];index=[]
 for j,g in enumerate(sorted(polys(openland,.0002),key=lambda g:-g.area)):
  if g.area<.005:continue
  a={'A':-21,'B':31,'C':-38}[k]+rng.integers(-2,3)*14
  o=xyat(g.centroid);p=af.rotate(g,-a,origin=o);x,y,X,Y=p.bounds
  # Rows parallel to a working track, lots vary independently within each row.
  l=y;ii=0
  while l<Y:
   u=l+d*rng.uniform(.72,1.35);start=x
   if ii and ii%2==0:
    axis1=line([local(o,a,x-o[0],l-o[1]),local(o,a,X-o[0],l-o[1])])
    tracks+=lines(axis1.intersection(g),.065)
   while start<X:
    end=start+w*rng.uniform(.66,1.6)
    corners=[local(o,a,h-o[0],q-o[1])for h,q in [(start,l),(start,u),(end,u),(end,l)]]
    plots.append(sh.Polygon(corners));index.append(j)
    start=end
   l=u;ii+=1
 # Intersect after subdivision so slivers finish on the actual bank, rail or land edge.
 # Preserve the separate field orientation of each compartment.
 groups=defaultdict(list)
 for j,p in zip(index,plots):groups[j].append(p)
 fields=[]
 for j,g in enumerate(sorted(polys(openland,.0002),key=lambda g:-g.area)):
  if g.area<.005:fields.append(g);continue
  q=sh.get_parts(sh.intersection(groups[j],g))
  fields.extend(q[(sh.get_type_id(q)==3)&(sh.area(q)>.00004)])
 r.update(farms=openland,fields=fields,farmtracks=tracks)
def populate(k):
 rng=np.random.default_rng(621+ord(k));r=construct(k)
 C=centre[k];O=old[k];o,a=geo(k)
 streets=r['roads'];train=r['railway'];high=r['hw']
 station=xyat(r['station']);central=xyat(train.interpolate(train.project(sh.Point(C))))
 gate=r['travel'].intersection(r['ring'].exterior)
 r['gate']=xyat(gate);r['central']=central
 # Through avenue crosses the inner grid. Both ends land on other main roads.
 avail=sh.union_all(streets+[r['outer'].boundary])
 front=line([local(o,a,-3,0),local(o,a,3,0)])
 pp=[x for x in sh.get_parts(front.intersection(avail)) if x.geom_type=='Point']
 pos0=front.project(sh.Point(o))
 span=[front.project(p)-pos0 for p in pp]
 l=max([v for v in span if v<-.57],default=-.7);u=min([v for v in span if v>.57],default=.7)
 ave=substring(front,pos0+l,pos0+u)
 # Replace the corresponding central run so there is a single avenue, not two parallel traces.
 ix=4 if k!='C'else 2
 oldaxis=streets[ix]
 p0,p1=[sh.Point(u)for u in ave.coords]
 left=[u for u in oldaxis.coords if oldaxis.project(sh.Point(u))<oldaxis.project(p0)-.08]
 right=[u for u in oldaxis.coords if oldaxis.project(sh.Point(u))>oldaxis.project(p1)+.08]
 streets[ix]=line(left+[xyat(p0),xyat(p1)]+right)
 r['ave']=ave
 route=line([station,O]);hub=line([C,central])
 from shapely.ops import nearest_points
 bank=nearest_points(sh.Point(o),r['water'].buffer(.013))[1]
 r['access']=line([o,xyat(bank)])
 r['spurs']=[route,hub];r['main']=sh.MultiLineString(streets+[route,hub])
 railstrip=train.buffer(.025);freeway=high.buffer(.04)
 r['reserve']=railstrip.union(freeway)
 r['wood']=forest(k).difference(sh.union_all([r[n]for n in ['water','outer','town','villages','reserve']]))
 pads=[*r['ds'],r['outer'].difference(r['dense']),r['town'],r['villages']]
 origins=[o]+sites[k]+[C,O,(0.,0.)]
 bearings={'A':[6,-9,-15,25,2,-17,6,10,27,-18,32,4,7,-19,17],
 'B':[35,18,41,-10,30,35,-6,11,28,-22,36,6,31,-42,12],
 'C':[-12,-19,11,-9,-4,28,-13,31,14,6,-8,-18,17,-47,-3]}[k]
 locals1=[];walks=[];rows=[];marks=[];openings=[];districts=[]
 reserved=[]
 for j,pad in enumerate(pads):
  _,ref,w,d,lo,hi,use=(base+[('Suburbs','J4',74,149,5,13,''),('Old Town','D7',68,98,5,12,''),('Hamlets','J5',78,132,4,10,'')])[j]
  clear=pad.difference(r['reserve'])
  origin=origins[j]
  if j<12 and not clear.buffer(-.029).contains(sh.Point(origin)):
   origin=xyat(max(polys(clear,.005),key=lambda h:h.area).representative_point())
  if j==1:origin=C
  rot=bearings[j]
  districts.append(origin)
  if j<12 or j==13:
   # A public ground or large site, with the local road grid stopping at the perimeter.
   sizes=[(.172,.128),(.112,.073),(.08,.05),(.112,.095),(.285,.103),(.11,.095),(.15,.106),(.175,.119),(.245,.217),(.172,.111),(.187,.121),(.105,.092),(.14,.14),(.09,.065)]
   ground=block(origin,rot,*sizes[j]).intersection(clear)
   openings+=polys(ground,.0002);clear=clear.difference(ground)
  # Deliberately different street systems for radial market, river-side rows, planned courts and the ring.
  net=[]
  for h in polys(clear,.001):
   src=origin if j!=14 else xyat(h.centroid)
   rays=1 if (j==13 and k!='B') or (j==1 and k=='C') else 2 if j==14 else 0
   net+=weave(h,src,rot,w*.001,d*.001,rng,.004 if j in [0,4,9]else .011 if j in [1,2,7]else .018,radial=rays,finance=j==0)
   walks+=lines(h.boundary)
  if j==13 and k=='B':
   # Merchant grid feeding a single arcaded court.
   net+=lines(af.scale(r['ring'],.73,.7).boundary.intersection(clear))
  if j==0:
   # Small back streets behind the 86–117 m tower front.
   for sign in [-1,1]:
    for q in [.147,.223,.345,.49]:
     pth=line([local(o,a,v,sign*q)for v in [-2,2]])
     net+=lines(pth.intersection(clear))
  locals1+=net
  # Reserved frontages and height samples for the outline skyline, not building plans.
  allnet=net+lines(r['main'].intersection(clear))
  merged=sh.union_all([clear.boundary,*allnet])
  blocks=sh.get_parts(sh.polygonize(sh.get_parts(merged)))
  blocks=blocks[(sh.area(blocks)>.0005)&sh.contains(clear,sh.point_on_surface(blocks))]
  for g in blocks:
   x,y=xyat(g.representative_point())
   height=rng.uniform(lo,hi);depth=ave.distance(sh.Point(x,y))
   if j==0:
    height=rng.uniform(42,88) if depth<.162 else rng.uniform(17,37) if depth<.245 else rng.uniform(8,21)
   if j==1 and depth<.22:height=min(height,33.)
   rows.append((j,round(x,5),round(y,5),round(height,1),round(g.area*1e6)))
  if j<12:
   reserved.append([len(blocks),round(min((g.area for g in blocks),default=0)*1e6),quant(sh.area(blocks)*1e6)])
 r.update(local=locals1,walks=walks,heights=rows,centres=districts,spaces=openings,counts=reserved)
 fields(r,rng)
 (cache/('region'+k)).write_bytes(pickle.dumps(r))
 print(k,'blocks',len(rows),'streets',len(locals1),'farm',len(r['fields']),'gate',r['gate'],'avenue',round(ave.length,2), 'centres',[(i,tuple(np.round(v,2).tolist()))for i,v in enumerate(districts[:12])],flush=True)
if __name__=='__main__':
 for k in 'ABC':populate(k)
