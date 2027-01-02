"""The Exchange area as it stands: streets, blocks, heights, ground."""
import json,gzip,sys,numpy as np,shapely as sh,contourpy
sys.path[:0]=['maia/preview80']
from base import *   # p, net, M, X,Y, lift, street, m ...
from PIL import Image,ImageDraw
T=(1703,-597);R=560
if __name__=='__main__':
 rows=p['shells']+p['special65'];F=[m(r['geometry'])for r in rows]
 W=1700;s=W/2/R;t=lambda c:[((x-T[0])*s+W/2,W/2-(y-T[1])*s)for x,y in np.asarray(c)[:,:2]]
 im=Image.new('RGB',(W,W),'#9a9fa3');d=ImageDraw.Draw(im);near=lambda g:g.distance(sh.Point(T))<R*1.5
 for b in p['blocks']:
  g=m(b)
  if near(g):d.polygon(t(g.exterior.coords),fill='#d8d4c8')
 for g in sh.get_parts(m(p['water'])):d.polygon(t(g.exterior.coords),fill='#8fb6cf')
 n={}
 for i,(r,g)in enumerate(zip(rows,F)):
  if near(g):
   h=r['height'];c='#efe3c8'if h<14 else'#e0b98a'if h<26 else'#c9855a'if h<50 else'#9c4a3c'if h<100 else'#5b1f3a'
   for q in sh.get_parts(g):d.polygon(t(q.exterior.coords),fill=c,outline='#444')
   c=g.centroid
   if abs(c.x-T[0])<R and abs(c.y-T[1])<R:
    n.setdefault(p['types65'][r['type']]['name'],[]).append(round(h))
    if h>50:d.text(t([(c.x-6,c.y+4)])[0],str(round(h)),fill='white',font_size=15)
 for k,l in net:
  if near(l):
   for q in sh.get_parts(l):d.line(t(q.coords),fill={'avenue':'#d01818','collector':'#f08000','local':'#333','lane':'#777'}[k],width={'avenue':6,'collector':5,'local':2,'lane':1}[k])
 for a,b in p['tram']['axis'].items():
  if a=='coordinates':d.line(t(np.array(b)*1000),fill='#0a0',width=3)
 xs=np.arange(T[0]-R,T[0]+R+1,8.);ys=np.arange(T[1]-R,T[1]+R+1,8.);XX,YY=np.meshgrid(xs,ys);Z=street(XX,YY)
 cg=contourpy.contour_generator(XX,YY,Z)
 for v in range(int(Z.min())//2*2,int(Z.max())+2,2):
  for c in cg.lines(v):
   d.line(t(c),fill='#1060ff',width=3 if v%10==0 else 1)
   if v%10==0 and len(c)>8:d.text(t(c[len(c)//2:len(c)//2+1])[0],str(v),fill='#0030c0',font_size=20)
 for g in range(-500,501,100):
  d.text(((g+R)*s,2),str(T[0]+g),fill='black',font_size=17);d.text((2,(R-g)*s),str(T[1]+g),fill='black',font_size=17)
 print('ground',Z.min().round(1),Z.max().round(1),'at tower',street([T[0]],[T[1]]));[print(k,len(v),min(v),max(v))for k,v in sorted(n.items(),key=lambda a:-len(a[1]))]
 im.save('maia/exchange/now.png')
