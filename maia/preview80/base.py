"""Raise the base itself: two existing ridges are strengthened and carried on, with side spurs. Knows nothing of the patches.
u is solved over the whole land: pulled up along the ridge lines, held at zero on water, rail and motorway, stiffer along main roads so they stay gentler."""
from patch import *
import scipy.sparse as sp;from scipy.sparse.linalg import spsolve;from scipy.ndimage import gaussian_filter as gf,map_coordinates as mc,distance_transform_edt as edt,spline_filter
S=23.;a=np.arange(701)*S-8050.;I0,I1,J0,J1=270,520,220,520 # x,y index window
X,Y=np.meshgrid(a[I0:I1],a[J0:J1]);n=X.size
RIDGE=[ # (x, y, metres added) along each line
 [(1330,3420,0),(1290,3200,5),(1235,3000,13),(1260,2820,21),(1215,2640,29),(1240,2480,36),(1262,2360,42)],
 [(1262,2360,42),(1205,2260,36),(1185,2150,24),(1165,2050,11),(1150,1960,2)],
 [(1262,2360,42),(1365,2300,35),(1440,2200,23),(1490,2080,10),(1530,1980,2)],
 [(1365,2300,35),(1500,2330,20),(1640,2290,7),(1740,2240,1)],
 [(1240,2480,36),(1110,2500,23),(980,2420,15),(830,2380,9),(690,2300,3)],
 [(1305,2215,9),(1325,2130,3),(1340,2030,0)],[(1090,2340,8),(1030,2230,2)],[(1400,2460,10),(1500,2500,2)],
 [(1960,-790,1),(1760,-800,5),(1560,-830,11),(1390,-880,16),(1240,-930,20),(1090,-985,21),(960,-1060,15),(850,-1120,7),(740,-1160,1)],
 [(1240,-930,20),(1270,-1040,14),(1290,-1160,6)],[(1090,-985,21),(1020,-870,14),(960,-760,7),(900,-640,2)],[(1090,-985,21),(1070,-1100,13),(1040,-1210,5)]]
def solve():
 hard=unary_union([m(p['water']).buffer(45)]+[m(g).buffer(35)for g in p['rail']+p['network']['motor']+p['network']['ramp']]);fixed=sh.contains_xy(hard,X,Y)
 main=unary_union([g.buffer(18)for k,g in net if k in('avenue','collector')]);c=1+1.6*gf(sh.contains_xy(main,X,Y).astype(float),1.2)
 h,w=X.shape;N=np.arange(n).reshape(h,w);r=[];cc=[];v=[]
 for A,B,k in((N[:,:-1],N[:,1:],(c[:,:-1]+c[:,1:])/2),(N[:-1],N[1:],(c[:-1]+c[1:])/2)):
  A,B,k=A.ravel(),B.ravel(),k.ravel();r+=[A,B,A,B];cc+=[A,B,B,A];v+=[k,k,-k,-k]
 L=sp.csr_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(cc))),(n,n));pull=np.zeros(n);t=np.zeros(n)
 rng=np.random.default_rng(3)
 for line in RIDGE:
  q=np.array(line,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(q[:,:2],axis=0).T))];from scipy.interpolate import PchipInterpolator as PI
  o=np.arange(0,s[-1],6);x,y,z=PI(s,q)(o).T;wob=np.sin(o/95+rng.uniform(0,6))*16+np.sin(o/41+rng.uniform(0,6))*7;dx,dy=np.gradient(x),np.gradient(y);l=np.hypot(dx,dy);x-=dy/l*wob;y+=dx/l*wob
  i=np.rint((x-a[I0])/S).astype(int);j=np.rint((y-a[J0])/S).astype(int);np.add.at(t,N[j,i],z*.5);np.add.at(pull,N[j,i],.5)
 eps=(S/170)**2;K=L+eps*sp.eye(n)+1.5*L.T@L+sp.diags(pull+1e4*fixed.ravel());u=spsolve(K.tocsc(),t).reshape(h,w)
 u=np.maximum(gf(u,.8),0);e=np.minimum(np.minimum(X-X.min(),X.max()-X),np.minimum(Y-Y.min(),Y.max()-Y));u*=np.clip(e/300,0,1);u*=np.clip(edt(~fixed)/2,0,1)
 U=np.zeros((701,701));U[J0:J1,I0:I1]=u;return U
U=solve();Uc=spline_filter(U,3)
def lift(x,y):return mc(Uc,[(np.asarray(y,float)+8050)/S,(np.asarray(x,float)+8050)/S],order=3,prefilter=False,mode='nearest')
def street(x,y):return mc(M[1],[(np.asarray(y,float)+8050)/S,(np.asarray(x,float)+8050)/S],order=1,mode='nearest')+lift(x,y)
if __name__=='__main__':
 from around import draw
 draw(M[0]+U,'maia/preview80/around.png',outl=False);gy,gx=np.gradient(U,S);print('lift max',U.max().round(1),'added slope p99',np.percentile(np.hypot(gx,gy)[U>1],[50,90,99]).round(3))
 pats=[choose(c,r)[1]for c,r in SPOTS.values()];inside=unary_union(pats)
 for k in('avenue','collector','local','lane'):
  for tag,f in(('before',lambda x,y:street(x,y)-lift(x,y)),('after',street)):
   g=[]
   for kk,l in net:
    if kk!=k:continue
    for z in sh.get_parts(l.difference(inside)):
     if z.length<25:continue
     q=sh.get_coordinates(sh.line_interpolate_point(z,np.arange(0,z.length,20)));
     if lift(q[:,0],q[:,1]).max()<1:continue
     h=f(q[:,0],q[:,1]);g+=(abs(np.diff(h))/20*100).tolist()
   print(k,tag,'grade p50/p90/p99/max',np.percentile(g,[50,90,99,100]).round(1))
 # can the patch outline be seen? compare added slope just inside and just outside the outlines
 G=M[0]+U;gy,gx=np.gradient(G,S);s=np.hypot(gx,gy)*100;ax,ay=np.meshgrid(a,a)
 for (nm,_),P in zip(SPOTS.items(),pats):
  for d0,d1 in((-120,-60),(-60,0),(0,60),(60,120),(120,240),(240,400)):
   R=(P.buffer(d1)if d1<=0 else P.buffer(d1)).difference(P.buffer(d0));k=sh.contains_xy(R,ax,ay);print(nm,(d0,d1),'slope %.1f%%  height %.0f  lift %.1f'%(s[k].mean(),G[k].mean(),U[k].mean()),end=' | ')
  print()
