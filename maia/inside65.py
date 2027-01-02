from draw65 import *
from source65 import folder0
urls=json.load(open(folder0/'urls.json'));urls.update(json.load(open(folder0/'open.json')))
# District candidates, source, floor number above grade, and rectangular clear modules in metres in walking order.
catalog=[
 ('Lantern stall','London · BDC gallery bay','bdc0.png',1,[2,6,13],0,[('Sales',4.67,7.02)],'Pull the stand into a narrow front. Two openings let handcarts turn inside.'),
 ('Arcade studio','London · Cubitt Building','studio2.png',18,[18,2,5,17],1,[('Bath',2.03,1.88),('Studio',5.14,4.32)],'A side lift bypasses the counter. Keep the window desk on the lane side.'),
 ('Merchant flat','Upper Dicker · Village Shop','store.jpg',5,[14,3,20,5],1,[('Kitchen',3.43,3.23),('Bed 1',3.51,3.23),('Living',5.06,3.75),('Bed 2',3.75,2.90)],'Separate residents from morning deliveries with a recessed lobby.'),
 ('Sky flat','Poole · Altitude 50','pent6.png',0,[0,9,6],7,[('Lounge',5.06,4.87),('Bed 1',4.97,3.50),('Bed 2',4.03,3.39),('Bed 3',5.39,2.43),('Kitchen',4.87,3.45)],'Pair a living bay and a desk room on the street. Reserve the lift beside the stair.'),
 ('Mill repair','Bristol · Kingswood','garage1.png',13,[10,4,17],0,[('Tools',7.59,2.55),('Repair',7.59,4.84),('Bench',7.51,3.81)],'Keep the three rooms in line. Move small deliveries into the side aisle.'),
 ('Dispatch office','Stow · Parklands House','office5.png',16,[9,11,16,8],0,[('Dispatch',8.41,5.30),('Archive',3.26,2.26),('Office',6.43,3.13)],'Allow a courier to return past the archive without walking through desks.'),
 ('Farm store','Upper Dicker · Village Shop barn','store.jpg',-1,[23,25,27,21],0,[('Garage',4.70,3.64),('Packing',4.72,3.55),('Store',3.76,2.44)],'Separate carts from the packing table. Meet the farm road at a second door.'),
 ('Club hall','London · Dutch Hall','dh0.png',10,[4,10],0,[('Reception',16.4,10.8),('Library',9.9,3.6)],'The side library makes a quieter return route after the evening market.'),
 ('Bank lobby','London · Glaziers Hall','glaziers1.png',0,[0,9],0,[('Foyer',18.59,5.81),('Bridge',11.35,5.89),('Thames',7.87,3.84)],'Return from the public counter by the river gallery, outside the private lift line.'),
 ('Platform atrium','London · BDC','bdc0.png',9,[31],0,[('Atrium',42.7,19.75),('Room C',7.4,8.65)],'Leave the long span clear for changing trains. Add a waiting room beside the return aisle.'),
 ('Tea counter','Upper Dicker · Village Shop','store.jpg',11,[11,13,3,7],0,[('Counter',11.19,9.95),('Kitchen',4.45,3.49)],'Retain the counter envelope and set the kitchen beside it. The evening door faces the market.')]
def register():
 rows=[]
 for name,site,file,d,ks,level,mods,desc in catalog:
  link=urls[file if file.endswith('jpg')else file[:-5]+'.pdf']
  rows.append((site,'[Plan]('+link+')',', '.join(n+f' {w} × {h} m'for n,w,h in mods),name,desc))
 refs('B65 · Interior modules',rows)
def rectpack(mods,upper):
 # Each module is full size. Two facing rows with street vestibule and an uninterrupted return corridor.
 shapes=[]
 for n in range(1,len(mods)+1):
  for flipped in [False,True]:
   rooms=[(nm,d if flipped else w,w if flipped else d)for nm,w,d in mods]
   left,right=rooms[:n],rooms[n:];span=max(w for nm,w,d in left)
   aisle=2.25;w0=span+aisle+max((w for nm,w,d in right),default=0)+.65;bot=4.35 if upper else 2.42
   if upper and w0<6:continue
   units=[];passx=.32+span+aisle*.5;length=0
   for row,sign in [(left,-1),(right,1)]:
    y=bot
    for nm,w,h in row:
     x=passx+sign*(aisle/2);units.append([nm,min(x,x+sign*w),y,w,h,sign]);y+=h+.2
    length=max(y,length)
   if upper:
    units.extend([['Lift',.22,.22,2,2,0],['Stair',w0-2.58,.22,2.35,3.85,0]])
   shapes.append((w0,length+.3,units,passx))
 return sorted(shapes,key=lambda x:x[0]*x[1])
