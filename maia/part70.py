"""Separate close lanes by keeping one corridor or opening a new junction."""
from thin70 import *
from comb70 import combs
from coverage69 import cover,chain
def cleanup(v,e,n):
 splitroads(v,[(census.pt(k),t)for k,t in e.items()])
 v,e,counts=tidy(v,e,[]);print('tidy',counts,flush=True)
 merge(v,e,n)
 v,e,counts=tidy(v,e,[])
 return v,e,n
def subtract(v,e,n,skip=False):
 a=surf(v);gs=[g for c,g in a];tree=sh.STRtree(gs)
 named=sh.STRtree([h for t,c,h in n]);old=sh.STRtree([g for c,g in surf(R)])
 used=set();removes=0
 for pair0 in thin(v):
  if pair0['trial']:continue
  p=P(pair0['at']);options=[]
  for i in [pair0['i'],pair0['j']]:
   c,g=a[i]
   if c not in ['lane','local']or i in used:continue
   if not g.intersects(W) and g.intersection(r['sub']).length<.0001 and (key(P(g.coords[0]))in e or key(P(g.coords[-1]))in e) and g.length<.155:
    options.append((.001,i,0,g.length));continue
   stops={0.,g.length}
   for j in tree.query(g,predicate='dwithin',distance=.000002):
    if j==i:continue
    h=gs[j]
    for q in sh.get_coordinates(h.intersection(g)):stops.add(g.project(P(q)))
    for q in [P(h.coords[0]),P(h.coords[-1])]:
     if q.distance(g)<.000002:stops.add(g.project(q))
   d=sorted(stops)
   for s,t in zip(d,d[1:]):
    if t-s<.006:continue
    l=substring(g,s,t)
    if l.distance(p)>.026 or l.intersects(W)or l.intersection(r['sub']).length>.001:continue
    if l.length>.38:continue
    score=l.length+.08*present(g,named)+.02*(c=='local')+.1*present(g,old)+l.distance(p)*2
    if l.boundary.distance(p)>.01:score-=.02
    options.append((score,i,s,t))
  if not options:continue
  _,i,s,t=min(options);c,g=a[i]
  v[c].remove(g);used.add(i)
  if s>.00001:v[c].append(substring(g,0,s))
  if g.length-t>.00001:v[c].append(substring(g,t,g.length))
  removes+=1
 return removes
def tidy2(v,e,n):
 splitroads(v,[(census.pt(k),t)for k,t in e.items()])
 # Trim only loose tails as far as the next street, keeping all intervening junctions.
 for _ in range(6):
  G=census.graph(surf(v));loose=[census.pt(k)for k in G if G.degree(k)==1 and k not in e and frame.contains(census.pt(k))]
  if not loose:break
  a=surf(v);tree=sh.STRtree([g for c,g in a])
  for p in loose:
   i=tree.nearest(p);c,g=a[i]
   if c not in ['local','lane'] or g not in v[c]:continue
   v[c].remove(g)
   h=g if p.distance(P(g.coords[0]))<.00001 else g.reverse()
   ds=[]
   for j in tree.query(h,predicate='dwithin',distance=.0000015):
    if i==j:continue
    l=a[j][1]
    for b in [*sh.get_coordinates(h.intersection(l)),l.coords[0],l.coords[-1]]:
     if P(b).distance(h)<.000002 and P(b).distance(p)>.000002:ds.append(h.project(P(b)))
   if ds and min(ds)<h.length-.00001:v[c].append(substring(h,min(ds),h.length))
 v,e,counts=tidy(v,e,[])
 print('trimmed',counts,flush=True)
 return v,e,n
def separate(v,e,n):
 splitroads(v,[(census.pt(k),t)for k,t in e.items()])
 v,e,n=tidy2(v,e,n)
 for _ in range(3):
  take=subtract(v,e,n)
  print('retire',take,flush=True)
  if not take:break
  v,e,n=tidy2(v,e,n)
 closeCorners(v);v,e,n=tidy2(v,e,n)
 merge(v,e,n);v,e,n=tidy2(v,e,n)
 return v,e,n
def report2(a):
 v,e,n=a
 print('trial',census.sample(v,C)==trialSample,'coverage',cover(v)(dense),'chains',[(k,t)for k,t in chain(v).items()if k!='worst'],flush=True)
 inspect(v,'new')
 print('combs',len(combs(v)));print(check(v,e,dense))
if __name__=='__main__':
 a=separate(*load70('repair'));save70('apart',a);report2(a)
