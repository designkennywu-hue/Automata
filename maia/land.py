"""B61 terrain only. Kilometres in plan, metres above local datum in sections."""
from ink import *
from relief import elev
import contourpy
from scipy.interpolate import PchipInterpolator
from shapely.ops import substring
out=shots.parent/'B61'
out.mkdir(parents=True,exist_ok=True)
refsites={'A':('T',120.966,23.971,'Puli basin'),'B':('I',8.886,45.337,'Vigevano and the Ticino'),'C':('D',11.076,49.451,'Nuremberg and the Pegnitz')}
bounds=sh.box(-4,-4,4,4)
def line(p):return sh.LineString(p)
def curve(p):
 p=np.array(p);t=np.r_[0,np.linalg.norm(np.diff(p,axis=0),axis=1).cumsum()]
 return line(PchipInterpolator(t,p)(np.linspace(0,t[-1],max(20,int(t[-1]*30)))))
def waterline(k,t):
 if k=='A':return 1.22+.21*np.sin(2.4*t)+.27*np.sin(.93*t+.6)
 if k=='B':return 1.28+.29*np.sin(2.8*t+.3)+.42*np.cos(t-.08)
 return .09+.39*np.sin(1.36*t+.2)-.17*np.cos(3.2*t)
def secondary(k,t):
 if k=='B':return 2.85+(t-waterline(k,2.85))*.71+.115*np.sin(2.4*(t-waterline(k,2.85)))
 return (1.54 if k=='A' else -1.25)+.25*np.sin(3.2*(t-waterline(k,1.54 if k=='A' else -1.25)))
def streams(k):
 g=np.linspace(-4.5,4.5,341);m=waterline(k,g)
 river=line(np.array([m,g]if k=='B'else[g,m]).T)
 end=waterline(k,{'A':1.54,'B':2.85,'C':-1.25}[k]);v=np.linspace(end,-4.5 if k=='B'else 4.5,194);p=secondary(k,v)
 side=line(np.array([v,p]if k=='B'else[p,v]).T)
 return river,side
def headwater(k):
 r,s=streams(k)
 return sh.union_all([r.buffer(dict(A=.075,B=.123,C=.055)[k]),s.buffer(.021 if k!='B'else .016)]).intersection(bounds)
def level(k,x,y):
 # Longitudinal fall at the main channel. The second branch meets it at a common level.
 if k=='A':return 282+3.6*x
 if k=='B':return 94+1.45*y
 return 312+2.65*x
def hills(k,x,y):
 def knoll(a,b,r,t):return np.exp(-((x-a)/r)**2-((y-b)/t)**2)
 texture=(1+.12*np.sin(4*x+1.7*y)+.06*np.cos(6*y-3*x)+.045*np.sin(8*x-5*y))
 if k=='A':
  body=(240*knoll(-2.6,3.8,1.85,1.42)+255*knoll(2.9,3.7,1.28,1.14)+185*knoll(-2.5,-3.7,2.2,1.07)+170*knoll(1.8,-4.35,2.3,1.2)+125*knoll(4,.18,.86,1.22)+85*knoll(-4,-1,.7,1.6)+9)*texture
 elif k=='B':
  body=4.5+1.6*np.cos(1.1*x-y)+9*knoll(-3.8,2.55,2.25,3.6)+3*knoll(3.4,-2.25,1.4,2)
 else:
  body=(64*knoll(.32,1.04,.85,.75)+121*knoll(3.52,2.9,2.4,1.83)+46*knoll(-2.8,3.65,1.8,1.44)+65*knoll(-3.4,-2.85,2,1.65)+24*knoll(3.8,-3.3,1.85,1.1)+11)*texture
 return body
def z(k,x,y):
 u,v=(y,x)if k=='B'else(x,y)
 d=np.abs(v-waterline(k,u))
 base=level(k,x,y)
 h=hills(k,x,y)
 if k=='B':
  # Headgate and three weirs are sketched later. Canal water has its own engineered fall.
  gate=waterline(k,2.85);dist=np.hypot(np.maximum(x-gate,0),y-secondary(k,x))
  sbase=level(k,gate,2.85)+1.05*(x-gate)
 else:
  j=1.54 if k=='A'else -1.25;mouth=waterline(k,j);dist=np.hypot(np.minimum(y-mouth,0),x-secondary(k,y))
  sbase=level(k,j,mouth)+(y-mouth)*(16 if k=='A' else 6)
 t=1-np.exp(-np.maximum(d-{'A':.075,'B':.123,'C':.055}[k],0)*3.8)
 land=base+t*(h+1.4*np.minimum(d,3))
 side=1-np.exp(-np.maximum(dist-(.016 if k=='B' else .021),0)*6)
 return land+(1-side)*t/np.maximum(1e-9,side+(1-side)*t)*(sbase-land)
def contours(f,k,detail=True):
 v=np.linspace(-4,4,210);x,y=np.meshgrid(v,v);h=z(k,x,y);c=contourpy.contour_generator(x=v,y=v,z=h)
 a=box(f.x,f.y,f.w,f.h,'#f3ecd7')
 levels=dict(A=(280,20),B=(92,3),C=(310,10))[k]
 start,step=levels
 for i,h0 in enumerate(range(start,int(h.max()),step)):
  if detail or i%2==0:
   for p in c.lines(h0):
    if len(p)>4:a+=path(points(zip(*f.pos(p[:,0],p[:,1]))),'none','#b3a386',.86)
 for i,h0 in enumerate(dict(A=[305,330,378,450],B=[100,104,110,113],C=[331,350,377,410])[k]):
  for p,inds in zip(*c.filled(h0,2000)):
   a+=path(''.join(points(zip(*f.pos(*p[a:b].T)))+'Z'for a,b in zip(inds,inds[1:])),'#608e74','none',1,'fill-rule="evenodd" opacity=".17"')
 return a+f.geom(headwater(k),'#79b8c6','#498998',.8)
def landtest():
 w,h=2440,1000;s=head(w,'Three landscapes','No streets or districts. All three squares span eight kilometres. North is up. Water is blue and darker ground is higher.','LANDFORM   /   FIRST READ')
 checks={}
 for i,k in enumerate('ABC'):
  f=Frame(45+i*796,199,760,760,0,0,8)
  s+=f.border(contours(f,k))+bar(f.x+20,f.y+730,'1 km',95)
  v=np.linspace(-4,4,141);g=z(k,*np.meshgrid(v,v));checks[k]=[round(g.min(),1),round(g.max(),1),round(headwater(k).area,3)]
 print(checks)
 render(out/'land.png',w,h,s)
if __name__=='__main__':landtest()
