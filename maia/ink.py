"""Flat cartography. SVG drawing elements in sheet coordinates, geometry in metres."""
from register import *
from html import escape
from subprocess import run
import itertools,math,textwrap,base64
ink='#172f3a';teal='#12675e';mut='#516873';red='#bc442b';yellow='#ffda72';sky='#acd7e0';sand='#f7f5ec';pale='#e8eee8';leaf='#b3cda4';field='#f2dda0';charcoal='#526a72';rail='#61486d';snow='#fffef9'
def label(x,y,t,size=20,col=ink,b=0,anchor='start',extra=''):
 return f'<text x="{x}" y="{y}" fill="{col}" font-size="{size}" font-weight="{700 if b else 400}" text-anchor="{anchor}" {extra}>{escape(str(t))}</text>'
def paragraph(x,y,t,chars,sz=20,dy=27,color=ink):
 return ''.join(label(x,y+i*dy,l,sz,color) for i,l in enumerate(textwrap.wrap(t,chars,break_long_words=False)))
def box(x,y,w,h,c=sand,e='none',d=1):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" stroke="{e}" stroke-width="{d}"/>'
def stroke(x,y,X,Y,c=ink,d=1,ex=''):return f'<path stroke="{c}" stroke-width="{d}" d="M{x} {y}L{X} {Y}" {ex}/>'
def circle(x,y,r,c=red,e=snow,d=2):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{e}" stroke-width="{d}"/>'
def badge(x,y,s,r=17,c=red):return circle(x,y,r,c)+label(x,y+r*.337,s,r*.95,snow,1,'middle')
def points(arr):return 'M'+' '.join(f'{x:.1f},{y:.1f}' for x,y in arr)
def path(d,c='none',e='none',w=1,ex=''):return f'<path fill="{c}" stroke="{e}" stroke-width="{w}" d="{d}" {ex}/>' if d else ''
def embed(f,x,y,w,h):
 s='image/'+('jpeg' if f.suffix=='.jpg' else 'png')
 return f'<image x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid meet" xlink:href="data:{s};base64,{base64.b64encode(f.read_bytes()).decode()}"/>'
def render(file,w,h,body):
 svg=f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" font-family="Arial, sans-serif" stroke-linejoin="round" stroke-linecap="round">'+box(0,0,w,h,sand)+body+'</svg>'
 file.parent.mkdir(exist_ok=True,parents=True)
 run(['rsvg-convert','-o',str(file)],input=svg.encode(),check=True)
def head(w,t,subtitle,serial):
 return label(46,46,'M A I A    /    FIELD ATLAS     +     '+serial,17,teal,1)+label(44,105,t,48,ink,1)+label(46,144,subtitle,21,mut)+stroke(46,169,w-46,169,ink,2)
def credit(w,h,note=''):
 return stroke(45,h-62,w-45,h-62,mut)+label(45,h-26,'© OpenStreetMap contributors  •  ODbL  /  Geofabrik 30 Dec 2026     +     UTM metres     /     '+note,16,mut)+label(w-45,h-26,'AUTOMATA    /    PRIVATE STUDY',15,teal,1,'end')
def legend(x,y):
 s=''
 for h,c,t in [(126,charcoal,'Roof'),(132,'#cf8654','Arterial'),(115,rail,'Rail'),(123,sky,'Water'),(136,leaf,'Green'),(145,field,'Fields'),(142,'#debaa7','Sites'),(106,'#748385','Local')]:
  s+=box(x,y-14,19,14,c)+label(x+26,y,t,17,mut);x+=h
 return s
def bar(x,y,L,pix):
 return box(x-8,y-21,pix+96,31,snow)+stroke(x,y,x+pix,y,ink,4)+stroke(x,y,x,y-9,ink,2)+stroke(x+pix,y,x+pix,y-9,ink,2)+label(x+pix+10,y,L,15,ink,1)
