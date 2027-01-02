from study66b import *
oldplan=cache/'round1-66'
def original():
 p=atlas(66);z=json.load(gzip.open(oldplan/'plan-66.json.gz'));p.z=z;p.rows=z['shells']+z['special65'];p.fp=vec([r['geometry']for r in p.rows]);p.ft=sh.STRtree(p.fp);p.at=sh.get_coordinates(sh.centroid(p.fp));p.ht=np.array([r['height']for r in p.rows]);return p
def possible(p):
 z=p.z;ff=z['functions66'];n=p.limit;land=np.array([p.lot[e['id']]for e in p.rows[:n]])
 lots=p.v[land];bix=p.m[land,0];ar=sh.area(p.fp)*1e6
 lock=set([6908,18833,18834]+[q['building']for q in z['interiors65']]+[a[k]for a in z['player66']['routes']for k in ('start','end')])
 skip={'Nursery','Clinic','Convenience','Restaurant','Food counter','Bakery','Police','Charging garage','Hotel'}
 guard=sh.STRtree([G(e['hold'])for e in z['steps64']]+[G(e['geometry'])for e in z['spaces65']+z['large65']+z['transitions65']]+[G(z['wallPlan'][k])for k in ['walk','orchard']]+[G(q['path'])for q in z['interiors65']]+[p.water])
 no=(sh.area(lots)<.00006)|(p.ht[:n]>35)|np.array([r['id']in lock or r['ground']in skip for r in ff[:n]])
 no[np.unique(guard.query(lots,predicate='intersects')[0])]=True
 tree=sh.STRtree(lots)
 result=[]
 for i in np.where(sh.area(p.rr)>.00255)[0]:
  row=z['rear'][i];g=p.rr[i];bad=guard.query(g,predicate='intersects')
  if len(bad):g=g.difference(uni(guard.geometries[bad]).buffer(.003))
  g=max(poly(g,2400),key=lambda u:u.area,default=None)
  if not g:continue
  cand=tree.query(g,predicate='dwithin',distance=.000002);cand=cand[(bix[cand]==row['block'])&~no[cand]]
  if len(cand)<2:continue
  center=pt(sh.get_point(sh.maximum_inscribed_circle(g,tolerance=.001),0));dist=np.linalg.norm(p.at[cand]-center,axis=1)
  # Each candidate is a contiguous transfer of titles to the authority on one or two school streets.
  for seed in cand[np.argsort(dist)[:10]]:
   rd=ff[seed]['street']
   if rd<49:continue
   order=cand[np.argsort(np.linalg.norm(p.at[cand]-p.at[seed],axis=1)+np.array([.023*(ff[j]['street']!=rd) for j in cand]))]
   for stage,target,tmin,tmax,bmin,bmax in [('Primary school',7300,5208,16082,1064,3899),('Middle school',12200,11032,13898,2401,3899)]:
    count=1+int(np.searchsorted(np.cumsum(ar[order]),bmin))
    if count>min(len(order),16):continue
    ids=order[:count];built=sum(ar[ids]);a=sum(sh.area(lots[ids]))*1e6
    if a+g.area*1e6<tmin or built>bmax:continue
    title=uni(lots[ids]);u=P(center)
    if g.area*1e6+a>target:
     # Keep the playable core and the entire approach to each converted building.
     core=uni([L([center,nearest_points(lots[j],g)[1].coords[0]])for j in ids]).buffer(.009)
     if g.area*1e6+a>tmax:
      lo,hi=.006,.19
      for _ in range(10):
       m=(lo+hi)*.5;cut=g.intersection(core.buffer(m))
       if cut.area*1e6+a>target:hi=m
       else:lo=m
      yard=g.intersection(core.buffer(lo))
     else:yard=g
    else:yard=g
    site=uni([yard,title]).buffer(.0000008).buffer(-.0000008)
    if site.geom_type!='Polygon'or not tmin<=site.area*1e6<=tmax:continue
    if site.area*1e6-built<(3500 if stage[0]=='P'else 7900):continue
    rad=sh.maximum_inscribed_circle(yard,tolerance=.0005).length*1000
    if rad<11:continue
    if any(k not in ids and p.fp[k].intersection(site).area>1e-10 for k in p.ft.query(site,predicate='intersects')):continue
    result.append(dict(stage=stage,block=row['block'],rear=int(i),use=row['use'],district=ff[seed]['district'],center=center,gate=int(seed),wings=ids.tolist(),land=geo(site),yard=geo(yard),open=round(site.area*1e6-built),area=round(site.area*1e6),roof=round(built),radius=round(rad,1),loss=sum(ff[j]['homes']for j in ids)))
 print('options',len(result))
 for st in ['Primary school','Middle school']:print(st,len(set(q['block']for q in result if q['stage']==st)),Counter(q['district']for q in result if q['stage']==st))
 pickle.dump(result,open('/tmp/m63/options','wb'))
if __name__=='__main__':possible(original())

