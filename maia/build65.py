from types65 import *
from shapely.affinity import rotate
from itertools import combinations
from scipy.optimize import linear_sum_assignment
from shapely.ops import nearest_points
types=json.load(open(out/'types.json'))
def survey(n=65):
 z=loadplan(n);p=Plan(z);p.units=vec(z['jurisdictions']);p.dtree=sh.STRtree(p.units)
 p.v=vec(z['titles']);p.m=np.array(z['front']);p.owner=p.m[:,1].astype(int)
 p.lvl=np.load(home/'levels-64b.npz')['metres'];p.centres={u['id']:u for u in z['centres']}
 return p
def mixes(p):
 keys=[[0,9,28,6,2],[2,18,13,6],[28,3,7,19],[17,6,18,3],[10,4,14,19],[14,3,5,20],[12,1,19,5],[11,7,1,6],[8,4,13,19],[9,7,28,2,1],[4,10,21,5],[11,13,3,7],[12,18,5,22],[10,4,17,21],[21,19,14,7],[15,3,13,22],[16,8,9,11],[5,17,6,21],[18,2,5,17],[19,28,6,11]]
 mix=dict(enumerate(keys));mix[112]=[26,18,5,11,7]
 # Assign the neighbourhoods by fit to their frontage, distance to the centre, field, water and railway and recorded settlement history.
 for ids0,options in [([d for d in p.centres if 20<=d<66],[5,12,13,14,19,20,21,22,24,11,4,15]),([d for d in p.centres if d>=66 and d!=112],[20,21,22,23,24,25,27,11,14,15,13])]:
  combos=[c for l in [3,4]for c in combinations(options,l)if set(c)&{20,22,21,14,5,12,19}and (ids0[0]<66 or set(c)&{23,25,27,15}) and (ids0[0]>=66 or set(c)&{5,14,20,21,22})]
  cost=[]
  for d in ids0:
   a=p.centres[d];u=P(a['focus']);tag=a['name']+' '+a['origin'];w=np.percentile(p.m[p.owner==d,6],[20,50,80]);v=u.distance(P(0,0));track=min(sh.distance(p.rail,u));farm=min(sh.distance(p.farm,u));wet=u.distance(p.water)
   pick0={4:'Found|Shed|Engineer|Cutler|Cable|Mill|goods',11:'Scale|Toll|Lock|Grain|halt|Ferry',13:'Stall|Baker|Malt|goods|market',15:'Nursery|Garden|Hops|Orchard|Farm',19:'halt|stop|College|Station',14:'Pool|Willow|Reservoir|garden|Hill|school',21:'Stable|Beech|Brew|Grange|Cricket',12:'Hill|Stone|Pit|Ranger'}
   def score(c):
    import re
    span=np.array(sorted(stock[i][2]for i in c));fit=np.mean(abs(w*.8-np.percentile(span,[10,50,90])))
    bonus=sum(3 for k,pat in pick0.items()if k in c and re.search(pat,tag,re.I))
    bonus+=sum([max(0,1-track)*2*(19 in c or 4 in c),max(0,1-farm)*(15 in c or 22 in c),max(0,1-wet)*(11 in c or 14 in c),.3*(v>4)*(20 in c or 25 in c)])
    return fit-bonus+abs(len(c)-(4 if a['area']>120000 else 3))*.7+.03*sum(abs(k-21)for k in c)
   cost.append([score(c)for c in combos])
  for i,j in zip(*linear_sum_assignment(cost)):mix[ids0[i]]=list(combos[j])
 assert len(set(tuple(sorted(v))for v in mix.values()))==len(mix)
 return mix
def coords(a):
 along=np.c_[np.cos(a),np.sin(a)];return along,np.c_[-along[:,1],along[:,0]]
def oriented(centre,angle,w,d):
 v,n=coords(np.atleast_1d(angle));xy=np.array(centre)[None,:]+(np.array([[-1,-1],[1,-1],[1,1],[-1,1]])*[w,d]/2000)@np.r_[v,n]
 return sh.Polygon(xy)
