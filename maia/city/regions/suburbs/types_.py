"""The house types. Every function draws one house on h (house.House) inside width W and depth D, front at v = 0, and tells where the door, the drive and the back door are."""
import numpy as np
F=2.75
def lev(h,x0,x1,v0,v1,up=.28):
 """Floor height over the highest ground under a house, and a foot under the lowest."""
 x,v=np.meshgrid(np.linspace(x0,x1,4),np.linspace(v0,v1,4));g=h.g(x,v);g=g[g>-1e8]
 if not len(g):g=np.zeros(1)
 f=float(h.g(np.linspace(x0,x1,5),np.full(5,v0-.5)).max());z=max(f+up,min(float(g.max())+.08,f+1.6));h.z=z;h.lo=float(g.min())-.7;return z
def mass(h,x0,x1,v0,v1,hi,lo=None,foot=True,**k):
 i=h.vol(x0,x1,v0,v1,h.lo if lo is None else lo,hi,**k)
 if foot and lo is None:h.v[i].update(foot=h.z-.04,footc=h.foot,footm=h.footm)
 return i
def pick(R,a):return a[int(R.integers(len(a)))]
def garage(h,i,t,x,v,wide=True,kind=None,n='f'):
 """A garage door in the front of mass i, on the ground outside."""
 R=h.R;k=kind or(pick(R,['d-garage2','d-garagePlain','d-garage2'])if wide else pick(R,['d-garage1','d-carriage']));g=float(h.g([x-1.5,x,x+1.5],[v-.3]*3).max())+.03;tint=pick(R,[h.trim,h.trim,h.acc,'f4f2ea','8a6f55','c9c4b8']);top=h.v[i]['hi'];sy=min(1.12,max(.8,(top-.3-g)/2.35));h.on(i,n,t,g,k,tint,far=tint,force=True,sy=min(1.,sy));
 return g
def front_door(h,i,t,x,v,kinds,side='f',steps=True,lamp=True,sy=1.):
 k=pick(h.R,kinds);h.on(i,side,t,h.z,k,h.acc,far=h.acc,force=True,sy=sy);from_=house_w(k)
 if lamp:h.lamp(i,side,t+from_/2+.35,h.z+1.75)
 n=dict(f=(0,-1),b=(0,1),l=(-1,0),r=(1,0))[side];return h.steps(x,v,h.z,max(1.5,from_+.5),n)if steps else 0.
def house_w(k):
 from house import WIN
 return WIN.get(k,(1.,2.))[0]
def back(h,i,L):
 """The garden side: a wide glass door and plain windows."""
 k=pick(h.R,['d-slide','d-french','d-slide']);t=L*pick(h.R,[.3,.5,.7]);q=h.v[i];ok=h.on(i,'b',t,h.z,k,h.trim,sy=.98);h.back=(q['x0']+t,q['v1'])if ok else None
 if ok:h.steps(q['x0']+t,q['v1'],h.z,2.6,(0,1))
def rise(h,span):return span/2*h.pitch
GAR=['d-garage2','d-garagePlain']
# ---------------------------------------------------------------- suburban houses
def ranch(h,W,D):
 """One floor, garage wing forward, a porch in the corner between."""
 R=h.R;w=min(W,R.uniform(14,17));gw=5.9;p=R.uniform(2.4,4.);d=min(D-p,R.uniform(7.2,8.6));x0,x1=-w/2,w/2;z=lev(h,x0,x1,0,p+d,.18);t=z+F;gx=x1-gw
 if w<11:return tiny(h,W,D)
 a=mass(h,x0,x1,p,p+d,t);b=mass(h,gx,x1,0,p+4,t,tint=h.wall2 if R.random()<.35 else None,foot=False);r=rise(h,d);hipd=R.random()<.45
 if hipd:h.hip(x0,x1,p,p+d,t,r);h.hip(gx,x1,0,p+gw/2+1.2,t,rise(h,gw))
 else:h.gable(x0,x1,p,p+d,t,r,'x',vent='w-louvred'if R.random()<.4 else None,wall=h.gmat,wtint=h.gcol);h.gable(gx,x1,0,p+d/2,t,rise(h,gw),'v',ends='0',wall=h.gmat,wtint=h.gcol,vent=pick(R,['w-louvred','w-round','w-small',None]))
 garage(h,b,gw/2,gx+gw/2,0);pw=min(w-gw-.3,R.uniform(3.5,7.5));pv=p-min(p-.3,R.uniform(1.6,2.4));dx=gx-1.25
 h.deck(gx-pw,gx,pv,p,z-.03,'concrete_t','c9c2b4',col='bdb6a8');s=h.steps(dx,pv,z-.03,1.7);h.plane([(gx-pw-.3,pv-.35,t-.35),(gx+.1,pv-.35,t-.35),(gx+.1,p+.5,t+.12+.5*h.pitch*0),(gx-pw-.3,p+.5,t+.12)]);n=max(1,round(pw/2.6));h.posts([(gx-pw+.15+(pw-.3)*k/n,pv+.15)for k in range(n)],z-.03,t-.47-z+.03,h.post)
 front_door(h,a,dx-x0,dx,p,h.doors,steps=False);L=w-gw
 h.win(a,'f',(L-2.6)*.62,z+.65,'w-picture',None)or h.win(a,'f',(L-2.6)*.5,z+.8,'w-pair',h.shut,h.fbox)
 h.auto(a,'f',[z],h.wins,3.2,1,h.shut,box=h.fbox);back(h,a,w);h.auto(a,'blr',[z],h.wins+['w-small'],3.4,.8);h.auto(b,'r',[z],['w-small','w-slide'],4,.6)
 if R.random()<.6:h.chimney(x0+R.uniform(.2,.45)*w if R.random()<.5 else x0-.2,p+d*.5,h.lo if 0 else t-.5,t+r+.7,mat=h.chm,tint=h.chc)
 return dict(door=(dx,pv-s),drive=(gx+.35,x1-.35,0),d=p+d)
