from access66 import *
def profile(p,l,idx):
 a=P(l.coords[0]);ids=p.ft.query(l.buffer(.0009),predicate='intersects');ids=ids[ids!=idx]
 dist=sh.distance(a,p.fp[ids])-.0009
 xx=samp(l,.002);d=np.linspace(0,l.length,len(xx));land=app(p.lvl[0],xx)
 rows=[(t,p.top[i],int(i))for t,i in zip(dist,ids)if t>0]
 for i in p.tt.query(l,predicate='intersects'):
  g=p.tt.geometries[i]
  for q in sh.get_coordinates(g.intersection(l)):
   if i<52:h=np.interp(g.project(P(q)),*np.array(p.z['motorProfiles']['profiles'][i]).T)+1.2
   elif i<55:h=np.interp(g.project(P(q)),*np.array(p.z['railProfiles']['grades'][i-52]).T)+1.4
   else:h=app(p.lvl[0],[q])[0]+8
   rows.append((l.project(P(q)),h,-int(i)-1))
 return d,land,rows
def prep(p):
 p.top=np.array([q['base']+q['height']for q in p.rows]);p.tt=sh.STRtree([*p.all[:52],*p.rail,G(p.z['wallPlan']['axis'])])
def angle(p,j,a,b,eye,top):
 l=L([a,b]);d,land,obs=profile(p,l,j+p.limit)
 if land[0]>=eye or any(v[0]<1e-5 for v in obs):return None
 u=np.r_[d[1:],np.array([t[0]for t in obs])];ht=np.r_[land[1:],np.array([t[1]for t in obs])]
 lower=max(eye+(ht-eye)*l.length/u);m=float(np.min(eye+(top-eye)*u/l.length-ht))
 return dict(visibleM=round(float(np.clip(top-lower,0,p.ht[p.limit+j])),2),topMargin=round(m,2),maxAngle=round(np.degrees(np.arctan2(top-eye,l.length*1000)),2))
def upgrade(p):
 z=p.z;prep(p);data=[]
 for j in [1,3,5,8]:
  old=z['outlooks65'][j];b=old['end'];top=old['top'];prev=angle(p,j,old['start'],b,old['eye'],top);pool=[]
  rad=[.45,.86,.25,.48,.2,.27,.1,.1,.23][j];g=P(b)
  for i in p.stree.query(g.buffer(rad),predicate='intersects'):
   seg=p.st[i].intersection(g.buffer(rad))
   for w in sh.get_parts(seg):
    for a in samp(w,.003 if j in [5,8] else .009):
     d=np.linalg.norm(a-b)
     if d<(.032 if j in [5,8] else rad*.29):continue
     eye=float(app(p.lvl[1],[a])[0]+1.65)
     if eye<app(p.lvl[0],[a])[0]+1.45:
      # Use a public stair landing at the measured ground level, with its rise recorded.
      continue
     if sh.distance(P(a),p.water)<.005:continue
     item=angle(p,j,a,b,eye,top)
     if not item or item['topMargin']<1 or item['maxAngle']>43:continue
     score=item['visibleM']/p.ht[j+p.limit]+d/rad*.2
     pool.append((score,dict(id=j+1,name=old['name'],previous=prev,start=a,road=i,eye=eye,end=b,top=top,lengthM=d*1000,**item)))
  print('candidates',j,len(pool),flush=True)
  if not pool:
   # Use the B63 gate approach itself, keeping the eye on the actual ground.
   for a in samp(G(z['anchors'][j]['path']),.002):
    d=np.linalg.norm(a-b);eye=float(app(p.lvl[0],[a])[0]+1.65)
    if d<.022 or min(sh.distance(p.fp[p.ft.query(P(a).buffer(.002))],P(a)),default=1)<.001:continue
    item=angle(p,j,a,b,eye,top)
    if item and item['topMargin']>=1:pool.append((item['visibleM']+d,dict(id=j+1,name=old['name'],previous=prev,start=a,road=z['anchors'][j]['roadIndex'],approach='gate',eye=eye,end=b,top=top,lengthM=d*1000,**item)))
  q=max(pool,key=lambda x:x[0])[1];print(q,flush=True);data.append(q)
 return data
