from crags63 import *
from scipy.signal import find_peaks
controls=[[(0,320.8),(1.65,321.8),(2.22,329.7),(3.0,330),(3.66,318.7),(6.08,311.35),(7.23,315.4),(7.70,322.4),(8.02,322.4),(8.64,327.3),(9.12,327.5),(9.73,320.9),(10.4,322),(10.82,322),(11.62,323.35),(12.03,325.3),(12.7,325.65),(15.064,332.9)],[(0,320.7),(2.13,320.1),(3.46,313.7),(4.61,314.34),(5.01,314.34),(5.76,315.6),(6.25,322.4),(6.44,322.4)],[(0,322),(.22,322),(1.23,327.6),(2.55,331.14),(2.93,334.87),(3.2,334.87),(3.79,343.1),(4.99,345),(5.92,352)]]
def smooth(i,d):
 x,y=np.array(controls[i]).T;sl=np.diff(y)/np.diff(x)
 z=np.interp(d,x,y)
 for loc,g in zip(x[1:-1],np.diff(sl)):
  z+=g*np.maximum(0,.08-abs(d-loc))**2/.32
 return z
def alignment(p):
 xy=np.c_[X.ravel(),Y.ravel()];a=np.zeros(X.size);near=np.full_like(a,1e5)
 for i,g in enumerate(p.rail):
  j=mask([g.buffer(.22)]).ravel();pts=sh.points(xy[j]);dist=sh.distance(g,pts);ix=np.where(j)[0][dist<near[j]]
  a[ix]=smooth(i,sh.line_locate_point(g,sh.points(xy[ix])));near[j]=np.minimum(near[j],dist)
 return a.reshape(X.shape)
def quality(p,a):
 rw=[]
 for i,g in enumerate(p.rail):
  u=samp(g,.009)
  for version,plane in enumerate([prev[2],a]):
   z=app(plane,u);peaks=find_peaks(z,prominence=.1)[0]
   print(i,version,'crests',len(peaks),'raw',len(find_peaks(z)[0]),'grade',abs(np.diff(z)).max()*(len(z)-1)/(10*g.length),'at',np.round(peaks*g.length/(len(z)-1),2)[:19])
   rw.append([i,version,len(peaks),(peaks*g.length/(len(z)-1)).round(3)])
 write(out/'smooth.json',dict(grades=controls,parabolaM=160,crests=rw))
if __name__=='__main__':
 from tracks63 import tracks,test
 p=init();l,b=bench(p);a,z=tracks(p,b);quality(p,z);test(p,l,a,z)