def twofront(h,W,D):
 """Two floors, double garage in front with a gable over it, entry under a tall arch or a small roof."""
 R=h.R;w=min(W,R.uniform(12.2,15))
 if w<10.2:return tiny(h,W,D)
 gw=5.9;p=R.uniform(1.6,3.2);d=min(D-p,R.uniform(9.5,12));x0,x1=-w/2,w/2;z=lev(h,x0,x1,0,p+d,.16);t=z+F;t2=t+2.75;gx=x1-gw;a=mass(h,x0,x1,p,p+d,t2);b=mass(h,gx,x1,0,p+2,t,foot=False,tint=h.wall2 if R.random()<.4 else None,mat='stone_t'if h.stonef and R.random()<.5 else None)
 style=int(R.integers(3));r=rise(h,min(w,d))
 if style<2:h.hip(x0,x1,p,p+d,t2,r)
 else:h.gable(x0,x1,p,p+d,t2,r,'x',wall=h.gmat,wtint=h.gcol)
 if style==0: # upper room stands over the garage
  c=mass(h,gx+.3,x1-.3,p-.9,p+1,t2,lo=t-.02,foot=False);h.gable(gx+.3,x1-.3,p-.9,p+d/2,t2,rise(h,gw-.6),'v',ends='0',wall=h.gmat,wtint=h.gcol,vent=pick(R,['w-round','w-louvred',None]));h.win(c,'f',(gw-.6)/2,t+.75,pick(R,['w-pair','w-arch','w-picture']),h.shut);h.shed(gx,x1,0,p-.85,t,.5*(p-.85)*.8,'b',walls=True)
 elif style==1:h.gable(gx,x1,0,p+.1,t,rise(h,gw),'v',ends='0',wall=h.gmat,wtint=h.gcol,vent='w-round');h.win(a,'f',w-gw/2,t+.95,pick(R,['w-pair','w-sash']),h.shut)
 else:h.hip(gx,x1,0,p+gw/2,t,rise(h,gw)*.8)
 garage(h,b,gw/2,gx+gw/2,0);dx=gx-1.3;L=w-gw
 if L>4.6 and R.random()<.5: # entry tower
  e=mass(h,dx-1.15,dx+1.15,p-1.1,p+1,t+1.5);h.gable(dx-1.15,dx+1.15,p-1.1,p+1,t+1.5,rise(h,2.3),'v',ends='0');s=front_door(h,e,1.15,dx,p-1.1,h.doors);h.win(e,'f',1.15,t-.2,'w-arch'if h.arch else'w-small');dv=p-1.1
 else:
  s=front_door(h,a,dx-x0,dx,p,h.doors);dv=p;ph=t-.25;h.shed(dx-1.5,gx,p-1.5,p,ph-.3,.45,'b',walls=False,ov=.15);h.posts([(dx-1.3,p-1.35)],z-.1,ph-.42-z,h.post)
 h.win(a,'f',(L-2.6)/2,z+.7,pick(R,['w-picture','w-box','w-pair']),h.shut,h.fbox)or h.win(a,'f',(L-2.6)/2,z+.7,'w-sash',h.shut)
 h.auto(a,'f',[t],h.wins,2.7,1,h.shut,box=h.fbox);back(h,a,w);h.auto(a,'blr',[z,t],h.wins+['w-small'],3.,.72)
 return dict(door=(dx,dv-s),drive=(gx+.35,x1-.35,0),d=p+d)
def bungalow(h,W,D):
 """A low house behind a full veranda, wide gable to the street."""
 R=h.R;side=W>13.5;w=min(W-(3.4 if side else 0),R.uniform(8.6,10.8))
 if w<7.5:return tiny(h,W,D)
 sh=-(W-w)/2+.3 if side else 0;x0,x1=sh-w/2,sh+w/2;p=R.uniform(2.3,2.9);d=min(D-p,R.uniform(9,11.5));z=lev(h,x0,x1,0,p+d,.5);t=z+F;a=mass(h,x0,x1,p,p+d,t);st=int(R.integers(3));r=w/2*min(.55,h.pitch)
 h.deck(x0,x1,.1,p,z-.03,'woodGrey'if R.random()<.5 else'concrete_t',col='a59a88',side=h.footm)
 if st==0:h.gable(x0,x1,0,p+d,t,r,'v',ov=.75,gv=.5,wall=h.gmat,wtint=h.gcol,vent=pick(R,['w-round','w-louvred','w-slide']));ph=t
 elif st==1: # main ridge along the street, roof runs down over the veranda, a dormer on it
  r=(p+d)/2*.5;h.gable(x0,x1,0,p+d,t-.1,r,'x',ov=.6,gv=.6,wall=h.gmat,wtint=h.gcol);ph=t-.1;n=1 if w<9.6 else 2
  for k in range(n):h.dorm(sh+(k-(n-1)/2)*3.4,p+.4,t-.1+(p+.4)*r/((p+d)/2)-.15,2.2 if n==1 else 1.6,3.2,kind='slide'if n==1 else'cott',rise=.6)
 else:h.gable(x0,x1,p-.1,p+d,t,r,'v',ov=.7,wall=h.gmat,wtint=h.gcol,vent=pick(R,['w-round','w-louvred']));pw=w*.62;q=x0 if R.random()<.5 else x1-pw;h.gable(q,q+pw,0,p+1,t-.25,pw/2*min(.5,h.pitch),'v',ends='0',ov=.5,wall=h.gmat,wtint=h.gcol);ph=t-.25
 xs=[x0+.35,x0+w*.33,x1-w*.33,x1-.35]if st<2 else[q+.35,q+pw-.35]
 h.beam((min(xs)-.2,.35,ph-.12),(max(xs)+.2,.35,ph-.12),.2,.26,'paint_t',h.trim);h.posts([(x,.35)for x in xs],z-.03,ph-.22-z,h.post if h.post!='steel'else'pier');dx=sh+R.uniform(-.1,.1)*w;s=h.steps(dx,.1,z-.03,1.7)
 if h.post!='pier'or R.random()<.5:
  for u,v in zip(xs[:-1],xs[1:]):
   if not u<dx<v:h.rails(u+.2,.35,v-.2,.35,z-.03)
   else:h.rails(u+.2,.35,max(u+.2,dx-.95),.35,z-.03);h.rails(min(v-.2,dx+.95),.35,v-.2,.35,z-.03)
 front_door(h,a,dx-x0,dx,p,h.doors,steps=False)
 for t_ in(.2,.8):h.win(a,'f',w*t_,z+.7,pick(R,['w-pair','w-sash','w-cott']),h.shut)
 back(h,a,w);h.auto(a,'blr',[z],h.wins+['w-box'if R.random()<.3 else'w-sash'],3.,.8)
 for x in(sh-w*.33,sh+w*.3):
  if R.random()<.55:q_=h.P(x,1.5);k=pick(R,['rocker','porchSwing','rocker']);h.o.put('suburbs-'+k,*q_,z-.03,h.facing(0,-1),tint=h.acc)
 if R.random()<.7:h.chimney(x1+.25,p+d*.4,h.lo,t+r*.8+.6,mat=h.chm,tint=h.chc)
 g=None
 if side:
  cx=x1+1.9
  if R.random()<.45:h.flat(x1+.1,x1+3.4,p+1,p+6.5,z+2.35,.15,.18);h.posts([(x1+3.2,p+1.2),(x1+3.2,p+6.2)],z-.35,2.7,'square')
  g=(x1+.5,x1+3.3,p+6.)
 return dict(door=(dx,.1-s),drive=g,d=p+d,park=g is not None)
