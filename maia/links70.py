"""Restore access behind public sites, prioritising through streets at large fronts."""
from part70 import *
def connect(v,e,n):
 def place(t,points,k='local',ring=False):
  a=seq(points)
  if not ring:
   for j in [0,-1]:a[j]=pair(near([h for c,h in surf(v)],P(a[j])))
  g=L(a)
  if g.intersects(prohibit)or g.intersects(W)or g.intersects(pit)or g.intersection(r['sub']).length>.012 or any(b.intersects(g)for b in r['farm']) or g.length<.01:
   print('omit',t,sh.to_wkt(g,rounding_precision=3));return
  v[k].append(g);n.append((t,k,g))
 place('Race junction','.6168,-2.0259 .68555,-2.038')
 place('Bindery','-.723,-.531 -.689,-.453 -.611,-.478 -.631,-.554 -.723,-.531',ring=True)
 place('Compositor','-.689,-.453 -.688,-.362')
 place('Book arcade','-.723,-.531 -.819,-.514')
 place('Book steps','-.631,-.554 -.658,-.625')
 place('Bindery east','-.611,-.478 -.492,-.441')
 place('South sidings','-1.732,-1.287 -1.642,-1.135 -1.425,-1.127 -1.246,-1.15 -1.065,-1.16')
 place('Wagon entrance','-1.471,-1.273 -1.449,-1.127')
 place('Weighbridge','-1.388,-.938 -1.407,-1.004 -1.198,-.999')
 place('Lower quay','1.232,.87 1.388,.727 1.581,.554 1.659,.522')
 place('Freight access','2.418,-.816 2.465,-.694 2.571,-.556')
 place('Bank steps north','.269,.51 .458,.57 .658,.772 .895,.816 1.039,.798')
 place('Garden square','.04,2.143 .2,2.264 .33,2.205')
 place('Park crescent','-.87,1.184 -.842,.981 -.816,.818 -.668,.817')
 place('Canyon terrace','-2.701,1.134 -2.598,1.085 -2.421,1.121')
 return v,e,n
def fill(v,e,n):
 # A fixed 10 m grid locates underserved ground but never draws a road.
 # Look for direct access from a public road. Meet a second one when possible.
 x,y,X,Y=dense.bounds
 i,j=np.meshgrid(np.arange(np.floor(x*100)+.5,X*100)/100,np.arange(np.floor(y*100)+.5,Y*100)/100)
 xys=np.c_[i.ravel(),j.ravel()]
 domain=dense.difference(join([prohibit,W,pit,*[polygon(t)for _,t in squares]]))
 valid=xys[sh.contains_xy(domain,*xys.T)];pts=sh.points(valid)
 gs=[g for c,g in surf(v)];tree=sh.STRtree(gs)
 dist=sh.distance(pts,tree.geometries[tree.nearest(pts)])
 valid=valid[dist>.060];dist=dist[dist>.060]
 order=np.argsort(-dist);done=np.zeros(len(dist),bool);added=[]
 allpts=cKDTree(valid)
 unfit=join([prohibit,W,pit,*[polygon(t)for _,t in squares]])
 sh.prepare(unfit);farms=sh.STRtree(r['farm']);outside=domain.buffer(.0001);sh.prepare(outside)
 nodes=np.array([np.array(k)/1e6 for k in census.graph(surf(v))]);jtree=cKDTree(nodes)
 goals=[];terminal=[];ns=[]
 for index in order:
  if done[index]:continue
  at=valid[index];p=P(at);ids=allpts.query_ball_point(at,.054)
  if sum(~done[ids])<7:continue
  done[index]=True
  if added and min(h.distance(p) for h in added)<.06:continue
  # Move slightly towards the middle of the uncovered ground.
  at=.36*at+.64*valid[ids].mean(axis=0);p=P(at)
  bag=[gs[t]for t in tree.query(p,predicate='dwithin',distance=.265)]+[h for h in added if h.distance(p)<.26]
  bag=sorted(bag,key=p.distance)
  options=[]
  for g in bag[:6]:
   d=g.project(p)
   for delta in [0,-.035,.035,-.074,.074]:
    a=g.interpolate(max(0,min(g.length,d+delta)))
    if a.distance(p)<.049 or a.distance(p)>.225:continue
    if jtree.query(pair(a))[0]<.016 or any(a.distance(q)<.016 for q in goals):continue
    h=L([a,p])
    if not outside.covers(h):continue
    if any(h.intersection(k).length>.00001 or k.distance(substring(h,.002,h.length))<.000001 for k in bag if k!=g):continue
    if abs(vec(g,g.project(a))@((at-pair(a))/h.length))>.68:continue
    options.append((h.length+.24*abs(delta),g,a))
  if not options:continue
  best=None
  for _,g,a in options[:12]:
   u=(at-pair(a))/a.distance(p)
   for _,w,b in options:
    if w==g or (pair(b)-at)@u<p.distance(b)*.72:continue
    h=L([a,b])if (pair(b)-at)@u>p.distance(b)*.97 else L([a,p,b])
    if not outside.covers(h):continue
    core=substring(h,.001,h.length-.001)
    if any(l.distance(core)<.000001 for l in bag):continue
    score=h.length
    if best is None or score<best[0]:best=score,h
  if not best:
   a=options[0][2];h=L([a,p])
   if h.length>.174 or any(p.distance(q)<.072 for q in terminal):continue
   if any(b.distance(substring(h,.002,h.length))<.00001 for b in bag):continue
   c='lane'
  else:h=best[1];c='local'
  if unfit.intersects(h)or len(farms.query(h,predicate='intersects')):continue
  if c=='lane':
   district=next((i for i,d in enumerate(r['ds'])if d.contains(p)),0)
   if district==8:continue
   e[key(p)]=['bank','market','fort','mill','yard','orchard','school','sluice','wharf','station','works','stall','terrace','kiln','paddock','nursery','freight','garden','book','tram'][district]+' court'
   terminal.append(p)
  added.append(h);v[c].append(h);goals.extend([P(h.coords[0]),P(h.coords[-1])])
  ns.append([c,sh.to_wkt(h,rounding_precision=4)])
  indices=allpts.query_ball_point(pair(h.centroid),h.length+.06)
  done[np.array(indices)[sh.distance(sh.points(valid[indices]),h)<=.060]]=True
 print('links',len(added),'new ends',len(terminal),flush=True)
 save70('entries',ns)
 return v,e,n
if __name__=='__main__':
 a=connect(*load70('apart'));a=fill(*a);save70('extra',a);a=separate(*a);save70('links',a);report2(a)
