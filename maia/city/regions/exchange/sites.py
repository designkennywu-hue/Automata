"""The places of the Exchange made by hand. Each function takes (R, M): the region before it runs, and a Make that writes into it."""
import sys;sys.path[:0]=['maia/exchange']
import court as E
from ex import *
L1,L2,L3=E.L1,E.L2,E.L3;C=Frame(E.A,E.ax) # the court: s runs from the head of Climb Street to the avenue, v to the east
CREAM,WARM,PALE,GREY='e0dfda','d8d0bf','f1e6d0','bdbfbf';GREEN='5f8f80';BR=rgb('6b4a2c');DARK=rgb('2b2e31')
def light(M,g,z,m='lampWarm'):M.carpet(g,m,z=z,up=0);M.lid(g,z-.012,rgb('ffe2b0'),True,m=3)
def trees(M,pts,names,sc=1.,grate=True,z=None):
 for i,p in enumerate(pts):
  M.put(names[i%len(names)],*p,z,a=i*2.4,sx=sc*(.92+.05*(i*7%5)),seed=i*13)
  if grate:M.put('treeGrate',*p,z,sx=1.3)
def bed(M,g,z,h=.5,seed=1,kind='mix',edge=.35):
 """A raised bed with a stone edge to sit on, planted."""
 rim=g.difference(g.buffer(-edge,join_style='mitre'));M.block(rim,z-.3,z+h,st(CREAM),SLAB);soil=g.buffer(-edge,join_style='mitre');M.lid(soil,z+h-.12,GRASS);M.carpet(soil,'mulch'if kind=='green'else'grass',z=z+h-.1,up=0);r=np.random.default_rng(abs(seed)+7);inn=soil.buffer(-.45)
 if inn.is_empty:return
 x0,y0,x1,y1=inn.bounds;n=int(inn.area/(1.35 if kind!='lawn'else 9));q=np.c_[r.uniform(x0,x1,n*3),r.uniform(y0,y1,n*3)];q=q[sh.contains_xy(inn,q)][:n];N=dict(mix=['shrubBall','flowerBedWhite','grassBlue','shrubPurple','flowerHydrangea','coverFern','flowerBedPurple'],rose=['flowerRose','shrubBall','flowerBedRed','grassTuft','flowerBedYellow'],green=['coverFern','shrubLaurel','coverIvy','grassGreen','shrubJuniper'],lawn=['grassTuft','grassTuft','flowerBedMeadow'])[kind]
 if inn.area>40:
  for w in polys(soil.buffer(-.35),2):
   for ring in[w.exterior,*w.interiors]:
    for t in np.arange(0,ring.length,.85):M.put('shrubBall',*np.array(ring.interpolate(t).coords[0]),z+h-.16,a=t*2,sx=.52,sy=.5,seed=int(t*9)%4096)
 for i,p in enumerate(q):M.put(N[int(r.integers(len(N)))],*p,z+h-.14,a=r.uniform(0,6),sx=r.uniform(.5,.8),seed=int(r.integers(4096)))
