import sys,json,gzip,numpy as np,shapely as sh
from shapely.geometry import shape
from scipy.ndimage import gaussian_filter as gf,map_coordinates as mc,zoom
from PIL import Image,ImageDraw,ImageFont
D,O=sys.argv[1:3];font=lambda n,b=0:ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',n,index=b)
p=json.load(gzip.open('maia/plan-77.json.gz'));T=np.load('maia/levels-64b.npz')['metres'][0].astype(float);N=np.load('maia/ground-79.npz')['metres'][0].astype(float);G=np.load(D+'/../study/h2.npz')['S1']
ink='#1d2b2f';mut='#56646a';W0=2400;im=Image.new('RGB',(W0,4900),'#faf8f3');d=ImageDraw.Draw(im)
d.text((50,36),"Maia's new base, second draft: hills shaped from real ground",fill=ink,font=font(50,1))
d.text((50,100),'2D draft for your approval. Left is today, right is new. Streets, river, railway, stations, motorway, fort and Old Town walls have not moved.',fill=mut,font=font(28))
x0,y0,x1,y1=-4.2,-3.9,5.2,4.3;w=1130;sc=w/(x1-x0);h=int((y1-y0)*sc);st=[0,.08,.2,.38,.62,1];cols=[(190,218,200),(226,234,190),(246,222,148),(234,172,104),(198,112,84),(140,84,88)]
xs=x0+(np.arange(w)+.5)/sc;ys=y1-(np.arange(h)+.5)/sc;YY,XX=np.meshgrid((ys+8.05)/.023,(xs+8.05)/.023,indexing='ij')
def mp(Z,ox,oy):
  q=mc(gf(Z,.8),[YY,XX],order=1);gy,gx=np.gradient(q,1000/sc);s=np.clip(1-(gx*.7+gy*.7)*3.2,.5,1.25);v=np.clip((q-300)/110,0,1);c=np.stack([np.interp(v,st,[k[a]for k in cols])*s for a in range(3)],-1).clip(0,255).astype('uint8')
  a=Image.fromarray(c);l=ImageDraw.Draw(a);P=lambda g:[((u-x0)*sc,(y1-v)*sc)for u,v in sh.get_coordinates(g)]
  for g in sh.get_parts(shape(p['water'])):l.polygon(P(g.exterior),fill=(84,140,200))
  for g in p['streams']:l.line(P(shape(g)),fill=(84,140,200),width=3)
  for k,ww in(('lane',1),('local',1),('collector',2),('avenue',4)):
    for g in p['network'][k]:l.line(P(shape(g)),fill=(255,255,255),width=ww)
  for g in p['network']['motor']:l.line(P(shape(g)),fill=(190,70,60),width=5)
  for g in p['rail']:l.line(P(shape(g)),fill=(40,40,40),width=3)
  for n,f in((q['name'],q['focus'])for q in p['centres']if q['name']in('Exchange','Lantern Market','Central','High Court','North Steps','East Halt','Garden Town','Scales','South Common','Reservoir','Glasshouse','Kiln Yards','West Mill')):
    u,v=(f[0]-x0)*sc,(y1-f[1])*sc;b=l.textbbox((u,v),n,font=font(21,1),anchor='mm');l.rectangle((b[0]-5,b[1]-3,b[2]+5,b[3]+3),fill='#faf8f3');l.text((u,v),n,fill=ink,font=font(21,1),anchor='mm')
  im.paste(a,(ox,oy))
