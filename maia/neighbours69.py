"""Street growth from an existing frontage. No district line is a cutting edge."""
from routes69 import *
from scipy.spatial import cKDTree
rng=np.random.default_rng(231)
def targets(r):
 # Demand at individual exchanges, former yards, tenants and hamlets.
 # Select the order and amount of development, never the clipping polygon.
 sites2=r['ds']+r['es']+r['vs']+[wall]
 X=[];group=[]
 for i,g in enumerate(sites2):
  if g.is_empty:continue
  a,b,x,y=g.bounds
  u=rng.uniform([a,b],[x,y],(int((x-a)*(y-b)*1200)+12,2))
  keep=sh.contains_xy(g,*u.T)
  X.extend(u[keep]);group.extend([i]*sum(keep))
 return np.array(X),np.array(group)
def stake(R,aims,b68=b68):
 z,index=targets(b68)
 # spacing by mill or tenancy, adjusted locally by distance to a station,
 # old bridge, yard or dock. The same district can have deep and fine blocks.
 s=np.array([.110,.069,.094,.083,.112,.109,.091,.090,.123,.083,.15,.108,.095,.134,.112,.107,.157,.098,.089,.116]+[.148]*46+[.168]*46+[.071])[index]
 stations=np.array([pair(g)for g in halts]+[market,(.49,-.13),(1.94,-.44),(2.825,.512),(-2.112,1.27),(-1.39,-.656),(-.312,2.183),(-4.29,3.08)])
 d,_=cKDTree(stations).query(z);s*=np.clip(.58+d*.91,.64,1.18)
 s[(index>=66)&(index<112)]=.17
 s*=rng.uniform(.86,1.07,len(s))*np.where(index<20,.757,.84)
 reserve=join([fixed69.buffer(.009),wall.boundary.buffer(.015),b68['wood'],P(fort).buffer(.095)])
 sh.prepare(reserve)
 estate=join([b68['es'][i].buffer(.027) for i in [21,24,37]])
 mask=~sh.contains_xy(reserve,*z.T)&~sh.contains_xy(estate,*z.T)
 z,index,s=z[mask],index[mask],s[mask]
 target=sh.points(z)
 # Make direct returns between earlier streets before adding service alleys
 # and small delivery yards in pockets with only one point of entry.
 for step in range(14):
  lines=surf(R);src=np.array([g for c,g in lines])
  tree=sh.STRtree(src);idx=tree.nearest(target);gap=sh.distance(src[idx],target)
  allow=gap>s*([1.17,.94,.81,.72,.66,.60,.57,.54,.52,.51,.51,.55,.55,.55][step])
  order=np.flatnonzero(allow)
  priority=gap[order]/s[order]+rng.uniform(0,.22,len(order))-.12*np.maximum(0,index[order]-19)
  order=order[np.argsort(-priority)]
  if step<9:order=order[(index[order]<66)|(index[order]==112)]
  dead=step>=9;added=[];crossings=[]
  # Split the candidate list into local buckets, discarding clashing proposals.
  bucket=defaultdict(list)
  def cells(g):
   x,y,X,Y=np.floor(np.array(g.bounds)*4).astype(int)
   return [(a,b)for a in range(x-1,X+2)for b in range(y-1,Y+2)]
  raw=sh.get_parts(sh.union_all(src,grid_size=.000001));ends=sh.get_coordinates(sh.get_point(raw,0))
  vertices=cKDTree(np.vstack([ends,sh.get_coordinates(sh.get_point(raw,-1))]))
  for i in order:
   if gap[i]>.32:continue
   if any(u.distance(target[i])<s[i]*.6 for u in bucket[int(np.floor(z[i,0]*4)),int(np.floor(z[i,1]*4))]):continue
   j=idx[i];host=src[j];d=host.project(target[i]);scale=s[i];id0=index[i]
   if d<.014 or d>host.length-.014:continue
   p=pair(host.interpolate(d));a=vec(host,d)
   dist,k=vertices.query(p)
   if dist<max(.018,.41*scale):
    if dead or dist>.018 or host.distance(P(vertices.data[k]))>.000002:continue
    p=vertices.data[k]
   if index[i]>=66 and index[i]<112 and gap[i]>.115:continue
   direction=(z[i]-p)/gap[i]
   if abs(a@direction)>.34:continue
   # Early streets inherit a work frontage. Older shop lanes dogleg at a rear
   # lot. The decision to continue depends on what is on the opposite side.
   irregular=.16 if id0 in [1,2,3,4,5,6,7,12,112]else .055
   v=direction+a*rng.uniform(-irregular,irregular)
   limit=min(.55,max(.235,scale*4.25))
   h=L([p+v*.002,p+v*limit])
   near=tree.query(h,predicate='intersects')
   if len(near):
    both=sh.intersection(src[near],h)
    ds=sh.distance(both,P(p));m=np.argmin(ds)
    end=pair(nearest_points(P(p),both[m])[1]);width=ds[m]
    if width<scale*.90:continue
    other=src[near[m]]
    dist,k=vertices.query(end)
    if dist<max(.016,.34*scale):
     if dist<.019 and other.distance(P(vertices.data[k]))<.000002:end=vertices.data[k]
     else:width=1.
    if abs(vec(other,other.project(P(end)))@v)>.784:width=1.
   else:width=1.
   if width>limit and not dead:continue
   court=False
   if width>limit or (dead and (rng.random()<.49 or id0>=66)):
    if gap[i]<scale*.70:continue
    width=min(gap[i]*1.12,.214,scale*1.62)
    end=p+width*v;court=True
   if width<.039:continue
   mid=.45*p+.55*end+a*(rng.normal()*.024*width if irregular>.1 else 0)
   g=L([p,mid,end])
   if reserve.intersects(g):
    if not dead:continue
    h0=reserve.intersection(g)
    length=P(p).distance(h0)-.017
    if length<scale*.62:continue
    g=substring(g,0,length);court=True
    if reserve.intersects(g):continue
   # Maintain usable frontage. No crossed through routes except at the ends.
   core=substring(g,.012,g.length-.012)
   if len(tree.query(core,predicate='intersects')):continue
   if court and tree.query(P(g.coords[-1]),predicate='dwithin',distance=.024).size:continue
   check=sh.get_coordinates(sh.line_interpolate_point(g,[.26,.5,.74],normalized=True))
   if np.min(sh.distance(sh.points(check),src[tree.nearest(sh.points(check))]))<min(.27*scale,.19*g.length):continue
   keys=cells(g)
   if any(g.distance(u)<scale*.56 for u in bucket[int(np.floor(z[i,0]*4)),int(np.floor(z[i,1]*4))]):continue
   for k in keys:bucket[k].append(g)
   if court:
    why='yard' if id0 in [4,8,10,11,13,15,16]else 'farm gate' if 66<=id0<112 else 'garden court' if 20<=id0<66 else 'rear court'
    if g.distance(freeway)<.043:why='highway turning head'
    elif g.distance(tracks)<.04:why='rail fence'
    elif g.distance(water)<.048:why='landing'
    aims.append((P(g.coords[-1]),why))
   c='lane' if court or (step>5 and (g.length<.1 or id0 in (1,3,112)))else 'local'
   R[c].append(g);added.append(g)
  print('generation',step,len(added),round(sum(g.length for g in added),1),flush=True)
def build():
 R,A,aims,rec=survey()
 stake(R,aims)
 (cache/'grown69').write_bytes(pickle.dumps((R,A,aims,rec)))
def grown():
 return pickle.loads((cache/'grown69').read_bytes())
if __name__=='__main__':build()

