from survey64 import *
from scipy.optimize import milp,Bounds,LinearConstraint
from scipy.sparse import coo_matrix
z=loadplan(63);p=Plan(z);a=np.load(home/'levels-64.npz')['metres']
M=p.net['motor'];R=p.net['ramp'];roads=np.r_[M,R]
def levels():
 events=[];debug=__import__("os").getenv("DEBUG");errors=[];ids=defaultdict(list);bounds=[];cost=[];cons=[];binary=[]
 def var(c=0,b=0,h=900,t=0):
  cost.append(c);bounds.append((b,h));binary.append(t);return len(cost)-1
 def cond(d,lo=-np.inf,hi=np.inf):cons.append((d,lo,hi))
 def at(i,v):
  u=roads[i].project(P(v))
  for t,n in ids[i]:
   if abs(t-u)<.000005:return n
  n=var(0,268,495);ids[i].append((u,n));base=float(app(a[0],[v])[0])
  target=base+(7.6 if i<4 else 3.4);s=var(1)
  cond({n:1,s:-1},hi=target);cond({n:1,s:1},lo=target)
  return n
 def pair(i,j,v,kind,b=None,gap=7):
  n=at(i,v);m=at(j,v)if b is None else None
  bias=0 if b is None else b;d={n:1}
  if m is not None:d[m]=-1
  if debug and gap>0:
   s=var(20000,0,gap);errors.append((i,j,kind,s,v));d[s]=1
  if gap==0:cond(d,bias,bias)
  elif b is None or kind=='rail':
   k=var(.08,0,1,1);d[k]=195
   cond(d,lo=bias+gap)
   if debug:d[s]=-1
   cond(d,hi=bias+195-gap)
  else:cond(d,bias+gap)
  events.append([i,j,v,kind,n,m,bias,gap])
 for i,g in enumerate(roads):
  for v in samp(g,.135):at(i,v)
  if i>=4:
   for end in [g.coords[0],g.coords[-1]]:
    j=int(np.argmin(sh.distance(M,P(end))))
    if P(end).distance(M[j])<.0002:pair(i,j,end,'merge',gap=0)
    else:
     j=int(p.stree.nearest(P(end)));pair(i,j,end,'terminal',app(a[1],[end])[0],0)
  for j in p.stree.query(g,predicate='intersects'):
   for v in sh.get_coordinates(g.intersection(p.st[j])):
    if i>=4 and min(g.project(P(v)),g.length-g.project(P(v)))<.0001:continue
    hold=i>=4 and ((i==5 and j==16)or(i==42 and j==7))
    pair(i,int(j),v,'signal'if hold else 'street',app(a[1],[v])[0],0 if hold else 7.1)
  for j,h in enumerate(p.rail):
   for v in sh.get_coordinates(g.intersection(h)):pair(i,j,v,'rail',app(a[2],[v])[0],6.55 if i>=4 else 8)
  for j,h in enumerate(roads[:i]):
   for v in sh.get_coordinates(g.intersection(h)):
    if i>=4 and min(g.project(P(v)),g.length-g.project(P(v)))<.003:continue
    pair(i,j,v,'stack',gap=7.35)
  for h in sh.get_parts(g.intersection(p.water)):
   if h.length:
    for v in samp(h,.04):pair(i,-1,v,'water',app(a[3],[v])[0],6)
 # Both carriageways cross the rail on the same side.
 for i in (0,2):
  for r in samp(M[i],.082):
   c=nearest_points(P(r),M[i+1])[1]
   cond({at(i,r):1,at(i+1,pt(c)):-1},-1.0,1.0)
 for i,g in enumerate(roads):
  v=sorted(ids[i]);last=None
  for (l,h),(r,k)in zip(v,v[1:]):
   d=r-l;cap=59.7 if i<4 else 64.0
   cond({h:1,k:-1},-cap*d,cap*d)
   if last:
    w,f=last;t=var(.34)
    row={k:1/d,h:-1/d-1/(l-w),f:1/(l-w)}
    cond({**row,t:1},lo=0);cond({**row,t:-1},hi=0)
   last=l,h
 xx=[];yy=[];data=[];lo=[];hi=[]
 for j,(q,r,t)in enumerate(cons):
  lo.append(r);hi.append(t)
  for k,u in q.items():xx.append(j);yy.append(k);data.append(u)
 A=coo_matrix((data,(xx,yy)),shape=(len(cons),len(cost))).tocsr()
 ans=milp(cost,integrality=binary,bounds=Bounds(*np.array(bounds).T),constraints=LinearConstraint(A,lo,hi),options={'time_limit':18,'mip_rel_gap':.035})
 print(ans.message,len(events),sum(binary),flush=True)
 if ans.x is None:return
 if debug:
  print([(i,j,k,round(ans.x[t],4),np.round(v,3))for i,j,k,t,v in errors if ans.x[t]>.0001]);return
 prof=[np.array([(x,ans.x[k])for x,k in sorted(ids[j])])for j,g in enumerate(roads)]
 rows=[]
 for i,j,v,kind,n,m,b,gap in events:
  u=ans.x[n];h=b if m is None else ans.x[m]
  rows.append([i,j,*v,kind,u,h,gap,abs(u-h)])
 print('grade',max((abs(np.diff(g[:,1])/np.diff(g[:,0])).max(),i)for i,g in enumerate(prof)),freq([r[4]for r in rows]))
 print('rail',[(i,round(float(u-h),2))for i,j,x,y,k,u,h,g,d in rows if k=='rail'])
 write(out/'stack.json',dict(profiles=prof,events=rows,fields='line,other,x,y,kind,z,other_z,min_gap,actual_gap'))
if __name__=='__main__':levels()
