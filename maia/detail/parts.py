"""Small shapes for street detail: colours, boxes, letters, cars, lamps, signals, trees. Local axes: a forward, b left, h up."""
import numpy as np,shapely as sh
from shapely.geometry import LineString as LS
from functools import lru_cache
def rgb(hexa,mat=0):
 """Any colour as one number, with a finish: 0 matt, 1 shiny, 2 glass, 3 glowing."""
 r,g,b=(int(hexa[i:i+2],16)for i in(0,2,4));return 65536+(round(r/255*31)<<10|round(g/255*31)<<5|round(b/255*31)),float(mat)
def skin(style,tint=0,seed=0):return 128+int(style)+32*int(tint)+512*(int(seed)%64)
def T(tri,c):
 tri=np.asarray(tri,float).reshape(-1,3,3);o=np.zeros((len(tri),3,6));o[:,:,:3]=tri;o[:,:,3]=c[0];o[:,:,4]=c[1];return o
def quad(a,b,c,d,col):return T([[a,b,c],[a,c,d]],col)
def box(a0,a1,b0,b1,h0,h1,col,top=None,base=False):
 p=lambda i,j,k:((a0,a1)[i],(b0,b1)[j],(h0,h1)[k]);q=[quad(p(0,0,0),p(1,0,0),p(1,0,1),p(0,0,1),col),quad(p(1,0,0),p(1,1,0),p(1,1,1),p(1,0,1),col),quad(p(1,1,0),p(0,1,0),p(0,1,1),p(1,1,1),col),quad(p(0,1,0),p(0,0,0),p(0,0,1),p(0,1,1),col),quad(p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),top or col)]
 if base:q.append(quad(p(0,1,0),p(1,1,0),p(1,0,0),p(0,0,0),col))
 return np.concatenate(q)
def frus(a0,a1,b0,b1,h0,a2,a3,b2,b3,h1,col,top=None):
 """A box whose top is smaller than its foot."""
 L=[(a0,b0,h0),(a1,b0,h0),(a1,b1,h0),(a0,b1,h0)];U=[(a2,b2,h1),(a3,b2,h1),(a3,b3,h1),(a2,b3,h1)];return np.concatenate([quad(L[i],L[(i+1)%4],U[(i+1)%4],U[i],col)for i in range(4)]+[quad(*U,top or col)])
def cyl(a,b,h0,h1,r0,r1,col,n=8,cap=True,top=None):
 t=np.arange(n)*2*np.pi/n;c,s=np.cos(t),np.sin(t);L=np.c_[a+r0*c,b+r0*s,np.full(n,h0)];U=np.c_[a+r1*c,b+r1*s,np.full(n,h1)];j=np.roll(np.arange(n),-1);o=[np.stack([L,L[j],U[j]],1),np.stack([L,U[j],U],1)];o=[T(np.concatenate(o),col)]
 if cap:o.append(T(np.stack([np.tile((a,b,h1),(n,1)),U,U[j]],1),top or col))
 return np.concatenate(o)
def tube(p,q,r,col,n=4):
 """A thin round bar between two points."""
 p,q=np.array(p,float),np.array(q,float);d=q-p;d/=np.linalg.norm(d);s=np.cross(d,(0,0,1)if abs(d[2])<.9 else(1,0,0));s/=np.linalg.norm(s);w=np.cross(d,s);t=np.arange(n)*2*np.pi/n+.78;e=np.outer(np.cos(t),s)+np.outer(np.sin(t),w);j=np.roll(np.arange(n),-1);L,U=p+e*r,q+e*r;return T(np.concatenate([np.stack([L,L[j],U[j]],1),np.stack([L,U[j],U],1)]),col)
def wheel(a,b,h,r,w,col,n=10):
 t=np.arange(n)*2*np.pi/n;j=np.roll(np.arange(n),-1);R=np.c_[a+r*np.cos(t),np.full(n,b-w/2),h+r*np.sin(t)];L=R+(0,w,0);o=np.concatenate([np.stack([R,L,L[j]],1),np.stack([R,L[j],R[j]],1),np.stack([np.tile((a,b-w/2,h),(n,1)),R,R[j]],1),np.stack([np.tile((a,b+w/2,h),(n,1)),L[j],L],1)]);return T(o,col)
