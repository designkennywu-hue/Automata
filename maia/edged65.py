from social65 import *
from shapely.ops import substring
def edges(p):
 z=p.z;rooms=z['large65'];bar=sh.STRtree(np.r_[p.fp,[p.water],sh.buffer(p.rail,.007),sh.buffer(p.net['motor'],.013),sh.buffer(p.net['ramp'],.007)])
 def clear(l):return not len(bar.query(l,predicate='dwithin',distance=.001))
 def link(i,l):return dict(street=int(i),xy=l.coords[-1],line=geo(l))
 # Orchard strung along the inside wall next to the main gate and its parapet stair.
 w=p.wall.buffer(-.0036).boundary;entry=G(z['wallPlan']['opening']);g0=p.wall.boundary.intersection(p.st[0]);a=max(sh.get_parts(g0),key=lambda v:v.x)
 offset=w.project(a);g=substring(w,offset+.018,offset+.108)
 print('ring',offset,w.length,g.length)
 if g.length<.089:g=substring(w,offset-.108,offset-.018)
 walk=G(z['wallPlan']['walk']);treeBand=(g.buffer(.00236,cap_style='flat')-walk)
 # Tree centreline on the house side of the walk.
 lineB=p.wall.buffer(-.00548).boundary.intersection(g.buffer(.00248))
 trees=[P(v).buffer(.00044)for v in samp(max(sh.get_parts(lineB),key=lambda g:g.length),.005)]
 y=pt(g.interpolate(.5,normalized=True));s0=g.project(a);landing=pt(g.interpolate(s0));legs=[link(0,L([landing,pt(nearest_points(P(landing),p.st[0])[1])]))]
 for i in p.stree.query(g,predicate='dwithin',distance=.105):
  o,u=nearest_points(g,p.st[i]);ll=L([o,u])
  if clear(ll)and ll.length>.006 and o.distance(P(landing))>.025 and not ll.intersects(p.wall.boundary):legs.append(link(i,ll));break
 if len(legs)<2:
  d=g.length-s0;h0=pt(g.interpolate(d));l1=substring(w,w.project(P(h0)),w.project(nearest_points(w,p.st[16])[1]))
  legs.append(link(16,L([*l1.coords,pt(nearest_points(P(l1.coords[-1]),p.st[16])[1])])))
 print('orchard',len(trees),[(i['street'],G(i['line']).length)for i in legs])
 rooms[7]=dict(name='Gate orchard',base='wallPlan',activate='Pear trees line the 2.7 m inner walk. Climb at the gate to look over the fields, or stay on the level path to the next gate.',centre=y,entries=legs,span=[g.length*1000,4.72],area=g.buffer(.00236,cap_style='flat').area*1e6,geometry=geo(g.buffer(.00236,cap_style='flat')),stalls=pack(trees),stairs=geo(substring(g,s0,.012 if s0==0 else s0-.012)),kind='wall and pears',height=5,section=geo(L([y,.5*y+.5*pt(p.wall.centroid)])))
 for j,r in enumerate(rooms[:7]):
  geom=G(r['geometry']);h=sh.get_coordinates(geom);x=np.array(r['centre'])
  a,b=sorted(np.diff(h,axis=0)[:2],key=lambda v:-np.linalg.norm(v));a/=np.linalg.norm(a);b/=np.linalg.norm(b)
  inv=lambda u,v:x+u*a/1e3+v*b/1e3
  ww,dd=r['span']
  if j==2:
   # Western park sits between rail and stream. Reach the north gate on 15 and cross the stream on an east footbridge to 77.
   u0=pt(geom.centroid);north=a if a[1]>0 else -a;pt1=u0+north*ww*.0005;pt2=2*u0-pt1
   n0=L([u0,pt1,pt(nearest_points(P(pt1),p.st[15])[1])])
   u1=pt2+[.014,-.035];u2=u1+[.252,.0];t1=L([u0,pt2,u1,u2,pt(nearest_points(P(u2),p.st[77])[1])])
   assert not len(p.ft.query(t1,predicate='intersects'))and not any(sh.intersects(p.rail,t1))and clear(n0)
   r['entries']=[link(15,n0),link(77,t1)]
   bridge0=p.water.intersection(t1)
   assert bridge0.length>0
   r['footbridge']=geo(bridge0);r['activate']=f'Walk in from 15 at the north. The south end leads to street 77 across a {bridge0.length*1000:.0f} m footbridge. Shade paths frame the picnic lawn.'
   print('bridge',bridge0.length)
  # Break the edges at the actual entry lines. Trees, continuous arcades and terraces give a different enclosure to each plan.
  opening=uni([G(e['line']).buffer(.0025)for e in r['entries']])
  items=[];ht=[9,6.2,12,1.1,4.6,5,7][j]
  for sign in [-1,1]:
   if j==3 and sign==1:continue
   if j==5 and sign==-1:continue
   baseL=L([inv(-ww*.45,sign*dd*.39),inv(ww*.45,sign*dd*.39)])
   if j in (2,6):
    for u in samp(baseL,.009):
     cr=P(u).buffer(.0024)
     if not opening.intersects(cr):items.append(cr)
   else:
    items.extend(poly(baseL.buffer(min(.004,dd*.000085),cap_style='flat')-opening,1))
  if j in (0,1,4,5):
   for sign in ([1] if j!=1 else [-1,1]):
    end=L([inv(sign*ww*.435,-dd*.38),inv(sign*ww*.435,dd*.38)])
    items.extend(poly(end.buffer(min(.002,ww*.000055),cap_style='flat')-opening,2))
  r.update(stalls=pack(poly(uni(items),.1)),height=ht,kind=['court loggia','covered market rows','double lime rows','quay rail','canopy','loading shed','plane trees'][j])
  if j==1:
   x0=pt(nearest_points(P(x),sh.union_all(p.rail))[1]);b=(x0-x)/np.linalg.norm(x0-x)
  if j==3:
   x0=pt(nearest_points(P(x),p.water)[1]);b=(x0-x)/np.linalg.norm(x0-x)
  r['direction']=b
  print(r['name'],len(r['stalls']))
 return rooms
if __name__=='__main__':
 p=atlas();data=edges(p);write(out/'rooms.json',data)
