"""T-168. Fit shoulders and ramp tails using stationing, never map offsets.
See both 31 December decisions in Plan/collab/requests/."""
import numpy as np, shapely as sh, json,gzip
import streets73 as s,blocks as b,region73 as r
from collections import defaultdict
from shapely.geometry import LineString,Polygon,Point
from scipy.optimize import linprog
from scipy.sparse import diags,eye,hstack,vstack
inside={45,46,48,51}
def metres(g):return sh.transform(g,lambda q:q*1000.)
def km(g):return sh.transform(g,lambda q:q*.001)
def station(g,x):return sh.get_coordinates(sh.line_interpolate_point(g,x))
def project(g,p):return sh.line_locate_point(g,sh.points(p))
def distances(q):return np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
def cross(u,v):return u[:,0]*v[:,1]-u[:,1]*v[:,0]
def normal(g,d):
 u=station(g,np.minimum(g.length,d+.25))-station(g,np.maximum(0,d-.25))
 return u[:,::-1]*[-1,1]/np.maximum(1e-10,np.linalg.norm(u,axis=1)[:,None])
def smooth(d,y,f):
 # Greatest minorant, constrained by the slope of a shoulder.
 a=d*f;return np.minimum(np.minimum.accumulate(y-a)+a,np.minimum.accumulate((y+a)[::-1])[::-1]-a)
def fair(d,y,lo,hi,slope):
 # Closest profile in absolute height, with hard constraints at controls.
 n=len(d);ds=np.diff(d)
 D=diags([-1.,1.],[0,1],shape=(n-1,n));E=eye(n)
 A=vstack([hstack([D,D*0]),hstack([-D,D*0]),hstack([E,-E]),hstack([-E,-E])])
 res=linprog(np.r_[np.zeros(n),np.ones(n)],A_ub=A,b_ub=np.r_[ds*slope,ds*slope,y,-y],
  bounds=np.c_[np.r_[lo,np.zeros(n)],np.r_[hi,np.full(n,3.)]],method='highs')
 return res.x[:n] if res.success else None
def alignment():
 global main,old,gz,info,fit,profiles,stretches,widths,links,rows,controls
 global farmEdges
 farmEdges=sh.STRtree([metres(sh.geometry.shape(x['geometry']))for x in b.z['holdings']])
 old=list(map(metres,s.express));main=old[:4];fit=old.copy()
 gz=[np.array(row).T*[1.]for row in b.z['motorProfiles']['profiles']]
 for v in gz:v[0]*=1000
 profiles=gz.copy();info=[];stretches=[];widths={};links=defaultdict(list);controls=defaultdict(list);rows={}
 for i,j,x,y,role,h,other,need,actual in s.events:
  p=Point(x*1150,y*1150)
  if role=='merge':links[i].append((j,old[i].project(p)<.01))
  else:
   controls[i].append((old[i].project(p),role,h,other,j))
   if role=='stack':controls[j].append((old[j].project(p),role,other,h,i))
 for j in range(4):
  d=np.unique(np.round(np.r_[np.arange(0,main[j].length,2.),main[j].length,distances(sh.get_coordinates(main[j])),gz[j][0]],6))
  widths[j]=[d,np.full(len(d),5.5),np.full(len(d),5.5)]
def profile(i,d):return np.interp(d,*gz[i])
def mouth(i,g,a,points,j,start,stop,ratio,extension):
 m=main[j];sgn=1 if start else -1
 d=a if start else g.length-a
 p=points.copy()
 take=(d<stop+.001)
 t=project(m,p[take]);q=station(m,t);n=normal(m,t)
 toward=station(main[j^1],project(main[j^1],q))-q
 side=np.sign((toward*n).sum(1))*(1 if i in inside else -1)
 n*=side[:,None]
 oldw=((p[take]-q)*n).sum(1)
 u=d[take]
 sep=5.57 if i in inside else 8.9
 limit=(u+extension)/ratio
 # When the approach diverges more rapidly than the taper, carry it
 # off into the old line after the shoulders are clear of each other.
 new=np.maximum(oldw,np.minimum(limit,sep))
 taperEnd=ratio*sep-extension
 if taperEnd>0:
  new=np.where(u<taperEnd,np.minimum(new,limit),new)
  new=np.where((u>=taperEnd)&(u<taperEnd+22),np.minimum(new,sep+(u-taperEnd)*.38),new)
 active=(u<stop-.002)
 if i not in inside and u.max()<125 and oldw.max()<sep:
  # The motorway and slip share one grade above the pinned crossing.
  active[:]=False
 # Retain positions above existing water and stack controls very near a merge.
 pins=[(chain if start else g.length-chain)for chain,role,*rest in controls[i] if role in ('stack','water') and (chain if start else g.length-chain)<45]
 if pins:
  lock=max(pins)
  new=oldw+(new-oldw)*np.clip((u-lock)/max(1.,end0-lock),0,1) if (end0:=taperEnd)>lock+10 else oldw
 new=np.where(active,new,oldw)
 p[take]+=(new-oldw)[:,None]*n
 diff=np.linalg.norm(p-points,axis=1)
 req=np.zeros(len(a),bool);req[take]=(new<sep-.001)&active
 if not active.any():
  if extension:return p,req,np.zeros_like(a),1.e5,taperEnd
  req=(d<180)&(sh.distance(m,sh.points(p))<8.95)
  return p,req,profile(j,project(m,p)),float(diff.max()),float(max(d[req],default=0))
 return p,req,np.interp(a,a[take],profile(j,t)),float(diff.max()),float(taperEnd)
