"""All final ground half edges. Pair exact 3D twins, then compare the
remaining profiles along every overlapping interval, including T junctions."""
import numpy as np,shapely as sh,json
from collections import Counter,defaultdict
from pathlib import Path
import pack73 as pack, region73 as r
land={'soil','clay'}
paved={'walk','asphalt','tram','green','parking','apronroad','path'}
def boundary(m,include=land|paved):
 names=[];edges=[];labels=[];source=[];total=0
 for k,t in m.items():
  if k.split('_')[0]not in include:continue
  v=t.reshape(-1,3);total+=len(v)
  # Compress by bit-identical vertex within each batch.
  flat=np.ascontiguousarray(v).view('V12').ravel()
  _,i=np.unique(flat,return_inverse=True);i=i.ravel()
  j=np.roll(i.reshape(-1,3),-1,1).ravel()
  code=(np.minimum(i,j).astype('uint64')<<32)|np.maximum(i,j).astype('uint64')
  a=code.argsort();pairs=code[a];same=pairs[:-1]==pairs[1:]
  sel=a[~(np.r_[False,same]|np.r_[same,False])]
  b=sel//3*3+(sel+1)%3
  edges.append(np.stack([v[sel],v[b]],1));source.append(sel)
  labels.append(np.full(len(sel),len(names),np.int32));names.append(k)
 e=np.concatenate(edges);orig=np.concatenate(source);k=np.concatenate(labels)
 L=np.linalg.norm(e[:,1,[0,2]]-e[:,0,[0,2]],axis=1)
 # Exact twins can be in different tiles or materials.
 _,ix=np.unique(e.reshape(-1,3).view('V12').ravel(),return_inverse=True)
 a,b=ix.reshape(-1,2).T
 code=(np.minimum(a,b).astype('uint64')<<32)|np.maximum(a,b).astype('uint64')
 order=code.argsort();z=code[order];matches=z[:-1]==z[1:]
 paired=np.zeros(len(code),bool);q=np.flatnonzero(matches)
 q=q[a[order[q]]==b[order[q+1]]]
 paired[order[q]]=True;paired[order[q+1]]=True
 keep=(L>1e-6)&~paired
 return names,k[keep],orig[keep],e[keep].astype(float),total
def pairs(e,tol=.001):
 p=e[:,:,[0,2]]
 a=p[:,0];d=p[:,1]-a;size=np.linalg.norm(d,axis=1);u=d/size[:,None]
 lines=sh.linestrings(p)
 i,j=sh.STRtree(lines).query(lines,predicate='dwithin',distance=tol)
 take=(i<j)&((u[i]*u[j]).sum(1)<-.6)
 i=i[take];j=j[take];sw=size[i]<size[j];i[sw],j[sw]=j[sw],i[sw]
 x=p[j]-a[i,None]
 along=(u[i,None]*x).sum(2)
 off=np.abs(u[i,0,None]*x[:,:,1]-u[i,1,None]*x[:,:,0])
 lo=np.maximum(0,along[:,1]);hi=np.minimum(size[i],along[:,0])
 ok=(off.max(1)<=tol)&(hi-lo>1.e-6)
 i=i[ok];j=j[ok];lo=lo[ok];hi=hi[ok];along=along[ok]
 return i,j,np.stack([lo,hi],1)/size[i,None],(np.stack([lo,hi],1)-along[:,:1])/(along[:,1:]-along[:,:1])
def profile(e,i,x):
 return e[i,0,None,:]+(e[i,1]-e[i,0])[:,None,:]*x[:,:,None]
