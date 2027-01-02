"""Full-width survey of the packed ramp and motorway surfaces."""
from edges73 import *
from earth73 import delta
import streets73 as s,fit73 as f,turn73
def inspect(t):
 t=t.astype(float);xy=t[:,:,[0,2]];p=sh.polygons(xy)
 u=t[:,1]-t[:,0];v=t[:,2]-t[:,0];n=np.cross(u,v)
 slope=100*np.linalg.norm(n[:,[0,2]],axis=1)/np.maximum(abs(n[:,1]),1.e-12)
 length=np.linalg.norm(xy-np.roll(xy,1,axis=1),axis=2).max(1)
 width=abs(n[:,1])/length.clip(1.e-10)
 ix=np.where(slope>8)[0]
 steep=[dict(face=int(k),pct=round(float(slope[k]),5),widthM=round(float(width[k]),6),point=t[k].mean(0).tolist())for k in ix]
 # All 3D edge profiles at the same horizontal coordinates.
 e=np.stack([t,np.roll(t,-1,1)],2).reshape(-1,2,3)
 e=e[np.linalg.norm(e[:,1,[0,2]]-e[:,0,[0,2]],axis=1)>1.e-5]
 i,j,a,b=pairs(e,tol=.00051)
 # At nearly coincident corners an interval may only be a point.
 H=abs(profile(e,i,a)-profile(e,j,b))[:,:,1].max(1)
 step=float(max(H,default=0))
 # An inside-out strip is often dropped by triangulation. Test
 # remaining positive-area cover twice, with height at all corners.
 tree=sh.STRtree(p);a,b=tree.query(p,predicate='intersects')
 sel=(a<b);a=a[sel];b=b[sel]
 polys=sh.intersection(p[a],p[b]);area=sh.area(polys)
 hit=area>1.e-7;over=0.;worst=None
 if hit.any():
  xy,k=sh.get_coordinates(polys[hit],return_index=True)
  pos=np.zeros((len(k),1,3));pos[:,0,0]=xy[:,0];pos[:,0,2]=xy[:,1]
  h=abs(delta(t[a[hit][k]],pos)-delta(t[b[hit][k]],pos))[:,0]
  over=float(max(h));worst=xy[np.argmax(h)].tolist()
 return dict(faces=len(t),folds=int(hit.sum()),foldAreaM2=float(area[hit].sum()),foldStepM=over,foldAt=worst,
    edgeStepM=step,peakPct=float(max(slope)),steep=steep)
def radius(i,start):
 g=f.fit[i];v=sh.get_coordinates(g)
 if not start:v=v[::-1]
 u=f.distances(v);k=abs(turn73.curvature(v));k[u[1:-1]>min(260,g.length*.5 if len(f.links[i])>1 else g.length)]=0
 j=int(k.argmax());return float(1/max(1e-10,k[j])),float(u[j+1])
def report(m):
 decks={};rows=[]
 for i in range(52):
  name=('motor' if i<4 else 'ramp')+str(i)
  decks[i]=inspect(walls(m,{name}))
 for q in f.info:
  i=q['ramp'];j=q['motor'];r0,u=radius(i,q['start']);a=decks[i]
  rows.append(dict(ramp=i,motor=j,fromStart=q['start'],radiusM=r0,atM=u,folds=a['folds'],stepM=max(a['edgeStepM'],a['foldStepM']),peakPct=a['peakPct'],motorPeakPct=decks[j]['peakPct']))
 rows.sort(key=lambda a:(-a['stepM'],-a['folds'],a['radiusM']))
 assert len(rows)==56
 return dict(joins=rows,decks=decks)
if __name__=='__main__':
 import sys
 s.read();f.read();m,_=pack.load(Path(sys.argv[1]));rep=report(m)
 if 'after' in sys.argv[2]:
  t=walls(m,{'ramp27'}).copy();index=len(t)//2
  t[index,:,1]+=.30;test=inspect(t)
  rep['planted']=dict(ramp=27,triangle=index,raiseM=.30,foundM=test['edgeStepM'])
  assert test['edgeStepM']>.29
 (r.out/(sys.argv[2]+'.json')).write_text(json.dumps(rep,indent=1))
 print('small radii',[(q['ramp'],round(q['radiusM'],2),round(q['atM'],1))for q in rep['joins'] if q['radiusM']<45])
 print('deck,count,folds,worst step,steep,peak',[(i,q['faces'],q['folds'],round(max(q['edgeStepM'],q['foldStepM']),4),len(q['steep']),round(q['peakPct'],2)) for i,q in rep['decks'].items() if q['folds'] or q['steep'] or q['edgeStepM']>.02])
