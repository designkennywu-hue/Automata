"""B63b. Pilot at the two high farms. The first surface is archived for rejection tests."""
from levels63 import *
from local63 import observed,osm
oldDir=cache/'first63'
prior=np.load(oldDir/'levels-63.npz')['metres']
def bench(p):
 # Broad saddle between the mill stream and east weir. Low pass troughs at
 # both rail approaches. Neither field nor settlement polygons influence elevation.
 levels,tie=river(p);wet=mask([p.water]+[l.buffer(.018 if i else .078)for i,l in enumerate(p.streams)])
 dist=edt(~wet)*.02;stage=prior[3].astype(float)
 def high(x,y,rx,ry,b=0):return np.exp(-((X-x+b*(Y-y))/rx)**2-((Y-y)/ry)**2)
 plain=311.5+1.6*X+4.0*np.hypot(.14,Y)
 flex=blur(np.maximum(0,rim(X,Y)-312-2.65*X-5*abs(Y)),14)
 core=plain+flex*.49
 core=np.minimum(core,np.where(dist<.09,stage+7+dist*24,999))
 # Broad valleys for the through railway, no raised rail baked into the land.
 D=blur(edt(~mask([g.buffer(.023)for g in p.rail]))*.02,5)
 core=np.minimum(core,plain+4+28*D)
 surface=blur(limit(core,.041),5.4)
 surface=blur(-limit(-np.maximum(surface,np.where(dist<.076,stage+6.7,0)),.041),2)
 from crags63 import crease
 along=edt(~mask([g.buffer(.018)for g in [*p.all,*p.rail]]))*.02
 ground=crease(p,surface,surface)
 # The northern streets climb with the long low continuation. The crest follows the orchard.
 spine=np.interp(Y,[.79,.94,1.09,1.34,1.9,2.42,2.8],[.34,.307,.31,.35,.48,.40,.21])
 centre=np.interp(Y,[.55,.83,1.084,1.27,1.86,2.4,2.95,3.25],[281,325,339.5,339.7,345,352,365,334])
 low=centre-42*np.hypot(X-spine,.052)
 adj=np.maximum(0,blur(-limit(-low,.044),1.35)-surface)
 ground+=adj;surface+=adj
 # North sandstone back. A stepped east scarp faces the toll bridge.
 xx=X-np.interp(Y,[.56,.69,.76,.79,.85,.94,1.04,1.12],[.32,.342,.332,.34,.326,.307,.302,.315])
 top=np.interp(Y,[.56,.62,.69,.73,.76,.78,.80,.86,.99,1.04,1.115,1.23],[300,327,357,378,395,402.9,402.9,390,362,351,336,315])
 east=np.interp(xx,[.0,.02,.048,.055,.09,.14,.38],[0,3,27,47,62,104,205])
 west=np.interp(-xx,[.01,.04,.08,.14,.22,.35],[0,5,23,57,98,194])
 rock=np.maximum(0,top-east-west-ground)
 back=blur(np.maximum(0,rock),.46)
 back*=np.maximum(np.clip((Y-.88)/.10,0,1),np.minimum(1,np.maximum(0,along*1000-5)/62))
 back=np.where((Y>.54)&(Y<1.24),back,0)
 ground+=back*((402.9-app(ground,[[.34,.79]])[0])/app(back,[[.34,.79]])[0])
 # Water is fixed with a low grassy bank and defined wet channel, no sink at villages.
 shore=np.minimum(1,dist/.10);ground=ground*shore+(stage+20*dist)*(1-shore)
 pit0=mask([p.pit]);ground-=np.minimum(edt(pit0)*1.35,13)
 return ground,surface
def realSlope():
 d=observed()['T6'];t=np.arange(-1100,1101,20);x,y=xy('T',*d['pos']);u,v=np.meshgrid(t,t);z=elev('T',x+u,y+v,12);s=np.hypot(*np.gradient(z,20))*100
 items=[]
 for j,(id,k,tags,g)in enumerate(d['features']):
  if k!='field' or g.area<.0003:continue
  pts=samp(g.minimum_rotated_rectangle.exterior,.02)
  pts=np.vstack([pt(g.representative_point()),pts])
  slope=map_coordinates(s,pts.T[::-1]*50+55,order=1)
  items.append([id,g.area,np.median(slope)])
 return d,z,items
def pilot():
 p=init();land,road=bench(p);d,e,items=realSlope()
 np.savez_compressed(cache/'bench63',land=land,street=road)
 w,h=3040,1760;s=page(w,'63b    /    FIRST STUDY','Two farmsteads on one shoulder','2 km per map. The dashed section follows the north road in Maia and a northward line at Puli. The sections have identical vertical scales.')
 x0,y0=1.85,4.96
 l=p.net['avenue'][3];d0=l.project(P(x0,y0))
 u=sh.get_coordinates(sh.line_interpolate_point(l,np.linspace(d0+1,d0-1,251)))
 if u[0,1]>u[-1,1]:u=u[::-1]
 heights=[app(g,u) for g in [prior[0],land]]+[e[5:-5,55]]
 for j,title in enumerate(['First heights','Shared saddle','Puli north    /    T6']):
  x=44+993*j;f=Frame(x,259,964,962,*((x0,y0)if j<2 else(0,0)),2)
  z=p.land(f,True)+p.street(f)if j<2 else osm(f,d)
  G0=[prior[0],land,e][j]
  v0=axis if j<2 else np.linspace(-1.10,1.10,len(e))
  cg=contourpy.contour_generator(x=v0,y=v0,z=G0)
  for level in range(300,700,10):
   z+=f.geom([L(a0)for a0 in cg.lines(level)if B(*f.b).intersects(L(a0))],'none','#8e563c',1.4)
  z+=f.geom(L(u)if j<2 else L([(0,-1),(0,1)]),'none','#bd3232',5,'stroke-dasharray="12 9"')
  if j<2:
   for k in (87,88):z+=badge(*f.pos(*pt(p.units[k].centroid)),k-75,19)
  s+=label(x,236,title,29,ink,1)+f.border(z)+scale(f)
  a0=heights[j];q=1572-(a0-np.floor(a0.min()/10)*10)*2.65
  s+=box(x,1250,964,340,snow)+path(points(np.c_[np.linspace(x,x+964,len(q)),q])+f'L{x+964} 1590 H{x}Z','#afc6a0',teal,2)
  s+=label(x,1640,f'{min(a0):.1f}–{max(a0):.1f} m    /    10 m contours',23,mut)
 finish('shoulder',w,h,s,'Same scale for each. Agriculture and villages have no role in the new terrain function. AWS Terrain Tiles z12 for the Puli profile.')
 print([q3(h) for h in heights],q3([u[2]for u in items]),flush=True)
if __name__=='__main__':pilot()
