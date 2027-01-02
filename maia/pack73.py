"""Pack indexed terrain and structures. A tile is a single draw per collision
role. Keep material and source ranges in the manifest for independent probes."""
import numpy as np, shapely as sh, json, gzip, struct, time, hashlib
import fit73 as f, streets73 as s, region73 as r, civil73 as c, blocks as b
from pathlib import Path
from collections import defaultdict,Counter
from shapely.geometry import shape
base=['soil','water','clay','rim','walk','parking','green','tram','gallery','bank','deck','rail','motor','ramp','stall','apron','ditch','shared','path','island']
def axes():
 global waytree,starts,along,normal,offset,kind
 rows=[];start=[];cats=[]
 for k,g in zip([*s.category,*([11]*4),*([12]*48)],list(s.lines)+list(s.express)):
  p=sh.get_coordinates(g)*[1000,-1000];v=np.linalg.norm(np.diff(p,axis=0),axis=1)
  rows.append(np.stack([p[:-1],p[1:]],1));start.extend(np.r_[0,np.cumsum(v[:-1])]);cats.extend([k]*len(v))
 seg=np.concatenate(rows);keep=np.linalg.norm(seg[:,1]-seg[:,0],axis=1)>1e-5
 seg=seg[keep];offset=np.array(start)[keep];kind=np.array(cats)[keep]
 starts=seg[:,0];along=seg[:,1]-starts;along/=np.linalg.norm(along,axis=1)[:,None]
 normal=along[:,::-1]*[-1,1]
 ids=np.flatnonzero(kind<11)
 waytree=sh.STRtree(sh.linestrings(seg[ids]))
def tag(name,t):
 a=np.zeros(t.shape,dtype='<f4')
 if name in ('asphalt','green','parking'):
  p=t[:,:,[0,2]].astype(float)
  ix=waytree.nearest(sh.points(p.mean(1)))
  typ=kind[ix]
  if name=='asphalt':
   a[:,:,0]=20+typ[:,None]
   d=p-starts[ix,None]
   a[:,:,1]=np.sum(d*normal[ix,None],axis=2)
   a[:,:,2]=offset[ix,None]+np.sum(d*along[ix,None],axis=2)
   if r.out.name=='B74':
    import forks74
    forks74.paint(t,a)
  else:
   idx=np.full(len(t),base.index(name))
   if name=='parking':idx[typ==2]=14;idx[typ==3]=15
   else:idx[typ==8]=16
   a[:,:,0]=idx[:,None]
 elif name.startswith('motor'):
  a[:,:,0]=12;g=s.high[int(name[5:])]
  p=t[:,:,[0,2]]*[.001,-.001];axis=sh.points(p.reshape(-1,2))
  d=sh.line_locate_point(g,axis)
  centre=sh.get_coordinates(sh.line_interpolate_point(g,d))
  d1=sh.get_coordinates(sh.line_interpolate_point(g,np.maximum(0,d-.0005)))
  d2=sh.get_coordinates(sh.line_interpolate_point(g,d+.0005))
  n=(d2-d1)[:,::-1]*[-1,1];n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-9)
  a[:,:,1]=np.sum((p.reshape(-1,2)-centre)*n,axis=1).reshape(-1,3)*1000
  i=int(name[5:])
  a[:,:,1]-=np.interp(d*1000,f.widths[i][0],f.slides[i]).reshape(-1,3)
  a[:,:,2]=d.reshape(-1,3)*1000
 else:
  k='deck' if name.startswith('under') else 'rail' if name.startswith('rail') else 'ramp' if name.startswith('ramp') or name=='apronroad' else name
  a[:,:,0]=base.index(k)
 return np.concatenate([t,a],axis=2)
def inventory(dst):
 allparts={}
 for path in ('carved.npz','structures.npz'):
  with np.load(dst/path) as d:allparts.update({k:d[k] for k in d.files})
 street=defaultdict(list)
 for f in sorted((dst/'decks').glob('*.npz')):
  with np.load(f)as d:
   for k in d.files:r.emit(street,k,d[k])
 allparts.update(r.seal(street))
 return allparts