def split(h,W,D):
 """Split level: garage under the bedrooms on one side, living room raised half a floor on the other."""
 R=h.R;w=min(W,R.uniform(13,16))
 if w<12:return twofront(h,W,D)
 d=min(D,R.uniform(7.5,9));x0,x1=-w/2,w/2;b=6.2;gx=x1-b;z=lev(h,x0,x1,0,d,.2);g=z;zl=z+1.15;t1=zl+F;t2=z+2*F+.05;z_=z;h.z=zl;a=mass(h,x0,gx,.9,d,t1);h.z=z_;c=mass(h,gx,x1,0,d,t2,foot=False,tint=h.wall2);r=rise(h,d)
 h.gable(x0,gx+.05,.9,d,t1,rise(h,d-.9)*.9,'x',ends='0',wall=h.gmat,wtint=h.gcol);(h.gable(gx,x1,0,d,t2,rise(h,b),'v',wall=h.gmat,wtint=h.gcol,vent='w-louvred')if R.random()<.55 else h.hip(gx,x1,0,d,t2,rise(h,b)))
 garage(h,c,b/2,gx+b/2,0);h.win(c,'f',b*.27,z+F+.8,pick(R,['w-sash','w-pair','w-slide']),h.shut);h.win(c,'f',b*.73,z+F+.8,pick(R,['w-sash','w-slide']),h.shut);h.z=zl;dx=gx-1.1;h.deck(dx-1.3,gx,-.6,.9,zl-.03,'concrete_t','c9c2b4',col='bdb6a8');h.shed(dx-1.3,gx,-.6,.9,t1-.55,.35,'b',walls=False,ov=.2);h.posts([(dx-1.15,-.45)],zl-.03,t1-.68-zl,h.post);front_door(h,a,dx-x0,dx,.9,h.doors,steps=False);s=h.steps(dx,-.6,zl-.03,1.5);h.win(a,'f',(gx-x0-2.4)/2,zl+.55,'w-picture')
 back(h,a,gx-x0);h.auto(a,'bl',[zl],h.wins,3.1,.8);h.auto(a,'l',[z-.9],['w-small'],3,.5);h.auto(c,'br',[z,z+F],h.wins+['w-small'],3.1,.75)
 if R.random()<.6:h.chimney(gx-.5,d*.55,t1-.3,t2+1.2,1.1,mat=h.chm,tint=h.chc)
 return dict(door=(dx,-.6-s),drive=(gx+.4,x1-.4,0),d=d)
def modern(h,W,D):
 """Flat roofs, a dark upper box over a pale long one, glass to the floor, a carport on thin posts."""
 R=h.R;w=min(W,R.uniform(13,17));x0,x1=-w/2,w/2;p=1.4;d=min(D-p,R.uniform(7.5,10));z=lev(h,x0,x1,0,p+d,.15);t=z+2.95;cp=w>12.5;gx=x1-5.6 if cp else x1;two=R.random()<.62;pale=pick(R,['f1efe8','dcd7cc','c9cdcb','e7ddca']);wood=pick(R,['woodDark','wood','woodGrey','cladDark']);a=mass(h,x0,gx,p,p+d,t,mat='render_t',tint=pale);h.trim=pick(R,['2b2e31','f4f2ea','6b6f70']);far={'woodDark':'4e4238','wood':'8f6c48','woodGrey':'8f8a80','cladDark':'34373a'}[wood]
 def raw(i):h.v[i].update(mat=wood,tint='ffffff');return i
 h.flat(x0,gx,p,p+d,t,.75,.26)
 if two:
  u0=x0+R.uniform(.3,.25*w);u1=min(x1-.4,u0+R.uniform(7,9));b=mass(h,u0,u1,p-1.3,p+d-1.5,t+.26+2.75,lo=t+.26,foot=False);h.wood.append((b,wood,far));h.flat(u0,u1,p-1.3,p+d-1.5,t+3.01,.35,.24)
  L=u1-u0;h.win(b,'f',L*.3,t+.5,'w-full');h.win(b,'f',L*.72,t+1.3,'w-strip');h.auto(b,'blr',[t+.4],['w-full','w-strip','w-slide'],3.4,.8);h.box(u0,u1,p-1.3,p,t+.2,t+.27,'paint_t',h.trim,skip='fblrt',under=True)
  for x in(u0+.25,u1-.25):h.box(x-.06,x+.06,p-1.2,p-1.08,z-.5,t+.2,'paintK','ffffff',col='1e2022',skip='t')
 if cp:
  cv=p+.3;h.flat(gx-.1,x1,cv,cv+5.8,t-.35,.1,.2);h.posts([(x1-.15,cv+.2),(x1-.15,cv+5.6),(gx+.3,cv+.2)],z-.25,t-.1-z,'steel');h.box(x1-.3,x1-.15,cv+.5,cv+5.4,z-.5,z+1.9,wood,'ffffff',col=far)
  if R.random()<.5:b=mass(h,gx,x1,cv+2.,cv+5.8,t-.36,foot=False,mat='render_t',tint=pale);garage(h,b,2.8,gx+2.8,cv+2.,kind='d-garageGlass')
 dx=gx-1.4;s=front_door(h,a,dx-x0,dx,p,['d-modern'],lamp=False);L=gx-x0
 for k in range(3):h.win(a,'f',(L-2.6)*(.2+.36*k),z+.05,pick(R,['w-full','w-full','w-strip']))
 if R.random()<.6:h.box(x0-.1,x0+2.5,p-.35,p+.0,z-.6,t+.9,'stone_t','c9bfae',skip='b')
 back(h,a,L);h.auto(a,'blr',[z],['w-full','w-strip','w-slide'],3.3,.8,sill=.1)
 return dict(door=(dx,p-s),drive=(gx+.3,x1-.3,p+.3)if cp else None,d=p+d,park=True)
