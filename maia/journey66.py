from sights66 import *
def weave(p,a):
 coords=[a[0]]
 for u,v in zip(a,a[1:]):coords.extend(along(p,u,v)[1:])
 return L(coords)
def details(p,l,interval):
 f=p.z['functions66'];seen=set();result=[]
 for t in np.arange(interval*.5,l.length*1e3,interval):
  x=l.interpolate(t/1e3);near=p.ft.query(x.buffer(min(.15,interval*.00071)),predicate='intersects')
  opts=sorted((x.distance(p.fp[i])+.009*(not f[i].get('enterable',f[i].get('public')))+.008*(f[i]['ground']in seen),int(i))for i in near if i not in seen)
  if opts:
   i=opts[0][1];tag=f[i]['ground'];seen.update([i,tag]);result.append(dict(at=round(t),xy=pt(x),find=tag,building=i,offset=round(1e3*x.distance(p.fp[i]),1),target=p.doors[i]))
  else:
   q=min(p.z['spaces65'],key=lambda q:x.distance(P(q['centre'])))
   near=x.distance(P(q['centre']))<.05
   tag=q['name']if near else 'water edge'if x.distance(p.water)<.06 else 'tree line' if x.distance(p.wood)<.06 else 'field boundary'if min(sh.distance(p.farm,x))<.06 else 'road crest' if app(p.lvl[1],[pt(x)])[0]>360 else 'roadside'
   result.append(dict(at=round(t),xy=pt(x),find=tag,target=q['centre']if near else pt(x)))
 return result
def ground(p):
 z=p.z;streets(p);f=z['functions66'];control={tuple(q['xy']):q['control']for q in z['junctions64']}
 jobs=[];ride=False
 def road(id,job,j,k,mode,speed,vertical=0):
  if ride:
   def weight(u,v,d):return d['m']*(1.9 if p.kinds[d['i']]=='lane' else 1.26 if p.kinds[d['i']]=='local' else 1)
   a=nx.shortest_path(p.g,p.on[j],p.on[k],weight=weight);l=weave(p,a)
  else:l,a=link(p,j,k)
  linkdata=[p.g[u][v] for u,v in zip(a,a[1:])]
  crossings=[(u,control[u])for u in a[1:-1]if u in control]
  delays={'lights':16,'split':11,'priority':3,'refuge':5,'table':2}
  lifts=[q['lift']for q in linkdata if q['lift']is not None];assert not ride or not lifts
  delay=sum(delays[t] for u,t in crossings)+sum(24+sum(e['lift'] for e in z['crossings64'][k]['ends'])for k in lifts)
  if ride:
   sec=sum(v['m']/min(speed,dict(avenue=14,collector=10,local=6,lane=3)[p.kinds[v['i']]])for v in linkdata)
  else:sec=1000*l.length/speed
  data=dict(id=id,job=job,start=j,end=k,mode=mode,speed=speed,lengthM=round(1000*l.length,1),vertical=vertical,seconds=round(sec+delay+vertical/1.1,1),wait=round(delay),line=geo(l),lifts=lifts,controls=crossings,finds=details(p,l,50 if not ride else 400),roads=list(k for k,g in itertools.groupby(v['i']for v in linkdata)))
  jobs.append(data);print(id,data['lengthM'],data['seconds'],lifts,len(data['finds']),flush=True)
 # The cleaner begins on a real tile inside the stall. The short route stays in its room.
 room=z['interiors65'][0]['rooms'][0];g=G(room['geometry']);c=pt(g.centroid);u,v=sh.get_coordinates(g)[:2];edge=(v-u)*.36;l=L([c-edge,c+edge])
 assert g.covers(l)
 jobs.append(dict(id='vacuum',job='Sweep the Lantern stall after closing',start=30740,end=30740,mode='indoor',speed=.65,lengthM=round(1000*l.length,1),vertical=0,seconds=round(l.length*1000/.65,1),wait=0,line=geo(l),finds=[dict(at=1,xy=c,find='lost ticket on the sales floor')]))
 road('delivery','Take supper from the closest counter to the studio',f[8597]['walk']['Food within 200 m'][0],8597,'bot',1.8)
 road('prowl','Recover a satchel at the bank door',37352,37321,'bot',2.2)
 road('crawl','Check the bank facade up to the roof seal',37352,37321,'climb',1.4,float(p.ht[37321]))
 # The turning heads give this route a real lift crossing.
 q=z['crossings64'][38]
 def adjacent(end):
  x=P(end['xy']);side=np.sign(end['at']-q['km'])
  return min((j for j in range(p.limit)if p.rd[j]==q['street']and (p.ch[j]-end['at'])*side>=0),key=lambda j:x.distance(P(p.entry[j])))
 try:i,j=map(adjacent,q['ends'])
 except ValueError:
  i,j=[np.argmin(np.linalg.norm(p.entry[:p.limit]-e['xy'],axis=1))for e in q['ends']]
 road('walk','Cross under the railway between the two turning heads',i,j,'walk',1.35)
 ride=True;streets(p,True)
 road('rover','Move a pump from Mill repair to the service yard',3328,2582,'road',6)
 road('dash','Run a signed dispatch to the bank',2582,37321,'road',13)
 road('car','Take the express guest from the bank to Clock hall',37321,p.limit+2,'road',14)
 road('taxi','Collect a passenger at Central for Merchant flat',41928,25335,'road',10)
 road('school','Farm 26 school run to Freight Gate',19,40000,'road',9)
 road('across','West farm to eastern freight gates',13300,2582,'road',12)
 return jobs
def air(p):
 prep(p);jobs=[]
 for id,job,j,k,speed,rise in [('palm','Photograph the studio sign from the bank roof',37321,37352,6,3),('scout','Survey the weir from dispatch',2582,p.limit+5,12,4),('strike','Patrol from the bank to the mill stack',37321,p.limit+4,23,7),('valkyrie','Carry an emergency relay over the valley to the fort',2582,p.limit,30,9)]:
  l=L([pt(p.fp[i].representative_point())for i in [j,k]])
  x,h,obs=profile(p,l,-1);clear=max([*h,p.top[j],p.top[k],*[e[1]for e in obs]])+18
  vertical=2*clear-p.top[j]-p.top[k]
  jobs.append(dict(id=id,job=job,start=j,end=k,mode='air',speed=speed,lengthM=round(1000*l.length,1),vertical=round(vertical,1),levels=[p.top[j],clear,p.top[k]],seconds=round(l.length*1000/speed+vertical/rise,1),wait=0,line=geo(l),finds=details(p,l,min(900,speed*62))))
 return jobs
if __name__=='__main__':
 p=atlas(66);jobs=ground(p)+air(p);write(out/'routes.json',jobs)

