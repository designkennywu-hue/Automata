"""Combine the street survey, topographic records and new frontage/commons survey."""
from plots63 import *
from shapely.affinity import rotate
def flat(g):return sh.get_parts(sh.get_parts(g))
def reserve(p):
 # B68 holds the names of earlier claims. Cut them anew against current occupations.
 b=json.load(gzip.open(home/'branch-lines-68.json.gz'))
 q=b['openGround'];plan=[];leases=[]
 used=uni([p.wood,p.water,p.scrub,p.built,p.park,p.pit,p.reservation,*p.farm,*[l.buffer(.014)for l in p.rail],*[h.buffer(.010)for h in np.r_[p.net['motor'],p.net['ramp']]],*[h.buffer(.002)for h in p.paths]])
 free=sh.difference(p.bounds,used,grid_size=1e-6).buffer(0)
 tree=sh.STRtree(poly(free));sp=next(G(g)for n,_,g in p.z['named']if n=='Hill station')
 def take(n,k,why,g):
  v=tree.query(g,predicate='intersects')
  if not len(v):return
  h=sh.intersection(uni(tree.geometries[v]),g,grid_size=1e-6).buffer(0)
  if h.area>.000015:plan.append([n,k,why,h])
 for u in q:
  if u['use'] in ['Farm','Old pit'] or u['name']=='Glasshouse green':continue
  take(u['name'],u['use'],u['why'],G(u['geometry']).buffer(0))
 print('open',len(plan),'free',free.area,'claimed',sum(g.area for n,k,w,g in plan),flush=True)
 scope=sp.buffer(.078).intersection(free);out0=[]
 def add(n,k,t,g):
  if g.area>1e-6:out0.append(dict(name=n,use=k,reason=t,geometry=geo(g),ha=round(100*g.area,5)))
 add('Hill station wash','Rail garden','Keep the street above a terraced rain garden on the station approach.',scope)
 previous=0
 for n,k,t,g in plan:
  g=g.difference(scope)
  if k=='Pump basin':
   parts=sorted(poly(g,200),key=lambda v:-v.area)
   # South settling cells have a planted shelf, north side stays as overflow meadow.
   for i,m in enumerate(parts):
    if m.centroid.y>0 or m.area<.006:
     add(f'Flood lawn {i+1}','Overflow meadow','Normally dry, receives high water above the southern cells.',m);continue
    a=m.buffer(-.026,join_style='bevel').buffer(.009)
    b=a.buffer(.008).intersection(m)
    add(f'Cell {i+1}','Basin water','Storm storage behind a pump sill. Operating 305 m, high stage 306 m.',a)
    add(f'Sedge {i+1}','Wet shelf','Eight metre wet margin catches silt at 306 m.',b.difference(a))
    add(f'Bank {i+1}','Pump embankment','Maintenance walk on retained crest at 309 m.',m.difference(b))
  elif k=='Garden plots':
   previous+=g.area
   for j,m in enumerate(sorted(poly(g,30),key=lambda v:-v.area)):
    x,y=pt(m.representative_point());id=int(p.dtree.nearest(P(x,y)));district=p.names[id]
    # Retain groups only where they can take a bank of real garden sizes.
    reach=m.distance(p.st[p.stree.nearest(m)])
    cause='Next to the lane serving '+district+'. Shared taps and access on the long side.'
    if reach<.042 and m.area>.0013 and m.area<.09:
     a0=sh.get_coordinates(m.minimum_rotated_rectangle);d=np.diff(a0,axis=0);ax=d[np.argmax(np.linalg.norm(d,axis=1))];theta=np.rad2deg(np.arctan2(ax[1],ax[0]))
     a=rotate(m,-theta,origin=(x,y));xx,yy,X,Y=a.bounds
     r,s=np.meshgrid(np.arange(xx,X,.016),np.arange(yy,Y,.028))
     b=sh.intersection(a,sh.box(r.ravel(),s.ravel(),r.ravel()+.0155,s.ravel()+.025))
     hits=[rotate(l,theta,origin=(x,y))for l in poly(sh.get_parts(b),225) if l.area<=.0004]
     if hits:
      leases.extend(hits);add(f'{district} allotments {n} {j+1}',k,cause,m);continue
    choices=[('Retained headland','Service yard','Room for turns opposite the last delivery gate.'),('Wood pasture','Pasture','Open grazing keeps stock clear of the woodland margin.'),('Rail verge','Service yard','Keep the rail approach clear for maintenance.'),('Flood pasture','River park','Keep the floodway free for high water.'),('Fruit nursery','Orchard','Deep back land beyond the last residential frontage.')]
    num=3 if m.distance(p.water)<.07 else 2 if min(sh.distance(p.rail,m))<.10 else 1 if m.distance(p.wood)<.07 else 0 if reach<.024 and m.area<.006 else 4
    a1,a2,a3=choices[num];add(f'{district} · {a1} {n} {j+1}',a2,a3,m)
  else:add(n,k,t,g)
 others=free.difference(uni([G(v['geometry'])for v in out0])).buffer(0)
 for j,h in enumerate(sorted(poly(others,100),key=lambda v:-v.area)):
  x=h.representative_point();d=p.names[p.dtree.nearest(x)]
  if h.distance(p.water)<.006:k,t='Bank grass','High water easement on the tributary bank.'
  elif h.distance(p.wood)<.01:k,t='Coppice edge','Maintain a light strip against timber.'
  elif h.distance(p.reservation)<.01:k,t='Road verge','Drainage and sight distance at a street edge.'
  else:k,t='Hay meadow','Retain unbuilt forage between the holdings.'
  add(f'{d} · {k} {j+1}',k,t,h)
 print('garden area',previous*100,len(leases),q3(sh.area(leases)*1e6),flush=True)
 return out0,pack(leases),previous*100