def put(m,x,y,z,u=(1,0),pitch=0.,s=1.):
 """Stand a local shape in the world: east, north, height, heading, rise per metre forward."""
 o=m.copy();a,b,h=m[:,:,0]*s,m[:,:,1]*s,m[:,:,2]*s;o[:,:,0]=x+u[0]*a-u[1]*b;o[:,:,2]=-(y+u[1]*a+u[0]*b);o[:,:,1]=z+h+a*pitch;return o
# ------------------------------------------------------------ letters: plain strokes on a 4 by 6 grid
G={'A':[[(0,0),(2,6),(4,0)],[(.7,2),(3.3,2)]],'B':[[(0,0),(0,6),(2.6,6),(3.6,5.2),(3.6,4),(2.6,3.2),(0,3.2)],[(2.6,3.2),(4,2.3),(4,.9),(2.8,0),(0,0)]],'C':[[(4,5),(3,6),(1,6),(0,5),(0,1),(1,0),(3,0),(4,1)]],'D':[[(0,0),(0,6),(2.4,6),(4,4.6),(4,1.4),(2.4,0),(0,0)]],'E':[[(4,6),(0,6),(0,0),(4,0)],[(0,3.1),(3.2,3.1)]],'F':[[(4,6),(0,6),(0,0)],[(0,3.1),(3.2,3.1)]],'G':[[(4,5),(3,6),(1,6),(0,5),(0,1),(1,0),(3,0),(4,1),(4,2.8),(2.4,2.8)]],'H':[[(0,0),(0,6)],[(4,0),(4,6)],[(0,3),(4,3)]],'I':[[(0,0),(0,6)]],'J':[[(3.2,6),(3.2,1),(2.4,0),(1,0),(0,1)]],'K':[[(0,0),(0,6)],[(4,6),(0,2.4)],[(1.5,3.7),(4,0)]],'L':[[(0,6),(0,0),(3.6,0)]],'M':[[(0,0),(0,6),(2.3,2.4),(4.6,6),(4.6,0)]],'N':[[(0,0),(0,6),(4,0),(4,6)]],'O':[[(1,0),(0,1),(0,5),(1,6),(3,6),(4,5),(4,1),(3,0),(1,0)]],'P':[[(0,0),(0,6),(2.8,6),(4,5),(4,3.6),(2.8,2.7),(0,2.7)]],'Q':[[(1,0),(0,1),(0,5),(1,6),(3,6),(4,5),(4,1),(3,0),(1,0)],[(2.5,1.6),(4.2,-.4)]],'R':[[(0,0),(0,6),(2.8,6),(4,5),(4,3.8),(2.8,2.9),(0,2.9)],[(2.2,2.9),(4,0)]],'S':[[(4,5),(3,6),(1,6),(0,5),(0,4),(1,3.1),(3,2.9),(4,2),(4,1),(3,0),(1,0),(0,1)]],'T':[[(0,6),(4,6)],[(2,6),(2,0)]],'U':[[(0,6),(0,1),(1,0),(3,0),(4,1),(4,6)]],'V':[[(0,6),(2,0),(4,6)]],'W':[[(0,6),(1.3,0),(2.6,4.4),(3.9,0),(5.2,6)]],'X':[[(0,0),(4,6)],[(0,6),(4,0)]],'Y':[[(0,6),(2,3),(4,6)],[(2,3),(2,0)]],'Z':[[(0,6),(4,6),(0,0),(4,0)]],'&':[[(4,0),(.8,4.4),(1,5.6),(2,6),(2.9,5.3),(2.6,4.2),(.4,2.4),(.1,1),(1,0),(2.4,0),(4,2)]],
'0':[[(1,0),(0,1),(0,5),(1,6),(3,6),(4,5),(4,1),(3,0),(1,0)],[(.6,1),(3.4,5)]],'1':[[(0,4.8),(1.4,6),(1.4,0)]],'2':[[(0,5),(1,6),(3,6),(4,5),(4,3.8),(0,0),(4,0)]],'4':[[(3,0),(3,6),(0,1.8),(4.2,1.8)]],'7':[[(0,6),(4,6),(1.4,0)]]}
@lru_cache(None)
def glyph(ch,w=.9):
 """Triangles of one letter (x, y) with its width, one unit being a sixth of its height."""
 g=sh.union_all([LS(l).buffer(w/2,cap_style='square',join_style='mitre',mitre_limit=1.6)for l in G[ch]]).simplify(.02);t=sh.get_parts(sh.constrained_delaunay_triangles(g));c=sh.get_coordinates(t).reshape(-1,4,2)[:,:3];p,q=c[:,1]-c[:,0],c[:,2]-c[:,0];a=p[:,0]*q[:,1]-p[:,1]*q[:,0];c[a<0]=c[a<0][:,::-1];return c,max(q[0]for l in G[ch]for q in l)
