"""Between the regions: railway, station, the big sites, parks and woods.  sh maia/city/regions/between/try.sh   does every step."""
import sys,os,json,math,pickle,time;sys.path[:0]=['maia/city/dress','maia/whole','maia/city/regions/between'];os.environ.setdefault('TOWN','maia/lots/town.pkl')
import numpy as np,shapely as sh
D='maia/city/regions/between/'
import mesh as M,region,check,fronts as F,ground
NEW=pickle.load(open(D+'sites.pkl','rb'));N0=len(M.T['pieces']);M.T['pieces']=list(M.T['pieces'])+NEW['pieces'];IDS=list(range(N0,N0+len(NEW['pieces'])))
class J:
 load=staticmethod(lambda f:(lambda q:{**q,'between':{'pieces':IDS}}if'exchange'in q else q)(json.load(f)));dump=staticmethod(json.dump)
region.json=J
class Between(region.Region):
 def __init__(s):
  super().__init__('between');s.site={};s.NEW=NEW
  for n,i in zip(NEW['names'],IDS):s.site.setdefault(n,[]).append(i)
 def _ground(s):
  q=[t['b'].buffer(60).bounds for t in s.pieces.values()];f=D+'out/world.bin.gz';g=ground.Ground(q,f if os.path.exists(f)else None);h=s.M.H;s.G=lambda x,y,o=None:g(x,y,h);s.GR=g
def main():
 R=Between();R._ground();parts=[]
 for f in('between_yard','between_works','between_mall','between_hospital','between_parks','between_campus','between_prison','between_lone'):
  if os.path.exists(D+f+'.py'):parts.append(__import__(f))
 for n,L in NEW.get('buildings',{}).items():
  for g,h,f,st,k in L:
   g=max(sh.get_parts(g),key=lambda q:q.area)if not g.is_empty else g
   if g.area>40:R.add(g,h,f,st,**k)
 for p in parts:
  if hasattr(p,'prepare'):p.prepare(R)
 def last(out,C,G,R):
  for p in parts:t=time.time();p.build(out,C,G,R);print(p.__name__,'%.1fs'%(time.time()-t),flush=True)
  lawns(out,R);tidy(out,R);woods(out,R)
 R.also(last);R.run({'*':dict(parked=.25)},save=False)
 try:check.check(R)
 except Exception as e:print('check failed',repr(e))
 R.changed.clear();R.holes=list(R.holes)+[t['b']for t in R.pieces.values()]+[pickle.load(open(D+'woods.pkl','rb'))['clear']];off_highway(R);near_trees(R);R.save()
def lawns(out,R):
 """Trees and shrubs on whatever open grass is left round the big sites."""
 import between_parts as BP;from scipy.spatial import cKDTree
 r=np.random.default_rng(71);P=np.concatenate([v[:,[0,2]]*[1,-1]for L in out.P.values()for v in L]);C=np.concatenate([t[:,:,[0,2]].mean(1)*[1,-1]for k,_,t in out.B if k=='city']);T=cKDTree(P);U=cKDTree(C);X=[g for n,c,src,g in NEW['extra']if src!='green'];hard=sh.unary_union([g for g in X if not g.is_empty]+[b['p'].buffer(5)for b in R.buildings if'p'in b]+[q['p']for q in R.lots]+[sh.LineString(q['line']).buffer(q['half']+4.5)for q in R.roads]+[R.M.railU.buffer(12)]).buffer(1.5);sh.prepare(hard);n=0
 for k in('hospital','mall','academy','college'):
  for i in R.site[k]:
   b=R.pieces[i]['b'].buffer(-5);x0,y0,x1,y1=b.bounds;p=r.uniform([x0,y0],[x1,y1],(int((x1-x0)*(y1-y0)/95),2));p=p[sh.contains_xy(b,p[:,0],p[:,1])];p=p[~sh.contains_xy(hard,p[:,0],p[:,1])];p=p[(T.query(p)[0]>4)&(U.query(p)[0]>6)];w=np.sin(p[:,0]*.03)*np.cos(p[:,1]*.035);keep=[]
   for q,c in zip(p[w>-.35],w[w>-.35]):
    if all((q[0]-a[0])**2+(q[1]-a[1])**2>42 for a in keep):keep.append(q);BP.tree(None,q[0],q[1],int(c*7)%3,r.uniform(.75,1.2))
   n+=len(keep);e=p[w<=-.35][::3]
   if len(e):out.put('flowerBedMeadow',e[:,0],e[:,1],R.G(e[:,0],e[:,1]),r.uniform(0,6,len(e)))
 print('lawn trees',n)
