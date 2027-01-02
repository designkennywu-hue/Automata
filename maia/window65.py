from sight65 import *
p=mass();z=pickle.load(open(cache/'campus65','rb'));rows=z['shells']+z['special65'];v=vec([G(r['geometry']).__geo_interface__ for r in rows]);tree=sh.STRtree(v)
top=np.array([r['height']+r['base']for r in rows]);ts=sh.STRtree(p.all[:52]);tp=z['motorProfiles']['profiles']
def deck(l,eye,h):
 for i in ts.query(l,predicate='intersects'):
  g=p.all[i]
  for u in sh.get_coordinates(g.intersection(l)):
   elev=np.interp(g.project(P(u)),*np.array(tp[i]).T)
   if eye+(h-eye)*l.project(P(u))/l.length<elev+1.2:return False
 return True
def choose():
 c=[];angles=np.arange(-np.pi,np.pi,.00873);r=np.arange(.02,10,.022)
 for j,g in enumerate(p.st):
  if not p.units[9].intersects(g):continue
  near=samp(g,.14)
  for a in near:
   if not p.units[9].covers(P(a)):continue
   eye=float(app(p.lvl[1],[a])[0]+1.65)
   xx=a+np.stack([np.cos(angles),np.sin(angles)],1)[:,None,:]*r[None,:,None]
   y=app(p.lvl[0],xx.reshape(-1,2)).reshape(len(angles),-1);y[np.max(abs(xx),axis=2)>6.99]=0
   elev=(y-eye)/(1000*r);ix=elev.argmax(1)
   good=np.where((r[ix]>2)&(elev.max(1)>.032))[0]
   if not len(good):continue
   bset=xx[good,ix[good]];ls=sh.linestrings(np.stack([np.tile(a,(len(good),1)),bset],axis=1))
   x,lots=tree.query(ls,predicate='dwithin',distance=.0025);ds=sh.distance(P(a),v[lots]);blocked=top[lots]+.35>eye+(ds-.0025)*elev.max(1)[good[x]]*1000
   scores=np.bincount(x[blocked],minlength=len(good))
   for k in np.argsort(scores)[:10]:
    if scores[k]>30:break
    b=bset[k];h=float(y[good[k],ix[good[k]]]);l=ls[k];idx=lots[blocked&(x==k)]
    if any(idx>=len(z['shells']))or not deck(l,eye,h):continue
    pts=samp(l,.004);land=app(p.lvl[0],pts);margin=np.linspace(eye,h,len(pts))-land
    if min(margin)<-.08:continue
    if p.wall.boundary.intersects(l):continue
    c.append(dict(start=a,end=b,angle=float(np.degrees(np.arctan((h-eye)/l.length/1000))),street=j,blockedBy=idx,eye=eye,top=h,ground=min(margin)))
    break
  if len(c)>110:break
 write(out/'windows.json',sorted(c,key=lambda e:len(e['blockedBy'])))
if __name__=='__main__':choose()
