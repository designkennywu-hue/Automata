"""Maia B71 (T-150). Villages grow plot by plot along the roads that made them.
Measured on 616 villages round Nuremberg (OpenStreetMap): long to short side 1.5, 54% of
their box filled, compactness .32. B70 had tilted squares: 1.1, 87%, .77.
Each village keeps its place and close to its old area. Units are km."""
from ends71 import *
def lanes(v,e,n,vs,rng):
 """Side lanes and back lanes, only in villages big enough to need them."""
 made=[]
 hard=join([pit,dense,*sites.values(),*grounds,r['sub'],water.buffer(.012),tracks.buffer(.01),freeway.buffer(.03),park,wall.buffer(.05)]);sh.prepare(hard)
 for i,g in enumerate(vs):
  if g.is_empty or g.area<.028:continue
  want=1 if g.area<.05 else 2 if g.area<.09 else 4
  c=g.centroid;got=0
  for _ in range(160):
   if got>=want:break
   lines=surf(v);gs=[x for k,x in lines];tree=sh.STRtree(gs)
   near0=[gs[j]for j in tree.query(c.buffer(.55))];net=sh.union_all(near0)
   spine=[x for k,x in lines if k in('avenue','collector','local')and x.intersects(g)]
   if not spine:break
   x=spine[int(rng.integers(len(spine)))];m=x.project(c);d=m+rng.normal(0,.13)
   if not .03<d<x.length-.03:continue
   nodes=sh.points([q for y in near0 for q in(y.coords[0],y.coords[-1])])
   p=x.interpolate(d)
   if sh.distance(nodes,p).min()<.032:continue
   t=vec(x,d);side=rng.choice([-1,1]);w=np.array([-t[1],t[0]])*side;a=rng.normal(0,.22);w=w*np.cos(a)+t*np.sin(a)
   p=pair(p);back=rng.random()<(.55 if g.area>.05 else .25)
   if back:
    # A back lane leaves the road, runs behind the farmyards and comes back.
    l1=rng.uniform(.055,.09);run=rng.uniform(.10,.19)*rng.choice([-1,1]);d2=d+run
    if not .03<d2<x.length-.03:continue
    q=x.interpolate(d2)
    if sh.distance(nodes,q).min()<.032:continue
    q=pair(q);b1=p+w*l1;b2=q+w*l1*rng.uniform(.8,1.2);mid=(b1+b2)/2+w*rng.uniform(-.006,.014)
    l=L([p,b1,mid,b2,q])
   else:
    s=rng.uniform(.07,.14);h=p+w*s*.55;z=h+(w*np.cos(.3*rng.normal())+t*np.sin(.35*rng.normal()))*s*.45
    l=L([p,h,z])
   if hard.intersects(l)or r['wood'].intersects(l)or r['scrub'].intersects(l):continue
   core=substring(l,.024,l.length-(.024 if back else 0))
   if core.distance(net)<.0225 or l.intersection(x).length>1e-6:continue
   v['lane'].append(l);n.append((('Back lane ' if back else 'Yard lane ')+str(len(made)+1),'lane',l));made.append(l);got+=1
   if not back:e[key(P(l.coords[-1]))]='farmyard'
 return made
trees=join([r['wood'],r['scrub']])
def wooded(g):
 ring=g.buffer(.05).difference(g.buffer(.004));return ring.intersection(trees).area/ring.area>.55
