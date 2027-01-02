"""Old Town gates, fields and access from the decoded landscape."""
from groves74 import *
import sweep73
def audit():
 s.read();fit.read();m,meta=pack.load(b.here/'world.bin.gz')
 def group(k):return np.concatenate([t for n,t in m.items()if n.split('_')[0] in k])
 stone=group(['stone']);gate=group(['gate']);vegetation=['wood','scrub','crown','copse','briar','brush']
 plants=group(vegetation)
 # Every 10 cm along the ring must meet the crown of a wall or a gate.
 # With all lintels removed, exactly four roads should break the ring.
 ring=shape(b.z['wall']).boundary;L=ring.length
 p=sh.get_coordinates(sh.line_interpolate_point(ring,np.arange(0,L,.0001)))
 stonePr=Probe(m,['stone']);z=stonePr.query(p,b.level(p)+8)
 gatePr=Probe(m,['gate']);g=gatePr.query(p,b.level(p)+9)
 missing=~np.isfinite(z);breaks=np.count_nonzero(missing&~np.roll(missing,1))
 gaps=np.flatnonzero(missing&~np.isfinite(g))
 # Remove a 9 m length of actual wall, then repeat exactly that scan.
 test=len(p)*3//7;near=Point(p[test]*[1000,-1000])
 hole=sh.dwithin(sh.polygons(stone[:,:,[0,2]]),near,4.5)
 bad=Probe({'stone_1':stone[~hole]},['stone']).query(p,b.level(p)+8)
 caught=np.where(~np.isfinite(bad)&~np.isfinite(g))[0]
 swept=group(['asphalt','tram','walk','path','parking','green','apronroad'])
 paths=sh.polygons(swept[:,:,[0,2]]);tree=sh.STRtree(paths)
 def hits(t):
  ix,j=tree.query(sh.polygons(t[:,:,[0,2]]),predicate='intersects')
  return ix,j
 tall=gate.min(1)[:,1]
 dat=meta['stats']['landscape'];clear=[]
 for h in dat['gates']:
  x,z=np.array(h['centre'])*[1000,-1000]
  local=gate[np.hypot(gate[:,0,0]-x,gate[:,0,2]-z)<65]
  # Intersect the actual underside with every course of the street.
  down=local[np.cross(local[:,1]-local[:,0],local[:,2]-local[:,0])[:,1]<-.00001]
  ix,j=hits(down);t=down[ix]
  k=t[:,:,1].min(1)-swept[j,:,1].max(1)
  clear.append(dict(road=h['street'],xy=[x,-z],faces=len(k),conservativeM=float(k.min())))
 cuts={k:len(hits(t)[0])for k,t in [('stone',stone),('woodAndScrub',plants)]}
 print('gates',breaks,len(gaps),len(caught),cuts,clear,flush=True)
 route=sweep73.scan({k:v for k,v in m.items()if k.split('_')[0]in vegetation+['stone','gate']})
 print('sweeps',len(route['hits']),flush=True)
 # Count area on the indexed triangles, including the buffer outside the
 # playable square. Keep both halves of split boundaries in the total.
 manifest,data=raw(b.here/'world.bin.gz')
 areas=Counter();inner=Counter();pos=0;mask=[]
 for name,nv,ni,parts in manifest['meshes']:
  start=pos;pos+=nv*24+ni*4
  if not name.startswith('ground_'):continue
  pts=np.frombuffer(data,'<f4',nv*6,start).reshape(-1,6)
  ids=np.frombuffer(data,'<u4',ni,start+nv*24).reshape(-1,3);offset=0
  for src,size in parts:
   if src in ('soil','clay'):
    t=pts[ids[offset:offset+size]]
    c=t[:,0,3].astype(int)
    assert (c>=38).all()and np.all(t[:,:,3]==c[:,None])
    v=t[:,:,:3].astype(float)
    a=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0])[:,1]*.5
    inside=np.max(abs(v[:,:,[0,2]].mean(1)),axis=1)<6900
    for tag in np.unique(c):
     areas[uses[tag-38]]+=float(a[c==tag].sum())
     inner[uses[tag-38]]+=float(a[(c==tag)&inside].sum())
   offset+=size
 print('cover',inner,flush=True)
 result=dict(samples=len(p),breaks=int(breaks),uncovered=len(gaps),planted=dict(index=test,detected=len(caught)),hits=cuts,clear=clear,
             sweeps=route,areaM2=areas,interiorByCentroidM2=inner)
 (r.out/'gardens.json').write_text(json.dumps(result,indent=1))
 assert breaks==4 and len(gaps)==0 and len(caught)>0 and not sum(cuts.values())and not route['hits']and min(q['conservativeM']for q in clear)>5
if __name__=='__main__':audit()
