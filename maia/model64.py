from before64 import *
def examine():
 rows=[];data=[]
 for k,way,typ in [('J3',182576908,'rail'),('T1',442234249,'rail'),('S1',218864491,'avenue'),('J3',44293625,'avenue'),('T1',271956489,'avenue')]:
  d=observed()[k];x,y=d['pos'];g=next(g for i,k0,t,g in d['features']if i==way)
  b=rect(*xy(k[0],x,y),2200);a=Atlas(k[0]);origin=xy(k[0],x,y)
  cars=[];foot=[]
  for layer in ['main','street','path']:
   ii,tt,ll=a.read(layer,b,True)
   for i,t,h in zip(ii,tt,sh.transform(ll,lambda v:(v-origin)/1000)):
    if not h.intersects(g)or (typ=='avenue' and t.get('footway')!='crossing'):continue
    if layer=='path'and t.get('highway')in ['steps','footway','path','pedestrian','cycleway'] :v=foot
    elif layer!='path' and t.get('highway')not in ['construction','proposed']:v=cars
    else:continue
    for s in sh.get_coordinates(h.intersection(g)):v.append(g.project(P(s))*1000)
  def joints(v):return [round(np.mean(t),1)for t in np.split(sorted(v),np.where(np.diff(sorted(v))>12)[0]+1) if len(t)]
  drive=joints(cars);walk0=joints(foot)
  print(k,way,typ,g.length,drive,walk0)
  data.append(dict(site=k,way=way,axis=geo(g),span=g.length,drive=drive,foot=walk0))
  rows.append((d['name'],f'[OSM way {way}](https://www.openstreetmap.org/way/{way})',f'{1000*g.length:.0f} m, {len(drive)} road and {len(walk0)} mapped path crossings, merging parts within 12 m.',typ,'Set spacing from measured gaps. Mapped intersections do not establish legal access.'))
 write(out/'cross-sources.json',data);refs('B64 · Crossing intervals',rows)
if __name__=='__main__':examine()
