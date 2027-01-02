"""Roofs. Every shape is built in the base world first (so it is right from far away and drones hit it); the near skin follows the same planes a hand's breadth above."""
import numpy as np,shapely as sh,shapely.ops
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from fronts import polys,strip,lid,flat,skin,solid,STONE,PLAIN,ROOF,LOUVRE,Z,W0
from book import yaw
TILE=24 # front style for pitched roofs
V=lambda p,y:(p[0],y,-p[1])
def quadlike(p):
 """The four corners of a plain house, longest side first, or nothing."""
 q=p.simplify(.3);c=np.array(sh.geometry.polygon.orient(q).exterior.coords)[:-1]
 if len(c)!=4 or p.interiors:return None
 l=np.hypot(*(np.roll(c,-1,0)-c).T)
 return c if l[0]+l[2]>=l[1]+l[3]else np.roll(c,-1,0)
def slab(T,up=.06,th=.16):
 """A roof covering with thickness from top planes: top, underside and edges. T: list of polygons of 3D points."""
 o=[]
 for q in T:
  q=np.array(q,float);t=q+[0,up,0];u=q+[0,up-th,0];m=len(q)
  for i in range(1,m-1):o+=[[t[0],t[i],t[i+1]],[u[0],u[i+1],u[i]]]
  for i in range(m):j=(i+1)%m;o+=[[u[i],u[j],t[j]],[u[i],t[j],t[i]]]
 return o
def fan(T):return[[q[0],q[i],q[i+1]]for q in T for i in range(1,len(q)-1)]
def code(t,c):
 t=np.asarray(t,float).reshape(-1,3,3);o=np.zeros((len(t),3,6));o[:,:,:3]=t;o[:,:,3]=c
 # numbers along the eaves and up the slope, for drawn tiles
 n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);h=np.c_[-n[:,2],n[:,0]];h/=np.maximum(np.hypot(*h.T),1e-6)[:,None];o[:,:,4]=t[:,:,0]*h[:,None,0]+t[:,:,2]*h[:,None,1];s=np.hypot(n[:,0],n[:,2])/np.maximum(np.linalg.norm(n,axis=1),1e-6);o[:,:,5]=t[:,:,1]/np.maximum(s,.2)[:,None];return o
def ring(p,q,z0,z1):
 """Sloping band between the outline p at z0 and the smaller outline q at z1."""
 c=flat(p.difference(q));m=sh.distance(p.boundary,sh.points(c.reshape(-1,2))).reshape(-1,3)<.02;y=np.where(m,z0,z1);return np.stack([c[...,0],y,-c[...,1]],-1)
