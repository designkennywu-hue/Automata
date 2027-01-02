import json,gzip,numpy as np,shapely as sh,sys,ctypes,time
from shapely.geometry import shape
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf,maximum_filter as mx,minimum_filter as mn
from PIL import Image
sys.argv[1:]=[sys.argv[1]];D=sys.argv[1]
exec(open(D+'/look.py').read().split("F=sh.centroid")[0].replace("im=","im="))
n=701
cent=np.array([sh.centroid(shape(s['geometry'])).coords[0]for s in p['shells']]);dist=np.array([s['district']for s in p['shells']]);ij=np.rint((cent+8.05)/.023).astype(int)
Z={0:29,1:17,9:15,2:54,6:70,19:66,30:44,31:38,44:46,5:24,7:36,45:45,24:40}
lab=np.full((n,n),-1);lab[ij[:,1],ij[:,0]]=dist
dd,idx=edt(lab<0,return_indices=True);near=lab[idx[0],idx[1]];built=dd*23<220
target=np.where(built,np.vectorize(lambda k:Z.get(k,21))(near),14.).astype(float)
target=gf(target,9)
T=L[0];gy,gx=np.gradient(gf(T,4),23);steep=np.hypot(gx,gy)*100;calm=1-np.clip((gf(steep,5)-7)/9,0,1)
np.savez(D+'/zone.npz',target=target,near=near,built=built,calm=calm,fix=fix,d=d)
