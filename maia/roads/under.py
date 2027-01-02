"""Shared ground picture for the main road redraw. Metres, x east, y north."""
import sys;sys.path[:0]=['maia/preview80']
import numpy as np,shapely as sh
from shapely.ops import unary_union
from patch import p,net,F,C,rows,special,M,m as geo
from PIL import Image,ImageDraw,ImageFont
Z=M[0];O=-8050.;G=23.
def H(x,y):
 from scipy.ndimage import map_coordinates as mc
 return mc(Z,[(np.asarray(y,float)-O)/G,(np.asarray(x,float)-O)/G],order=1,mode='nearest')
polys=lambda g:[q for q in sh.get_parts(g)if q.geom_type=='Polygon'];lines=lambda g:[q for q in sh.get_parts(g)if q.geom_type=='LineString']
water=geo(p['water']);rail=[geo(g)for g in p['rail']];LAY={k:geo(p[k])for k in('dense','sub','rural','park','wood','wall')}
motor=[geo(g)for g in p['network']['motor']];ramp=[geo(g)for g in p['network']['ramp']]
FONT=lambda s:ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',s)
class Sheet:
 def __init__(s,box=(-7000,-7000,7000,7000),px=.14,clean=False):
  s.b=box;s.k=px;w,h=int((box[2]-box[0])*px),int((box[3]-box[1])*px);yy,xx=np.mgrid[0:h,0:w];X,Y=box[0]+xx/px,box[3]-yy/px;z=H(X,Y);gy,gx=np.gradient(z);sl=np.clip(1+(gx-gy)*(.9*px/.14),.72,1.14)
  im=Image.new('RGB',(w,h),'#f5f5f5'if clean else'#f3f1e8');s.im=im;s.d=ImageDraw.Draw(im)
  s.fill(sh.box(*box),'#d3f8e2'if clean else'#e4ecd4')
  for k,c in(('wood','#b9eecf'if clean else'#bcd6a4'),('rural','#f5f5f5'),('sub','#f5f5f5'if clean else'#efe6d2'),('dense','#f5f5f5'if clean else'#e9d8bd'),('park','#b9eecf')):s.fill(LAY[k],c)
  a=np.asarray(im).astype(float)*(sl[...,None]if not clean else np.clip(sl,.93,1.02)[...,None]);s.im=Image.fromarray(np.clip(a,0,255).astype('uint8'));s.d=ImageDraw.Draw(s.im);s.fill(water,'#90daee')
 def t(s,c):c=np.asarray(c)[:,:2];return[((x-s.b[0])*s.k,(s.b[3]-y)*s.k)for x,y in c]
 def fill(s,g,c):
  for q in polys(g):
   s.d.polygon(s.t(q.exterior.coords),fill=c)
 def line(s,g,c,w):
  for q in lines(g):s.d.line(s.t(q.coords),fill=c,width=w,joint='curve')
 def text(s,xy,t,c='#333',z=15,anchor='mm',halo='white'):s.d.text(s.t([xy])[0],t,fill=c,font=FONT(z),anchor=anchor,stroke_width=2,stroke_fill=halo)
if __name__=='__main__':
 out=sys.argv[1];s=Sheet()
 for z0 in range(310,700,15):
  pass
 for k,g in net:
  if k in('avenue','collector'):s.line(g,'#d08a4a'if k=='avenue'else'#e3bd93',2 if k=='avenue'else 1)
 for g in motor:s.line(g,'#c03030',3)
 for g in rail:s.line(g,'#111',2)
 s.line(LAY['wall'].exterior,'#804080',3)
 for i in np.flatnonzero(special):
  n=str(rows[i]['name']);x,y=C[i].x,C[i].y
  if n.startswith('Central ')or n[-1].isdigit():s.d.point(s.t([(x,y)])[0],fill='#a0f');continue
  a=s.t([(x,y)])[0];s.d.ellipse((a[0]-3,a[1]-3,a[0]+3,a[1]+3),fill='#70f');s.d.text((a[0]+4,a[1]-5),n[:16],fill='#50c',font=FONT(9))
 for c in p['centres']:
  s.text(np.array(c['focus'])*1000,c['name'],'#333',12 if c['id']<20 else 9)
 for v in range(-7000,7001,1000):
  s.d.line(s.t([(v,-7000),(v,7000)]),fill='#00000030');s.line(sh.LineString([(v,-7000),(v,7000)]),'#9aa8b8',1);s.line(sh.LineString([(-7000,v),(7000,v)]),'#9aa8b8',1);s.text((v+20,6900),str(v//1000),'#06c',16,'lm');s.text((-6980,v),str(v//1000),'#06c',16,'lm')
 for i in range(len(p['stations'])):s.text(np.array(p['stations'][i]['coordinates'])*1000,'S%d'%i,'#111',13)
 s.im.save(out);print(s.im.size,Z.min(),Z.max());print('special',[str(rows[i]['name'])for i in np.flatnonzero(special)])
 print('bounds dense',LAY['dense'].bounds,'net',unary_union([g for _,g in net]).bounds,'motor',[g.bounds for g in motor],'rail',[g.bounds for g in rail])
