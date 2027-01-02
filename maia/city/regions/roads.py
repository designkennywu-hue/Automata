"""Lane lines and lamps for the stretches of wide road that run between the regions.  sh maia/preview80/run.sh maia/city/regions/roads.py
Run after the regions: it looks where paint already lies and fills only what is bare."""
import sys,glob,os,pickle,numpy as np,shapely as sh
from scipy.spatial import cKDTree
H='maia/city/';sys.path[:0]=[H]
from tiles import Tiles,yaw
L=pickle.load(open('maia/whole/land.pkl','rb'));C=[]
for f in glob.glob(H+'regions/*/near.npz'):
 if '/roads/'in f:continue
 d=np.load(f);m=d['materials'];k=np.array([str(x).startswith(('paint','render_t'))for x in m])[d['mat']]
 t=d['tris'][k][:,:,:3]
 flat=np.ptp(t[:,:,1],axis=1)<.6;c=t[flat].mean(1);C.append(np.c_[c[:,0],-c[:,2]])
K=cKDTree(np.concatenate(C));W,Y=[],[];T=Tiles('roads');lamps=0
NODE=[(r['g'],r['kind'])for r in L['roads']if r['kind']in('avenue','street','hill')]
TR=sh.STRtree([g for g,_ in NODE]);HALF=dict(highway=13,avenue=10.25,street=6.75,hill=4)
def strip(out,q,n,h,o,w):
 a=np.c_[q+n*(o-w/2),h];b=np.c_[q+n*(o+w/2),h];out.append(np.stack([a[:-1],b[:-1],b[1:]],1));out.append(np.stack([a[:-1],b[1:],a[1:]],1))
for i,r in enumerate([x for x in L['roads']if x['kind']in('highway','avenue','street')]):
 g=r['g'];n_=int(np.ceil(g.length/3));s=np.linspace(0,g.length,n_+1);q=sh.get_coordinates(sh.line_interpolate_point(g,s));h=np.interp(s,r['s'],r['h'])+.035
 u=np.gradient(q,axis=0);u/=np.hypot(*u.T)[:,None]+1e-9;n=np.c_[u[:,1],-u[:,0]];bare=K.query(q)[0]>(15 if r['kind']!='highway'else 13)
 P=sh.points(q);a,j=TR.query(P,predicate='dwithin',distance=14);cross=np.zeros(len(q),bool)
 for x,y in zip(a,j):
  if NODE[y][0]is not g and r['kind']!='highway':cross[x]=True
 ok=bare&~cross;e=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]));hw=HALF[r['kind']];lanes=dict(highway=[5.2,8.8],avenue=[3.45,6.85],street=[])[r['kind']]
 for b,z in zip(e[::2],e[1::2]):
  if z-b<4:continue
  k=slice(b,z)
  for sg in(1,-1):
   strip(W,q[k],n[k],h[k],sg*(hw-.35 if r['kind']!='street'else 4.7),.14)
   if r['kind']=='highway':strip(Y,q[k],n[k],h[k],sg*1.6,.14)
   elif r['kind']=='avenue':strip(Y,q[k],n[k],h[k],sg*.16,.12)
  for m in range(b,z-2,3): # a dash, then a gap
   kk=slice(m,m+2)
   for o in lanes:strip(W,q[kk],n[kk],h[kk],o,.14);strip(W,q[kk],n[kk],h[kk],-o,.14)
   if r['kind']=='street':strip(Y,q[kk],n[kk],h[kk],0,.14)
  if r['kind']!='highway':
   for m in range(b+4,z-4,11):
    sg=1 if(m//11)%2 else -1;p=q[m]+n[m]*sg*(hw+1.1);T.put('lampRoad'if r['kind']=='avenue'else'lampModern',*p,h[m]-.05,yaw(-n[m][0]*sg,-n[m][1]*sg));lamps+=1
v=lambda l:np.concatenate(l)[:,:,[0,2,1]]*[1,1,-1]
for l,m in((W,'paintW'),(Y,'paintY')):
 a=v(l);f=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])[:,1]<0;a[f]=a[f][:,[0,2,1]];T.tris(a,m)
T.save();print('lamps',lamps)
