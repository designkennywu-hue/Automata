"""Plan pictures of the lots: pic.py out.png x0,y0,x1,y1 px_per_m [out2 box2 px2 ...]"""
import sys,pickle
from PIL import Image,ImageDraw
import shapely as sh
T=pickle.load(open('maia/lots/town.pkl','rb'));N=pickle.load(open('maia/whole/net.pkl','rb'))
U=dict(gardenA='#a9d08a',gardenB='#8fc28b',gardenC='#c6d98f',patio='#e6dccb',parking='#9aa0aa',well='#cfc8be',court='#7fc97f',plaza='#ffe9a8',yard='#bdb6c4',drive='#d2d2d2',park='#5fb878')
def col(h):
 t=min(1,h/70);return(int(235-120*t),int(175-110*t),int(140-20*t))
for o,bx,px in zip(*[iter(sys.argv[1:])]*3):
 b=tuple(map(float,bx.split(',')));px=float(px);im=Image.new('RGB',(int((b[2]-b[0])*px),int((b[3]-b[1])*px)),'#f4f2ee');d=ImageDraw.Draw(im);B=sh.box(*b);P=lambda c:[((x-b[0])*px,(b[3]-y)*px)for x,y in c]
 def fill(g,c,e=None):
  for q in(g.geoms if hasattr(g,'geoms')else[g]):
   if q.geom_type=='Polygon'and not q.is_empty:d.polygon(P(q.exterior.coords),fill=c,outline=e);[d.polygon(P(r.coords),fill='#f4f2ee')for r in q.interiors]
 for p in T['pieces']:
  if not p['b'].buffer(20).intersects(B):continue
  for w,r,l in p['streets']:fill(l.buffer(w/2),'#e9e6df');fill(l.buffer(r/2),'#9fb0c8')
  for w,l in p['lanes']:fill(l.buffer(w/2),'#b9c4d2')
  for x,y in p['bulbs']:fill(sh.Point(x,y).buffer(10),'#9fb0c8')
  for u,g in sorted(p['lots'],key=lambda v:-v[1].area):fill(g,U[u])
  for g in p['paths']:fill(g,'#f3ead8')
  for l in p['fences']:d.line(P(l.coords),fill='#6b5a48',width=1)
  for x,y,r in p['trees']:
   if b[0]<x<b[2]and b[1]<y<b[3]:X,Y=P([(x,y)])[0];r*=px;d.ellipse((X-r,Y-r,X+r,Y+r),fill='#3f8f4f')
  for h in p['houses']:
   fill(h['p'],col(h['h']),'#5a3a30')
   for g,t in h.get('tiers',[]):fill(g,col(t),'#3a2a28')
 for n,k,g in N['main']:
  if g.intersects(B):fill(g.buffer(dict(highway=14,avenue=10,street=6.5,hill=5)[k]),'#8ea2c4')
 im.save(o)