@lru_cache(None)
def word(s,w=.9,down=False):
 """A word, centred on 0. Returns triangles in letter units and its size."""
 o=[];x=0.;y=0.
 for ch in s:
  if ch==' ':x+=3.;y-=4.;continue
  c,wd=glyph(ch,w)
  if down:o.append(c+(-wd/2,y-6));y-=8.
  else:o.append(c+(x,0));x+=wd+2.
 c=np.concatenate(o);lo,hi=c.min((0,1)),c.max((0,1));return c-(lo+hi)/2,hi-lo
def letters(s,wide,high,col,w=.9,down=False):
 """A word on an upright face: a runs along the wall, h up, b out of the wall towards the street."""
 c,z=word(s,w,down);k=min(wide/z[0],high/z[1]);c=c*k;o=np.zeros((len(c),3,3));o[:,:,0]=c[:,:,0];o[:,:,2]=c[:,:,1];return T(o,col)
# ------------------------------------------------------------ things on the street
BLK,STEEL,DARK=rgb('23282b',1),rgb('8e969a',1),rgb('3c4347',1);TYRE=rgb('1c1d1f');GLASS=rgb('243038',2);WHITE=rgb('ecebe4');RED,GRN,AMB=rgb('e23b2e',3),rgb('39c46a',3),rgb('f2b134',3);WOOD=rgb('8a6242');CONC=rgb('a9a79f')
def car(kind,c):
 b=rgb(c,1);L,W,hb,hr=dict(sedan=(4.6,1.8,.86,1.44),hatch=(4.1,1.76,.92,1.5),suv=(4.6,1.88,1.02,1.72),van=(5.0,1.95,1.05,2.15))[kind];l,w=L/2,W/2
 o=[frus(-l+.1,l-.1,-w+.06,w-.06,.2,-l+.04,l-.04,-w+.02,w-.02,.36,rgb('26282a')),frus(-l,l,-w,w,.36,-l+.03,l-.06,-w,w,.6,b),frus(-l+.03,l-.06,-w,w,.6,-l+.14,l-.3,-w+.1,w-.1,hb,b)]
 f0,f1,r0,r1=dict(sedan=(.95,.2,-1.75,-1.1),hatch=(1.05,.35,-1.95,-1.5),suv=(1.05,.4,-2.15,-1.85),van=(1.95,1.45,-2.4,-2.32))[kind]
 o.append(frus(r0,f0,-w+.12,w-.12,hb,r1,f1,-w+.28,w-.28,hr,GLASS,b))
 m=(f0+r0)/2;o+=[box(m-.05,m+.05,s*(w-.2)-.03,s*(w-.2)+.03,hb,hr-.04,b)for s in(1,-1)]
 if kind=='van':o.append(frus(r0-.02,m,-w+.1,w-.1,hb,r1-.02,m,-w+.24,w-.24,hr+.02,b))
 o+=[np.concatenate([wheel(a,s*(w-.09),.33,.33,.22,TYRE),wheel(a,s*(w-.09),.33,.19,.24,STEEL,8)])for a in(l-.85,-l+.85)for s in(1,-1)]
 o+=[box(l-.16,l-.05,s*(w-.34)-.17,s*(w-.34)+.17,.62,.72,rgb('d9dcda',1))for s in(1,-1)]+[box(-l+.03,-l+.12,s*(w-.28)-.13,s*(w-.28)+.13,.66,.78,rgb('a8201c',1))for s in(1,-1)];return np.concatenate(o)
def scooter(c):
 b=rgb(c,1);return np.concatenate([wheel(.62,0,.24,.24,.1,TYRE,8),wheel(-.6,0,.24,.24,.12,TYRE,8),frus(-.85,-.05,-.16,.16,.34,-.9,-.15,-.13,.13,.74,b,rgb('2a2b2d')),box(-.1,.42,-.14,.14,.26,.34,b),frus(.36,.56,-.2,.2,.3,.3,.42,-.14,.14,.98,b),box(.28,.34,-.32,.32,1.0,1.04,BLK)])
