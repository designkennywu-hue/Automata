"""Reach of surface streets only. All rounds and OSM use the same fixed 10 m lattice."""
from rows69 import *
from plan69 import windows69
def cover(R):
 tree=sh.STRtree([g for c in census.ranks[2:]for g in R[c]])
 def measure(g):
  if g.area<.0001:return None
  x,y,X,Y=np.array(g.bounds)*100
  lines=tree.geometries[tree.query(g)]
  km=sum(sh.length(sh.intersection(lines,g)))
  xs=np.arange(np.floor(x)+.5,X)/100
  ys=np.arange(np.floor(y)+.5,Y)/100
  sh.prepare(g)
  j,i=np.nonzero(sh.contains_xy(g,xs[None,:],ys[:,None]))
  pts=sh.points(xs[i],ys[j])
  live=len(np.unique(tree.query(pts,predicate='dwithin',distance=.06)[0]))
  return dict(area=round(g.area,4),length=round(float(km),3),density=round(float(km/g.area),2),samples=len(i),beyond60=round((1-live/max(len(i),1))*100,2))
 return measure
def band(R,r):
 m=cover(R);result={}
 for name,g in [('Dense',r['dense']),('Suburb',r['sub']),('Village',r['rural']),('Built',r['built']),*zip(names69,r['ds']),*[(f'Arm {i+1}',g)for i,g in enumerate(r['es'])]]:
  result[name]=m(g)
 result['Dense less major sites']=m(r['dense'].difference(join(list(sites.values()))))
 for name,_,x,y,_ in windows69:result[name+' square']=m(r['built'].intersection(B(x-1,y-1,x+1,y+1)))
 return result
def samples2():
 a=census.realdata();osm={}
 for n,k,x,y,*_ in census.places:
  ox,oy=census.xy(k,x,y)
  atlas=census.Atlas(k);land=[]
  for layer in ['built','site']:
   if not (cache/(k+'-'+layer+'.pkl')).exists():continue
   _,tags,gs=atlas.read(layer,census.rect(ox,oy,1000),True)
   land.extend([g for t,g in zip(tags,gs) if t.get('landuse')in ('residential','commercial','industrial','retail') and g.area>0])
  g=sh.transform(join(sh.make_valid(land)),lambda v:(v-[ox,oy])/1000)
  osm[n]=cover(a[n])(g)
  print(n,osm[n],flush=True)
 return osm
def chain(R):
 q=rows(R)
 large=sum(t['count'] for t in q if t['count']>=8)
 return dict(rows=len(q),cells=sum(t['count']for t in q),large=large,longest=q[0]['count'],worst=q[:3])
def run():
 (A,_,_,_),p=first69();R=through69()[0];r=land69()
 z={}
 for n,v,land in [('first',A,p),('revision',R,r)]:
  z[n]=dict(reach=band(v,land),boxes=chain(v))
  print(n,list(z[n]['boxes'].items())[:4],flush=True)
  print([(k,t['density'],t['beyond60'])for k,t in list(z[n]['reach'].items())[:24]if t],flush=True)
 z['real']=samples2()
 z['trees']=change(b68['wood'],r['wood'])
 (out/'second.json').write_text(json.dumps(z,indent=2,default=float)+'\n')
if __name__=='__main__':run()