def solve(i):
 g=old[i];length=g.length
 c=np.array([q[0]for q in controls[i]]);hard=np.array([q[0]for q in controls[i]if q[1]in ('street','rail','stack')])
 a=np.unique(np.round(np.r_[np.arange(0,length,2.),length,distances(sh.get_coordinates(g)),gz[i][0],c],6))
 a=a[np.r_[True,np.diff(a)>.01]];a[-1]=length
 points=station(g,a);baseline=profile(i,a)
 # Retain charted crossings. Water controls bound the clearance and
 # remain over the same channel. Unify overlapping merge faces first.
 tests=[]
 for j,start in links[i]:
  d=a if start else length-a
  ds=hard if start else length-hard
  stop=min([v for v in ds if v>35]+[min(length,250)])
  limit=5.57 if i in inside else 8.9
  choices=[]
  for ratio in [15.,12.,10.,8.1]:
   for ext in [0.,20.,40.,60.,80.,96.]:
    if ext>ratio*limit+1:continue
    if ratio*limit-ext>min(max(stop-2,75),115):continue
    out,mask,target,delta,end=mouth(i,g,a,points,j,start,stop,ratio,ext)
    if delta>9.5 or abs(target[mask]-baseline[mask]).max(initial=0)>1.87:continue
    if i in inside and np.max(np.linalg.norm(np.diff(out-points,axis=0),axis=1)/np.maximum(np.diff(a),.01))>.28:continue
    choices.append((delta+.015*ext+.08*(15-ratio),j,start,mask,target,out-points,ratio,ext,end,delta,stop))
  tests.append(sorted(choices,key=lambda q:q[0]))
 import itertools
 for selected in itertools.product(*tests):
  p=points+sum(q[5]for q in selected);actual=distances(p)
  if abs(actual[-1]-length)>10:continue
  # Where a new outside taper meets a holding, ease back onto the
  # motorway side of the allowed corridor. Keep the 6 m deck intact.
  path=LineString(p)
  if i not in inside:
   for plot in farmEdges.query(path,predicate='dwithin',distance=3.02):
    field=farmEdges.geometries[plot]
    if g.distance(field)<3.02:continue
    origin=sh.get_coordinates(sh.shortest_line(path,field))[0]
    dist=path.project(Point(origin))
    j0=min((q[1] for q in selected),key=lambda k:main[k].distance(Point(origin)))
    parent=main[j0];q=station(parent,project(parent,p));v=q-p
    gap=np.linalg.norm(v,axis=1)
    shift=(3.04-path.distance(field))*np.maximum(0.,1-abs(actual-dist)/6)
    shift=np.minimum(shift,np.maximum(0,gap-8.81))
    p+=v*(shift/np.maximum(gap,1e-8))[:,None]
    path=LineString(p);actual=distances(p)
   if abs(actual[-1]-length)>10:continue
  lo=baseline-1.998;hi=baseline+1.998
  fixed=np.zeros(len(a),bool)
  for _,j,start,mask,target,move,ratio,ext,end,delta,stop in selected:
   lo[mask]=hi[mask]=target[mask];fixed|=mask
  for chain,role,h,other,j in controls[i]:
   k=np.argmin(abs(a-chain))
   if role in ('terminal','signal','rail','stack','street'):
    if not fixed[k]:lo[k]=hi[k]=h
    elif abs(lo[k]-other)<abs(h-other)-.001:break
  else:
   z=fair(actual,baseline,lo,hi,.064)
   if z is None:continue
   for _,j,start,mask,target,move,ratio,ext,end,delta,stop in selected:
    info.append(dict(ramp=i,motor=j,start=bool(start),taper=ratio,extension=ext,sharedToM=end,offsetM=delta,limitM=stop,
     beforeM=length,afterM=actual[-1],changeM=actual[-1]-length,verticalM=float(abs(z-baseline).max()),
     previousPct=float(np.max(abs(np.diff(gz[i][1]))/np.diff(gz[i][0]))*100),gradePct=float(np.max(abs(np.diff(z))/np.diff(actual))*100)))
   core=p.copy();oldZ=z.copy();lo=hi=0
   for _,j,start,mask,target,move,ratio,ext,end,delta,stop in selected:
    if not ext:continue
    m=main[j];u=0 if start else -1
    t=m.project(Point(points[u]));d=np.arange(2,ext+.1,2.)
    chain=t+(-1 if start else 1)*d
    x=station(m,chain);v=normal(m,chain);w=(p[u]-points[u])@normal(m,np.array([t]))[0]
    x+=v*(w*(1-d[:,None]/ext))
    h=profile(j,chain)
    if start:p=np.r_[x[::-1],p];z=np.r_[h[::-1],z];lo=len(d)
    else:p=np.r_[p,x];z=np.r_[z,h];hi=len(d)
   fit[i]=LineString(p);profiles[i]=np.array([distances(p),z])
   rows[i]=dict(sourceM=a,xyz=np.c_[p,z],cut=[lo,hi])
   return
 print('unresolved',i,[len(q)for q in tests],flush=True)