serial=itertools.count()
class Frame:
 def __init__(self,x,y,w,h,cx,cy,span):
  self.x,self.y,self.w,self.h=x,y,w,h
  self.p=w/span;self.cx=cx;self.cy=cy
  self.b=(cx-w/2/self.p,cy-h/2/self.p,cx+w/2/self.p,cy+h/2/self.p)
 def pos(self,u,v):return self.x+(u-self.b[0])*self.p,self.y+(self.b[3]-v)*self.p
 def border(self,s):
  i='clip'+str(next(serial))
  return f'<clipPath id="{i}">'+box(self.x,self.y,self.w,self.h)+'</clipPath><g clip-path="url(#'+i+')">'+s+'</g>'+box(self.x,self.y,self.w,self.h,'none','#849599',1)
 def geom(self,gs,c='none',e='none',w=1,ex=''):
  if isinstance(gs,sh.Geometry):gs=[gs]
  if not len(gs):return ''
  parts=sh.get_parts(gs)
  if len(parts)==0:return ''
  tor=sh.get_type_id(parts)==3
  rings=sh.get_rings(parts[tor]) if tor.any() else []
  lines=np.concatenate([parts[~tor],rings]) if len(rings) else parts
  arr,idx=sh.get_coordinates(lines,return_index=True)
  if not len(idx):return ''
  arr=(arr-[self.b[0],self.b[3]])*[self.p,-self.p]+[self.x,self.y]
  polys=np.split(arr,np.where(idx[1:]!=idx[:-1])[0]+1)
  d=''.join(map(points,polys))
  return path(d,c,e,w,'fill-rule="evenodd" '+ex)
 def map(self,a,mode='small',base=None):
  small=mode=='small';local=mode!='region';s=box(self.x,self.y,self.w,self.h,'#f8f6ed') if base is None else base
  def read(n):
   _,t,g=a.read(n,self.b,True)
   if not small:
    g=sh.simplify(g,.56/self.p,preserve_topology=False)
   return t,g
  for n,c in [('built','#ebe6da' if small else '#d0c5b9'),('field',field if local else '#efe3b9'),('green',leaf),('site','#ebcebc'),('water',sky)]:
   t,g=read(n)
   if not small:g=g[sh.area(g)*self.p**2>1.8]
   s+=self.geom(g,c,'#c2a968' if n=='field' and local else '#acbda3' if n=='green' and small else 'none',.78)
  t,g=read('flow')
  if not local:g=g[[r.get('waterway') in ['river','canal'] for r in t]]
  s+=self.geom(g,'none','#66acbf',1.8 if small else 1.25)
  if small:
   t,g=read('roof')
   s+=self.geom(g,charcoal,'#fffef6',.35)
   tall=np.array([(metric(r,'height') or 0)>=50 or (metric(r,'building:levels') or 0)>=15 for r in t],bool)
   s+=self.geom(g[tall],ink)
   t,g=read('path');s+=self.geom(g,'none','#aa9d8b',1.04)
  if local:
   t,g=read('street');s+=self.geom(g,'none',snow,4.8 if small else 1.4)+self.geom(g,'none','#71858b' if small else '#8d9394',1.65 if small else .67)
  t,g=read('main')
  if not local:g=g[np.array([r['highway']in ('motorway','trunk','primary','secondary') for r in t],bool)]
  s+=self.geom(g,'none',snow,6 if small else 2.9 if local else 1.7)+self.geom(g,'none','#ce8451' if local else '#b8835f',3.4 if small else 1.6 if local else .9)
  t,g=read('rail');ok=np.array([r['railway']!='subway' and r.get('service')!='yard' and (local or r['railway']=='rail') for r in t],bool);g=g[ok]
  s+=self.geom(g,'none',rail,2.5 if small else 1.3)+self.geom(g,'none',sand,.85 if small else .5,'stroke-dasharray="5 6"')
  return self.border(s)
