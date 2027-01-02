"""Test the decoded triangles, independently of tile boundaries, at every
break of every axis and at intervals under 3 metres in between."""
from streets73 import np,sh,Path,b,r,defaultdict,Counter,Point,shape,substring
import streets73 as s,pack73 as pack, json,fit73 as f
import networkx as nx
road=['asphalt','tram','gallery','walk','green','parking','apronroad']
def points(x):return sh.points(x*[1000,-1000])
class Probe:
 def __init__(self,m,kinds,flip=False):
  names=set(kinds)
  t=np.concatenate([t for key,t in m.items()if key.split('_')[0]in names]).astype(float)
  ok=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])[:,1]*(-1 if flip else 1)>1e-9
  self.t=t[ok];self.xy=self.t[:,:,[0,2]]
  self.tree=sh.STRtree(sh.polygons(self.xy))
 def query(self,q,h):
  x=q*[1000,-1000];f=np.full(len(q),np.inf)
  i,j=self.tree.query(sh.points(x),predicate='intersects')
  def solve(i,j):
   o,u,v=self.xy[j].transpose(1,0,2);u=u-o;v=v-o
   u0=x[i]-o
   def det(a,b):return a[:,0]*b[:,1]-a[:,1]*b[:,0]
   z=det(u,v);a=det(u0,v)/z;c=det(u,u0)/z
   val=self.t[j,:,1]
   y=val[:,0]+a*(val[:,1]-val[:,0])+c*(val[:,2]-val[:,0])
   np.minimum.at(f,i,abs(h[i]-y))
   best=f[i]==abs(h[i]-y);out[i[best]]=y[best]
  out=np.full(len(q),np.nan);solve(i,j)
  miss=np.flatnonzero(np.isnan(out))
  if len(miss):
   i,j=self.tree.query(sh.points(x[miss]),predicate='dwithin',distance=.00055)
   solve(miss[i],j)
  return out
def rail(i,q):
 g=s.rail[i];d=sh.line_locate_point(g,sh.points(q))
 x,y=np.array(b.z['railProfiles']['grades'][i]).T
 z=np.interp(d,x,y)
 for k,v in zip(x[1:-1],np.diff(np.diff(y)/np.diff(x))):z+=v*np.maximum(0,.092-abs(d-k))**2/.368
 return z
def assess(m):
 tables={};bad=[]
 def group(k,rows,targets):
  probe=Probe(m,targets)
  worstGrade=carPeak=0;peakAt=None
  plan=physical=horizontal=0;gaps=worst=peak=total=0;worstid=None
  for i,g in rows:
   q=sh.get_coordinates(sh.segmentize(g,.003))
   xy=np.linalg.norm(np.diff(q,axis=0),axis=1)*1000
   if k=='rail':h=rail(i,q)
   elif k in ('motor','ramp'):h=np.interp(sh.line_locate_point(g,sh.points(q))*1000,*f.profiles[i])
   else:h=b.level(q,1)
   if k=='local'and i in s.closed:
    a=s.closed[i];lo,hi=[e['at']*1.15 for e in a['ends']]
    d=sh.line_locate_point(g,sh.points(q));approach=np.minimum(d-lo,hi-d)
    blend=np.clip((approach-.017)/.009,0,1)
    h+=blend*(a['gallery']-h)
   y=probe.query(q,h)
   gap=~np.isfinite(y);ok=~gap[1:]&~gap[:-1]
   physical+=np.hypot(xy[ok],np.diff(y)[ok]).sum()
   horizontal+=xy[ok].sum();plan+=g.length*1000
   gaps+=int(gap.sum());total+=len(q)
   error=abs(h-y)
   if gap.any()or np.nanmax(error,initial=0)>.15:
    at=np.argmax(np.where(gap,np.inf,error))
    bad.append([k,int(i),int(gap.sum()),q[at].round(6).tolist(),None if gap[at]else float(error[at])])
   if np.nanmax(error,initial=0)>worst:worst=np.nanmax(error);worstid=int(i)
   if ok.any():
    grade=abs(np.diff(y))/np.maximum(xy,.05)*100
    ax=np.nanargmax(grade)
    if grade[ax]>peak:
     peak=grade[ax];peakAt=dict(axis=int(i),xy=q[ax].tolist(),footOnly=bool(k=='local' and i in s.closed and approach[ax]>0))
    drive=ok.copy()
    if k=='local'and i in s.closed:drive&=(approach[:-1]<0)&(approach[1:]<0)
    if drive.any():carPeak=max(carPeak,np.max(grade[drive]))
  tables[k]=dict(axes=len(rows),planM=round(plan,4),projectedM=round(horizontal,4),travelM=round(physical,4),samples=total,missing=gaps,maxDeltaM=round(float(worst),4),worstAxis=worstid,peakPct=round(peak,4),peakAt=peakAt,excludingGalleriesPct=round(carPeak,4))
  if k=='ramp':
   nominal=sum(g.length for g in f.old[4:])
   fitted=sum(row['afterM']for row in {v['ramp']:v for v in f.info}.values())
   tables[k].update(planM=round(nominal,4),fittedM=round(fitted,4),additionalTaperm=round(plan-fitted,4))
  print(k,tables[k],flush=True)
 for k in ['avenue','collector','local','lane']:
  group(k,[(i,g) for i,g in enumerate(b.streets)if b.kinds[i]==k],road if k=='local' else road[:2]+['apronroad'])
 group('tram',[(0,s.tram)],['tram','asphalt'])
 group('rail',list(enumerate(s.rail)),['rail52','rail53','rail54'])
 group('motor',list(enumerate(s.express[:4])),[f'motor{i}'for i in range(4)])
 group('ramp',list(enumerate(s.express[4:],4)),[f'motor{i}'if i<4 else f'ramp{i}'for i in range(52)]+road+['green','parking'])
 return dict(categories=tables,problems=bad)
def network():
 G=nx.Graph();foot=nx.Graph()
 for i,u,v,k,mode in b.z['links67']:
  g=b.streets[i];a,d=[tuple(np.round(g.interpolate(x).coords[0],5))for x in (u,v)]
  foot.add_edge(a,d)
  if i in s.closed and u<s.closed[i]['km']*1.15<v:continue
  if mode!='walk':G.add_edge(a,d)
 for i,j,x,y,kind,*_ in s.events:
  if kind=='merge':G.add_edge(('m',i),('m',j))
  if kind in ('terminal','signal'):
   q=Point(x*1.15,y*1.15);g=b.streets[j]
   t=g.project(q)
   u=min([row[1]for row in b.z['links67']if row[0]==j],key=lambda a:abs(a-t))
   G.add_edge(('m',i),tuple(np.round(g.interpolate(u).coords[0],5)))
 return dict(car=nx.number_connected_components(G),foot=nx.number_connected_components(foot),nodes=len(G))
if __name__=='__main__':
 s.read();f.read();f.apply();m,meta=pack.load(b.here/'world.bin.gz')
 data=assess(m);data['connected']=network()
 print(data['connected'],len(data['problems']),data['problems'][:4])
 (r.out/'lengths.json').write_text(json.dumps(data,indent=2))
