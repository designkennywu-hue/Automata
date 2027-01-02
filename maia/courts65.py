from build65 import *
from shapely.ops import nearest_points
def assign(p):
 z=p.z;lots=vec(z['titles']);m=p.m
 # Partition block land by actual new borders, subtract every title including withheld plots separately.
 districts=p.units;b=p.blocks;bi=sh.STRtree(b);li=sh.STRtree(lots)
 old=vec([r['geometry']for r in z['exclusions']]);oi=sh.STRtree(old)
 rear=vec([r['geometry']for r in z['rear']]);ri=sh.STRtree(rear)
 def areas(ix,g):
  ids=ix.query(g,predicate='intersects');return sh.area(sh.intersection(ix.geometries[ids],g,grid_size=.0000001)).sum()*1e6
 ledger=[]
 for i in p.centres:
  g=districts[i];a=areas(bi,g);h=areas(li,g);w=areas(oi,g)
  ledger.append([i,p.names[i],round(a),round(h),round(w),round(a-h-w),round(100*(a-h)/a,2),round(100*(a-h-w)/a,2)])
 with open(out/'middles.csv','w')as f:
  wr=csv.writer(f);wr.writerow('id,district,block m²,active lots,held lots,residual,percent outside active,percent outside all'.split(','));wr.writerows(ledger)
 print([r for r in ledger if r[0]in (17,18,112)])
 ids=p.dtree.nearest(sh.point_on_surface(rear));area=sh.area(rear)*1e6
 wall=p.wall-p.wall.buffer(-.012);bank=p.wall-p.wall.buffer(-.006)
 uses=[];rings=[];nodes=[]
 for j,(g,e,d,a)in enumerate(zip(rear,z['rear'],ids,area)):
  if e['block']in [293,1957]:
   use=next((k for k,gg in z['civic'].items()if G(gg).intersects(g)),'campus entry')
  elif d==112 and g.distance(p.wall.boundary)<.012:use='parapet access and orchard'
  elif a<90:use='gate planting or bin bay'
  elif a<460:use='shared wash yard' if d<20 else 'vegetable beds'
  else:
   room=sh.maximum_inscribed_circle(g,tolerance=.0007);width=room.length*2e3
   k=li.query(g,predicate='dwithin',distance=.0008)
   if width<5.5:use='rear access and rain garden'
   elif d in (17,18,3):use='bindery drying court' if d==18 or d==3 else 'weavers work court'
   elif d in [4,8,10,13,16]:use='loading yard'if width>=13 else 'repair court'
   elif d in [1,11,2,9,0]:use='arcade court' if width<24 else 'market green'
   elif d>=66:use='orchard and store yard'
   elif width>22 and len(k)>12:use='play field'
   elif width>10:use='allotments'
   else:use='rear drying green'
   nodes.append(dict(rear=j,district=d,area=round(a),width=round(width,1),use=use,local=pt(sh.get_point(room,0)),titles=len(k)))
  e.update(district=d,use=use);uses.append(use)
 # Route a foot circuit inside the walls. Leave road openings clear.
 streets=sh.STRtree(p.st);k=streets.query(p.wall.boundary,predicate='intersects');gates=uni([p.st[i].buffer(.013 if i<10 else .009 if i<49 else .005)for i in k])
 ring=p.wall.buffer(-.0036).boundary
 walk=ring.buffer(.00135)-gates;orchard=(bank-walk-gates)-p.wall.boundary.buffer(.0012)
 z['wallPlan']=dict(walk=geo(walk),orchard=geo(orchard),opening=geo(gates.intersection(wall)),axis=geo(p.wall.boundary-gates),metres=ring.length*1000,gateStreets=k.tolist())
 write(out/'common.json',nodes);print(Counter(uses),ring.length,len(k))
 pickle.dump([z['rear'],z['wallPlan']],open(cache/'middle65','wb'))
if __name__=='__main__':assign(survey())