def farmhouse(h,W,D):
 """Two floors and a steep roof, a cross gable in the middle, a porch round the front."""
 R=h.R;w=min(W-2.2,R.uniform(9,11.5))
 if w<7.6:return tiny(h,W,D)
 p=2.2;d=min(D-p-3,R.uniform(6,7));x0,x1=-w/2-.8,w/2-.8;z=lev(h,x0,x1,0,p+d,.45);t=z+F;t2=t+2.6;a=mass(h,x0,x1,p,p+d,t2);r=d/2*R.uniform(.85,1.1);h.gable(x0,x1,p,p+d,t2,r,'x',vent='w-round',wall=h.gmat,wtint=h.gcol);cw=R.uniform(2.8,3.6);cx=pick(R,[0,0,-.25,.25])*w-.8
 if R.random()<.75:h.gable(cx-cw/2,cx+cw/2,p-.05,p+d/2,t2-.1,cw/2*1.05,'v',ends='0',ov=.3,vent='w-arch'if R.random()<.5 else'w-round')
 else:
  for e in(-1,1):h.dorm(cx+e*2.3,p+.7,t2+.55,1.5,2.2)
 e=x1+(1.9 if R.random()<.6 else 0);h.deck(x0,e,0,p,z-.03,'woodGrey',col='8f8676',side=h.footm);h.shed(x0,e,0,p,t-.35,.6,'b',walls=False,ov=.3)
 if e>x1+.1:h.deck(x1,e,p,p+d*.7,z-.03,'woodGrey',col='8f8676',side=h.footm);h.shed(x1,e,p,p+d*.7,t-.35,.6,'l',walls=False,ov=.3);h.posts([(e-.15,p+d*.68),(e-.15,p+d*.3)],z-.03,t-.45-z,h.post);h.rails(e-.15,.3,e-.15,p+d*.68,z-.03)
 n=max(3,round((e-x0)/2.3));dx=cx;xs=[x0+.15+(e-x0-.3)*k/n for k in range(n+1)];h.posts([(x,.15)for x in xs],z-.03,t-.45-z,h.post if h.post in('turned','square','column')else'turned')
 for u,v in zip(xs[:-1],xs[1:]):
  if v<dx-.8 or u>dx+.8:h.rails(u+.08,.15,v-.08,.15,z-.03)
 front_door(h,a,dx-x0,dx,p,h.doors,steps=False);s=h.steps(dx,0,z-.03,1.8);h.auto(a,'f',[z],['w-sash','w-tall'],2.6,1,h.shut,.45);h.auto(a,'f',[t],['w-sash'],2.6,1,h.shut);b=mass(h,x0+.5,x0+w*.6,p+d,min(D,p+d+4),t,tint=h.wall2);h.gable(x0+.5,x0+w*.6,p+d-.1,min(D,p+d+4),t,1.6,'v',ends='1');back(h,b,w*.6-.5);h.auto(a,'blr',[z,t],h.wins,3,.8);h.auto(b,'lr',[z],h.wins,3,.8);h.chimney(x0+.5,p+d/2,t2+r-.9,t2+r+.9,mat=h.chm,tint=h.chc)
 return dict(door=(dx,-s),drive=None,d=min(D,p+d+4))
def square(h,W,D):
 """A square two-floor house: hipped roof, windows in rows, a small portico, sometimes a side garage."""
 R=h.R;sg=W>14.6;w=min(W-(3.5 if sg else 0),R.uniform(9,11.5))
 if w<8:return tiny(h,W,D)
 o=-(1.75 if sg else 0);x0,x1=o-w/2,o+w/2;p=1.7;d=min(D-p,R.uniform(8,9.5));z=lev(h,x0,x1,0,p+d,.4);t=z+F;t2=t+2.7;low=R.random()<.3;a=mass(h,x0,x1,p,p+d,t2);r=rise(h,min(w,d))*(1. if not low else .8)
 if R.random()<.7:h.hip(x0,x1,p,p+d,t2,r,ov=.65)
 else:h.gable(x0,x1,p,p+d,t2,r,'x')
 if R.random()<.45 and r>1.9:h.dorm(o,p+1.1,t2+1.1*r/(d/2)-.1,1.5,2.,rise=.55)
 h.box(x0-.06,x1+.06,p-.06,p+.0,t-.12,t+.06,'paint_t',h.trim,base=False,skip='b');dx=o;pt=int(R.integers(3));pw=1.5 if pt<2 else w/2-.2
 if pt<2 or R.random()<.5:
  h.deck(dx-pw,dx+pw,.1,p,z-.03,'concrete_t','c9c2b4',col='bdb6a8')
  if pt==0:h.gable(dx-pw,dx+pw,.15,p+.05,t-.3,.75,'v',ends='0',ov=.2,gv=.2)
  else:h.flat(dx-pw,dx+pw,.2,p,t-.35,.15,.22);h.rails(dx-pw,.3,dx+pw,.3,t-.13);h.rails(dx-pw,.3,dx-pw,p,t-.13);h.rails(dx+pw,.3,dx+pw,p,t-.13)
  n=max(1,round(pw/1.5));h.posts([(dx-pw+.2+(2*pw-.4)*k/(2*n-1),.35)for k in range(2*n)],z-.03,t-.35-z,'column'if R.random()<.7 else'square');s=h.steps(dx,.1,z-.03,1.8);dv=.1
 else:s=h.steps(dx,p,z,1.8);dv=p
 front_door(h,a,w/2,dx,p,h.doors,steps=False);m=5 if w>10 else 3
 for k in range(m):
  for zz in(z,t):h.win(a,'f',w*(k+.5)/m,zz+.75,'w-sash'if m==5 else pick(R,['w-pair','w-pair','w-sash']),h.shut,zz>z and h.fbox)
 if sg:
  b=mass(h,x1,x1+3.5,p+1.5,p+7.2,z+2.6,foot=False);h.shed(x1,x1+3.5,p+1.5,p+7.2,z+2.6,.9,'l')if R.random()<.5 else h.gable(x1-.1,x1+3.5,p+1.5,p+7.2,z+2.6,1.3,'v');garage(h,b,1.75,x1+1.75,p+1.5,False)
 back(h,a,w);h.auto(a,'blr',[z,t],['w-sash','w-sash','w-small'],2.9,.8)
 if R.random()<.65:h.chimney(x0-.28,p+d*R.uniform(.35,.6),h.lo,t2+r*.6+.9,mat=h.chm,tint=h.chc)
 return dict(door=(dx,dv-s),drive=(x1+.3,x1+3.2,p+1.5)if sg else None,d=p+d)
