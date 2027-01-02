"""Intersect lane prisms with the final ramp bottoms. Solve the height
at every corner of the clipped triangle (the difference is affine)."""
from edges73 import *
from earth73 import delta
def roadmesh(m,kind):
 T=walls(m,kind).astype(float)
 P=sh.polygons(T[:,:,[0,2]])
 return T,sh.STRtree(P)
def one(t,tree,q):
 p=sh.polygons(q[:,:,[0,2]])
 a,b=tree.query(p,predicate='intersects')
 if not len(a):return np.empty((0,4))
 clip=sh.intersection(p[a],tree.geometries[b])
 ix=sh.area(clip)>1.e-7
 xy,k=sh.get_coordinates(clip[ix],return_index=True)
 if not len(xy):return np.empty((0,4))
 x=np.zeros((len(k),1,3))
 x[:,0,0]=xy[:,0];x[:,0,2]=xy[:,1]
 high=-delta(q[a[ix][k]],x)[:,0];low=-delta(t[b[ix][k]],x)[:,0]
 return np.c_[xy,high-low,low]
def check(m,roads,kind,limit):
 import fit73 as f
 out=[]
 for i in range(4,52):
  q=walls(m,{'underramp'+str(i)}).astype(float)
  x=one(*roads,q)
  row=dict(ramp=i,purpose=kind,required=limit)
  if len(x) and i in f.ends:
   joint=f.ends[i];g=f.fit[i]
   u=f.project(g,x[:,:2]*[1,-1])
   if not joint['start']:u=g.length-u
   # A clipped common edge in float32 can project a sliver of
   # the level junction onto the street. Verify actual top contact
   # at both ends of every such overlap. A lifted span never qualifies.
   depth=.62 if i==42 or i in f.inside else 1.
   err=abs(x[:,2]+depth)
   common=(u<=joint['flat']+.001)&(err<.02)
   if common.any():
    row['atGrade']=dict(corners=int(common.sum()),lastM=float(u[common].max()),flatM=joint['flat'],worstJoinM=float(err[common].max()))
    x=x[~common];u=u[~common]
   if len(x):
    row['minimumStationM']=float(u[np.argmin(x[:,2])])
    late=u>=174
    if i==42 and late.any():
     row['after174']=dict(minimumM=float(x[late,2].min()),endM=float(u[late].max()))
  row['points']=len(x)
  if len(x):
   j=np.argmin(x[:,2]);low=x[j]
   row.update(clearM=float(low[2]),at=low[[0,3,1]].tolist(),bad=int((x[:,2]<limit).sum()))
  out.append(row)
 return out
if __name__=='__main__':
 import sys,fit73 as f,streets73 as s
 s.read();f.read()
 m,_=pack.load(Path(sys.argv[1]))
 rows=[]
 for label,kind,threshold in [('lane',{'asphalt','tram'},5.),('walk',{'walk'},3.3),('parking',{'parking'},3.3)]:
  roads=roadmesh(m,kind)
  rec=check(m,roads,label,threshold)
  print(label,len([x for x in rec if x['points']]),[(x['ramp'],round(x['clearM'],3))for x in rec if x.get('bad')],flush=True)
  rows+=rec
  if label=='lane'and 'after' in sys.argv[2]:
   ex=min((x for x in rec if x['points']and x['ramp']!=5),key=lambda v:v['clearM'])
   k=ex['ramp'];drop=ex['clearM']-4.7
   for key in m:
    if key.startswith(('underramp'+str(k)+'_','ramp'+str(k)+'_')):m[key][:,:,1]-=drop
   fail=check(m,roads,label,threshold)
   planted=dict(ramp=k,drop=drop,before=ex,after=fail[k-4])
   assert planted['after']['bad']
   m,_=pack.load(Path(sys.argv[1]))
 proof={}
 if 'after' in sys.argv[2]:
  from checkroads73 import Probe
  g=f.fit[42];d=np.r_[110.,139.,np.arange(200.,209.8,.1)]
  xy=f.station(g,g.length-d)*.001
  z=np.interp(g.length-d,*f.profiles[42])
  diff=Probe(m,['ramp42']).query(xy,z)-Probe(m,['underramp42'],True).query(xy,z-.62)
  proof=dict(at110M=diff[0],at139M=diff[1],from200MinM=np.min(diff[2:]),from200MaxM=np.max(diff[2:]))
  print(proof)
 (r.out/(sys.argv[2]+'.json')).write_text(json.dumps(dict(survey=rows,planted=globals().get('planted'),depth42=proof),indent=2))
 if 'after' in sys.argv[2]:
  assert not any(v.get('bad') for v in rows)
  assert abs(diff[0]-.52)<.001 and abs(diff[1]-.52)<.001 and np.max(abs(diff[2:]-.62))<.001