def fit(p,n,record,busy):
 name,site,file,d,ks,level,mods,desc=record
 def valid(e):return (e['district']==d if d!=-1 else e['district']>=66 and e['district']!=112)and e['type'] in ks and e['floors']>level
 if n==9:ids=[p.limit+t for t in range(64,81)]
 else:ids=[j for j,e in enumerate(p.z['shells'])if valid(e)and j not in busy]
 shapes=rectpack(mods,level);sizes=dims(p.fp[ids]);low=min(x[0]*x[1]for x in shapes)
 for q in np.argsort(abs(sh.area(p.fp[ids])*1e6/low-1.8)):
  if sizes[q,0]<min(min(x[:2])for x in shapes):continue
  j=ids[q];e=p.rows[j];g=p.fp[j];lot=p.lot.get(e.get('id'))
  u=pt(g.centroid);a=e['angle'];X,Y=coords(np.array([a]));xx=X[0];yy=Y[0]
  if lot is not None:
   m=p.m[lot];gate=m[3:5];road=int(m[2]);land=p.v[lot]
  else:
   gate=np.array(e['gate']);road=int(p.stree.nearest(P(gate)));land=G(p.z['clearSites']['Central'])
  if (np.dot(yy,u-gate)<0)!=(n==9):yy=-yy
  matrix=np.array([xx,yy]);local=lambda v:np.round((np.asarray(v)-u)@matrix.T*1000,7)
  world=lambda a:np.round(u+np.array(a)@matrix/1000,11)
  bb=sh.transform(g,local);x0,y0,x1,y1=bb.bounds
  for w,h,mods0,xp in shapes:
   if w>x1-x0 or h>y1-y0:continue
   for y in [y0+.27,(y0+y1-h)*.5,y1-h-.3]:
    for x in [(x0+x1-w)*.5,x0+.28,x1-w-.28]:
     if not bb.covers(B(x-.15,y-.15,x+w+.15,y+h+.15)):continue
     def front(u0):
      ll=sh.get_coordinates(bb.boundary.intersection(L([(x+u0,y),(x+u0,y0-3)])))
      return ll[ll[:,1].argmax()] if len(ll)else None
     a0=front(w*.27);a1=front(w*.73)
     if a0 is None or a1 is None:continue
     if not bb.buffer(.01).covers(L([a0,[a0[0],y+1.5]])) or not bb.buffer(.01).covers(L([a1,[a1[0],y+1.5]])):continue
     if level:
      a0=front(1.22);a1=front(w-1.42)
      if a0 is None or a1 is None:continue
     door=world(a0);other=world(a1)
     street=nearest_points(p.st[road],P(door))[0]
     street2=nearest_points(p.st[road],P(other))[0]
     if n==9:
      # The station uses a free facade. Find its closest reachable street, keeping entrances clear of all other shells.
      cand=p.stree.query(P(door),predicate='dwithin',distance=.31)
      pair=sorted((p.st[i].distance(P(door)),i)for i in cand)
     else:pair=[(0,road)]
     for _,rd in pair:
      in0=pt(nearest_points(p.st[rd],P(door))[0]);out0=pt(nearest_points(p.st[rd],P(other))[0])
      outside=sh.multilinestrings([[in0,door],[out0,other]])
      if any(i!=j for i in p.ft.query(outside,predicate='intersects'))or outside.intersects(p.water):continue
      if (g.intersection(outside)).length>1e-7:continue
      if n==9 and any(outside.intersects(u) for u in p.rail):continue
      if n!=9 and (P(in0).distance(P(door))>.03 or P(out0).distance(P(other))>.03):continue
      rooms=[];wc=[]
      for tag,l,b,w1,h1,sign in mods0:
       q1=B(x+l,y+b,x+l+w1,y+b+h1)
       rooms.append(dict(name=tag,size=[w1,h1],geometry=geo(sh.transform(q1,world)),entry=world([x+xp+sign*1.125,y+b+h1/2]) if sign else world([x+l+w1/2,y+b+h1])))
       if sign:wc.append((b+h1/2,sign))
      # Walk the aisle and visit a room on either side. Stairs and lifts have a separate vertical record.
      u0=x+xp;top=max(t[0]for t in wc);v0=y+(4.22 if level else 1.20)
      walk=[a0,[a0[0],v0],[u0-.47,v0]]
      for h0,sg in sorted(wc):
       if sg==-1:
        depth0=next(r[3] for r in mods0 if r[-1]==sg and abs(r[2]+r[4]*.5-h0)<.001)
        walk.extend([[u0-.47,y+h0],[u0-1.125-depth0*.69,y+h0],[u0-.47,y+h0+.01]])
      walk.extend([[u0-.47,y+top+.35],[u0+.47,y+top+.35]])
      for h0,sg in sorted(wc,reverse=True):
       if sg==1:
        depth0=next(r[3] for r in mods0 if r[-1]==sg and abs(r[2]+r[4]*.5-h0)<.001)
        walk.extend([[u0+.47,y+h0],[u0+1.125+depth0*.69,y+h0],[u0+.47,y+h0-.01]])
      walk.extend([[u0+.47,v0],[a1[0],v0],a1]);ll=L(world(walk))
      if not g.buffer(1e-8).covers(ll):continue
      walk=world(walk);up=e.get('storey',7)*level;full=L([in0,*walk,out0])
      return dict(name=name,source=site,page=file,building=j,serial=e.get('id'),district=e['district'],road=rd,level=level,rise=up,outer=geo(outside),doors=[door,other],rooms=rooms,inside=geo(ll),path=geo(full),distance=full.length*1000+2*up,comment=desc)
def place():
 p=atlas();busy=set();results=[]
 for i,e in enumerate(catalog):
  r=fit(p,i,e,busy)
  if r is None:print('FAILED',i,e[0],flush=True);continue
  busy.add(r['building']);results.append(r);print(i,r['name'],r['building'],r['serial'],r['road'],round(r['distance']),flush=True)
 write(out/'inside.json',results)
if __name__=='__main__':place()
