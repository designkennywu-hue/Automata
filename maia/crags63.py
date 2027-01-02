from shoulder63 import *
second=cache/'second63'
prev=np.load(second/'levels-63.npz')['metres']
# Crest strokes (km, km, m above the common bench), including secondary aretes
groups={
'East crown':[[[3.3,2.64,12],[3.81,3.23,158],[4.07,3.55,246],[4.23,3.93,171],[4.76,4.24,231],[5.04,4.68,328],[5.35,4.91,314],[5.52,5.21,335],[5.99,5.7,218],[6.18,6.58,135],[6.9,6.96,27]],[[4.08,3.55,227],[4.51,3.58,172],[4.75,3.33,94],[4.76,2.95,0]],[[5.06,4.68,311],[5.45,4.51,220],[5.92,4.57,144],[6.34,4.98,16]],[[5.52,5.21,319],[5.37,5.72,217],[5.09,6.12,49]],[[5.92,5.7,191],[6.66,5.64,128],[7,5.27,42]],[[5.56,1.42,12],[5.61,2.34,122],[6.1,2.79,139],[6.91,3.14,33]]],
'Mill divide':[[[.33,1.28,3],[.56,2.17,45],[.21,2.78,81],[.31,3.22,122],[.64,3.74,190],[.45,4.18,136],[.83,4.68,226],[.62,4.96,194],[.81,5.44,221],[.32,6.22,141],[.41,7,40]],[[.79,4.65,207],[1.21,4.86,126],[1.68,4.67,1]],[[.6,3.74,169],[1.28,3.48,121],[1.5,2.97,21]],[[.38,6.21,112],[1.16,6.38,146],[1.69,6.15,17]]],
'Market heights':[[[-4.22,3.55,31],[-3.67,4.41,169],[-3.21,4.98,270],[-3.34,5.17,212],[-2.94,5.81,243],[-3.38,6.27,129],[-3.74,7,95]],[[-3.21,4.98,266],[-2.84,4.44,136],[-2.4,3.87,99],[-2.08,3.42,15]],[[-3.31,5.17,193],[-3.99,5.35,146],[-4.44,5.91,4]],[[-6.99,5.53,52],[-6.38,5.31,138],[-5.64,5.76,224],[-5.37,6.2,121],[-5.8,7,84]],[[-5.66,5.75,188],[-5.49,5.28,125],[-5.05,4.72,88],[-4.97,4.12,12]]],
'Gorge south bank':[[[-7,2.55,71],[-6.14,2.31,136],[-5.84,2.41,103],[-5.56,2.24,48],[-5.09,2.32,127],[-4.8,2.13,59],[-4.51,2.1,6]],[[-4.2,1.76,4],[-3.91,1.94,77],[-3.67,1.65,32],[-3.33,1.45,3]]],
'South watch':[[[-4.02,-3.38,7],[-3.72,-4.13,150],[-3.18,-4.47,114],[-3.28,-5.08,178],[-3.06,-5.65,259],[-3.31,-6.08,202],[-2.91,-6.72,135],[-3.26,-7,47]],[[-3.04,-5.65,239],[-3.57,-5.63,168],[-3.99,-5.09,82],[-4.37,-4.82,12]],[[-3.13,-4.49,105],[-2.59,-3.96,114],[-2.46,-3.46,29]],[[-5.78,-3.12,12],[-6.22,-3.87,111],[-5.72,-4.55,122],[-5.82,-4.96,92],[-5.53,-5.54,210],[-5.79,-6.02,114],[-6.54,-6.55,19]]],
'Clay shelf':[[[2.2,-3.95,11],[2.34,-4.56,107],[1.76,-5.28,120],[2.13,-5.63,174],[1.89,-6.56,95],[1.42,-6.93,22]],[[4.72,-4.24,18],[5.1,-4.74,114],[4.98,-5.34,103],[5.41,-5.73,87],[5.27,-6.28,16]]]}
def crease(p,land,road,only=False):
 rng=np.random.default_rng(176)
 def warp():
  a=0
  for n in (2,6,14):
   r=blur(rng.normal(size=X.shape),n);a+=r/r.std()*n*.004
  return a
 xx=X+warp();yy=Y+warp()
 shatter=warp()
 dist=edt(~mask([g.buffer(.018)for g in [*p.all,*p.rail,p.water,*p.streams]]))*.02
 # Keep road cuts and nearby rock clear. Every new ridge drains toward a low pass or stream.
 shoulder=np.maximum(dist-.045,0)
 cap=np.minimum(shoulder*785,np.maximum(0,blur(dist,4)-.068)*688)
 cap*=1+np.clip(.72*warp(),-.16,.16)
 # Broad valley shoulders, drawn as strokes along the contour, never from parcel boundaries.
 flats=[[(4.17,3.56),(4.47,3.64)],[(-3.41,4.48),(-3.92,4.77)],[(-5.32,4.75),(-5.47,5.32)],[(1.73,-4.91),(2.25,-4.99)],[(3.79,4.48),(4.41,3.81),(4.96,3.46)],[(5.15,5.44),(5.1,6.35)],[(4.20,5.1),(4.5,5.48)],[(5.5,1.8),(5.68,2.88)], [(-2.12,3.86),(-2.91,4.15),(-3.64,4.31),(-4.35,3.92)],[(-2.39,5.1),(-2.25,5.95)],[(-5.22,4.55),(-5.32,5.55)],[(-5.35,2.09),(-4.68,2.13)], [(-3.43,-4.34),(-2.65,-4.61)],[(-3.38,-5.16),(-3.11,-5.32)],[(1.48,-4.63),(2.56,-4.83)],[(1.16,3.48),(.85,3.86)]]
 a=blur(edt(~mask([L(b).buffer(.013)for b in flats]))*.02,3)
 cap=np.minimum(cap,np.maximum(a-.135,0)*130+np.maximum(a-.284,0)*680)
 base=land.copy()
 for name,strokes in groups.items():
  base0=0
  for stroke0 in strokes:
   for (x,y,h),(x1,y1,h1)in zip(stroke0,stroke0[1:]):
    dx=x1-x;dy=y1-y;t=np.clip(((xx-x)*dx+(yy-y)*dy)/(dx*dx+dy*dy),0,1)
    v=h+(h1-h)*t-np.hypot(xx-x-dx*t,yy-y-dy*t)*(310 if h+h1>310 else 245)
    base0=np.maximum(base0,v)
  crest=np.maximum(0,base0-abs(shatter)*122)
  relief=np.minimum(blur(crest,.92),cap)
  # Wind shelf on the east crown, then a break towards the north fork.
  if name=='East crown':
   shelf=np.maximum(0,1-np.hypot(X-5.625,Y-5.4)/.54)
   relief=np.maximum(relief,np.minimum(cap,np.minimum(259+20*(Y-5.4),shelf*408)))
   relief=np.minimum(relief,153+np.maximum(0,np.hypot((X-5.50),(Y-5.40)*.6)-.196)*820)
   relief=np.minimum(relief,260+105*np.maximum(0,5.45-Y)+640*np.maximum(0,5.56-X))
  base=np.maximum(base,land+blur(relief,1.1)*np.minimum(1,dist/.046))
  if only:break
 return base
