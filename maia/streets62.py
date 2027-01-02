"""Public circulation at outline resolution. Street centre lines, no game geometry."""
from growth62 import *
import networkx as nx
def route(t,bank=roads):
 a=seq(t);x=bank[int(a[0,0])];y=bank[int(a[0,1])];a=a[1:]
 a[0]=pair(about(x,*a[0]));a[-1]=pair(about(y,*a[-1]))
 return bend(a)
# Country routes keyed to the roads they link at each end.
byways=[route(t)for t in [
 '0,8 -5.7,4.13 -5.25,4.64 -5.08,5.16 -4.63,5.47',
 '8,3 -4.6,4.75 -3.88,4.28 -3.44,3.9 -2.95,3.94 -2.52,4.38 -1.67,4.63',
 '8,12 -4.27,3.82 -3.85,3.86 -3.27,3.5 -2.65,3.27',
 '3,11 -1.78,4.97 -1.34,4.57 -.97,4.45 -.53,4.02',
 '11,4 -.57,3.69 .01,3.45 .92,3.76 1.39,4.23 1.77,4.26',
 '4,6 1.95,3.46 2.43,3.58 2.75,3.93 3.17,3.8',
 '4,6 1.7,4.89 2.13,4.97 2.59,4.92 3.34,4.49 3.94,4.61',
 '6,9 3.72,4.24 4.54,4.22 4.98,3.86 5.82,3.83',
 '12,17 3.74,2.76 3.57,2.1 3.94,1.7 3.77,1.1',
 '9,5 5.39,3.48 5.51,2.83 5.36,2.32 5.7,1.47',
 '5,18 5.28,1.21 5.14,.75 5.39,.18 5.22,-.8',
 '12,11 1.21,2.96 1,2.63 .54,2.62 .12,2.74 -.38,2.51',
 '3,11 -1.68,2.54 -1.04,2.81 -.59,2.91',
 '19,0 -2.04,1.96 -2.62,1.74 -2.89,2.13 -3.23,2.57 -3.5,2.86',
 '0,2 -3.59,2.84 -3.71,2.28 -3.21,1.69 -3.42,1.19',
 '8,0 -4.29,2.05 -4.78,2.14 -5.17,2.05 -5.58,2.41 -5.9,3.1 -5.68,4.1',
 '8,2 -4.22,2.34 -4.59,2.21 -4.94,1.86 -5.82,1.42',
 '2,1 -5.61,1.3 -5.7,.56 -5.52,-.26 -5.27,-.93 -5.43,-1.66',
 '8,16 -4.23,-.52 -3.88,-.38 -3.51,-.14 -3.15,-.33',
 '1,7 -5.6,-1.75 -5.77,-2.49 -5.4,-3.06 -5.15,-3.54 -5.32,-4.1',
 '1,8 -4.78,-1.67 -4.98,-2.27 -4.72,-2.72 -4.36,-2.94',
 '7,13 -4.09,-3.27 -3.34,-3.26 -2.81,-2.98 -2.7,-2.57',
 '10,13 -3.38,-4.55 -3.19,-3.89 -2.42,-3.37 -2.2,-2.91',
 '7,10 -5.93,-4.34 -5.52,-4.51 -5.24,-4.72',
 '8,3 -4.76,-5.26 -4.05,-5.64 -3.51,-5.14 -3.12,-4.99 -2.2,-5.39',
 '10,0 -1.48,-4.13 -1.62,-4.68 -1.23,-5.03 -.75,-5.1 -.11,-5.56',
 '0,6 -.27,-4.42 .22,-4.67 .52,-4.68 1.36,-4.51',
 '0,6 .15,-5.66 .44,-5.49 .99,-5.4',
 '6,15 1.27,-4.77 1.97,-4.7 2.4,-5.1 2.71,-5.35',
 '15,9 2.67,-4.57 3.31,-4.79 3.98,-4.62 4.36,-4.23',
 '15,9 2.75,-5.73 4.09,-5.39 4.65,-5.18',
 '9,7 4.47,-4.61 4.88,-4.69 5.37,-4.27 5.15,-3.72 5.55,-3.02',
 '9,15 4.34,-3.82 3.93,-3.62 3.35,-3.48 2.94,-3.76',
 '7,1 5.88,-3.07 5.54,-2.61 5.5,-2.08 5.07,-1.32',
 '15,9 3.29,-2.89 3.95,-2.58 4.17,-2.05 4.54,-2.07',
 '13,10 -.57,-3.21 -.14,-3.42 .7,-3.21 .86,-3.86',
 '13,10 -2.27,-2.88 -1.98,-3.51 -1.98,-4.24',
 '6,15 1.56,-3.68 2.38,-3.57 3.12,-3.25',
 '0,6 .12,-2.18 .65,-2.03 1.33,-2.35 1.83,-2.16',
 '2,19 -3.54,1.17 -3.05,1.02 -2.53,1.55 -2.33,1.54',
 '15,18 3.5,-.21 3.88,-.58 4.68,-.93',
 '6,5 2.08,3.1 1.98,2.46 1.76,1.82 1.23,1.57',
 '3,19 -1.78,2.88 -1.41,2.5 -1.52,2.24',
 '2,0 -.89,.45 -.55,.58 -.12,.78',
 '16,3 -3.14,-.62 -2.56,-.38 -2.03,-.03',
 '1,6 1.02,-.71 1.55,-.56 1.87,-.39 2.13,-.38']]