def roof(b,out,G):
 s=b['s'];p=b['p'];z=b['hi']-b['par'];kind=b['roof'];ti,sd=s['ti'],s['seed'];R=np.random.default_rng([sd,77,b['tier']]);K=out.K
 if kind=='none':return
 O=[];rt=s['rooftint'];rti=s['rti'];mat=s['roofmat'];low=b['b'].get('low');q=quadlike(p)if kind in('gable','hip','saw','lean')else None;near=[]
 if kind=='step':return base_lid(p,z,ti,sd,out)
 if kind in('gable','hip','lean')and q is None:kind='hipany'if p.area<900 else'flat'
 if kind in('gable','hip','lean','hipany','mansard','saw')and b['par']>.01:z=b['hi'] # pitched roofs start on top of the wall
 if kind=='saw'and q is None:kind='flat'
 wallskin=skin(PLAIN,ti,sd);tile=skin(TILE,rti,sd)
 if kind in('gable','hip','lean'):
  a,c_,d,e=q;w=min(np.hypot(*(d-c_)),np.hypot(*(a-e)));rise=min(w*.5*s['pitch'],7.);m1,m2=(c_+d)/2,(e+a)/2;ov=.42;u=(m2-m1)/max(.1,np.hypot(*(m2-m1)))
  if kind=='lean':rise=min(w*.18,1.6);T=[[V(a,z),V(c_,z),V(d,z+rise),V(e,z+rise)]];wal=[[V(d,z),V(e,z),V(e,z+rise)],[V(d,z),V(e,z+rise),V(d,z+rise)],[V(c_,z),V(d,z),V(d,z+rise)],[V(e,z),V(a,z),V(e,z+rise)]];N=T
  elif kind=='gable':
   T=[[V(a,z),V(c_,z),V(m1,z+rise),V(m2,z+rise)],[V(d,z),V(e,z),V(m2,z+rise),V(m1,z+rise)]];wal=[[V(c_,z),V(d,z),V(m1,z+rise)],[V(e,z),V(a,z),V(m2,z+rise)]];dr=rise/(w/2)*ov
   o1=lambda p_,m:p_+(p_-m)/max(.1,np.hypot(*(p_-m)))*ov;M1,M2=m1-u*(Z+.25),m2+u*(Z+.25);s1=-u*(Z+.25);N=[[V(o1(a,m2)-s1,z-dr),V(o1(c_,m1)+s1,z-dr),V(M1,z+rise),V(M2,z+rise)],[V(o1(d,m1)+s1,z-dr),V(o1(e,m2)-s1,z-dr),V(M2,z+rise),V(M1,z+rise)]]
   for g3,nn in((wal[0],-u),(wal[1],u)):near.append(('wall',[np.array(v)+[nn[0]*Z,0,-nn[1]*Z]for v in g3]))
  else:
   L=np.hypot(*(m2-m1));k=min(w*.5,L*.5-.02);h1,h2=m1+u*k,m2-u*k;T=[[V(a,z),V(c_,z),V(h1,z+rise),V(h2,z+rise)],[V(d,z),V(e,z),V(h2,z+rise),V(h1,z+rise)],[V(c_,z),V(d,z),V(h1,z+rise)],[V(e,z),V(a,z),V(h2,z+rise)]];wal=[];E=np.array(sh.geometry.polygon.orient(PG(q).buffer(ov,join_style='mitre')).exterior.coords)[:-1]
   if len(E)==4:
    E=E[[int(np.hypot(*(E-v).T).argmin())for v in(a,c_,d,e)]];zz=z-rise/(w/2)*ov;N=[[V(E[0],zz),V(E[1],zz),V(h1,z+rise),V(h2,z+rise)],[V(E[2],zz),V(E[3],zz),V(h2,z+rise),V(h1,z+rise)],[V(E[1],zz),V(E[2],zz),V(h1,z+rise)],[V(E[3],zz),V(E[0],zz),V(h2,z+rise)]]
   else:N=T
  O.append(code(fan(T),tile))
  if wal:O.append(code(wal,wallskin))
  near.append(('roof',slab(N)))
  if not low:ridge_things(out,K,s,R,(a,c_,d,e),m1,m2,z,rise,w,kind)
 elif kind in('hipany','mansard'):
  ins=min(3.2 if kind=='mansard'else 6.,.42*2*sh.maximum_inscribed_circle(p).length);rise=(min(3.3,ins*2.2)if kind=='mansard'else ins*s['pitch']);h=p.buffer(-(ins if kind!='mansard'else min(ins,1.5)),join_style='mitre');h=max(polys(h),key=lambda v:v.area,default=None)
  if h is None or h.area<4 or rise<.3:return flat_roof(b,out,R,G)
  t=ring(p,h,z,z+rise);O+=[code(t,tile),lid(h,z+rise,skin(ROOF,ti,sd))];near.append(('tris',t+[0,.05,0]))
  if kind=='mansard':dormers(out,K,s,R,p,z,rise);equip(b,out,R,h,z+rise,light=True)
 elif kind=='saw':
  a,c_,d,e=q;u=(c_-a);L=np.hypot(*u);k=max(1,round(L/7.5));ris=2.1;T=[];wal=[];gl=[]
  f=lambda A,B_,t:A+(B_-A)*t
  for i in range(k):
   p0,p1,r0,r1=f(a,c_,i/k),f(a,c_,(i+1)/k),f(e,d,i/k),f(e,d,(i+1)/k);T.append([V(p0,z),V(p1,z+ris),V(r1,z+ris),V(r0,z)]);gl.append([V(p1,z),V(r1,z),V(r1,z+ris),V(p1,z+ris)]);wal+=[[V(p0,z),V(p1,z),V(p1,z+ris)],[V(r1,z),V(r0,z),V(r1,z+ris)]]
  O+=[code(fan(T),skin(LOUVRE,rti,sd)),code(wal,wallskin),code(fan(gl),skin(LOUVRE,11,sd))];near+=[('metal',slab(T)),('glass',[np.array(v)+[0,0,0]for v in fan([[np.array(q_)+np.r_[(c_-a)[0]/L*.04,0,-(c_-a)[1]/L*.04]for q_ in g4]for g4 in gl])])]
 else:return flat_roof(b,out,R,G)
 out.both(np.concatenate(O))
 for k,t in near:
  t=np.asarray(t,float).reshape(-1,3,3)
  out.tris(t,dict(roof=mat,tris=mat,wall=s['mat'],metal='metal',glass='glass')[k],s['tint']if k=='wall'else'ffffff'if k=='glass'else rt)