def spanish(h,W,D):
 """White plaster and clay tiles: an arched walk, a round-topped door, sometimes a little tower and a front court."""
 R=h.R;w=min(W,R.uniform(12,16))
 if w<10.5:return tiny(h,W,D)
 h.mat='render_t';h.gmat=h.gcol=None;h.wallcol=pick(R,['f3ead9','f0dfc0','ead2b4','f6efe4','e9c9a6','eddcca']);h.wall2=h.wallcol;h.roofm='terracotta_t';h.roofc=pick(R,['a87460','9c6652','b08672','8e6252','a67c66']);h.trim=pick(R,['6a4a34','4b5f58','f3ead9','2f5f6a']);p=3.;d=min(D-p,8.);x0,x1=-w/2,w/2;z=lev(h,x0,x1,0,p+d,.2);t=z+F+.15;g=4.9 if w<14 else 5.7;gx=x1-g;a=mass(h,x0,x1,p,p+d,t,tint=h.wallcol);b=mass(h,gx,x1,0,p+3,t-.2,foot=False,tint=h.wallcol);h.gable(x0,x1,p,p+d,t,d/2*.42,'x',band=False,ov=.55);tw=R.random()<.5
 if tw:
  c=mass(h,gx-.2,gx+3.6,p-.4,p+3.6,t+3.,lo=z,foot=False,tint=h.wallcol);h.hip(gx-.2,gx+3.6,p-.4,p+3.6,t+3.,1.0);h.win(c,'f',1.9,t+1.,'w-arch');h.win(c,'r',2,t+1.,'w-arch');h.win(c,'l',2,t+1.3,'w-small');h.win(c,'b',2,t+1.,'w-arch')
 h.gable(gx,x1,0,p+2,t-.2,g/2*.42,'v',ends='0',band=False,vent='w-round'if R.random()<.5 else None);garage(h,b,g/2,gx+g/2,0,g>5.2,'d-garage2'if g>5.2 else'd-carriage');L=gx-x0;n=max(2,round(L/2.3));tint=h.wallcol;v0=p-2.1
 if R.random()<.65: # arched walk in front
  h.deck(x0,gx,v0,p,z-.03,'terracotta_t','b5694a',col='b0694e');cw=L/n;top=t-.3;c_=np.linspace(0,np.pi,7)
  for k in range(n):
   u0,u1=x0+cw*k,x0+cw*(k+1);m=(u0+u1)/2;r=cw/2-.24;sp=z+1.75;q=[(m-r*np.cos(e),sp+min(r,.75)*np.sin(e))for e in c_];P=[(u0,z-.1),(m-r,z-.1)]+q+[(m+r,z-.1),(u1,z-.1),(u1,top),(u0,top)]
   for v,nn in((v0,-1),(v0+.35,1)):
    h.face([(u0,v,z-.05),(m-r,v,z-.05),(m-r,v,top),(u0,v,top)],(0,nn),tint=tint);h.face([(m+r,v,z-.05),(u1,v,z-.05),(u1,v,top),(m+r,v,top)],(0,nn),tint=tint)
    for(x,y),(x_,y_)in zip(q[:-1],q[1:]):h.face([(x,v,y),(x_,v,y_),(x_,v,top),(x,v,top)],(0,nn),tint=tint)
   for(x,y),(x_,y_)in zip(q[:-1],q[1:]):h.face([(x,v0,y),(x_,v0,y_),(x_,v0+.35,y_),(x,v0+.35,y)],(0,0,-1),tint=tint)
   for x,nx in((m-r,1),(m+r,-1)):h.face([(x,v0,z-.05),(x,v0+.35,z-.05),(x,v0+.35,sp),(x,v0,sp)],(nx,0),tint=tint)
  h.shed(x0,gx,v0,p,top,.35,'b',walls=False,ov=.25);h.face([(x0,v0,z-.05),(x0,p,z-.05),(x0,p,top),(x0,v0,top)],(-1,0),tint=tint)if R.random()<.4 else None;dx=x0+cw*(n-.5);s=h.steps(dx,v0,z-.03,1.5,tint='b5694a');dv=v0
 else:dx=gx-1.5;s=h.steps(dx,p,z,1.8,tint='b5694a');dv=p
 h.on(a,'f',dx-x0,z,'d-arch',h.trim,far='4e3a2c',force=True);h.lamp(a,'f',dx-x0+.9,z+1.8);h.auto(a,'f',[z],['w-arch','w-tall','w-arch'],2.7,1,None,.55);back(h,a,w);h.auto(a,'blr',[z],['w-arch','w-sashB','w-small'],3.,.8)
 if R.random()<.4:h.chimney(x0+w*.3,p+d*.5,t,t+d/2*.42+.8,.8,.8,'render_t',h.wallcol)
 return dict(door=(dx,dv-s),drive=(gx+.3,x1-.3,0),d=p+d)
def longranch(h,W,D):
 """Very low and wide, big eaves, a stone chimney in the middle, a carport at the end."""
 R=h.R;w=min(W,19.)
 if w<13.5:return ranch(h,W,D)
 cp=3.6 if w<16.5 else 5.4;d=min(D,R.uniform(7.,8.5));x0,x1=-w/2,w/2;z=lev(h,x0,x1,0,d,.14);t=z+2.6;gx=x1-cp;a=mass(h,x0,gx,0,d,t);r=d/2*.3
 if R.random()<.5:h.hip(x0,x1,0,d,t,r,ov=.9)
 else:h.gable(x0,x1,0,d,t,r,'x',ov=.95,gv=.8,wall=h.gmat,wtint=h.gcol)
 h.face([(gx,0,t-.02),(x1,0,t-.02),(x1,d,t-.02),(gx,d,t-.02)],(0,0,-1),'woodPale','ffffff',col='a8937a');h.posts([(x1-.2,.25),(x1-.2,d/2),(x1-.2,d-.25)],z-.25,t-z+.22,'square');cx=x0+(gx-x0)*R.uniform(.4,.6);h.box(cx-1.1,cx+1.1,-.3,0,h.lo,t,'stone_t',h.chc,skip='bt');h.chimney(cx,d*.45,t,t+r+.8,1.5,.8,'stone_t',h.chc);dx=gx-1.;L=gx-x0;s=front_door(h,a,L-1.,dx,0,h.doors)
 for q,k in((.14,'w-slide'),(.3,'w-strip'),(.78,'w-picture')):h.win(a,'f',L*q,z+(.6 if k!='w-strip'else 1.5),k)
 h.box(x0+.3,cx-1.3,-.75,-.1,h.lo,z+.25,'brick_t',h.chc,skip='b')
 for x in np.arange(x0+.9,cx-1.5,1.2):h.item(pick(R,['shrubBall','flowerHydrangea','grassBlue','flowerBedRed']),x,-.42,k=.6,full=True,dz=.29)
 back(h,a,L);h.auto(a,'bl',[z],h.wins+['w-strip'],3.2,.8);return dict(door=(dx,-s),drive=(gx+.3,x1-.4,1.),d=d,park=True)
