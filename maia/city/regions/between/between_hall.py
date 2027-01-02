"""Big halls on columns, after the works region."""
import math,numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,box
from shapely.ops import unary_union
def hall(s,L,spans,bay,eave,rise,wall='brick_t',wt='a5563e',roof='sheet_t',rt='8fa3ad',col='works-column',ct='5f6f72',ends=(),sides=(),skip=None,monitor=True,lights='2e5146',skylight=.16,pier=.9):
 """Roof on columns in parallel spans. ends: (left end openings, right end openings), sides: (front, back): None = open, or a list of shapes cut out of a closed wall."""
 Y=np.r_[0,np.cumsum(spans)];W=Y[-1];n=round(L/bay);X=np.linspace(0,L,n+1)
 for k,(y0,y1)in enumerate(zip(Y[:-1],Y[1:])):
  m=(y0+y1)/2;w=y1-y0;g=1.3 if monitor else 0.;zr=eave+rise;zg=eave+rise*(1-g/(w/2))
  for i in range(n):
   a,b=X[i],X[i+1]
   if i==0:a-=.5
   if i==n-1:b+=.5
   if skip and skip(k,i):continue
   sky=(i+k)%3==1
   for e,(p,q)in enumerate(((y0,m-g),(y1,m+g))):
    o=-.5 if p==0 else .5 if p==W else 0.;zo=eave-abs(o)*rise/(w/2);A=[(a,p+o,zo),(b,p+o,zo),(b,q,zg),(a,q,zg)];A=A if e==0 else A[::-1]
    if sky: # a band of glass across the slope
     t=.38;u=.66;f=lambda x,t_:(x,(p+o)+(q-p-o)*t_,zo+(zg-zo)*t_);c=a+(b-a)*.28;d=a+(b-a)*.72
     for x0,x1,t0,t1,mt in((a,b,0,t,roof),(a,b,u,1,roof),(a,c,t,u,roof),(d,b,t,u,roof),(c,d,t,u,'frosted')):
      B=[f(x0,t0),f(x1,t0),f(x1,t1),f(x0,t1)];s.slab([B if e==0 else B[::-1]],.14,mt,rt if mt==roof else'ffffff')
    else:s.slab([A],.14,roof,rt)
   if monitor:
    for e in(-1,1):
     y=m+e*g;s.block(a,b,y-.05,y+.05,zg-.02,zg+.35,roof,rt);s.block(a,b,y-.03,y+.03,zg+1.05,zg+1.2,roof,rt,base=False)
     for x in np.arange(a,b,2.):s.block(x-.04,x+.04,y-.04,y+.04,zg+.35,zg+1.1,'steel',base=False)
    s.slab([[(a,m-g-.3,zg+1.1),(b,m-g-.3,zg+1.1),(b,m,zg+1.75),(a,m,zg+1.75)],[(b,m+g+.3,zg+1.1),(a,m+g+.3,zg+1.1),(a,m,zg+1.75),(b,m,zg+1.75)]],.1,roof,rt)
  for i,x in enumerate(X):
   if 0<i<n or not ends:s.put('works-truss',x,m,eave,90,w/12,rise/1.9*.97,1)
  for i in range(n):
   if skip and skip(k,i):continue
   for o in(-w/4,w/4):s.put('works-baylight',(X[i]+X[i+1])/2,m+o,eave-.1,tint=lights)
 for y in Y[1:-1]:
  s.block(-.4,L+.4,y-.25,y+.25,eave-.12,eave+.12,'steel')
  for i,x in enumerate(X):
   if 0<i<n or not ends:s.put(col,x,y,0,90,1,eave/(6 if'iron'not in col else 5),1,ct);s.block(x-.14,x+.14,y-.14,y+.14,0,eave,None,ct)
 for y,o in((0,sides[0]if sides else None),(W,sides[1]if sides else None)):
  if o is None:
   s.block(-.4,L+.4,y-.2,y+.2,eave-.55,eave,'steel')
   for x in X:lo=min(s.g(x,y),0)-1.;s.block(x-pier/2,x+pier/2,y-pier/2,y+pier/2,lo,eave-.5,wall,wt);s.block(x-pier/2-.12,x+pier/2+.12,y-pier/2-.12,y+pier/2+.12,lo,.5,'concrete')
  else:
   g=box(0,-2,L,eave)
   for q in o:g=g.difference(q)
   s.panel((0,y),(L,y),.5,g,wall,wt)
   for x in X:s.block(x-.35,x+.35,y-.42,y+.42,-2,eave-.3,wall,wt)
 for x,o in zip((0,L),ends):
  if o is None:continue
  g=unary_union([box(0,-2,W,eave)]+[PG([(a,eave-.01),(b,eave-.01),((a+b)/2,eave+rise+.05)])for a,b in zip(Y[:-1],Y[1:])]+[box((a+b)/2-1.5,eave+rise-1.5,(a+b)/2+1.5,eave+rise+.9)for a,b in zip(Y[:-1],Y[1:])])
  for q in o:g=g.difference(q)
  s.panel((x,0),(x,W),.55,g,wall,wt)