def contact(e,t,eps=.0028,other=False,flat=False):
 # Clip each 3D segment against the slab of the triangle plane,
 # then its three inward half planes. Covers retained vertical banks
 # even where the rim follows a diagonal across the wall triangles.
 p=e[:,:,[0,2]]
 tr=sh.STRtree(sh.polygons(t[:,:,[0,2]]))
 a,b=tr.query(sh.linestrings(p),predicate='dwithin',distance=eps)
 T=t[b].astype(float)
 if other:
  d=p[a,1]-p[a,0];v=T[:,:,[0,2]]-p[a,0,None]
  z=(d[:,0,None]*v[:,:,1]-d[:,1,None]*v[:,:,0]).max(1)
  keep=z>np.linalg.norm(d,axis=1)*.00001
  T=T[keep];a=a[keep]
 E=e[a].copy()
 if flat:
  old=E.copy();Y=T[:,:,1].copy()
  E[:,:,1]=0;T[:,:,1]=0
 N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])
 norm=np.linalg.norm(N,axis=1);N/=np.maximum(norm,1.e-10)[:,None]
 lo=np.zeros(len(a));hi=np.ones(len(a))
 def clip(normal,point):
  signed=np.sum((E-point[:,None])*normal[:,None],axis=2)+eps
  x,y=signed.T
  d=y-x
  u=-x/np.where(abs(d)>1.e-14,d,1.)
  np.maximum(lo,np.where(x<0,np.where(y<0,2.,u),0.),out=lo)
  np.minimum(hi,np.where(y<0,np.where(x<0,-1.,u),1.),out=hi)
 clip(N,T[:,0]);clip(-N,T[:,0])
 for k in range(3):
  v=T[:,(k+1)%3]-T[:,k];n=np.cross(N,v);n/=np.maximum(np.linalg.norm(n,axis=1),1.e-10)[:,None]
  clip(n,T[:,k])
 keep=(hi>lo)&(norm>1.e-10)
 if flat:
  # Difference in height all along the projected contact.
  d=T[:,1]-T[:,0];g=T[:,2]-T[:,0]
  def cr(x,y):return x[...,0]*y[...,2]-x[...,2]*y[...,0]
  area=cr(d,g)
  def delta(u):
   point=E[:,0]+u[:,None]*(E[:,1]-E[:,0])-T[:,0]
   h=Y[:,0]+(cr(point,g)*(Y[:,1]-Y[:,0])+cr(d,point)*(Y[:,2]-Y[:,0]))/np.where(abs(area)>1e-10,area,1)
   return h-old[:,0,1]-u*(old[:,1,1]-old[:,0,1])
  A=delta(lo);B=delta(hi)
  return a[keep],lo[keep],hi[keep],A[keep],B[keep]
 return a[keep],lo[keep],hi[keep]
def openparts(e,intervals,tolerance=.005):
 n,lo,hi=[np.concatenate(c)for c in zip(*intervals)]
 length=np.linalg.norm(e[:,1]-e[:,0],axis=1)
 # Sentinel end markers also cover completely unmatched edges.
 n=np.r_[n,np.arange(len(e))];lo=np.r_[lo,np.ones(len(e))];hi=np.r_[hi,np.ones(len(e))]
 order=np.lexsort((lo,n));n=n[order];lo=lo[order];hi=hi[order]
 end=np.maximum.accumulate(hi+n*2)-n*2
 start=np.where(np.r_[True,n[1:]!=n[:-1]],0,np.roll(end,1))
 keep=(lo-start)*length[n]>tolerance
 return n[keep],np.stack([start[keep],lo[keep]],1)
def walls(m,kind):
 return np.concatenate([v for k,v in m.items()if k.split('_')[0] in kind])
def across(e,m):
 # Shared seams may meet another triangle in its interior where thin
 # overlapping strips were cut to the same grade. Check the whole
 # segment against the opposite side, never its own incident triangle.
 a=walls(m,land|paved);p=e[:,:,[0,2]]
 boxes=np.c_[p.min(1)-.003,p.max(1)+.003]
 tree=sh.STRtree(sh.box(*boxes.T))
 arr=[]
 for t in np.array_split(a,25):
  u=t[:,:,[0,2]]
  ix,j=tree.query(sh.box(*u.min(1).T,*u.max(1).T))
  arr.append(t[np.unique(ix)])
 t=np.concatenate(arr)
 return contact(e,t,other=True)