def tudor(h,W,D):
 """A storybook cottage: steep front gable running low on one side, big front chimney, round-topped door."""
 R=h.R;w=min(W,R.uniform(9.5,12))
 if w<8:return tiny(h,W,D)
 p=1.5;d=min(D-p,R.uniform(7,8.5));x0,x1=-w/2,w/2;z=lev(h,x0,x1,0,p+d,.25);t=z+2.65;a=mass(h,x0,x1,p,p+d,t);r=d/2*1.05;h.gable(x0,x1,p,p+d,t,r,'x',vent='w-cott',wall='render_t',wtint='f0e6d2');fw=w*.48;f=mass(h,x1-fw,x1,0,p+2,t,mat=h.chm,tint=h.chc);fr=fw/2*1.35;h.gable(x1-fw,x1,0,p+d/2,t,fr,'v',ends='0',ov=.35,vent='w-cott',wall='render_t',wtint='f0e6d2');c=x1-fw/2
 for e in(-1,0,1):h.beam((c+e*fw*.24,-.1,t+.05),(c+e*fw*.24,-.1,t+fr*(1-abs(e)*.48)-.25),.14,.05,'woodDark','ffffff')
 h.beam((c-fw*.3,-.1,t+fr*.4),(c+fw*.3,-.1,t+fr*.4),.05,.15,'woodDark','ffffff');e=mass(h,x1-fw-1.9,x1-fw,.5,p+1,t-.35,mat=h.chm,tint=h.chc);h.gable(x1-fw-1.9,x1-fw,.5,p+1.6,t-.35,1.5,'v',ends='0',ov=.25,gv=.2,wall='render_t',wtint='f0e6d2');dx=x1-fw-.95;s=h.steps(dx,.5,z,1.4);h.on(e,'f',.95,z,'d-arch','cfc4b0',far='4e3a2c',force=True);h.lamp(e,'f',.28,z+1.8);h.win(f,'f',fw/2,z+.7,pick(R,['w-box','w-pair','w-picture']));cx=x0+1.1;h.chimney(cx,p-.3,h.lo,t+r+1.,1.3,.75,h.chm,h.chc);h.auto(a,'f',[z],['w-cott','w-sash'],2.6,1,h.shut,box=h.fbox);h.dorm(x0+(w-fw)*.55,p+.9,t+.75,1.5,2.4)if w>10.5 else None;back(h,a,w);h.auto(a,'blr',[z],['w-cott','w-sash'],2.8,.85)
 return dict(door=(dx,.5-s),drive=None,d=p+d)
def shedroof(h,W,D):
 """Two slopes that pass each other, upright boards, high strips of glass between."""
 R=h.R;w=min(W,R.uniform(11.5,15))
 if w<10.5:return tiny(h,W,D)
 k=w*.52;x0,x1=-w/2,w/2;d=min(D,R.uniform(8.5,10));z=lev(h,x0,x1,0,d,.2);t=z+F;wood=pick(R,['woodGrey','wood','woodDark']);far={'woodDark':'4e4238','wood':'8f6c48','woodGrey':'8f8a80'}[wood];m=x0+k;a=mass(h,x0,m,0,d*.9,t+.9);b=mass(h,m,x1,1.3,d,t);h.wood+=[(a,wood,far),(b,wood,far)];ra=k*.42;rb=(w-k)*.42;h.shed(x0,m,0,d*.9,t+.9,ra,'r',wall=wood,wtint='ffffff');h.shed(m,x1,1.3,d,t,rb,'l',wall=wood,wtint='ffffff');g=min(5.3,w-k-.1);garage(h,b,(w-k)/2,(m+x1)/2,1.3,g>5,None if g<5.1 else'd-garagePlain');dx=m-1.2;s=front_door(h,a,k-1.2,dx,0,['d-modern','d-craft']);h.win(a,'f',k*.33,z+.15,'w-full');h.win(a,'f',k*.33,z+2.75,'w-strip');h.win(a,'f',k-1.2,z+2.75,'w-small');back(h,a,k);h.auto(a,'bl',[z],['w-full','w-strip','w-slide'],3.2,.85,sill=.3);h.auto(b,'br',[z],['w-strip','w-slide'],3.2,.8)
 return dict(door=(dx,-s),drive=(m+.3,x1-.3,1.3),d=d)
def duplex(h,W,D):
 """Two homes in one, doors side by side or at the ends, each with its own colour."""
 R=h.R;w=min(W,R.uniform(14,18))
 if w<12.5:return square(h,W,D)
 d=min(D-1.6,9.);p=1.6;x0,x1=-w/2,w/2;z=lev(h,x0,x1,0,p+d,.3);t=z+F;t2=t+2.7;a=mass(h,x0,0,p,p+d,t2);b=mass(h,0,x1,p,p+d,t2,tint=h.wall2);h.gable(x0,x1,p,p+d,t2,rise(h,d),'x',wall=h.gmat,wtint=h.gcol)
 for i,sg in((a,-1),(b,1)):
  c=sg*w/4;h.gable(c-1.9,c+1.9,p-.7,p+d/2,t2-.15,1.9,'v',ends='0',ov=.35,vent='w-round');u=mass(h,c-1.9,c+1.9,p-.7,p+1,t2-.15,tint=h.wallcol if sg<0 else h.wall2);h.win(u,'f',1.9,z+.65,'w-picture');h.win(u,'f',1.9,t+.8,'w-pair',h.shut);dx=sg*1.1;h.on(i,'f',w/2-1.1 if sg<0 else 1.1,z,pick(R,h.doors),h.acc if sg<0 else h.trim,far=h.acc,force=True);s=h.steps(dx,p,z,1.5);h.win(i,'f',w/2-1.1 if sg<0 else 1.1,t+.9,'w-sash');h.lamp(i,'f',w/2-2. if sg<0 else 2.,z+1.8)
 h.shed(-2,2,p-1.3,p,t-.35,.45,'b',walls=False,ov=.1);h.posts([(-1.85,p-1.2),(1.85,p-1.2)],z-.3,t-.15-z,h.post);back(h,a,w/2);h.auto(a,'bl',[z,t],h.wins,3,.8);h.auto(b,'br',[z,t],h.wins,3,.8);return dict(door=(0,p-s),drive=None,d=p+d)
