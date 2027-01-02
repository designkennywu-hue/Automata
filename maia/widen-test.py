import gzip,json,sys,numpy as np,shapely as sh
from shapely.geometry import shape
k=float(sys.argv[1]);d=json.load(gzip.open('maia/plan-67.json.gz'));net=d['network'];cls=['avenue','collector','local','lane']
rows=d['shells']+d['special65'];B=np.array([shape(q['geometry']) for q in rows]);K=np.array([shape(g) for g in d['blocks']])
c=sh.point_on_surface(B);b,q=sh.STRtree(K).query(c,predicate='intersects')
own=np.full(len(B),-1);own[b]=q
cen=sh.get_coordinates(sh.centroid(B));kc=sh.get_coordinates(sh.centroid(K));m=own>=0;cen[m]=kc[own[m]]
cnt=sh.get_num_coordinates(B);N=sh.set_coordinates(B.copy(),sh.get_coordinates(B)+np.repeat(cen*(k-1),cnt,0))
T=sh.STRtree(N);rng=np.random.default_rng(1);o=[f'k={k} no block {np.sum(~m)} block ha median {np.median(sh.area(K))*100:.2f}']
ds=[shape(g) for g in d['ds']]
for cl in cls:
  G=np.array([shape(g) for g in net[cl]]);L=sh.length(G);i=rng.choice(len(G),2500,p=L/L.sum());s=rng.random(2500)*L[i]
  p=sh.get_coordinates(sh.line_interpolate_point(G[i],s));a=sh.get_coordinates(sh.line_interpolate_point(G[i],np.maximum(0,s-.002)));e=sh.get_coordinates(sh.line_interpolate_point(G[i],np.minimum(L[i],s+.002)))
  t=(e-a)/np.hypot(*(e-a).T)[:,None];p=p*k;P=sh.points(p);R=[]
  for sg in(1,-1):
    r=sh.linestrings(np.stack([p,p+sg*.06*np.c_[-t[:,1],t[:,0]]],1));x,y=T.query(r,predicate='intersects')
    D=np.full(2500,np.inf);np.minimum.at(D,x,sh.distance(sh.intersection(r[x],N[y]),P[x]));R.append(D)
  w=sum(R)*1000;w=w[np.isfinite(w)];o.append(f'  {cl}: {np.percentile(w,[10,50,90]).round(1)} inside building {np.sum(w<3)}')
x,y=T.query(N,predicate='intersects');u=x<y;A=sh.area(sh.intersection(N[x[u]],N[y[u]]))*1e6;o.append(f'  overlapping pairs >1m2: {(A>1).sum()}')
print('\n'.join(o))
