"""Constrained bend away from a street passed twice, in its local frame."""
import numpy as np, shapely as sh
from scipy.optimize import linprog
import fit73 as f,blocks as b
from shapely.geometry import Point,LineString
def curvature(p):
 v=np.diff(p,axis=0)
 return 2*f.cross(v[:-1],v[1:])/np.maximum(1.e-12,np.linalg.norm(v[:-1],axis=1)*np.linalg.norm(v[1:],axis=1)*np.linalg.norm(v[:-1]+v[1:],axis=1))
def trial(i=5,laneEnd=124,walkEnd=98):
 g=f.old[i];old=sh.get_coordinates(g)
 lim=max(abs(curvature(old)))
 pin,_,_,_,j=next(a for a in f.controls[i]if a[1]=='street')
 signal=next(a[0]for a in f.controls[i]if a[1]=='signal')
 main=f.metres(b.streets[j]);cross=main.project(g.interpolate(pin))
 u=np.unique(np.r_[0,signal,np.arange(signal+4,pin+270,4),pin])
 p=f.station(g,u)
 v=f.normal(main,np.array([cross]))[0];along=v[::-1]*[1,-1]
 x=p@along;y=-p@v
 centre=f.station(main,f.project(main,p))
 gap=y+centre@v
 length=np.diff(x);n=len(x)
 assert min(length)>.01
 ident=np.eye(n);B=np.diff(ident,axis=0)/length[:,None]
 K=np.diff(B,axis=0)*2/(length[:-1]+length[1:])[:,None]
 # Limit the change of tangent in the street frame, conservatively.
 bound=np.full(n-2,lim*.995)
 bound[:1]=lim*1.04
 rhs=K@y
 inequality=np.r_[K,-K];up=np.r_[bound-rhs,bound+rhs]
 fixed=(u<=signal+.001)|(u>pin+216)
 lower=np.zeros(n);upper=np.where(fixed,0.,9.49)
 lower=np.where((u>=24)&(u<walkEnd+4),np.maximum(lower,11.84-gap),lower)
 lower=np.where((u>=24)&(u<laneEnd+4),np.maximum(lower,9.82-gap),lower)
 print('pins',pin,signal,'limit',lim,'axis dist',np.round(gap[:6],3),min(length))
 for slide in [0.,*np.arange(1,30.1,1)]:
  px=f.station(main,np.array([cross+slide]))[0]
  eqx=px@along
  index=np.searchsorted(x,eqx,side='right')-1
  fact=(eqx-x[index])/length[index]
  row=ident[index]*(1-fact)+ident[index+1]*fact
  eq=-px@v-row@y
  res=linprog(np.ones(n),A_ub=inequality,b_ub=up,A_eq=row[None],b_eq=[eq],bounds=np.c_[lower,upper],method='highs')
  if not res.success:continue
  q=p-res.x[:,None]*v
  R=curvature(q)
  print('fit',slide,'minradius',1/max(abs(R)),'shift',res.x.max(),'excess',f.distances(q)[-1]-u[-1],'peak',u[1:-1][np.argmax(abs(R))])
  return u,q,slide
 print('no fit')
def apply():
 import gzip,json,streets73 as s,region73 as r
 s.read();f.read(original=True)
 path=b.here/'joins-73.json.gz'
 data=json.load(gzip.open(path))
 assert 'streetFit5' not in data,'regenerate the merge fits first'
 # At 26 m we have cleared the intersecting roads. Hold the ramp
 # beyond the walk and the driving lanes until each has headroom.
 u,q,slide=trial(laneEnd=127,walkEnd=101)
 old=f.old[5];road=f.metres(b.streets[19]);bend=LineString(q)
 pin=bend.intersection(road)
 assert pin.geom_type=='Point' and slide<=30
 link=f.rows[5];source=np.array(link['sourceM']);points=np.array(link['xyz'])
 assert link['cut']==[0,0]
 same=np.interp(bend.project(pin),f.distances(q),u)
 v=np.unique(np.round(np.r_[source,u,same],6))
 v=v[np.r_[True,np.diff(v)>.0001]]
 new=np.stack([np.interp(v,source,a)for a in points.T],1)
 use=v<=u[-1]+1.e-5
 for j in range(2):new[use,j]=np.interp(v[use],u,q[:,j])
 p=new[:,:2];line=LineString(p);after=line.length
 peak=float(np.linalg.norm(p-f.station(old,v),axis=1).max())
 assert peak<9.5 and abs(after-old.length)<10 and max(abs(curvature(q)))<=max(abs(curvature(sh.get_coordinates(old))))
 centre=np.array(pin.coords[0]);street=float(b.level(centre*.001,1)[0])
 data['axes']['5']=dict(xyz=new,sourceM=v,cut=[0,0])
 data['surfaces'][5]=sh.to_geojson(f.km(line).buffer(.003,cap_style='flat',join_style='mitre'))
 data['streetFit5']=dict(slideM=slide,crossM=centre,streetM=street,atM=line.project(pin),offsetM=peak,lengthChangeM=after-old.length,designMinRadiusM=1/max(abs(curvature(q))),originalRadiusM=1/max(abs(curvature(sh.get_coordinates(old)))))
 for row in data['merges']:
  if row['ramp']==5:row.update(offsetM=peak,afterM=after,changeM=after-old.length)
 print(data['streetFit5'])
 with gzip.GzipFile(path,'wb',mtime=0)as file:file.write(json.dumps(data,separators=(',',':'),default=f.clean).encode())
 (r.out/'joins.json').write_text(json.dumps(data['merges'],indent=2,default=f.clean))
if __name__=='__main__':apply()

