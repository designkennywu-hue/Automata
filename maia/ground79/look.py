import json,gzip,numpy as np,shapely as sh,sys,pickle
from shapely.geometry import shape
from scipy.ndimage import distance_transform_edt as edt
from PIL import Image
from rasterio.features import rasterize
from rasterio.transform import Affine
D=sys.argv[1]
p=json.load(gzip.open('maia/plan-77.json.gz'));L=np.load('maia/levels-64b.npz')['metres']
ax=-8.05+.023*np.arange(701);A=Affine(.023,0,-8.0615,0,.023,-8.0615)
def ras(gs):
  gs=[g for g in gs if not g.is_empty];return rasterize([(g,1)for g in gs],(701,701),transform=A,all_touched=True).astype(bool)
G=lambda v:[shape(q)for q in (v if isinstance(v,list) else [v])]
water=G(p['water']);rail=G(p['rail']);N={k:G(v)for k,v in p['network'].items()};streams=G(p['streams'])
M=dict(water=ras(water+[s.buffer(.012)for s in streams]),rail=ras([g.buffer(.03)for g in rail]),motor=ras([g.buffer(.035)for g in N['motor']+N['ramp']]),fort=ras([sh.Point(p['fort']).buffer(.16)]),town=ras([shape(p['wall']).buffer(.08)]),bridge=ras([shape(p['bridge']).buffer(.05)]))
fix=np.any(list(M.values()),0);d=edt(~fix)*23
F=sh.centroid(np.array([shape(s['geometry'])for s in p['shells']]));c=sh.get_coordinates(F);ij=np.rint((c+8.05)/.023).astype(int);print('bld dist fixed pct',np.percentile(d[ij[:,1],ij[:,0]],[10,25,50,75,90]))
for q in p['centres'][:20]+[z for z in p['centres'] if z['id'] in(30,31,44)]:
  i,j=[int(round((v+8.05)/.023))for v in q['focus']];w=d[j-22:j+23,i-22:i+23];print(q['name'],'d centre',int(d[j,i]),'max d in 1km',int(w.max()),{k:int(edt(~m)[j,i]*23)for k,m in M.items()})
s=L[1]-L[0];print('street diff inside built',np.percentile(s[ij[:,1],ij[:,0]],[1,50,99]))
im=np.zeros((701,701,3),'uint8')+255;im[...,0]=np.clip(255-d/3,0,255)
for k,cx in dict(water=(60,120,220),rail=(40,40,40),motor=(220,60,40),town=(150,80,150),fort=(150,80,150)).items():im[M[k]]=cx
im[ij[:,1],ij[:,0]]=(90,140,90);Image.fromarray(im[::-1]).resize((1402,1402),0).save(D+'/fixed.png')
