"""Run by world.py once the old map's maker (M) is loaded: the plain shapes that this region replaces. NEW is sites.pkl."""
import numpy as np,shapely as sh,pickle,os
def setup(M,NEW,D):
 M.special=M.special&~np.isin(np.arange(len(M.special)),NEW.get('drop',[]))
 for k,(name,col,src,g)in enumerate(NEW.get('extra',[])):M.add('b_'+name,M.parts([g]));M.EXTRA.insert(k,('b_'+name,col,src))
 OLD,GR=M.old,M.ground;W={k:v for k,v in np.load(D+'woods.npz').items()};X=np.load(D+'trees.npz')if os.path.exists(D+'trees.npz')else None
 if X is not None:W={k:np.concatenate([W[k],X[k]])for k in('p','z','s','kind','yaw')}
 A=pickle.load(open(D+'woods.pkl','rb'));near=A['near'];T=sh.STRtree(M.tiles(near))
 def inside(x,z):o=np.zeros(len(x),bool);o[np.unique(T.query(sh.points(x,-z),predicate='intersects')[0])]=True;return o
 def old():
  d,keep,w,cnt=OLD();o={}
  for k,v in d.items():
   if k[0]=='solid'and str(k[2]).startswith('rail'):v=v.copy();v[:,:,3]=57 # a stone bed, not planks
   if k[0]!='grove'or k[2]in('stone','gate'):o[k]=v;continue
   if k[2]=='wood'and(v[:,0,3]==55).all():o.setdefault(('G','wood'),[]).append(v);continue
   if k[2]=='wood':o[k]=v;continue
   n=len(v)//30*30;c=np.repeat(v[:n,:,[0,2]].reshape(-1,90,2).mean(1),30,0)if len(v)==n else v[:,:,[0,2]].mean(1);m=inside(c[:,0],c[:,1])
   if (~m).any():o[k]=ragged(v[~m])
  S=np.concatenate(o.pop(('G','wood')));S=canopy(S)
  J=lambda t:((t[:,0,0]+8064)//800).astype(int)*100+((-t[:,0,2]+8064)//800).astype(int)
  for src,t in[('wood',S)]+trees():
   j=J(t)if src=='wood'else np.repeat(J(t[::16]),16)
   for i in np.unique(j):
    q=t[j==i].astype('<f4');k=('grove',int(i),src);o[k]=np.concatenate([o[k],q])if k in o else q
  print('woods: canopy',len(S),'triangles; trees',len(W['p']),flush=True);return o,keep,w,cnt
 def ragged(v):
  """Push the corners of the far round bushes in and out."""
  v=v.copy();q=np.round(v[:,:,:3]*4).astype(np.int64);h=lambda a:((q[...,0]*73856093^q[...,1]*19349663^q[...,2]*(83492791+a))%1000)/500.-1
  for i,a in((0,1),(1,7),(2,13)):v[:,:,i]+=h(a)*1.15
  return v
 def canopy(S):
  """Far woods keep one sheet, without its walls: it comes down to the ground at a broken edge."""
  n=np.cross(S[:,1,:3]-S[:,0,:3],S[:,2,:3]-S[:,0,:3]);a=np.linalg.norm(n,axis=1);up=n[:,1]/np.maximum(a,1e-9)>.45;S=S[up].copy();c=S[:,:,[0,2]].mean(1);S=S[~inside(c[:,0],c[:,1])]
  q=np.round(S[:,:,[0,2]].reshape(-1,2)*10).astype(np.int64);u,i=np.unique(q,axis=0,return_inverse=True);i=i.reshape(-1,3);e=np.sort(np.concatenate([i[:,[0,1]],i[:,[1,2]],i[:,[2,0]]]),1);ue,cn=np.unique(e,axis=0,return_counts=True);b=np.unique(ue[cn==1]);P=u/10.
  from scipy.spatial import cKDTree
  d=cKDTree(P[b]).query(P,workers=-1)[0];g=M.H(P[:,0],-P[:,1]);h=np.zeros(len(P));np.maximum.at(h,i.ravel(),S[:,:,1].ravel());h=np.clip(h-g,2,16);r=(np.sin(P[:,0]*12.9898+P[:,1]*78.233)*43758.5453)%1;t=np.clip(d/46.,0,1);k=np.sin(t*np.pi/2);y=g+k*(h*(.72+.5*r))-(1-k)*.8;S[:,:,1]=y[i]
  mv=(r[b]-.5)*9;P2=P.copy();P2[b,0]+=mv;P2[b,1]+=((r[b]*7)%1-.5)*9;S[:,:,0]=P2[i][:,:,0];S[:,:,2]=P2[i][:,:,1];S[:,:,3]=(60+(np.sin(S[:,0,0]/190)+np.cos(S[:,0,2]/230)>.3))[:,None];return S
 def trees():
  """A plain shape of sixteen faces inside each tree near the city: what is seen from afar."""
  p,z,s,kind,yaw=(W[k]for k in('p','z','s','kind','yaw'));out=[]
  a=np.arange(4)*np.pi/2
  for k,src,(r0,y0,r1,y1,y2)in((0,'crown',(3.,2.7,4.3,6.3,10.3)),(1,'crown',(2.6,2.6,3.9,6.,10.8)),(2,'copse',(3.1,2.6,4.4,6.2,10.1)),(3,'copse',(3.5,1.8,2.4,6.4,13.2))):
   m=kind==k;n=m.sum();q=np.random.default_rng(k).uniform(.82,1.18,(n,10));S_=s[m][:,None];R=lambda r,y,i,o:np.stack([p[m,0][:,None]+np.cos(a+yaw[m][:,None]+o)*r*S_*q[:,i:i+4],z[m][:,None]+y*S_*(.93+.14*q[:,i:i+4]/1.18),-(p[m,1][:,None]+np.sin(a+yaw[m][:,None]+o)*r*S_*q[:,i:i+4])],-1)
   A,B=R(r0,y0,0,0.),R(r1,y1,4,.5);top=np.stack([p[m,0],z[m]+y2*s[m],-p[m,1]],-1)[:,None].repeat(4,1);bot=np.stack([p[m,0],z[m]+y0*.8*s[m],-p[m,1]],-1)[:,None].repeat(4,1);j=[1,2,3,0]
   t=np.stack([np.stack([bot,A[:,j],A],2),np.stack([A,A[:,j],B],2),np.stack([A[:,j],B[:,j],B],2),np.stack([B,B[:,j],top],2)],1).reshape(-1,3,3);o=np.zeros((len(t),3,6));o[:,:,:3]=t;o[:,:,3]=(60 if k<2 else 61);out.append((src,o))
  return out
 M.old=old
