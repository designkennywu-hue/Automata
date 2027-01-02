import sys;from patch import *;from PIL import Image,ImageDraw
import contourpy
def draw(G,path,box=(-700,-2300,2700,3500),outl=True,step=4):
 x0,y0,x1,y1=box;s=.36;W,H=int((x1-x0)*s),int((y1-y0)*s);t=lambda c:[((x-x0)*s,H-(y-y0)*s)for x,y in np.asarray(c)[:,:2]]
 a=np.arange(701)*23-8050.;gy,gx=np.gradient(G,23);sh_=np.clip(.72+(-gx*.7+gy*.7)*3.2,0,1)
 X,Y=np.meshgrid(x0+np.arange(W)/s,y1-np.arange(H)/s);from scipy.ndimage import map_coordinates as mc
 q=[(Y+8050)/23,(X+8050)/23];z=mc(G,q,order=1);l=mc(sh_,q,order=1);u=np.clip((z-295)/130,0,1)[...,None]
 c=(np.array([150,175,140])*(1-u)+np.array([225,190,140])*u)*(.35+.75*l[...,None]);im=Image.fromarray(np.clip(c,0,255).astype('uint8'));d=ImageDraw.Draw(im)
 cg=contourpy.contour_generator(a,a,G)
 for v in range(280,480,step):
  for c in cg.lines(v):d.line(t(c),fill=(90,70,50)if v%20 else(40,25,15),width=1 if v%20 else 2)
 for k,w,f in(('streams',2,'#39c'),):
  for g in p[k]:
   for z in sh.get_parts(m(g)):d.line(t(sh.get_coordinates(z)),fill=f,width=w)
 for z in sh.get_parts(m(p['water'])):d.polygon(t(z.exterior.coords),fill='#4aa3d0')
 for g in p['rail']:
  for z in sh.get_parts(m(g)):d.line(t(z.coords),fill='black',width=3)
 for k in('motor','ramp'):
  for g in p['network'][k]:
   for z in sh.get_parts(m(g)):d.line(t(z.coords),fill='#70f',width=3)
 for k,g in net:
  if k in('avenue','collector'):
   for z in sh.get_parts(g):d.line(t(z.coords),fill='#c22'if k=='avenue'else'#e90',width=2)
 if outl:
  for c,r in SPOTS.values():d.line(t(choose(c,r)[1].exterior.coords),fill='#00f',width=3)
 for q in p['centres']:
  x,y=t([np.array(q['focus'])*1000])[0];d.text((x,y),q['name'],fill='white',stroke_width=2,stroke_fill='black')
 im.save(path)
if __name__=='__main__':draw(M[0],'maia/preview80/around.png')