def tiny(h,W,D):
 """A small house for a narrow or cut-off plot."""
 R=h.R;w=max(4.5,min(W,8.5));p=min(1.5,max(.9,D-5));d=max(4.,min(D-p,8));x0,x1=-w/2,w/2;z=lev(h,x0,x1,0,p+d,.3);t=z+2.6;a=mass(h,x0,x1,p,p+d,t);ax='v'if R.random()<.6 or w<d*.8 else'x';r=(w if ax=='v'else d)/2*min(.95,h.pitch*1.15);h.gable(x0,x1,p,p+d,t,r,ax,vent='w-round',wall=h.gmat,wtint=h.gcol);dx=x0+w*(.28 if R.random()<.5 else .72);h.shed(dx-1.2,dx+1.2,p-1.3,p,t-.45,.4,'b',walls=False,ov=.1);h.posts([(dx-1.05,p-1.2),(dx+1.05,p-1.2)],z-.3,t-.3-z,h.post);s=front_door(h,a,dx-x0,dx,p,h.doors);h.auto(a,'f',[z],['w-sash','w-cott','w-pair'],2.5,1,h.shut,box=h.fbox);back(h,a,w);h.auto(a,'blr',[z],h.wins,3.,.8);return dict(door=(dx,p-s),drive=None,d=p+d)