def reserve(p):
 keep=uni([G(q['hold'])for q in p.z['steps64']]);caps=defaultdict(lambda:999)
 for e in p.z['steps64']:
  for i,h in e['limits']:caps[i]=min(caps[i],h)
 rules=[];towers=[];links=[]
 for j,e in enumerate(p.z['anchors']):
  g=P(e['xy']);door=P(e['gate']);a=np.arctan2(*(pt(g)-pt(door))[::-1])-np.pi/2
  w,d=[(61,48),(33,34),(17,12),(96,42),(13,13),(17,11),(68,22),(14,14),(23,9),(19,11)][j]
  area=oriented(pt(g),a,w,d)
  # Anchor axis stays at B63. Pull the rear of the bank pad back from the kerb, retaining its corner spire.
  if j==1:area=oriented(pt(g)+(pt(g)-pt(door))*.99,a,31,29)
  for line0 in p.st[p.stree.query(area.buffer(.014))]:
   i=int(p.stree.nearest(line0.interpolate(.5,normalized=True)))
   area=area.difference(line0.buffer([.012,.008,.0045,.0025][['avenue','collector','local','lane'].index(p.kinds[i])]))
  area=max(poly(area),key=lambda g:g.area)
  assert area.distance(g)<.0001,(j,area.distance(g))
  links.append(G(e['path']).buffer(.00125))
  towers.append(dict(name=e['name'],site='landmark',district=int(p.dtree.nearest(g)),type=[30,0,26,31,10,11,19,18,2,15][j],geometry=geo(area),angle=a,door=pt(nearest_points(area,door)[0]),gate=e['gate'],base=e['base'],height=e['height'],floors=[4,49,5,2,1,3,3,2,1,1][j],crown=['battlements','spire','bell','vault','chimney','ridge','canopy','arch','awning','glass'][j]))
  rules.append(area.buffer(.0018))
 hold=uni([keep,*rules,*links,p.wall.boundary.buffer(.006)])
 return hold,np.array([caps[j]for j in p.z['titleIDs']]),towers