def blocks():
 p=init();b=np.load(cache/'bench63.npz')
 land=crease(p,b['street'],b['street'],True);xp,yp=xy('T',120.966,23.971)
 t=np.arange(-2.2,2.201,.02);u,v=np.meshgrid(t,t);e=elev('T',xp+5000+u*1000,yp+v*1000,12)
 w,h=3520,1550;s=page(w,'63c   /   PILOT','East crown    /    the pass between two roads','Four kilometres across. A section follows the centre of each map, west to east. The Puli cut crosses the east rim 3–7 km from the basin centre. Contours every 25 m.')
 for j,(z,n)in enumerate(zip([prior[0],prev[0],land,e],['First','Second','Broken crest','Puli east'])):
  x0=47+j*867;f=Frame(x0,261,826,826,*((4.7,4.6)if j<3 else(0,0)),4)
  g=axis if j<3 else t;cg=contourpy.contour_generator(x=g,y=g,z=z);u=box(x0,261,826,826,'#dfebd6')
  for m in range(300,1650,25):
   u+=line(f,[L(l)for l in cg.lines(m)if L(l).intersects(B(*f.b))],1.9 if m%100==0 else 1,'#35675b')
  if j<3:u+=p.street(f,minor=False)
  u+=stroke(x0,674,x0+826,674,red,3)
  a=app(z,np.c_[np.linspace(2.7,6.7,201),np.full(201,4.6)])if j<3 else e[110,10:-10]
  s+=f.border(u)+scale(f,500)+label(x0,234,n,29,ink,1)+box(x0,1111,826,280,snow)
  s+=path(points(np.c_[np.linspace(x0,x0+826,len(a)),1384-(a-300)*.29])+f'L{x0+826} 1384 H{x0}Z','#97b597',teal,3)+label(x0,1433,f'{min(a):.0f} to {max(a):.0f} m',24,ink)
 finish('pilot',w,h,s,'AWS Terrain Tiles z12. Shared scales and 300 m datum. The two pass roads retain the second survey levels.')
if __name__=='__main__':blocks()
