from fix67 import *
from scipy.spatial.distance import pdist,squareform
def raw(p):
 z=p.z;v=[];g=nx.Graph();bike=nx.Graph();links=z['links67'];missing=[];slack=[]
 for i,a,b,t,k in links:
  l=substring(p.st[i],a,b);v.append(l)
  if not l.length:continue
  x,y=[tuple(np.round(u,6))for u in [l.coords[0],l.coords[-1]]];g.add_edge(x,y)
  if i not in [750,1233]and not any(e['street']==i and e['role']=='foot'and a<=e['km']<b for e in z['crossings64']):bike.add_edge(x,y)
 for j,l in enumerate(p.st):
  arr=[(a,b)for i,a,b,t,k in links if i==j]
  if not arr:missing.append(j);continue
  a,b=np.array(arr).T;slack.extend([abs(a[0]),abs(b[-1]-l.length),*abs(b[:-1]-a[1:])])
 ends=np.array([x for x,d in g.degree if d==1]);dead=cKDTree(np.array([q[:2]for q in z['ends']])).query(ends)[0];internal=ends[(dead>.00001)&(np.max(abs(ends),axis=1)<=6)]
 # A T landing may meet the side of a continuous street at an intermediate vertex.
 on=[len(p.stree.query(P(a),predicate='dwithin',distance=.000001))for a in internal]
 rec=dict(nodes=len(g),foot=nx.number_connected_components(g),car=nx.number_connected_components(bike),ends=len(ends),declared=int(sum(dead<.00001)),offMap=int(sum((dead>.00001)&(np.max(abs(ends),axis=1)>6))),touch=internal.tolist(),roadsAtTouch=on,unknown=[x.tolist()for x,n in zip(internal,on)if n<2],maxGapM=max(slack)*1000,missing=missing)
 def split(g):
  for a in internal:
   node=tuple(a)
   for u,w in list(g.edges):
    if u==node or w==node:continue
    if L([u,w]).distance(P(a))<.000001:
     g.remove_edge(u,w);g.add_edge(node,u);g.add_edge(node,w);break
 return np.array(v),rec
def strips(p):
 z=p.z;results={};cases=[('street',p.st,np.select([p.kinds==k for k in ['avenue','collector','local','lane']],[12,8,4.5,2.5]),{}),('rail',p.rail,6,{}),('motor',p.net['motor'],11,{}),('ramp',p.net['ramp'],6,{}),('walk',p.paths,2,{2:41852,9:41849}),('anchor',vec([a['path']for a in z['anchors']]),2,{j:j+p.limit for j in range(10)})]
 for k,v,d,allow in cases:
  mat=sh.buffer(v,d/1e3,quad_segs=16);i,j=p.ft.query(mat,predicate='intersects');pairs=[[int(a),int(b),round(mat[a].intersection(p.fp[b]).area*1e6,5)]for a,b in zip(i,j)if allow.get(a)!=b and mat[a].intersection(p.fp[b]).area>1e-10]
  results[k]=pairs
 return results
def gaps(z,p):
 def at(i,u):return np.interp(p.all[i].project(u),*np.array(z['motorProfiles']['profiles'][i]).T)
 bad=[]
 for ix,(i,j,x,y,t,h,b,need,value)in enumerate(z['motorProfiles']['events']):
  u=P(x,y);a=at(i,u);other=at(j,u)if t in ['merge','stack']else float(app(p.lvl[2 if t=='rail'else 1],[[x,y]])[0])if t!='water'else b
  gap=abs(a-other)
  if (need and gap<need-.0001)or(not need and gap>.001):bad.append((ix,t,i,j,gap,need))
 return bad
def height(z,p):
 ev=z['motorProfiles'];deck=[np.max(abs(np.diff(h)/np.diff(s)))/10 for v in ev['profiles']for s,h in [np.array(v).T]]
 rails=[np.max(abs(np.diff(h)/np.diff(s)))/10 for v in z['railProfiles']['grades']for s,h in [np.array(v).T]]
 street=max(np.max(abs(np.diff(app(p.lvl[1],u))))*(len(u)-1)/(10*g.length)for g in p.st for u in [samp(g,.006)])
 head=[q['rail']-app(p.lvl[1],[q['xy']])[0]-1.8 for q in z['crossings64']if q['role']=='road']
 return dict(controls=len(ev['events']),deckErrors=gaps(z,p),motor=max(deck[:4]),ramp=max(deck[4:]),rail=max(rails),street=street,roadUnderRail=min(head),footUnderRail=min(q['clearM']for q in z['crossings64']if q['role']=='foot'),exits=[q['name']for q in z['exits']if len(q['ramps'])!=4 or q['terminalMiss']>.01 or not q['toCity']or min(q['offToOnM'],q['otherM'])<=0],rampMissM=max(min(min(sh.distance(p.st,P(x))),min(sh.distance(p.net['motor'],P(x))))for g in p.net['ramp']for x in [g.coords[0],g.coords[-1]])*1e3,stationMissM=max(max(p.stations[j].distance(P(g.coords[0])),min(sh.distance(p.st,P(g.coords[-1]))))for j,g in enumerate(p.paths[:8]))*1e3,spans=sum(len([q for q in z['railWorks']['spans']if q[0]==i])for i in range(3)),railEndMissM=[round((max(q[2]for q in z['railWorks']['spans']if q[0]==i)-g.length)*1e3,4)for i,g in enumerate(p.rail)])
