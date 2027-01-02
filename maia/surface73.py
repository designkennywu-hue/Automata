"""Tessellate the actual road and walking surfaces on the plan's height grid.
Use 25 x 25 cells per work tile. No simplification of a named street."""
from streets73 import np,sh,box,Polygon,defaultdict,Path,b,r,time
import streets73 as s
def load(file):
 with np.load(file)as data:return {k:sh.from_wkb(data[k].tobytes())for k in data}
def cut(g,cells,tree):
 if g.is_empty:return np.empty((0,3,2))
 pieces=b.pieces(g)
 ix,j=tree.query(pieces,predicate='intersects')
 if not len(ix):return np.empty((0,3,2))
 # Split very large, connected pieces once more before individual cells.
 v=sh.intersection(pieces[ix],cells[j])
 return r.triangles(v)
def slab(pieces,clip,step=.023):
 x,y,X,Y=clip.bounds
 xx=np.arange(round(x/step),round(X/step))*step
 yy=np.arange(round(y/step),round(Y/step))*step
 cells=sh.box(xx[:,None],yy[None,:],xx[:,None]+step,yy[None,:]+step).ravel()
 tree=sh.STRtree(cells);result={}
 for name,g in pieces.items():
  if name=='full':continue
  t=cut(g,cells,tree)
  if len(t):result[name]=r.height3(t,1).astype('f4')
 return result
def work(src,dst):
 dst.mkdir(parents=True,exist_ok=True)
 start=time.time();count=0
 for n,file in enumerate(sorted(src.glob('*.npz'))):
  i,j=map(int,file.stem.split('_'))
  clip=box(*s.tile(i,j));a=load(file)
  # Keep the different courses even over the river. The deck closes below.
  v=slab(a,clip)
  count+=sum(len(t)for t in v.values())
  np.savez(dst/file.name,**v)
  if n%30==0:print(n,count,round(time.time()-start,2),flush=True)
 print('street triangles',count)
if __name__=='__main__':
 import sys
 b.read();work(Path(sys.argv[1]),Path(sys.argv[2]))
