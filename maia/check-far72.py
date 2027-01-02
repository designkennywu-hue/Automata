"""Read back the two actual stress worlds including the merged envelopes."""
from pathlib import Path
import gzip, json, struct, hashlib
import numpy as np, shapely as sh, blocks as b
b.read()
low=np.array([r['base'] for r in b.rows])
top=low+np.array([r['height'] for r in b.rows])
for prefix in ['all-','']:
 f=Path('/tmp/m77/far')/(prefix+'world.bin.gz')
 stat=json.loads((b.shots/'speed'/(prefix+'stress-data.json')).read_text())
 assert hashlib.sha256(f.read_bytes()).hexdigest()==stat['hash']
 buf=gzip.decompress(f.read_bytes())
 n=struct.unpack('<I',buf[:4])[0]
 inv=json.loads(buf[4:4+n]); offset=(n+7)&~3
 hulls=[]; members=[]
 for k,n in inv['meshes']:
  a=np.frombuffer(buf,'<f4',n*9,offset=offset).reshape(n,3,3)
  offset+=n*36
  assert np.isfinite(a).all()
  if k not in inv['far']: continue
  members+=inv['far'][k]
  hulls.append(a.reshape(-1,10,3,3))
 assert offset==len(buf)
 tri=np.concatenate(hulls)
 assert len(tri)==len(members)==stat['hulls']
 rings=sh.polygons(tri[:,[0,2,4,6],0,:][:,:,[0,2]]*[.001,-.001])
 assert np.all(sh.is_valid(rings)) and np.all(sh.area(rings)>0)
 ref=np.array([j for row in members for j in row])
 assert sorted(ref.tolist()+[a[0] for a in inv['buildings']])==list(range(len(top)))
 boxes=np.repeat(np.arange(len(rings)),list(map(len,members)))
 assert np.all(sh.covers(sh.buffer(rings,.000001)[boxes],b.fp[ref]))
 lo=np.full(len(rings),np.inf);hi=-lo
 np.minimum.at(lo,boxes,low[ref]);np.maximum.at(hi,boxes,top[ref])
 assert max(abs(lo-tri[:,:,:,1].min((1,2))))<.001 and max(abs(hi-tri[:,:, :,1].max((1,2))))<.001
 print(f.name,'OK',len(ref),'far members',len(rings),'envelopes',len(inv['buildings']),'near')
