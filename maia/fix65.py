from sight65 import *
def revise():
 p=mass();z=pickle.load(open(cache/'campus65','rb'));z['rear'],z['wallPlan']=pickle.load(open(cache/'middle65','rb'))
 anch,init=json.load(open(out/'test-rays.json'));w=json.load(open(out/'windows.json'))
 a=anch[2];l=L([a['start'],a['end']]);s=l.project(l.intersection(p.wall.boundary));b=pt(l.interpolate(s+.0036));a.update(start=b,eye=float(app(p.lvl[0],[b])[0]+6.65),previous=a['start'],note='clock view from the inside parapet. Outside approach screened by the wall.')
 windows=[dict(w[1],name='Fair Street to Market Heights'),dict(w[2],name='Stand Lane to Clay Shelf')]
 for i,r in enumerate(windows):
  # Finish on the highest apparent point sampled over the last approach.
  u=samp(L([r['start'],r['end']]),.001);ds=np.linalg.norm(u[1:]-r['start'],axis=1);land=app(p.lvl[0],u)[1:];k=np.argmax((land-r['eye'])/ds)
  r['end']=u[k+1];r['top']=land[k];print(r['name'],ds[k])
  if i:z['named'].append(['Stand Lane',p.kinds[r['street']],geo(p.st[r['street']])])
 # Step down the broad first crown into three separate high points.
 for r in z['shells']:
  if r['type']!=0:continue
  t=pt(G(r['geometry']).centroid);distance=min(np.linalg.norm(t-[1.48,-.52]),np.linalg.norm(t-[1.95,-.81])+.16,np.linalg.norm(t-[1.10,-.98])+.21)
  nf=max(3,min(r['floors'],int(r['floors']*max(.24,1.25-1.34*distance))))
  if nf<r['floors']:r.update(floors=nf,height=nf*r['storey']+.8)
 rows=z['shells']+z['special65'];v=vec([r['geometry']for r in rows]);tree=sh.STRtree(v);changes={};deleted=set()
 for j,r in enumerate(anch+windows):
  l=L([r['start'],r['end']]);u=samp(l,.001);m0=np.linspace(r['eye'],r['top'],len(u))-app(p.lvl[0],u)
  buff=.0025 if j>=10 else .0009
  cand=tree.query(l.buffer(buff),predicate='intersects')
  r.update(ground=float(min(m0)),wideM=buff*2000);r.pop('blockedBy');r['wall']=None
  r['before']=[];r['visibleTo']=float(l.length*1000)
  for i in cand:
   if i==j+len(z['shells'])or i in deleted:continue
   e=rows[i];d=max(0,P(r['start']).distance(v[i])-buff)
   room=r['eye']+(r['top']-r['eye'])*d/l.length-e['base']-.2
   if e['height']<=room:continue
   r['before'].append(int(i))
   if 'id'not in e:print('fixed obstruction',e['name'],j);continue
   roof=e['height']-e['floors']*e['storey'];nf=int((room-roof)//e['storey']);changes[e['id']]=[r['name'],e['height'],nf]
   if nf>0:e.update(height=round(nf*e['storey']+roof,2),floors=nf)
   else:deleted.add(i)
 z['shells']=[e for i,e in enumerate(z['shells'])if i not in deleted]
 z['outlooks65']=anch+windows;z['courts65']={rows[i]['id']:changes[rows[i]['id']][0] for i in deleted}
 z['changes'].append('T-136. Keep all street lines. Lower roofs and use sight courts at the protected views. Clock view is from the inside parapet. Name street 168 Stand Lane.')
 write(out/'shortened.json',changes)
 print('height control',len(changes),len(deleted));check(p,z);storeplan(z,65)
def check(p,z):
 rows=z['shells']+z['special65'];v=vec([r['geometry']for r in rows]);tree=sh.STRtree(v);top=np.array([r['height']+r['base'] for r in rows])
 w=G(z['wallPlan']['axis']);decks=z['motorProfiles']['profiles']
 for j,r in enumerate(z['outlooks65']):
  l=L([r['start'],r['end']]);buf=r['wideM']/2000;t=tree.query(l.buffer(buf),predicate='intersects');t=t[t!=j+len(z['shells'])]
  dist=sh.distance(P(r['start']),v[t])
  h=lambda d:r['eye']+(r['top']-r['eye'])*d/l.length
  gap=h(dist-buf)-top[t];r['blockedBy']=t[gap<0].tolist();r['roofMargin']=float(min(gap,default=999))
  walls=[h(l.project(P(a)))-app(p.lvl[0],[a])[0]-8 for a in sh.get_coordinates(w.intersection(l))]
  crossings=[h(l.project(P(a)))-np.interp(g.project(P(a)),*np.array(prof).T)-1.2 for g,prof in zip(p.all[:52],decks)for a in sh.get_coordinates(l.intersection(g))]
  r['wall']=min(walls,default=None);r['motor']=min(crossings,default=None)
  r['clear']=not r['blockedBy']and min([r['ground'],*walls,*crossings])>=-1e-6
  print(r['name'],r['clear'],r['blockedBy'],r['ground'],r['wall'],r['motor'])
 write(out/'views.json',z['outlooks65'])
 i,j=tree.query(v,predicate='intersects');ix=i<j;ii=i[ix];jj=j[ix];viol=sh.area(sh.intersection(v[ii],v[jj]))>1e-10
 print('clash',sum(viol),list(zip(ii[viol],jj[viol]))[:8])
 masks=uni([G(r['hold'])for r in z['steps64']])
 audit=dict(interiorClashes=sum(viol),streetHits=tree.query(p.st,predicate='intersects').shape[1],holdContacts=len(tree.query(masks,predicate='intersects')),holdHitAreaM2=float(sum(sh.area(sh.intersection(v[tree.query(masks)],masks)))*1e6),wallHits=len(tree.query(w,predicate='intersects')),wetHits=len(tree.query(p.water,predicate='intersects')),main=len(z['shells']),special=len(z['special65']),visible=sum(x['clear']for x in z['outlooks65']))
 print(audit);write(out/'build.json',audit)
if __name__=='__main__':revise()
