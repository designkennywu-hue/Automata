from shoulder63 import *
def spur():
 p=init();a=np.load(home/'levels-63.npz')['metres']
 x,y=xy('D',11.076,49.4576);d=observed()['D1'];dx,dy=(np.array([x,y])-xy('D',*d['pos']))/1000
 t=np.linspace(-.65,.65,131);u,v=np.meshgrid(t,t)
 dem=elev('D',x+u*1000,y+v*1000,12)
 king=np.array([.34,.79]);r=pt(p.bridge.centroid)-king;r/=np.linalg.norm(r)
 dist=np.linspace(-.5,.5,301);lines=[king-dist[:,None]*r,king+np.c_[np.interp(dist,[-.5,0,.21,.5],[.04,0,-.039,.005]),dist]]
 n=[np.c_[dist*0,dist],np.c_[dist,dist*0+.06]]
 sight=samp(L([p.bridge.centroid,king]),.002);clear=np.linspace(app(a[1],sight[:1])[0]+1.65,423.9,len(sight))-app(a[0],sight)
 w,h=3170,2190;s=page(w,'63b    /    SPUR','From the bridge to the orchard saddle','One kilometre per map. Contours every 5 m. The red cut approaches the face. The green follows the back. North is up. All sections use one scale.')
 for j,title in enumerate(['First survey    /    isolated dome','Third survey    /    rock and orchard','Kaiserburg    /    Nuremberg']):
  x0=46+j*1032;f=Frame(x0,260,999,999,*([.34,.79]if j<2 else [dx,dy]),1)
  land=[prior[0],a[0],dem][j];axis0=t if j==2 else axis
  b=p.land(f,True)+p.street(f)if j<2 else osm(f,d)
  cg=contourpy.contour_generator(x=axis0+(dx if j==2 else 0),y=axis0+(dy if j==2 else 0),z=land)
  for h0 in range(290,415,5):
   b+=line(f,[L(l)for l in cg.lines(h0)if L(l).intersects(B(*f.b))],1.4,'#836647')
  for k,c in enumerate([red,teal]):
   b+=line(f,L(lines[k]if j<2 else n[k]+[dx,dy]),5,c)
   heights=app(land,lines[k])if j<2 else map_coordinates(land,(n[k].T[::-1]+.65)*100,order=1)
   low=1612+345*k;y0=low-(heights-285)*2.12
   s+=label(x0,low-279,('A    /    Face'if k==0 else 'B    /    Back')+f'      {min(heights):.1f} to {max(heights):.1f} m',25,c,1)+box(x0,low-260,999,260,snow)
   s+=path(points(np.c_[np.linspace(x0,x0+999,len(y0)),y0])+f'L{x0+999} {low}H{x0}Z','#bfceb0',c,3)
   if k==0 and j==1:s+=stroke(x0,low-(315-285)*2.12,x0+499,low-(423.9-285)*2.12,ink,2,'stroke-dasharray="9 5"')
  s+=label(x0,233,title,30,ink,1)+f.border(b)+scale(f)
 s+=label(48,2041,f'Bridge eye to keep roof    /    least bare-ground clearance {clear.min():.1f} m.    The orchard drops north to Collector 23.    Nuremberg’s rock runs west to east.',28,ink,1)
 finish('spur',w,h,s,'285 m datum. AWS Terrain Tiles z12 smooths the sandstone face. Buildings and trees come later. The sight ray starts at eye height on the bridge.')
 write(out/'ridge.json',dict(rays=np.c_[sight,clear],minClear=clear.min(),profiles=[np.c_[l,app(a[0],l)]for l in lines],real=dem))
 print('clear',clear.min(),'axis',app(a[0],lines[1][150:260:12]),'stair',app(a[0],samp(p.paths[9],.02)))
def spine():
 from crags63 import prev
 p=init();a=np.load(home/'levels-63.npz')['metres'];y=np.linspace(.56,3.33,700)
 x=np.interp(y,[.56,.79,.94,1.09,1.34,1.9,2.42,2.8,3.33],[.39,.34,.307,.31,.35,.48,.4,.21,.33]);u=np.c_[x,y]
 w,h=2990,1520;s=page(w,'63c    /    THE BACK','The fort at the end of the Mill divide','Looking east. North is to the right. The dark strip is the street network crossing the low continuation. The red line is the second survey.')
 f=Frame(52,228,2880,572,1.945,-.35,2.77)
 from shapely.affinity import rotate
 b=box(52,228,2880,572,'#eeecdf')+line(f,[rotate(g,-90,(0,0))for g in pick(p.st,Frame(0,0,10,35,.35,1.94,1))],3,ink)
 cg=contourpy.contour_generator(x=axis,y=axis,z=a[0])
 for m in range(320,535,5):b+=line(f,[rotate(L(l),-90,(0,0))for l in cg.lines(m)if L(l).intersects(B(0,.55,.8,3.35))],1.75,'#819661')
 b+=line(f,L(np.c_[y,-x]),6,red);s+=f.border(b)+scale(f)
 xx=np.linspace(52,2932,len(y));H=app(a[0],u);s+=path(points(np.c_[xx,1350-2.43*(H-300)])+'L2932 1350 H52Z','#a5c09c',teal,3)+path(points(np.c_[xx,1350-2.43*(app(prev[0],u)-300)]),'none',red,3)
 for n,yy in [('Fort',.79),('Collector 23',1.11),('Houses',1.53),('North climb',2.29),('Mill divide',3.2)]:
  i=np.argmin(abs(y-yy));s+=label(xx[i],1401,n+f'   {H[i]:.0f} m',25,ink,1,'middle')
 finish('spine',w,h,s,'Profile follows the red axis. First 320 m of back fall about 65 m. Low street levels rise gently again to the north. Contours every 5 m.')
if __name__=='__main__':spur();spine()
