from probe67 import *
def carve(p):
 z=p.z;prev=deepcopy(z['paths'][2]);a=z['anchors'][3];b=G(a['path']);l=G(prev);i=p.limit+3;g=p.fp[i];j=np.array(p.rows[i]['door'])
 # The platform opens into the actual train hall on the rail side. Share its existing entrance to street 363.
 axis=L([l.coords[0],*list(b.coords)[::-1]]);p.paths[2]=axis;z['paths'][2]=geo(axis)
 z['path67']=dict(old=prev,station=2,covers=[dict(path=k,building=p.limit+n,inside=geo(p.fp[p.limit+n].intersection(p.paths[k])),door=p.rows[p.limit+n]['door'])for k,n in [(2,3),(9,0)]])
 records=[];mask=[]
 for title,gs,w,exclude in [('street',p.st,np.select([p.kinds==k for k in ['avenue','collector','local','lane']],[12,8,4.5,2.5]),{}),('walk',p.paths,2,{2:41852,9:41849}),('anchor',vec([a['path']for a in z['anchors']]),2,{j:j+p.limit for j in range(10)})]:
  reach=sh.buffer(gs,(w+.02)/1000,quad_segs=16);i,j=p.ft.query(reach,predicate='intersects')
  for k,m in zip(i,j):
   if exclude.get(k)==m:continue
   q=p.rows[m];old=p.fp[m];new=old.difference(reach[k])
   if new.equals(old):continue
   new=max(poly(new),key=lambda g:g.area);removed=(old.area-new.area)*1e6
   print(title,k,m,round(removed,3),round(new.area*1e6,1),round(new.distance(P(q['door']))*1000,2))
   if not new.buffer(.000001).covers(P(q['door'])):
    assert not z['functions66'][m]['enterable']
    u=pt(nearest_points(new.boundary,P(q['door']))[0]);prior=q['door'];q['door']=u;z['functions66'][m]['door']=u;z['functions66'][m]['recessM']=round(1e3*new.distance(P(prior)),2)
   records.append(dict(kind=title,source=k,building=m,removed=removed,remaining=new.area*1e6));p.fp[m]=new;q['geometry']=geo(new);z['functions66'][m]['gross']=round(new.area*1e6*q['floors'])
   mask.append(reach[k])
 # Reclip both sides of each previously shared wall to the current envelopes.
 changes={r['building']for r in records};walls=[]
 for a,b,g in z['walls65']:
  if a in changes or b in changes:
   t=G(g).intersection(p.fp[a].buffer(1e-8)).intersection(p.fp[b].buffer(1e-8))
   if t.length<.00001:continue
   g=geo(t)
  walls.append([a,b,g])
 z['walls65']=walls;z['cuts67']=records;write(out/'cuts.json',records);print('total',len(changes),sum(r['removed']for r in records))
 # Retain full chainages. Rounding the stored stationing to 8 places split real junctions when snapped a second time.
 links,nodes=pickle.load(open(cache/'net64','rb'));updated=[]
 for k,(j,a,b,t,g)in enumerate(links):
  assert z['links64'][k][0]==j
  if b>=p.st[j].length-.000001:b=p.st[j].length
  updated.append([int(j),float(a),float(b),*z['links64'][k][3:]])
 z['links67']=updated;z['changes'].append('T-140. Restore the exact B64 link chainage and cut each affected front back from the street or walk. The platform uses the train hall exit directly onto 363. No street line changes.')
 storeplan(z,67)
def gaps(p):
 z=p.z;g=np.r_[p.v,p.rr,vec([a['geometry']for a in z['exclusions']])];tt=sh.STRtree(g);items=[];overlap=0
 for i,b in enumerate(p.blocks):
  ids=tt.query(b,predicate='intersects');q=uni(g[ids]);holes=b.difference(q,grid_size=1e-7)
  for h in poly(holes,.01):
   use='drainage seam' if h.area<.000025 else 'garden margin' if h.distance(p.wood)<.06 else 'back court' if h.within(p.built)else 'field headland'
   items.append(dict(block=i,geometry=geo(h),m2=h.area*1e6,use=use))
 print('residual',len(items),sum(a['m2']for a in items),max([a['m2']for a in items]+[0]),Counter(r['use']for r in items))
 z['infill67']=items;write(out/'balance.json',sorted(items,key=lambda q:-q['m2'])[:10]);storeplan(z,67)
if __name__=='__main__':
 p=atlas(67);carve(p);gaps(p)