def paddock(p):
 import networkx as nx
 net=nx.Graph()
 links=sh.get_parts(sh.union_all(p.st,grid_size=.000001))
 key=lambda a:tuple(np.round(np.array(a)*1e6).astype(int).tolist())
 for l in links:net.add_edge(key(l.coords[0]),key(l.coords[-1]))
 rows=[]
 for k in p.stree.query(P(.60,-2.26).buffer(.196),predicate='intersects'):
  if p.kinds[k]!='lane':continue
  g=p.st[k];t=[key(g.coords[i])for i in (0,-1)];deg=[net.degree(n) if n in net else 0 for n in t]
  rows.append(dict(street=int(k),endpoints=t,degrees=deg,metres=round(g.length*1e3,1)))
 print('paddock',[(r['street'],r['degrees'])for r in rows],nx.number_connected_components(net),flush=True)
 return rows
def build():
 p=attach(init());z=p.z
 lots,meta,o=pickle.loads((cache/'front63').read_bytes())
 z['centres']=json.loads((out/'centres.json').read_text())
 z['anchors']=json.loads((out/'anchors.json').read_text())
 z['glades']=json.loads((out/'glades.json').read_text())
 z['heights']=json.loads((out/'levels.json').read_text())
 z['levelGrid']=dict(origin=[-7,-7],pitchM=20,surfaces=['terrain','street','rail','water'],b64npz=base64.b64encode((home/'levels-63.npz').read_bytes()).decode())
 z['paddock']=paddock(p)
 z['holdings'],z['allotments'],z['gardenHaBefore']=reserve(p)
 # Public land takes precedence over addresses.
 z['civic']={'College':geo(p.blocks[293]),'Glasshouse green':geo(p.blocks[1957])}
 allowed=[j for j,u in enumerate(meta)if u[0]not in [293,1957]]
 z['titles']=pack([lots[i]for i in allowed]);z['front']=[meta[i]for i in allowed]
 z['frontFields']=['block','district','street','gateX','gateY','tangentRadians','frontM','targetDepthM','endOfRun']
 z['rear']=[dict(block=i,geometry=geo(g),use='shared court'if g.area>.0006 else 'planting and access')for i,g in o if i not in [293,1957]]
 z['title']='Maia • B63 • Land and addresses'
 z['history'].append(dict(name='Walled market',reason='Old gate and tributary',group='old town',phase=1))
 z['changes']=['B71 centre lines, fields, outline, forest, stations and paths unchanged. Physical strips supersede placeholder cell titles.','Set aside blocks 293 and 1957 for College and Glasshouse green. Former 0.02 ha patch retired.','Station walks occupy concourse level. Hill station street crosses the wash on a bench. Pump land subdivided into wet and dry parts.']
 storeplan(z,63)
if __name__=='__main__':build()
