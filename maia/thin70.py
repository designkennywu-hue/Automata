"""Look for sustained runs between separate surface streets. Always split at crossings."""
from join70 import *
old70=cache/'round-one70'
def initial70():return pickle.loads((old70/'plan70').read_bytes())
def thin(v):
 lines=surf(v);gs=[g for c,g in lines];idx=sh.STRtree(gs);active=dense.buffer(.021)
 buffers=sh.buffer(gs,.019999,quad_segs=10,cap_style='flat')
 out=[]
 for i,(c,g)in enumerate(lines):
  if g.length<=.04 or not active.intersects(g):continue
  for j in idx.query(g,predicate="dwithin",distance=.02):
   if j<=i or gs[j].length<=.04:continue
   h=gs[j]
   wet=g.intersection(buffers[j])
   if wet.length<=.04:continue
   # Divide the encounter into sides at a crossing. Reject proximity at a single corner.
   crossed=g.intersection(h)
   wet=wet.difference(crossed.buffer(.000001))if not crossed.is_empty else wet
   for l in sh.get_parts(wet):
    if l.length<=.04 or not l.intersects(dense):continue
    a,b=sorted([h.project(P(p))for p in [l.coords[0],l.coords[-1]]])
    if b-a<=.04:continue
    mid=pair(l.interpolate(.5,normalized=True))
    out.append(dict(i=i,j=int(j),a=c,b=lines[j][0],at=np.round(mid,4).tolist(),metres=round(1000*min(l.length,b-a),2),trial=bool(W.covers(l))))
 return out
def inspect(v,desc):
 bad=thin(v);q=surf(v)
 print(desc,len(bad),'outside',sum(not a['trial']for a in bad))
 for a in bad:
  if not a['trial']:print(a['i'],a['j'],a['a'],a['b'],a['at'],a['metres'])
 return bad
if __name__=='__main__':
 inspect(initial70()[0],'first')
 if len(sys.argv)>1:inspect(load70(sys.argv[1])[0],'new')
