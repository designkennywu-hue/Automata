from crags63 import *
out=folder(64)
old=np.load(home/'levels-63.npz')['metres'].astype(float)
hills=[(-5.7,-5.5,17,8),(2,-5.5,9,9),(5.2,-5,7,9),(-3.1,-5.64,2,8),(-3.2,5,2,6),(.8,5,3,5),(5.55,5.15,7,7),(-5.76,5.72,16,6)]
def ground(p,pilot):
 base=np.load(cache/'bench63.npz')['street'];l=old[0]
 rock=np.maximum(0,l-base);new=l.copy()
 from scipy.ndimage import maximum_filter
 hi=maximum_filter(rock,19)
 # Wind-scoured spurs merging into the plain. Soften the low contours, retain the summits.
 broad=blur(rock,7);fine=blur(rock,2)
 soft=blur(rock,12)*.43+.42*broad+.15*fine
 a=np.clip((hi+rock-42)/230,0,.96)
 adj=(1-a)*(soft-rock)
 new+=np.where(adj>0,adj*.41,adj)
 # weather the lower contours in broad, irregular sweeps
 rng=np.random.default_rng(947)
 def weather():
  v=blur(rng.normal(size=rock.shape),8)
  return v/v.std()
 h1=weather();h2=weather()
 disp=np.clip((hi-rock)/45,.3,1)*np.minimum(1,rock/25+.1)
 d0=app(new,np.c_[(X+h1*.058*disp).ravel(),(Y+h2*.058*disp).ravel()]).reshape(X.shape)
 new+=np.clip((170-rock)/130,0,1)*.78*(d0-new)
 gully=[];spur=[]
 for j,(x,y,id,stream)in enumerate(hills[:3] if pilot else hills):
  c=np.array([x,y]);q=pt(nearest_points(P(c),p.st[id])[1])
  ts=np.linspace(0,1,142)
  ort=np.array([q[1]-y,x-q[0]]);ort/=np.linalg.norm(ort)
  pts=c+(q-c)*ts[:,None]+np.outer(np.sin(np.pi*ts),ort)*.082
  i=cKDTree(pts);d,t=i.query(np.c_[X.ravel(),Y.ravel()]);t=ts[t].reshape(X.shape);d=d.reshape(X.shape)
  # One outcrop terminates as a low cut, 6–9 m above the through bench.
  new+=np.maximum(0,11-new+base)*np.exp(-(d/.093)**2)*np.minimum(1,t*3)
  spur.append(dict(hill=j,street=id,point=q,trace=geo(L(pts))))
  for side in (-1,1):
   dst=pt(nearest_points(P(c),p.streams[stream])[1]);s0=p.streams[stream];dst=pt(s0.interpolate(max(.035,s0.project(P(dst))+side*.36)))
   normal=np.array([dst[1]-y,x-dst[0]]);normal/=np.linalg.norm(normal)
   start=c+normal*side*.228+(dst-c)*.064
   tr=start+(dst-start)*ts[:,None]+np.outer(.088*np.sin(ts*6)+.033*np.sin(ts*16),normal)*side*np.sin(ts[:,None]*np.pi)
   # Start the channel below any secondary knoll instead of crossing a divide.
   h0=app(new,tr)
   tr=tr[np.argmax(h0[:46]):]
   pts1=samp(L(tr),.01)
   tree=cKDTree(pts1);ix=np.where((X>tr[:,0].min()-.45)&(X<tr[:,0].max()+.45)&(Y>tr[:,1].min()-.45)&(Y<tr[:,1].max()+.45))
   dd,kk=tree.query(np.c_[X[ix],Y[ix]]);f=kk/(len(pts1)-1)
   # Rills cut farther into the steep slopes and broaden into grass swales.
   deepen=(.34*np.maximum(0,new[ix]-base[ix])+2.3)*np.minimum(1,f*10)
   new[ix]-=deepen*np.exp(-np.square(dd/(.078+.060*f)))
   gully.append(dict(hill=j,to=stream,line=geo(L(tr))))
 # Keep summits and fixed wet bed. Keep both towns out of rock cuts.
 weights=np.minimum(1,np.maximum(0,np.abs(Y)-1.55)*1.8)
 weights*=np.clip(edt(~mask([p.water,*[g.buffer(.02)for g in p.streams]]))*.17,0,1)
 weights*=np.clip((np.hypot(X-.36,Y-1.44)-1.06)*3,0,1)
 if pilot:weights*=np.clip((-Y-3.5)*1.6,0,1)
 # Retain the exact road grade. Taper only where a bench would have more than 15 m cover.
 dist=blur(edt(~mask([g.buffer(.018)for g in [*p.all,*p.rail]])),2.2)
 new-=blur(np.maximum(0,new-old[1]-13-np.maximum(0,dist-2.8)*10),1.6)
 new=np.minimum(new,old[1]+16.4+np.maximum(0,dist-2.6)*12)
 local=blur(new,4)
 blend=np.clip((.29-np.hypot(X-1.8,Y+5.29))/.138,0,1)
 for xx,yy in [(-3.94,-4.13),(4.12,3.28)]:
  blend=np.maximum(blend,np.clip((.285-np.hypot(X-xx,Y-yy))/.14,0,1))
 new+=blend*(local-new)
 new=l+(new-l)*weights
 for r in spur:r['cut']=float(app(new-old[1],[r['point']])[0])
 for r in gully:
  u=samp(G(r['line']),.01);z=app(new,u)
  d=np.linspace(0,G(r['line']).length,len(u));invert=np.minimum.accumulate(z+.8*d)-.8*d
  r.update(drop=float(z[0]-z[-1]),adverseM=float(np.maximum(0,np.diff(z)).sum()),depth=float((z-invert).max()),bed=np.c_[u,invert].round(6))
 return new,gully,spur
