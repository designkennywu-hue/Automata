"""Append indexed cell meshes, preserving all the B74 road paint bytes."""
import sys,shutil
from mass74 import *
def raw(path):
 data=gzip.decompress(path.read_bytes());n=struct.unpack_from('<I',data)[0]
 return json.loads(data[4:4+n]),data[(n+7)&~3:]
def write(path,meta,blobs):
 head=json.dumps(meta,separators=(',',':'),allow_nan=False).encode()
 temp=path.with_suffix('.new')
 with gzip.GzipFile(temp,'wb',mtime=0,compresslevel=2)as fp:
  fp.write(struct.pack('<I',len(head)));fp.write(head);fp.write(b' '*(-len(head)%4))
  for a in blobs:fp.write(a if isinstance(a,bytes)else a.tobytes())
 temp.replace(path)
def append(meta,blobs,kind,cell,parts):
 count=0;ranges=[];vertices=[];indices=[]
 for source,colour,t in parts:
  if not len(t):continue
  p=t.reshape(-1,3).astype('<f4')
  assert np.isfinite(p).all(),(source,cell)
  _,ix,inv=np.unique(p.view('V12').reshape(-1),return_index=True,return_inverse=True)
  vertices.append(np.c_[p[ix],np.broadcast_to(np.array([colour,0,0],dtype='<f4'),(len(ix),3))])
  indices.append(inv.astype('<u4')+count);count+=len(ix)
  ranges.append([source,len(t)])
  kinds=meta['stats']['byKind'];kinds[source]=kinds.get(source,0)+len(t)
 if not count:return
 v=np.concatenate(vertices);ix=np.concatenate(indices)
 assert v.dtype==np.float32 and ix.dtype==np.uint32
 meta['meshes'].append([kind+'_'+str(cell),count,len(ix),ranges]);blobs.extend([v,ix])
def finish(meta,blobs,path,phase):
 st=meta['stats'];rows=meta['meshes']
 st.update(phase=phase,vertices=sum(q[1]for q in rows),triangles=sum(q[2]for q in rows)//3,meshCount=len(rows),materialPasses=sum(len(q[3])for q in rows))
 print(phase,st['vertices'],st['triangles'],len(rows),flush=True)
 write(path,meta,blobs)
 (r.out/(phase+'-inventory.json')).write_text(json.dumps(st,indent=1))
def assemble(dst):
 meta,base=raw(dst/'roads.bin.gz');blobs=[base]
 records=json.loads((dst/'records.json').read_text());meta['buildings']=records
 with np.load(dst/'buildings.npz')as d:
  keys=set(d.files)
  for kind,letter in [('city','b'),('distant','f')]:
   for cell in range(396):
    parts=[]
    for u in range(7):
     name=letter+str(u);key=name+'_'+str(cell)
     if key in keys:parts.append((name,31+u,d[key]))
    assert parts,(kind,cell)
    append(meta,blobs,kind,cell,parts)
 meta['stats'].update(buildingCount=len(records),cells=396)
 finish(meta,blobs,dst/'built.bin.gz','buildings')
 shutil.copyfile(dst/'built.bin.gz',b.here/'world.bin.gz')
if __name__=='__main__':assemble(Path(sys.argv[1]))