def newplan(p):
 mix=mixes(p);write(out/'mix.json',mix)
 hold,caps,towers=reserve(p)
 rng=np.random.default_rng(7065);m=p.m;n=len(m);a=m[:,5];pivot=m[:,3:5];owner=p.owner;v0,n0=coords(a)
 centre=sh.get_coordinates(sh.centroid(p.v));dr=np.sign(np.sum((centre-pivot)*n0,axis=1));n0*=dr[:,None]
 typ=np.zeros(n,int)
 for d,l in mix.items():
  ix=np.where(owner==d)[0];sl=np.array([stock[i][2] for i in l])
  fi=abs(np.log((m[ix,6]*.87)[:,None]/sl[None,:]))+rng.uniform(-.46,.46,(len(ix),len(l)))
  for t,k in enumerate(l):
   if k in (2,7,9,13,19,28,11):fi[:,t]-=(m[ix,9]+(m[ix,2]<49))*.22
   if k==0:fi[:,t]+=np.linalg.norm(centre[ix]-[1.48,-.52],axis=1)*.39
   if k in (23,25,4,10,16,8):fi[:,t]-=.12
  typ[ix]=np.array(l)[fi.argmin(1)]
  for j,k in enumerate(l):
   if np.sum(typ[ix]==k)<2:typ[ix[np.argsort(fi[:,j])[:2]]]=k
  for k in l:
   if k not in typ[ix]:typ[next(i for i in ix if sum(typ[ix]==typ[i])>2)]=k
 nominal=np.array([s[2:6]for s in stock])[typ];width,depth,fl,storey=nominal.T
 corner=m[:,9]==1;dense=(owner<20)|(owner==112)
 inset=np.where(corner,.32,np.where(dense,.58,1.32))
 lots=sh.buffer(p.v,-inset/1000,join_style='mitre')
 ix=sh.STRtree(lots).query(hold,predicate='intersects');lots[ix]=sh.difference(lots[ix],hold)
 start=np.where(corner,.12,np.where(dense,rng.uniform(.1,1,n),rng.uniform(1.0,4,n)))+inset
 w=np.minimum(np.maximum(width*rng.uniform(.85,1.34,n),m[:,6]*np.where(corner,1.3,np.where(dense,.75,.51))),m[:,6]*1.45)
 depth=np.minimum(np.array(depth)*rng.uniform(.88,1.35,n),m[:,7]*.97)
 # Project bars into the title, turn a deep return at corners, keep the front face parallel to the street.
 def maskshape(xy):
  return sh.polygons(pivot[xy[0],None,:]+(v0[xy[0],None,:]*(w[xy[0],None,None]*np.array(xy[1])[None,:,None])+n0[xy[0],None,:]*(start[xy[0],None,None]+depth[xy[0],None,None]*np.array(xy[2])[None,:,None]))/1000)
 templates={'bar':([-.5,.5,.5,-.5],[0,0,1,1]),'L':([-.5,.5,.5,.04,.04,-.5],[0,0,1,1,.57,.57]),'U':([-.5,.5,.5,.19,.19,-.19,-.19,-.5],[0,0,1,1,.46,.46,1,1]),'step':([-.5,.5,.5,.34,.34,-.38,-.38,-.5],[0,0,.57,.57,1,1,.72,.72]),'twin':([-.5,.5,.5,.06,.06,-.06,-.06,-.5],[0,0,1,1,.69,.69,.89,.89]),'podium':([-.5,.5,.5,.35,.35,-.5],[0,0,1,1,.87,.87])}
 shapes=np.array([stock[k][7]for k in typ]);raw=np.empty(n,object)
 for shape,(x,y)in templates.items():
  ii=np.where(shapes==shape)[0];raw[ii]=maskshape((ii,x,y))
 foot=sh.intersection(lots,raw)
 for k in np.where(sh.get_type_id(foot)!=3)[0]:foot[k]=max(poly(foot[k]),key=lambda g:g.area,default=sh.Polygon())
 possible=(sh.area(foot)>24e-6)&(sh.area(sh.buffer(foot,-.00156))>1e-6)
 base=app(p.lvl[0],centre);fl=np.maximum(1,np.rint(fl*rng.uniform(.70,1.30,n)))
 fl[owner>=20]=np.minimum(fl[owner>=20],np.where(owner[owner>=20]==112,3,np.where(owner[owner>=20]>=66,2,4)))
 crown=np.array([dict(terrace=.8,flat=.4,hip=1.9,ridge=2.05,glass=1.1,skillion=1,saw=1.6,mansard=2.2,steep=2.75)[stock[k][6]]for k in typ])
 # Height / area controls on narrow sites
 ix=np.where(typ==0)[0];fl[ix]=np.minimum(fl[ix],np.floor(np.sqrt(sh.area(foot[ix])*1e6)*1.28))
 fl=np.minimum(fl,np.floor((caps-crown)/storey))
 low=(fl<1)&(caps>=4.5);fl[low]=1;storey[low]=3.6;crown[low]=.8
 possible&=(fl>=1)
 h=fl*storey+crown
 ids=np.where(possible)[0];doors=sh.get_coordinates(sh.get_point(sh.shortest_line(foot[ids],sh.points(pivot[ids])),0))
 rows=[dict(id=int(p.z['titleIDs'][j]),district=owner[j],street=int(m[j,2]),type=typ[j],base=round(float(base[j]),2),height=round(float(h[j]),2),floors=int(fl[j]),storey=storey[j],angle=a[j],door=door,geometry=geo(foot[j])) for j,door in zip(ids,doors)]
 print(len(rows),'corner',sum(possible&corner),sum(corner),len(towers),flush=True)
 p.z.update(mix65=mix,shells=rows,special65=towers,types65=types)
 return p
if __name__=='__main__':
 p=newplan(survey());pickle.dump(p.z,open(cache/'mass65','wb'))