# ---------------------------------------------------------------- village houses
def stonehouse(h,W,D,long=False):
 """Stone walls, a steep slate roof with a chimney at each end, small deep windows."""
 R=h.R;w=min(W,R.uniform(10,14));d=min(D,R.uniform(6,7.2))
 if w<7.5:return tiny(h,W,D)
 h.mat='stone_t';h.wallcol=pick(R,['cbbfa8','b9ae9a','d6c8ac','a8a294','c4b08e']);x0,x1=-w/2,w/2;two=R.random()<.6;z=lev(h,x0,x1,0,d,.18);t=z+2.55;T=t+(2.3 if two else .7);a=mass(h,x0,x1,0,d,T);r=d/2*R.uniform(.95,1.2);h.gable(x0,x1,0,d,T,r,'x',gv=.12,ov=.3,band=False)
 for x in(x0+.45,x1-.45):
  if R.random()<.85:h.chimney(x,d/2,T+r-1.,T+r+.9,.95,.7,'stone_t'if R.random()<.5 else'brick_t',h.wallcol if R.random()<.5 else'8c5546')
 dx=x0+w*pick(R,[.5,.32,.66]);s=h.steps(dx,0,z,1.4,tint='b0a793');h.on(a,'f',dx-x0,z,'d-plank',h.acc,far=h.acc,force=True);pc=R.random()
 if pc<.35:h.gable(dx-.95,dx+.95,-1.2,.05,t-.45,.8,'v',ends='0',ov=.2,gv=.15,wall='woodDark',wtint='ffffff',band=False);h.posts([(dx-.8,-1.05),(dx+.8,-1.05)],z-.25,t-.2-z,'log')
 h.auto(a,'f',[z]+([t-.05]if two else[]),['w-stone','w-stone','w-cott'],2.7,1,h.shut if R.random()<.5 else None,box=.35)
 if not two:
  n=max(1,int(w//4))
  for k in range(n):h.dorm(x0+w*(k+.5)/n,.35,T+.1,1.4,2.2)
 b=None
 if D>d+3.5 and R.random()<.6:b=mass(h,x0,x0+w*.45,d,d+3.5,t,tint=h.wall2,mat='render_t');h.shed(x0,x0+w*.45,d,d+3.5,t,1.1,'f')
 back(h,a if b is None else b,w if b is None else w*.45);h.auto(a,'blr',[z]+([t]if two else[]),['w-stone','w-small'],3.2,.7)
 if R.random()<.45:
  for _ in range(2):q=x0+R.uniform(.15,.85)*w;abs(q-dx)>1.6 and h.hang('ivyPanel%d'%R.integers(1,4),q,0,z-.15,(0,-1),off=-.2,full=True)
 return dict(door=(dx,-s-(1.1 if pc<.35 else 0)),drive=None,d=d+(3.5 if b is not None else 0))
def plaster(h,W,D):
 """A plaster farmhouse: two floors, broad hipped tile roof, shutters, a lean-to at the side."""
 R=h.R;ln=W>12.5;w=min(W-(3.2 if ln else 0),R.uniform(8.5,11));d=min(D,R.uniform(7,8.5))
 if w<7:return tiny(h,W,D)
 h.mat='render_t';h.wallcol=pick(R,['ecdcb8','e6c49a','f2ead8','dcb89a','cfd4c2','e9cfae']);h.roofm='terracotta_t'if R.random()<.55 else'roofTile_t';h.roofc=pick(R,['a06c58','8f6450','9c7460','7a6a5a']);o=-1.6 if ln else 0;x0,x1=o-w/2,o+w/2;z=lev(h,x0,x1,0,d,.2);t=z+2.7;T=t+2.55;a=mass(h,x0,x1,0,d,T);r=min(w,d)/2*.62;(h.hip if R.random()<.65 else lambda*q,**k:h.gable(*q,'x'if w>=d else'v',band=False,**k))(x0,x1,0,d,T,r,ov=.6);dx=o;s=h.steps(dx,0,z,1.6,tint='b0a793');h.on(a,'f',w/2,z,pick(R,['d-double','d-panel','d-arch','d-plank']),h.acc,far=h.acc,force=True);m=3 if w<9.8 else 5
 for k in range(m):
  for zz in(z,t):h.win(a,'f',w*(k+.5)/m,zz+.75,'w-sash',h.shut or'shutBoard',zz>z and R.random()<.5)
 if ln:b=mass(h,x1,x1+3.2,1,d,t-.2,mat=h.chm,tint=h.chc);h.shed(x1,x1+3.2,1,d,t-.2,1.2,'l',wall=h.chm,wtint=h.chc);h.on(b,'f',1.6,z-.1,'d-carriage',h.acc,far=h.acc,force=True,sx=.9)
 back(h,a,w);h.auto(a,'blr',[z,t],['w-sash','w-small'],3,.75,'shutBoard');h.chimney(x0+w*.3,d*.5,T+r*.5,T+r+.9,tint=h.chc);return dict(door=(dx,-s),drive=(x1+.3,x1+2.9,1)if ln else None,d=d)
def barnhouse(h,W,D):
 """A barn made into a home: dark boards, tin roof, one tall glass opening."""
 R=h.R;w=min(W,R.uniform(8,9.5));d=min(D,R.uniform(10,13))
 if w<7 or d<8:return tiny(h,W,D)
 x0,x1=-w/2,w/2;z=lev(h,x0,x1,0,d,.15);t=z+3.9;tc=pick(R,['7d2f28','3a3d3f','6b6f62','a59a84','8c4a34']);a=mass(h,x0,x1,0,d,t,mat='clap_t',tint=tc);h.wallcol=tc;h.roofm='sheet_t';h.roofc=pick(R,['5b6064','8a8f90','7a4a3a','3f464c']);r=w/2*.95;h.gable(x0,x1,0,d,t,r,'v',vent='w-round',ov=.35);s=0.
 for e in(-1,1):h.win(a,'f',w/2+e*1.3,z+.05,'w-full');h.win(a,'f',w/2+e*1.3,z+2.6,'w-slide')
 h.on(a,'r',d*.3,z,'d-modern',h.acc,far=h.acc,force=True);h.steps(x1,d*.3,z,1.6,(1,0));h.auto(a,'lr',[z],['w-sash','w-full','w-slide'],3,.8);back(h,a,w);h.chimney(x0+w*.25,d*.7,t+.8,t+r+1.,.45,.45,'sheet_t','3a3d3f');return dict(door=(x1+1.2,d*.3),drive=None,d=d)
def rowhouses(h,W,D):
 """A short row of old cottages, each its own colour, one roof stepping along."""
 R=h.R;w=min(W,18.)
 if w<11:return stonehouse(h,W,D)
 n=max(2,int(w//4.8));u=w/n;d=min(D,7.);x0=-w/2;cols=['f0e6d2','e3b98a','b9c8b0','d98f6c','a8bfd0','e9dcc0','c9a0a0'];R.shuffle(cols);s=0
 for k in range(n):
  a0,a1=x0+k*u,x0+(k+1)*u;z=lev(h,a0,a1,0,d,.16);t=z+2.5;T=t+1.9+.25*(k%2);a=mass(h,a0,a1,0,d,T,mat='render_t'if R.random()<.7 else'stone_t',tint=cols[k%7]);r=d/2*.95;h.roofc=pick(R,['5b6066','6a5a4c','8f5a42']);h.gable(a0,a1,0,d,T,r,'x',gv=.04,ov=.3,band=False);h.chimney(a1-.4,d/2,T+r-.8,T+r+.9,tint='8c5546');h.acc=pick(R,['2f5a46','3d5a73','7a3b30','31363a','8a6a3c']);dt=u*(.27 if k%2 else .73);h.on(a,'f',dt,z,'d-plank',h.acc,far=h.acc,force=True);s=h.steps(a0+dt,0,z,1.2,tint='b0a793');h.auto(a,'f',[z,t-.15],['w-cott','w-cott','w-sash'],2.2,1,None,box=.5);h.auto(a,'blr',[z,t-.15],['w-cott','w-small'],2.4,.8)
 return dict(door=(x0+u*.27 if n%2==0 else 0,-s),drive=None,d=d)
def framed(h,W,D):
 """A house still going up: slab, studs and rafters."""
 R=h.R;w=min(W,R.uniform(10,13));d=min(D,9.5);x0,x1=-w/2,w/2;z=lev(h,x0,x1,0,d,.15);two=R.random()<.5;t=z+(5.5 if two else 2.75);h.box(x0-.15,x1+.15,-.15,d+.15,h.lo,z,'concrete_t','cfc9bd');k=dict(mat='woodPale',tint='ffffff',base=True);B=lambda a,b,s=.1,q=.1:h.beam(a,b,s,q,**k)
 for l in([z+.05,z+2.7]+([z+2.95,t]if two else[])):
  for a,b in(((x0,0),(x1,0)),((x0,d),(x1,d)),((x0,0),(x0,d)),((x1,0),(x1,d))):B((*a,l),(*b,l),.12,.14)
 for x in np.arange(x0,x1+.1,(x1-x0)/10):
  for v in(0,d):B((x,v,z),(x,v,t))
 for v in np.arange(0,d+.1,d/7)[1:-1]:
  for x in(x0,x1,x0+w*.45):B((x,v,z),(x,v,t if x!=x0+w*.45 else z+2.7))
 r=d/2*.5;n=int(w/1.25)
 for i in range(n+1):
  x=x0+w*i/n
  if i>n*.35 or R.random()<.5:B((x,-.4,t-.2),(x,d/2,t+r));B((x,d+.4,t-.2),(x,d/2,t+r));B((x,0,t),(x,d,t),.08,.1)
 B((x0,d/2,t+r),(x1,d/2,t+r),.1,.2)
 if R.random()<.6:h.face([(x1+.06,0,z),(x1+.06,d,z),(x1+.06,d,t),(x1+.06,0,t)],(1,0),'woodPale','ffffff')
 h.v.append(dict(x0=x0,x1=x1,v0=0,v1=d,lo=z,hi=z+.01,mat='concrete_t',tint='cfc9bd',skip='fblr'));return dict(door=(x0-9,-9),drive=(x1-5.5,x1-.4,0),d=d)
TYPES=dict(framed=framed,ranch=ranch,twofront=twofront,bungalow=bungalow,split=split,modern=modern,farmhouse=farmhouse,square=square,spanish=spanish,longranch=longranch,tudor=tudor,shedroof=shedroof,duplex=duplex,tiny=tiny,stonehouse=stonehouse,plaster=plaster,barnhouse=barnhouse,rowhouses=rowhouses)
