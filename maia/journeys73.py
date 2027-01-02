"""Short tests from the real outer lanes and signals in round three."""
from trips73 import *
def routes():
 cameras=[]
 for i,j,offset,name in [(5,19,4.95,'outer'),(42,7,8.375,'outer42')]:
  axis=f.metres(b.streets[j]);g=f.fit[i]
  low=g.interpolate(130.623 if i==5 else g.length-138.921)
  d=axis.project(low);sign=np.sign((np.array(low.coords[0])-f.station(axis,np.array([d]))[0])@f.normal(axis,np.array([d]))[0])
  def lane(u,sg):return f.station(axis,u)+f.normal(axis,u)*sg*offset
  u=np.arange(max(4.,d-128),min(axis.length,d+150),1.)
  if i==5:
   save('car190',lane(u,-1),'car',None,{})
   save('car191',lane(u[::-1],1),'car',None,{})
  else:save('car70',lane(u[::-1] if sign>0 else u,sign),'car',None,{})
  eye=lane(np.array([d+sign*30]),sign)[0];to=lane(np.array([d]),sign)[0]-eye
  yaw=np.degrees(np.arctan2(-to[0],to[1]))
  cameras.append(','.join([name,*[str(round(float(x),4))for x in (eye[0],b.level(eye*.001,1)[0]+1.6,-eye[1],0,yaw,-3,62)]]))
  signal=next(Point(a[2]*1150,a[3]*1150)for a in s.events if a[0]==i and a[4]=='signal')
  m,x,start=approach(i)[0]
  route=sh.get_coordinates(substring(g,g.project(signal),0 if start else g.length))
  tail=motor(m,x,x-130 if start else x+130)
  save('car5' if i==5 else 'car42',np.vstack([route,tail]),'car',None,{})
 (r.out/'ends-cameras.txt').write_text(' '.join(cameras)+'\n')
 print(cameras)
if __name__=='__main__':
 s.read();f.read();routes()
