from social65 import *
from shapely.ops import substring
def make(p):
 z=p.z;w=p.paths[8];list0=[]
 spaces=z['spaces65']
 for j,(key,name,note)in enumerate([(877,'High Court square','Two tree lines frame the hearing doors. Clerks use the walk at noon and the queue shelters along one side.'),(1167,'Scales market','Dawn sellers set up two rows. Leave the middle open at lunch and for evening carts.'),(-1,'West park','Keep a quiet lawn between two shade paths. Families follow the perimeter on weekend afternoons.'),(-2,'Bank landing','The upper promenade widens into a viewing place after work. A lower jetty is outside this reservation.'),(-3,'North forecourt','Set down at the edge before the morning trains. Wait on the short sheltered side.'),(1162,'West Mill service court','A delivery bay faces the repair doors. Keep a separate strip by the wall at shift change.'),(2406,'Common games','A grass court and two sitting edges keep young players in view after school.'),(None,'Gate orchard','Late visitors follow a path between two rows of fruit trees. Leave the gate sightline open.')]):
  if key is None:
   rr=[r['large'] for r in spaces if r['id']>=66 and r['largeUse']=='orchard and store yard'];key=max(rr,key=lambda k:p.rr[k].area)
  g={-1:p.park,-2:w.buffer(.013),-3:G(z['openGround']['Forecourt'])}.get(key,p.rr[key])
  road=p.st[p.stree.query(g.buffer(.014))];ix=p.ft.query(g);bk=uni([*sh.buffer(p.fp[ix],.001),p.water,*sh.buffer(road,.005),*sh.buffer(p.rail,.007),*sh.buffer(p.net['motor'],.012),*sh.buffer(p.net['ramp'],.006)])
  g=max(poly(g.difference(bk)),key=lambda v:v.area)
  axis=sh.maximum_inscribed_circle(g,tolerance=.00045);u=pt(sh.get_point(axis,0));radius=min(.084,axis.length-.0003)
  if key==-2:
   du=w.project(P(u));uv=pt(w.interpolate(du+.01))-pt(w.interpolate(du-.01))
  else:
   h=sh.get_coordinates(sh.oriented_envelope(g));ws=np.diff(h,axis=0);uv=ws[np.argmax(np.linalg.norm(ws,axis=1))]
  a=np.arctan2(*uv[::-1]);d=np.array([np.cos(a),np.sin(a)]);n=np.array([-d[1],d[0]])
  span=next(v0 for v0 in np.arange(2.8,1,-.08)if g.covers(oriented(u,a,radius*v0*1000,radius*1070)))
  room=oriented(u,a,radius*span*1000,radius*1070);width=radius*span*1000;depth=radius*1070
  strips=[]
  for side in [-1,1]:
   cnt=[8,7,6,2,4,2,3,6][j]
   for off in np.linspace(-.42,.42,cnt):
    pt0=u+(off*width*d+side*.377*depth*n)/1000
    strips.append(oriented(pt0,a,min(6,width*.65/cnt),min(3,depth*.18)))
  # Direct public easements between the court and its two nearest clear street edges.
  connections=[]
  for i in p.stree.query(room,predicate='dwithin',distance=.32):
   ln=p.st[i]
   for loc in samp(ln.intersection(P(u).buffer(.34)),.012)if not ln.intersection(P(u).buffer(.34)).is_empty else []:
    l=L([u,loc])
    if l.length<.012 or l.length>.32:continue
    v=l.buffer(.001);idx=p.ft.query(v,predicate='intersects')
    if len(idx)or v.intersects(p.water)or any(sh.intersects(p.rail,v))or any(sh.intersects(p.net['motor'],v)):continue
    connections.append((l.length,int(i),l))
  connections.sort(key=lambda v:v[0]);links=[]
  for ll,i,l in connections:
   if links and l.distance(P(links[0]['xy']))<.015:continue
   links.append(dict(street=i,xy=l.coords[-1],line=geo(l)))
   if len(links)==2:break
  if len(links)<2:
   zone=P(u).buffer(.31)
   near0=p.ft.query(zone)
   obstacle=uni([*p.fp[near0],p.water.intersection(zone),*sh.buffer(sh.intersection(p.rail,zone),.007),*sh.buffer(sh.intersection(p.net['motor'],zone),.012),*sh.buffer(sh.intersection(p.net['ramp'],zone),.006)]).buffer(.001)
   sh.prepare(obstacle)
   # Test a dogleg through an open side. Keep a metre on either side throughout.
   seeds=np.vstack([u+np.c_[np.cos(t:=np.linspace(0,2*np.pi,100)),np.sin(t)]*d0 for d0 in np.arange(.01,.149,.008)])
   seeds=seeds[~sh.intersects(obstacle,sh.linestrings(np.stack([np.tile(u,(len(seeds),1)),seeds],axis=1)))]
   choices=[]
   for i in p.stree.query(zone,predicate='intersects'):
    road0=p.st[i];loc=sh.get_coordinates(sh.line_interpolate_point(road0,sh.line_locate_point(road0,sh.points(seeds))))
    ix=np.where(~sh.intersects(obstacle,sh.linestrings(np.stack([seeds,loc],axis=1))))[0]
    for a0 in ix:
     l=L([u,seeds[a0],loc[a0]])
     if l.length<.265:choices.append((l.length,int(i),l))
   for ll,i,l in sorted(choices,key=lambda e:e[0]):
    if links and l.distance(P(links[0]['xy']))<.015:continue
    links.append(dict(street=i,xy=l.coords[-1],line=geo(l)))
    if len(links)==2:break
  print(name,int(width),int(depth),len(links),flush=True)
  list0.append(dict(name=name,centre=u,activate=note,base=key,area=room.area*1e6,span=[width,depth],geometry=geo(room),stalls=pack(strips),entries=links))
 z['large65']=list0;write(out/'rooms.json',list0)
 return list0
if __name__=='__main__':
 p=atlas();data=make(p);storeplan(p.z,65)
