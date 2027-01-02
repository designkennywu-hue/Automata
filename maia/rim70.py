"""Local edge plans. Workshops, lane extensions and courts between existing roads."""
from copper70 import *
def rim(v,n):
 # Redraw the racecourse interior south of the trial. Its curved avenue,
 # collector, original access to the south and all trial crossings remain.
 for c,g in surf(v):
  if c in ('local','lane') and not g.intersects(W) and g.intersection(r['sub']).length<.0001:
   if r['ds'][14].contains(g.interpolate(.5,normalized=True)) and g.bounds[3]<-2.13 and g.distance(P(.58,-2.095))<.57 and g.intersection(r['ds'][14]).length>g.length*.81:v[c].remove(g)
 for t,c,g in n[:]:
  if g not in v[c] or t in {'Print row','Printers','Press approach','Booksellers 2','Spindle green','Garden court','Kitchen passage','Grove','Leat bypass'}:
   if g in v[c]:v[c].remove(g)
   n.remove((t,c,g))
 testCopper(v,n)
 def road(t,a,k='local'):
  vs=[g for c,g in surf(v)]
  pts=seq(a);raw=L(pts)
  for j in [0,-1]:
   choices=[l for l in vs if l.distance(P(pts[j]))<.13]
   if not choices:print('no join',t);return
   pts[j]=pair(near(choices,P(pts[j])))
  h=L(pts)
  if h.intersects(prohibit)or h.intersects(W)or h.intersection(r['sub']).length>.022 or h.length<.024 or h.intersection(sh.union_all([b for b in r['farm']if b.intersects(h)])).length>.00005:
   print('skipped',t,sh.to_wkt(h,rounding_precision=3));return
  v[k].append(h);n.append((t,k,h))
 road('Academy terrace','.819,1.881 1.152,1.899 1.426,1.862')
 road('High steps','1.201,2.124 1.214,1.901 1.263,1.655')
 road('Foot of steps','.932,1.754 1.318,1.782 1.494,1.83')
 road('Cattle drive','-.631,2.469 -.54,2.34 -.338,2.266')
 road('Orchard road','1.02,1.89 1.025,1.654')
 road('Lower terrace','-2.48,1.192 -2.285,1.173')
 road('Upper terrace','-2.493,1.229 -2.292,1.214')
 road('Hill station','-2.29,1.201 -2.118,1.065 -2.089,.985 -2.16,.887')
 road('Nursery approach','-2.107,.345 -2.067,.371 -2.009,.37')
 road('Spindle crescent','-1.89,.571 -1.841,.52 -1.834,.439')
 road('Kitchen passage','-1.907,.465 -1.904,.354 -1.885,.285')
 road('Upper tram','2.427,1.264 2.502,1.201 2.557,1.166')
 road('Wharf warehouses','2.918,.458 3.093,.456 3.214,.491 3.273,.624')
 road('Leat bypass','1.748,.551 1.855,.601 2.004,.611 2.1,.635')
 road('Lock gate','1.51,.721 1.535,.626 1.724,.436 1.871,.361 1.984,.383')
 road('Booksellers court','-.833,-.549 -.968,-.535')
 road('Mill quay east','-.607,-.229 -.511,-.185 -.43,-.187')
 road('Race stands','.342,-2.102 .442,-2.264 .673,-2.409 .77,-2.391')
 road('Old mill walk','-1.477,-.738 -1.259,-.793 -1.019,-.898')
 road('Foundry south','-2.054,-1.48 -1.944,-1.31 -1.61,-1.285 -1.15,-1.245 -.861,-1.449')
 road('Works sidings','-2.05,-.872 -1.73,-.904 -1.499,-.935 -1.299,-.934 -1.156,-.813')
 road('West goods','-2.502,-1.386 -2.348,-1.33 -2.12,-1.303 -2.05,-1.349')
 road('Riverside','-.196,.325 -.15,.213 .105,.284 .245,.445')
 road('Parade','.296,.511 .513,.661 .72,.849 .847,.847 1.061,.803 1.38,.741')
 road('Quay market','2.502,.955 2.612,.794 2.742,.692 2.917,.479')
 return v,n
