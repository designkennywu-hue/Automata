"""Lanes and crossings for moving cars, from the roads themselves.  sh maia/preview80/run.sh maia/city/traffic.py  ->  traffic.json"""
import pickle,json,numpy as np,shapely as sh
from shapely.ops import nearest_points
L=pickle.load(open('maia/whole/land.pkl','rb'));R=[r for r in L['roads']if r['kind']in('highway','avenue','street')and r['g'].length>60]
half=dict(highway=13,avenue=12.75,street=9.25);out=[]
for r in R:
 g=r['g'];n=int(np.ceil(g.length/8));s=np.linspace(0,g.length,n+1);q=sh.get_coordinates(sh.line_interpolate_point(g,s));h=np.interp(s,r['s'],r['h']);out.append(dict(k=r['kind'][0],n=r['name'],d=round(g.length/n,4),p=np.round(np.c_[q,h],2).ravel().tolist()))
X=[];T=sh.STRtree([r['g']for r in R])
for i,r in enumerate(R):
 for j in T.query(r['g'],predicate='dwithin',distance=3):
  if j<=i or'highway'in(r['kind'],R[j]['kind']):continue
  q=sh.intersection(r['g'],R[j]['g']);P=[p for p in sh.get_parts(q)if p.geom_type=='Point']or[nearest_points(r['g'],R[j]['g'])[0]]
  for p in P:
   a,b=r['g'].project(p),R[j]['g'].project(p)
   if abs(np.interp(a,r['s'],r['h'])-np.interp(b,R[j]['s'],R[j]['h']))<2:X.append([i,round(a,1),half[r['kind']],int(j),round(b,1),half[R[j]['kind']]])
json.dump(dict(roads=out,cross=X),open('maia/city/traffic.json','w'),separators=(',',':'));print(len(out),'roads',round(sum(r['g'].length for r in R)/1e3),'km',len(X),'crossings')
