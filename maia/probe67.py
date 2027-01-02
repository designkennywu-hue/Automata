from gate67 import *
from shapely.ops import substring
def topology(p):
 z=p.z;print(z['motorProfiles']['fields'],z['motorProfiles']['events'][:2]);print('entry',str(z['railWorks']['entries'][0])[:190],str(z['heights']['waterRoad'][0])[:150])
 print('road',str(z['links64'][:1]),z['slips'][-1][:3],z['passes']['lookouts'][4])
 print('ends',len(z['ends']),Counter(a[2]for a in z['ends']).most_common(6))
 print('paths',[(round(min(sh.distance(p.st,P(g.coords[0])))*1000,1),round(min(sh.distance(p.st,P(g.coords[-1])))*1000,1),round(min(sh.distance(p.stations,P(g.coords[0])))*1000,1),round(min(sh.distance(p.stations,P(g.coords[-1])))*1000,1))for g in p.paths])
 print('levels',str(z['railProfiles']['grades'])[:235]);print('wall',z['walls65'][0][0:2]);print('road links',Counter(r[3]for r in z['links64']));print('in z',str(z['exits'][0]['traces'][0])[:150])
 print('ramps',[(i,round(min(sh.distance(p.net['motor'],P(g.coords[0])))*1e3,2),round(min(sh.distance(p.net['motor'],P(g.coords[-1])))*1e3,2),round(min(sh.distance(p.st,P(g.coords[0])))*1e3,2),round(min(sh.distance(p.st,P(g.coords[-1])))*1e3,2))for i,g in enumerate(p.net['ramp'])if i in [0,1,2,3,4,5,40,41,47]])
 print('source',digest(home/'streets-71.json.gz')==z['source71'])
def clearance(p):
 for gs,u,t in [(p.st,np.select([p.kinds==k for k in ['avenue','collector','local','lane']],[12,8,4.5,2.5]),'street'),(p.rail,6,'rail'),(p.net['motor'],11,'motor'),(p.net['ramp'],6,'ramp'),(p.paths,2,'path')]:
  h=sh.buffer(gs,(u-.001)/1000);i,j=p.ft.query(h,predicate='intersects');area=sh.area(sh.intersection(p.fp[j],h[i]))*1e6;print(t,len(i),round(sum(area),3),list(zip(i.tolist(),j.tolist(),area.round(1).tolist()))[:9],flush=True)
 v=p.v;at=p.lt;ids=[p.lot[r['id']]for r in p.z['shells']];miss=sh.area(sh.difference(p.fp[:p.limit],v[ids]))*1e6
 print('outside',sum(miss>.001),max(miss))
def links67(p):
 z=p.z;g=nx.Graph();roads=nx.Graph();L0=[]
 for i,a,b,t,k in z['links64']:
  l=substring(p.st[i],a,b);L0.append(l)
  if l.length==0:continue
  u,v=[tuple(np.round(c,6))for c in [l.coords[0],l.coords[-1]]];g.add_edge(u,v)
  if i not in (750,1233)and not any(e['street']==i and e['role']=='foot'and a<=e['km']<=b for e in z['crossings64']):roads.add_edge(u,v)
 print('network',len(g),nx.number_connected_components(g),nx.number_connected_components(roads))
 ends=np.array([u for u,k in g.degree if k==1]);at=cKDTree(np.array([a[:2]for a in z['ends']])).query(ends)[0];print('ends actual',len(ends),sum(at>.001),ends[at>.001][:8],q3(at*1e3))
 return L0
if __name__=='__main__':
 p=atlas(67);topology(p);links67(p);clearance(p)