def under(e,m):
 t=walls(m,{'gallery',*[f'ramp{k}' for k in range(4,52)],'rail52','rail53','rail54'})
 return contact(e,t,flat=True)
def examine(e,i,j,u,v,delta,labels,m,result,capture):
 ix=delta<=.005
 n,w=openparts(e,[(i[ix],u[ix,0],u[ix,1]),(j[ix],v[ix,1],v[ix,0])])
 E=profile(e,n,w)
 result['unmatchedIntervals']=len(n)
 # Locate the real perimeter along the water, survey limit and bridge
 # cutbacks, using geometry from this build.
 import streets73 as s
 if not hasattr(s,'wet'):s.read()
 xy=E[:,:,[0,2]]*[.001,-.001]
 l=sh.linestrings(xy)
 zone=np.full(len(n),'check',dtype='U16')
 # River bridges and elevated structures must now meet a real face.
 shore=sh.STRtree(sh.linestrings(s.b.sides(s.wet)))
 seen=np.zeros(xy.shape[:2],bool)
 ix=shore.query(sh.points(xy.reshape(-1,2)),predicate='dwithin',distance=.000004)[0]
 seen.ravel()[ix]=True
 zone[seen.all(1)]='shore'
 zone[np.max(np.min(abs(xy),axis=1),axis=1)>8.04999]='extent'
 keep=np.flatnonzero(zone=='check')
 result['excluded']=dict(Counter(zone))
 del result['excluded']['check']
 if capture is not None:
  capture.update(edges=E[keep],layers=labels[n[keep]],source=n[keep])
 a,lo,hi=contact(E[keep],walls(m,{'bank'}))
 rem,f=openparts(E[keep],[(a,lo,hi)])
 bad=profile(E[keep],rem,f);lab=labels[n[keep[rem]]]
 result['atBank']={'checked':len(keep),'remaining':len(bad)}
 # Look for other fitted solids, including abutments, gallery floors
 # and the underside of the upper pavement at the step.
 t=walls(m,{'gallery','deck',*[f'ramp{k}' for k in range(4,52)],'rail52','rail53','rail54'})
 a,lo,hi=contact(bad,t)
 rem,f=openparts(bad,[(a,lo,hi)])
 bad=profile(bad,rem,f);lab=lab[rem]
 result['atAbutmentOrDeck']={'checked':result['atBank']['remaining'],'remaining':len(bad)}
 # Compare the whole length with the underside, at its actual Y.
 roof=walls(m,{k.split('_')[0]for k in m if k.startswith(('underramp','underrail','underbridge','undermotor'))})
 ix,z=openparts(bad,[contact(bad,roof)])
 p=profile(bad,ix,z)
 result['atSoffit']={'checked':len(bad),'remaining':len(p)}
 q,w=openparts(p,[across(p,m)])
 result['oppositeFace']={'checked':len(p),'remaining':len(q)}
 return profile(p,q,w),lab[ix[q]]