def high(p):
 titles=['South grain road','West saddle','North notch','East ridge','High heath','Orchard bend','Upper copse','Market pass','Mill watershed','Weir shoulder','Bell ridge','West cutting','Pine shelf','Lower saddle','Court rise']
 out0=[]
 for q,t in zip(p.z['passes']['lookouts'],titles):
  g=p.st[q['road']];orig=np.array(q['xy']);d=g.project(P(orig));dv=pt(g.interpolate(d+.002))-pt(g.interpolate(d-.002));side=np.array([-dv[1],dv[0]])/np.linalg.norm(dv)
  left=side*(.014 if q['road']<10 else .010)
  choices=[a for step in [0,.01,-.01,.02,-.02,.03,-.03]for sign in [1,-1]for a in [pt(g.interpolate(d+step))+sign*left]if not len(p.ft.query(P(a).buffer(.002),predicate='intersects'))and not len(p.ft.query(L([orig,a]),predicate='intersects'))]
  if not choices:
   choices=[a for factor in [.7,.6]for sign in [1,-1]for a in [orig+sign*factor*left]if not len(p.ft.query(P(a).buffer(.0008),predicate='intersects'))]
  a=max(choices,key=lambda a:app(p.lvl[0],[a])[0]-60*np.linalg.norm(a-orig))
  eye=float(max(q['height'],app(p.lvl[0],[a])[0])+1.65);angles=np.arange(0,2*np.pi,.055)
  dis=np.arange(.02,3.61,.02);pts=a+dis[None,:,None]*np.stack([np.cos(angles),np.sin(angles)],1)[:,None,:]
  h=app(p.lvl[0],pts.reshape(-1,2)).reshape(len(angles),-1)
  valid=np.max(np.abs(pts),axis=2)<5.99
  # Find a visible piece of land away from the shoulder. Verify the candidate against the roof and deck profile.
  slopes=(h-eye)/dis;open0=slopes>=np.maximum.accumulate(slopes,axis=1)-1e-5;dist=np.broadcast_to(dis,h.shape)
  score=np.where(valid&open0,dist*47+eye-h,-999)
  pool=[]
  for k in np.argsort(-score.max(axis=1))[:65]:
   n=score[k].argmax()
   if score[k,n]<0:continue
   b=pts[k,n];l=L([a,b]);ds,land,obs=profile(p,l,-1)
   # Pick the farthest fresh line of visible ground or outline on this bearing.
   candidates=sorted([(di,h0,-99)for di,h0 in zip(ds[1:],land[1:])]+obs)
   slope=-1e9;best=None
   for di,h0,i in candidates:
    if di<1e-6:continue
    if (h0-eye)/di>=slope:
     slope=(h0-eye)/di;best=(di,h0,i)
   if best:
    di,h0,i=best;u=pt(l.interpolate(di));obj=p.z['functions66'][i]['ground']if i>=0 else 'bridge' if i!=-99 else 'river' if p.water.covers(P(u))else 'woods' if p.wood.covers(P(u))else 'fields' if min(sh.distance(p.farm,P(u)))<.025 else 'ridge'
    pool.append((di*47+eye-h0,dict(name=t,road=q['road'],start=a,eye=eye,end=u,top=h0,target=obj,index=i,bearing=round((90-np.rad2deg(angles[k]))%360),metres=round(di*1000))))
  if not pool:print('no view',t);continue
  r=max(pool,key=lambda x:x[0])[1];r.update(roadPoint=orig,landingRise=round(eye-1.65-q['height'],2));out0.append(r);print(t,r['target'],r['metres'])
 return out0
if __name__=='__main__':
 p=atlas(66);views=upgrade(p);write(out/'improved.json',views);vw=high(p);write(out/'passes.json',vw);assert len(vw)==15

