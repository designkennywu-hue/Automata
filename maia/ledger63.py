"""Make the working-land surface distinct from B71 property records."""
from survey63 import *
def ground():
 z=loadplan(63);p=Plan(z)
 keys={'avenue':.012,'collector':.008,'local':.0045,'lane':.0025}
 rb=sh.buffer(p.st,[keys[c]for c in p.kinds],quad_segs=3)
 tr=sh.STRtree(np.r_[rb,sh.buffer(p.net['motor'],.01),sh.buffer(p.net['ramp'],.006),sh.buffer(p.rail,.014),sh.buffer(p.paths,.002)])
 def clear(g):
  ids=tr.query(g,predicate='intersects')
  if len(ids):g=sh.difference(g,uni(tr.geometries[ids]),grid_size=1e-7).buffer(0)
  return g
 cropped=[clear(g)for g in p.farm]
 z['plantable']=pack(cropped);z['clearSites']={n:geo(clear(h))for n,h in p.sites.items()}
 print('cultivation',sum(sh.area(cropped)),sum(sh.is_empty(cropped)),flush=True)
 # Individual use and reason for each large piece, with nearest centre and observed adjacency.
 cells=[];targets=sh.points([d['focus']for d in z['centres']]);tt=sh.STRtree(targets)
 for j,v in enumerate(z['holdings']):
  for i,g in enumerate(poly(G(v['geometry']),10000)):
   xs=pt(g.representative_point());ind=int(tt.nearest(P(xs)));name=z['centres'][ind]['name']
   port=tr.nearest(g);dist=round(1e3*g.distance(tr.geometries[port]))
   reason=v['reason']
   if v['name']=='Sports ground':
    reason='Multi-pitch recreation land beside '+name if g.area>.035 else 'Community court and changing area for '+name
   if v['name']=='Pasture':
    reason='Grazing on the uphill side of '+name if xs[1]>2 else 'Hay for the herds around '+name
   cells.append(dict(parcel=j,part=i,district=name,ha=round(100*g.area,2),xy=xs.round(3).tolist(),use=v['use'],reason=reason,transportM=dist))
 z['openIndex']=cells
 t=['# Open sites over one hectare','','The area is the individual component after taking out the B71 occupations. The place is the closest centre to its interior point. The distance is to the nearest reserved way, which can include a rail line. It does not establish a public gate.','','| Land | Near | ha | Point in km | Route gap in m | Reason |','|---|---|---:|---|---:|---|']
 for d in sorted(cells,key=lambda d:-d['ha']):t.append(f"| {d['use']} | {d['district']} | {d['ha']} | {d['xy']} | {d['transportM']} | {d['reason']} |")
 (out/'open.md').write_text(chr(10).join(t)+chr(10))
 # End of run is not enough to qualify as a corner. Require a second nonparallel road reserve.
 cnt=0
 for m,h in zip(z['front'],vec(z['titles'])):
  j=m[2];d=np.array([np.cos(m[5]),np.sin(m[5])]);q=tr.query(h,predicate='dwithin',distance=.0001);ok=False
  for k in q:
   if k>=len(p.st)or k==j:continue
   road=p.st[k];s=road.project(nearest_points(road,h)[0])
   a0=pt(road.interpolate(min(road.length,s+.005)))-pt(road.interpolate(max(0,s-.005)))
   if abs(a0@d)<.82*np.linalg.norm(a0) and h.boundary.intersection(tr.geometries[k].buffer(.0001)).length>.003:ok=True;break
  m.append(int(ok));cnt+=int(ok)
 print('corner',cnt,flush=True)
 z['frontFields'].append('twoStreetCorner')
 storeplan(z,63)
if __name__=='__main__':ground()