def scan(m,capture=None):
 names,k,orig,e,total=boundary(m)
 labels=np.array([k0.split('_')[0]for k0 in names])[k]
 i,j,u,v=pairs(e)
 delta=abs(profile(e,i,u)-profile(e,j,v))[:,:,1].max(1)
 fail=delta>.005
 result=dict(halfEdges=total,afterExactTwins=len(e),comparedIntervals=len(i),above5mm=int(fail.sum()),largestM=float(delta.max(initial=0)))
 result['places']=[]
 for x,z in [(770,-687),(590,-575),(-1110,793)]:
  near=np.linalg.norm(e[i].mean(1)[:,[0,2]]-[x,z],axis=1)<60
  result['places'].append(dict(x=x,z=z,intervalsOver5mm=int(sum(near&fail)),largestM=float(delta[near].max(initial=0))))
 result['worst']=[dict(metres=float(delta[p]),a=e[i[p]].tolist(),b=e[j[p]].tolist(),names=[names[k[i[p]]],names[k[j[p]]]])for p in np.argsort(-delta)[:4]]
 bad,lab=examine(e,i,j,u,v,delta,labels,m,result,capture)
 if capture is not None:
  src=capture['source'];capture.update(name=np.asarray(names)[k[src]],vertex=orig[src])
 result['unclosed']=len(bad)
 result['unclosedExamples']=bad[:5].tolist()
 print('edges',total,'above 5 mm',int(fail.sum()),'largest',result['largestM'],'unclosed',len(bad),flush=True)
 return result,bad,lab

if __name__=='__main__':
 import hashlib
 path=pack.b.here/'world.bin.gz'
 m,_=pack.load(path)
 cap={}
 clean,_,_=scan(m,cap)
 clean['sha256']=hashlib.sha256(path.read_bytes()).hexdigest()
 clean['method']='Cancel identical oppositely facing edges across all batches. Compare both ends of every remaining overlap interval. Clip unmatched lengths against vertical walls, span faces and adjacent triangles. 1 mm plan matching, 2.8 mm face tolerance, 5 mm opening threshold.'
 clean['omissions']='Only shoreline and map perimeter. No projected bridge or ramp exclusions.'
 from gaps73 import gaps
 rows=gaps(cap['edges'],cap['layers'],m)
 projected=[(k,q)for k,q in enumerate(rows) if q['spans']]
 (r.out/'under-after.json').write_text(json.dumps([q for k,q in projected],separators=(',',':')))
 clean['underDeck']=dict(intervals=len(projected),omitted=0)
 # Verify both ends of every actual ramp and rail batch are present.
 import fit73 as f,streets73 as s
 f.read()
 clean['ends']=[]
 for i,g in enumerate(f.fit[4:]+[f.metres(x)for x in s.rail],4):
  name=('ramp' if i<52 else 'rail')+str(i)
  t=walls(m,{name})
  d=f.project(g,t.reshape(-1,3)[:,[0,2]]*[1,-1])
  clean['ends'].append(dict(id=i,triangles=len(t),startInsetM=float(d.min()),endInsetM=float(g.length-d.max())))
 assert len(clean['ends'])==51
 # Choose a genuine exposed edge at a ramp end, far from the pilot.
 candidates=[]
 for k,q in projected:
  if q['layer'] not in land:continue
  for roof,*_ in q['spans']:
   if not roof.startswith('underramp'):continue
   p=cap['edges'][k];g=f.fit[int(roof[9:])]
   d=f.project(g,p[:,[0,2]]*[1,-1])
   if min(d.min(),g.length-d.max())>85:continue
   if np.linalg.norm(p[1]-p[0])<.5:continue
   candidates.append((np.linalg.norm(p[0,[0,2]]-[3751,3454]),k,roof))
 _,k,roof=min(candidates)
 key=str(cap['name'][k]);v=int(cap['vertex'][k]);index=v//3
 t=m[key].reshape(-1,3)
 saved=t[v,1].copy();p=t[v].tolist()
 try:
  t[v,1]-=.30
  fault,_,_=scan(m)
 finally:t[v,1]=saved
 clean['planted']={'key':key,'roof':roof,'triangle':index,'pointBefore':p,'lowerM':.3,
   'detected':fault['above5mm']+fault['unclosed']-clean['unclosed'],'worst':fault['worst'][:2],'restored':bool(t[v,1]==saved)}
 (r.out/'edges-final.json').write_text(json.dumps(clean,indent=2))
 assert fault['largestM']>.299 and any(key in d['names']for d in fault['worst'])
 assert not clean['above5mm'] and not clean['unclosed'],clean['unclosedExamples'][:2]