def lamp(h=8.5,arm=1.9,c=DARK):return np.concatenate([cyl(0,0,-.3,.5,.16,.13,c,6),cyl(0,0,.5,h,.085,.055,c,6),tube((0,0,h-.05),(0,arm*.6,h+.5),.045,c),tube((0,arm*.6,h+.5),(0,arm,h+.52),.045,c),box(-.13,.13,arm-.1,arm+.62,h+.44,h+.56,c,base=True),box(-.1,.1,arm,arm+.55,h+.42,h+.44,rgb('f6efd6',3),base=True)])
def globe(c=BLK):return np.concatenate([cyl(0,0,-.3,.45,.17,.11,c,8),cyl(0,0,.45,3.5,.06,.05,c,6),cyl(0,0,3.5,3.62,.14,.14,c,8),cyl(0,0,3.62,3.84,.15,.24,rgb('f3ead0',3),8,False),cyl(0,0,3.84,4.08,.24,.13,rgb('f3ead0',3),8)])
def head(a,b,h,on,c=BLK):
 """Three signal lamps facing backwards along a."""
 o=[box(a-.14,a+.14,b-.17,b+.17,h,h+1.05,c,base=True)]
 for i,k in enumerate((GRN,AMB,RED)):
  lit=k if on==i else rgb(('1d3a28','4a3a18','4a1c18')[i]);z=h+.2+i*.32;t=np.arange(8)*np.pi/4;e=np.c_[np.full(8,a-.15),b+.11*np.cos(t),z+.11*np.sin(t)];o+=[T(np.stack([np.tile((a-.15,b,z),(8,1)),np.roll(e,-1,0),e],1),lit),box(a-.28,a-.14,b-.14,b+.14,z+.12,z+.14,c)]
 return np.concatenate(o)
def signal(arm,on,name='',c=BLK):
 """Pole at the kerb, arm reaching left over the lanes, lamps facing the traffic that comes along a."""
 return np.concatenate([cyl(0,0,-.3,.4,.2,.16,c,8),cyl(0,0,.4,6.1,.11,.08,c,8),tube((0,0,5.7),(0,arm,6.),.06,c,5),head(0,arm-.1,5.35,on,c),head(0,.34,3.1,on,c),box(-.05,-.02,arm*.45-.75,arm*.45+.75,5.95,6.35,rgb('1f6b46'),base=True)]+([_board(name,arm*.45)]if name else[]))
def _board(t,b):
 w=letters(t.upper(),1.35,.22,WHITE);o=w.copy();o[:,:,0]=-.065;o[:,:,1]=b-w[:,:,0];o[:,:,2]=w[:,:,2]+6.15;return o
def sign(kind):
 o=[cyl(0,0,-.3,2.75,.035,.035,STEEL,5)];t=np.arange(12)*np.pi/6
 if kind in('no','speed'):
  for r,c,e in((.32,rgb('c9342b'),-.05),(.25,rgb('f2f1ea')if kind=='speed'else rgb('2f5fa8'),-.06)):p=np.c_[np.full(12,e),r*np.cos(t),2.45+r*np.sin(t)];o.append(T(np.stack([np.tile((e,0,2.45),(12,1)),np.roll(p,-1,0),p],1),c))
  o.append(box(-.05,-.04,-.3,.3,2.15,2.17,STEEL))
 elif kind=='walk':o+=[box(-.06,-.04,-.33,.33,2.1,2.76,rgb('2f5fa8'),base=True),T([[(-.07,0,2.68),(-.07,-.25,2.2),(-.07,.25,2.2)][::-1]],rgb('f2f1ea'))]
 else:o+=[box(-.06,-.04,-.28,.28,2.0,2.75,rgb('2c6e49'),base=True)]
 return np.concatenate(o)