def cafe(M,pts,n,par='c8452f',z=None,every=2):
 T=['cafeMetal','cafeBentwood','cafeFolding']
 for i,p in enumerate(pts):
  M.put(T[i%3],*p,z,a=yaw(n)+.5*((i*5)%7-3)/3,seed=i)
  if i%every==0:M.put(['parasolSquare','parasolRound'][(i//every)%2],*(A_(p)+A_([.55,.5])),z,tint=par if isinstance(par,str)else par[i%len(par)])
# ---------------------------------------------------------------- 1. the Exchange Tower, with a hall straight through its foot
def tower(R,M):
 g=E.X.BASE;gate=C.rect(10,60,-6,6);wings=polys(g.difference(gate.buffer(.01)),5);S0=E.X.SHAFT
 def stack(b):
  F_=3.85;o=[dict(p=w,lo=L1-.6,fr=L1+.05,gh=6.2,n=1,F=5.0,par=0.)for w in wings]
  o.append(dict(p=g,lo=L1+11.25,fr=L1+11.25,n=2,F=3.9,par=1.2,under=1,roof='step',tier=0));z=L1+19.05
  for k,(ins,n)in enumerate(((0,24),(1.9,9),(4.2,5))):
   p=S0.buffer(-ins,join_style='mitre')if ins else S0;o.append(dict(p=p,lo=z-.02,fr=z,n=n,F=F_,par=1.5,tier=k+1,roof='step'if k<2 else'flat'));z+=n*F_
  return o
 def extra(m,b,B):
  z=B[-1]['hi'];T=b['spec']['tint'];top=B[-1]['p'];m.frustum(top.buffer(-1.2,join_style='mitre'),z,top.buffer(-3.2,join_style='mitre'),z+6,st(T),'ashlar_t',T);c=C.p(35);m.put('exchange-tempietto',*c,z+6,sx=1.45,tint=T);m.put('exchange-spire',*c,z+6+25,sx=1.1);m.turned([(4.6,0),(4.6,11.6),(3.6,15),(.6,17),(.2,42)],*c,z+6,rgb('7d9c8f'),16)
  for q in(B[-3],B[-2],B[-1]):
   for a in np.array(q['p'].buffer(-1.2,join_style='mitre').exterior.coords)[:4]:m.put('exchange-pinnacle',*a,q['hi']-.2,sx=1.35,tint=T);m.block(Pt(*a).buffer(1.1,quad_segs=1),q['hi']-.3,q['hi']+4,st(T))
 b=own(R,g,C.p(75),stack,h=200,extra=extra,fam='pier',tint='f2ead8',use='office',shops=False,name='THE EXCHANGE',roof='flat',balcony=False,escape=0,pipe=0,ac=0,wallsign=0,climber=0)
 # inside: marble, columns along both walls, a coffered ceiling with light, desks and seats
 z=L1;top=L1+11.25;M.carpet(C.rect(18,52,-5.9,5.9),'marble',z=z,up=.02)
 for s in np.arange(19.5,52,3.9):M.carpet(C.rect(s,s+.5,-5.9,5.9),'graniteDark',z=z,up=.028)
 M.carpet(C.rect(18,52,-.3,.3),'brass',z=z,up=.034);M.carpet(C.disc(35,0,3.2),'graniteDark',z=z,up=.036);M.carpet(C.disc(35,0,2.7),'brass',z=z,up=.042);M.carpet(C.disc(35,0,2.3),'marble',z=z,up=.048)
 for s in np.arange(20,52,5.):
  for v in(-5.05,5.05):M.put('exchange-column-giant',*C.p(s,v),z,sx=.72,sy=1.06,tint=PALE);M.block(C.rect(s-.45,s+.45,v-.45,v+.45),z,top,st(WARM))
  M.block(C.rect(s-.4,s+.4,-5.9,5.9),top-.9,top+.01,st(WARM),under=True)
  if s<47:light(M,C.rect(s+1.5,s+3.5,-3.6,-2.2),top-.05);light(M,C.rect(s+1.5,s+3.5,2.2,3.6),top-.05)
 for s in(27.5,35,42.5):M.put('exchange-pendant',*C.p(s),top-4.1,sx=1.5)
 for s,v,a in((24.5,-3.7,1),(24.5,3.7,-1)):M.put('exchange-reception',*C.p(s,v),z,yaw(C.w*a));M.block(C.rect(s-2.6,s+2.6,v-.4,v+.4),z,z+1.1,st(CREAM))
 for s in(32,37.5,43):
  for v in(-3.9,3.9):M.put('exchange-sofa',*C.p(s,v),z,yaw(-C.w*np.sign(v)));M.put('planterBowl',*C.p(s+2,v),z,sx=.8)
 for v in(-5.85,5.85):M.put('exchange-quote-board',*C.p(40,v),z+5.6,yaw(-C.w*np.sign(v)),sx=.42)
 # the two mouths: a stone arch each, with a clock over the one that faces Climb Street
 for s,n in((18,-C.u),(52,C.u)):
  d=np.array([-n[1],n[0]]);o=C.p(s)+n*.9;q=PG([(-8.2,z-.5),(8.2,z-.5),(8.2,z+13.4),(-8.2,z+13.4)]).difference(arch(-4.9,4.9,z-.6,z+10.2,18));M.panel(q,o,d,n,1.3,st(PALE),'ashlar_t',PALE);M.panel(arch(-5.5,5.5,z,z+10.9,18).difference(arch(-4.9,4.9,z-.6,z+10.2,18)),o+n*.12,d,n,.3,st(WARM),'stone_t','fff4e0');M.panel(box(-8.6,z+13.1,8.6,z+14),o+n*.35,d,n,1.8,st(WARM),'stone_t',PALE)
  M.put('exchange-clock-big',*(C.p(s)+n*1.35),z+16.1,yaw(n));M.word('MAIA EXCHANGE',o+n*.02,d,z+11.9,12,.95,'5a4222',off=.03)
# ---------------------------------------------------------------- 2. the trading hall under the dome
def hall(R,M):
 s0,s1,v0,v1=92.,136.,14.,43.;z=L2;h=12.5;c=((s0+s1)/2,(v0+v1)/2);O=C.rect(s0,s1,v0,v1);R.holes.append(O.buffer(3.5));T=PALE;th=.9;cx,cy=C.p(*c)
 def side(o,d,n,L,doors,wins):
  q=box(0,z-.6,L,z+h);gl=[]
  for a,b,t in doors:q=q.difference(arch(a,b,z-.7,z+t))
  for a,b,lo,t in wins:w=arch(a,b,z+lo,z+t);q=q.difference(w);gl.append(w)
  for a,b,t in doors:fan_=arch(a,b,z-.7,z+t).intersection(box(a,z+t-(b-a)/2,b,z+t));gl.append(fan_)
  M.panel(q,o,d,n,th,st(T),'ashlar_t',T)
  for w in gl:M.glass(w,o,d,n,.45,1.0)
  for a,b,t in doors:M.panel(arch(a-.5,b+.5,z,z+t+.5).difference(arch(a,b,z-.7,z+t)),o+n*.14,d,n,.3,st(WARM),'stone_t','fff4e0')
  for a,b,lo,t in wins:M.panel(arch(a-.35,b+.35,z+lo-.35,z+t+.35).difference(arch(a,b,z+lo,z+t)),o+n*.1,d,n,.24,st(WARM),'stone_t','fff4e0')
  for y,out,hh in((0,.25,1.0),(7.9,.18,.45),(h-.9,.55,.9)):M.panel(box(-.0,z+y if y else z-.6,L,z+y+hh).difference(unary([arch(a-.5,b+.5,z-.7,z+t+.5)for a,b,t in doors])),o+n*out,d,n,out+.02,st(WARM),'stone_t',T)
 from shapely.ops import unary_union as unary
 L=s1-s0;B=v1-v0
 side(C.p(s0,v0),C.u,-C.w,L,[(a-2.1,a+2.1,8.2)for a in(11,22,33)],[(2.5,5.5,1.6,7.4),(38.5,41.5,1.6,7.4)]) # towards the fountain
 side(C.p(s1,v1),-C.u,C.w,L,[],[(a-1.8,a+1.8,1.6,7.6)for a in(5.5,12,18.5,25.5,32,38.5)])
 side(C.p(s0,v1),-C.w,-C.u,B,[(B/2-2.6,B/2+2.6,7.6)],[(3,6.4,1.6,7.4),(B-6.4,B-3,1.6,7.4)]);side(C.p(s1,v0),C.w,C.u,B,[(B/2-2.6,B/2+2.6,7.6)],[(3,6.4,1.6,7.4),(B-6.4,B-3,1.6,7.4)])
 # roof, drum and dome
 hole=C.disc(*c,9.6,48);rf=O.difference(hole);M.block(rf,z+h-.5,z+h+.1,st('a19f99'),F.skin(F.ROOF,0));M.lid(rf,z+h-.5,rgb('efe6d2'),True,m=1)
 for s in np.arange(s0+3.4,s1-2,4.6):
  for v in np.arange(v0+3,v1-2,4.6):
   if np.hypot(s-c[0],v-c[1])>12.6:q=C.rect(s-1.5,s+1.5,v-1.5,v+1.5);light(M,q.difference(C.rect(s-1.25,s+1.25,v-1.25,v+1.25)),z+h-.53);M.carpet(q.buffer(.5,join_style='mitre').difference(q),'brass',z=z+h-.55,up=0);edge=O.buffer(.3,join_style='mitre').difference(O.buffer(-.5,join_style='mitre'));M.block(edge,z+h,z+h+1.3,st(T));zt=z+h
 drum=[(10.3,0),(10.3,1.0),(10.0,1.05),(10.0,3.9),(10.5,4.0),(10.5,4.5)];M.turned(drum[:3],cx,cy,zt,st(T),48,mat='ashlar_t',tint=T);M.turned(drum[3:],cx,cy,zt,st(T),48,mat='ashlar_t',tint=T);M.turned([(9.6,-.5),(9.6,1.05)],cx,cy,zt,st(T),48,True);M.turned([(9.6,3.9),(9.6,4.4)],cx,cy,zt,st(T),48,True)
 for i in range(24):
  a=i*np.pi/12;p=np.array([cx+9.8*np.cos(a),cy+9.8*np.sin(a)]);n=np.array([np.cos(a),np.sin(a)]);d=np.array([-n[1],n[0]]);M.panel(box(-.45,zt+1,.45,zt+4),p+n*.3,d,n,.7,st(T),'stone_t','fff4e0')
 dm=lambda r,k0=0.,k1=1.32:[(r*np.cos(t),4.4+r*.92*np.sin(t))for t in np.linspace(k0,k1,10)]
 M.turned(dm(10.4),cx,cy,zt,rgb(GREEN),48,mat='copper_t',tint='8fb8a8');M.turned(dm(9.75),cx,cy,zt,rgb('e8dcc0'),48,True,m=.0)
 for i in range(16):
  a=i*np.pi/8;q=dm(9.72);P=[(cx+r*np.cos(a),cy+r*np.sin(a),zt+y)for r,y in q]
  for p0,p1 in zip(P[:-1],P[1:]):M.beam(p0,p1,.34,.3,rgb('c9a24a'))
  q=dm(10.46);P=[(cx+r*np.cos(a),cy+r*np.sin(a),zt+y+.1)for r,y in q]
  for p0,p1 in zip(P[:-1],P[1:]):M.beam(p0,p1,.22,.2,rgb('49766a'))
 for r_,y in(dm(9.7)[3],dm(9.7)[6]):M.turned([(r_,y-.12),(r_-.25,y),(r_,y+.14)],cx,cy,zt,rgb('c9a24a'),48,True)
 rt,yt=dm(10.4)[-1];M.turned([(rt+.2,yt-.2),(rt+.2,yt+.5),(rt-.2,yt+.6)],cx,cy,zt,st(T),24);M.put('exchange-tempietto',cx,cy,zt+yt+.3,sx=.55,tint=T)
 # the portico: eight giant columns, steps all round, a gable with the name
 for k in range(3):M.block(C.rect(s0+4-.45*(2-k),s1-4+.45*(2-k),v0-5.2-.45*(2-k),v0),z-.2,z+.15*(k+1)if k<2 else z+.3,st(WARM),PAVE)
 pf=z+.3
 for i in range(8):
  p=C.p(s0+6+i*(L-12)/7,v0-4);M.put('exchange-column-giant',*p,pf,tint=T);M.turned([(.7,0),(.55,9.6)],*p,pf,st(T),8)
 ent=C.rect(s0+4.6,s1-4.6,v0-5,v0);M.block(ent,pf+9.65,pf+11.7,st(T),under=True);M.block(C.rect(s0+4.2,s1-4.2,v0-5.4,v0),pf+11.7,pf+12.2,st(WARM));o=C.p(s0+4.2,v0-5.2);W=L-8.4
 M.panel(PG([(0,pf+12.2),(W,pf+12.2),(W/2,pf+16.4)]),o,C.u,-C.w,4.9,st(T),'ashlar_t',T);M.panel(PG([(-.3,pf+12.2),(W+.3,pf+12.2),(W/2,pf+16.9)]).difference(PG([(1.6,pf+12.5),(W-1.6,pf+12.5),(W/2,pf+15.9)])),o-C.w*.3,C.u,-C.w,.35,st(WARM),'stone_t','fff4e0');M.word('TRADING HALL',C.p(c[0],v0-5),C.u,pf+10.65,20,1.05,'5a4222',off=.05);M.put('exchange-clock',*C.p(c[0],v0-5.25),pf+13.9,yaw(-C.w),sx=.95)
 light(M,C.rect(s0+6,s1-6,v0-3,v0-2.4),pf+9.6)
 # floor and gallery
 inn=O.buffer(-th,join_style='mitre');M.block(inn,z-.3,z+.3,SLAB);f=z+.3;M.carpet(inn,'marble',z=f,up=.012)
 for r in(13.3,9.4,5.2):
  ring=C.disc(*c,r,48).difference(C.disc(*c,r-.55,48)).intersection(inn);M.carpet(ring,'graniteDark',z=f,up=.02)
 for i in range(8):a=i*np.pi/4+np.pi/8;q=LS([C.p(c[0]+5.2*np.cos(a),c[1]+5.2*np.sin(a)),C.p(c[0]+8.9*np.cos(a),c[1]+8.9*np.sin(a))]).buffer(.35,cap_style='flat');M.carpet(q,'copper',z=f,up=.022)
 g5=f+5.1;gal=inn.difference(C.rect(s0+4.6,s1-4.6,v0-1,v1-4.6));st_hole=C.rect(s0+th,s0+4.0,v0+2.6,v0+10.2);M.block(gal.difference(st_hole),g5-.45,g5,rgb('e6dcc4'),SLAB,under=True);M.carpet(gal.difference(st_hole),'wood',z=g5,up=.012)
 rim=[(s0+4.5,v0+th),(s0+4.5,v1-4.5),(s1-4.5,v1-4.5),(s1-4.5,v0+th)]
 for a,b in zip(rim[:-1],rim[1:]):
  a_,b_=C.p(*a),C.p(*b);M.rail(a_,b_,g5,'balustrade');M.beam((*a_,g5+.02),(*b_,g5+.02),.5,.7,rgb('c9a24a'));k=int(np.hypot(*(b_-a_))//4.6)
  for t in np.linspace(0,1,k+1):
   p=a_+(b_-a_)*t;M.put('column-tall',*p,f,sx=.85,sy=.93,tint=T);M.block(Pt(*p).buffer(.33,quad_segs=2),f,g5-.4,st(T));M.put('wall-lamp',*(p+C.w*0),g5-1.6)
 M.steps(C,0,0.001,0,0,0,0)if 0 else None
 fs=Frame(C.p(s0+2.45,v0+10.2),-C.w);M.steps(fs,0,7.4,-1.25,1.25,f,g5,n=26);M.rail(C.p(s0+3.95,v0+2.7),C.p(s0+3.95,v0+10.2),g5)
 M.put('exchange-trading-post',*C.p(*c),f,sx=1.1);M.block(C.disc(*c,2.9,8),f,f+1.15,rgb('5a3a22'))
 for s,v in((-10.5,-3),(10.5,-3),(-10.5,5.5),(10.5,5.5)):M.put('exchange-trading-post',*C.p(c[0]+s,c[1]+v),f,a=.4,sx=.85);M.block(C.disc(c[0]+s,c[1]+v,2.2,8),f,f+1,rgb('5a3a22'))
 for s in(s0+12,c[0],s1-12):M.put('exchange-quote-board',*C.p(s,v1-4.35),g5-3.9+4.0,yaw(-C.w),sx=.62)
 for s in(s0+9,c[0],s1-9):M.put('exchange-barcounter'if s!=c[0]else'exchange-reception',*C.p(s,v1-2.0),f,yaw(-C.w));M.block(C.rect(s-2.2,s+2.2,v1-2.4,v1-1.6),f,f+1,BR)
 for s,v in((s0+2.2,c[1]+9),(s1-2.2,c[1]+9),(s1-2.2,c[1]-9)):M.put('exchange-sofa',*C.p(s,v),f,yaw(C.u*(1 if s<c[0]else-1)))
 for s in(s0+8,s0+15,s1-15,s1-8):M.put('exchange-sofa',*C.p(s,v1-1.7),g5,yaw(-C.w));M.put('planterTerracotta',*C.p(s+2,v1-1.6),g5)
 M.put('exchange-pendant',cx,cy,zt+.2,sx=2.3)
 for s,v in((-15,0),(15,0),(-15,-8),(15,-8),(-15,8),(15,8)):M.put('exchange-pendant',*C.p(c[0]+s,c[1]+v),z+h-4,sx=1.2);light(M,C.rect(c[0]+s-.9,c[0]+s+.9,c[1]+v-.9,c[1]+v+.9),z+h-.52)
 for s in np.arange(s0+7,s1-5,5):light(M,C.rect(s-.6,s+.6,v1-3.2,v1-2.6),g5-.47)
 for v in np.arange(v0+6,v1-4,5):light(M,C.rect(s1-3.1,s1-2.5,v-.6,v+.6),g5-.47)
# ---------------------------------------------------------------- 3. the court: three levels, a grove, an arcade, a fountain; 4. the water stair
def court(R,M):
 R.holes.append(E.FLOOR);R.skip_lot(E.FLOOR);w=C.w;COL=E.COURT
 # head of Climb Street
 for v in(-20,-9,9,20):M.put('exchange-urn',*C.p(3.2,v),L1,sx=1.15,tint=PALE)
 for v in(-15,15):M.put('flagPole',*C.p(4.5,v),L1,sx=1.15,tint='7c1f22'if v<0 else'1d3a5f')
 for v in(-27,-33,27,33):M.put('exchange-lamp-five',*C.p(7,v),L1)
 for v0,v1,k in((-36,-32,'rose'),(32,36,'mix')):
  for s in(20,36):bed(M,C.rect(s,s+12,v0,v1),L1,seed=int(s),kind=k);trees(M,[C.p(s+3,(v0+v1)/2),C.p(s+9,(v0+v1)/2)],['treeCherryGreen1','treeCherry2','treeCherryGreen3'],.75,False,L1+.3)
 # terrace behind the tower, above the first stairs
 for a,b in((-29,-10),(10,43)):M.rail(C.p(63.7,a),C.p(63.7,b),L1)
 for v in(-26,-18,18,26,34):M.put('exchange-bed-long'if v%4 else'exchange-bed-long-b',*C.p(61.4,v),L1,yaw(C.u))
 cafe(M,[C.p(56.5+(i%2)*2.4,v)for i,v in enumerate(np.arange(-28,-9,2.7))],C.u,['2f6c8f','f1ede2'],L1);cafe(M,[C.p(56.5+(i%2)*2.4,v)for i,v in enumerate(np.arange(12,30,2.7))],C.u,['c8452f','f1ede2'],L1)
 for v in(-10,10):M.put('exchange-lamp-five',*C.p(62.5,v),L1)
 # two parterres either side of the axis
 for v0,v1,k in((-28.5,-11,'rose'),(11,33,'mix')):
  bed(M,C.rect(73,86,v0,v1).difference(C.disc(79.5,(v0+v1)/2,3.6)),L2,.45,seed=int(v1+50),kind=k);m=(v0+v1)/2;M.put('exchange-urn'if v0>0 else'plinth',*C.p(79.5,m),L2,tint=PALE)
  if v0<0:M.put('statueBronze',*C.p(79.5,m),L2+2.1,sx=1.3)
  trees(M,[C.p(75.5,v0+3),C.p(75.5,v1-3),C.p(83.5,v0+3),C.p(83.5,v1-3)],['treeMapleSmall','treeDogwood','treeCrape'],1.,False,L2+.3)
  for s in(72.2,86.8):M.row(['benchStone'],[C.p(s,v)for v in(v0+5,m,v1-5)],C.u*(1 if s>80 else-1),L2)
 # the fountain
 M.put('exchange-grandwater',*C.p(106,-5),L2);M.turned([(6.2,0),(6.1,.65),(5.5,.65),(5.4,.5),(0,.5)],*C.p(106,-5),L2,st(CREAM),32);M.carpet(C.disc(106,-5,9.2).difference(C.disc(106,-5,6.3)),'graniteDark',z=L2,up=.02);M.carpet(C.disc(106,-5,8.6).difference(C.disc(106,-5,6.3)),'marble',z=L2,up=.03)
 for a in np.arange(.4,6.2,np.pi/4):
  if np.sin(a)<.6:M.put('benchModern',*C.p(106+10.6*np.cos(a),-5+10.6*np.sin(a)),L2,yaw(C.u*-np.cos(a)+w*-np.sin(a)))
 for s in(129.,138.):
  for v in(13.,40.):trees(M,[C.p(s+.6,v*(1 if v<20 else 1))],['treeCherryGreen1','treeMapleSmall'],.9,True,L2)
 cafe(M,[C.p(s,v)for s in(130.5,134.,138.6)for v in(-27,-23.6,-20.2,-16.8)],C.u,['2f6c8f','f1ede2','c8452f'],L2,1);cafe(M,[C.p(140.4,v)for v in np.arange(16,40,3.1)],C.u,['c8452f','f1ede2'],L2,1)
 for s in(91.5,98,120,126.5):M.put('planterTree',*C.p(s,-13.5 if s>95 and s<125 else 6.5),L2,sx=1.2)
 for v in np.arange(-9,10,4.5):M.put('exchange-bed-long'if int(v)%2 else'exchange-bed-long-b',*C.p(89.6,v),L2,yaw(C.u))if abs(v)>5 else None
 for s in(92,112,132):
  for v in(7.6,):M.put('exchange-lamp-five',*C.p(s,v),L2)
 # the grove: gravel, twelve trees, tables in the shade, a kiosk
 G=C.rect(90,126,-40,-18);M.carpet(G,'gravel',z=L2,up=.015);M.block(C.rect(89.7,126.3,-40.3,-17.7).difference(G),L2-.1,L2+.1,st(WARM));P=[C.p(s,v)for s in(94,102.5,111,121.5)for v in(-36.5,-29,-21.5)if not(s==111 and v==-29)];trees(M,P,['treeZelkova1','treeZelkova2','treePlane2','treeZelkova3'],.85,True,L2)
 M.put('exchange-kiosk',*C.p(111,-29),L2,sx=1.35,tint='17402f');M.block(C.disc(111,-29,2,8),L2,L2+3.4,rgb('2f5a46'));cafe(M,[C.p(s,v)for s in(98,106.5,116,124)for v in(-33,-26,-20.5)],C.u,['d9a22e','f1ede2','3c5a2e'],L2,1)
 for s in(92,124):M.put('tableBooks',*C.p(s,-19.5),L2,yaw(w));M.put('benchPark',*C.p(s,-38.5),L2,yaw(w))
 for v in(-38.5,-19):M.put('stringLights10',*C.p(98.2,v),L2+4.6,yaw((-C.u[1],C.u[0])),sx=.85);M.put('stringLights10',*C.p(106.8,v),L2+4.6,yaw((-C.u[1],C.u[0])),sx=.85)
 # the arcade along the west edge
 A0,A1=92,143
 for i,s in enumerate(np.arange(A0,A1+.1,4.25)):
  p=C.p(s,-43.2);M.put('column-tall',*p,L2,tint=PALE);M.block(Pt(*p).buffer(.35,quad_segs=2),L2,L2+5,st(PALE))
  if i%2:M.put('exchange-pendant',*C.p(s+2.1,-45.6),L2+2.9,sx=.55)
 rf=C.rect(A0-.8,A1+.8,-50,-42.3).intersection(COL);M.block(rf,L2+5,L2+5.75,st(PALE),F.skin(F.ROOF,0),under=True);M.rail(C.p(A0-.6,-42.6),C.p(A1+.6,-42.6),L2+5.75)
 for s in np.arange(A0+2,A1,7):M.put('planterTrough',*C.p(s,-43.7),L2+5.75,sx=1.1);M.put('cafeLong'if int(s)%2 else'gardenLounger',*C.p(s+3,-45.5),L2+5.75,yaw(w))
 M.carpet(rf,'marble',z=L2,up=.015);cafe(M,[C.p(s,-45.3)for s in np.arange(A0+2,A1-2,3.4)if np.hypot(*(C.p(s,-45.3)-[1712,-742]))>6],w,z=L2,every=99)
 # middle stairs and the last terrace
 for a,b in((11.5,44),(-29,-11.5)):M.rail(C.p(143.8,a),C.p(143.8,b),L2)
 for v in(-10.5,10.5):M.put('exchange-lamp-five',*C.p(143,v),L2);M.put('exchange-urn',*C.p(166.5,v*1.25),L3,tint=PALE)
 for v0,v1 in((-27,-15),(15,27)):bed(M,C.rect(154,162,v0,v1),L3,.45,seed=int(v1+9),kind='green');trees(M,[C.p(158,(v0+v1)/2)],['treeOak2'if v0<0 else'treeOld'],.62,False,L3+.3)
 for v in(-31,31):M.put('benchRound',*C.p(158,v),L3)
 # the water stair: pools down the middle, a cafe on one landing, a garden on the other, planted edges
 zz=[L3];h=(L3-E.L4)/3
 for k,(a,b)in enumerate(((179,199),(207.5,227),(235.5,251))):
  z=L3-h*(k+1);M.block(C.rect(a,b,-1.7,1.7).difference(C.rect(a+.35,b-.35,-1.35,1.35)),z-.2,z+.5,st(CREAM),SLAB);M.lid(C.rect(a+.3,b-.3,-1.4,1.4),z+.36,WATER);M.carpet(C.rect(a+.3,b-.3,-1.4,1.4),'water',z=z+.37,up=0);M.block(C.rect(a-.2,a+.5,-1.7,1.7),z-.2,z+1.15,st(WARM));M.block(C.rect(a+.45,a+.55,-.9,.9),z+.3,z+1.1,rgb('cfe3e6'),m=2)
  for s in np.arange(a+3,b-2,4):M.put('grassBlue',*C.p(s,1.1),z+.3,sx=.6)
  for v in(-9.4,9.4):
   bed(M,C.rect(a,b-1,v-1.5,v+1.2),z,.55,seed=int(a+v),kind=['mix','rose','mix'][k])
   for i,s in enumerate(np.arange(a+2.2,b-1.5,4.2)):trees(M,[C.p(s,v)],[['treeCherryGreen2','pine1','treeCherry1','treeOlive','conifer1'if 0 else'treeZelkova2'][(k*2+i+int(v>0))%5]],[.75,.62,.72,.9,.6][(k*2+i+int(v>0))%5],False,z+.4)
   for s in np.arange(a+.8,b-1.4,1.5):M.put(['coverIvy','grassBlue','flowerBedWhite'][int(s*2)%3],*C.p(s,v*.872),z+.44,a=s,sx=.7,seed=int(s*7))
   M.put('exchange-lamp-five',*C.p(b-.4,v*.78),z)
 z=L3-h;cafe(M,[C.p(s,v)for s in(181.5,185,188.5,192,195.5)for v in(4.2,6.6)],w,['c8452f','e7e3d6'],z,2);M.row(['benchPark'],[C.p(s,-7.4)for s in(182,187,192)],w,z);z-=h;M.row(['benchStone'],[C.p(s,v)for s in(211,217,223)for v in(-7.4,7.4)],w,z);M.put('exchange-kiosk',*C.p(224,4.6),z,sx=.85,tint='7c1f22');cafe(M,[C.p(s,v)for s in(210.5,214,217.5)for v in(3.6,5.6)],w,['d9a22e','f1ede2'],z,2)
 for v in(-7,7):M.put('infoPillar'if v<0 else'exchange-subway',*C.p(246,v*1.0),L3-h*3,yaw(C.u))
# ---------------------------------------------------------------- 5. the elevated line over Climb West
def line_profile(R,l,stops):
 n=int(l.length);s=np.arange(0,n+1,1.);P=sh.get_coordinates(sh.line_interpolate_point(l,s));g=A_(R.G(P[:,0],P[:,1]));K=[(a-36,a+36)for a in stops];zs=[g[max(0,int(a)):int(b)+1].max()+8.0 for a,b in K]
 for _ in range(60):
  X=[v for a,b in K for v in(a,b)];Z=[v for z in zs for v in(z,z)];z=np.interp(s,X,Z);low=(g+7.75)-z
  if low.max()<=0:break
  i=int(low.argmax());k=np.argsort([abs(i-(a+b)/2)for a,b in K])[:2]
  for q in k:zs[q]+=.12
 return s,P,g,z
def elevated(R,M):
 from shapely.ops import substring
 l=next(l for k,n,l in R.M.GR if n=='Climb West'and l.length>300);l=l if l.coords[0][1]>l.coords[-1][1]else LS(l.coords[::-1]);cross=l.length*0
 L0=l.length;stops=[56,l.project(Pt(1545,-490)),l.project(Pt(1463,-930)),L0-66];s,P,g,z=line_profile(R,l,stops);T='3f5148';C_=rgb(T);a0,a1=18,int(L0-28)
 at=lambda q:(np.array([np.interp(q,s,P[:,0]),np.interp(q,s,P[:,1])]),float(np.interp(q,s,z)),float(np.interp(q,s,g)));u_=lambda q:(lambda d:d/np.hypot(*d))(at(min(L0,q+3))[0]-at(max(0,q-3))[0])
 sides=[r['line'].buffer(r['half']+1.1,cap_style='flat')for r in R.roads if r['name']!='Climb West'and r['line'].distance(l)<30];sides=sh.union_all(sides)
 # where the legs stand: every 15 m, moved off the streets that come in
 legs=[];q=a0+1.
 while q<a1:
  best=None
  for d in(0,-1.5,1.5,-3,3,-4.5,4.5,-6,6,-7.5,7.5,9,11,13):
   p,_,_=at(q+d);n=(lambda u:np.array([-u[1],u[0]]))(u_(q+d))
   if all(not sides.dwithin(Pt(*(p+n*7.9*e)),.9)for e in(1,-1)):best=q+d;break
  if best is not None and(not legs or best-legs[-1]>7):legs.append(best);q=best+15
  else:q+=5
 for q in legs:
  p,zz,gg=at(q);u=u_(q);n=np.array([-u[1],u[0]]);M.put('exchange-el-bent',*p,zz-1.15,yaw(u),tint=T);M.beam((*(p-n*8.4),zz-1.2),(*(p+n*8.4),zz-1.2),.5,1.2,C_)
  for e in(1,-1):
   c=p+n*7.9*e;G=float(R.G(*c));M.put('exchange-el-column',*c,G,yaw(u),1.,zz-2.4-G,1.,tint=T);M.put('exchange-el-foot',*c,G,yaw(u),tint=T);M.block(Pt(*c).buffer(.36,quad_segs=1),G-.3,zz-2.3,C_);R.holes.append(Pt(*c).buffer(.7));M.block(Pt(*c).buffer(.6,quad_segs=1),G-.3,G+.5,st(CREAM))
 # the deck follows the true slope
 k=np.arange(a0,a1,6.);onst=lambda q:any(abs(q-t)<33 for t in stops)
 for q0 in k:
  q1=min(q0+6,a1);p0,z0,_=at(q0);p1,z1,_=at(q1);u=u_((q0+q1)/2);n=np.array([-u[1],u[0]]);B=lambda v,w,h,y=0,**o:M.beam((*(p0+n*v),z0+y),(*(p1+n*v),z1+y),w,h,**o)
  B(0,8.9,.16,-.2,c=rgb('5a5148'))
  for v in(-4.15,-1.4,1.4,4.15):B(v,.3,.95,-.36,c=C_ if abs(v)>2 else None,mat='paint_t',tint=T)
  for v in(-2.72,-1.28,1.28,2.72):B(v,.09,.14,mat='steel')
  for e in(1,-1):
   if onst((q0+q1)/2):continue
   B(e*4.42,.07,.07,.85,mat='paint_t',tint=T);B(e*4.42,.05,.05,.35,mat='paint_t',tint=T);B(e*4.42,.06,.95,.85,c=None)
   for t in(.0,.5):p=p0+(p1-p0)*t+n*e*4.42;M.beam((*p,z0+(z1-z0)*t+.85),(*(p+u*.06),z0+(z1-z0)*t+.85),.06,1.05,mat='paint_t',tint=T)
   B(e*4.42,.08,.5,.6,c=C_)
  for t in np.arange(.37,6,.75):p=p0+u*t;zt=z0+(z1-z0)*t/6;M.beam((*p,zt-.13),(*(p+u*.24),zt-.13),7.2,.16,mat='woodDark')
 for q in(a0-.2,a1):p,zz,_=at(q);u=u_(q);n=np.array([-u[1],u[0]]);M.beam((*(p-n*3.6),zz+1.1),(*(p+n*3.6),zz+1.1),.6,1.3,c=rgb('a33a2c'),mat='paint_t',tint='a33a2c')
 names=['QUAY STREET','MARKET STREET','EXCHANGE AVENUE','STATION STREET'];tc=['23406b','7a2f28','2f5a46','23406b']
 for t,nm,c in zip(stops,names,tc):
  for e in(1,-1):
   for q in np.arange(t-30,t+30,6.)+3:
    p,zz,_=at(q);u=u_(q);n=np.array([-u[1],u[0]])*e;M.put('exchange-el-platform',*(p+n*4.5),zz+.95,np.arctan2(n[1],n[0]),tint=c);a,b=p-u*3,p+u*3;cc=rgb(c)
    M.beam((*(a+n*6.2),zz+.93),(*(b+n*6.2),zz+.93),3.4,.3,rgb('7a6f60'));M.beam((*(a+n*6.2),zz+4.5),(*(b+n*6.2),zz+4.5),4.0,.22,rgb('6f9c8c'));M.beam((*(a+n*7.95),zz+2.05),(*(b+n*7.95),zz+2.05),.1,1.15,rgb(c))
    if int(q-t)%12==3:M.beam((*(p+n*7.9),zz-.2),(*(p+n*3.6),zz-1.0),.25,.3,C_,mat='paint_t',tint=T)
   p,zz,_=at(t);u=u_(t);n=np.array([-u[1],u[0]])*e;d=np.array([-n[1],n[0]])
   for q in(-16,16):M.word(nm,at(t+q)[0]+n*7.86,-d if 0 else np.array([n[1],-n[0]]),zz+2.75,6.5,.5,c);M.word(nm,at(t+q)[0]+n*8.02,np.array([-n[1],n[0]]),zz+2.75,7.5,.6,'f4f2ec')
   # stairs to the pavement: one each side, running with the street
   q0=t+(20 if e>0 else-20);dirn=-e;p0=at(q0)[0]+n*10.4;zt=zz+.95;M.beam((*(at(q0)[0]+n*7.9),zt),(*(at(q0)[0]+n*11.3),zt),2.2,.25,rgb('7a6f60'));uu=u_(q0)*dirn;f=Frame(p0+uu*1.1,uu);run=(zt-float(R.G(*f.p(13))))*1.62;gz=float(R.G(*f.p(run)));N=int((zt-gz)/.172)
   for i in range(N):a,b=run*i/N,run*(i+1)/N;y=zt-(zt-gz)*(i+1)/N;M.block(f.rect(a,b,-.95,.95),y-.35,y,rgb('6f6a60'),rgb('8d867a'),under=True)
   for v in(-1,1):
    M.beam((*f.p(0,v),zt+1.05),(*f.p(run,v),gz+1.05),.07,.08,C_,mat='paint_t',tint=c);M.beam((*f.p(0,v),zt+.1),(*f.p(run,v),gz+.15),.09,.42,C_,mat='paint_t',tint=c)
    for w in np.linspace(0,run,9):y=zt-(zt-gz)*w/run;M.beam((*f.p(w,v),y+1.05),(*f.p(w+.06,v),y+1.05),.06,1.05,mat='paint_t',tint=c)
   for w in(.3,run*.5):y=zt-(zt-gz)*w/run;M.block(f.rect(w-.12,w+.12,-.12,.12),float(R.G(*f.p(w)))-.2,y-.3,C_)
   R.holes.append(f.rect(-3,run+1.5,-1.6,1.6));R.holes.append(LS([at(t-31)[0]+n*6.2,at(t+31)[0]+n*6.2]).buffer(.1))
 for q in(stops[1]-12,stops[2]+14,(stops[1]+stops[2])/2):
  for j in range(2):
   p,zz,_=at(q+j*11.4);u=u_(q);n=np.array([-u[1],u[0]])*(1 if int(q)%2 else-1);M.put('tram',*(p+n*2.0),zz,yaw(u),.88,.62,1.,seed=3);M.block(Frame(p+n*2.0,u).rect(-5.4,5.4,-1.2,1.2),zz+.1,zz+2.6,rgb('7a2f28'))
 return at,stops
# ---------------------------------------------------------------- 6. the glass passage through a whole block
def passage(R,M):
 i,blk=next((i,b)for i,t in R.pieces.items()for b in t['blocks']if b.contains(Pt(1500,-355)));R.drop([b for b in R.within(blk.buffer(-1))]);R.skip_lot(blk.buffer(-.5));c=np.array(blk.centroid.coords[0]);r=np.array(blk.minimum_rotated_rectangle.exterior.coords);e=max((r[1]-r[0],r[2]-r[1]),key=lambda v:np.hypot(*v));e=e if e[0]>0 else-e;f=Frame(c,e);half=4.6;W=f.rect(-90,90,-half,half);B=blk.buffer(-.15,join_style='mitre')
 s_=[f.loc(x,y)[0]for x,y in B.exterior.coords];lo,hi=min(s_),max(s_);R.clear(W.intersection(blk.buffer(11)))
 look=[dict(fam='arch',tint='f6e6c8',roof='garden',name='THE LEDGER ARCADE'),dict(fam='pier',tint='d9c8a8',roof='flat',name='MERIDIAN HOUSE'),dict(fam='stone',tint='f1dfc2',roof='mansard',name='HOTEL PASSAGE',use='hotel'),dict(fam='mill',tint='9c6a54',roof='terrace',name='THE COUNTING ROOMS')]
 n=0
 for sg in(1,-1):
  cut=8 if sg>0 else-14
  for a,b in((lo-2,cut),(cut,hi+2)):
   g=max(polys(B.intersection(f.rect(a,b,*sorted((sg*half,sg*60)))),9),key=lambda q:q.area);m=f.p((max(a,lo)+min(b,hi))/2,sg*(half-2));h=[21,26,23,18][n];R.add(g,h,tuple(m),'exch',shops=True,street='high',cafe=True,blade=.35,awning=.1,balcony=False,escape=0,pipe=0,ac=0,climber=0,**look[n],F=3.75,gh=4.6,**({}));n+=1
 a0,a1=lo+.6,hi-.6;gr=A_(R.G(*f.pts([(s,0)for s in np.arange(a0,a1,2)]).T));z=float(gr.max())+12.6
 strip=f.rect(a0,a1,-half+.35,half-.35);M.carpet(strip,'marble',up=.03)
 for s in np.arange(a0+2,a1-2,6):M.carpet(f.rect(s,s+.45,-half+.35,half-.35),'graniteDark',up=.045);M.carpet(Pt(*f.p(s+3.2)).buffer(1.25,quad_segs=1),'terracotta',up=.05)
 k=int((a1-a0)//3)
 for q in range(k):
  s=a0+(q+.5)*(a1-a0)/k;M.put('exchange-vault',*f.p(s),z,yaw(f.u),1.02,1.,(a1-a0)/k/3,tint='2f5a46')
  if q%3==1:M.put('exchange-pendant',*f.p(s),z-4.2,sx=1.05)
 for s in np.arange(a0,a1,9):
  for v in(-half-.05,half+.05):M.beam((*f.p(s,v),z),(*f.p(min(a1,s+9),v),z),.5,.55,rgb('2f5a46'),mat='paint_t',tint='2f5a46')
 top=[(-4.75*np.cos(t),3.5*np.sin(t))for t in np.linspace(0,np.pi,9)]
 for p,q in zip(top[:-1],top[1:]):
  A,B_=f.p(a0,p[0]),f.p(a0,q[0]);A1,B1=f.p(a1,p[0]),f.p(a1,q[0]);T=np.array([[(A[0],z+p[1],-A[1]),(A1[0],z+p[1],-A1[1]),(B1[0],z+q[1],-B1[1])],[(A[0],z+p[1],-A[1]),(B1[0],z+q[1],-B1[1]),(B_[0],z+q[1],-B_[1])]]);t_=fix(T,(0,1,0));M.o.base('distant','f0',code(t_,rgb('8fb0b4'),2))
 for s,n_ in((a0-.4,-f.u),(a1+.4,f.u)): # the two mouths
  d=np.array([-n_[1],n_[0]]);g0=float(R.G(*f.p(s)));q=box(-half-.9,g0-1,half+.9,z+2.2).difference(arch(-3.5,3.5,g0-1.1,g0+8.6,16));q=q.union(PG([(-half-.9,z+2.2),(half+.9,z+2.2),(0,z+5.6)]));M.panel(q,f.p(s)+n_*.55,d,n_,1.1,st(PALE),'ashlar_t',PALE);M.panel(arch(-4,4,g0-.5,g0+9.1,16).difference(arch(-3.5,3.5,g0-1.1,g0+8.6,16)),f.p(s)+n_*.75,d,n_,.3,st(WARM),'stone_t','fff4e0');M.word('LEDGER ARCADE',f.p(s)+n_*.55,d,g0+10.3,7.4,.8,'5a4222',off=.04);M.put('exchange-clock',*(f.p(s)+n_*.6),z+1.4,yaw(n_),sx=.85)
  for v in(-4.3,4.3):M.put('exchange-urn',*(f.p(s,v)+n_*1.5),tint=PALE)
 sh_=['shop-a','shop-f','shop-c','shop-h','shop-b','shop-j','shop-d'];nm=['GLOVES','PENS & PAPER','THE HATTER','CLOCKS','TEA & SPICE','FINE PRINTS','UMBRELLAS','SWEETS','OLD MAPS','SHOES','LAMPS','BOOKBINDER','PERFUME','TOYS']
 for e in(1,-1):
  for a,b in((a0+2,8 if e>0 else-14),(8 if e>0 else-14,a1-2)):
   k=int((b-a)//7);n_=f.w*-e;d=np.array([-n_[1],n_[0]])
   for i in range(k):q=f.p(a+(i+.5)*(b-a)/k,e*(half-.34));g0=float(R.G(*q));j=i*3+(e>0)*5+(a>a0+3)*2;M.put(sh_[j%7],*q,g0,yaw(n_));M.beam((*(q-d*3.35),g0+4.62),(*(q+d*3.35),g0+4.62),.5,.62,rgb(['17402f','7c1f22','1d3a5f','5a3a22'][j%4]),mat='paint_t',tint=['17402f','7c1f22','1d3a5f','5a3a22'][j%4]);M.word(nm[j%14],q+n_*.26,d,g0+4.3,min(4.6,.42*len(nm[j%14])),.36,'efd9a0',off=.02)
 for j,s in enumerate(np.arange(a0+6,a1-5,7.)):
  p=f.p(s);M.put(['exchange-kiosk','benchRound','flowerStand','planterTree','tableBooks','exchange-lamp-five','stallFlowers'][j%7],*p,a=yaw(f.w),tint=['17402f','7c1f22'][j%2])
 for j,s in enumerate(np.arange(a0+4,a1-4,8.)):
  for v in(-2.6,2.6):M.put(['cafeBentwood','planterBowl','benchStone','cafeMetal'][(j+(v>0))%4],*f.p(s+1.5,v),a=yaw(f.w*(1 if v<0 else-1)),sx=.9)
# ---------------------------------------------------------------- 7. Quay Market: an iron hall on a stone deck, vaults below it, steps round it
def market(R,M):
 q=R.M.N['sq']['QUAY'];f=Frame((1812,96),(.78,.62));G=lambda s,v:float(R.G(*f.p(s,v)));z=320.5;s0,s1,v0,v1=-8.,20.,-21.,21.;deck=f.rect(s0,s1,v0,v1);R.clear(q)
 under=f.rect(s1-5.2,s1+.1,v0+1.5,v1-1.5);M.block(deck.difference(under),312,z,st(WARM),PAVE);M.block(under.intersection(deck),z-.45,z,st(WARM),PAVE,under=True);M.carpet(deck,'slab',z=z,up=.015)
 L=v1-v0;o=f.p(s1,v0);w_=box(0,311,L,z);V=[(a,a+4.6)for a in np.arange(2.1,L-5,5.55)]
 for a,b in V:w_=w_.difference(arch(a,b,311,z-.55,10))
 M.panel(w_,o,f.w,f.u,.7,st(WARM),'ashlar_t','e2c9a2')
 for j,(a,b)in enumerate(V):
  M.panel(arch(a-.3,b+.3,312,z-.25,10).difference(arch(a,b,311,z-.55,10)),o+f.u*.1,f.w,f.u,.2,st(CREAM),'stone_t','fff4e0');M.block(f.rect(s1-5.2,s1-.5,v0+b+.2,v0+b+.75),312,z-.4,st('a98f86'));m=v0+(a+b)/2;M.put(['stallFruit','exchange-barcounter','stallPottery','cafeLong','stallVegetables','tableBooks','exchange-barcounter'][j%7],*f.p(s1-3.6,m),a=yaw(f.u),sx=.9);M.put('wall-lamp',*f.p(s1+.02,v0+a-.48),z-1.8,yaw(f.u));M.put('exchange-pendant',*f.p(s1-2.6,m),z-1.9,sx=.3)
 cafe(M,[f.p(s1+4.2+(j%2)*2.6,v)for j,v in enumerate(np.arange(v0+2,v1,3.1))if not R.near(*f.p(s1+4.2+(j%2)*2.6,v),1.6)],f.u,['2f6c8f','f1ede2','d9a22e'])
 # steps up the two ends and down from the street above
 for v,e in((v0,-1),(v1,1)):
  fs=Frame(f.p(8,v),f.w*e);gz=G(8,v+e*7);M.steps(fs,0,max(1.5,(z-gz)*2.1),-9,9,z,gz);M.rail(f.p(-1.5,v+e*.2),f.p(s0,v+e*.2),z,'railing');M.rail(f.p(17.5,v+e*.2),f.p(s1,v+e*.2),z,'railing')
 M.rail(f.p(s1-.2,v0),f.p(s1-.2,v1),z,'balustrade')
 fs=Frame(f.p(s0,0),-f.u);M.steps(fs,0,1.2,-15,15,z,G(s0-1.2,0)+.02)if G(s0-1.2,0)>z else None
 # the iron hall; the old harbour crane (base world) rises through it and carries the clock
 CR=np.array([1818.,106.]);cs,cv=f.loc(*CR);tow=lambda s,v,m=.9:abs(s-cs)<4.2+m and abs(v-cv)<4.2+m;zc=float(R.M.H(*CR));cu=np.array([np.cos(np.radians(52)),np.sin(np.radians(52))]);cw=np.array([-cu[1],cu[0]])
 for n in(cu,-cu,cw,-cw):
  a=np.array([-n[1],n[0]]);p=CR+n*3.52;g=box(-3.54,z,3.54,zc+22);br=sh.union_all([box(-3.54,y,3.54,y+.45)for y in np.arange(z+5.4,zc+22,4.05)]+[box(-3.54,z,-2.9,zc+22),box(2.9,z,3.54,zc+22)]+[LS([(-3.2*e,y),(3.2*e,y+4.05)]).buffer(.16,cap_style='flat')for y in np.arange(z+5.6,zc+17.5,4.05)for e in(1,-1)]).intersection(g);M.panel(g,p,a,n,.02,rgb('6a3a2c'),'brick_t','c98f6c');M.panel(br,p+n*.16,a,n,.16,rgb('2f5a46'),'paint_t','2f5a46');M.put('exchange-clock-big',*(CR+n*4.55),zc+25.1,yaw(n));M.panel(box(-4.55,zc+22,4.55,zc+28).difference(box(-3.9,zc+22.8,3.9,zc+27.4)),CR+n*4.62,a,n,.14,rgb('2f5a46'),'paint_t','2f5a46');M.word('QUAY MARKET',p+n*.17,a,z+16.5 if 0 else zc+20.9,6.2,.8,'f4e6c0',off=.03)
 M.frustum(Frame(CR,cu).rect(-5,5,-5,5),zc+30.5,Pt(*CR),zc+35.5,rgb('6f9c8c'),'copper_t','8fb8a8')
 h0=5.4;gr='2f5a46'
 for v in np.arange(v0+2,v1-1,5.45):
  for s in(-4.5,1.5,10.5,16.5):
   if tow(s,v):continue
   hh=h0 if s in(1.5,10.5)else 4.0;M.put('column-iron',*f.p(s,v),z,yaw(f.u),1.25,hh/3.4,1.25,tint=gr);M.block(Pt(*f.p(s,v)).buffer(.16,quad_segs=1),z,z+hh,rgb(gr))
  for a,b in((-5.4,1.5),(17.4,10.5)):M.beam((*f.p(a,v),z+3.95),(*f.p(b,v),z+5.35),.12,.28,mat='paint_t',tint=gr)
  M.beam((*f.p(1.5,v),z+5.5),(*f.p(10.5,v),z+5.5),.1,.22,mat='paint_t',tint=gr);M.put('exchange-pendant',*f.p(4 if tow(6,v+2.6)else 6,v+2.6),z+4.3,sx=.6)
 for s,hh in((1.5,5.5),(10.5,5.5),(-4.5,4.1),(16.5,4.1)):M.beam((*f.p(s,v0+.5),z+hh),(*f.p(s,v1-.5),z+hh),.22,.35,rgb(gr),mat='paint_t',tint=gr)
 for a,b in((-5.9,1.5),(17.9,10.5)):
  A=f.rect(min(a,b),max(a,b),v0+.3,v1-.3);M.beam((*((f.p(a,v0+.3)+f.p(a,v1-.3))/2),z+4.15),(*((f.p(b,v0+.3)+f.p(b,v1-.3))/2),z+5.65),L-.6,.14,rgb('6f9c8c'),mat='copper')
 for v in np.arange(v0+1.9,v1-1,3.):M.put('exchange-vault',*f.p(6,v+.05),z+5.5,yaw(f.w),1.,1.05,1.,tint=gr)
 T=[(f.p(1.4,v0+.4),f.p(1.4,v1-.4)),(f.p(10.6,v0+.4),f.p(10.6,v1-.4))];M.beam((*((T[0][0]+T[1][0])/2),z+8.9),(*((T[0][1]+T[1][1])/2),z+8.9),5,.1,rgb('8fb0b4'),m=2)
 S=['stallFruit','stallBread','stallFlowers','stallVegetables','stallCloth','stallPottery']
 for j,v in enumerate(np.arange(v0+4,v1-3,4.6)):
  for k,(s,a)in enumerate(((-1.6,1),(3.3,-1),(8.7,1),(13.6,-1))):
   if not tow(s,v,1.6):M.put(S[(j*2+k*3+j//2)%6],*f.p(s,v),z,yaw(f.u*a),sx=.95,tint=['c8452f','efe9da','17402f','d9a22e','2f6c8f'][(j+k)%5])
 for e,v in((-1,v0),(1,v1)):
  n=f.w*e;d=np.array([-n[1],n[0]]);p=f.p(6,v+e*.1);q_=PG([(-5.2,z+5.4)]+[(-4.7*np.cos(t),z+5.5+3.6*np.sin(t))for t in np.linspace(0,np.pi,12)]+[(5.2,z+5.4)]);M.panel(q_.buffer(.25).difference(q_.buffer(-.25)),p,d,n,.25,rgb(gr),'paint_t',gr);M.panel(box(-5.2,z+4.5,5.2,z+5.5),p,d,n,.2,rgb(gr),'paint_t',gr);M.word('QUAY MARKET',p,d,z+5.0,8,.62,'f4e6c0',off=.03);M.put('exchange-clock',*p,z+7.1,yaw(n),sx=.7)
 # the upper square: trees, fountain, seats; the corner of the lower one
 up=[f.p(s,v)for s,v in((-18,-17),(-18,0),(-18,15),(-28,-9),(-28,8),(-38,0))if q.buffer(-3).contains(Pt(*f.p(s,v)))];trees(M,up,['treePlane1','treePlane3','treePlane2'],.8);M.put('fountainTiered',*f.p(-22,-8),sx=1.);M.row(['benchPark'],[f.p(-13.5,v)for v in(-12,-6,6,12)],f.u)
 for s,v in((-12.5,-20),(-12.5,20),(27,-18),(27,0),(27,14)):M.put('exchange-lamp-five',*f.p(s,v))if not R.near(*f.p(s,v),1)else None
 trees(M,[p for p in(f.p(31,-16),f.p(31,10),f.p(33,-4))if q.buffer(-2).contains(Pt(*p))],['treeZelkova2','treeBirch'],.8)
 M.put('cartFood',*f.p(30,3),a=1.);M.put('infoPillar',*f.p(-24,10))
# ---------------------------------------------------------------- 8. the quay arcade by the river
def quay(R,M):
 f=Frame((1778,271),(-.73,.684));z=309.5;a,b=-52.,52.;land=-1 if np.dot(f.w,(-.684,-.73))<0 else 1;X=lambda s,v:f.p(s,v*land) # v grows towards the land
 rc=lambda s0,s1,v0,v1:f.rect(s0,s1,*sorted((v0*land,v1*land)));deck=rc(a-6,b+6,-5,21);R.holes.append(deck)
 M.block(deck,300,z,st(WARM),PAVE);M.carpet(deck,'slab',z=z,up=.015);riv=f.w*-land;inl=-riv;d=np.array([-riv[1],riv[0]]) # d: to the right for someone who looks at the front from the river
 o=X(a if np.dot(d,f.u)>0 else b,8);L=b-a;N=18;w=L/N;wall=box(0,z-.3,L,z+5.9)
 for i in range(N):wall=wall.difference(arch(i*w+.62,(i+1)*w-.62,z-.4,z+4.9,10))
 M.panel(wall,o,d,riv,.9,st('b9a68a'),'ashlar_t','e8d2b4')
 for i in range(N):M.panel(arch(i*w+.37,(i+1)*w-.37,z,z+5.15,10).difference(arch(i*w+.62,(i+1)*w-.62,z-.4,z+4.9,10)),o+riv*.1,d,riv,.2,st(CREAM),'stone_t','fff4e0')
 M.panel(box(-.3,z+5.5,L+.3,z+6),o+riv*.35,d,riv,1.2,st(CREAM),'stone_t',PALE);M.block(rc(a,b,8,16.5),z+5.5,z+6,st(WARM),PAVE,under=True);M.carpet(rc(a,b,8,16.5),'slab',z=z+6,up=.015);M.rail(X(a,8.2),X(b,8.2),z+6)
 # rooms at the back of it, and light
 nb=-riv;bo=X(a if np.dot(d,f.u)>0 else b,15.4);back=box(0,z-.3,L,z+5.5);M.block(rc(a,b,15.4,16.5),z-.3,z+5.5,st('a98f86'));sh_=['shop-a','shop-c','shop-f','shop-h','shop-b','shop-j','shop-d'];k=int(L//6.5)
 for i in range(k):p=bo+d*(i+.5)*L/k;M.put(sh_[i%7],*p,z,yaw(riv),L/k/6.4);M.word(['OYSTERS','ROPE & CHAIN','TEA ROOM','THE TILLER','BOAT TICKETS','SMOKED FISH','MAPS','INK & PAPER'][i%8],p,d,z+4.75,3.6,.42,['7c1f22','1d3a5f','17402f'][i%3],off=.35)
 for i in range(N):
  p=o+d*(i+.5)*w+inl*4.2;M.put('exchange-pendant',*p,z+3.6,sx=.42)
  if i%2:M.put(['cafeMetal','cafeBentwood'][i//2%2],*(p+inl*.8),z,i)
  light(M,Frame(p,d).rect(-.5,.5,-.3,.3),z+5.48)
 # end pavilions with copper hats, stairs to the roof walk behind them
 for s,e in((a-3,-1),(b+3,1)):
  P=rc(s-4,s+4,7,16.5);c=f.loc(*P.centroid.coords[0])
  for(q0,q1,n)in((X(s,7),X(s,16.5),riv),(X(s,16.5),X(s,7),inl)):
   dd=np.array([-n[1],n[0]]);g=box(-4,z-.3,4,z+10.5).difference(arch(-1.9,1.9,z-.4,z+4.6)).difference(arch(-1.3,1.3,z+6.4,z+9.4));M.panel(g,q0,dd,n,.7,st('b9a68a'),'ashlar_t','e8d2b4')
  for v in(-4,4):n=f.u*np.sign(v);dd=np.array([-n[1],n[0]]);g=box(-4.75,z-.3,4.75,z+10.5).difference(arch(-1.7,1.7,z-.4,z+4.6)).difference(arch(-1.7,1.7,z+6.,z+9.4));M.panel(g,f.p(s+v,11.75*land),dd,n,.7,st('b9a68a'),'ashlar_t','e8d2b4')
  M.block(P,z+5.5,z+6,st(WARM),PAVE,under=True);M.block(P.buffer(.6,join_style='mitre'),z+10.5,z+11.1,st(CREAM),under=True);M.frustum(P.buffer(.2,join_style='mitre'),z+11.1,P.centroid,z+17,rgb(GREEN),'copper_t','8fb8a8');M.put('exchange-clock',*(X(s,7)+riv*.05),z+5.5,yaw(riv),sx=.7);M.put('exchange-pendant',*P.centroid.coords[0],z+2.9,sx=.8)
 for s0,sg in((a+1,1),(b-1,-1)):
  fs=Frame(X(s0+sg*13,18.2),-f.u*sg);M.steps(fs,0,11,-1.4,1.4,z,z+6);M.block(rc(min(s0-sg*1,s0+sg*2),max(s0-sg*1,s0+sg*2),16.5,19.6),z,z+6,st(WARM),PAVE);M.rail(X(s0+sg*13,19.6),X(s0+sg*2,19.6),(z,z+6),'railing')
 M.rail(X(a+2.2,16.4),X(b-2.2,16.4),z+6)
 for s in np.arange(a+6,b-4,8):M.put(['planterTree','cafeLong','planterTrough','gardenLounger','benchStone'][int(s)%5],*X(s,13.5),z+6,yaw(riv),seed=int(s+99));M.put('roof-garden'if int(s)%3==0 else'planterStone',*X(s+3.5,14.6),z+6,yaw(riv))
 # the river side: trees, benches, steps to the water, boats
 for s in np.arange(a+3,b,13):
  if abs(s)>9:trees(M,[X(s,2.5)],['treeBirch','treeOlive','treeCherryGreen1'],.95,True,z)
 for s in np.arange(a+9,b,13):
  if abs(s)>9:M.put('benchPark',*X(s,-1.2),z,yaw(riv));M.put('exchange-lamp-five',*X(s+3,-2.6),z)
 for s0,s1 in((a-6,-9),(9,b+6)):M.rail(X(s0,-4.7),X(s1,-4.7),z,'railing')
 fs=Frame(X(0,-5),riv);M.steps(fs,0,7,-9,9,z,305.3,foot=3)
 for s,t in((-30,0),(-17,1),(24,2),(38,3)):
  v=next((v for v in np.arange(-12,-45,-.5)if R.M.water.buffer(-2.6).contains(Pt(*X(s,v)))),-13.5);p=X(s,v);print('boat',s,v);M.put('exchange-boat',*p,WL(R),yaw((f.u[1],-f.u[0])),seed=t,tint=['1d3a5f','7c1f22','2f5d57','8a4b2e'][t]);M.block(rc(s-3,s-1,v+2,-5),z-1.7,z-1.5,rgb('7a6a55'),under=True)
def WL(R):return float(R.G(1800,380))+.08
# ---------------------------------------------------------------- small squares
def ledger(R,M):
 q=R.M.N['sq']['LEDGER'];R.clear(q);c=np.array(q.centroid.coords[0]);f=Frame(c,(.98,-.2));M.carpet(f.disc(0,0,11).difference(f.disc(0,0,10.2)),'graniteDark',up=.03);M.carpet(f.disc(0,0,6.5),'marble',up=.03);M.put('exchange-armillary',*c);M.block(f.disc(0,0,1.6,4),float(R.G(*c))-.3,float(R.G(*c))+1.5,st(CREAM))
 for i in range(4):
  a=i*np.pi/2+np.pi/4;k=f.disc(0,0,19.5,48).difference(f.disc(0,0,12.3,48)).intersection(PG([f.p(0,0),f.p(40*np.cos(a-.5),40*np.sin(a-.5)),f.p(40*np.cos(a+.5),40*np.sin(a+.5))])).intersection(q.buffer(-1.5))
  if k.area<15:continue
  m=np.array(k.centroid.coords[0]);z=float(R.G(*m));bed(M,max(polys(k),key=lambda v:v.area),z,.6,seed=i,kind=['mix','rose','green','mix'][i]);trees(M,[m],['treeCherry1','treeZelkova2','treeCherryGreen2','treeCherry3'][i:i+1],.85,False,z+.35)
 for i in range(8):a=i*np.pi/4;p=f.p(9*np.cos(a),9*np.sin(a));M.put('benchStone',*p,a=yaw(c-p))
 for p,n in((f.p(21,-5),'exchange-kiosk'),(f.p(-20,4),'newsStand'),(f.p(2,-20),'cartFood')):
  if q.contains(Pt(*p)):M.put(n,*p,a=yaw(c-p))
 cafe(M,[p for p in(f.p(s,v)for s in(17,20,23)for v in(2,5,8))if q.buffer(-1).contains(Pt(*p))],f.u,['5a2f57','f1ede2'])
 for i in range(4):
  a=i*np.pi/2;p=f.p(15*np.cos(a),15*np.sin(a));p2=p+f.w*3.2
  if q.contains(Pt(*p2)):M.put('exchange-lamp-five',*p2)
def scribes(R,M):
 q=R.M.N['sq']['SCRIBES'];R.clear(q);c=np.array(q.centroid.coords[0]);f=Frame(c,(.92,.38));z=float(R.G(*c));trees(M,[c],['treeOld'],.85,False);M.carpet(f.disc(0,0,4.4),'mulch',up=.03);M.turned([(4.7,0),(4.7,.5),(4.1,.5),(4.1,0)],*c,z-.1,st(CREAM),24)
 for i in range(8):a=i*np.pi/4+.2;M.put('tableBooks'if i%2 else'benchStone',*f.p(8.6*np.cos(a),8.6*np.sin(a)),a=yaw(-(f.u*np.cos(a)+f.w*np.sin(a))*(1 if i%2 else-1)))
 for i,(s,v)in enumerate([(s,v)for s in(-17,-11,11,17)for v in(-14,-5,5,14)]):
  p=f.p(s,v)
  if q.buffer(-2.5).contains(Pt(*p)):M.put(['exchange-kiosk','stallCloth','tableBooks','stallPottery','stallFlowers'][i%5],*p,a=yaw(f.u*(-1 if s>0 else 1)),tint=['1d3a5f','7c1f22','17402f','d9a22e'][i%4])
 for a in np.arange(0,6,np.pi/3):
  p=f.p(13*np.cos(a),13*np.sin(a))
  if q.buffer(-1).contains(Pt(*p)):M.put('stringLights10',*p,z+5,a)
 for s,v in((-21,0),(21,0),(0,-19),(0,19)):
  if q.buffer(-1).contains(Pt(*f.p(s,v))):M.put('exchange-lamp-five',*f.p(s,v))
def corn(R,M):
 """The open corn exchange: the old market roof on its eight posts, dressed in stone and copper, with a glass lantern on top."""
 q=R.M.N['sq']['CORN'];R.clear(q);c=np.array(q.centroid.coords[0]);f=Frame(c,(1,0));H=R.M.H;z=max(float(H(c[0]+i*17,c[1]+j*13))for i in(-1,1)for j in(-1,1));fl=z+.12;zr=z+6
 for k in range(6):M.block(f.rect(-17-.38*k,17+.38*k,-13-.38*k,13+.38*k),z-4,fl-.16*k,st(WARM),PAVE)
 M.carpet(f.rect(-16.7,16.7,-12.7,12.7),'terracotta',z=fl,up=.012);
 for a,b in((15.9,11.9),(9,5)):M.carpet(f.rect(-a,a,-b,b).difference(f.rect(-a+.45,a-.45,-b+.45,b-.45)),'marble',z=fl,up=.02)
 for s in(-15,-4.95,4.95,15):
  for v in(-11,11):
   p=f.p(s,v);M.block(f.rect(s-.62,s+.62,v-.62,v+.62),fl,zr-.02,st(PALE));M.turned([(.95,0),(.95,.5),(.8,.6)],*p,fl,st(WARM),8,mat='stone_t',tint=PALE);M.turned([(.8,0),(1.05,.35),(1.05,.6)],*p,zr-.62,st(WARM),8,mat='stone_t',tint=PALE);M.tl=0
   for n in(f.u,-f.u,f.w,-f.w):M.panel(box(-.63,fl,.63,zr-.5),p+n*.66,np.array([-n[1],n[0]]),n,.04,st(PALE),'ashlar_t',PALE)
   M.put('wall-lamp',*(p-f.w*np.sign(v)*.68),fl+2.6,yaw(-f.w*np.sign(v)))
 R1=f.rect(-18.3,18.3,-14.3,14.3);M.block(R1.difference(f.rect(-17.9,17.9,-13.9,13.9)),zr-.15,zr+1.35,st(PALE),under=True);M.block(f.rect(-18.9,18.9,-14.9,14.9).difference(f.rect(-17.9,17.9,-13.9,13.9)),zr+1.1,zr+1.5,st(WARM),under=True)
 for n,L,d in((f.u,14.3,18.3),(-f.u,14.3,18.3),(f.w,18.3,14.3),(-f.w,18.3,14.3)):
  a=np.array([-n[1],n[0]]);M.panel(box(-L,zr-.15,L,zr+1.1),c+n*(d+.02),a,n,.03,st(PALE),'ashlar_t',PALE);M.word('CORN EXCHANGE',c+n*(d+.03),a,zr+.45,11,.75,'5a4222',off=.03)
 M.lid(f.rect(-17.9,17.9,-13.9,13.9),zr-.03,rgb('b98a55'),True);M.carpet(f.rect(-17.9,17.9,-13.9,13.9),'wood',z=zr-.05,up=0)
 for s in np.arange(-15,15.1,3.35):M.beam((*f.p(s,-13.9),zr),(*f.p(s,13.9),zr),.3,.42,rgb('6b4a2c'),mat='wood')
 for v in(-11,0,11):M.beam((*f.p(-17.9,v),zr),(*f.p(17.9,v),zr),.36,.5,rgb('6b4a2c'),mat='wood')
 M.frustum(f.rect(-18.9,18.9,-14.9,14.9),zr+1.5,f.rect(-10.6,10.6,-6.6,6.6),zr+4.1,rgb(GREEN),'copper_t','8fb8a8');M.block(f.rect(-10.2,10.2,-6.2,6.2),zr+4.,zr+6.2,rgb('ffe0a8'),m=3)
 for s in np.arange(-10.2,10.3,1.7):
  for v in(-6.25,6.25):M.beam((*f.p(s-.1,v),zr+6.2),(*f.p(s+.1,v),zr+6.2),.2,2.2,DARK)
 for v in np.arange(-6.2,6.3,1.55):
  for s in(-10.25,10.25):M.beam((*f.p(s-.1,v),zr+6.2),(*f.p(s+.1,v),zr+6.2),.2,2.2,DARK)
 M.frustum(f.rect(-11.2,11.2,-7.2,7.2),zr+6.2,f.rect(-4.4,4.4,-.4,.4),zr+10,rgb(GREEN),'copper_t','8fb8a8')
 for s in(-4.2,4.2):M.put('exchange-pinnacle',*f.p(s,0),zr+9.8,sx=.8,tint=PALE)
 for s in(-10,0,10):M.put('exchange-pendant',*f.p(s,0),zr-3.0,sx=1.1)
 M.put('exchange-trading-post',*c,fl,sx=.95);M.block(f.disc(0,0,2.5,8),fl,fl+1,BR)
 S_=['stallBread','stallFruit','stallVegetables','stallFlowers','stallCloth','stallPottery']
 for i,(s,v,a)in enumerate([(s,v,1 if v>0 else-1)for s in(-12,-7.5,7.5,12)for v in(-7.5,7.5)]+[(-10.5,0,1),(10.5,0,-1),(0,-8,-1),(0,8,1)]):M.put(S_[i%6],*f.p(s,v),fl,yaw(f.w*a),sx=.95,tint=['d9a22e','7c1f22','efe9da','17402f'][i%4])
 cov=f.rect(-20.5,20.5,-16.5,16.5);r=q.buffer(-3).exterior
 for i,t in enumerate(np.arange(4,r.length,7.)):
  p=np.array(r.interpolate(t).coords[0])
  if cov.contains(Pt(*p)):continue
  n=(c-p)/np.hypot(*(c-p))
  if i%2==0 and not cov.buffer(1.6).contains(Pt(*p)):trees(M,[p],['treeGinkgo1','treeGinkgo2','treeGinkgo3'][i//2%3:][:1],.8)
  else:M.put(['benchPark','exchange-lamp-five','cafeFolding','exchange-urn'][i//2%4],*p,a=yaw(n),tint=PALE)
def belvedere(R,M):
 """A small hill garden round the old lookout column, which stands in a ring of pillars."""
 q=R.M.N['green']['BELV'];R.clear(q);c=np.array([2158.,-842.]);f=Frame(c,(1,-.03));z=float(R.G(*c))+1.2
 for k in range(6):M.block(f.disc(0,0,9.5-.4*k,40),z-5,z-.9+.15*k+.15,st(WARM),PAVE)
 zb=float(R.M.H(*c))
 for i in range(12):a=i*np.pi/6;p=f.p(6.4*np.cos(a),6.4*np.sin(a));M.put('column-tall',*p,z,tint='ffffff');M.block(Pt(*p).buffer(.35,quad_segs=2),z,z+5,st(CREAM))
 M.turned([(5.8,5),(7.1,5),(7.1,5.8),(7.6,6),(7.6,6.3)],*c,z,st(CREAM),48,mat='ashlar_t');M.turned([(3.3,5.4),(5.8,5)],*c,z,rgb('e8e2d0'),48,True);M.turned([(7.7,6.3),(3.3,8.3)],*c,z,rgb(GREEN),48,mat='copper_t',tint='8fb8a8')
 M.turned([(3.6,0),(3.6,1.2),(3.34,1.4),(3.34,18.0+zb-z),(3.9,18.6+zb-z),(4.1,19.2+zb-z),(5.,19.9+zb-z)],*c,z,st(PALE),32,mat='ashlar_t',tint=PALE)
 for y in(11,14.5):M.turned([(3.4,y),(3.62,y+.1),(3.62,y+.5),(3.4,y+.6)],*c,z,st(WARM),32,mat='stone_t',tint=PALE)
 for i in range(20):a=i*np.pi/10;p0,p1=(f.p(6.2*np.cos(t),6.2*np.sin(t))for t in(a,a+np.pi/10));M.beam((*p0,zb+22.05),(*p1,zb+22.05),.08,.1,DARK,mat='brass');M.beam((*p0,zb+22),(*(p0+(p1-p0)*.03),zb+22),.06,1.,mat='brass')
 M.turned([(5.1,24.4),(4.2,25.6),(2.2,26.8),(.4,27.4),(.3,29),(.05,31)],*c,zb,rgb(GREEN),32,mat='copper_t',tint='8fb8a8')
 for i in range(8):a=i*np.pi/4;n=f.u*np.cos(a)+f.w*np.sin(a);M.put('wall-lamp',*(c+n*3.36),z+3.1,yaw(n))
 inn=q.buffer(-2.5);ring=f.disc(0,0,15,48);paths=sh.union_all([ring.difference(f.disc(0,0,11,48))]+[LS([c,f.p(70*np.cos(a),70*np.sin(a))]).buffer(1.9)for a in(.25,1.9,3.3,4.9)]).intersection(q).difference(f.disc(0,0,9.5,40));M.carpet(paths,'gravel',up=.03);lawn=q.buffer(-.3).difference(paths.buffer(.05)).difference(f.disc(0,0,11,48));M.carpet(lawn,'grass',up=.035);r=np.random.default_rng(8);x0,y0,x1,y1=q.bounds;put=[]
 N=['treeOak1','treeOak2','treeOak3','treeCherry1','treePlane2','pine1','treeBirch','treeCherryGreen3']
 for _ in range(900):
  p=np.array([r.uniform(x0,x1),r.uniform(y0,y1)])
  if lawn.buffer(-1.3).contains(Pt(*p))and Pt(*p).distance(Pt(*c))>17 and all(np.hypot(*(p-v))>8.5 for v in put):put.append(p)
 trees(M,put,N,.85,False)
 for _ in range(260):
  p=np.array([r.uniform(x0,x1),r.uniform(y0,y1)])
  if lawn.buffer(-.6).contains(Pt(*p))and paths.distance(Pt(*p))<2.2:M.put(['shrubBall','flowerBedWhite','flowerRose','flowerBedPurple','grassGreen','shrubLaurel','flowerAzalea'][int(r.integers(7))],*p,a=r.uniform(0,6),sx=r.uniform(.6,.95),seed=int(r.integers(4096)))
 for a in np.arange(0,6.2,np.pi/6):M.put(['benchPark','exchange-lamp-five','benchStone','exchange-urn'][int(round(a/(np.pi/6)))%4],*f.p(10.6*np.cos(a+.1),10.6*np.sin(a+.1)),a=yaw((np.cos(a),np.sin(a))),tint=PALE)
# ---------------------------------------------------------------- a lane of bars behind the towers
BAD=[(1682.9,-493.6),(1663.6,-614.)]
def barlane(R,M):
 i=R.extra['first'];t=R.T[i];l=next(l for w,l in t['lanes']if l.distance(Pt(1684,-545))<3 and l.length>150);t=R.T[i]={**t,'lanes':[q for q in t['lanes']if q[1]is not l]};R.pieces[i]=t ;k=0;print('bar lane',[tuple(np.round(v))for v in l.coords][::3]);NM_=['BLIND TIGER','NIGHT DESK','THE LAST BID','VELVET','TIN & SMOKE','HALF PAST','LITTLE MARGIN','BRASS RAIL','LOW TIDE','SHORT SALE']
 for b in R.within(l.buffer(6.5)):
  if b['p'].distance(l)<5:b['f']=tuple(l.interpolate(l.project(Pt(*b['xy']))).coords[0]);R.style(b,shops=True,street='eat',blade=1.,awning=.5,cafe=True,boards=.8,climber=.3,fam=['walk','mill','rend','stone','walk'][k%5],roof=['terrace','garden','flat'][k%3]);k+=1
 for j,s in enumerate(np.arange(6,l.length-5,6.5)):
  p=np.array(l.interpolate(s).coords[0]);q=np.array(l.interpolate(s+1).coords[0]);u=(q-p)/np.hypot(*(q-p));n=np.array([-u[1],u[0]])*(1 if j%2 else-1);z=float(R.G(*p));M.put('stringLights10',*p,z+4.4+.4*(j%2),np.arctan2(n[1],n[0])+(.5 if j%3 else-.4),sx=.68)
  M.put(['cafeMetal','planterTerracotta','cafeFolding','aBoard','cafeBentwood','planterBowl'][j%6],*(p+n*1.9),a=yaw(-n)+.2,sx=.9,seed=j)
  if j%5==2 and min(np.hypot(*(p-n*2.3-q))for q in BAD)>3:M.put('exchange-barcounter',*(p-n*2.3),a=yaw(n),sx=.8)
 M.carpet(l.buffer(3.1,cap_style='flat'),'brickWall',up=.03)
 for e,s in((1,.5),(-1,l.length-.5)):
  p=np.array(l.interpolate(s).coords[0]);q=np.array(l.interpolate(s+e).coords[0]);n=(p-q)/np.hypot(*(p-q));d=np.array([-n[1],n[0]]);z=float(R.G(*p))
  for v in(-2.9,2.9):M.beam((*(p+d*v),z+5.3),(*(p+d*v+n*.14),z+5.3),.14,5.4,DARK,mat='paintK')
  M.panel(box(-3,z+4.3,3,z+5.4),p,d,n,.12,DARK,'paintK');M.word('TALLY LANE',p,d,z+4.85,5,.6,'efc63f',off=.03)
