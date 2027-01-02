"""The ground surface exactly as the page draws it, read once from the finished map, so that feet and paint sit right."""
import os,gzip,json,struct,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));MAIA=os.path.dirname(os.path.dirname(HERE));C=24.
class Ground:
 def __init__(s,box,src=None):
  """box: list of (x0,y0,x1,y1) areas that matter."""
  src=src or MAIA+'/lots/world.bin.gz';raw=gzip.open(src,'rb').read();n=struct.unpack_from('<I',raw)[0];W=json.loads(raw[4:4+n]);p=(7+n)&~3;V=[];K=[]
  for name,nv,ni,rg in W['meshes']:
   a,b=p,p+nv*24;p=b+ni*4
   if not name.startswith('ground'):continue
   v=np.frombuffer(raw,'<f4',nv*6,a).reshape(-1,6);x0,x1,y0,y1=v[:,0].min(),v[:,0].max(),-v[:,2].max(),-v[:,2].min()
   if not any(x1>q[0]and x0<q[2]and y1>q[1]and y0<q[3]for q in box):continue
   t=np.frombuffer(raw,'<u4',ni,b).reshape(-1,3);o=0
   for g,k in rg:
    if g!='water':
     q=v[t[o:o+k]][:,:,:3];c=q.mean(1);ok=np.zeros(k,bool)
     for z in box:ok|=(c[:,0]>z[0]-25)&(c[:,0]<z[2]+25)&(-c[:,2]>z[1]-25)&(-c[:,2]<z[3]+25)
     q=q[ok].astype(float);e_,f_=q[:,1]-q[:,0],q[:,2]-q[:,0];nrm=abs(e_[:,0]*f_[:,2]-e_[:,2]*f_[:,0]);q=q[nrm>1e-4];V.append(q);K.append(np.full(len(q),g=='asphalt'))
    o+=k
  s.V=np.concatenate(V)if V else np.zeros((0,3,3));s.road=np.concatenate(K)if K else np.zeros(0,bool);s.V[:,:,2]*=-1 # now east, height, north
  lo,hi=s.V[:,:,[0,2]].min(1),s.V[:,:,[0,2]].max(1);i0=np.floor(lo/C+1e-4).astype(int);i1=np.floor(hi/C-1e-4).astype(int);k=[];t=[]
  for dx in(0,1):
   for dy in(0,1):m=(i0[:,0]+dx<=np.maximum(i1[:,0],i0[:,0]))&(i0[:,1]+dy<=np.maximum(i1[:,1],i0[:,1]));k.append((i0[m,0]+dx)*100000+i0[m,1]+dy);t.append(np.flatnonzero(m))
  k=np.concatenate(k);t=np.concatenate(t);o=np.argsort(k,kind='stable');s.k,s.t=k[o],t[o];A=s.V[:,0];e,f=s.V[:,1]-A,s.V[:,2]-A;s.D=e[:,0]*f[:,2]-e[:,2]*f[:,0];s.A,s.e,s.f=A,e,f
 def __call__(s,x,y,other=None):
  """Height of the highest ground at each point. other(x,y) answers where the map has none."""
  x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));sh_=x.shape;x,y=x.ravel(),y.ravel();h=np.full(len(x),-1e9)
  for a in range(0,len(x),60000):
   X,Y=x[a:a+60000],y[a:a+60000];k=np.floor(X/C).astype(int)*100000+np.floor(Y/C).astype(int);i=np.searchsorted(s.k,k);m=np.searchsorted(s.k,k,'right')-i;n=m.sum()
   if not n:continue
   w=np.repeat(np.arange(len(X)),m);j=s.t[np.repeat(i-np.r_[0,np.cumsum(m)[:-1]],m)+np.arange(n)];dx,dy=X[w]-s.A[j,0],Y[w]-s.A[j,2];u=(dx*s.f[j,2]-dy*s.f[j,0])/s.D[j];v=(s.e[j,0]*dy-s.e[j,2]*dx)/s.D[j];ok=(u>-1e-3)&(v>-1e-3)&(u+v<1.001);z=s.A[j,1]+u*s.e[j,1]+v*s.f[j,1];r=np.full(len(X),-1e9);np.maximum.at(r,w[ok],z[ok]);h[a:a+60000]=r
  m=h<-1e8
  if m.any()and other is not None:h[m]=other(x[m],y[m])+.11
  return h.reshape(sh_)
