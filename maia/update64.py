from before64 import *
new=loadplan(64);s=new['tram'];axis=G(s['axis'])
w=np.choose(np.searchsorted([10,49,1325],np.arange(len(p.st)),side='right'),[12,8,4.5,2.5])
obst=[(axis.project(P(v)),w[i])for i in p.stree.query(axis,predicate='intersects')if i not in (1,5)for v in sh.get_coordinates(axis.intersection(p.st[i]))]
for i,t in enumerate(s['stops']):
 t['name']=['Paper Street','Lantern Market','Exchange','Exchange east','Bond bend','Freight Gate','Exchange north','River steps','East Weir','Upper weir','East Halt'][i]
 if i==1:t['at']=.699
 if i==2:t['at']=min((d for d in np.arange(1.10,1.39,.001)if min(abs(d-a)*1e3-b-16 for a,b in obst)>5),key=lambda d:abs(d-1.222))
 g=axis.interpolate(t['at']);t.update(xy=pt(g),clearToSideM=min(abs(t['at']-a)*1000-b-16 for a,b in obst),waterM=p.water.distance(g)*1e3)
 assert t['clearToSideM']>=5 and t['waterM']>38
print('stops',np.diff([x['at']for x in s['stops']]))
s['intervalM']=1000*np.diff([t['at']for t in s['stops']]).mean()
new['tram']=s;write(out/'tram.json',s)
buckets=defaultdict(list);vv=new['junctions64'];rank=['lights','split','refuge','priority','table']
thin=[]
for t in sorted(vv,key=lambda r:rank.index(r['control'])):
 good=[]
 for cr in t['crossings']:
  j,x,y,u,v0,d=cr;i=new['links64'][j][0]
  if i<10:
   g=p.st[i];d0=g.project(P((x+u)/2,(y+v0)/2))
   if any(abs(d0-d1)<.038 for d1 in buckets[i]):
    thin.append([i,d0]);t.setdefault('sharedPhase',[]).append(j);continue
   buckets[i].append(d0)
  good.append(cr)
 t['crossings']=good
print('thin',len(thin),min(np.min(np.diff(sorted(l)))for l in buckets.values()if len(l)>1))
write(out/'nodes.json',vv)
write(out/'spacing.json',dict(removed=thin,positions=buckets,retained=sum(len(r['crossings'])for r in vv)))
new['changes'].append('B64b. Avenue stripes separated by at least 38 m. Second stop inside Lantern Market. Keep eleven stops and name them for their actual location.')
storeplan(new,64)