def grow(v,vs,rng):
 lines=surf(v);gs=[x for c,x in lines];tree=sh.STRtree(gs);width=dict(avenue=.012,collector=.008,local=.0045,lane=.0025)
 held=join([dense,r['sub'],water.buffer(.008),tracks,freeway,park,wall,r['junctionLand'],pit,*[x.buffer(.03)for x in slips]]);base=held;leafy=join([held,trees]);sh.prepare(base);sh.prepare(leafy)
 done=[];new=[]
 for i,g in enumerate(vs):
  if g.is_empty:new.append(g);continue
  held=base if wooded(g)else leafy  # a forest village clears its own ground
  c=g.centroid;A=g.area;R0=max(.16,1.9*np.sqrt(A))
  ids=[j for j in tree.query(c.buffer(R0),predicate='intersects')if gs[j].distance(c)<max(.09,.9*np.sqrt(A))or gs[j].intersects(g)]
  lots=[];carriage=join([gs[j].buffer(width[lines[j][0]]*.6)for j in ids])
  main0=min(ids,key=lambda j:(['avenue','collector','local','lane'].index(lines[j][0]),gs[j].distance(c)))
  o=gs[main0].interpolate(gs[main0].project(c))
  for j in ids:
   x=gs[j];rank=lines[j][0]
   for side in(1,-1):
    like=rng.lognormal(0,.28)*(1. if j==main0 else 1.3 if rank!='lane'else 1.45)
    d=0.;depth=0;left=0;skew=rng.normal(0,.25);w0=None;d0=None;lean=skew
    while d<x.length-.01:
     f=rng.uniform(.016,.034)
     if left<=0:depth=np.clip(rng.lognormal(np.log(.048 if A<.05 else .056),.30),.026,.105);left=rng.integers(1,5)
     left-=1;b=min(d+f,x.length);mid=x.interpolate((d+b)/2)
     if mid.distance(o)<R0*1.7:
      s=substring(x,d,b);w=np.subtract(s.coords[-1],s.coords[0]);w/=max(np.linalg.norm(w),1e-9);w=np.array([-w[1],w[0]])*side
      a,z=np.array(s.coords[0]),np.array(s.coords[-1]);tt=np.array([w[1],-w[0]])*side
      # Neighbours share a leaning fence. Backs run on from the last yard more often than they step.
      nl=float(np.clip(skew+rng.normal(0,.24),-.7,.7));u0=w*np.cos(lean)+tt*np.sin(lean);u1=w*np.cos(nl)+tt*np.sin(nl)
      da=d0 if d0 is not None and rng.random()<.72 else depth*rng.uniform(.8,1.2);dz=depth*rng.uniform(.72,1.28)
      lot=sh.make_valid(sh.Polygon([a,z,z+u1*dz,a+u0*da]));lean=nl;d0=dz
      if lot.area>1e-5:lots.append((mid.distance(o)*like+rng.uniform(0,.03),lot))
     d=b
  shape=sh.Polygon();lots.sort(key=lambda q:q[0]);other=join(done)if done else sh.Polygon()
  picked=[];tot=0
  for score,lot in lots:
   y=lot.difference(held)
   if other.area:y=y.difference(other.buffer(.05))
   if y.area<.45*lot.area:continue
   picked.append(y)
   if len(picked)%4==0 and sh.union_all(picked).area>=A*.97:break
  shape=sh.union_all(picked,grid_size=1e-7)
  # Close the gaps between yards, keep the steps in the outline.
  shape=shape.buffer(.007,join_style='bevel').buffer(-.007,join_style='bevel').difference(held)
  ps=[sh.Polygon(p.exterior,[h for h in p.interiors if sh.Polygon(h).area>.004])for p in pieces(shape)if p.area>.0014]
  shape=join([p for p in ps if p.distance(o)<.05 or p.area>.004])if ps else sh.Polygon()
  shape=sh.make_valid(shape.simplify(.0025)).difference(held);shape=join([p for p in pieces(shape)if p.area>.0014])
  done.append(shape);new.append(shape)
 return new
def forest(q,vs,new):
 """Square clearings close again round the villages that stand in the woods."""
 rural=join(new);road=join([g.buffer(.009)for c,g in surf(load70('plan')[0])])
 back=join([g.difference(rural.buffer(.012))for g in vs if not g.is_empty and wooded(g)])
 back=join([p for p in pieces(back.difference(road))if p.area>.0004])
 w=q['wood'].difference(rural);sc=q['scrub'].difference(rural)
 deep=join([p for p in pieces(back)if p.distance(q['wood'])<.012])
 return join([w,deep]),join([sc,back.difference(deep)]),back
