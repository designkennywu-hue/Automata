"""B71 is the sole street base. Plan coordinates km, height and section dimensions m."""
from ink import *
from shapely.geometry import shape as G,mapping as geo
from shapely.ops import nearest_points,substring
from shapely import Point as P, LineString as L, box as B
from pathlib import Path
import gzip,json,hashlib,sys
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree
from functools import lru_cache
home=Path('maia')
study=Path('capital/research/maia')
base=home/'streets-71.json.gz'
output=Path('capital/chunk/shots/maia')
def folder(i):
 p=output/f'B{i}';p.mkdir(exist_ok=True,parents=True);return p
out=folder(63)
def loadplan(i=71):
 return json.load(gzip.open(base if i==71 else home/f'plan-{i}.json.gz'))
def storeplan(z,i):
 with gzip.GzipFile(home/f'plan-{i}.json.gz','wb',mtime=0,compresslevel=4)as f:f.write(json.dumps(z,ensure_ascii=False,separators=(',',':'),allow_nan=False,default=lambda a:a.tolist()).encode())
def write(p,q):p.write_text(json.dumps(q,ensure_ascii=False,indent=1,allow_nan=False,default=lambda a:a.tolist())+'\n')
def pack(v):return [geo(h)for h in v]
def vec(v):return np.array([G(h)for h in v],object)
def pt(g):return np.array(g.coords[0])
def poly(g,minm=0):
 h=sh.get_parts(g);return h[(sh.get_dimensions(h)==2)&(sh.area(h)>minm*1e-6)]
def uni(v):return sh.union_all(list(v),grid_size=1e-7)
def q3(a):return np.round(np.percentile(a,[10,50,90]),1).tolist() if len(a) else []
def show(a):return ' / '.join(f'{v:,.0f}'for v in a)or '—'
def pick(v,f):
 v=np.asarray(v);return v[sh.intersects(v,B(*f.b))]
def samp(g,step=.01):
 return sh.get_coordinates(sh.line_interpolate_point(g,np.linspace(0,g.length,max(2,int(np.ceil(g.length/step))+1))))
def app(k,pts):return map_coordinates(k,((np.asarray(pts).T[::-1]+7)*50),order=1,mode='nearest')
def refs(title,rows):
 p=study/'references.md'
 v=p.read_text().split('\n## '+title+'\n')[0].rstrip()
 p.write_text(v+'\n\n## '+title+'\n\n| Place | Source | Measure | Used in | Change |\n|---|---|---|---|---|\n'+''.join('| '+' | '.join(a)+' |\n' for a in rows))
def line(f,g,w,col):return f.geom(g,'none',col,w)
def scale(f,m=100):return bar(f.x+24,f.y+f.h-27,str(m)+' m',m*f.p/1000)
def finish(n,w,h,s,note='',dest=out):render(dest/(n+'.png'),w,h,s+credit(w,h,note))
def page(w,b,title,sub):return head(w,title,sub,'CASTLE JUNCTION     /     '+str(b))
def board(dest,head0,names,summary):
 w=2690;ny=(len(names)+2)//3;h=280+ny*621
 s=page(w,dest.name,head0,summary)
 for j,(p,t)in enumerate(names):
  u=dest/(p+'.png') if isinstance(p,str) else p
  x=44+(j%3)*878;y=209+(j//3)*621
  small=cache/(dest.name+'-'+u.stem+'-'+str(j)+'.jpg')
  run(['sips','-s','format','jpeg','-s','formatOptions','92','-Z','880',str(u),'--out',str(small)],capture_output=True,check=True)
  s+=box(x,y,848,527,'#e6e9e1')+embed(small,x+5,y+5,838,517)+label(x,y+565,t,24,ink,1)
 tmp=cache/(dest.name+'-full.png')
 render(tmp,w,h,s+credit(w,h,'Planning study    /    Sheet index and checks in metrics.md'))
 run(['sips','-s','format','jpeg','-s','formatOptions','94',str(tmp),'--out',str(dest/'sheet.jpg')],check=True,capture_output=True)
class Plan:
 def __init__(self,z):
  self.z=z
  for k in 'water dense sub built rural pit park wood scrub oldRoad bridge wall reservation'.split():setattr(self,k,G(z[k]))
  for k in 'rail stations streams paths farm ds es vs blocks'.split():setattr(self,k,vec(z[k]))
  self.units=np.r_[self.ds,self.es,self.vs];self.dtree=sh.STRtree(self.units)
  self.names=[v['name'] for v in z['history']]
  self.sites={k:G(g)for k,g in z['sites'].items()}
  self.net={c:vec(v)for c,v in z['network'].items()}
  self.st=np.concatenate(list(self.net.values())[2:]);self.stree=sh.STRtree(self.st)
  self.kinds=np.asarray([k for k in list(self.net)[2:]for _ in self.net[k]])
  self.all=np.concatenate(list(self.net.values()))
  self.bounds=B(-6,-6,6,6)
 def street(self,f,flat=False,minor=True):
  s=''
  for k,c,w in [('lane','#6e8789',3),('local','#304c52',4.8),('collector','#117870',6.8),('avenue','#be672d',9.6),('ramp','#b54a32',6.4),('motor','#903a2d',11.5)]:
   if not minor and k in ['local','lane']:continue
   g=pick(self.net[k],f);d=max(f.p*w*.001,.63 if w<5 else 1.8)
   if w>5:s+=line(f,g,d+1.6,snow)
   s+=line(f,g,d,ink if flat else c)
  v=pick(self.rail,f)
  return s+line(f,v,max(3,f.p*.008),rail)+f.geom(v,'none',snow,max(1,f.p*.0024),'stroke-dasharray="5 7"')
 def land(self,f,detail=False):
  s=box(f.x,f.y,f.w,f.h,'#edeadd')
  for g,c in [(self.scrub,'#d1d9bf'),(self.wood,'#8eaf92'),(self.park,'#b2d49d'),(self.dense,'#cddcda'),(self.sub,'#e3cebb'),(self.rural,'#cd9a75'),(self.pit,'#bf967f'),(self.water,'#8ecad9')]:
   s+=f.geom(pick(sh.get_parts(g),f),c)
  s+=f.geom(pick(self.farm,f),'#f2e7bf','#c6b384',.65 if detail else .28)
  for k,g in self.sites.items():s+=f.geom(g,'#c2b8cb')
  return s
def digest(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def init():
 z=loadplan()
 z['source71']=digest(base)
 return Plan(z)
def freq(q):return {str(k):int(n)for k,n in zip(*np.unique(q,return_counts=True))}