def run():
 alignment()
 for i in range(4,52):solve(i)
 print('solved',len(rows),'joins',len(info),flush=True)
 print('max',[(k,round(float(max(q[k]for q in info)),3))for k in ('verticalM','offsetM','changeM','gradePct')])
def ribbon(g,d,left,right):
 p=station(g,d);n=normal(g,d)
 # Offset mitres on bends. All widths are horizontal clear distances.
 q=np.vstack((p+n*left[:,None],(p-n*right[:,None])[::-1]))
 return km(Polygon(q).buffer(0))
def paired():
 # Opposing slip roads share a median only on these four arms. Slide
 # lanes, not axes. Measure to the opposite ramp before choosing the
 # end of the constriction. Keep every protected crossing pinned.
 global slides,arms
 slides={k:np.zeros(len(widths[k][0])) for k in range(4)}
 arms=[]
 tails={j:(i,start) for i in sorted(inside) for j,start in links[i] if start}
 ends={j:(i,start) for i in sorted(inside) for j,start in links[i] if not start}
 changes={}
 for k,(i,_) in tails.items():
  j=ends[k^1][0]
  m=main[k];e=main[k^1];a=fit[i];c=fit[j]
  left=m.project(Point(a.coords[0]));right=m.project(Point(c.coords[-1]))
  t=np.arange(min(left,right)-5,max(left,right)+260,.5)
  q=station(m,t);other=station(e,project(e,q))
  u=project(a,q);v=project(c,other)
  x=station(a,u);y=station(c,v)
  gap=np.linalg.norm(q-other,axis=1)
  dz=np.abs(np.interp(u,*profiles[i])-np.interp(v,*profiles[j]))
  ix=np.flatnonzero((dz<5.96)&(u>0)&(v<c.length)&(np.linalg.norm(x-y,axis=1)<5.2))
  assert len(ix),(i,j)
  # Allow 4 cm per gap for the curvature and the ruled panel edges.
  sep=gap[ix].min();shift=(14.90-sep)/2+.092
  assert shift<.38
  reach=3.3-shift+.34+1.8
  lo=t[ix[0]]-13;hi=t[ix[-1]]+2
  arms.append(dict(first=i,second=j,motor=k,opposite=k^1,fromM=lo,toM=hi,axisMinM=sep,slideM=shift,outerShoulderM=2.2-shift))
  for base,h,start in [(k,i,True),(k^1,j,False)]:
   g=main[base];p=fit[h]
   d=widths[base][0];p0=station(g,d)
   a0,a1=sorted(project(g,station(m,np.array([lo,hi]))))
   side=np.sign((normal(g,np.array([(a0+a1)/2]))*(station(main[base^1],project(main[base^1],p0[:1]))-p0[:1])).sum())
   centre=station(g,np.array([(a0+a1)/2]))
   side=np.sign((normal(g,np.array([(a0+a1)/2]))*(station(main[base^1],project(main[base^1],centre))-centre)).sum())
   movement=np.clip(np.minimum(d-a0,a1-d)/42+1,0,1)*shift
   slides[base]-=side*movement
   xy=sh.get_coordinates(p);s0=project(g,xy)
   nearest=station(g,s0);n=normal(g,s0)*side
   distance=np.sum((xy-nearest)*n,axis=1)
   travel=profiles[h][0];tail=travel if start else p.length-travel
   # Do not move a pinned crossing, even if its footprint is in the median.
   firstPin=min([n0 if start else old[h].length-n0 for n0,role,*_ in controls[h]if role=='stack'])
   limit=firstPin+[v['extension']for v in info if v['ramp']==h and v['motor']==base][0]
   departure=np.maximum(a0-s0,s0-a1)
   ease=np.minimum(np.clip(1-departure/19,0,1),np.clip((limit-tail-.2)/10,0,1))
   delta=np.clip(distance-reach,0,.8)*ease*(tail<270)
   changes[h]=changes.get(h,0)-n*delta[:,None]
 for h,delta in changes.items():
  xyz=np.array(rows[h]['xyz']);xyz[:,:2]+=delta
  rows[h]['xyz']=xyz
  p=xyz[:,:2];d=distances(p);fit[h]=LineString(p);profiles[h]=np.array([d,xyz[:,2]])
  a,bc=rows[h]['cut'];end=len(p)-bc
  for entry in info:
   if entry['ramp']!=h:continue
   delta=np.linalg.norm(p[a:end]-station(old[h],rows[h]['sourceM']),axis=1)
   after=d[end-1]-d[a]
   entry.update(offsetM=max(delta),afterM=after,changeM=after-old[h].length,gradePct=max(abs(np.diff(xyz[:,2]))/np.diff(d))*100)
   assert max(delta)<9.5 and abs(after-old[h].length)<10 and entry['gradePct']<7
