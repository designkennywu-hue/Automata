from common65 import *
from shapely.ops import nearest_points
def build(p):
 z=p.z;faces=p.units;tr=p.ft
 v=p.fp;ctr=sh.points([r['focus']for r in z['centres']]);gardens=sh.STRtree(p.farm)
 tags=[0,1,0,5,5,2,2,3,3,4,5,1,7,5,6,2,5,5,1,4]
 words=['steps','arcade','porch','lobby','work terrace','gallery','school stoop','riverside seats','dock apron','taxi court','trade gate','hall','ledge','shed apron','play steps','nursery','goods ramp','loom yard','drying court','platform']
 ground=sh.STRtree(np.r_[sh.buffer(p.net['motor'],.012),sh.buffer(p.net['ramp'],.007),sh.buffer(p.rail,.006),[p.water],sh.buffer(p.st,[.012 if i<10 else .008 if i<49 else .0045 if p.kinds[i]=='local'else .0025 for i in range(len(p.st))])])
 barriers=sh.STRtree(np.r_[p.fp,sh.buffer(p.net['motor'],.012),sh.buffer(p.net['ramp'],.007),sh.buffer(p.rail,.006),[p.water,G(z['wallPlan']['axis']).buffer(.001)]])
 data=[];ledger=[]
 for d,place in p.centres.items():
  g=faces[d];centre=P(place['focus']);tag=place['name'];ii=np.where(p.owner==d)[0]
  use=tags[d]if d<20 else 1 if d==112 else 7 if d>=66 else 4 if 'halt'in tag or 'stop'in tag else 5 if any(v0 in tag for v0 in ['Cable','Found','Shed','Engineer','Brew'])else 3 if g.distance(p.water)<.03 else 6 if g.area>.22 else 2
  desc=words[d] if d<20 else ('clock garden'if d==112 else ('barn porch' if 23 in z['mix65'][str(d)]else 'pump green')if d>=66 else ['court','trading step','garden walk','water stair','station porch','trade yard','ball court','walled garden'][use])
  # Strict interior test. Search block pockets near existing doors, keep the clearest pedestrian way to the street.
  options=[]
  for idx in np.argsort(sh.distance(centre,sh.points(p.m[ii,3:5])))[:1400]:
   i=ii[idx];m=p.m[i];a=P(m[3:5]);road=int(m[2]);l=p.st[road];b=nearest_points(l,a)[0];dist=a.distance(b)
   if dist<.0011:continue
   unit=(pt(a)-pt(b))/dist
   for sign in ([-1,1,-.6,.6,0,-1.33,1.33]if d==2 else [-1,1]):
    xy=pt(a)+(.0042 if d==2 else .006)*unit+sign*min(m[6]*.00054,.013)*np.array([unit[1],-unit[0]])
    h=P(xy);mid=nearest_points(l,h)[0]
    if mid.distance(h)>.034 or not g.covers(h):continue
    start=P(pt(mid)+unit*(.012 if road<10 else .008 if road<49 else .0045 if p.kinds[road]=='local'else .0025))
    radius=min(ground.geometries[ground.nearest(h)].distance(h),barriers.geometries[barriers.nearest(h)].distance(h),g.boundary.distance(h),.015)
    if radius<.00155:continue
    way=L([mid,h])
    if len(barriers.query(way,predicate='dwithin',distance=.00092)):continue
    score=1000*radius-3*centre.distance(h)+.4*(road<49);options.append((score,i,pt(h),radius*1000,way))
   if len(options)>22:break
  if not options:print('missing',d,flush=True);continue
  _,i,u,r,way=max(options,key=lambda q:q[0]);road=int(p.m[i,2]);x=P(u);k=p.stree.nearest(x)
  lane=min([(p.st[k].distance(x),int(k))for k in p.stree.query(x,predicate='dwithin',distance=.45)if p.kinds[k]in ['lane','local']],default=(0,int(k)))[1]
  avenue=int(sh.STRtree(p.st[:49]).nearest(x))
  # Reserve a 1.8 m walk and a widened passing bay. Measure the nearest full public room, including the ones set inside the block.
  wing=way.buffer(.0009,cap_style='flat');room=x.buffer(r/1000)
  neigh=p.rt.query(g,predicate='intersects')
  pockets=[k for k in neigh if z['rear'][k]['district']==d and p.rr[k].area>.00002]
  big=max(pockets,key=lambda k:p.rr[k].area,default=None)
  if big is None:
   big0=max([v0 for v0,i0 in zip(p.fp,p.rows)if i0['district']==d],key=lambda g:g.area);kind='shared hall'
  else:big0=p.rr[big];kind=z['rear'][big]['use']
  if use==3 and x.distance(p.water)>.06:use=2;desc='rain court'
  desc={9:'departure board',7:'weir bench',8:'porters bench',11:'weighing table',19:'signal seat',16:'loaders shelter',3:'paper awning',1:'night stalls'}.get(d,desc)
  area=big0.area*1e6
  data.append(dict(id=d,name=tag+' '+desc,kind=use,centre=u,geometry=geo(room),access=geo(way),radius=r,road=road,walk=geo(wing),lane=lane,laneM=5 if p.kinds[lane]=='lane'else 4.8 if p.kinds[lane]=='local'else 16,main=avenue,mainM=24 if avenue<10 else 16,large=big,largeM2=area,largeUse=kind,largeAt=pt(big0.representative_point()),reach=1000*centre.distance(x)))
  ledger.append([d,tag,tag+' '+desc,1.8,lane,data[-1]['laneM'],avenue,data[-1]['mainM'],round(2*r,1),kind,round(area),round(1000*P(u).distance(p.st[avenue])),round(1000*x.distance(big0))])
 print('spaces',len(data),q3([r['radius']for r in data]),'small',[(r['id'],r['largeUse'])for r in data if r['large']==None])
 with open(out/'ladder.csv','w')as f:
  a=csv.writer(f);a.writerow('district,place,signature,entry m,lane ID,moving width,main ID,main m,bay m,large space,area m2,m to main,m to large'.split(','));a.writerows(ledger)
 write(out/'places.json',data)
if __name__=='__main__':build(atlas())
