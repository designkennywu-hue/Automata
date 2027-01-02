"""Statistics are per object, never area weighted. Store auditable ways beside the figures."""
from index import *
from collections import Counter,defaultdict
import re
def quant(a):
 a=list(a)
 if not len(a):return None
 return [len(a),*np.round(np.percentile(a,[10,50,90]),1).tolist()]
def txt(q,prec=0):
 if not q:return '—'
 return ' / '.join(f'{v:,.{prec}f}' for v in q[1:])
def metric(t,key):
 s=t.get(key,'').strip()
 if re.fullmatch(r'[0-9]+(\.[0-9]+)?( ?m)?',s):
  a=float(s.rstrip(' m'))
  if 0<a<900:return a
def spans(g):
 if not len(g):return [],[]
 xy=sh.get_coordinates(sh.oriented_envelope(g)).reshape(-1,5,2)
 d=np.linalg.norm(np.diff(xy,axis=1),axis=2)
 return d.min(axis=1),d.max(axis=1)
def full(a,name,b,minimum):
 ids,t,g=a.read(name,b)
 use=sh.within(g,sh.box(*b))&(sh.area(g)>=minimum)
 return ids[use],t[use],g[use]
def street_edges(g):
 idx=defaultdict(set)
 for l in g:
  pts=list(l.coords)
  for u,v in zip(pts,pts[1:]):idx[u].add(v);idx[v].add(u)
 seen=set()
 for p,N in idx.items():
  if len(N)<3:continue
  for v in N:
   if (v,p) in seen:continue
   line=[p,v]
   while len(idx[v])==2:
    u=next(iter(idx[v]-{line[-2]}));line.append(u);v=u
   seen.add((line[-2],v))
   if len(idx[v])>=3:yield sh.LineString(line)
def survey(a,c):
 k=c[0];n,x,y,z=windows()[c];u,v=xy(k,x,y);b=rect(u,v,500);win=sh.box(*b)
 res=dict(name=n,zone=z,lon=x,lat=y,crs=areas[k][-1],sample=c)
 evidence={}
 ids,t,g=[np.concatenate(groups)for groups in zip(*[a.read(n,b,True) for n in ['main','street']])]
 good=np.array([r.get('area')!='yes' and r.get('tunnel','no')=='no' and r.get('bridge','no')=='no' for r in t],bool)
 seg=sh.get_parts(g[good]);seg=seg[sh.get_type_id(seg)==1]
 res['roadKm']=round(sh.length(seg).sum()/1000,2)
 w=sh.polygonize(sh.node(sh.MultiLineString(seg.tolist())).geoms) if len(seg) else sh.GeometryCollection()
 blocks=sh.get_parts(w);blocks=blocks[(sh.area(blocks)>500)&sh.within(blocks,win.buffer(-.1))]
 intervals=[l.length for l in street_edges(seg) if l.length>=12 and l.within(win.buffer(-.1))]
 res['junctionM']=quant(intervals)
 res['blockM2']=quant(sh.area(blocks))
 res['blockShortM'],res['blockLongM']=map(quant,spans(blocks))
 def facts(n,ids,t,key):
  vals={int(i):metric(r,key)for i,r in zip(ids,t) if metric(r,key)}
  res[n]=quant(vals.values());evidence[n]=vals
 facts('widthM',ids[good],t[good],'width')
 def cover(name):
  p=a.read(name,b,True)[2];return round(sh.union_all(p).area/1e4,2)
 for name in ['green','water','field','roof','site']:res[name+'Pct']=cover(name)
 for name,m in [('roof',10),('site',80),('field',150)]:
  ids,t,g=full(a,name,b,m);S,L=spans(g)
  res[name+'M2']=quant(sh.area(g));res[name+'ShortM']=quant(S);res[name+'LongM']=quant(L)
  evidence[name]=dict(zip(map(int,ids),np.round(sh.area(g),1).tolist()))
  if name=='roof':
   facts('levels',ids,t,'building:levels');facts('heightM',ids,t,'height')
  if name=='field':res['fieldUse']=dict(Counter(r['landuse']for r in t))
  if name=='site':
   key=lambda t:t.get('amenity',t.get('landuse',t.get('aeroway','other')))
   res['uses']=dict(Counter(key(r)for r in t).most_common(6))
   if len(ids):
    j=sh.area(g).argmax();res['largest']=[int(ids[j]),key(t[j]),int(g[j].area),t[j].get('name','')]
 # Additional sight-line sample across streets where paired façades exist. The apparent gap can include intersections.
 _,_,houses=a.read('roof',b)
 if len(houses) and len(seg):
  ax=sh.line_interpolate_point(seg,.5,normalized=True);coords=sh.get_coordinates(ax)
  uv=sh.get_coordinates(sh.line_interpolate_point(seg,.51,normalized=True))-coords
  uv=uv[:,::-1]*[-1,1]/np.maximum(np.linalg.norm(uv,axis=1)[:,None],.00001)
  tree=sh.STRtree(houses);dist=[]
  for sign in (1,-1):
   rays=sh.linestrings(np.stack([coords,coords+sign*uv*40],axis=1))
   ii,jj=tree.query(rays,predicate='intersects');d=np.full(len(seg),np.inf)
   np.minimum.at(d,ii,sh.distance(ax[ii],sh.intersection(rays[ii],houses[jj])))
   dist.append(d)
  gaps=dist[0]+dist[1]
  res['frontGapM']=quant(gaps[(np.minimum(*dist)>1)&np.isfinite(gaps)&(sh.length(seg)>15)])
 else:res['frontGapM']=None
 res['legalPlotM2']=None
 (cache/(c+'.evidence')).write_text(json.dumps(evidence))
 print(c,round(res['fieldPct']),txt(res['junctionM']),txt(res['roofM2']),txt(res['widthM']),txt(res['fieldM2']),flush=True)
 return res
if __name__=='__main__':
 for k in sys.argv[1:] or 'DTISJ':
  a=Atlas(k)
  for c in windows():
   if c[0]==k:(cache/(c+'.stats')).write_text(json.dumps(survey(a,c),ensure_ascii=False))
  del a