def fields(q,old,new,v):
 """Land a village gave back becomes gardens and small fields. Land it took leaves the farms."""
 rural=join(new);gone=old.difference(join([rural,q['wood'],q['scrub']]));rng=np.random.default_rng(712)
 farm=[];tone=[]
 idx=set(sh.STRtree(q['farm']).query(rural,predicate='intersects').tolist())
 for i,(g,t)in enumerate(zip(q['farm'],q['tones'])):
  if i in idx:
   for p in pieces(g.difference(rural)):
    if p.area>.00012:farm.append(p);tone.append(t)
  else:farm.append(g);tone.append(t)
 road=join([g.buffer(.0045 if c in('local','lane')else .009)for c,g in surf(v)if g.intersects(gone)])
 from shapely.affinity import rotate
 lines=[g for c,g in surf(v)if c!='lane'];tr=sh.STRtree(lines);n0=len(farm)
 for p in pieces(gone.difference(road)):
  if p.area<.00015:continue
  c=p.centroid;l=lines[tr.nearest(c)];t=vec(l,l.project(c));a=np.degrees(np.arctan2(t[1],t[0]))
  x,y,X,Y=rotate(p,-a,origin=c).bounds;b=x
  while b<X:
   w=rng.uniform(.035,.075)
   for s in pieces(rotate(B(b,y-.01,min(b+w,X+.001),Y+.01),a,origin=c).intersection(p)):
    if s.area>.00012:farm.append(s);tone.append(int(rng.integers(len(m.fields)if hasattr(m,'fields')else 4)))
   b+=w
 arr=np.empty(len(farm),object);arr[:]=farm
 return arr,np.array(tone),len(farm)-n0
def meas(x):
 o=sh.get_coordinates(x.minimum_rotated_rectangle);l=np.sort(np.linalg.norm(np.diff(o,axis=0)[:2],axis=1))
 return x.area*100,l[1]/l[0],x.area/l.prod(),4*np.pi*x.area/x.length**2
def table(vs):return np.round(np.quantile(np.array([meas(max(pieces(g),key=lambda p:p.area))for g in vs if not g.is_empty]),[.1,.5,.9],axis=0),2).tolist()
if __name__=='__main__':
 v,e,n,moved=pickle.loads((cache/'ends71').read_bytes());q=dict(load70('plan')[4])
 rng=np.random.default_rng(int(sys.argv[1])if len(sys.argv)>1 else 1561)
 made=lanes(v,e,n,q['vs'],rng);print('lanes',len(made),round(sum(g.length for g in made),2))
 v,e,n=settle(v,e,n)
 old=join([g for g in q['vs']if not g.is_empty]);new=grow(v,q['vs'],rng)
 # A lane the village never grew along is not built.
 for g in list(made):
  if g.intersection(join(new)).length>.65*g.length:continue
  made.remove(g)
  for x in list(v['lane']):
   if x.hausdorff_distance(g)<1e-5:v['lane'].remove(x)
  n=[t for t in n if t[2].hausdorff_distance(g)>4e-5];e.pop(key(P(g.coords[-1])),None)
 v,e,n=settle(v,e,n);print('lanes kept',len(made))
 print('area ha',round(old.area*100,1),round(join(new).area*100,1));print('ha, long/short, fill, compact');print(table(q['vs']));print(table(new))
 q['vs']=new;q['rural']=sealed(join(new+[wall]));q['built']=sealed(join([q['dense'],q['sub'],q['rural']]))
 q['wood'],q['scrub'],back=forest(q,load70('plan')[4]['vs'],new);print('woods back ha',round(back.area*100,1),'woods',[round(q[k].area-r[k].area,3)for k in('wood','scrub')])
 q['farm'],q['tones'],k=fields(q,old,new,v);print('small fields',k)
 (cache/'grown71').write_bytes(pickle.dumps((v,e,n,moved,made,q)))
