"""Measure the walk across the closest frontage of every building within
reach. Intersect a perpendicular with the actual packed ground triangles."""
from streets73 import sh,np,b,r,json,Counter,defaultdict
import streets73 as s,pack73 as pack
def survey(m):
 tree=sh.STRtree(b.fp)
 radius=(s.types[:,-1]+6)/1000
 a,j=tree.query(s.lines,predicate='dwithin',distance=radius)
 # Avoid counting the rear face through a nearer house. Keep both sides.
 valid=(s.category[a]!=10)&(s.category[a]!=7)
 a=a[valid];j=j[valid]
 links=sh.shortest_line(s.lines[a],b.fp[j])
 foot=sh.get_point(links,0)
 x=sh.get_coordinates(foot);y=sh.get_coordinates(sh.get_point(links,-1))
 d=sh.line_locate_point(s.lines[a],foot)
 u=sh.get_coordinates(sh.line_interpolate_point(s.lines[a],d+.0002))-sh.get_coordinates(sh.line_interpolate_point(s.lines[a],np.maximum(0,d-.0002)))
 n=u[:,::-1]*[-1,1]/np.maximum(1e-10,np.linalg.norm(u,axis=1)[:,None])
 sign=np.sign(((y-x)*n).sum(1));n*=sign[:,None]
 reach=((y-x)*n).sum(1)*1000
 start=s.types[a,0]
 end=np.minimum(s.types[a,-1],reach)
 # Exclude faces beyond the end, where their perpendicular is on a
 # different street. Near corners retain the sample at the junction.
 keep=(np.abs(np.linalg.norm(y-x,axis=1)*1000-reach)<.006)
 a,j,x,n,start,end,sign,d=[v[keep]for v in [a,j,x,n,start,end,sign,d]]
 lines=sh.linestrings(np.stack([x+n*start[:,None]/1000,x+n*np.maximum(end,start+.0001)[:,None]/1000],axis=1)*[1000,-1000])
 def measure(name):
  xy=np.concatenate([t[:,:,[0,2]] for k,t in m.items()if k.split('_')[0]in name]).astype(float)
  polys=sh.polygons(xy)
  tree=sh.STRtree(polys);u,v=tree.query(lines,predicate='intersects')
  amount=sh.length(sh.intersection(lines[u],polys[v]))
  return np.bincount(u,weights=amount,minlength=len(a))
 walk=measure(['walk'])
 road=measure(['asphalt','apronroad','tram'])
 table=[]
 for i,row in enumerate(s.sections):
  kind=row['type'];idx=np.flatnonzero(s.category[a]==kind)
  if not len(idx):table.append(dict(name=row['rule'][0],section=kind,measured=0));continue
  tight=idx[walk[idx]<1.999]
  normal=idx[road[idx]<.001]
  table.append(dict(name=row['rule'][0],section=kind,measured=len(idx),nominal=s.bands[kind,3],minimum=round(float(min(walk[idx])),3),outsideCrossings=round(float(min(walk[normal],default=-1)),3),exceptions=len(tight)))
 out=[]
 for i in np.flatnonzero(walk<1.999):
  reason='crossing or ramp mouth' if road[i]>.001 else 'facade leaves less than 2 m' if end[i]-start[i]<2.001 else 'side strip ends at a junction or taper'
  out.append(dict(section=int(s.category[a[i]]),street=int(s.ids[a[i]]),front=int(j[i]),xy=x[i].round(7).tolist(),side='left' if sign[i]>0 else 'right',widthM=round(float(walk[i]),4),reason=reason))
 print(table,Counter(v['reason'] for v in out),flush=True)
 return dict(method='Closest perpendicular for each frontage within street half width plus 6 m. Both sides. Sum of actual walk across this section, excluding crossings and surface strips. Shared lanes have no separate walk. Widths under 2 m listed.',samples=len(a),rows=table,exceptions=out)
if __name__=='__main__':
 s.read();m,_=pack.load(b.here/'world.bin.gz')
 (r.out/'walks.json').write_text(json.dumps(survey(m),indent=2))
