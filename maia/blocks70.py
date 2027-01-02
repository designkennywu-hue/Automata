"""Complete the blocks on the frozen land, then take a fresh frontage survey."""
from seam70 import *
def blocks():
 v,e,n=load70('clean');q=dict(r)
 # Survey new public entries before computing any road or parcel reservations.
 # Connect to the site line, on the side already served by a public road.
 for name,g in sites.items():
  net=sh.MultiLineString([l for c,l in surf(v)])
  if g.distance(net)<.00005:continue
  G=census.graph(surf(v))
  nodes=sh.STRtree([census.pt(k)for k in G])
  opts=[]
  for d in np.arange(0,g.exterior.length,.004):
   p=g.exterior.interpolate(d);x=nearest_points(p,net)[1];l=L([x,p])
   if not .012<l.length<.077 or l.intersection(prohibit).length>.00001:continue
   if x.distance(nodes.geometries[nodes.nearest(x)])<.014:continue
   opts.append((l.length+.22*p.distance(g.centroid),l))
  l=min(opts,key=lambda t:t[0])[1]
  v['lane'].append(l);e[key(P(l.coords[-1]))]=name+' entrance';n.append((name+' access','lane',l))
  print(name,sh.to_wkt(l,rounding_precision=4))
 splitroads(v,[(census.pt(k),t)for k,t in e.items()])
 assert report(v,e)['unassigned']==0
 n=[(t,c,min(v[c],key=lambda k:k.hausdorff_distance(g))) for t,c,g in n]
 farms=sh.STRtree(r['farm'])
 cm=sum(g.intersection(b).length for c,g in surf(v)for b in farms.geometries[farms.query(g)])*1e5
 print('surface length on fields in cm',cm)
 assert cm<1
 triangle=next(h for h in rings(v)if h.area<.00035 and W.contains(h.representative_point()))
 q['reserves']={name:polygon(t)for name,t in squares}
 q['reserves']['Station traffic island']=triangle
 # Separate pavement and hardstanding from illustrative building parcels.
 grounds70=join([*q['reserves'].values(),pit,tracks,water,freeway,park])
 limits=q['built'].difference(grounds70)
 q['reservation'],q['blocks'],q['titles'],q['rear']=frontages(dict(q,built=limits),v)
 hp=stationLinks(v)
 save70('plan',(v,e,n,hp,q))
 print('blocks',len(q['blocks']),'titles',len(q['titles']),'unassigned backs',len(q['rear']))
if __name__=='__main__':blocks()
