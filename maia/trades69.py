"""Six different street histories with a shared survey and no district-edge clipping."""
from yards69 import *
from shapely.ops import nearest_points
def trades(R,E,rec,r):
 z={n:g for n,k,g in rec}
 new=[];assigned={}
 def connect(n,k,u,v,t):
  a=seq(t)
  for j,h in [(0,u),(-1,v)]:
   if h is None:continue
   if type(h)==str and h not in z:return
   l=roads[h]if type(h)==int else z[h]
   a[j]=pair(about(l,*a[j]))
  g=bend(a)if len(a)>2 else L(a)
  if g.intersects(join([water.buffer(.005),tracks,freeway,*sites.values(),*grounds])):
   print('omit',n);return
  if v is None:assigned[key(P(g.coords[-1]))]=k
  z[n]=g;new.append((n,'lane' if v is None else 'local',g))
 # Exchange. The service lane swings around the oval forecourt of the
 # clearing house. The earlier trading rows retain the wharf bearing.
 connect('Bourse','',1,1,'1.357,-.752 1.385,-.605 1.474,-.536 1.588,-.555 1.678,-.652 1.659,-.82')
 connect('Portico','','Old Wharf','Bourse','1.466,-.42 1.47,-.537')
 connect('Transfer','','Bourse','Bond','1.665,-.639 1.794,-.624')
 connect('Bullion','vault court','Dealers',None,'1.365,-.293 1.476,-.244 1.571,-.267 1.585,-.345')
 # Ink Court. The school plot takes a single irregular shop court tucked
 # below the railway. A short diagonal passage threads back to the booksellers.
 connect('Printers','',1,'Book sale','-.896,-.76 -.944,-.812 -1.009,-.829 -1.02,-.914 -.963,-.992')
 connect('Type','','Printers','Book sale','-.943,-.827 -.894,-.881 -.833,-.939')
 connect('Bindery','school court','Type',None,'-.894,-.882 -.943,-.929')
 # Paper Street. Work routes follow both sides of the channel to unloading
 # yards. The riverside back street has just one way through the cut.
 connect('Mill race','','Press','Press','-.962,-.45 -.867,-.324 -.721,-.291 -.602,-.224 -.503,-.22 -.49,-.317')
 connect('Rollers','delivery yard','Mill race',None,'-.758,-.301 -.828,-.219 -.953,-.238')
 connect('Vat house','','Press','Mill race','-.668,-.344 -.688,-.275')
 connect('Paper dock','','Press',11,'.234,-.156 .105,-.086 -.013,-.101 -.179,-.169 -.316,-.193')
 # Lime Wharf. Freight runs obliquely off the head race. The two quieter
 # loading fingers join the dock street instead of the through avenue.
 connect('Barge','','Head race',5,'3.414,.587 3.322,.622 3.167,.622 3.066,.576 3.008,.501')
 connect('Old quays','','Weir',15,'3.001,.313 3.102,.218 3.199,.182 3.415,.165 3.452,.13')
 connect('Slip one','kiln berth','Old quays',None,'3.198,.184 3.148,.079')
 connect('Slip two','wharf court','Old quays',None,'3.331,.167 3.305,.076')
 connect('Barge ramp','','Barge',5,'3.302,.623 3.34,.495')
 # Scales. The market street doglegs at the weighbridge. Its closed
 # returns are for the stalls, with two short side loading runs.
 connect('Stalls','',3,7,'-1.931,-1.648 -1.833,-1.629 -1.709,-1.659 -1.658,-1.608 -1.492,-1.582 -1.355,-1.621 -1.32,-1.748')
 connect('Balance','','Stalls','Weigh','-1.727,-1.66 -1.752,-1.532 -1.638,-1.43')
 connect('Carts','stall court','Stalls',None,'-1.568,-1.591 -1.555,-1.694 -1.465,-1.697')
 # East Weir. Two curved contour roads fork at the old leat. Offsets
 # between these streets frame the mill court further down the hill.
 connect('Grindstones','','Head race','Weir','1.891,1.049 1.857,.914 1.793,.844 1.682,.825')
 connect('Wheel','','Grindstones',5,'1.795,.845 1.846,.78 1.972,.769')
 connect('Sluice','','Head race',5,'2.17,1.058 2.1,.948 2.113,.856 2.247,.758 2.317,.593')
 # Replace competing short frontages as whole links. Don't disturb
 # market, station or quay rights. Keep every branch supported.
 before0=surf(R);stuff=sh.STRtree([t for k,t in before0])
 keep=sh.STRtree([t for n,c,t in rec])
 for n,c,g in new:
  R[c].append(g);rec.append((n,c,g))
 E.update(assigned)
 gone=[]
 for j,(k,g)in enumerate(before0):
  if k not in ('local','lane') or g.length>.32:continue
  if any(g.hausdorff_distance(v)<.00002 for v in keep.geometries[keep.query(g)]):continue
  if not any(g.distance(v)<.024 for n,c,v in new):continue
  if any(g.intersects(gr) for gr in [r['ds'][1].buffer(-.04),r['ds'][17]]):continue
  # An earlier line feeding another street must stay.
  if any(i!=j and substring(g,.002,g.length-.002).distance(stuff.geometries[i])<.00001 for i in stuff.query(g.buffer(.00001))):continue
  a,b=key(P(g.coords[0])),key(P(g.coords[-1]))
  if a not in E and b not in E and not any(g.intersects(v)for n,c,v in new):continue
  if any(not any(i!=j and other.distance(p)<.00001 and min(p.distance(P(other.coords[k]))for k in [0,-1])>.001 for i in stuff.query(p.buffer(.00001))for other in [stuff.geometries[i]]) for p in [P(g.coords[0]),P(g.coords[-1])] if key(p) not in E):continue
  gone.append((k,g))
 for k,g in gone:R[k].remove(g)
 # Replace the service mesh inside specific public purchases. The whole
 # minor street goes with the plot. Never cut one at the purchase limit.
 holds=[B(1.362,-.755,1.739,-.427),B(-1.997,-1.81,-1.34,-1.46),B(-1.046,-.981,-.866,-.822),B(3.024,.152,3.413,.311),B(-.909,-.321,-.503,-.203),B(1.677,.771,1.924,1.04)]
 newgeom=sh.STRtree([v for n,k,v in rec])
 for k,g in before0:
  if k not in ('local','lane') or g.length>.53 or g not in R[k]:continue
  if not any(g.centroid.within(t) or g.intersection(t).length>.07 for t in holds):continue
  if any(g.hausdorff_distance(t)<.00002 for t in newgeom.geometries[newgeom.query(g)]):continue
  R[k].remove(g)
 for i in range(7):
  changed=False
  G=census.graph(surf(R))
  for cc in sorted(nx.connected_components(G),key=len,reverse=True)[1:]:
   loc=census.pt(next(iter(cc)))
   for k,g in surf(R):
    if k in ('local','lane')and g.distance(loc)<.00001:R[k].remove(g);changed=True
  for q in G:
   if G.degree(q)!=1 or q in E:continue
   loc=census.pt(q)
   if not frame.contains(loc):continue
   for k,g in surf(R):
    if k in ('local','lane') and min(P(g.coords[l]).distance(loc)for l in [0,-1])<.00001:
     R[k].remove(g);changed=True
  if not changed:break
 print('trades added / obsolete',len(new),len(gone))
def updated():
 R,E,paths,rec,r=yards()
 trades(R,E,rec,r)
 inspect(R,E,rec,r)
 (cache/'trades69').write_bytes(pickle.dumps((R,E,paths,rec,r)))
def streets2():return pickle.loads((cache/'trades69').read_bytes())
if __name__=='__main__':updated()
