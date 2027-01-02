"""Choose each patch: whole street blocks round a centre, ringed by streets that stay."""
import json,gzip,numpy as np,shapely as sh
from shapely.geometry import shape,Polygon
from shapely.ops import polygonize,unary_union
HALF=dict(avenue=12.6,collector=9.9,local=5.6,lane=2.3,motor=14,ramp=8)
p=json.load(gzip.open('maia/plan-79.json.gz'));m=lambda g:sh.transform(shape(g),lambda q:q*1000)
net=[(k,m(g))for k in('avenue','collector','local','lane')for g in p['network'][k]]
rows=p['shells']+p['special65'];F=np.array([m(r['geometry'])for r in rows]);C=sh.centroid(F);special=np.array(['name'in r for r in rows])
M=np.load('maia/ground-79.npz')['metres'].astype(float)
def choose(c,rad):
 o=sh.Point(c);near=[(k,g)for k,g in net if g.distance(o)<rad*2.2];big=unary_union([g for k,g in near if k in('avenue','collector')])
 sup=[q for q in polygonize(big)];home=next(q for q in sup if q.contains(o))
 faces=[q for q in polygonize(unary_union([g for k,g in near if k!='lane']))if home.buffer(1).contains(q)and q.centroid.distance(o)<rad]
 bad=F[special];faces=[q for q in faces if not any(b.intersects(q)for b in bad if b.distance(o)<2*rad)]
 U=unary_union([q.buffer(.5)for q in faces]).buffer(-.5);U=max(sh.get_parts(U),key=lambda q:q.area);U=Polygon(U.exterior)
 # open off thin arms
 V=U.buffer(-45).buffer(45.5).intersection(U);V=max(sh.get_parts(V),key=lambda q:q.area)
 keep=[q for q in faces if q.intersection(V).area>.6*q.area];U=unary_union([q.buffer(.5)for q in keep]).buffer(-.5);U=Polygon(max(sh.get_parts(U),key=lambda q:q.area).exterior)
 inner=U.buffer(-1.5);stay=unary_union([sh.difference(g,inner).buffer(HALF[k],cap_style='flat')for k,g in near])
 P=U.difference(unary_union([sh.difference(g,inner).buffer(HALF[k])for k,g in near if g.distance(U.exterior)<30])).simplify(.3);P=max(sh.get_parts(P),key=lambda q:q.area);P=Polygon(P.exterior)
 out=[(k,g)for k,g in near if k!='lane'and g.intersects(U.exterior)]
 mouths=[]
 for k,g in near:
  w=g.difference(U.buffer(1))
  for e in sh.get_parts(w):
   if e.length<25 or e.geom_type!='LineString':continue
   for a in(e.coords[0],e.coords[-1]):
    if sh.Point(a).distance(U.exterior)<3:mouths.append((k,tuple(np.round(a,1))))
 gone=np.flatnonzero(sh.contains(U,C));return U,P,gone,mouths
SPOTS={'North Steps':((1300,2330),300),'Lantern Market':((1060,-1030),270)}
if __name__=='__main__':
 from PIL import Image,ImageDraw
 im=Image.new('RGB',(1800,900),'white');d=ImageDraw.Draw(im)
 for n,(nm,(c,rad))in enumerate(SPOTS.items()):
  U,P,gone,mo=choose(c,rad);x0,y0,x1,y1=P.bounds;ring=sh.get_coordinates(sh.segmentize(P.exterior,10));g=lambda q:M[0][tuple(np.rint((q[:,::-1]/1000+8.05)/.023).astype(int).T)]
  print(nm,'ha',round(P.area/1e4,1),'size',round(x1-x0),round(y1-y0),'removed',len(gone),'of them special',special[gone].sum(),'ring height',g(ring).min().round(1),g(ring).max().round(1),'mouths',len(mo))
  s=880/1000;t=lambda q:[((x-c[0])*s+450+n*900,450-(y-c[1])*s)for x,y in np.asarray(q)]
  for f in F:
   if f.distance(sh.Point(c))<520:d.polygon(t(f.exterior.coords if f.geom_type=='Polygon'else sh.get_parts(f)[0].exterior.coords),fill='#ddd')
  for k,l in net:
   if l.distance(sh.Point(c))<520:
    for q in sh.get_parts(l):d.line(t(q.coords),fill={'avenue':'#c33','collector':'#e80','local':'#666','lane':'#aaa'}[k],width=2)
  d.line(t(P.exterior.coords),fill='#08c',width=4)
  for k,a in mo:x,y=t([a])[0];d.ellipse((x-5,y-5,x+5,y+5),fill='#080')
 im.save('maia/preview80/patch.png')
