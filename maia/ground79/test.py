import sys,json,gzip,heapq,numpy as np,shapely as sh
from shapely.geometry import shape
from scipy.ndimage import map_coordinates as mc,gaussian_filter as gf,label
D,s=sys.argv[1:3];z=np.load(D+'/zone.npz');d=np.load(D+f'/delta{s}.npz')['d'].astype(float);L=np.load('maia/levels-64b.npz')['metres'].astype(float);p=json.load(gzip.open('maia/plan-77.json.gz'))
T=L[0];N=T+d;S0=L[1];S1=S0+d;at=lambda G,q:mc(G,((np.asarray(q)[...,::-1].reshape(-1,2)+8.05)/.023).T,order=1,mode='nearest')
LIM=dict(avenue=6,collector=8,local=10,lane=14);out={}
for k,l in LIM.items():
  a=[];b=[]
  for g in map(shape,p['network'][k]):
    m=max(1,round(g.length/.04));q=sh.get_coordinates(sh.line_interpolate_point(g,np.linspace(0,g.length,m+1)));e=np.hypot(*np.diff(q,axis=0).T)*1000+1e-6
    a+=list(abs(np.diff(at(S0,q)))/e*100);b+=list(abs(np.diff(at(S1,q)))/e*100)
  a,b=np.array(a),np.array(b);print(k,'old p50/p90/max',*np.percentile(a,[50,90,100]).round(1),'new',*np.percentile(b,[50,90,100]).round(1),'over',int((a>l).sum()),'->',int((b>l).sum()),'of',len(b));out[k]=dict(p50=float(np.median(b)),p90=float(np.percentile(b,90)),max=float(b.max()),over=int((b>l).sum()),n=len(b))
F=[shape(q['geometry'])for q in p['shells']];H=np.array([q['height']for q in p['shells']]);base=np.array([q['base']for q in p['shells']])
c=np.array([g.centroid.coords[0]for g in F]);area=sh.area(np.array(F))*1e6
for nme,G in(('old',T),('new',N)):
  r=np.array([np.ptp(at(G,sh.get_coordinates(g)))for g in F]);print(nme,'footprint drop >1',int((r>1).sum()),'>2',int((r>2).sum()),'>3',int((r>3).sum()),'>5',int((r>5).sum()),'largest m2',area.max().round(),'big>1200',int((area>1200).sum()),'their max',r[area>1200].max().round(1),'p99',np.percentile(r,99).round(1))
  g=np.gradient(gf(G,2.6),23);sl=np.hypot(*g)*100;v=at(sl,c);print('   buildings on slope >3,6,10:',[round(float((v>t).mean()*100),1)for t in(3,6,10)])
np.save(D+f'/drop{s}.npy',r)
# depressions
def flood(h,o):
  n=h.shape[0];w=np.full(h.shape,np.inf);q=[]
  for j,i in zip(*np.nonzero(o)):w[j,i]=h[j,i];q.append((h[j,i],j,i))
  heapq.heapify(q)
  while q:
    v,j,i=heapq.heappop(q)
    if v>w[j,i]:continue
    for a,b in((0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):
      y,x=j+a,i+b
      if 0<=y<n and 0<=x<n:
        t=max(h[y,x],v)
        if t<w[y,x]:w[y,x]=t;heapq.heappush(q,(t,y,x))
  return w-h
o=z['fix'].copy();o[0]=o[-1]=1;o[:,0]=o[:,-1]=1
for nme,G in(('old',T),('new',N)):
  f=flood(G,o);m,k=label(f>.5);mx=[f[m==i].max()for i in range(1,k+1)];big=[(round(float(f[m==i].max()),1),int((m==i).sum()*529),[round(v*.023-8.05,2)for v in np.argwhere(m==i).mean(0)[::-1]])for i in range(1,k+1)if f[m==i].max()>1];print(nme,'hollows >0.5 m',k,'>1 m',sorted(big)[::-1][:8]);
# sights
tr=sh.STRtree(F)
def see(a,b,eye,top,G,e):
  ln=sh.LineString([a,b]);n=int(ln.length/.01);q=np.linspace(a,b,n+1)[2:-4];t=np.linspace(0,1,n+1)[2:-4];ray=eye+(top-eye)*t;gr=(ray-at(G,q)).min()
  w=99.
  for i in tr.query(ln,predicate='intersects'):
    u=ln.project(F[i].centroid)/ln.length
    if .01<u and ln.length*(1-u)>.06:w=min(w,eye+(top-eye)*u-(base[i]+e[i]+H[i]))
  return round(float(min(gr,w)),1)
e=at(d,c);z0=e*0
for q in p['views66']+p['lookouts66']:
  a,b=q['start'],q['end'];da,db=at(d,[a,b]);print(q.get('name')[:40],'old clear',see(a,b,q['eye'],q['top'],T,z0),'new clear',see(a,b,q['eye']+da,q['top']+db,N,e),'dEye',round(da,1),'dTop',round(db,1))
i,j=[round((v+8.05)/.023)for v in p['fort']];print('fort ground',N[j,i],'max within 1km',N[j-43:j+44,i-43:i+44].max(),'was',T[j-43:j+44,i-43:i+44].max());print('summit',T.max(),N.max())