def store(m,stats,path,extra=None):
 groups=defaultdict(list)
 for key,t in m.items():
  name,tile=key.split('_')
  role='rim' if name=='rim' else 'ground' if name in ('soil','clay','water','walk','green','parking','asphalt','tram','gallery','path','apronroad') else 'solid'
  groups[role+'_'+tile].append((name,t))
 blobs=[];info=[];counts=Counter()
 for k,a in sorted(groups.items()):
  vs=[];idx=[];rows=[];n=0
  for name,t in a:
   u=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
   t=t[(u*u).sum(1)>1.e-12]
   if not len(t):continue
   if not np.isfinite(t).all():raise ValueError(name)
   p=tag(name,t).reshape(-1,6).astype('<f4')
   # Unique on 24 bytes, including paint coordinates for sharp junction seams.
   _,ix,back=np.unique(p.view('V24').reshape(-1),return_index=True,return_inverse=True)
   vs.append(p[ix]);idx.append(back.astype('<u4')+n);n+=len(ix)
   rows.append([name,len(t)]);counts[name]+=len(t)
  if not vs:continue
  v=np.concatenate(vs);i=np.concatenate(idx)
  info.append([k,len(v),len(i),rows]);blobs.extend((v,i))
 stats.update(triangles=sum(counts.values()),vertices=sum(row[1]for row in info),meshCount=len(info),materialPasses=sum(len(row[3])for row in info),byKind=counts)
 meta=dict(format=73,stats=stats,meshes=info,buildings=[],roads=[])
 if extra:meta.update(extra)
 desc=json.dumps(meta,separators=(',',':'),allow_nan=False).encode()
 tmp=path.with_suffix('.tmp')
 with gzip.GzipFile(tmp,'wb',mtime=0,compresslevel=2)as f:
  f.write(struct.pack('<I',len(desc)));f.write(desc);f.write(b' '*(-len(desc)%4))
  for a in blobs:f.write(a.tobytes())
 tmp.replace(path)
 print('indexed',stats['vertices'],stats['triangles'],stats['materialPasses'],'->',len(info),'draws',path.stat().st_size,flush=True)
def load(path):
 buf=gzip.decompress(path.read_bytes());n=struct.unpack('<I',buf[:4])[0]
 meta=json.loads(buf[4:4+n]);pos=(7+n)&~3;m={}
 assert meta['format']==73
 for key,v,i,ranges in meta['meshes']:
  p=np.frombuffer(buf,'<f4',v*6,pos).reshape(-1,6);pos+=v*24
  ix=np.frombuffer(buf,'<u4',i,pos).reshape(-1,3);pos+=i*4
  start=0
  for name,size in ranges:
   m[name+'_'+key.split('_')[1]]=p[ix[start:start+size],:3];start+=size
  assert start*3==i
 assert pos==len(buf)
 return m,meta
def allow_for_rounding(mesh):
 # The B64 minima are hard limits. The final float32 triangles can
 # interpolate a little inside them on a curved approach. Give those
 # crossings a construction allowance before quantisation. Keep motor
 # profiles unchanged and move both faces of each affected span together.
 shifts=defaultdict(list)
 for i,j,x,y,role,h,l,need,_ in s.events:
  if abs(h-l)>need+.01:continue
  point=[x*1150,-y*1150]
  if role=='street':shifts['surface'].append((point,-.003))
  if role=='rail':shifts['rail'+str(52+j)].append((point,.00025*np.sign(l-h)))
  if role=='stack' and i>=4:shifts['ramp'+str(i)].append((point,.00025*np.sign(h-l)))
 for q in s.closed.values():shifts['gallery'].append((np.array(q['xy'])*[1150,-1150],-.002))
 for key,t in mesh.items():
  name=key.split('_')[0].removeprefix('under')
  if name in ('asphalt','apronroad','walk','green','parking','tram','path','bridge','soil'):name='surface'
  if name not in shifts:continue
  v=t.reshape(-1,3);p=v[:,[0,2]];lo=p.min(0)-28;hi=p.max(0)+28
  delta=np.zeros(len(p))
  for ctr,amount in shifts[name]:
   if np.any(ctr<lo)or np.any(ctr>hi):continue
   d=np.linalg.norm(p-ctr,axis=1)
   step=amount*np.clip((28.-d)/17.,0.,1.)
   delta=np.where(abs(step)>abs(delta),step,delta)
  v[:,1]+=delta
def assemble(dst,path):
 s.read();f.read();f.apply();axes();m=inventory(dst)
 allow_for_rounding(m)
 from stitch73 import stitch,lips
 from edges73 import scan,land,paved
 if r.out.name=='B74':
  import forks74
  forks74.prepare()
  for key,t in list(m.items()):
   if key.startswith('asphalt_'):m[key]=forks74.cut(t)
 stitch(m)
 from earth73 import excavate
 excavate(m)
 # The lip survey must see the same triangles that survive indexing.
 for name,t in m.items():
  if name.split('_')[0]in land|paved:
   n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
   m[name]=t[(n*n).sum(1)>1.e-12]
 check,openEdges,material=scan(m)
 assert check['above5mm']==0
 lips(m,openEdges)
 stats=r.overview();stats['phase']='roads'
 stats['examples']=[dict(name=q['rule'][0],id=q['type'],street=q['example'],point=(np.array(q['xy'])*1.15).tolist())for q in s.sections]
 store(m,stats,path)
 (r.out/'inventory.json').write_text(json.dumps(stats,indent=2))
if __name__=='__main__':
 import sys
 assemble(Path(sys.argv[1]),b.here/'world.bin.gz')
