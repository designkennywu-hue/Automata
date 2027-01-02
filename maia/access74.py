"""Check the access using the decoded world, with a planted roof intrusion."""
import fort74 as a
from fort74 import *
from edges73 import walls
from sweep73 import test
def run():
 b.read();a.frame()
 m,meta=pack.load(b.here/'world.bin.gz');p=meta['fortAccess']
 d0,d1,d2,d3,h,H=[p[k] for k in ['start','mouth','shaft','exit','floor','top']]
 soil=walls(m,{'soil','clay'})
 def local(t):
  pos=t[:,:,[0,2]]*[1,-1]-a.gate
  return np.stack([pos@a.v,pos@a.n,t[:,:,1]],axis=2)
 def nearby(t):
  mask=(t[:,:,0].min(1)<455)&(t[:,:,0].max(1)>380)&(t[:,:,2].min(1)<-690)&(t[:,:,2].max(1)>-900)
  return t[mask].astype(float)
 def strikes(t):
  q=local(nearby(t));out=[]
  for name,lo,hi in [('gallery',[d0+.002,.155,h+.002],[d2-.002,4.345,h+3.5]),('shaft',[d2+.002,.16,h+.002],[d3-.002,4.34,H+3.1])]:
   lo,hi=np.array(lo),np.array(hi)
   sel=(q.max(1)>lo).all(1)&(q.min(1)<hi).all(1)
   if sel.any():
    w=q[sel]-(lo+hi)/2;hits=test(w,np.tile((hi-lo)/2,(len(w),1)))
    out.extend([[name,triangle.tolist()]for triangle in q[sel][hits]])
  return out
 hits=strikes(soil)
 # Move one real soil face into the gallery. Same scan, full world.
 idx=len(soil)*2//3;old=soil[idx].copy()
 soil[idx]+=np.array([*a.xy(91,2.25),h+2])[[0,2,1]]*[1,1,-1]-soil[idx].mean(0)
 planted=strikes(soil);soil[idx]=old
 print('land hits',len(hits),'planted',len(planted),hits[:1],flush=True)
 assert planted
 slope=Probe(m,['stair']);ground=Probe(m,['soil','clay'])
 steps=np.array(json.loads((r.out/'fort-stairs.json').read_text())['profile'])
 samples=np.concatenate([a.gate[None]+steps[:,:2].mean(1)[:,None]*a.v+x*a.n for x in [-3.34,-1.8,-.26]])*.001
 actual=slope.query(samples,np.tile(steps[:,2],3)).reshape(3,-1)
 low=ground.query(samples,np.tile(steps[:,2],3)).reshape(3,-1)
 z=actual[1];diff=np.diff(np.r_[h,z,H]);cover=actual-low
 print('stair',np.nanmin(cover),np.nanmax(cover),np.isnan(actual).sum(),diff.min(),diff.max())
 rock=np.arange(d1+.025,d2-.01,.12)
 offsets=np.array([.17,1.15,2.25,3.35,4.33])
 pts=(a.gate+rock[None,:,None]*a.v+offsets[:,None,None]*a.n).reshape(-1,2)*.001
 cap=ground.query(pts,np.full(len(pts),p['roof']))-p['roof']
 print('above roof',np.nanmin(cap),np.isnan(cap).sum(),flush=True)
 result=dict(airHits=hits,soilFaces=len(soil),planted=dict(face=idx,detected=len(planted)),coverM=float(np.nanmin(cap)),holes=int(np.isnan(cap).sum()),
    riseM=H-h,shaftClear=[3.84,4.64,3.12],galleryClear=[4.2,3.65],stairWidthM=3.1,steps=len(z),rests=int(((steps[:,1]-steps[:,0])>=1.5).sum()),highestStepM=float(max(diff)),missing=int(np.isnan(actual).sum()),minToRockM=float(np.nanmin(cover)),maxToRockM=float(np.nanmax(cover)))
 (r.out/'access-check.json').write_text(json.dumps(result,indent=1))
 assert not hits and not result['holes'] and not result['missing'] and np.min(cap)>0 and np.min(cover)>0 and max(diff)<.18 and min(diff)>-.001
if __name__=='__main__':run()
