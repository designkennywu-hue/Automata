"""Collects near detail for one region: kit pieces by name, and special shapes. See CONTRACT.md."""
import json,os,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))
_K=None
def kit():
 global _K
 if _K is None:_K=json.load(open(HERE+'/kit/kit.json'))
 return _K
def yaw(nx,ny):return float(np.arctan2(nx,-ny))
class Tiles:
 def __init__(s,region):s.r=region;s.P={};s.T=[];s.K=kit()['pieces'];s.M={m['name']:i for i,m in enumerate(kit()['materials'])}
 def put(s,piece,x,y,h,a=0.,sx=1.,sy=1.,sz=1.,tint='ffffff',seed=0):
  if piece not in s.K:raise KeyError('no piece '+piece)
  s.P.setdefault(piece,[]).append((x,h,-y,a,sx,sy,sz,int(tint,16),seed%4096))
 def tris(s,t,material,tint='ffffff'):
  """(n,3,3) points, or (n,3,8) points, normals and uv, in 3D metres."""
  t=np.asarray(t,float)
  if not len(t):return
  if t.shape[2]==3:
   n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);l=np.linalg.norm(n,axis=1);ok=l>1e-9;t,n=t[ok],(n[ok]/l[ok,None]);o=np.zeros((len(t),3,8));o[:,:,:3]=t;o[:,:,3:6]=n[:,None];t=o
  s.T.append((t.astype('<f8'),s.M[material],int(tint,16)))
 def save(s):
  d=HERE+'/regions/'+s.r;os.makedirs(d,exist_ok=True);names=sorted(s.P);R=[np.c_[np.full(len(s.P[n]),i),np.array(s.P[n],float)]for i,n in enumerate(names)]
  tr=np.concatenate([t for t,_,_ in s.T])if s.T else np.zeros((0,3,8));m=np.concatenate([np.full(len(t),k)for t,k,_ in s.T])if s.T else np.zeros(0);c=np.concatenate([np.full(len(t),k)for t,_,k in s.T])if s.T else np.zeros(0)
  np.savez_compressed(d+'/part.npz',materials=np.array(list(s.M)),names=np.array(names),put=np.concatenate(R)if R else np.zeros((0,10)),tris=tr,mat=m.astype(int),tint=c.astype(int));os.replace(d+'/part.npz',d+'/near.npz');print(s.r,'pieces',sum(map(len,R)),'kinds',len(names),'special triangles',len(tr))
