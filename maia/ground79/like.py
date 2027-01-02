# how like real ground: compare pattern measures with real hilly suburbs
import sys,numpy as np
from scipy.ndimage import gaussian_filter as gf
D=sys.argv[1];z=np.load(D+'/zone.npz');T=np.load('maia/levels-64b.npz')['metres'][0].astype(float);K=np.load(D+'/kanto.npy').astype(float);b=z['built']&~z['fix']
def meas(h,m):
  h=gf(h,2.2);gy,gx=np.gradient(h,23);s=8;J=[gf(v,s)for v in(gx*gx,gy*gy,gx*gy)];co=np.sqrt((J[0]-J[1])**2+4*J[2]**2)/(J[0]+J[1]+1e-9)
  lap=gf(h,1.5)-gf(h,6);mid=gf(h,6)-gf(h,20);bg=gf(h,20)-gf(h,45);e=[np.sqrt(np.mean((v-0)[m]**2))for v in(lap,mid,bg)]
  t=mid[m]/mid[m].std();sl=np.hypot(gx,gy)[m]*100
  return dict(stripe=co[m].mean().round(2),stripe90=np.percentile(co[m],90).round(2),fine_to_mid=(e[0]/e[1]).round(2),mid_to_big=(e[1]/e[2]).round(2),skew=(t**3).mean().round(2),slope50=np.median(sl).round(1),slope90=np.percentile(sl,90).round(1))
one=np.ones((701,701),bool)
for n,(j,i)in dict(Yokohama=(1000,1450),Kohoku=(1250,1300),Tama=(1550,1150),Setagaya=(1650,1750),Meguro=(1750,1700)).items():print('real',n,*['%s %s'%v for v in meas(K[j:j+701,i:i+701],K[j:j+701,i:i+701]>2).items()])
print('today',*['%s %s'%v for v in meas(T,b).items()])
for k in sys.argv[2:]:print(k,*['%s %s'%v for v in meas(T+np.load(D+'/delta%s.npz'%k)['d'],b).items()])
