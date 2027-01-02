"""B77 scale test only. No changes to Deploy, terrain or approved placement."""
from pathlib import Path
from collections import defaultdict,Counter
import blocks as b
import shapely as sh, numpy as np
import gzip,struct,json,shutil,hashlib
out=Path('/tmp/m77/far')
out.mkdir(exist_ok=True,parents=True)
b.read()
data=gzip.open(b.here/'world.bin.gz').read()
length=struct.unpack('<I',data[:4])[0]
inv=json.loads(data[4:4+length])
pos=(length+7)&~3
trial={}
for key,n in inv['meshes']:
 trial[key]=np.frombuffer(data,dtype='<f4',offset=pos,count=n*9).reshape(-1,3,3)
 pos+=n*36
assert pos==len(data)
cells=b.z['load67']['cells']
groups=np.array(b.z['load67']['building'])
assert len(b.rows)==len(groups)==41961 and len(set(groups))==396
assert all(int(v)==cells[i]['count'] for i,v in enumerate(np.bincount(groups)))
lookup=next(r for r in b.z['lookouts66'] if 'High heath' in r['name'])
xy=sh.get_coordinates(sh.centroid(b.fp))
base=np.array([r['base']for r in b.rows])
h=np.array([r['height']for r in b.rows])
use=np.array([q['group']for q in b.z['functions66']])
def write(prefix,replace):
 # Short outlines in the same 50 m square and roof band merge. Keep high
 # roofs and all specials distinct. No group crosses its load67 boundary.
 active=set()if replace else set(map(int,b.ids))
 batches=defaultdict(list)
 for i,(x,y)in enumerate(xy):
  if i in active:continue
  bucket=(int(x//.05),int(y//.05),int((base[i]+h[i])//10)) if h[i]<52 and i<41849 else (i,)
  batches[(int(groups[i]),bucket)].append(i)
 order=sorted(batches)
 items=[batches[k]for k in order]
 ids=[j for a in items for j in a]
 assert sorted(ids+list(active))==list(range(len(groups)))
 rings=np.array([sh.oriented_envelope(sh.geometrycollections(b.fp[a]))for a in items],object)
 corners=sh.get_coordinates(sh.orient_polygons(rings)).reshape(-1,5,2)
 lo=np.array([min(base[a]) for a in items])[:,None]
 hi=np.array([max(base[a]+h[a]) for a in items])[:,None]
 v=b.xyz(corners,lo);w=b.xyz(corners,hi)
 walls=np.stack([v[:,:4],v[:,1:],w[:,1:],v[:,:4],w[:,1:],w[:,:4]],2).reshape(-1,8,3,3)
 roofs=w[:,[0,1,2,0,2,3]].reshape(-1,2,3,3)
 volumes=np.concatenate((walls,roofs),axis=1).astype('<f4')
 meshes={k:a for k,a in trial.items()if not replace or not k.startswith('b')}
 ix=np.array([k[0]for k in order]);far={}
 for group in np.unique(ix):
  j=np.flatnonzero(ix==group)
  col=Counter(use[groups==group]).most_common(1)[0][0]
  k='b%d_far%d'%(col,group);meshes[k]=volumes[j].reshape(-1,3,3)
  far[k]=[items[i]for i in j]
 stats=dict(inputs=len(groups),near=len(active),far=len(ids),loadedGroups=len(cells),mergedRanges=len(far),hulls=len(items),triangles=sum(len(v)for v in meshes.values()),heath=lookup,source=inv['stats']['sha256'])
 manifest=dict(stats=stats,meshes=[[k,len(t)]for k,t in meshes.items()],far=far,buildings=[]if replace else inv['buildings'],roads=inv['roads'])
 desc=json.dumps(manifest,separators=(',',':')).encode()
 fpath=out/(prefix+'world.bin.gz')
 with gzip.GzipFile(fpath,'wb',mtime=0,compresslevel=5)as f:
  f.write(struct.pack('<I',len(desc)));f.write(desc);f.write(b' '*(-len(desc)%4))
  for a in meshes.values():f.write(a.tobytes())
 stats['hash']=hashlib.sha256(fpath.read_bytes()).hexdigest()
 (b.shots/'speed'/(prefix+'stress-data.json')).write_text(json.dumps(stats,indent=2))
 print(stats)
write('all-',True)
write('',False)
shutil.copy(b.here/'maia.html',out/'maia.html')
