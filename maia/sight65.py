from build65 import *
def mass():
 z=pickle.load(open(cache/'mass65','rb'));p=Plan(z);p.units=vec(z['jurisdictions']);p.dtree=sh.STRtree(p.units);p.lvl=np.load(home/'levels-64b.npz')['metres']
 return p
def campus(p):
 z=p.z;all0=z['special65']
 clear=uni([G(e['geometry']).buffer(.006) for e in all0]+[G(e['path']).buffer(.003) for e in z['anchors']]+[G(e['hold']) for e in z['steps64']])
 for j,(k,r)in enumerate(dict(z['clearSites'],College=z['civic']['College']).items()):
  g=G(r).difference(clear);size=g.area;ctr=g.representative_point();road=p.st[p.stree.nearest(ctr)]
  dst=road.project(ctr);angle=np.arctan2(*(pt(road.interpolate(min(road.length,dst+.015)))-pt(road.interpolate(max(0,dst-.015))))[::-1])
  i=[32,30,3,28,31,10,30][j]
  w,d,ht=[(92,29,7),(74,21,4),(53,24,3),(100,65,3),(114,37,2),(84,40,1),(60,22,4)][j]
  wing=[]
  for repeat in range(17):
   if sum(q.area for q in wing)>.29*size:break
   h=max(poly(g),key=lambda q:q.area,default=None)
   if h is None or h.area<.001:break
   mid=pt(sh.centroid(sh.maximum_inscribed_circle(h,tolerance=.002)))
   mid=pt(sh.get_point(sh.maximum_inscribed_circle(h,tolerance=.001),0));ang=angle+(np.pi/2 if repeat and j in (0,1,2,6) and repeat%2 else 0)
   bb=next((bb for sc in [1,.84,.68,.55,.42]if h.covers(bb:=oriented(mid,ang,w*sc,d*sc))),None)
   if bb is None:break
   wing.append(bb);g=g.difference(bb.buffer(.012))
   gate=nearest_points(road,bb)[0];door=nearest_points(bb,gate)[0]
   all0.append(dict(name=k+' '+str(repeat+1),site=k,district=int(p.dtree.nearest(door)),type=i,geometry=geo(bb),angle=ang,door=pt(door),gate=pt(gate),base=round(float(app(p.lvl[0],[mid])[0]),2),height=stock[i][5]*ht+1,floors=ht,crown=stock[i][6]))
   ht=max(1,ht-1)
  print(k,len(wing))
def testviews(p,save=True):
 z=p.z;rows=z['shells']+z['special65'];v=vec([r['geometry']for r in rows]);top=np.array([r['height']+r['base'] for r in rows]);tree=sh.STRtree(v)
 def ray(a,b,eye,h,exc=-1,wide=0):
  l=L([a,b]);t=tree.query(l.buffer(wide)if wide else l,predicate='intersects');t=t[t!=exc]
  if len(t):
   w=sh.intersection(l,sh.buffer(v[t],wide)if wide else v[t])
   dist=sh.distance(P(a),w);margin=(eye+(h-eye)*dist/l.length)-top[t]
   blocked=t[margin<0].tolist()
  else:blocked=[]
  u=samp(l,.005);land=app(p.lvl[0],u);ma=np.linspace(eye,h,len(u))-land
  fence=sh.get_coordinates(l.intersection(p.wall.boundary))
  if len(fence):
   wall=min(eye+(h-eye)*np.linalg.norm(fence-a,axis=1)/l.length-app(p.lvl[0],fence)-8)
  else:wall=999
  return blocked,float(min(ma)),float(wall)
 results=[]
 for j,r in enumerate(z['anchors']):
  a=np.array(r['eye']);b=np.array(r['xy']);eye=float(app(p.lvl[1],[a])[0]+1.65+r['raiseEyeM']);h=r['base']+r['height']
  blocked,ground,wall=ray(a,b,eye,h,len(z['shells'])+j)
  results.append(dict(name=r['name'],start=a,end=b,eye=eye,top=h,blockedBy=blocked,ground=ground,wall=wall,clear=not blocked and min(ground,wall)>=0))
 print('rays',[(r['name'],len(r['blockedBy']),round(r['ground'],1),round(r['wall']))for r in results])
 candidates=[]
 for name,k,g in z['named']:
  l=G(g)
  if l.distance(P(.7,-1.2))>.68 or k=='lane':continue
  for a in samp(l,.046):
   if np.linalg.norm(a-[.7,-1.2])>.68 or p.units[9].distance(P(a))>.08:continue
   eye=app(p.lvl[1],[a])[0]+1.65
   angles=np.arange(-np.pi,np.pi,.01309);r=np.arange(.02,9,.025);xx=a+np.stack([np.cos(angles),np.sin(angles)],1)[:,None,:]*r[None,:,None]
   level=app(p.lvl[0],xx.reshape(-1,2)).reshape(len(angles),-1);level[np.max(abs(xx),axis=2)>6.99]=0
   elev=(level-eye)/(1000*r)
   idx=np.argmax(elev,1)
   for b0 in np.argsort(-elev.max(1)):
    if elev[b0,idx[b0]]<.031:break
    if r[idx[b0]]<1.8:continue
    b=xx[b0,idx[b0]];h=level[b0,idx[b0]]
    if tree.query(L([a,b]),predicate='intersects').size>13:continue
    blocked,ground,wall=ray(a,b,eye,h,wide=.0025)
    if min(ground,wall)<-.12 or len(blocked)>18:continue
    candidates.append(dict(name=name,start=a,end=b,eye=eye,top=h,angle=np.rad2deg(np.arctan(elev[b0,idx[b0]])),blockedBy=blocked,ground=ground,wall=wall))
    if len(blocked)<3:break
 print('windows',len(candidates),[(r['name'],len(r['blockedBy']),r['start'].round(2).tolist(),r['end'].round(1).tolist())for r in sorted(candidates,key=lambda r:len(r['blockedBy']))[:5]])
 if not save:return results,candidates
 return results,candidates
if __name__=='__main__':
 p=mass();campus(p);pickle.dump(p.z,open(cache/'campus65','wb'))
 a,b=testviews(p);write(out/'test-rays.json',[a,b])