def bench():return np.concatenate([box(-.9,.9,-.2,-.08,.42,.47,WOOD,base=True),box(-.9,.9,-.04,.08,.42,.47,WOOD,base=True),box(-.9,.9,.12,.24,.42,.47,WOOD,base=True),box(-.9,.9,.26,.3,.6,.72,WOOD,base=True),box(-.9,.9,.27,.31,.78,.9,WOOD,base=True)]+[box(s-.04,s+.04,-.2,.3,0,.42,BLK)for s in(-.7,.7)]+[box(s-.03,s+.03,.27,.33,.42,.9,BLK)for s in(-.7,.7)])
def bin_():return np.concatenate([cyl(0,0,0,.92,.24,.27,rgb('36513f',1),8),cyl(0,0,.92,1.02,.29,.2,BLK,8)])
def bollard():return np.concatenate([cyl(0,0,-.2,.85,.085,.075,BLK,7),cyl(0,0,.85,.95,.1,.05,BLK,7)])
def cabinet(c='8d9a92'):return np.concatenate([box(-.55,.55,-.24,.24,0,.1,CONC),box(-.52,.52,-.21,.21,.1,1.35,rgb(c)),box(-.56,.56,-.25,.25,1.35,1.41,rgb(c)),box(-.01,.01,-.22,-.21,.15,1.3,BLK)])
def hydrant():c=rgb('c23b2c',1);return np.concatenate([cyl(0,0,0,.55,.11,.1,c,7),cyl(0,0,.55,.72,.13,.04,c,7),box(-.2,.2,-.05,.05,.36,.47,c)])
def planter(w,d,h=.55,c='a59f94'):
 o=[box(-w/2,w/2,-d/2,d/2,0,h,rgb(c),rgb('4b3d30'))];r=np.random.default_rng(int(w*100+d*10))
 for _ in range(max(2,int(w*d*1.6))):a,b,q=r.uniform(-w/2+.25,w/2-.25),r.uniform(-d/2+.2,d/2-.2),r.uniform(.22,.42);o+=[cyl(a,b,h-.02,h+q*.9,q*.7,q,rgb('4f7a45'),6,False),cyl(a,b,h+q*.9,h+q*1.7,q,q*.3,rgb('5f8c4c'),6)]
 return np.concatenate(o)
def shelter(name='CITY'):
 r=rgb('e9ebe8',1);o=[box(-2.3,2.3,-.1,1.55,2.55,2.66,r,base=True)]+[box(a-.05,a+.05,1.3,1.4,0,2.55,DARK)for a in(-2.1,0,2.1)]+[box(-2.1,2.1,1.33,1.36,.35,2.2,rgb('8fa6ac',2),base=True),box(-2.16,-2.12,.35,1.33,.35,2.2,rgb('8fa6ac',2),base=True),box(1.7,2.3,.2,.32,.3,2.1,DARK,base=True),box(-1.5,1.1,.95,1.25,.44,.5,WOOD,base=True)]+[box(a-.03,a+.03,1.,1.2,0,.44,DARK)for a in(-1.2,.8)]
 return np.concatenate(o)
def table(c):
 o=[cyl(0,0,0,.04,.24,.22,BLK,8),cyl(0,0,.04,.72,.03,.03,BLK,5),cyl(0,0,.72,.75,.38,.38,rgb('d8cfbd'),10)]
 for s in(1,-1):o+=[box(s*.72-.2,s*.72+.2,-.2,.2,.43,.47,WOOD,base=True),box(s*.9-.02,s*.9+.02,-.2,.2,.47,.88,WOOD,base=True)]+[box(s*.72+i-.02,s*.72+i+.02,j-.02,j+.02,0,.43,BLK)for i in(-.17,.17)for j in(-.17,.17)]
 if c:o+=[cyl(0,0,.75,2.5,.025,.025,WOOD,5),cyl(0,0,2.2,2.7,1.45,.05,rgb(c),8,False),T(cyl(0,0,2.2,2.69,1.44,.05,rgb(c),8,False)[:,::-1,:3],rgb(c))]
 return np.concatenate(o)
def stall(c,d):
 o=[box(-1.3,1.3,-.55,.55,.75,.85,WOOD,base=True)]+[box(a-.04,a+.04,b-.04,b+.04,0,2.3 if b>0 else 2.05,WOOD)for a in(-1.25,1.25)for b in(-.7,.7)]
 for i in range(8):
  a,b=-1.45+i*.3625,-1.45+(i+1)*.3625;k=rgb(c if i%2 else d);q=[(a,-1.05,1.98),(b,-1.05,1.98),(b,.85,2.45),(a,.85,2.45)];o+=[quad(*q,k),quad(*q[::-1],k)]
 r=np.random.default_rng(len(c)+int(c[:2],16));o+=[box(a-.24,a+.24,b-.2,b+.2,.85,.97+r.uniform(0,.12),rgb(r.choice(['d9a33a','b8432f','6f9a45','d8d0b8','8c4a6b','c96f35'])))for a in(-.95,-.4,.15,.7)for b in(-.25,.25)];return np.concatenate(o)
