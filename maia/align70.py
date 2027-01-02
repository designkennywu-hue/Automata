"""Consolidate collinear surveys without moving any through junctions."""
from part70 import *
def align(v,e,n):
 # Ends shared with an earlier road. Preserve the original surveyed line.
 a=surf(v);gs=sh.set_precision([g for c,g in a],.000001);tree=sh.STRtree(gs)
 for i,(c,g) in enumerate(a):
  if c not in ['local','lane'] or g not in v[c] or g.intersects(W):continue
  for j in tree.query(gs[i]):
   if i==j:continue
   b=gs[j]
   if len(g.coords)>2 and g.distance(P(-2.089,.985))<=.00001 and gs[i].intersection(b).length>.014:
    v[c][v[c].index(g)]=L(g.coords[:-1]);break
   if (b.length>gs[i].length+.000001 or abs(b.length-gs[i].length)<.000001 and j<i)and gs[i].intersection(b).length>gs[i].length-.000002:
    v[c].remove(g);break
 # A short gap behind the fort was formerly served by the same through street.
 h=min(R['local'],key=lambda g:g.distance(P(-.258,1.079)))
 g=min(v['local'],key=lambda g:g.distance(P(-.38105,1.20584)))
 p=P(g.coords[-1]);line=substring(h,h.project(p),h.length)
 v['local'][v['local'].index(g)]=L([*g.coords,*list(line.coords)[1:]])
 # Move the centre of the tram street away from the corner of the estate green.
 h=min(v['local'],key=lambda g:g.distance(P(2.65713,1.17451)))
 assert len(h.coords)==3
 v['local'][v['local'].index(h)]=L([h.coords[0],(2.674,1.175),h.coords[-1]])
 # A shared rear court north of the collector. The western approach continues
 # up the bend, leaving one site between the two hillside streets.
 g=min(v['local'],key=lambda l:l.distance(P(-.2562,1.1737)))
 assert g.distance(P(-.1871,1.1891))<.001 and g.distance(P(-.3122,1.1306))<.001
 v['local'].remove(g)
 tail=substring(g,g.project(P(-.2717,1.1618)),g.length)
 k=min(v['lane'],key=lambda l:l.distance(P(-.2717,1.1618)))
 v['lane'].remove(k)
 h=next(l for l in v['lane']if l.distance(P(-.2894,1.2071))<.0001)
 v['lane'].append(L([*k.coords[:-1],h.coords[-1]]))
 a=seq('-.29,1.207 -.285,1.147 -.211,1.135 -.17,1.16')
 G=census.graph(surf(v))
 for j in [0,-1]:
  point=near([h for c,h in surf(v)],P(a[j]))
  nearest=min(G,key=lambda k:point.distance(census.pt(k)))
  a[j]=pair(census.pt(nearest) if point.distance(census.pt(nearest))<.012 else point)
 v['local'].append(L(a));n.append(('Fort court','local',L(a)))
 splitroads(v,[(census.pt(k),t)for k,t in e.items()])
 merge(v,e,n)
 return v,e,n
if __name__=='__main__':
 a=align(*load70('joined'));save70('clean',a);report2(a)