def shoulders():
 global surfaces,dividers
 surfaces=[g.buffer(.0055 if i<4 else .003,cap_style='flat',join_style='mitre')for i,g in enumerate(map(km,fit))]
 paired()
 dividers=[]
 for i in sorted(inside):
  d,z=profiles[i]
  p=station(fit[i],d);half=np.full(len(d),3.)
  tests=[]
  for j,atStart in links[i]:
   a=d if atStart else d[-1]-d
   for k in [j,j^1]:
    m=main[k];t=project(m,p);q=station(m,t)
    n=normal(m,t);side=np.sign(np.sum(n*(station(main[k^1],project(main[k^1],q))-q),axis=1))
    across=np.sum(n*(p-q),axis=1)*side
    # A separate crossing leaves the median once its elevation allows it.
    dz=abs(profile(k,t)-z)
    keep=(a<310)&(across>0)&(across<12)&((dz<5.85) if k!=j else (dz<6.5))
    want=.58 if k!=j else .38
    slide=np.abs(np.interp(t,widths[k][0],slides[k]))
    limit=3.3-slide
    near=(k==j)&(slide>.002)
    half=np.minimum(half,np.where(near&(a<270)&(across<6.1),1.8,3.))
    share=(k==j)&(dz<.009)
    allow=np.where(share,np.maximum(5.13,across),across)-limit-want
    half=np.minimum(half,np.where(keep,np.maximum(1.8,allow),3.))
    tests.append((k,keep,share,n,side,t,across,dz,want))
  half=smooth(d,half,1/15.2)
  widths[i]=[d,half,half]
  surfaces[i]=ribbon(fit[i],d,half,half)
  for k,keep,share,n,side,t,across,dz,want in tests:
   if not keep.any():continue
   md=widths[k][0];side0=int(np.sign(np.median(side[keep])))
   wi=1 if side0>0 else 2
   avail=np.where(share,np.maximum(5.13,across),across)-half-want
   active=keep&(avail<5.55)
   if not active.any():continue
   ds=t[active];need=avail[active];order=np.argsort(ds)
   before=widths[k][wi]
   window=(md>=min(ds)-1)&(md<=max(ds)+1)
   before[window]=np.minimum(before[window],np.maximum(3.3-abs(slides[k][window]),np.interp(md[window],ds[order],need[order])))
   # Slow shoulder recovery as required by the approved trim.
   widths[k][wi]=smooth(md,before,1/15.2)
 for j in range(4):
  d,l,r0=widths[j]
  surfaces[j]=ribbon(main[j],d,l,r0)
 median_dividers()
 for i,(d,l,ri) in widths.items():
  for key,w in [('left',l),('right',ri)]:
   if i>=4 and key=='right':continue
   narrow=np.flatnonzero(w<(5.49999 if i<4 else 2.99999))
   if not len(narrow):continue
   for u in np.split(narrow,np.where(np.diff(narrow)>1)[0]+1):
    stretches.append(dict(road=i,fromM=d[u[0]],toM=d[u[-1]],edge=key if i<4 else 'both',minHalfM=min(w[u]),reason='inside stack join'))
