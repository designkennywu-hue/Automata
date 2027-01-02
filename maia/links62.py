"""Highway plan. Directed lanes and explicit right-hand slip lanes, abstract grades."""
from basin62 import *
def on(g,t,off=0):
 a,b=g.interpolate(t-.004),g.interpolate(t+.004)
 v=pair(b)-pair(a);v=v/np.linalg.norm(v)
 return pair(g.interpolate(t))+off*v[::-1]*[1,-1]
def cubic(a,b,c,d):
 u=np.linspace(0,1,55)[:,None];v=1-u
 return L(v**3*a+3*v**2*u*b+3*u**2*v*c+u**3*d)
def tangent(g,t):
 a=pair(g.interpolate(t+.002))-pair(g.interpolate(t-.002));return a/np.linalg.norm(a)
carriages=[[g.offset_curve(-.0063),g.offset_curve(.0063).reverse()]for g in ways]
def exits():
 turns=[]
 for i,j in [(0,1),(0,7),(0,3),(0,0),(0,6),(0,15),(1,12),(1,5),(1,1),(1,7)]:
  h=ways[i];r=roads[j];p=h.intersection(r)
  assert p.geom_type=='Point'
  x=r.project(p)
  # Space available on each approach varies at freight viaducts, crossings and hillside cuts.
  run,depth,shift={(0,1):(.385,.165,-.029),(0,7):(.251,.101,.011),(0,3):(.427,.19,.054),
   (0,0):(.276,.121,-.026),(0,6):(.331,.134,.017),(0,15):(.402,.119,-.031),
   (1,12):(.304,.095,.014),(1,5):(.346,.174,.022),(1,1):(.409,.132,-.041),(1,7):(.267,.135,.024)}[i,j]
  # A full diamond. Both carriageways get one exit and one on-slip.
  for direction,lane in enumerate(carriages[i]):
   y=lane.project(p)
   for sign in [-1,1]:
    length=run*(1+sign*.19*(1-2*direction))
    a=pair(lane.interpolate(y+sign*length))
    n=tangent(lane,y)[::-1]*[1,-1]
    b=pair(r.interpolate(x+np.sign(n@tangent(r,x))*depth+shift))
    t=tangent(lane,y+sign*length)
    # Avoid the yard and offset the uphill off-ramp from the quarry road.
    flare=(.32 if (i,j)in [(0,3),(1,1)] else .11)*length
    g=cubic(a,a-sign*t*length*.5,b+sign*t*length*.36+flare*n,b)
    turns.append((f'H{i+1} × R{j+1}',direction,'off' if sign<0 else 'on',g if sign<0 else g.reverse()))
 p=ways[0].intersection(ways[1])
 # The crossing is a stack with direct right and longer flyover left moves.
 for i in [0,1]:
  for u,a in enumerate(carriages[i]):
   for v,b in enumerate(carriages[1-i]):
    x,y=a.project(p),b.project(p);r,t=tangent(a,x),tangent(b,y)
    left=r[0]*t[1]-r[1]*t[0]>0
    length=.54 if left else .375
    A,D=x-length,y+length;s,e=pair(a.interpolate(A)),pair(b.interpolate(D))
    turns.append(('Stack',i*2+u,f'H{2-i} side {v}',cubic(s,s+tangent(a,A)*length*.64,e-tangent(b,D)*length*.64,e)))
 return turns
turns=exits()
ramps=[a[-1] for a in turns]
express=[g for pair_ in carriages for g in pair_]
cut=join([*[margin(g,.025)for g in ways],*[margin(g,.009)for g in ramps]])
tracks=join([margin(g,.014)for g in railways])
def estate(t):
 a=seq(t);return sh.Polygon(a)
# Road-side reserves placed before the holdings are taken up. Main roads through sites are excluded below.
park=polygon('-1.85,.021 -1.6,.72 -1.27,.92 -.95,.74 -.63,.84 -.48,.54 -.59,.2 -.52,-.036 -1.07,-.08 -1.69,-.26').difference(water)
park=park.difference(tracks)
wall=polygon('-4.636,3.024 -4.607,3.213 -4.43,3.399 -4.214,3.438 -4.015,3.358 -3.887,3.202 -3.89,2.949 -4.024,2.801 -4.262,2.73 -4.457,2.793').buffer(-.14).buffer(.14)
def approach(j,x,y,X,Y,w):
 g=railways[j];return substring(g,g.project(P(x,y)),g.project(P(X,Y))).buffer(w,cap_style='flat')
sites={'Hospital':polygon('-.247,1.654 .232,1.59 .17,1.90 -.236,1.984'),
 'Academy':polygon('.67,1.92 .95,1.9 .959,2.051 .70,2.09'),
 'Prison':polygon('-3.77,-1.148 -3.39,-.934 -3.437,-.75 -3.84,-.982'),
 'Mall':polygon('2.57,-.82 3.076,-.76 3.093,-.48 2.62,-.55'),
 'Central':approach(0,-.14,-1.09,1.61,-1.37,.087),
 'Works':approach(1,-2.65,-1.2,-1.61,-1.06,.12)}
# Reserve a foreshore at the river and the old waterways with public towpaths.
quay=join([bed.buffer(.038),*[margin(a,.019)for _,a in arms],*[margin(b,.033)for b in bars]])
sites['Works']=sites['Works'].difference(quay)
blocked=join([quay,cut,park,tracks.difference(sites['Central'].union(sites['Works']))])
if __name__=='__main__':
 print('park',park.area,'town',wall.area,wall.distance(water),wall.intersection(base()['steep']).area)
 for n,g in sites.items():
  print(n,round(g.area,4),round(g.intersection(blocked).area,4),[(j,round(l.intersection(g).length,2))for j,l in enumerate(roads)if l.intersects(g)])
 print('ramps',len(turns), min(g.length for g in ramps))
 print('water',len(pieces(water)), 'fort',P(fort).distance(water))

