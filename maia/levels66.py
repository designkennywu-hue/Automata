from survey66 import *
from shapely.ops import substring
def terrace(p):
 z=p.z;t=z['large65'][0];g=G(t['geometry']);v=sh.get_coordinates(g);along=(v[1]-v[0]);down=v[2]-v[1];u=np.array(t['centre']);bands=[];centres=[]
 for i in range(5):
  d=-.5+i*.2
  ctr=u+(d+.1)*down
  cell=sh.Polygon([u+along*k+down*h for k,h in [(-.5,d),(.5,d),(.5,d+.2),(-.5,d+.2)]])
  bands.append(dict(shape=geo(cell),metres=round(float(app(p.lvl[0],[ctr])[0]),2)));centres.append(ctr)
 # 2.4 m clear sloping run at each 1.1 m step, with a level traverse from the previous landing.
 ways=[]
 for i in range(4):
  a=centres[i];b=centres[i+1];s=(-1)**i
  x0=a-.148*along*s;x1=b+.148*along*s
  link=L([x0,x1]);ways.append(dict(line=geo(link),slope=abs(bands[i]['metres']-bands[i+1]['metres'])/(link.length*10),stair=geo(L([a+along*.25,b+along*.25]))))
 t.update(terraces=bands,stepFree=ways,courtBuilding=6908,kind='terraced loggia',activate='Five shelves meet the hearing entrance of the Petitions Office. Take the cross stair or the sloping walks. The loggias shelter the queue.')
 print('levels',[e['metres']for e in bands],[round(q['slope'],2)for q in ways])
 # Shallow arcade inside the building front. A second door opens onto the court, the street door remains.
 i=6908;g0=p.fp[i];a0=pt(g0.centroid);e=sh.get_coordinates(g0);segments=[L([aa,bb]) for aa,bb in zip(e,e[1:])];long=[l for l in segments if l.length>.008]
 def rank(l):return l.distance(g)+l.centroid.distance(g)-l.length*.15
 face=min(long,key=rank);door=pt(face.centroid);dg=nearest_points(g,face.centroid)[0]
 path0=L([door,dg]);print('links',path0.length,p.ft.query(path0,predicate='intersects'),[(r.length,r.distance(g)) for r in long])
 tr={r['number']:r for r in z['transitions65']}
 recess=face.buffer(.00275,cap_style='flat').intersection(g0);tr[0].update(geometry=geo(recess),site='Petitions Office · High Court',building=i,front=geo(face),profile=[2.75,3.42],door=door,access=geo(path0))
 # Door is centred at the south approach as it passes the actual edge.
 market=z['large65'][1];l=G(market['entries'][0]['line']);wall=G(market['geometry']).boundary;entry=l.intersection(wall);x=l.project(entry)
 tr[8].update(geometry=geo(substring(l,x-.0018,x+.0018).buffer(.0023,cap_style='flat')),site='Scales · street 2767',through=geo(l),door=pt(entry))
 # Find two opposed real walls enclosing a passage between the street and a common court.
 candidates=[]
 for i in np.where((p.owner==1)|(p.owner==18)|(p.owner==11))[0]:
  j=p.id.get(z['titleIDs'][i])
  if j is None:continue
  a=p.fp[j]
  for k in p.ft.query(a,predicate='dwithin',distance=.0058):
   if k<=j or k>=p.limit or p.rows[j]['street']!=p.rows[k]['street']:continue
   b=p.fp[k];gap=a.distance(b)
   if gap<.003:continue
   u0,v0=nearest_points(a,b);mid=(pt(u0)+pt(v0))/2
   road=p.st[p.rows[j]['street']];start=pt(nearest_points(road,P(mid))[0]);d=mid-start;norm=np.linalg.norm(d)
   if norm>.016 or norm<.002:continue
   l=L([start,start+d/norm*(norm+.015)])
   if len(p.ft.query(l,predicate='dwithin',distance=.00135)):continue
   end=pt(l.interpolate(l.length));idx=p.rt.nearest(P(end))
   if p.rr[idx].distance(P(end))>.0005:continue
   candidates.append((abs(gap-.0042),int(j),int(k),l,gap,int(idx)))
 print('passages',len(candidates))
 if candidates:
  _,j,k,l,w,idx=min(candidates,key=lambda v:v[0]);tr[2].update(site=p.names[p.rows[j]['district']]+' · street '+str(p.rows[j]['street']),geometry=geo(l.buffer(.0013,cap_style='flat')),profile=[2.6,0],between=[j,k],back=idx,through=geo(l),gap=w*1000)
 else:del tr[2]
 z['transitions65']=list(tr.values());write(out/'terrace.json',t);write(out/'transitions.json',z['transitions65'])
if __name__=='__main__':
 p=atlas();terrace(p)