def compare(land,gully):
 w,h=3290,2680;s=page(w,'64    /    HILL FEET','Three ways down to the southern drains','Left to right    /    B63, softened shoulders and the Puli rim. Windows 2.8 km across. Contours every 15 m. Blue lines mark swales and watercourses.')
 p=init();xp,yp=xy('T',120.966,23.971)
 t=np.arange(-1.6,1.601,.02);u,v=np.meshgrid(t,t)
 for j,(x,y,_,_)in enumerate(hills[:3]):
  dem=elev('T',xp+5000+u*1000,yp+v*1000+(j-1)*1900,12)
  for k,a in enumerate([old[0],land,dem]):
   x0=39+k*1081;y0=247+j*784;f=Frame(x0,y0,1051,710,*((x,y)if k<2 else (0,0)),2.8);d=t if k==2 else axis
   cg=contourpy.contour_generator(x=d,y=d,z=a)
   b=p.land(f,True)if k<2 else box(x0,y0,1051,710,'#e3ebd6')
   for level in range(300,1600,15):b+=line(f,[L(l)for l in cg.lines(level)if L(l).intersects(B(*f.b))],1.9 if level%60==0 else 1,'#365b4c')
   if k<2:b+=p.street(f)
   if k==1:b+=line(f,[G(q['line'])for q in gully if q['hill']==j],3,'#2a7fa3')
   s+=label(x0,y0-13,['First heights','Current grade','Puli east'][k]+'    /    '+['West','Clay','East'][j],23,ink,1)+f.border(b)+scale(f,250)
 finish('feet',w,h,s,'Puli DEM z12. A drainage alignment shows intended fall to the stream. Any reverse grade needs a culvert or a separate invert.',out)
def run0(pilot):
 p=init();l,g,r=ground(p,pilot);a=old.copy();a[0]=l
 tests={}
 for n,b,*_,h in json.load(open(folder(63)/'hills.json'))['ranges']:
  x,y,u,v=b;idx=(X>=x)&(X<=u)&(Y>=y)&(Y<=v);tests[n]=[h,float(l[idx].max())]
 print(tests,[(round(q['drop']),round(q['adverseM']))for q in g],np.round([q['cut']for q in r],1))
 write(out/'gullies.json',dict(groups=tests,cuts=r,swales=g))
 if not pilot:np.savez_compressed(home/'levels-64.npz',metres=a.astype('float32'))
 compare(l,g)
if __name__=='__main__':run0(True)
