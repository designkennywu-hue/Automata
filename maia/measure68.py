"""Contemporaneous B68 controls, without the B62 block-reporting grid."""
from show62 import *
from index import layer
import survey
out=shots.parent/'B68';out.mkdir(exist_ok=True)
areas['P']=(11.48,49.72,11.61,49.81,32632)
examples={17:('D',11.0754,49.4147,'Gartenstadt'),19:('D',11.11015,49.471,'Nordostbahnhof')}
def get_peg():
 import index
 if not (cache/'P.ok').exists():
  survey.regions['oberfranken']='P'
  # Only add this extract in memory. The B60 layer register remains unchanged.
  survey.samples['P']=[('Pegnitz',11.54,49.756)]
  sys.argv=['survey','oberfranken'];survey.fetch();index.generate('P')
 a=Atlas('P')
 for k in ['street','main','roof']:
  ids,t,g=a.read(k,rect(*xy('P',11.54,49.756),4000))
  for n,l in zip(t,g):
   if n.get('name')=='Fuchshofstraße' or 'Neuapostolische' in n.get('name',''):print(n.get('name'),ll('P',*l.centroid.coords[0]),l.length)
if __name__=='__main__':get_peg()


examples[15]=('P',11.54274,49.7525,'Fuchshofstraße')
def source(key,span=1.6):
 k,x,y,n=examples[key];c=np.array(xy(k,x,y));a=Atlas(k)
 def read(h,cond=lambda t:True):
  _,t,g=a.read(h,rect(*c,span*500),True)
  return sh.transform(g[np.array([cond(m)for m in t],dtype=bool)],lambda ar:(ar-c)/1000)
 return dict(road=read('main'),local=read('street'),paths=read('path',lambda t:t['highway'] in ('service','footway','path')),water=read('water'),rail=read('rail',lambda t:t.get('railway')!='subway'),field=read('field'),flow=read('flow'),roof=read('roof'),wood=read('green'))
def control(k):
 x,y,n=refs62[k];c=np.array(xy(k,x,y));a=Atlas(k)
 def read(h,cond=lambda t:True):
  _,t,g=a.read(h,rect(*c,6000),True)
  return sh.transform(g[np.array([cond(m)for m in t],dtype=bool)],lambda ar:(ar-c)/1000)
 m=read('site',lambda t:t.get('landuse')in ['commercial','retail','industrial','education'] or t.get('amenity') in ['school','hospital','prison','university'])
 span=join(sh.buffer(read('built'),0))
 wood=join(sh.buffer(read('green',lambda t:t.get('natural')=='wood' or t.get('landuse')=='forest'),0))
 return dict(wood=wood,built=sealed(join([span,*sh.buffer(m,0)])),field=read('field'),**{k1:neighbourhoods(k)[k1] for k1 in ('water','road','flow','street','rail','highway')})
def step_test(shape,b=frame,tolerance=12):
 # Two consecutive opposite quarter turns joined by a short tread. Exclude artificial window edges.
 length=0;steps=[];right=0
 for a in pieces(shape.simplify(.004)):
  for t in [a.exterior,*a.interiors]:
   v=np.array(t.coords);d=np.diff(v,axis=0);h=np.linalg.norm(d,axis=1);d/=np.maximum(h[:,None],1e-10)
   good=sh.distance(sh.points((v[1:]+v[:-1])/2),b.boundary)>.0001
   before=np.roll(d,1,axis=0)
   turn=np.degrees(np.arctan2(d[:,1]*before[:,0]-d[:,0]*before[:,1],(d*before).sum(1)))
   leg=good&(h>=.010);corner=leg&np.roll(leg,1)&(abs(abs(turn)-90)<=tolerance)
   step=corner&np.roll(corner,-1)&(turn*np.roll(turn,-1)<0)&(h<=.18)
   step=step&(np.roll(step,1)|np.roll(step,-1))
   steps+=list(zip(v[:-1][step],v[1:][step]));right+=int(corner.sum());length+=h[good].sum()
 return dict(pct=round(100*sum(math.dist(a,b) for a,b in steps)/length,3),km=round(length,3),corners=right,steps=len(steps),per_km=round(len(steps)/length,3),locations=np.array(steps).round(5).tolist())
def fray(shape,b=frame):
 # Within a 200 m run, compare ten 20 m chords against travel distance along the boundary.
 a=[];coords=[]
 for g in pieces(shape):
  for r in [g.exterior,*g.interiors]:
   if r.length<.2:continue
   d=np.arange(0,r.length+.00000001,.02)
   pts=sh.get_coordinates(sh.line_interpolate_point(r,d))
   ok=sh.distance(sh.points(pts),b.boundary)>.0001
   for j in range(0,len(pts)-10,10):
    if not ok[j:j+11].all():continue
    arc=np.linalg.norm(np.diff(pts[j:j+11],axis=0),axis=1).sum()
    a.append(max(0,100*(1-arc/.2)));coords.append(pts[j+5].tolist())
 a=np.array(a)
 return dict(n=len(a),calm=round(100*np.mean(a<.25),2),torn=round(100*np.mean(a>2.5),2),p10_50_90=np.percentile(a,[10,50,90]).round(3).tolist(),CV=round(a.std()/np.mean(a),3),samples=np.c_[coords,a].round(5).tolist())
def stats(r):
 a=step_test(r['built']);f=fray(r['wood'])
 print({k:v for k,v in a.items()if k!='locations'},{k:v for k,v in f.items()if k!='samples'},flush=True)
 return dict(stairs=a,forest=f)
def measures(r):
 street=pieces([*r['local'],*r['road']],1)
 a=sh.get_parts(sh.polygonize(sh.get_parts(sh.node(sh.MultiLineString(street.tolist())))))
 sizes=sh.area(a);sizes=sizes[(sizes>.0005)&(sizes<.08)]
 return dict(km=round(sh.length(street).sum(),2),blocks=quant(sizes*1e6))
def runbase():
 d={k:stats(r)for k,r in [('B62',finalmap()),('I',control('I')),('D',control('D'))]}
 for k,v in examples.items():
  print(k,v,measures(source(k)))
 for k in ['dense','sub','rural']:
  x=step_test(finalmap()[k]);print(k,x['steps'],x['per_km'])
 (out/'baseline.json').write_text(json.dumps(d,indent=1))
if __name__=='__main__':runbase()