# Walking approaches run to a specific station, fort or gate.
halts=[about(railways[j],*p)for j,p in [(0,town),(0,(-2.21,1.33)),(0,(.68,-1.25)),(0,(3.18,-1.15)),(0,(5.26,-1.68)),(1,(-4.38,-1.99)),(1,(-2,-1.13)),(2,(4.01,-3.72))]]
walk=[L([h,nearest_points(h,sh.MultiLineString(roads+byways))[1]])for h in halts]+[bend([fort,(.35,.685),pair(about(roads[0],.38,.6))])]
def axes(x,y,a):
 m=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])
 def axis(arr):return L(np.array(arr)@m+[x,y])
 return axis
def pattern(n,x,y,a=0):
 g=[];draw=axes(x,y,a)
 def add(*p):g.append(draw(p))
 def h(ys,d=2.2):
  for v in ys:add((-d,v),(d,v))
 def v(xs,d=2.2):
  for u in xs:add((u,-d),(u,d))
 def arc(rx,ry,b=0,e=2*np.pi,c=(0,0)):
  t=np.linspace(b,e,91);add(*np.round(np.c_[rx*np.cos(t),ry*np.sin(t)]+c,10))
 def rays(aa,u=0):
  for t in aa:add((u*np.cos(t),u*np.sin(t)),(2.4*np.cos(t),2.4*np.sin(t)))
 def loop(a,b,w,l,r=.025):
  z=B(a-w/2+r,b-l/2+r,a+w/2-r,b+l/2-r).buffer(r,quad_segs=4)
  add(*z.exterior.coords)
 if n=='split':
  h([-.52,-.426,-.318,-.217,-.133,0,.121,.225,.301,.39,.5,.63,.78])
  for j in range(-9,11):
   u=j*.112;add((u,-1),(u,-.133));add((u+.034,0),(u+.034,1))
   if j%2==0:add((u,-.133),(u+.034,0))
 elif n=='fan':
  rays(np.arange(.1,6.38,.35),.054)
  for r in np.arange(.064,.88,.08):arc(r*.78,r,-.38,3.62)
  h([-.069,-.15,-.24])
 elif n=='arcs':
  for r in np.arange(.128,1.12,.084):arc(r,r*.83)
  rays(np.arange(.2,6.3,1.04),.12)
 elif n=='fish':
  h(np.arange(-.9,1,.14))
  for j in range(-8,9):
   for i in range(-3,3):add((j*.082,i*.28-.14),(j*.082+.069,i*.28),(j*.082,i*.28+.14))
 elif n=='canals':
  for j in range(-5,6):
   u=np.arange(-1.2,1.21,.026)
   add(*zip(u,.06*np.sin(8*u)+j*.085))
  v(np.arange(-1,1,.24))
 elif n=='green':
  for t in range(5):loop(0,0,.21+t*.164,.14+t*.18,.055)
  for j in (-1,1):
   for u in [-.23,-.04,.18]:add((u,j*.14),(u*1.5,j*.8))
  h([0])
 elif n=='comb':
  for j in range(-4,5):
   yy=j*.136
   add((-1,yy-.05),(-.2,yy),(.13,yy+.04),(.41,yy),(.95,yy+.02))
   for u in np.arange(-.9,.94,.075):
    if int((u+1)*10+j)%4==0:continue
    x=u+(j%2)*.031;dz=np.interp(x,[-1,-.2,.13,.41,.95],[-.05,0,.04,0,.02])
    add((x,yy+dz-.001),(x,yy+dz+.138))
  v([-.6,-.22,.12,.34,.69])
 elif n=='fork':
  for i in range(-4,5):
   yoff=i*.1;add((-1,yoff),(-.16,yoff),(.62,.5+yoff));add((-.16,yoff),(.62,yoff-.5))
  v([-.42,.24,.49])
 elif n=='wharf':
  h([-.3,-.13,.008,.19,.33])
  for u in np.arange(-.86,.88,.166):
   add((u,-.13),(u,.22));loop(u+.04,-.157,.081,.27,.03)
 elif n=='tracks':
  h([-.53,-.415,-.32,-.231,-.14,.139,.222,.311,.43,.525])
  for i,u in enumerate(np.arange(-1.2,1.21,.105)):
   add((u,-.6),(u,-.126))
   add((u,.135),(u+.12*(i%2),.61))
 elif n=='yards':
  h([-.51,-.294,-.136,.152,.35,.51])
  for j in range(-5,6):
   for h1 in [-.215,.244]:loop(j*.302,h1,.29,.16,.046)
 elif n=='ladder':
  v(np.arange(-7,8)*.163)
  for j in range(-6,6):
   for u in np.arange(-.7,.72,.09):
    z=u+(j%2)*.046;add((j*.163-.001,z),((j+1)*.163+.001,z))
 elif n=='switch':
  for j in range(-4,5):
   y=j*.198;add((-.23,y-.05),(-.10,y),(.13,y-.026),(.21,y))
   arc(.05,.055,-np.pi/2,np.pi/2,(.21,y+.055));add((.21,y+.11),(-.23,y+.05));arc(.043,.049,np.pi/2,1.5*np.pi,(-.23,y+.099))
  v([-.39,-.13,.12,.32])
 elif n=='triangles':
  h(np.arange(-1,1,.168))
  for j in np.arange(-2,2,.236):
   for k in [-1,1]:add((j-.62*k,-1),(j+.62*k,1))
 elif n=='crescents':
  for r in np.arange(.097,1,.089):arc(r,r*1.27,-2.26,2.39)
  for r in np.arange(.113,1,.096):arc(r*.67,r,1.24,5.03,(-.2,0))
  h([-.28,.055,.31]);v([-.04,.37])
 elif n=='squares':
  for j in range(-4,5):
   for i in range(-3,4):
    u=j*.236;z=i*.215;loop(u,z,.152,.139,.029)
    add((u+.076,z),(u+.16,z));add((u,z+.0695),(u,z+.1455))
 elif n=='diagonal':
  h(np.arange(-.9,.91,.104));v(np.arange(-1,1,.137))
  for y1 in [-.08,.027]:add((-1,-.7+y1),(1,.7+y1))
 elif n=='hex':
  w=.067
  for i in range(-5,6):
   for j in range(-5,6):
    t=np.arange(7)*np.pi/3;add(*np.round(np.c_[w*np.cos(t)+1.5*w*i,w*np.sin(t)+np.sqrt(3)*w*(j+.5*(i%2))],9))
 elif n=='bow':
  u=np.arange(-.78,.78,.02)
  for i in np.arange(-.5,.51,.079):add(*zip(u,i+.085*np.cos(7*u)))
  for k in [-1,1]:
   for j in [.075,.184,.284,.378]:add((j*k,-.61),(j*k*.36,.067),(j*k,.52))
 elif n=='loops':
  h([-.217,.016,.22])
  for j in range(-6,7):
   u=j*.144
   for h1 in [-.11,.13]:arc(.062,.147,c=(u,h1))
 elif n=='wall':
  rays([.07,1.45,2.73,3.34,5.34],.045)
  loop(.016,.021,.135,.097,.019)
  for k in [-1,1]:
   for j in [1,2,3]:
    add((k*.39,j*.051),(k*.14,j*.074),(k*.04,j*.066),(-k*.21,j*.081+.019))
    add((j*.079*k,-.36),(j*.069*k,-.168),(j*.056*k,-.06))
  add((-.32,-.12),(.04,-.17),(.21,-.14),(.33,-.2))
  add((-.2,-.26),(.09,-.215),(.24,-.26))
  arc(.312,.29,c=(-.014,.01))
 elif n=='sub':
  for i in range(-4,5):
   z=i*.172;add((-1.5,z),(-.18,z+.041),(.22,z),(1.6,z-.023))
   for j in range(-8,9):
    u=(j+(i%2)*.37)*.095;add((u,z-.027),(u+.031,z+.154))
 return g