def kiosk(c):return np.concatenate([box(-1.2,1.2,-.9,.9,0,.25,CONC),box(-1.15,1.15,-.85,.85,.25,2.5,rgb(c)),box(-1.5,1.5,-1.3,1.1,2.5,2.62,DARK,base=True),box(-.95,.95,-.9,-.84,1.,2.1,rgb('f0dfb0',3),base=True),box(-1.,1.,-1.15,-.85,.92,1.,WOOD,base=True)])
def pole():return np.concatenate([cyl(0,0,-.5,9.6,.17,.11,CONC,7),box(-.06,.06,-.95,.95,8.9,9.02,DARK,base=True),box(-.06,.06,-.7,.7,8.2,8.3,DARK,base=True),cyl(.0,.36,6.9,7.8,.2,.2,rgb('9aa2a4',1),8),box(-.14,.14,-.34,-.14,3.4,4.,rgb('a7ada8'),base=True)])
def flag(c,d):return np.concatenate([cyl(0,0,0,11,.08,.05,rgb('dfe2e0',1),6),cyl(0,0,11,11.2,.1,.03,rgb('d8b04a',1),6)]+[np.concatenate([quad((i*.5+.05,.12*np.sin(i*1.3),9.2),(i*.5+.55,.12*np.sin((i+1)*1.3),9.15),(i*.5+.55,.12*np.sin((i+1)*1.3),10.7),(i*.5+.05,.12*np.sin(i*1.3),10.75),rgb(c if i<2 or i>3 else d)),quad((i*.5+.05,.12*np.sin(i*1.3),10.75),(i*.5+.55,.12*np.sin((i+1)*1.3),10.7),(i*.5+.55,.12*np.sin((i+1)*1.3),9.15),(i*.5+.05,.12*np.sin(i*1.3),9.2),rgb(c if i<2 or i>3 else d))])for i in range(6)])
# ------------------------------------------------------------ trees: several leafy masses on a branching trunk
def _ico():
 p=(1+5**.5)/2;v=np.array([(-1,p,0),(1,p,0),(-1,-p,0),(1,-p,0),(0,-1,p),(0,1,p),(0,-1,-p),(0,1,-p),(p,0,-1),(p,0,1),(-p,0,-1),(-p,0,1)],float);f=np.array([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]);t=v[f]/np.linalg.norm(v[0]);a,b,c=t[:,0],t[:,1],t[:,2];n=lambda q:q/np.linalg.norm(q,axis=1)[:,None];ab,bc,ca=n(a+b),n(b+c),n(c+a);return np.concatenate([np.stack(q,1)for q in((a,ab,ca),(ab,b,bc),(ca,bc,c),(ab,bc,ca))])
ICO=_ico()
def tree(x,y,r,z,R,kind=0):
 """Crown about r metres in radius, its middle 2.1 r above the ground."""
 leaf=(60,61,63,62)[kind];o=[];base=r*1.05;n=6 if r>2.2 else 4;cs=[((0,0,r*2.05),.78)]
 for i in range(n):a=i*2*np.pi/n+R.uniform(-.4,.4);cs.append(((np.cos(a)*r*.56,np.sin(a)*r*.56,r*(1.55+R.uniform(-.12,.45))),R.uniform(.46,.62)))
 for i,(c,k)in enumerate(cs):
  q=ICO*(k*r*np.array([1,1,.82]));w=np.sin(q[...,0]*5/r+i)*np.cos(q[...,1]*6/r+i*2)*np.sin(q[...,2]*5.5/r+i);j=np.sin(q[...,0]*23.1+q[...,1]*37.7+q[...,2]*51.3+i*7)*.5+.5;o.append(T(q*(.86+.14*w+.26*j)[...,None]+np.array(c),(leaf if i%3 else leaf+(0 if leaf>61 else 0),0.)))
 b=(11,0.);t=[cyl(0,0,-.35,base,r*.085+.05,r*.06+.03,b,6,False)]+[tube((0,0,base*.92),np.array(c)*(.9,.9,.96),r*.03+.02,b)for c,_ in cs[1:n+1:2]];return[('grove','crown',put(np.concatenate(o),x,y,z)),('grove','wood',put(np.concatenate(t),x,y,z))]