def ridge_things(out,K,s,R,q,m1,m2,z,rise,w,kind):
 """Chimneys, dormers and roof windows on a pitched roof."""
 a,c_,d,e=q;u=(m2-m1)/max(.1,np.hypot(*(m2-m1)));n=np.array([u[1],-u[0]])
 if (a-m2)@n<0:n=-n
 ch=K.role('chimney')
 if ch and R.random()<s['chimney']:
  t=R.choice([.12,.3,.88])if kind=='gable'else R.uniform(.4,.6);sd=R.choice([-1,1])*.12;p=m1+(m2-m1)*t+n*sd*w;q=ch[int(R.integers(len(ch)))];out.put(q,*p,z+rise*.72,yaw(n),tint=K.tone(q,s['seed'],s['tint']),seed=int(R.integers(4096)))
 L=np.hypot(*(m2-m1));dm=K.role('dormer');k=int((L-(w if kind=='hip'else 1))//3.6)
 if dm and k>0 and rise>2.2 and R.random()<s['dormer']:
  nm=dm[s['seed']%len(dm)];dt=K.tone(nm,s['seed']//3,s['tint'])
  for sg in(1,-1):
   t=(np.arange(k)+.5)/k*(L-(w if kind=='hip'else 1.))-(L-(w if kind=='hip'else 1.))/2;p=(m1+m2)/2+np.outer(t,u)+n*sg*w*.33;out.put(nm,p[:,0],p[:,1],z+rise*.30,yaw(n*sg),tint=dt,seed=R.integers(0,4096,k))
 elif K.role('solar')and R.random()<s['solar']:
  nm=K.role('solar')[0];sg=1 if n[1]<0 else-1;t=(np.arange(3)-1)*1.8;p=(m1+m2)/2+np.outer(t,u)+n*sg*w*.25;out.put(nm,p[:,0],p[:,1],z+rise*.5+.05,yaw(n*sg))
def dormers(out,K,s,R,p,z,rise):
 dm=K.role('dormer')
 if not dm:return
 nm=dm[s['seed']%len(dm)];dt=K.tone(nm,s['seed']//3,s['tint']);c=np.array(p.exterior.coords)
 for a,e in zip(c[:-1],c[1:]):
  L=np.hypot(*(e-a));k=int((L-1)//3.2)
  if k<1:continue
  d=(e-a)/L;n=np.array([d[1],-d[0]]);t=(np.arange(k)+.5)*L/k;q=a+np.outer(t,d)-n*.55;out.put(nm,q[:,0],q[:,1],z+.35,yaw(n),tint=dt,seed=R.integers(0,4096,k))
def base_lid(p,z,ti,sd,out):
 out.both(lid(p,z,skin(ROOF,ti,sd)))
def flat_roof(b,out,R,G):
 """A flat roof behind its low wall."""
 s=b['s'];p=b['p'];hi,par=b['hi'],b['par'];z=hi-par;ti,sd=s['ti'],s['seed'];O=[];ins=p.buffer(-.28,join_style='mitre')
 if par>.3 and ins.geom_type=='Polygon'and ins.area>6:
  O+=[lid(ins,z,skin(ROOF,ti,sd)),lid(p.difference(ins),hi,skin(STONE,ti,sd))];g=sh.geometry.polygon.orient(ins)
  for r in[g.exterior,*g.interiors]:
   c=np.array(r.coords)[::-1]
   for a,e in zip(c[:-1],c[1:]):O.append(strip(a,e,z,hi,skin(PLAIN,ti,sd),0,np.hypot(*(e-a)),0,par))
 else:O.append(lid(p,hi,skin(ROOF,ti,sd)));z=hi;ins=p
 out.both(np.concatenate(O));b['roofz']=z
 if not b['b'].get('low'):equip(b,out,R,ins,z)
class Spots:
 """Finds room for things on a roof or in a yard without overlap. Axes u, v follow the longest side."""
 def __init__(s,g,R,pad=.5,avoid=()):
  s.g=g;s.R=R;r=np.array(g.minimum_rotated_rectangle.exterior.coords);a,b=r[1]-r[0],r[2]-r[1];a=a if np.hypot(*a)>=np.hypot(*b)else b;s.u=a/max(.01,np.hypot(*a));s.v=np.array([-s.u[1],s.u[0]]);s.in_=g.buffer(-pad)if pad else g;sh.prepare(s.in_);s.busy=list(avoid);c=sh.get_coordinates(s.in_)if not s.in_.is_empty else np.zeros((1,2));U=np.c_[c@s.u,c@s.v];s.lo,s.hi=U.min(0),U.max(0)
 def rect(s,c,w,d):return PG([c+s.u*i*w/2+s.v*j*d/2 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
 def find(s,w,d,tries=10,near=None,gap=.4):
  """A middle point for a w by d thing; near=(point, distance) keeps it close to something."""
  if s.in_.is_empty:return None
  T=s.R.uniform(s.lo,s.hi,(tries,2))
  for t in T:
   c=s.u*t[0]+s.v*t[1]
   if near is not None and np.hypot(*(c-near[0]))>near[1]:continue
   q=s.rect(c,w,d)
   if s.in_.contains(q)and not any(q.dwithin(b,gap)for b in s.busy):s.busy.append(q);return c
def equip(b,out,R,g,z,light=False):
 """Stair hut, tanks, cooling units, vents, aerials, solar rows; or a garden or terrace."""
 s=b['s'];K=out.K
 if g.area<26:return
 S=Spots(g,R,.7);A=g.area;kind=b['roof'];a=yaw(-S.v);rnd=lambda k:int(R.integers(k));col=s['tint']
 def one(role,w,d,n=1,tries=8,turn=True,tint='ffffff',scale=1.):
  q=K.role(role)
  if not q:return
  for _ in range(n):
   nm=q[rnd(len(q))];bx=K.box(nm);ww,dd=(bx[3]-bx[0])*scale,(bx[5]-bx[2])*scale;c=S.find(ww,dd,tries)
   if c is not None:off=(bx[0]+bx[3])/2*scale,(bx[2]+bx[5])/2*scale;t=a+(np.pi if turn and R.random()<.5 else 0);out.put(nm,*(c-S.u*off[0]*0),z,t,scale,scale,scale,tint,rnd(4096))
 if A>60 and not light and(A>260 or R.random()<.55):one('hut',3.2,4.4,1+(A>900),14)
 if A>420 and not light and s['use']in('office','hotel','clinic','market','civic','school'):one('plant',5,3,1+int(A>1400))
 sg=K.role('roofsign')
 if sg and not light and A>140 and b.get('tier',0)==0 and s['use']in('hotel','market','office','warehouse','workshop')and b['b'].get('name')and z-b['fr']>10 and R.random()<.22:
  f=np.array(b['b']['f'])-np.array(g.centroid.coords[0]);ax=max((S.u,-S.u,S.v,-S.v),key=lambda v:v@f);c=np.array(sh.get_coordinates(sh.ops.nearest_points(g.exterior,Pt(np.array(g.centroid.coords[0])+ax*500))[0])[0])-ax*1.4;q=sg[0];k=1.6;d=np.array([-ax[1],ax[0]])
  if g.buffer(-.3).contains(LS([c-d*2*k,c+d*2*k])):
   import signs as SG
   t=K.nums(q,'face')or[-1.96,.64,1.96,2.16,.11];out.put(q,*c,z,yaw(ax),k,k,k,s['signcol'],0);S.busy.append(Pt(c).buffer(2*k));SG.word(out,b['b']['name'],c,d,ax,z+(t[1]+t[3])/2*k,(t[2]-t[0])*k*.86,(t[3]-t[1])*k*.5,SG.ink(s['signcol']),off=t[4]*k+.02)
 if kind in('garden','terrace')and A>40:
  one('pergola',4,3,1+int(A>220),12);one('planter',1.4,.8,min(14,3+int(A/28)),5);one('gtable',2,2,1+int(A/160));one('parasol',2.6,2.6,int(A/130))
  if kind=='garden':one('shrub',1.5,1.5,min(20,2+int(A/18)),4);one('bench',1.8,.7,1+int(A/200));one('grass',.8,.8,min(18,int(A/22)),3)
  return
 if s['tank']and A>45 and R.random()<s['tank']:one('tank',2.4,2.4,1+int(A>300 and R.random()<.5))
 one('roofac',1.7,1.1,min(9,1+int(A/95)),5);one('vent',.7,.7,min(8,1+int(A/110)),4)
 if R.random()<.35:one('aerial',1.2,.6,1)
 if R.random()<s['solar']:one('solar',1.8,1.2,min(16,int(A/22)),4,False)
 if A>150 and R.random()<.4:one('skylight',1.5,2.1,min(6,int(A/90)),5)
