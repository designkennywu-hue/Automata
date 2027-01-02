"""Allow deep plots at selected rail, trading and workshop frontages.
Retain all surface lines in the 2 km trial and outside dense settlement."""
from join70 import *
from rows69 import rows
def cuts(v):
 lines=surf(v);gs=[g for c,g in lines];tree=sh.STRtree(gs)
 field=sh.get_parts(sh.union_all(gs,grid_size=.000001))
 polys=sh.get_parts(sh.polygonize(field))
 fieldTree=sh.STRtree(field);ptree=sh.STRtree(polys)
 return lines,tree,field,polys,fieldTree,ptree
def segments(v,h,source):
 lines,tree,field,polys,fieldTree,ptree=source
 b=h.boundary
 for i in fieldTree.query(b,predicate='intersects'):
  v0=field[i]
  if v0.intersection(r['sub']).length>.00001:continue
  if v0.length<.016 or v0.length>.157 or not b.covers(v0) or v0.intersects(W.buffer(.00001)):continue
  if not dense.buffer(.002).covers(v0):continue
  p=v0.interpolate(.5,normalized=True)
  j=tree.nearest(p);c,g=lines[j]
  if c not in ('local','lane') or g not in v[c]:continue
  n,m0=sorted([g.project(P(v0.coords[j]))for j in [0,-1]])
  if abs(m0-n-v0.length)>.00001:continue
  if (.00001<n<.0085)or(.00001<g.length-m0<.0085):continue
  adj=[k for k in ptree.query(p,predicate="dwithin",distance=.000002)if polys[k]!=h]
  if not adj:continue
  t=polys[adj[0]]
  if t.area+h.area>.034 or t.area<.0006:continue
  u=t.union(h)
  if u.geom_type!='Polygon' or len(u.interiors):continue
  # Only share the rear ground if it makes an L or an irregular frontage.
  # A larger rectangular block would continue the same sequence.
  simple=u.simplify(.008)
  fill=u.area/u.minimum_rotated_rectangle.area
  if sh.get_num_coordinates(simple)<=7 and fill>.62:continue
  if sh.minimum_clearance(simple)<.009:continue
  yield (abs((u.area-.011)*50)+v0.length+abs(.77-fill),c,g,n,m0,u)
def trade(v,tag='trade'):
 v,e,n=load70(v);book=[]
 for step in range(10):
  seq0=[a for a in rows(v) if a['count']>=8]
  print('rows',sum(t['count']for t in seq0),seq0[0]['count'],flush=True)
  if sum(t['count']for t in seq0)<=145 and seq0[0]['count']<16:break
  G=census.graph(surf(v))
  source=cuts(v);chosen=[];used=set();filled=set()
  for a in seq0:
   options=[];count=a['count']
   for i,p in enumerate(a['centres']):
    x=P(p)
    if W.contains(x)or not dense.contains(x):continue
    j=source[5].query(x,predicate='within')
    if not len(j):continue
    h=source[3][j[0]]
    if h.intersects(W)or h in filled:continue
    for rank,c,g,l,b,u in segments(v,h,source):
     if any(key(g.interpolate(z))not in G or G.degree(key(g.interpolate(z)))<3 for z in [l,b]):continue
     if any(t.intersects(u)for t in chosen)or g in used:continue
     options.append((rank+(.74*max(0,max(i,count-i-1)-7))+.035*abs(count/2-i),c,g,l,b,u))
   if not options:continue
   _,c,g,l,b,u=min(options,key=lambda t:t[0]);chosen.append(u);used.add(g);v[c].remove(g)
   if l>.00001:v[c].append(L([*substring(g,0,l).coords[:-1],pair(census.pt(key(g.interpolate(l))))]))
   if g.length-b>.00001:v[c].append(L([pair(census.pt(key(g.interpolate(b)))),*substring(g,b,g.length).coords[1:]]))
   book.append(dict(xy=pair(u.centroid).tolist(),area=round(u.area*1e6),guide=a['guide']))
  print('shared yards',len(chosen),flush=True)
  if not chosen:break
  splitroads(v,[(census.pt(k),t)for k,t in e.items()])
  if report(v,e)['unassigned']:print('warning',report(v,e));break
 save70('lots',book)
 save70(tag,(v,e,n))
 q=rows(v);print('left',sum(t['count']for t in q if t['count']>=8),[(x['guide'],x['count'],sum(W.contains(P(y))for y in x['centres']))for x in q if x['count']>=8])
if __name__=='__main__':trade('links')
