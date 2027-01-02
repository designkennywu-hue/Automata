from district63 import *
from survey64 import *
from collections import Counter
from shapely.ops import substring
from shapely.affinity import rotate
import networkx as nx
photos0=photos();out=folder(64)
def detail(g):
 return 0 if g.is_empty else float(g.length)
def typ(i,u):
 if i<10:
  if (i==5 and -.9<u.y<1.34)or(i==1 and -.05<u.x<2.3):return 1
  return 0 if p.dense.distance(u)<.03 else 9
 if i<49:return 3 if (u.x<-.9 and u.y<-.5)or(2.5<u.x<3.8 and -.15<u.y<.72) else 2
 if p.kinds[i]=='lane':return 7
 if p.wall.distance(u)<.045:return 6
 return 4 if p.dense.covers(u) else 5 if p.sub.covers(u)else 8
def network():
 sh.prepare(p.dense);sh.prepare(p.sub);sh.prepare(p.wall)
 links=[];nodes=defaultdict(set)
 def key(v):return tuple(np.round(v,6))
 for i,g in enumerate(p.st):
  d={0.,g.length}
  for j in p.stree.query(g,predicate='intersects'):
   if j!=i:
    for u in sh.get_coordinates(g.intersection(p.st[j])):d.add(g.project(P(u)))
  d=sorted(d)
  for lo,hi in zip(d,d[1:]):
   if hi-lo<.00000004:continue
   l=substring(g,lo,hi)
   for u in (l.coords[0],l.coords[-1]):nodes[key(u)].add(len(links))
   links.append([i,lo,hi,typ(i,l.interpolate(.5,normalized=True)),l])
 return links,nodes
def streets():
 if (cache/'net64').exists():return pickle.load(open(cache/'net64','rb'))
 links,nodes=network();pickle.dump((links,nodes),open(cache/'net64','wb'));return links,nodes
def locator(f,id):
 d=photos0[id];return f.border(osm(f,d)+circle(*f.pos(0,0),9,red))+scale(f,50)
def section(x,y,t):
 s='';w=36;u=x+627-spec[t][1]*w/2
 s+=box(x,y,1254,543,'#edf2ec')
 start=u
 for side in [-1,1]:
  k=u if side<0 else u+spec[t][1]*w
  edge=k+side*(86 if t in (5,8,9)else 16)
  if t not in (8,9):
   h=min(210,[220,210,190,148,180,116,175,131,0,0][t]+side*23)
   s+=box(edge-145 if side<0 else edge,y+229-h,145,h,'#9cafac',ink,2)
   for j in range(3):
    a0=(edge-131 if side<0 else edge+12)+j*42
    s+=box(a0,y+151,32,78,'#365763')
    if h>144:s+=box(a0,y+91,32,42,'#e9dfb9')
   if t in (0,2,4,7):s+=box(edge-(61 if side==1 else 0),y+124,61,9,red)
  if t in (0,5,8,9):
   s+=stroke(k+side*40,y+229,k+side*40,y+117,'#876347',6)+circle(k+side*40,y+93,47,'#669475')
 for k,(d,r) in enumerate(parts(t)):
  wd=d*w;car=r in ['traffic','passing','bus and car','shared','tram']
  bg=charcoal if car else '#a1be91'if r in ['refuge','ditch','verge']else '#ddcdab'
  s+=box(u,y+229,wd,16,bg)+box(u,y+323,wd,192,bg)
  if car:
   for side in [-1,1]if d>=5 else [0]:
    cx=u+wd/2+side*wd/4;s+=box(cx-31,y+184,62,41,red if side==-1 else teal)+box(cx-25,y+189,50,16,sky)
    if r=='tram':
     for off in [-25,25]:s+=stroke(cx+off,y+323,cx+off,y+515,yellow,3)
    elif d>=5 and t not in (4,5,6,8):s+=stroke(u+wd/2,y+324,u+wd/2,y+515,snow,3,'stroke-dasharray="22 18"')
   for a0 in np.arange(u+7,u+wd-3,18):s+=box(a0,y+351,8,74,snow)
   if t in (0,1,2,3,9):s+=box(u+6,y+449,wd-12,6,snow)
  elif r=='walk' or r=='path':
   s+=circle(u+wd/2,y+173,7,ink)+stroke(u+wd/2,y+182,u+wd/2,y+226,ink,5)+box(u,y+352,wd,72,'#f2dd88')
  elif r=='refuge':s+=box(u,y+346,wd,85,'#f5e4a7')
  s+=label(u+wd/2,y+284,f'{d:g}',24,ink,1,'middle')
  u+=wd
 return s+label(x+18,y+298,'m',21,mut)+label(x+21,y+500,'Plan',20,ink,1)
def streetbook():
 links,nodes=streets();print('links',len(links),len(nodes),Counter(r[3]for r in links))
 data=[]
 for j,(n,w0,pics,place,key,rule,r,s0)in enumerate(spec):
  ref=list(pics.split());assert sum(a for a,b in parts(j))==w0
  target=[(1.33,-.78),(1.91,-.32),(.62,-.48),(-2.32,-1.33),(-.92,-.68),(-.85,2.48),(-4.27,3.05),(.52,-.47),(3.91,1.88),(5.48,-.63)][j]
  i,lo,hi,_,g=min([l for l in links if l[3]==j],key=lambda k:k[-1].distance(P(target))+max(0,.064-k[-1].length))
  u=pt(g.interpolate(.5,normalized=True));data.append(dict(type=j,example=i,start=lo,end=hi,xy=u,rule=spec[j]))
  w,h=2900,1760;s=page(w,'64    /    '+str(j+1).zfill(2),n+f'     /     {w0} m',place+'    •    The three views below are located by the red dots. Each map is 240 m across. Section and crossing dimensions are Maia proposals.')
  f=Frame(45,268,557,557,*u,.24)
  s+=label(47,242,f'Maia    /    street {i}',28,ink,1)+f.border(laid(f)+line(f,g,8,red))+scale(f,50)
  for k,id in enumerate(ref):
   x=647+k*727;f=Frame(x,268,694,557,0,0,.24)
   pic=photos0[id]['pic']
   s+=label(x,241,id+'    /    '+pic['title'].replace('_',' ')[:39],24,ink,1)+locator(f,id)
   s+=label(x,864,f"{photos0[id]['length']} m of classified road in the 240 m square",22,mut)
   s+=embed(cache/'photos'/(id+'.jpg'),x if k>0 else 1370,899 if k>0 else 1300,690 if k>0 else 500,373 if k>0 else 323)
  s+=section(46,920,j)+label(59,1510,rule+'   m',25,ink,1)+paragraph(60,1564,r+' '+s0.capitalize()+'.',85,24,34)
  s+=label(1920,1360,'At the kerb',28,teal,1)+paragraph(1920,1411,['Set the stop line behind the whole crossing.','Hold cars at red while the tram door is open.','Set the stop before the table. Keep the sight wedge clear.','Take the truck gate clear of the crossing.','Use doorways facing one another across the lane.','Carry the footway across the side street.','Keep two people abreast past the arch.','Use one surface with a contrasting walking strip.','Carry the dry path over the ditch at gates.','Use a break in the central strip at the crossing.'][j],58,25,35)
  s+=paragraph(1920,1566,'Photographs show different parts of this street type. Widths not tagged in the source stay unknown.',67,21,29,mut)
  finish(f'street-{j+1:02}',w,h,s,'All views in the field register. The lower-left plan shows the stop line, stripes and kerb landings. Section heights are illustrative.',out)
 write(out/'types.json',data)
if __name__=='__main__':streetbook()
