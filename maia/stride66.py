from redo66 import *
from scipy.ndimage import distance_transform_edt
def pathfind(g,x,y,step=.00024):
 a,b,u,v=g.bounds;nx0=np.arange(a-step,u+step,step);ny=np.arange(b-step,v+step,step);sh.prepare(g)
 mask=sh.contains_xy(g,nx0[None,:],ny[:,None]);iy,ix=np.where(mask)
 if not len(ix):raise ValueError('no pavement')
 vec0=np.c_[nx0[ix],ny[iy]];tree=cKDTree(vec0);d0,(first,last)=tree.query([x,y])
 rows=np.full_like(mask,-1,dtype='i');rows[iy,ix]=np.arange(len(ix))
 src=[];dst=[];cost=[];val=1+.34/(.25+distance_transform_edt(mask)[iy,ix])
 for dx,dy in [(1,0),(0,1),(1,1),(-1,1)]:
  cand=rows[iy+dy,ix+dx];ii=np.where(cand>=0)[0];jj=cand[ii];src.extend([ii,jj]);dst.extend([jj,ii]);w=math.hypot(dx,dy)*.5*(val[ii]+val[jj]);cost.extend([w,w])
 mx=csr_matrix((np.concatenate(cost),(np.concatenate(src),np.concatenate(dst))),shape=(len(ix),len(ix)))
 dd,prev=dijkstra(mx,indices=first,return_predecessors=True)
 if not np.isfinite(dd[last]):return None
 ids=[last]
 while ids[-1]!=first:ids.append(prev[ids[-1]])
 pts=np.array([x,*vec0[ids[::-1]],y]);path0=[x];i=0
 while i<len(pts)-1:
  j=min(i+350,len(pts)-1)
  while j>i+1 and not g.covers(L([pts[i],pts[j]])):j-=max(1,(j-i)//9)
  path0.append(pts[j]);i=j
 return L(path0)
def mask0(p,q,rad):
 z=p.z;l=G(q['line']);roi=l.buffer(rad)
 reach=[];car=[];crosses=[];lifts=[]
 for i in p.stree.query(roi,predicate='intersects'):
  local=p.st[i].intersection(roi);idx=['avenue','collector','local','lane'].index(p.kinds[i]);w=[12,8,4.5,2.5][idx];r=[8,4,2.5,1.75][idx]
  reach.append(local.buffer(w/1000))
  if i not in [750,1233]:car.append(local.buffer(r/1000))
 for a in z['junctions64']:
  if not roi.buffer(.017).contains(P(a['xy'])):continue
  for c in a['crossings']:
   i,x,y,u,v,wd=c;seg=L([[x,y],[u,v]])
   crosses.append([seg.buffer(wd/2000),a['control'],i,geo(seg)])
 for a in z['crossings64']:
  if a['role']=='foot' and roi.intersects(G(a['line'])):
   lifts.append(G(a['line']).buffer(.002))
   for e in a['ends']:lifts.append(P(e['xy']).buffer(.005))
 street=uni(car);cross=uni([a[0]for a in crosses]);level=uni(lifts);blocked=street.difference(uni([cross,level]))
 ext=[L([p.doors[i],p.gates[i],p.entry[i]]).buffer(.00095)for i in [q['start'],q['end']]]
 open0=uni(reach+ext+lifts).difference(blocked)
 fp=uni(p.fp[p.ft.query(roi,predicate='intersects')]);open0=open0.difference(fp.buffer(.00004))
 return open0,blocked,crosses,level,street
def steps(p,q):
 x=p.doors[q['start']];y=p.doors[q['end']]
 for r in [.025,.06,.12]:
  open0,banned,crosses,level,street=mask0(p,q,r)
  g=open0.buffer(-.00021).union(uni([P(x).buffer(.00034),P(y).buffer(.00034)]))
  g0=max(poly(g,1),key=lambda u:int(u.covers(P(x)))+int(u.covers(P(y))))
  if not g0.covers(P(x))or not g0.covers(P(y)):continue
  l=pathfind(g0,x,y,.00019)
  if l is None:continue
  bad=l.intersection(banned).length*1000;entries=[dict(control=t,link=k,line=v)for u,t,k,v in crosses if l.intersects(u.intersection(street).difference(level))]
  print(q['id'],l.length*1000,'off',bad,'cross',len(entries),'floor',l.intersection(level).length*1000,flush=True)
  if bad>.001:continue
  q.update(paving=geo(uni([u for u,t,k,v in crosses if l.intersects(u)])),crossed=entries,carriageway=geo(street.intersection(l.buffer(.009))),gallery=geo(level),line=geo(l),lengthM=round(l.length*1000,1))
  delays={'lights':16,'split':11,'priority':3,'refuge':5,'table':2};q['wait']=sum(delays[e['control']]for e in entries)+(round(24+sum(a['lift']for a in p.z['crossings64'][38]['ends']))if q['id']=='walk'else 0);q['seconds']=round(q['wait']+q['lengthM']/q['speed'],1)
  return True
 print('NO PATH',q['id']);return False
def court(p):
 z=p.z;r=z['transitions65'][0];t=z['large65'][0];l=G(r['access']);x=pt(P(l.coords[0]));y=pt(P(l.coords[-1]));roi=l.buffer(.020);prior=p.lot[p.rows[6908]['id']]
 tt=uni([p.v[i]for i in p.lt.query(roi,predicate='intersects')if i!=prior]);base=roi.difference(uni([tt.buffer(.00062),*p.fp[[i for i in p.ft.query(roi)if i!=6908]],p.fp[6908].difference(G(r["geometry"]).buffer(.00004))]))
 x=pt(G(r["geometry"]).centroid);g=base.buffer(-.00007).union(P(x).buffer(.00016));print('access',P(x).distance(tt),P(y).distance(tt))
 for k in [3,4,2,1,0]:
  cell=G(t['terraces'][k]['shape']);end=pt(nearest_points(P(x),cell.buffer(-.0002))[1]);u=pathfind(g,x,end,.00009)
  if u and not u.intersects(tt)and cell.covers(P(u.coords[-1])):
   print('court',k+1,u.length*1000,flush=True);r.update(access=geo(u),landing=k+1,door=x);return
 raise ValueError('court')
if __name__=='__main__':
 p=atlas(66);attach(p);z=p.z
 for j in [1,2,4]:
  q=z['player66']['routes'][j];ok=steps(p,q)
  if ok:pickle.dump(q,open('/tmp/m63/'+q['id'],'wb'))
 court(p);write(out/'access2.json',z['transitions65'][0])