def median_dividers():
 global dividers
 dividers=[]
 for i in sorted(inside):
  p=fit[i];d=profiles[i][0];x=station(p,d)
  for k,start in links[i]:
   u=d if start else p.length-d
   t=project(main[k],x);y=station(main[k],t)
   q=station(main[k^1],project(main[k^1],y))-y
   n=normal(p,d)
   sign=np.sign(np.sum(n*q,axis=1))
   dz=abs(np.interp(d,*profiles[i])-profile(k^1,project(main[k^1],x)))
   e=x+n*((widths[i][1]+.124)*sign)[:,None]
   # Where the ramp is merged, the divider follows the inner side
   # of the carriageway, never the old centre of the taper.
   inward=q/np.linalg.norm(q,axis=1)[:,None]
   minimum=3.3-abs(np.interp(t,widths[k][0],slides[k]))+.20
   e+=inward*np.maximum(0,minimum-np.sum((e-y)*inward,axis=1))[:,None]
   ix=np.flatnonzero((u<290)&(dz<5.62)&(np.sum(q*(x-y),axis=1)<np.sum(q*q,axis=1)))
   for run in np.split(ix,np.flatnonzero(np.diff(ix)>1)+1):
    if len(run)>1:dividers.append((i,km(LineString(e[run]).buffer(.078,cap_style='flat'))))
def save():
 file=b.here/'joins-73.json.gz'
 payload=dict(axes=rows,slides=slides,arms=arms,shoulders=widths,merges=info,trims=stretches,dividers=[(i,sh.to_geojson(g))for i,g in dividers],
              surfaces=list(sh.to_geojson(surfaces)))
 with gzip.GzipFile(file,'wb',mtime=0)as f:f.write(json.dumps(payload,separators=(',',':'),default=clean).encode())
 (r.out/'shoulders.json').write_text(json.dumps(stretches,indent=2,default=clean))
def read(original=False):
 global ends,streetFit5
 global rows,info,widths,surfaces,dividers,slides,arms
 alignment()
 import os
 suffix=os.environ.get('MAIA_JOIN_VERSION','73')
 data=json.load(gzip.open(b.here/('joins-'+suffix+'.json.gz')))
 streetFit5=data.get('streetFit5')
 if streetFit5:
  for event in s.events:
   if event[:2]==[5,19] and event[4]=='street':
    event[2:4]=(np.asarray(streetFit5['crossM'])/1150).tolist()
    event[6]=streetFit5['streetM'];event[5]=event[6]+7.12;event[8]=7.12
 slides={int(k):np.array(v)for k,v in data['slides'].items()};arms=data['arms']
 info=data['merges'];rows={int(k):v for k,v in data['axes'].items()}
 widths={int(k):np.array(v)for k,v in data['shoulders'].items()}
 surfaces=list(sh.from_geojson(data['surfaces']))
 dividers=[(j,sh.from_geojson(g))for j,g in data['dividers']]
 for i,row in rows.items():
  q=np.array(row['xyz']);fit[i]=LineString(q[:,:2]);profiles[i]=np.array([distances(q[:,:2]),q[:,2]])
 ends={}
 if not original and (b.here/('ends-'+suffix+'.json.gz')).exists():
  ends={int(i):g for i,g in json.load(gzip.open(b.here/('ends-'+suffix+'.json.gz'))).items()}
  for i,row in ends.items():profiles[i]=np.array([row['u'],row['z']])
def apply():
 for i in rows:
  s.high[i]=s.express[i]=km(fit[i])
def clean(q):
 if isinstance(q,np.ndarray):return q.round(7).tolist()
 if isinstance(q,np.generic):return q.item()
 raise TypeError
if __name__=='__main__':
 s.read();run();shoulders();save()
 (r.out/'joins.json').write_text(json.dumps(info,indent=2,default=clean))