# Each origin is tied to the physical feature shaping the district.
centres=[(1.54,-.65,-.16),(*market,0),(*fort,-.2),(-.07,-.35,.24),(-1.88,-.74,.02),(-.51,1.27,.2),(.65,1.67,.09),(1.72,.87,.22),(3.3,.52,-.12),(.69,-1.24,-.14),(-1.92,-1.1,.14),(-1.25,-1.74,.23),(-2.39,1.12,.31),(3.14,-1.61,.37),(.42,-2.26,.29),(1.52,-1.96,-.38),(2.92,-.92,.24),(-1.98,.35,.2),(-.81,-.87,.19),(2.74,1.25,-.13)]
def clips(lines,area,minlen=.023):
 g=pieces(sh.intersection(lines,area),1)
 return g[sh.length(g)>minlen].tolist()
def approach_lane(parcel):
 # Avoid new bridges or a ramp mouth when a landward approach is possible.
 candidates=[]
 for g in sorted(roads+byways,key=lambda g:g.distance(parcel))[:10]:
  u,v=nearest_points(parcel,g)
  if u.distance(v)<.0003:return L([u,v])
  lane=L([u,v])
  cost=lane.length+.55*lane.intersects(tracks)+1*lane.intersects(water)+3*lane.intersects(cut)
  candidates.append((cost,lane))
 return min(candidates,key=lambda i:i[0])[1]