def tidy(out,R):
 """Loose things never stand inside a building or in a driving lane."""
 import between_parts as BP
 B=sh.unary_union([b['p']for b in R.buildings if'p'in b]);B=B.union(sh.unary_union([sh.LineString(r['line']).buffer(r['half']-.1)for r in R.roads]));sh.prepare(B)
 for n in list(out.P):
  if n.startswith(('between-floodmast','benchPark','lamp','flowerBed','binSq','shrub','railing','bollard','between-car','between-cab','between-loco','between-mast')):
   v=np.concatenate(out.P[n]);h=np.asarray(R.G(v[:,0],-v[:,2]),float);out.P[n]=[v[~(sh.contains_xy(B,v[:,0],-v[:,2])&(np.abs(v[:,1]-h)<1))]]
 BP.TREES[:]=[t for t in BP.TREES if not B.contains(sh.Point(t[0],t[1]))]
def off_highway(R):
 """Solid shapes of this region stay off highways and ramps, unless they pass well above or below."""
 o=[];n=0
 for k,s,t in R.result['B']:
  c=t[:,:,:3].mean(1);h=np.asarray(R.G(c[:,0],-c[:,2]),float);m=sh.contains_xy(R.M.OUTOF2,c[:,0],-c[:,2])&(t[:,:,1].min(1)<h+4.5)&(t[:,:,1].max(1)>h-.3);n+=m.sum()
  if(~m).any():o.append((k,s,t[~m]))
 R.result['B']=o;print('solid triangles taken off the highways',n)
def near_trees(R):
 """The page keeps every tree of the town kit in memory at all times, and is full. Ours are the grove trees, drawn up to 600 m."""
 P=R.result['P'];M_={'treeCrape':'beech','treeDogwood':'lime','treeOlive':'oak','treeCherryGreen':'lime','treeOak':'oak','treeZelk':'beech','treePlane':'lime','treeGinkgo':'lime','treeBirch':'lime','treeMaple':'beech','pine':'fir','conifer':'fir'};n=0
 for k in list(P):
  for a,b in M_.items():
   if k.startswith(a):v=np.array(P.pop(k),float);v[:,7]=0xffffff;b='between-grove-'+b;P[b]=np.concatenate([P[b],v])if b in P else v;n+=len(v);break
 print('town trees made grove trees',n)
def woods(out,R):
 import between_parts as BP
 t=np.array(BP.TREES or np.zeros((0,5)),float).reshape(-1,5);t=t[~sh.contains_xy(R.M.OUTOF2,t[:,0],t[:,1])];zt=np.array(R.G(t[:,0],t[:,1]),float)if len(t)else np.zeros(0);np.savez_compressed(D+'trees.npz',p=t[:,:2],z=zt,s=t[:,2],kind=t[:,3].astype(int),yaw=t[:,4]);print('park trees',len(t))
 W=np.load(D+'woods.npz');p,z,s,k,y=(np.concatenate([W[n],v])for n,v in(('p',t[:,:2]),('z',zt),('s',t[:,2]),('kind',t[:,3].astype(int)),('yaw',t[:,4])));r=np.random.default_rng(3);L=sh.unary_union([sh.LineString(q['line']).buffer(q['half']+.4)for q in R.roads]);sh.prepare(L);m=~sh.contains_xy(L,p[:,0],p[:,1]);p,z,s,k,y=p[m],z[m],s[m],k[m],y[m]
 for j,n in enumerate(('oak','beech','lime','fir')):m=k==j;v=s[m]*.98;out.put('between-grove-'+n,p[m,0],p[m,1],z[m]-.1,y[m],v,v*r.uniform(.92,1.1,m.sum()),v)
 q,z=W['shrub'],W['sz'];k=r.integers(5,size=len(q))
 for j,n in enumerate(('shrubLaurel','shrubLoose','grassTall','shrubFern','flowerAzalea')):m=k==j;v=r.uniform(.8,1.5,m.sum());out.put(n,q[m,0],q[m,1],z[m]-.1,r.uniform(0,6.28,m.sum()),v,v,v)
if __name__=='__main__':main()
