"""Maia with every block laid out in lots. Same ground, roads and landmarks as maia/whole; writes only maia/lots/.  sh maia/preview80/run.sh maia/lots/build.py"""
import sys,os
os.environ['TOWN']='maia/lots/town.pkl';sys.path[:0]=['maia/whole']
import numpy as np,shapely as sh,mesh as M
from mesh import T,H,Pt,PG,polys,unary_union,six,flat,wall,tree,boxes,gable,bins,KERB,NEARG,OUTOF2,box,parts
KIND=dict(path=48,drive=26,gardenA=38,gardenB=46,gardenC=51,patio=4,parking=52,well=49,court=43,plaza=48,yard=49)
def use(k):return[g for t in T['pieces']for u,g in t['lots']if u==k]
M.add('o_path',parts([g for t in T['pieces']for g in t['paths']]));M.EXTRA.append(('o_path',48,'walk'))
for k,c in list(KIND.items())[1:]:M.add('o_'+k,parts(use(k)));M.EXTRA.append(('o_'+k,c,'green'if c in(38,46,51,43)else'walk'if c in(4,48,26)else'parking'))
i=next(i for i,s in enumerate(M.SPEC)if s[0]=='side');g=np.concatenate([M.SPEC[i][1],parts([Pt(e).buffer(10)for t in T['pieces']for e in t['bulbs']])]);M.SPEC[i]=('side',g,sh.STRtree(g))
def prism(g,lo,hi,col,top,under=False,kinds=('city','distant')):
 """A solid, with walls round its inner courts too."""
 g=sh.geometry.polygon.orient(g);w=[]
 for q in[g.exterior,*g.interiors]:r=np.array(q.coords);w.append(wall('x','',r,np.full(len(r),hi),np.full(len(r),lo),col)[2])
 l=flat(np.array([g]));P=w+[six(np.stack([l[...,0],np.full(l.shape[:2],hi),-l[...,1]],-1),top)]
 if under:u=l[:,::-1];P.append(six(np.stack([u[...,0],np.full(u.shape[:2],lo),-u[...,1]],-1),top))
 t=np.concatenate(P);return[(k,'b0'if k=='city'else'f0',t)for k in kinds]
M.prism=prism
def fence(l,h,col):
 c=sh.get_coordinates(sh.segmentize(l,7));a,b=c[:-1],c[1:];e=b-a;n=np.c_[-e[:,1],e[:,0]]/np.maximum(np.hypot(*e.T),1e-6)[:,None]*.07;z=H(c[:,0],c[:,1]);za,zb=z[:-1],z[1:];V=lambda p,y:np.stack([p[:,0],y,-p[:,1]],-1);o=[]
 for s in(1,-1):
  A,B_,C,D=V(a+n*s,za-.3),V(b+n*s,zb-.3),V(b+n*s,zb+h),V(a+n*s,za+h);o+=[np.stack([A,B_,C][::-s],1),np.stack([A,C,D][::-s],1)]
 A,B_,C,D=V(a+n,za+h),V(a-n,za+h),V(b-n,zb+h),V(b+n,zb+h);o+=[np.stack([A,B_,C],1),np.stack([A,C,D],1)];return('near','fence',six(np.concatenate(o),col))
def building(i):
 if i<0:return OLD(i)
 t=T['pieces'][i];R=np.random.default_rng(900+i);bx,drop=boxes([{**h,'p':h['p'].simplify(.06)}for h in t['houses']],t['passes'],60+i);out=[];soft=t['st']in('sub','village')
 for p_,lo,hi,c,u in bx:
  for z in polys(p_):
   o=prism(z,lo,hi,c,c,bool(u))
   if c!=10 and len(z.exterior.coords)==5 and not z.interiors and(soft and 50<z.area<260 and R.random()<.85):q=gable(z,hi,32 if R.random()<.5 else 35);o+=[('city','b0',q),('distant','f0',q)]
   out+=o
 for l in t['fences']:
  if not OUTOF2.intersects(l):out.append(fence(l,1.6 if soft else 2.,34 if R.random()<.6 else 31))
 tr=[];solid=sh.STRtree([h['p']for h in t['houses']]);stop=unary_union([l.buffer(r/2+.9)for w,r,l in t['streets']]+[l.buffer(w/2+.4)for w,l in t['lanes']]+[g.buffer(KERB[k]+.5)for k,_,g in NEARG(t['b'])]+[sh.intersection(OUTOF2,box(*t['b'].buffer(5).bounds))]);sh.prepare(stop)
 ok=lambda q,r:not stop.contains(Pt(q))and not len(solid.query(Pt(q).buffer(r),predicate='intersects'))
 if t['st']not in('old','works','sub','village'):
  for w,r,l in t['streets']:
   for s in np.arange(9,l.length-6,27):
    a=np.array(l.interpolate(s).coords[0]);b=np.array(l.interpolate(s+1).coords[0])-a;nn=np.array([-b[1],b[0]])
    for o in(1,-1):
     q=a+nn*o*(r/2+2.4)
     if ok(q,1.5):tr.append((*q,R.uniform(1.8,2.3)))
 for n in t['greens']:
  b=t['blocks'][n];x0,y0,x1,y1=b.bounds;k=b.buffer(-3)
  for _ in range(int(b.area/130)):
   q=(R.uniform(x0,x1),R.uniform(y0,y1))
   if k.contains(Pt(q)):tr.append((*q,R.uniform(2.4,3.8)))
 tr+=[q for q in t['trees']if ok(q[:2],1.2)]
 if tr:
  a=np.array(tr);z=H(a[:,0],a[:,1])
  for q,h in zip(tr,z):out+=tree(*q,h)
 return bins(out),(len(bx),len(tr),max(drop,default=0),sum(d>3.9 for d in drop))
def safe(f):
 """Thousands of small yards meet at odd corners; a step that trips is done again on a slightly different grid."""
 def g(*a):
  for n,k in enumerate((.01,.013,.007,.021,0)):
   try:
    b=a if n==0 else[[sh.make_valid(q)for q in x]if isinstance(x,(list,np.ndarray))else sh.make_valid(x)for x in a]
    return f(k,*b)
   except sh.errors.GEOSException:
    if k==0:raise
 return g
c_=M._c;M.UU=safe(lambda k,gs:c_(sh.union_all([c_(g)for g in gs],grid_size=k or None))if len(gs)else PG());M.II=safe(lambda k,a,b:c_(sh.intersection(a,b,grid_size=k or None)));M.DD=safe(lambda k,a,b:c_(sh.difference(a,b,grid_size=k or None)))
GROUND=M.ground
def ground(job):
 """The same ground, and a check that no piece of it went missing."""
 o=GROUND(job);x0,y0=job;bx=box(x0,y0,x0+M.Q,y0+M.Q);want=bx.difference(unary_union([g[j]for n,g,t in M.SPEC if n in('water','patch')for j in t.query(bx,predicate='intersects')]or[PG()])).area;v=np.concatenate([t for _,_,t in o])[:,:,[0,2]].astype(float)if o else np.zeros((0,3,2));e,f=v[:,1]-v[:,0],v[:,2]-v[:,0];have=abs(e[:,0]*f[:,1]-e[:,1]*f[:,0]).sum()/2
 if abs(want-have)>25:print('GROUND missing',job,round(want-have,1),'m2',flush=True)
 return o
M.ground=ground
OLD=M.building;M.building=building
if __name__=='__main__':M.main('maia/lots')
