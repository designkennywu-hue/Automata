from inspect67 import *
def items(p,v):
 z=p.z;L0=sh.length(v)*1000;k=np.array([r[3]for r in z['links67']]);street=np.array([r[0]for r in z['links67']]);jit=sh.STRtree(sh.points([a['xy']for a in z['junctions64']]))
 # Run one kerb per side, excluding flat lanes, farm tracks, and the rail galleries. Split allowance at every road link.
 half=np.array([8 if r<10 else 4 if r<49 else 2.5 if p.kinds[r]=='local'else 1.75 for r in street])
 curbs=np.where(np.isin(k,[7,8])|np.isin(street,[750,1233]),0,2);cross=vec([geo(L([(x,y),(a,b)]))for _,x,y,a,b,*_ in z['player66']['crossings']]);ct=sh.STRtree(cross)
 # Single alternating luminaire at road edge, held off doors and slips. Counts are proposed.
 pitch=np.choose(k,[28,30,32,36,32,39,28,0,0,56]);idx=[];chain=[]
 for j,w in enumerate(pitch):
  if w and L0[j]>21:
   n=int(np.ceil((L0[j]-20)/w));idx.extend([j]*n);chain.extend(np.linspace(0,L0[j]-20,n+2)[1:-1]+10)
 idx=np.array(idx);t=np.array(chain)/1e3
 def pos(dt):return sh.get_coordinates(sh.line_interpolate_point(v[idx],t+dt))
 d=pos(.0003)-pos(-.0003);a=pos(0);normal=np.c_[-d[:,1],d[:,0]]/np.maximum(np.linalg.norm(d,axis=1)[:,None],1.e-8)
 xy=a+normal*((half[idx]+.38)*np.where(np.arange(len(t))%2,1,-1)*.001)[:,None];u=sh.points(xy)
 keep=np.ones(len(u),bool)
 for tr,rad in [(p.ft,.0012),(ct,.003),(jit,.008),(sh.STRtree(p.paths),.0025),(sh.STRtree(sh.points(p.doors)),.002),(sh.STRtree(p.rail),.0065),(sh.STRtree(p.net['motor']),.0115),(sh.STRtree(p.net['ramp']),.0065),(sh.STRtree([p.water]),.0005)]:
  keep[tr.query(u,predicate='dwithin',distance=rad)[0]]=False
 active=sh.STRtree(v);ii,jj=active.query(u,predicate='dwithin',distance=.009);keep[ii[sh.distance(u[ii],v[jj])*1000<half[jj]+.22]]=False
 z0=xy[keep];idx=idx[keep];m=np.bincount(idx,minlength=len(v));stop=len(z['junctions64']);gates=len(z['player66']['docks'])
 walls=z['walls65'];length=np.array([G(g).length*1000 for a,b,g in walls]);height=np.array([max(0,min(p.top[i],p.top[j])-max(p.rows[i]['base'],p.rows[j]['base']))for i,j,_ in walls])
 counts=dict(kerbRuns=int(sum(curbs)),kerbKm=round(float(np.dot(curbs,L0))*.001,1),lampProposals=len(z0),markings=len(cross),junctions=stop,docks=gates,shared=len(walls),wallKm=round(length.sum()*.001,1),commonFacesM2=round(float(np.dot(height,length))),types=Counter(int(q['type'])for q in p.rows))
 z['streetKit67']=dict(lampXY=z0,lampLink=idx,kerbSides=curbs,counts=counts)
 write(out/'parts.json',counts);print(counts,flush=True)
def chunks(p):
 # Keep each urban block intact. Group nearby blocks within their own district with breaks at rail, motorway and water.
 z=p.z;f=z['functions66'];ids=np.array([r['district']for r in f]);block=np.array([int(p.m[p.lot[r['id']],0])if 'id'in r else 3000+j for j,r in enumerate(p.rows)]);at=sh.get_coordinates(sh.centroid(p.blocks))
 edges=sh.STRtree([*p.rail,*p.net['motor'],p.water]);cells=[];which=np.zeros(len(f),int)
 for i in np.unique(ids):
  members=np.flatnonzero(ids==i);pending=set(block[members]);groups=defaultdict(list)
  for j in members:groups[block[j]].append(j)
  def here(j):return at[j]if j<3000 else p.at[j-3000]
  while pending:
   start=min(pending,key=lambda j:sum(here(j)));sel=[]
   for b in sorted(pending,key=lambda j:np.linalg.norm(here(j)-here(start))):
    if b!=start and (np.linalg.norm(here(b)-here(start))>.34 or len(sel)+len(groups[b])>280 or len(edges.query(L([here(b),here(start)]),predicate='intersects'))):continue
    sel.extend(groups[b]);pending.remove(b)
   xy=sh.total_bounds(p.fp[sel]);cells.append(dict(id=len(cells),district=i,bounds=xy,floor=min(p.rows[j]['base']for j in sel),top=max(p.top[sel]),count=len(sel)));which[sel]=len(cells)-1
 z['load67']=dict(cells=cells,building=which);write(out/'cells.json',cells)
 print('cells',len(cells),q3([r['count']for r in cells]),max(r['count']for r in cells));return which
