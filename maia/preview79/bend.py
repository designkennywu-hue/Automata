"""Quick preview only: the finished B74 blocks lifted onto the new ground (ground-79). Writes here, never to maia/world.bin.gz."""
import gzip,struct,json,numpy as np,time
from scipy.ndimage import map_coordinates as mc
t0=time.time();raw=gzip.open('maia/world.bin.gz','rb').read();n=struct.unpack_from('<I',raw)[0];m=json.loads(raw[4:4+n]);pos=(7+n)&~3
g=np.load('maia/ground-79.npz');D=g['delta'].astype(float);p=json.load(gzip.open('maia/plan-77.json.gz'));rows=p['shells']+p['special65']
def at(x,north,G=D):
 x,north=np.atleast_1d(x)/1000,np.atleast_1d(north)/1000;v=mc(G,[(np.clip(north,-8.05,8.05)+8.05)/.023,(np.clip(x,-8.05,8.05)+8.05)/.023],order=1,mode='nearest')
 out=np.maximum(np.maximum(abs(x),abs(north))-8.05,0);return v*np.clip(1-out/4,0,1)
door=np.array([r['door']for r in rows])*1000;lift=at(door[:,0],door[:,1])
byg={}
for r in m['buildings']:byg.setdefault(r[1],[]).append(r)
meshes=[];blob=[];feet=0;worst=0.;gapmax=0.;newN=g['metres'][0].astype(float)
for name,nv,ni,rg in m['meshes']:
 v=np.frombuffer(raw,'<f4',nv*6,pos).reshape(-1,6).copy();pos+=nv*24;t=np.frombuffer(raw,'<u4',ni,pos).astype(np.int64);pos+=ni*4;k,c=name.split('_')
 if k!='city':
  v[:,1]+=at(v[:,0],-v[:,2])
 else:
  own=np.full(ni//3,-1);s=0
  for src,q in rg:
   for r in byg.get(src+'_'+c,[]):own[s+r[2]:s+r[2]+r[3]]=r[0]
   s+=q
  assert (own>=0).all(),(name,(own<0).sum())
  key=np.repeat(own,3)*(nv+1)+t;u,ix,inv=np.unique(key,return_index=True,return_inverse=True);o=np.repeat(own,3)[ix];v=v[t[ix]];t=inv.reshape(-1)
  base=np.zeros(len(rows));base[[r[0]for c_ in rg for r in byg.get(c_[0]+'_'+c,[])]]=[r[4]for c_ in rg for r in byg.get(c_[0]+'_'+c,[])]
  low=v[:,1]<=base[o]+.6;y=v[:,1]+lift[o];gr=at(v[:,0],-v[:,2],newN)-.6
  feet+=int((low&(gr<y)).sum());worst=max(worst,float((y-gr)[low].max()));v[:,1]=np.where(low,np.minimum(y,gr),y)
 meshes.append([name,len(v),len(t),rg]);blob+=[v.astype('<f4').tobytes(),t.astype('<u4').tobytes()]
assert pos==len(raw)
for r in m['buildings']:r[4]+=float(lift[r[0]])
S=m['stats'];S['vertices']=sum(q[1]for q in meshes);m['meshes']=meshes
for o in S.get('outlooks')or[]:o['y']+=float(at(o['x'],-o['z'])[0])
h=S['heath'];one=lambda e:float(at(e[0]*1000,e[1]*1000)[0]);h['eye']+=one(h['start']);h['top']+=one(h['end'])
a=m['fortAccess'];print('fort lift there',at(a['origin'][0],a['origin'][1]))
data=json.dumps(m,separators=(',',':')).encode()
with gzip.GzipFile('maia/preview79/world.bin.gz','wb',mtime=0,compresslevel=2)as f:
 f.write(struct.pack('<I',len(data)));f.write(data);f.write(b' '*(-len(data)%4))
 for b in blob:f.write(b)
print('feet reaching down',feet,'longest %.1f m'%worst,'vertices',S['vertices'],'%.0fs'%(time.time()-t0))