mp(T,50,200);mp(N,1220,200);d.text((50,160),'Today',fill=ink,font=font(30,1));d.text((1220,160),'New',fill=ink,font=font(30,1))
y=200+h+18
for i,t in enumerate(('300 m','','','','','410 m and up')):d.rectangle((50+i*70,y,120+i*70,y+22),fill=cols[i])
d.text((480,y-2),'green 300 m, dark red 410 m and up',fill=mut,font=font(24))
y+=62;d.text((50,y),'Pattern check: Maia next to real cities. Same size (9.4 km wide), same colours, no streets',fill=ink,font=font(32,1));y+=50
K=np.load(D+'/kanto.npy').astype(float);ww=730;hh=int(ww*h/w)
def bare(Z,sea=None,lo=0):
  q=gf(Z,.8);gy,gx=np.gradient(q,23);s_=np.clip(1-(gx*.7+gy*.7)*3.2,.5,1.25);v=np.clip((q-lo)/110,0,1);c=np.stack([np.interp(v,st,[k[a]for k in cols])*s_ for a in range(3)],-1).clip(0,255).astype('uint8')
  if sea is not None:c[sea]=(84,140,200)
  return Image.fromarray(c[::-1]).resize((ww,hh),Image.LANCZOS)
j0,j1,i0,i1=[int((v+8.05)/.023)for v in(y0,y1,x0,x1)]
from rasterio.features import rasterize;from rasterio.transform import Affine
wm=rasterize([(shape(g).buffer(.012)if g['type']!='Polygon'and g['type']!='MultiPolygon'else shape(g),1)for g in[p['water']]+list(p['streams'])],(701,701),transform=Affine(.023,0,-8.0615,0,.023,-8.0615)).astype(bool)
nj,ni=j1-j0,i1-i0
def real(j,i):
  k=K[j:j+nj,i:i+ni];return bare(k,k<=.3,np.percentile(k[k>.3],3))
for n_,(t_,im_)in enumerate((('Maia, new',bare(N[j0:j1,i0:i1],wm[j0:j1,i0:i1],300)),('Real: Yokohama, around Kohoku',real(1172,1596)),('Real: Kawasaki, around Miyamae',real(1422,1446)))):
  X_=50+n_*(cell_:=785);d.text((X_,y),t_,fill=ink,font=font(25,1));im.paste(im_,(X_,y+36))
y+=hh+70;d.text((50,y),'Side views, 3 km long, heights drawn 5 times taller',fill=ink,font=font(32,1));y+=52
def pr(Z,a,b):
  t=np.linspace(0,1,300)[:,None];q=np.array(a)*(1-t)+np.array(b)*t;return mc(Z,[(q[:,1]+8.05)/.023,(q[:,0]+8.05)/.023],order=1)
cell=730
for c,(n,a,b)in enumerate((('Exchange, west to east',(.3,-.62),(3.3,-.62)),('North Steps and High Court, west to east',(-.3,1.75),(2.7,1.75)),('Southern districts, west to east',(-.9,-2.35),(2.1,-2.35)))):
  X=50+c*(cell+55);d.text((X,y),n,fill=ink,font=font(25,1));A,B=pr(gf(T,1),a,b),pr(gf(N,1),a,b);lo=min(A.min(),B.min())-3;s=cell/3000*5;base=y+190
  f=lambda V:[(X+i/299*cell,base-(v-lo)*s)for i,v in enumerate(V)]
  d.polygon(f(B)+[(X+cell,base),(X,base)],fill='#b9cdb0');d.line(f(B),fill='#33663f',width=4);d.line(f(A),fill='#b0482f',width=3)
X=50;y+=205;d.line((X,y+14,X+50,y+14),fill='#33663f',width=5);d.text((X+62,y),'new',fill=mut,font=font(24));d.line((X+150,y+14,X+200,y+14),fill='#b0482f',width=4);d.text((X+212,y),'today',fill=mut,font=font(24))
y+=60;d.text((50,y),'Standing in the street, camera level. Same spot, today and new',fill=ink,font=font(32,1));y+=54
for n,k in(('Exchange','Exchange: climbs about 22 m over 330 m, to a crest'),('LanternMarket','Lantern Market: climbs about 9 m over 330 m'),('NorthSteps','North Steps: climbs about 31 m over 330 m')):
  d.text((50,y),k,fill=ink,font=font(25,1));y+=36
  for j in(0,1):
    a=Image.open(D+f'/v-{n}-{j}.png').crop((0,20,940,410));im.paste(a.resize((1130,469)),(50+j*1170,y))
  y+=490
print(y);im.crop((0,0,W0,y+20)).save(O+'/review.png')
