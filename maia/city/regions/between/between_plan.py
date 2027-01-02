"""The ground plan of everything between the regions: streets, lawns, squares. Writes sites.pkl, which world.py turns into ground.  sh maia/preview80/run.sh maia/city/regions/between/between_plan.py"""
import sys,os,pickle,math;sys.path[:0]=['maia/whole','maia/city/dress','maia/city/regions/between'];os.environ.setdefault('TOWN','maia/lots/town.pkl')
import numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG,box
from shapely.ops import unary_union,substring
D='maia/city/regions/between/'
class Frame:
 """x along deg, y to its left."""
 def __init__(s,o,deg):s.o=np.array(o,float);s.deg=deg;t=math.radians(deg);s.u=np.array([math.cos(t),math.sin(t)]);s.v=np.array([-s.u[1],s.u[0]])
 def __call__(s,x,y):x,y=np.asarray(x,float),np.asarray(y,float);return s.o+x[...,None]*s.u+y[...,None]*s.v
 def inv(s,p):q=np.asarray(p,float)-s.o;return np.stack([q@s.u,q@s.v],-1)
 def box(s,x0,x1,y0,y1):return PG(s([x0,x1,x1,x0],[y0,y0,y1,y1]))
 def line(s,*p):a=np.array(p,float);return LS(s(a[:,0],a[:,1]))
 def poly(s,g):return sh.transform(g,lambda q:s(q[:,0],q[:,1]))
def polys(g,a=1.):return[q for q in sh.get_parts(g)if q.geom_type=='Polygon'and q.area>a]if g is not None and not g.is_empty else[]
def piece(st,b,streets=(),lanes=(),lots=(),paths=(),greens=(),trees=(),fences=()):
 """greens: shapes of park lawn (they become blocks of their own)."""
 g=unary_union(list(greens))if len(greens)else PG();rest=b.difference(g)if len(greens)else b;bl=polys(rest);n=len(bl);bl+=polys(g)
 return dict(st=st,b=b,streets=list(streets),lanes=list(lanes),blocks=bl,greens=list(range(n,len(bl))),houses=[],passes=[],courts=[],bulbs=[],lots=[(u,q)for u,s in lots for q in polys(s,2.)],fences=list(fences),trees=list(trees),paths=list(paths))
def joinup(T,b,roads,far=70.,near=16.,block=(),skip=()):
 """Town streets that stop at the edge of a site are carried on to its own streets."""
 R=unary_union(roads);o=[];B=unary_union(list(block))if len(block)else PG();e=b.boundary
 for t in T:
  if t['b'].distance(b)>40:continue
  for w,r,l in list(t['streets'])+[(k+2.5,k,l)for k,l in t['lanes']]:
   for i in(0,-1):
    p=Pt(l.coords[i])
    if p.distance(e)>near or any(p.distance(Pt(q))<12 for q in skip):continue
    q=np.array(l.coords[i]);c=np.array(l.coords[1 if i==0 else-2]);d=(q-c)/max(.01,np.hypot(*(q-c)));ray=LS([q-d*.5,q+d*far]);h=ray.intersection(R);z=None
    if not h.is_empty:z=min((Pt(a)for a in sh.get_coordinates(h)),key=lambda a:a.distance(p))
    else:
     k=sh.ops.nearest_points(R,p)[0]
     if k.distance(p)<far*.6 and(np.array(k.coords[0])-q)@d>0:z=k
    if z is None or z.distance(p)<1.5:continue
    s=LS([q-d*1.5,z])
    if s.intersects(B)or any(s.distance(x[2])<4 for x in o):continue
    o.append((w,r,s))
 return o
def split(a):return[x for x in a if x[1]>4.6],[(r,l)for w,r,l in a if r<=4.6]
def build():
 import mesh as M,between_sites as S
 T=M.T['pieces'];P=[];X=[];drop=[];names=[]
 for f in S.ALL:
  q=f(M,T);P+=q['pieces'];S.ALLB+=[t['b']for t in q['pieces']];names+=[f.__name__]*len(q['pieces']);X+=q.get('extra',[]);drop+=q.get('drop',[])
 o=dict(pieces=P,names=names,extra=X,drop=sorted(set(drop)),buildings=S.B,parks=S.PK);pickle.dump(o,open(D+'sites.part','wb'),4);os.replace(D+'sites.part',D+'sites.pkl');print('sites',names,'streets',sum(len(p['streets'])for p in P),'dropped',len(drop))
if __name__=='__main__':build()
