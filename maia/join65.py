from bases65 import *
from fix65 import check
def first():
 p=atlas();p.z=json.load(gzip.open(d0/'plan-65.json.gz'));z=p.z;p.rows=z['shells']+z['special65'];p.fp=vec([e['geometry']for e in p.rows]);p.ft=sh.STRtree(p.fp)
 return p
def reshape(p):
 z=p.z;rates=json.load(open(out/'rates.json'));z['oldTypes65']=json.load(open(out/'gables.json'));z['types65']=json.load(open(out/'types.json'))
 v=p.v;m=p.m;fp=p.fp.copy();rows=p.rows
 blocked=[G(e['hold']).buffer(.00003)for e in z['steps64']]+[L([e['start'],e['end']]).buffer(.003 if j>=10 else .0014)for j,e in enumerate(z['outlooks65'])]+[G(e['geometry']).buffer(.001)for e in z['special65']]+[G(e['walk'])for e in z['spaces65']]+[G(e['geometry'])for e in z['spaces65']]+[G(e['path']).buffer(.001)for e in z['anchors']]+[p.wall.boundary.buffer(.006)]+[G(e['path']).buffer(.001)for e in z['interiors65']]+[G(r['line']).buffer(.001)for e in z['large65']for r in e['entries']]
 guard=sh.STRtree(blocked)
 a,b=p.lt.query(v,predicate='dwithin',distance=.000001);keep=(a<b)&(m[a,2]==m[b,2])&(m[a,0]==m[b,0])&(p.owner[a]==p.owner[b])
 a=a[keep];b=b[keep];vv=sh.intersection(v[a],v[b]);ix=(sh.get_type_id(vv)==1)&(sh.length(vv)>.007);a=a[ix];b=b[ix];vv=vv[ix]
 bylot={p.lot[r['id']]:j for j,r in enumerate(z['shells'])};by=defaultdict(list)
 for r,j in bylot.items():by[p.owner[r]].append(j)
 joined=defaultdict(set);walls=[]
 frozen={r['building']for r in z['interiors65']}
 for f in np.argsort(-(m[a,9]+m[b,9]+np.minimum(m[a,7],m[b,7])*.03)):
  x,y=a[f],b[f];d=p.owner[x]
  if len(joined[d])>=rates[key(d)]['share']*len(by[d]):continue
  i,j=bylot.get(x),bylot.get(y)
  if i is None or j is None or i in frozen or j in frozen:continue
  l=vv[f];origin=pt(l.interpolate(0));axis=(pt(l.interpolate(l.length))-origin)/l.length
  if abs(np.linalg.norm(axis)-1)>.001:continue
  normal=np.array([-axis[1],axis[0]])
  u=[(sh.get_coordinates(fp[q])-origin)@axis for q in (i,j)]
  lo=max(.0008,*[min(t)for t in u])+.0004;hi=min(l.length-.0008,*[max(t)for t in u])-.0004
  if hi-lo<.0034:continue
  if origin.dot(axis)+lo>=(m[x,3:5]@axis):hi=min(hi,lo+.009)
  else:lo=max(lo,hi-.009)
  # A shared masonry strip reaches both existing floor plates inside their own titles.
  e0=origin+lo*axis;e1=origin+hi*axis;strip=sh.Polygon([e0-normal*.008,e1-normal*.008,e1+normal*.008,e0+normal*.008])
  add=[];ok=True
  for q,k in [(i,x),(j,y)]:
   reach=abs((pt(fp[q].centroid)-origin)@normal);dist=fp[q].distance(L([e0,e1]))
   if dist>.0048:ok=False;break
   s=1 if (pt(fp[q].centroid)-origin)@normal>0 else -1
   r0=s*normal*min(.007,dist+.0025)
   ext=sh.Polygon([e0-normal*s*.00015,e1-normal*s*.00015,e1+r0,e0+r0]).intersection(v[k])
   if not ext.is_valid or len(guard.query(ext,predicate='intersects'))or ext.intersection(fp[q]).area<1.2e-6:ok=False;break
   gg=fp[q].union(ext)
   if gg.geom_type!='Polygon' or not gg.is_valid:ok=False;break
   add.append(gg)
  if not ok:continue
  seam=add[0].intersection(add[1])
  if seam.area>1e-11 or seam.length<.00251:continue
  fp[i],fp[j]=add
  joined[d].update([i,j]);walls.append([int(i),int(j),geo(seam)])
 print('joined',len(walls),sum(map(len,joined.values())),flush=True)
 for i in set().union(*joined.values()):rows[i]['geometry']=geo(fp[i])
 stats=[];caps=defaultdict(lambda:1000)
 for step in z['steps64']:
  for j,h in step['limits']:caps[j]=min(h,caps[j])
 original=np.array([r['height']for r in rows])
 x=sh.get_coordinates(sh.centroid(fp));tram=sh.points([e['xy']for e in z['tram']['stops']]);station=sh.STRtree(np.r_[tram,p.stations])
 av=sh.STRtree(p.st[:10]);ctr=sh.points([e['focus']for e in z['centres']]);access=sh.STRtree(ctr)
 count=Counter();tally=[]
 for d,ii in by.items():
  base=rates[key(d)];tag=p.names[d]
  flats=[i for i in ii if rows[i]['type']==19]
  if flats:
   options=[q for q in z['mix65'][str(d)]if q in [14,5,12,20,21,22,3,6,7,11,13,4,28,15]]
   def zone(i):
    g=P(x[i]);ds=[g.distance(t.geometries[t.nearest(g)])for t in (station,av,access)]
    return min(dist/r for dist,r in zip(ds,[.48,.15,.12])),ds
   ranking=sorted(flats,key=lambda i:zone(i)[0])
   keep=min(len(ranking),max(1,int(len(ii)*(.065 if d==45 else .25 if d>=20 else .43))))
   for n,i in enumerate(ranking):
    eta,ds=zone(i);e=rows[i];loc=p.lot[e['id']]
    if i in frozen or n<keep and (eta<=1 or n==0):
     tally.append([tag,e['id'],*np.round(np.array(ds)*1000,1)]);continue
    target=min(options,key=lambda k:abs(m[loc,6]*.77-stock[k][2])+.2*abs(m[loc,7]*.59-stock[k][3]))
    f=max(1,min(e['floors'],int(stock[target][4]),int((e['height']-1.6)/stock[target][5])))
    e.update(type=target,floors=f,height=min(e['height'],stock[target][5]*f+1.6),storey=stock[target][5])
  for i in ii:
   if i in frozen:continue
   e=rows[i];a=p.lot[e['id']];typ=e['type'];lot=v[a].area*1e6;old=e['height'];storey=e['storey'];h=e['floors'];maxh=caps[e['id']]
   if typ==0:continue
   # A deep holding can carry an extra bay. Shallow service fronts lose a level. Keep the B64 sight cone free.
   age=z['history'][d]['phase'];street=e['street']
   change=1 if lot>stock[typ][2]*stock[typ][3]*1.8 and street<49 and d<20 else -1 if lot<stock[typ][2]*stock[typ][3]*.85 and h>1 and d!=112 else 0
   if d==45 and typ==19:change=-1
   permitted=maxh if not len(guard.query(fp[i],predicate='intersects'))else min(old,maxh)
   delta=np.clip((m[a,6]/stock[typ][2]-1)*.28+(.17 if street<49 else -.1 if p.kinds[street]=='lane'else 0)-.025*(age-3),-.23,.25)
   st=round(float(storey+delta),2);crown=max(.35,old-h*storey)
   if stock[typ][6]not in ('flat','terrace'):crown=np.clip(crown+.12*(m[a,6]-stock[typ][2]),.6,3.8)
   nh=max(1,h+change)
   if nh*st+.35>permitted:nh=h
   if nh*st+.35>permitted:st=storey
   h0=min(nh*st+crown,permitted)
   if h0<nh*st:continue
   e.update(height=round(float(h0),2),floors=nh,storey=st)
   if abs(e['height']-original[i])>.05:count[d]+=1
  stats.append([int(d),tag,base['place'],base['share'],len(joined[d]),len(ii)-len(joined[d]),round(len(joined[d])/len(ii),4),count[d],len(flats),sum(rows[i]['type']==19 for i in ii)])
 for nm,data,h in [('joined',sorted(stats),'ID,district,reference,real share,joined,free,share,height changes,Halt before,Halt after'),('stops',tally,'district,title,station m,avenue m,centre m')]:
  with open(out/(nm+'.csv'),'w')as f:w=csv.writer(f);w.writerow(h.split(','));w.writerows(data)
 z['walls65']=walls;z['changes'].append('B65 round two. Shared side walls, site-led roof steps and flat conversions. Plot lines, type palettes, anchors and mountain corridors held.')
 write(out/'walls.json',walls)
 print('changes',sum(count.values()),'flats',len(tally),flush=True)
 return z
if __name__=='__main__':
 p=first();z=reshape(p);check(p,z);pickle.dump(z,open(cache/'joined65','wb'))