def shape(g):
 # Translation, rotation, reflection and start vertex independent edge signatures in cm.
 v=sh.get_coordinates(g)[:-1];d=np.roll(v,-1,axis=0)-v;return tuple(sorted(np.rint(np.hypot(*d.T)*1e5).astype(int)))
def alike(p):
 z=p.z;ff=z['functions66'];rows=[];bids=np.array([p.m[p.lot[e['id']],0]for e in z['shells']],int)
 ab=np.array([r['district']for r in ff]);a=np.array([r['group']for r in ff])
 b=sh.area(p.blocks)*1e6
 for i in p.centres:
  ix=np.where(ab==i)[0];xx=ix[ix<p.limit]
  if not len(xx):continue
  x=np.r_[np.log1p(np.percentile(p.ht[ix],[10,50,90])),np.log1p(np.percentile(b[np.unique(bids[xx])],[10,50,90])),np.log1p(np.percentile(p.m[p.owner==i,6],[10,50,90])),np.bincount(a[ix],minlength=7)/len(ix),np.bincount([p.rows[j]['type']for j in xx],minlength=33)/len(xx)]
  rows.append((i,x))
 A=np.array([r[1]for r in rows]);A=A/np.maximum(A.std(axis=0),.07)
 def pair(A):
  D=squareform(pdist(A));np.fill_diagonal(D,np.inf);i,j=np.unravel_index(D.argmin(),D.shape);return [rows[i][0],rows[j][0],D[i,j]]
 u,v=p.ft.query(p.fp,predicate='dwithin',distance=.003);ix=u<v;u=u[ix];v=v[ix];tags=[shape(g)for g in p.fp]
 pairs=[(i,j)for i,j in zip(u,v)if tags[i]==tags[j]]
 seen={};dups=[]
 for i,g in enumerate(p.blocks):
  s=shape(g)
  if s in seen:dups.append((seen[s],i))
  seen[s]=i
 write(out/'fingerprints.json',rows)
 return dict(closest=pair(A),dense=pair(A[:20]),count=len(A),pairs=len(u),sameRoof=pairs,sameBlocks=dups,distinct=len(set(tags)),neighbourTypes=sum(1 for i,j in zip(u,v)if p.rows[i]['type']==p.rows[j]['type']))
def purpose(p):
 z=p.z;ff=z['functions66'];s={}
 s['missing']=[r['id']for r in ff if not r.get('ground')or r['id']>=len(p.rows)]
 s['missingField']=[r['id']for r in z['fieldUse66']if not r.get('use')];s['empty']=[j for j,b in enumerate(p.blocks)if b.area>.01 and not len(p.ft.query(b,predicate='intersects'))]
 s['station']=not any(r['ground']=='Fire station' and r['district']==112 for r in ff)
 s['food']=max(r['walk']['Food within 200 m'][1]for r in ff if r['homes']and r['district']<20)
 s['drift']=[i for i,r in enumerate(ff)if P(r['door']).distance(p.fp[i])>.00001]
 s['missingStore']=sorted(set(range(20))-set(r['district']for r in ff if r['ground']=='Supermarket'))
 s['yards']=[r['gate']for r in z['school66']if G(r['yard']).area<.001 or p.stree.query(G(r['land']),predicate='intersects').size]
 s['misuse']=[r['id']for r in ff if r['homes'] and r['ground'] in ['School annex','Primary school','Middle school','Fire station','Prison','Works','Hospital','barn','depot']]
 s['access']=[r['id']for r in ff if P(r['entry']).distance(p.st[r['street']])>1e-6]
 s['borders']=int(sh.STRtree(sh.buffer(p.v,-.000001)).query(sh.boundary(p.units),predicate='intersects').shape[1])
 return s
def analyse(p):
 z=p.z
 for r in z['infill67']:
  if r['block']in (293,1957):r['use']='College campus'if r['block']==293 else 'Glasshouse green'
 for i,g in enumerate(p.paths[:8]):
  u=samp(g,.003);h=app(p.lvl[1],u);r=app(p.lvl[2],u[:1])[0];z['railWorks']['entries'][i]=[i,g.length*1000,h[-1],h[0],r,r-h[0]-1.8,abs(h[-1]-h[0])/(10*g.length),r-app(p.lvl[0],u[:1])[0]]
 storeplan(z,67)
 v,t=raw(p);print(t,flush=True);c=strips(p);print(c,flush=True);h=height(z,p);print(str(h)[:550],flush=True);a=alike(p);print(str(a)[:450],flush=True);b=purpose(p);print(str(b)[:400],flush=True)
 write(out/'whole.json',dict(network=t,clear=c,levels=h,similarity=a,uses=b))
 fix65.out=out;audit65.out=out;fix65.check(p,z);audit65.audit(p)
if __name__=='__main__':analyse(atlas(67))

