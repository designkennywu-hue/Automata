import sys,json,gzip,hashlib,numpy as np,shapely as sh
from shapely.geometry import shape
from scipy.ndimage import map_coordinates as mc,distance_transform_edt as edt
D=sys.argv[1];z=np.load(D+'/zone.npz');d=np.load(D+'/deltaR5_14.npz')['d'].astype(float);L=np.load('maia/levels-64b.npz')['metres'];p=json.load(gzip.open('maia/plan-77.json.gz'))
at=lambda G,q:mc(np.asarray(G,float),((np.asarray(q)[...,::-1].reshape(-1,2)+8.05)/.023).T,order=1,mode='nearest')
hard={'rail':sh.union_all([shape(g)for g in p['rail']]),'motorway':sh.union_all([shape(g)for g in p['network']['motor']+p['network']['ramp']]),'water':sh.union_all([shape(p['water'])]+[shape(g)for g in p['streams']])}
st=[shape(g)for k in('avenue','collector','local','lane')for g in p['network'][k]]
for k,h in hard.items():
  q=[w for g in st if g.intersects(h)for w in sh.get_parts(g.intersection(h))];c=np.array([x.centroid.coords[0]for x in q if not x.is_empty]);print(k,'crossings',len(c),'max ground change there',abs(at(d,c)).max().round(2),[(c[i].round(2).tolist(),at(d,c[i:i+1])[0].round(1))for i in np.argsort(-abs(at(d,c)))[:5]]);r=[sh.Point(v).buffer(.04).exterior.coords for v in c];print('   40 m out',np.percentile([abs(at(d,np.array(v))).max()for v in r],[50,90,100]).round(1))
print('stations',[round(float(at(d,shape(g).coords)[0]),2)for g in p['stations']],'centre site',abs(at(d,sh.get_coordinates(shape(p['sites']['Central'])))).max().round(2))
W=L[3];N=L[0]+d;dw,ix=edt(~np.array(z['fix']),return_indices=True)
bl=np.array([s['base']for s in p['shells']]);door=np.array([s['door']for s in p['shells']]);nb=bl+at(d,door)
# ground lower than nearest river surface, within 150 m, old and new
import rasterio.features as rf
from rasterio.transform import Affine
wm=rf.rasterize([(shape(p['water']),1)],(701,701),transform=Affine(.023,0,-8.0615,0,.023,-8.0615)).astype(bool);e,i=edt(~wm,return_indices=True);lev=W[i[0],i[1]];near=(~wm)&(e*23<300)
print('cells lower than the river surface, old/new',int((L[0]-lev<-.1)[near].sum()),int((N-lev<-.1)[near].sum()),'D<-1 cells',int((d<-1).sum()))
F=[shape(s['geometry'])for s in p['shells']];g0=[];g1=[]
for s,g,b in zip(p['shells'],F,nb):
  q=sh.get_coordinates(g);a=at(N,q);o=at(L[0],q);g1.append((b-a.min(),a.max()-b));g0.append((s['base']-o.min(),o.max()-s['base']))
g0,g1=np.array(g0),np.array(g1)
for n,g in(('old',g0),('new',g1)):print(n,'foundation showing p50/p90/p99/max',np.percentile(g[:,0],[50,90,99,100]).round(1),'buried back',np.percentile(g[:,1],[50,90,99,100]).round(1),'over 3 m either way',int((g.max(1)>3).sum()))
print('door step change',abs((nb-at(L[1]+d,door))-(bl-at(L[1],door))).max())
M=np.stack([N,L[1]+d,L[2],L[3]]).astype('float32');np.savez_compressed('maia/ground-79.npz',metres=M,delta=d.astype('float32'))
json.dump(dict(source77=hashlib.sha256(open('maia/plan-77.json.gz','rb').read()).hexdigest(),note='2D draft, not approved. Order: id, base in metres. Old base plus ground change at the door.',bases=[[s['id'],round(float(b),2)]for s,b in zip(p['shells'],nb)]),gzip.open('maia/bases-79.json.gz','wt'))