def costs(p,v,which):
 z=p.z;kit=z['streetKit67'];lamps=kit['lampXY'];marks=np.array([r[1:3]for r in z['player66']['crossings']]);road=sh.get_coordinates(sh.line_interpolate_point(v,.5,normalized=True));curb=kit['kerbSides']
 def view(n,kind,a,b,reason):
  a=np.array(a);b=np.array(b);ax=(b-a)/np.linalg.norm(b-a)
  def cone(x):
   u=x-a;d=np.hypot(*u.T);return np.where((d<.035)|((u@ax>=d*.76604)&(d<=12.5)),d,np.inf)
  d=cone(p.at);vis=d<np.inf;near=d<=.17;mid=(d>.17)&(d<=.75);far=(d>.75)&vis;roadD=cone(road);ld=cone(lamps);md=cone(marks)
  faces=[int(sum(q))for q in [near,mid,far]];clusters=[len(np.unique(which[q]))for q in [near,mid,far]]
  # One pass. Bulk shells packed by material and distance group. Count street groups by 400 m lots. One silhouette per far building.
  kerbs=int(curb[roadD<=.75].sum());mk=int(sum(md<.75));lm=int(sum(ld<.75));nn=int(sum(ld<=.17));rd=int(sum(roadD<.75));gr=len(np.unique(np.floor(road[roadD<.75]/.4),axis=0));interiors=sum(near[e['building']]for e in z['interiors65'])
  tri=faces[0]*5600+faces[1]*540+faces[2]*30+kerbs*40+mk*32+nn*460+(lm-nn)*40+rd*180+interiors*38000+360000
  calls=clusters[0]*15+clusters[1]*6+clusters[2]*2+gr*12+interiors*52+180
  # Stress a missed transition and extra street material variants independently.
  stress=tri+(5600-540)*int(sum((d>.17)&(d<=.24)))
  return dict(name=n,category=kind,start=a,end=b,keep=reason,km=round(float(np.linalg.norm(a-b)),2),roofs=faces,cells=clusters,kerbs=kerbs,markings=mk,lamps=lm,nearLamp=nn,nearLinks=rd,streetCells=gr,openRooms=int(interiors),tri=int(tri),calls=int(calls),lateTri=int(stress),moreCalls=int(calls+sum(clusters)),visible=np.flatnonzero(vis))
 trials=[]
 for q in z['lookouts66']:
  if not q.get('rest'):trials.append(view(q['name'],'pass',q['start'],q['end'],q['target']))
 for q in z['views66']:trials.append(view(q['name']+' approach','street',q['start'],q['end'],q['name']))
 for q in z['outlooks65'][10:]:trials.append(view(q['name'],'avenue',q['start'],q['end'],'road opening and ridge'))
 for v1 in [0,1,2,4,6,9]:
  a=z['anchors'][v1]
  trials.append(view('Exchange to '+a['name'],'tower',z['anchors'][1]['xy']if v1!=1 else z['anchors'][0]['xy'],a['xy'],'near crown, platforms and '+a['name']))
 for v1 in [0,2,3,6]:
  a=pt(p.paths[8].interpolate(v1/8,normalized=True))
  for j in [0,1,2]:trials.append(view('River walk '+str(v1)+' to '+z['anchors'][j]['name'],'river',a,z['anchors'][j]['xy'],'quay turns, water and bridge'))
 def risk(q):return max(q['tri']/3000000,q['calls']/1500)
 trials.sort(key=risk,reverse=True)
 selected=[r for r in trials[:5]]
 long=next(r for r in trials if 'High heath'in r['name'])
 if long['name']not in [q['name']for q in selected]:selected.append(long)
 for q in trials:q.pop('visible')
 print([(q['name'],q['km'],q['tri'],q['calls'])for q in selected],flush=True)
 write(out/'views-cost.json',dict(worst=selected,all=trials))
 z['speed67']=selected
if __name__=='__main__':
 p=atlas(67);attach(p);prep(p);v,t=raw(p);items(p,v);which=chunks(p);costs(p,v,which);storeplan(p.z,67)

