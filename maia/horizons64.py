from crags63 import *
out=folder(64)
before=np.load(home/'levels-63.npz')['metres'][0]
def horizons(p,z):
 w,h=3140,1820;s=page(w,'64     /    HORIZON','Two towns beneath the ridge','Elevation above the horizontal in degrees. Both horizons run from west through north, east and south to west. Red shows the previous horizon. The distance bands overlap.')
 data=[];bearing=np.linspace(-90,270,2881);r=np.linspace(.05,14,699);ang=np.radians(bearing)
 for j,(x,y,eye,name)in enumerate([(.68,-1.24,330,'Central platform'),(-4.26,3.06,350,'Old Town clock gallery')]):
  xx=x+np.outer(np.sin(ang),r);yy=y+np.outer(np.cos(ang),r);q=np.c_[xx.ravel(),yy.ravel()]
  def horizon(g):
   theta=np.degrees(np.arctan2(app(g,q).reshape(xx.shape)-eye,r*1000));theta[np.maximum(abs(xx),abs(yy))>7]=-4
   return theta
  a=horizon(z);b=horizon(before);ix=np.argmax(a,1)
  data.append(dict(name=name,eye=[x,y,eye],samples=np.c_[bearing,a.max(1),b.max(1),r[ix]].round(4)))
  u=82;v=243+j*736;xs=np.linspace(u,u+2975,len(a))
  print(name,a.max(),b.max());s+=label(u,v,name+f'     /     eye {eye} m',30,ink,1)
  baseY=v+561;gain=43
  s+=box(u,v+28,2975,603,'#e7efeb')
  for k in [0,3,6,9,12]:
   y0=baseY-gain*k;s+=stroke(u,y0,u+2975,y0,'#ccd9d3',2)+label(26,y0,str(k)+'°',20,mut)
  for lo,hi,c in [(5,15,'#abc4c0'),(2,5,'#68938c'),(.04,2,'#214952')]:
   a0=a[:,(r>=lo)&(r<hi)].max(1)
   s+=path(points(np.c_[xs,baseY-np.clip(a0,-1.55,12.3)*gain])+f'L{u+2975} {v+632} H{u} Z',c)
  s+=path(points(np.c_[xs,baseY-np.clip(b.max(1),-1.55,12.3)*gain]),'none',red,2.8)
  for k,n in enumerate(['W','NW','N','NE','E','SE','S','SW','W']):s+=label(xs[360*k],v+676,n,26,ink,1,'middle')
 for j,(t,c)in enumerate([('Under 2 km','#214952'),('2–5 km','#68938c'),('Beyond 5 km','#abc4c0'),('Previous ground',red)]):s+=box(1230+j*445,215,58,26,c)+label(1300+j*445,239,t,24,ink,1)
 finish('horizons',w,h,s,'Bare ground. Ray every eighth of a degree, samples at 20 m, clipped to the relief model. Buildings will change these views.',out)
 hills=[]
 for n,b in zip(groups,[(3,3,6,6),(0,2,1.75,6),(-4.5,3.5,-2,6),(-6,1.7,-3.6,2.55),(-4.4,-6,-2,-3),(1,-6,3,-3.5)]):
  x,y,u,v=b;idx=(X>=x)&(X<=u)&(Y>=y)&(Y<=v)
  hills.append([n,b,*[float(g[idx].max())for g in [prior[0],prev[0],z]]])
 write(out/'hills.json',dict(ranges=hills,profiles=data));print(hills)
if __name__=='__main__':horizons(init(),np.load(home/'levels-64.npz')['metres'][0])
