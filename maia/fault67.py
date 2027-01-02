from inspect67 import *
def breaktest(p):
 z=p.z
 def test():
  # These readers use current records directly. Never take a prior pass flag as evidence.
  f=z['functions66'];w=z['walls65'];s=z['network'];legs=z['links67'];cross=z['crossings64']
  hits=[]
  if any(a['district']==112 and a['ground']=='Fire station'for a in f)==False:hits.append('no gate crew')
  if any(not q.get('ground')for q in f):hits.append('no use')
  if any(G(q['yard']).area<.001 for q in z['school66']):hits.append('no playground')
  if any(a['homes']and a['ground']in ['depot','barn','Fire station','Prison']for a in f):hits.append('house in depot')
  if any(P(r['entry']).distance(p.st[r['street']])>1e-6 for r in f if r['id']in active):hits.append('detached gate')
  if any(r['role']=='foot'and r['rail']-1.8-r['gallery']<3.2999 or r['role']=='road'and r['rail']-1.8-app(p.lvl[1],[r['xy']])[0]<5 for r in cross):hits.append('headroom')
  if any(q['terminalMiss']>.01 or G(q['returnRoad']).length<.005 or min(r[-1]for r in q['traces'])<=0 for q in z['exits']):hits.append('exit without return')
  if gaps(z,p):hits.append('deck conflict')
  if any(P(G(l).coords[0]).distance(p.stations[i])>1e-6 or min(sh.distance(p.st,P(G(l).coords[-1])))>.000001 for i,l in enumerate(z['paths'][:8])):hits.append('station gap')
  if any(min(min(sh.distance(p.st,P(x))),min(sh.distance(p.net['motor'],P(x))))>.000001 for r in s['ramp']for x in (G(r).coords[0],G(r).coords[-1])):hits.append('broken ramp')
  if any(q['type']=='LineString'and not G(q).is_simple for q in s['ramp']):hits.append('crossed ramp')
  starts=np.array([r[1]for r in legs]);ends=np.array([r[2]for r in legs]);index=np.array([r[0]for r in legs]);split=np.diff(index)!=0
  if max(abs(starts[1:]-ends[:-1])[~split],default=0)>1e-6 or max(abs(starts[np.r_[True,split]]))>1e-6 or max(abs(ends[np.r_[split,True]]-sh.length(p.st)))>1e-6:hits.append('broken chain')
  if any(shape(G(z['blocks'][i]))==shape(G(z['blocks'][j]))for i,j in [(0,1),(100,101)]):hits.append('copied block')
  if any(e['height']>caps[e['id']]+.001 for e in z['shells']):hits.append('edge height')
  if any(P(u).distance(p.st[legs[k][0]])<=.002 for u,k in zip(z['streetKit67']['lampXY'][:3],z['streetKit67']['lampLink'][:3])):hits.append('lamp in lane')
  if any(hazards(z['player66']['routes'][i])>.001 for i in (1,2,4)):hits.append('bot in lane')
  for j in active:
   g=G(z['shells'][j]['geometry'])
   if any(k!=j and p.fp[k].intersection(g).area>1e-10 for k in p.ft.query(g,predicate='intersects')):hits.append('overlap')
   if len(p.stree.query(g,predicate='intersects')):hits.append('block in road')
  return sorted(set(hits))
 caps=defaultdict(lambda:1e3)
 for rec in z['steps64']:
  for k,v in rec['limits']:caps[k]=min(caps[k],v)
 active=[0,1,2];pre=test();print('before',pre,flush=True);summary=[]
 def trial(name,obj,key,value):
  backup=obj[key];obj[key]=value
  try:err=test()
  finally:obj[key]=backup
  summary.append(dict(case=name,caught=name in err,found=err))
 f=z['functions66'];trial('no gate crew',f[-2],'ground','hall');trial('no use',f[1],'ground','');trial('no playground',z['school66'][0],'yard',geo(sh.Polygon()))
 r=next(q for q in f if q['homes']>0);trial('house in depot',r,'ground','depot');trial('detached gate',f[0],'entry',[.1,-.1])
 a=next(q for q in z['crossings64']if q['role']=='foot');trial('headroom',a,'gallery',a['rail']-2.9)
 trial('exit without return',z['exits'][0],'returnRoad',geo(L([[0,0],[.001,0]])))
 e=next(e for e in z['motorProfiles']['events']if e[4]=='street');a=z['motorProfiles']['profiles'][e[0]];u=p.all[e[0]].project(P(e[2:4]));idx=np.argmin([abs(x[0]-u)for x in a]);trial('deck conflict',a[idx],1,e[6])
 trial('station gap',z['paths'],0,geo(substring(p.paths[0],0,p.paths[0].length-.016)))
 a=G(z['network']['ramp'][0]);trial('broken ramp',z['network']['ramp'],0,geo(substring(a,.02,a.length)))
 trial('broken chain',z['links67'][0],2,z['links67'][0][2]-.012);trial('copied block',z['blocks'],1,z['blocks'][0])
 i=next(i for i in caps if i in p.id);trial('edge height',z['shells'][p.id[i]],'height',caps[i]+1)
 j=z['streetKit67']['lampLink'][0];trial('lamp in lane',z['streetKit67']['lampXY'],0,p.st[z['links67'][j][0]].coords[0])
 trial('bot in lane',z['player66']['routes'][1],'line',json.load(open(folder(66)/'routes.json'))[1]['line'])
 trial('overlap',z['shells'][0],'geometry',z['shells'][1]['geometry']);trial('block in road',z['shells'][1],'geometry',geo(p.st[21].interpolate(.05).buffer(.005)))
 result=dict(original=pre,planted=summary,restored=test());print('misses',[a['case']for a in summary if not a['caught']],flush=True);write(out/'faults.json',result)
if __name__=='__main__':breaktest(atlas(67))

