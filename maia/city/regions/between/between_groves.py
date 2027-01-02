"""The woods: where every tree near the city stands.  sh maia/preview80/run.sh maia/city/regions/between/between_groves.py   writes woods.npz and woods.pkl (used by world_part.py and build.py)"""
import sys,os,pickle;sys.path[:0]=['maia/whole'];os.environ.setdefault('TOWN','maia/lots/town.pkl')
import numpy as np,shapely as sh
from shapely.ops import unary_union
from scipy.spatial import cKDTree
D='maia/city/regions/between/'
def main():
 import mesh as M
 W=M.W;N=M.N;wood=W.LAY['wood'].buffer(0);town=sh.union_all([N['town'],N['vil']]);wide=sh.union_all([r['g']for r in M.L['roads']if not r['local']and r['kind']in('highway','avenue','street','hill')]);inn=sh.box(-8060,-8060,8060,8060)
 near=unary_union([N['town'].buffer(1400,quad_segs=4),N['wall'].convex_hull.buffer(900,quad_segs=4),wide.buffer(150,quad_segs=3)]).simplify(8).intersection(inn)
 off=[M.PATCH.buffer(3),N['track'].buffer(7),M.RAMP.buffer(6),M.LONG.buffer(4),M.water.buffer(3)]+[r['g'].buffer((20 if r['kind']=='highway'else M.KERB.get(r['kind'],5)+3.5)if not r['local']else 6.5)for r in M.L['roads']]+[l.buffer(9)for l in M.FR]+[g.buffer(3.5)for g in M.SPEC[1][1]]+[h['p'].buffer(5)for h in M.T['farms']]+[t['b'].buffer(4)for t in M.T['pieces']]+[g.buffer(4)for g in N['site'].values()]+[N['lone'].buffer(5),N['yard'].buffer(4)]
 off=unary_union(off);pk=W.LAY['park'];Z=wood.intersection(near).difference(off).difference(pk).intersection(inn.buffer(-6));P=[q for q in M.polys(Z,120)];print('wood near the city %.0f ha of %.0f'%(Z.area/1e4,wood.area/1e4),len(P),'parts')
 tl=[t for q in P for t in M.tiles(q)];T=sh.STRtree(tl);edge=sh.STRtree([g for q in P for g in sh.get_parts(sh.node(q.boundary)if 0 else q.boundary)])
 r=np.random.default_rng(17);out=[]
 x0,y0,x1,y1=Z.bounds;g=10.4;X,Y=np.meshgrid(np.arange(x0,x1,g),np.arange(y0,y1,g*.9));X[1::2]+=g/2;p=np.c_[X.ravel(),Y.ravel()]+r.uniform(-3.4,3.4,(X.size,2));pt=sh.points(p);i=np.unique(T.query(pt,predicate='intersects')[0]);p,pt=p[i],pt[i]
 segs=sh.STRtree(sh.get_parts(sh.union_all([sh.segmentize(q.boundary,60)for q in P])))
 bd=np.vstack([sh.get_coordinates(sh.segmentize(q.boundary,6))for q in P]);d=cKDTree(bd).query(p,workers=-1)[0]
 wd=sh.STRtree(sh.get_parts(wide));dr=cKDTree(sh.get_coordinates(sh.segmentize(wide,12))).query(p,workers=-1)[0]
 den=np.where(d<32,.9,np.where(d<80,.52,.36));den=np.where(dr<55,np.maximum(den,.7),den)
 k=r.random(len(p))<den;p,d,dr=p[k],d[k],dr[k];n=len(p);kind=np.floor(((np.sin(p[:,0]/173)+np.cos(p[:,1]/131)+np.sin((p[:,0]+p[:,1])/347))*.9+r.normal(0,.55,n)+2.2)).clip(0,3).astype(int);s=r.uniform(.78,1.22,n)*np.where(d<14,.82,1)*np.where(d>80,1.42,np.where(d>32,1.15,1))
 z=M.H(p[:,0],p[:,1]);yaw=r.uniform(0,6.28,n);print('trees',n,np.bincount(kind),'edge',(d<45).sum())
 # undergrowth along the edges
 q=bd+r.uniform(-2.5,2.5,bd.shape);q=q[r.random(len(q))<.62];i=np.unique(T.query(sh.points(q),predicate='intersects')[0]);q=q[i];qz=M.H(q[:,0],q[:,1]);print('shrubs',len(q))
 np.savez(D+'part.npz',p=p,z=z,s=s,kind=kind,yaw=yaw,shrub=q,sz=qz);os.replace(D+'part.npz',D+'woods.npz')
 pickle.dump(dict(near=near,clear=Z.buffer(22)),open(D+'woods.part','wb'),4);os.replace(D+'woods.part',D+'woods.pkl')
if __name__=='__main__':main()