def routes(r):
 q=base();main=sh.MultiLineString(roads+byways);local=[];paths=[];links=[]
 held=join([*sites.values(),wall.difference(wall.buffer(-.015))])
 # Reserve a service walk or crest path at each street end. Large grounds are kept clear.
 for i,a in enumerate(r['ds']+r['es']+r['vs']+[wall]):
  if a.is_empty:continue
  a=a.difference(held)
  for b in pieces(a):
   if b.area<.002:continue
   small=i>=20 and i<len(book)+len(r['es'])+len(r['vs'])
   if not small:n,x,y,h=(book[i][2],*centres[i])if i<len(book) else ('wall',*town,.2)
   else:
    n='sub';x,y=pair(b.centroid)
    near=nearest_points(b.centroid,main)[1]
    t=min(roads+byways,key=lambda a:a.distance(near));v=tangent(t,t.project(near));h=np.arctan2(v[1],v[0])
   edge=sh.simplify(b,.002).buffer(-.006,quad_segs=3)
   if edge.is_empty:continue
   # Only draw when a path actually meets the road, or supply an approach.
   for m in pieces(edge):
    if m.area<.001:continue
    if not main.intersects(m):
     links.append(approach_lane(m))
    paths.extend(pieces(m.boundary,1))
    if m.area<.005:continue
    local.extend(clips(pattern(n,x,y,h),m))
 # Access to each reserve from public roads. Central has two through crossings, works have a bridge.
 for n,g in sites.items():
  if not main.intersects(g):
   links.append(approach_lane(g))
 # Node with walk and roads for the endpoint test. Remove unconnected fragments recursively.
 def network(lines):
  lines=sh.node(sh.MultiLineString(lines));graph=nx.MultiGraph()
  for j,t in enumerate(sh.get_parts(lines)):
   s,e=np.round([t.coords[0],t.coords[-1]],5)
   graph.add_edge(tuple(s),tuple(e),key=j,geom=t)
  return graph
 # A sub-metre tolerance at a junction in this kilometre-scale sketch.
 connector=main.buffer(.0006).union(sh.MultiLineString(paths).buffer(.0006));sh.prepare(connector)
 G=network(local)
 def loose(v):
  return G.degree(v)==1 and not sh.contains_xy(connector,*v)
 leaves=[v for v in G if loose(v)]
 while leaves:
  p=leaves.pop()
  if p not in G or not loose(p):continue
  v=next(iter(G[p]));G.remove_node(p)
  if v in G and loose(v):leaves.append(v)
 isolated=0
 for a in list(nx.connected_components(G)):
  if not any(sh.contains_xy(connector,*v)for v in a) and not any(main.intersects(t['geom'])for _,_,t in G.subgraph(a).edges(data=True)):
   isolated+=1;G.remove_nodes_from(a)
 local=[t['geom']for _,_,t in G.edges(data=True)]
 # Keep an access record for every detached group, even a single farmyard.
 for g in pieces(r['built']):
  if g.area>=.001 and not (g.intersects(main) or any(l.intersects(g) for l in links)):
   links.append(approach_lane(g))
 return dict(local=local,paths=paths,access=links,trimmed=isolated)
def finalmap(refresh=False):
 p=cache/'castleFinalB62'
 if p.exists() and not refresh:return pickle.loads(p.read_bytes())
 r=build();r.update(routes(r));p.write_bytes(pickle.dumps(r,5));return r
if __name__=='__main__':
 r=finalmap(True)
 for k in ['local','paths','access']:print(k,len(r[k]),sh.length(r[k]).sum(),sh.length(r[k]).max())
 print('islands trimmed',r['trimmed'])
 print('links to water,highway,rail',[(n,len([l for l in r['access']if l.intersects(g)]))for n,g in [('water',water),('highway',cut),('rail',tracks)]])

