"""The station yard: arches, station with its great shed, goods yard, carriage sheds."""
import math,numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG,box
from shapely.ops import unary_union
import fronts as F,roofs as RF,between_rail as BR
from between_lib import Site,arch,circle,solid_box,solid_round
from between_plan import Frame,polys
W=None;BK=['8c5546','9c6a54','7a4a3e','a98468'];CREAM='e4dcc8'
def sx(x):return float(np.interp(x,W[0].p[:,0],W[0].s))
def site(out,G,s,t,deg=0.,z=None):
 """A local frame at a place beside the line: x along it, y to its left."""
 p,u=W[0].at(s,t);return Site(out,p,math.degrees(math.atan2(u[1],u[0]))+deg,float(G(*p))if z is None else z,G)
def prepare(R):
 global ST
 M=R.M;w=BR.Way(M.rail[0],BR.deckz(*M.L['railh']));a=float(np.interp(728,w.p[:,0],w.s));s=np.linspace(a,a+210,12);p,_=w.at(s,np.full(12,31.));q,_=w.at(s,np.full(12,-31.));ST=PG(np.vstack([p,q[::-1]]))
 h=Frame((780.3,-1285.8),-5.62).box(-2,86,-112,-22);R.clear(unary_union([ST.buffer(2),h]));s=np.arange(np.interp(-250,w.p[:,0],w.s),np.interp(1660,w.p[:,0],w.s),10.);p,_=w.at(s,0*s);R.clear(LS(p).buffer(8.5))
def build(out,C,G,R):
 global W
 M=R.M;yard=M.N['yard'];roads=unary_union([g.buffer(M.KERB[k])for k,_,g in M.GR if g.distance(M.railU)<30]);over=[]
 for n,r,i,j in M.DECK:
  g=r['g']if r['kind']=='highway'else sh.ops.substring(r['g'],r['s'][i],r['s'][min(j,len(r['s'])-1)])
  if g.distance(M.railU)<14:over.append(g.buffer({'highway':15}.get(r['kind'],13)))
 over.append(LS([(1282,-1200),(1249,-1760)]).buffer(5.5));side=unary_union([l.buffer(2.3)for t in M.T['pieces']for w,r,l in t['streets']if l.distance(M.railU)<30])
 W=BR.line(out,R,dict(yard=yard,roads=roads,over=over,town=M.N['town'],station=ST,allroads=unary_union([roads,side])));BR.parked(out,W,dict(over=over,station=ST))
 own=[l.buffer(r/2+1.2,cap_style='flat')for t in R.pieces.values()for w,r,l in t['streets']if l.distance(W[0].line)<1]
 arches(out,G,roads,unary_union(own));station(out,G,R);goods(out,G);sheds(out,G);west(out,G)
# ------------------------------------------------------------------ the arches
NAMES=['BOLT & CO','ARCH 9','SPOKE','THE SIDING','FERRITE','LAMP WORKS','COAL HOLE','TIN SHED','BREW 12','UPHOLSTER','DRUM','CELLO REPAIR']
COL=['2e5d52','8a3a32','2f5d7c','c98a2b','4c6f66','7c1f22','3a3d3f','b0593c']
def parapet(st,L,z,tint):
 for e in(-6.0,6.0):st.block(0,L,e-.2,e+.2,z-.1,z+1.05,'brick_t',tint);st.block(0,L,e-.3,e+.3,z+1.05,z+1.2,'concretePale','d8cdb8',base=False)
def arches(out,G,roads,own):
 """Brick arches carry the line through the town, twelve metres each: open ways, shops, workshops."""
 w=W[0];a,b=sx(-236),sx(1640);N=int((b-a)/12);L=(b-a)/N;r=np.random.default_rng(21);k=0
 for i in range(N):
  s=a+i*L;q,_=w.at(s);p2,_=w.at(s+L);D=float(w.h(s+L/2));bay=LS([q,p2]);tint=BK[int(s//190)%4]
  if bay.buffer(6).distance(roads)<.5:continue
  st=Site(out,q,math.degrees(math.atan2(*(p2-q)[::-1])),float(G(*((q+p2)/2))),G);LL=float(np.hypot(*(p2-q)));H=D-st.z-1.75
  if H<2.6:
   for e in(-5.75,5.75):st.block(0,LL,e-.3,e+.3,-1.5,H+.05,'brick_t',tint)
   parapet(st,LL,H+1.75,tint);continue
  wide=min(9.2,LL-2.4);h=min(H-.55,6.9);hole=arch(LL/2,wide,h);lo=-1.5;c=circle(wide/2,12,0,math.pi);rise=min(wide/2,h*.45);hx=LL/2+c[:,0];hz=h-rise+c[:,1]/(wide/2)*rise;hz2=h-rise+c[:,1]/(wide/2)*(rise+.45)
  for e in(-5.7,5.7):
   st.panel((0,e),(LL,e),.62,box(0,lo,LL,H+.05).difference(hole),'brick_t',tint);f=.36 if e>0 else-.36
   ring=PG(np.r_[np.c_[hx,hz],np.c_[LL/2+c[:,0]*1.1,hz2][::-1]]).buffer(0);st.panel((0,e+f),(LL,e+f),.1,ring,'brick_t','c9a070',base=False)
  st.block(-1.2,1.2,-5.4,5.4,lo,H-1.0,'brick_t',tint);T=[]
  for j in range(len(hx)-1):p,o=(hx[j],hz[j]),(hx[j+1],hz[j+1]);T+=[[(p[0],-5.4,p[1]),(p[0],5.4,p[1]),(o[0],5.4,o[1])],[(p[0],-5.4,p[1]),(o[0],5.4,o[1]),(o[0],-5.4,o[1])]]
  T=np.array(T);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);T[n[:,2]>0]=T[n[:,2]>0][:,::-1];st.raw(T,'brick_t',tint)
  for e,f in((-6.05,-1),(6.05,1)):st.block(-.75,.75,min(e,e+f*.35),max(e,e+f*.35),lo,H+.3,'brick_t',tint,base=False);st.block(0,LL,min(e,e+f*.22),max(e,e+f*.22),H+.05,H+.4,'concretePale','d8cdb8')
  parapet(st,LL,H+1.75,tint);x0=(q+p2)[0]/2;kind='open'if bay.buffer(1).intersects(own)or h<4.3 or 728<x0<945 else['open','work','shop','open','store','shop','work','cafe'][(i*5+i//3)%8]
  infill(out,st,LL,wide,h,kind,i,bay.buffer(1).intersects(own));k+=kind!='open'
 print('arches',N,'let',k)
def infill(out,st,LL,w,h,kind,i,road):
 x0,x1=LL/2-w/2,LL/2+w/2;c=COL[i%8];m=LL/2;z=.06;back=-4.6 if i%2 else 4.6;f=-1 if back>0 else 1;yf=f*4.7;face=0 if f<0 else 180
 if road:return
 st.block(x0,x1,-5.4,5.4,-.8,z,'slab'if kind!='open'else'granite')
 if kind=='open':
  if i%3==0:
   for y in(-2.5,2.5):st.put('works-baylight',m,y,h-.3,tint='f1e6cc')
  if i%4==1:st.put(['bikeRackFull','scooterRow','works-crates','binWheelie','palletStack'][i//4%5],x0+1.4,1.,z,90)
  return
 whole=arch(m,w-.1,h).intersection(box(0,-1,LL,20));st.panel((0,back),(LL,back),.3,whole,'brick_t',BK[(i+1)%4])
 if kind in('shop','store'):
  lh=min(4.2,h-.6);st.put('shop-'+'abcdefghij'[i%10],m,yf,z,face,1,lh/4.2,1,seed=i);st.panel((0,yf-f*.3),(LL,yf-f*.3),.25,whole,'brick_t',BK[i%4])
 else: # open to the street: workshop or cafe under the vault
  for e in(x0+.06,x1-.06):st.block(e-.08,e+.08,yf-.1,yf+.1,z,h*.55,'paint_t',c)
  st.panel((0,yf),(LL,yf),.08,whole.intersection(box(0,3.1,LL,20)),'frosted');st.block(x0,x1,yf-.1,yf+.1,3.0,3.45,'paint_t',c)
  for x in np.arange(x0+1.5,x1-.5,1.55):st.block(x-.04,x+.04,yf-.07,yf+.07,3.4,h-1.2,'paint_t',c,base=False)
  for y in(-2,2):st.put('works-baylight',m,y,h-.25,tint=c)
  if kind=='work':
   N=[('works-bench',90),('works-lathe',90),('works-shelves',90),('works-drums',0),('works-furnace',90)]
   for j,(x,y)in enumerate([(x0+.9,-2.6),(x0+.9,1.2),(x1-.9,-2.4),(x1-1.,1.6)]):n,a=N[(i+j)%5];st.put(n,x,y,z,a if x<m else-a,*((.55,.6,.55)if'furnace'in n or'shelves'in n else(1,1,1)))
   st.put(['scooterRow','works-loom','carHatch'][i%3],m,f*-.5,z,0 if i%3 else 90)
  else:
   st.put('works-counter',m,back+f*1.9,z,face,tint=c);st.put('works-shelves',m-2.5,back+f*.8,z,face,1,.55,1)
   for x in(x0+1.6,m,x1-1.6):
    for y in(f*.3,f*2.8):st.put(['cafeMetal','cafeBentwood','south-table'][i%3],x,y,z,i*40+x*30)
   for x in(x0+1.8,x1-1.8):st.put('cafeMetal',x,yf+f*2.2,None,20);st.put('parasolRound',x,yf+f*2.3,None,tint=c)
 st.word(NAMES[i%12],m,yf+f*.6,min(h-.45,4.65 if kind in('shop','store')else 3.75),face,min(4.6,w-3),.42,'f1e6cc')
# ------------------------------------------------------------------ the station
PT=1.32
def station(out,G,R):
 w=W[0];a=sx(728);S0,S1,ST2=a+2,a+208,a+430;V=lambda s:30.5 if s<=S1 else 6+24.5*max(0,1-(s-S1)/(ST2-S1))**1.25
 idx=np.arange(int(np.searchsorted(w.s,S0)),int(np.searchsorted(w.s,ST2))+1);hw=np.array([V(s)for s in w.s[idx]])
 def band(t0,t1,z0,z1,mat,tint,nrm):
  """nrm: which way it looks: 'up','down' or a side of the line (1 left, -1 right)."""
  A=w.p[idx]+w.n[idx]*t0[:,None];B=w.p[idx]+w.n[idx]*t1[:,None];a_=np.stack([A[:,0],w.z[idx]+z0,-A[:,1]],-1);b=np.stack([B[:,0],w.z[idx]+z1,-B[:,1]],-1);T=np.concatenate([np.stack([a_[:-1],b[:-1],b[1:]],1),np.stack([a_[:-1],b[1:],a_[1:]],1)]);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);l=np.linalg.norm(n,axis=1);T,n=T[l>1e-4],n[l>1e-4]/l[l>1e-4][:,None]
  if nrm in('up','down'):bad=(n[:,1]<0)==(nrm=='up')
  else:m=w.n[len(w.n)//20*9]*0+w.n[idx].mean(0)*nrm;bad=n[:,0]*m[0]-n[:,2]*m[1]<0
  T[bad]=T[bad][:,::-1];n[bad]*=-1;t=RF.code(T,F.skin(F.PLAIN,F.tint_of(tint if tint!='ffffff'else'ada293')));out.base('city','b0',t);out.base('distant','f0',t);out.tris(T+n[:,None]*.02,mat,tint)
 o=np.full(len(idx),5.9)
 for sd in(1,-1):
  E,E2=hw*sd,(hw-.3)*sd;band(E,o*sd,0,0,'gravel','ffffff','up');band(E,o*sd,-1.3,-1.3,'concrete','ffffff','down');band(E,E,-1.3,1.1,'brick_t','8c5546',sd);band(E2,E2,0,1.1,'brick_t','8c5546',-sd);band(E,E2,1.1,1.1,'concretePale','ffffff','up')
 for s in np.arange(S0+1,ST2-8,12.): # columns below
  for sd in(1,-1):
   for t in(11.5,17.5,23.5,29.3):
    if t>V(s)-.6:continue
    q=site(out,G,s,t*sd);h=float(w.h(s))-1.3-q.z;q.block(-.55,.55,-.55,.55,-1,h,'brick_t','8c5546');q.block(-.8,.8,-.8,.8,-.5,.5,'concretePale');q.block(-.85,.85,-.85,.85,h-.6,h,'concretePale')
   if s<S1:q=site(out,G,s+6,17.5*sd);h=float(w.h(s+6))-1.35-q.z;q.put('works-baylight',0,[-3.,9.*sd],h-.05,tint='f1e6cc')
 under(out,G,S0,S1)
 for sd in(1,-1): # more tracks, running out to the main line in the east
  for t,e in((11.6,ST2-25),(15.8,ST2-60)):
   s=np.arange(S0+6,e,6.);k=np.clip((s-S1+10)/(e-S1+10),0,1);k=k*k*(3-2*k);p,_=w.at(s,sd*(t*(1-k)+2.1*k));gw=BR.Way(LS(p),0.,3.);gw.z=np.interp(np.linspace(0,1,len(gw.s)),np.linspace(0,1,len(s)),w.h(s));keep=np.ones(len(gw.s),bool)
   BR.sweep(out,gw,0,len(gw.s)-1,[(1.9,.03),(1.5,.22),(-1.5,.22),(-1.9,.03)],'gravel');BR.rails(out,gw,0);BR.sleepers(out,gw,0,0,keep,'between-sleeper1',hi=gw.L*.82)
   q,u=w.at(S0+5,t*sd);out.put('between-buffer',*q,float(w.h(S0+5))+.3,math.atan2(u[1],u[0])+math.pi*0)
   if (t>12)==(sd>0):BR.train(out,gw,10 if t<12 else 14,0,BR.unit(6 if t<12 else 5,BR.LIV[(sd+1)+(t>12)]))
 BR.train(out,w,S0+30,2.1,BR.unit(6,'2f6c8f'));BR.train(out,w,S0+62,-2.1,BR.unit(4,'d9a22e'))
 i0,i1=int(np.searchsorted(w.s,S0+3)),int(np.searchsorted(w.s,S1-1))
 for t0,t1 in((3.85,9.95),(17.45,30.2)): # platforms
  for sd in(1,-1):
   lo,hi=(t0,t1)if sd>0 else(-t1,-t0);BR.sweep(out,w,i0,i1,[(hi,0),(hi,PT),(lo,PT),(lo,0)],'slab',base='cfc8b8')
   for e,d in((hi,-1),(lo,1)):
    if abs(e)<30:BR.sweep(out,w,i0,i1,[(max(e+d*.25,e+d*.6),PT+.02),(min(e+d*.25,e+d*.6),PT+.02)],'hazard');BR.sweep(out,w,i0,i1,[(max(e,e+d*.25),PT+.015),(min(e,e+d*.25),PT+.015)],'concretePale')
   for s in(w.s[i0],w.s[i1]):q=site(out,G,s,(lo+hi)/2,0,float(w.h(s)));q.block(-.3,.3,-(hi-lo)/2,(hi-lo)/2,-.02,PT,'concretePale')
 shed(out,G,S0,S0+162);r=np.random.default_rng(4)
 for t,wd in((6.9,0),(-6.9,0),(21.5,1),(-21.5,1)):
  for j,s in enumerate(np.arange(S0+14,S1-6,8.)):
   q=site(out,G,s,t,0,float(w.h(s))+PT);k=j%5;f=1 if t>0 else-1
   if s>S0+166:q.put('between-platroof',0,0,0,tint='2e5d52');solid_box(out,None,*q.P(0,0),q.t,3.9,3.9,q.z+4.6,q.z+4.9,'8b969e')
   if k in(0,3):q.put('between-seats',0,0,0,0,tint=['2f5d7c','8a3a32'][j%2])
   if k==1:q.put('between-platsign',0,-1.,0,0);q.word('MAIA CENTRAL',0,-1.06,2.25,0,2.2,.3,'f4f2ec',.03);q.word('MAIA CENTRAL',0,-.94,2.25,180,2.2,.3,'f4f2ec',.03)
   if k==2:q.put(['planterBowl','binSquare','infoPillar','postPillar'][j//5%4],0,0,0)
   if k==3:q.put('central-luggage',2.2,.6,0,r.uniform(0,360))
   if k==4 and s<S0+160:q.put('clockPost',0,0,0)
   if wd:
    y=4.6*f;a_=180 if t<0 else 0
    if k in(1,3):q.put(['central-kiosk','flowerStand','newsStand','central-hallBench','cartFood'][j%5],0,y,0,a_)
    if k==0:q.put('planterTree',1,y,0)
    if k==2:q.put('meterTicket',[0,1,2],[y+1.5*f]*3,0,a_)
 concourse(out,G,S0);south(out,G,S0,S1)
def shed(out,G,s0,s1):
 """One roof over every track: a steel vault sixty metres wide, metal at the sides, frosted above, open along the ridge."""
 w=W[0];n=16;a=np.linspace(0,math.pi,n+1);ty=31.2*np.cos(a);zz=PT+6.2+13.5*np.sin(a)**.85;S=np.arange(s0,s1+.1,9.);P,_=w.at(np.repeat(S,n+1),np.tile(ty,len(S)));V=np.stack([P[:,0],np.repeat(w.h(S),n+1)+np.tile(zz,len(S)),-P[:,1]],-1).reshape(len(S),n+1,3)
 for j in range(n):
  if j in(7,8):continue
  A,B,C_,D=V[:-1,j],V[1:,j],V[1:,j+1],V[:-1,j+1];T=np.concatenate([np.stack([A,C_,B],1),np.stack([A,D,C_],1)]);nn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);T[nn[:,1]<0]=T[nn[:,1]<0][:,::-1];glass=j not in(0,1,2,5,10,13,14,15);t=RF.code(np.concatenate([T,T[:,::-1]]),F.skin(F.PLAIN,F.tint_of('c9d2d0'if glass else'5f7f78')));out.base('city','b0',t);out.base('distant','f0',t);U=T.copy();U[:,:,1]+=.03;L=T[:,::-1].copy();L[:,:,1]-=.03;out.tris(np.concatenate([U,L]),'frosted'if glass else'sheet_t','ffffff'if glass else'5f7f78')
 for k,s in enumerate(S):
  q=site(out,G,s,0,0,float(w.h(s)))
  for j in range(n):q.beam((0,ty[j],zz[j]-.25),(0,ty[j+1],zz[j+1]-.25),.28,.5,'paint_t',CREAM,base=j in(7,8))
  for j in range(1,n):q.beam((0,ty[j],zz[j]-1.9),(0,ty[j],zz[j]-.3),.1,.1,'paint_t',CREAM)
  for j in range(1,n-1):q.beam((0,ty[j],zz[j]-1.9),(0,ty[j+1],zz[j+1]-1.9),.14,.14,'paint_t',CREAM);q.beam((0,ty[j],zz[j]-1.9),(0,ty[j+1],zz[j+1]-.3),.08,.08,'paint_t',CREAM)
  for e in(-31.2,31.2):g=float(G(*q.P(0,e)))-q.z;q.block(-.45,.45,e-.45,e+.45,g-1,PT+6.3,'paint_t',CREAM);q.block(-.7,.7,e-.7,e+.7,g-1,g+.9,'concretePale');q.block(-.6,.6,e-.6,e+.6,PT+5.9,PT+6.5,'paint_t','2e5d52')
  if k%2==0:
   for t in(-20,-7,7,20):h=PT+(13 if abs(t)<10 else 10);q.put('central-pendant',0,t,h,0,2,2,2);q.beam((0,t,h),(0,t,float(np.interp(t,ty[::-1],zz[::-1]))),.03,.03,'iron')
 for j in range(1,n):p=V[:,j]-[0,.12,0];BR.cable(out,p[:-1],p[1:],.09)
 for s,f in((S[0],-1),(S[-1],1)): # end screens: a fan of glass above the trains
  q=site(out,G,s,0,0,float(w.h(s)));q.panel((f*.1,0),(f*.1,1),.12,PG(list(zip(ty,zz))).intersection(box(-40,PT+8.2,40,60)),'frosted')
  for t in np.arange(-28,28.1,4.):
   top=np.interp(t,ty[::-1],zz[::-1])
   if top>PT+8.4:q.block(f*.1-.15,f*.1+.15,t-.09,t+.09,PT+8.2,top,'paint_t',CREAM,base=False)
  q.block(f*.1-.25,f*.1+.25,-30,30,PT+7.9,PT+8.4,'paint_t','2e5d52');q.word('MAIA CENTRAL',f*.5,0,PT+10.6,90*f,26,2.,'3a3026');q.put('exchange-clock-big',f*.6,0,PT+14.2,90*f)
def under(out,G,S0,S1):
 """Below the platforms: a hall of brick columns with a market, bicycles and waiting cabs."""
 w=W[0];c=['stallFlowers','stallBread','stallFruit','cartFood','stallCloth','newsStand'];o=Site(out,(0,0),0,0.,G)
 for sd in(1,-1):
  s=np.linspace(S0,S1,10);a,_=w.at(s,np.full(10,6.5*sd));b,_=w.at(s,np.full(10,30.*sd));o.drape(PG(np.vstack([a,b[::-1]])).buffer(0),'granite',lift=.04,step=8)
  for k,s in enumerate(np.arange(S0+7,S1-6,6.)):
   if sd>0:
    q=site(out,G,s,14.5);q.put(c[k%6],0,0,0,180 if k%2 else 0)
    if k%2:q.put('crateStack',1.9,.8,0,k*30)
    if k%3==0:q=site(out,G,s,26.5);q.put('cafeLong',0,0,0,90);q.put('cafeBentwood',2.5,0,0,20)
   else:
    q=site(out,G,s,-15);q.put('bikeRackFull',[0,2.6],0,0,0)
    if k%2==0:q=site(out,G,s,-26.4);q.put('carTaxi',0,0,0,90);solid_box(out,G,*q.P(0,0),q.t+math.pi/2,1.,2.2,q.z+.2,q.z+1.3,'c98a2b')
def concourse(out,G,S0):
 """From the stone hall to the trains: a tall glazed street hall, then wide stairs."""
 w=W[0];s=Site(out,(780.3,-1285.8),-5.62,320.35,G);X0,X1,Y0,Y1=-.5,84.,-74.,-22.6;zs=float(w.h(w.S(*s.P(42,-106))))+PT-s.z;E='ashlar_t';EC='f1e2c8'
 s.block(X0,X1,Y0,Y1,-4.5,0,'marble','e9e2d2')
 for y in np.arange(Y0+4,Y1,8):s.block(X0+1,X1-1,y-.2,y+.2,0,.012,'graniteDark',base=False)
 for x in np.arange(X0+8,X1,8.):s.block(x-.2,x+.2,Y0+1,Y1-1,0,.011,'graniteDark',base=False)
 H=11.5;n=12;a=np.linspace(0,math.pi,n+1);mid=(Y0+Y1)/2;yy=mid+((Y1-Y0)/2+.4)*np.cos(a);zz=H+13.*np.sin(a)**.9;bx=np.linspace(X0,X1,11);top=lambda y:float(np.interp(y,yy[::-1],zz[::-1]))
 for x in bx:
  for y in(Y0,Y1):s.block(x-.6,x+.6,y-.6,y+.6,-4,H+.2,E,EC);s.block(x-.8,x+.8,y-.8,y+.8,0,1.3,'stone_t','d8cdb8');s.block(x-.85,x+.85,y-.85,y+.85,H-.7,H+.2,'stone_t','fff6e4')
  for j in range(n):s.beam((x,yy[j],zz[j]-.2),(x,yy[j+1],zz[j+1]-.2),.35,.55,'paint_t',CREAM,base=j in(5,6))
 for j in range(n):
  glass=2<=j<=9
  if j not in(5,6):s.slab([[(X0,yy[j+1],zz[j+1]),(X0,yy[j],zz[j]),(X1,yy[j],zz[j]),(X1,yy[j+1],zz[j+1])][::-1]],.12,'frosted'if glass else'copper_t','ffffff'if glass else'8fb3a2')
  s.beam((X0,yy[j],zz[j]-.3),(X1,yy[j],zz[j]-.3),.2,.3,'paint_t',CREAM)
 for x,f in((X0,-1),(X1,1)): # glass ends with ways out to the squares at either side
  g=PG([(Y1,-4),(Y1,H),*zip(yy[1:-1],zz[1:-1]),(Y0,H),(Y0,-4)]).buffer(0);s.panel((x,0),(x,1),.7,g.difference(g.buffer(-1.3)).union(g.intersection(box(Y0,-5,Y1,9.4))).difference(unary_union([arch(mid+d,8.,7.6)for d in(-15,0,15)])),E,EC);s.panel((x,0),(x,1),.1,g.buffer(-1.2).intersection(box(Y0,9.3,Y1,60)),'frosted')
  for d in np.arange(-20,20.1,4):s.block(x-.14,x+.14,mid+d-.1,mid+d+.1,9.4,top(mid+d)-.8,'paint_t',CREAM,base=False)
  s.word('TO THE TRAINS',x+f*.4,mid,8.6,90*f,12,.9,'3a3026')
 s.block(64.3,X1-.6,Y1-.5,Y1+.3,0,H,E,EC)
 for k,x in enumerate((68.,74.6)):s.put('shop-'+'bd'[k],x,Y1-.52,0,0)
 for i in range(10):
  m=(bx[i]+bx[i+1])/2
  if i%2==0:s.put('planterTree',m,Y1-7,0)
  s.put('central-hallBench',m,Y1-11,0,0);s.put('central-hallBench',m,Y1-12.4,0,180);s.put(['central-kiosk','central-luggage','garden-kiosk','central-luggage','central-kiosk'][i%5],m,Y0+14,0,i*40)
 for x in(21,42,63):s.put('central-board',x,Y0+1.2,8.,180,1.3,1.3,1.3)
 for x in(31.5,52.5):s.put('exchange-clock',x,Y0+.8,8.6,180)
 for x in np.arange(14,72,1.05):
  if int(x*10)%90<74:s.put('central-ticketGate',x,Y0+4.5,0,0)
 for x in(12,30,48,66):s.put('exchange-pendant',x,mid,H+4.,0,1.5,1.5,1.5);s.beam((x,mid,H+6.5),(x,mid,H+13),.05,.05,'iron')
 # one broad flight with a landing, moving stairs each side
 ye=-91.;half=zs/2
 def flight(x0,x1,ya,yb,za,zb):
  m=max(2,int((zb-za)/.17))
  for i in range(m):s.block(x0,x1,yb,ya+(yb-ya)*i/m,za-.8,za+(zb-za)*(i+1)/m,'granite')
 flight(24,60,Y0,Y0-7.6,0,half);s.block(24,60,Y0-10.,Y0-7.6,-1,half,'granite');flight(24,60,Y0-10.,ye,half,zs);zst=lambda y:half*min(1,(Y0-y)/7.6)if y>Y0-10 else half+half*min(1,(Y0-10-y)/(Y0-10-ye))
 for x in(24,36,48,60):
  for y in np.arange(Y0-.9,ye+.2,-2.0):y2=max(y-2,ye);s.beam((x,y,zst(y)+1.),(x,y2,zst(y2)+1.),.07,.07,'iron');s.block(x-.03,x+.03,y-.03,y+.03,zst(y)-.3,zst(y)+1.,'iron',base=False)
 k=zs/4.5;run=(Y0-ye-1.5)/8.9
 for x in(14,16.2,18.4,66,68.2,70.4):s.put('between-escalator',x,Y0-1.3,0,180,1,k,run);s.slab([[(x+.5,Y0-1.5,.0),(x-.5,Y0-1.5,0),(x-.5,ye,zs-.05),(x+.5,ye,zs-.05)]],.4,None,'857b72')
 back=lambda x:float(((w.at(w.S(*s.P(x,-108)),30.3)[0]-s.o)@s.v));ya,yb=back(X0),back(X1);s.prism([(X0,ya),(X1,yb),(X1,ye),(X0,ye)],zs-.8,zs,'slab')
 for x in np.arange(X0+2,X1,8.):s.block(x-.4,x+.4,ye-.6,ye+.2,-5,zs-.8,'brick_t','8c5546')
 for a_,b in((X0,11.5),(20.,23.7),(60.3,64.5),(72.,X1)):s.put('railing',np.arange(a_+1,b-.4,2.),ye,zs,0);s.block(a_,b,ye-.05,ye+.05,zs,zs+1.1,None,'484b4f')
 for i in range(10): # folded roof over the stairs
  a_,b=bx[i],bx[i+1];m=(a_+b)/2;y0,y1=Y0-.6,(ya+yb)/2+1;zr=zs+5.6;s.slab([[(a_,y1,zr),(m,y1,zr+2.2),(m,y0,zr+2.2),(a_,y0,zr)],[(m,y1,zr+2.2),(b,y1,zr),(b,y0,zr),(m,y0,zr+2.2)]],.1,'frosted');s.beam((a_,y0,zr),(a_,y1,zr),.25,.35,'paint_t','2e5d52',base=True)
  for y in(y0-9,y1+1):
   if not(10<a_<74 and y>ye):s.block(a_-.16,a_+.16,y-.16,y+.16,-3 if y>ye else zs,zr,'paint_t',CREAM)
 # squares beside it: cabs to the west, trees and benches
 for k,y in enumerate(np.arange(-100,-30,7.)):
  s.put('carTaxi',-20,y,None,180);s.put('bollardSteel',-16.6,[y+2,y-1.5],None)
  if k%2:s.put('lampModern',-8,y,None,90)
 for y in(-38,-52,-66,-80,-94):s.put('treePlane1',-11.5,y,None,y);s.put('treeGrate',-11.5,y,None);s.put('benchModern',-6.,y+3,None,90);s.put('bikeRackFull',88.5,y,None,90)
def south(out,G,S0,S1):
 """The south front: brick arches with shops, a stair near each end, a small square with trees."""
 w=W[0];L=11.9;n=int((S1-S0)/L)
 for i in range(n):
  q=site(out,G,S0+i*L,-31.1);p2,_=w.at(S0+(i+1)*L,-31.1);LL=float(np.hypot(*(p2-q.o)));H=float(w.h(S0+(i+.5)*L))-q.z;stair=i in(3,n-4)
  q.panel((0,0),(LL,0),.7,box(0,-1.5,LL,H).difference(arch(LL/2,8.8,H-1.9)),'brick_t','8c5546');q.block(-.7,.7,-.75,.1,-1.5,H+.5,'brick_t','7a4a3e');q.block(-.05,LL+.05,-.6,0,H-.1,H+.4,'concretePale','d8cdb8');q.put('works-lampgoose',LL/2,-.4,H-1.2,0)
  if i%3!=1 and not stair:q.put('shop-'+'acegij'[i%6],LL/2,.1,.05,0,1.2,1,1);q.block(LL/2-3.8,LL/2+3.8,.3,.6,0,4.2,None,'a5aea2');q.word(['TIMETABLE','PIE COUNTER','LOST & FOUND','PARCELS','PLATFORM BAR','HEELS'][i%6],LL/2,-.42,4.75,0,5.5,.5,'f1e6cc')
  if stair: # straight up beside the wall to the south platform
   f=1 if i<n/2 else-1;ln=14.;zt=H+PT;m=int(zt/.17);x0=LL/2-4*f;X=lambda d:x0+f*d
   for j in range(m):a,b=sorted((X(ln*j/m),X(ln)));q.block(a,b,-4.6,-1.,-1.5,zt*(j+1)/m,'granite')
   a,b=sorted((X(ln),X(ln+4)));q.block(a,b,-4.6,1.2,-1.5,zt,'granite')
   for j in range(8):q.beam((X(ln*j/8),-4.5,zt*j/8+1.1),(X(ln*(j+1)/8),-4.5,zt*(j+1)/8+1.1),.07,.07,'iron');x=X(ln*(j+.5)/8);q.block(x-.03,x+.03,-4.53,-4.47,zt*j/8,zt*(j+.5)/8+1.1,'iron',base=False)
 for j,s in enumerate(np.arange(S0+8,S1+14,15.)):q=site(out,G,s,-44);q.put(['treePlane2','treeZelkova2','treePlane1'][j%3],0,0,None,s*7);q.put('treeGrate',0,0,None);q.put('benchStone',0,-3,None,0);q.put('lampGlobes',7.5,-4,None,0);q.put(['flowerBedRed','planterStone','flowerBedWhite'][j%3],7.5,2,None);q.put('bikeRackFull',3.8,9,None)
 q=site(out,G,S0+104,-56);q.put('fountainTiered',0,0,None,0,1.3,1.3,1.3);q.put('benchRound',[-9,9],0,None);q.put('clockPost',0,7,None)
# ------------------------------------------------------------------ goods yard
def goods(out,G):
 w=W[0];r=np.random.default_rng(31);T='2f5d7c d6d2c4 b5482f 3e6b4f c98a2b 5a6a72 8a3a32'.split();a,b=sx(205),sx(560)
 for t in(-13.,-18.,-23.):
  s=np.arange(a,b,8.);p,_=w.at(s,np.full(len(s),t));gw=BR.ground_track(out,LS(p),G);s0=8+r.uniform(0,40);cars=BR.goods(r,int(r.integers(14,20)));BR.train(out,gw,s0,0,cars);BR.flats(out,gw,s0,0,cars,0,r)
  for d,f in((1.5,0),(gw.L-1.5,math.pi)):e,u=gw.at(d);out.put('between-buffer',*e,float(gw.h(d))+.3,math.atan2(u[1],u[0])+f)
 q=site(out,G,sx(340),66);q.z=max(q.z+q.g(x,y)for x in(-48,48)for y in(-11,11))+.1;openshed(q,96,22,7.5,'GOODS NORTH','4c6f66','c98a2b');q.block(-44,44,-6,6,-1.5,1.15,'concrete')
 for x in np.arange(-40,41,5.2):q.put(['works-crates','works-bales','palletStack','works-drums-many','works-sacks','works-slabs'][int(r.integers(6))],x,r.uniform(-3.4,3.4),1.15,r.uniform(-15,15))
 for x in(-34,-20,-4,14,30):q.put('lorry',x,-15.5,None,180);solid_box(out,G,*q.P(x,-15.5),q.t,1.2,4.2,q.z+.5+q.g(x,-15.5),q.z+3.2+q.g(x,-15.5),'d8d8d0')
 for x0 in(sx(228),sx(330),sx(410),sx(490)): # containers
  for i in range(5):
   for j in range(4):
    if r.random()<.14 or 290<x0+i*13.2+w.p[0,0]*0<0:continue
    q=site(out,G,x0+i*13.2,-33-j*8.2)
    if abs(q.o[0]-300)<11:continue
    for l in range(1+int(r.random()<.75)+int(r.random()<.4)):c=T[int(r.integers(7))];q.put('works-container-long',0,0,l*2.6+.05,0,tint=c);solid_box(out,G,*q.P(0,0),q.t,6.1,1.2,q.z+l*2.6-.3*(l==0),q.z+l*2.6+2.55,c)
 for x in(262,455):
  q=site(out,G,sx(x),-26);q.put('works-gantry',0,0,0,0);solid_box(out,G,*q.P(0,0),q.t,12.5,.5,q.z+10.3,q.z+11.6,'c98a2b')
  for e in(-12,12):[solid_box(out,G,*q.P(e,y),q.t,.3,.3,q.z-.3,q.z+10,'c98a2b')for y in(-3.2,3.2)]
 for i in range(9):
  q=site(out,G,sx(224+i*42),-67.5);q.put(['lorry','truckSmall','vanPanel','works-fork'][i%4],0,0,None,90)
  if i%2==0:q.put('between-floodmast',18,2,None,90);solid_round(out,*q.P(18,2),.25,q.z-.5,q.z+17.5,'8b969e')
 for i,x in enumerate(np.arange(318,574,13.)):
  q=site(out,G,sx(x),[19,31][i%2]);n=['lorry','works-container','truckSmall','lorry','works-timber','works-beams','works-tubes'][i%7];L=n in('lorry','truckSmall');q.put(n,0,0,None,90 if L else 0);solid_box(out,G,*q.P(0,0),q.t,2.9 if n in('works-container','truckSmall')else 4,1.1,q.z-.2,q.z+(3 if n=='lorry'else 2.4 if n in('works-container','truckSmall')else 1.4),'d8d8d0')
def openshed(s,L,W_,H,name,rt,ct,bay=12.,ridge=3.):
 """A long roof on steel columns, open on all sides, centred on the frame."""
 X=np.linspace(-L/2,L/2,int(round(L/bay))+1);n=len(X)-1;half=W_/2;f=lambda y:H+ridge*(1-abs(y)/half)
 for x in X:
  for y in(-half,half):g=min(0,s.g(x,y));s.block(x-.2,x+.2,y-.2,y+.2,g-1,H,'paint_t',ct);s.block(x-.5,x+.5,y-.5,y+.5,g-1,.6,'concrete')
  s.beam((x,-half,H-.2),(x,half,H-.2),.2,.35,'paint_t',ct)
  for e in(-1,1):
   s.beam((x,e*half,H-.1),(x,0,H+ridge-.15),.2,.3,'paint_t',ct)
   for k in(.25,.5,.75):s.beam((x,e*half*k,H-.2),(x,e*half*k,f(half*k)-.2),.09,.09,'paint_t',ct);s.beam((x,e*half*k,H-.2),(x,e*half*(k-.25),f(half*(k-.25))-.2),.07,.07,'paint_t',ct)
   for d in(-1.6,1.6):s.beam((x+d,e*half,H-.1),(x,e*half,H-1.8),.12,.12,'paint_t',ct)
 for i in range(n):
  a,b=X[i]-(1.5 if i==0 else 0),X[i+1]+(1.5 if i==n-1 else 0)
  for e in(-1,1):
   yy=[e*(half+1.6),e*half*.55,e*half*.25,0]
   for k,(p,q)in enumerate(zip(yy[:-1],yy[1:])):P=[(a,p,f(p)),(b,p,f(p)),(b,q,f(q)),(a,q,f(q))];g=i%2==1 and k==1;s.slab([P if e<0 else P[::-1]],.1,'frosted'if g else'sheet_t','ffffff'if g else rt)
  s.put('works-baylight',(X[i]+X[i+1])/2,[-W_/4,W_/4],H-.3,tint=rt)
 s.block(-L/2-1.5,L/2+1.5,-.7,.7,H+ridge-.05,H+ridge+.35,'sheet_t',rt)
 if name:
  for x,a in((-L/2-.3,-90),(L/2+.3,90)):s.block(x-.05,x+.05,-half,half,H-1.1,H+.05,'paint_t',rt);s.word(name,x+(.07 if a>0 else-.07),0,H-.5,a,W_*.6,.75,'f1e6cc')
# ------------------------------------------------------------------ carriage sidings
def sheds(out,G):
 w=W[0];r=np.random.default_rng(41);far=(14,18.6,23.2,27.8,36,40.6,45.2,49.8,58,62.6);clear=lambda p:not any(abs(p[0]-x)<13 for x in(1266,1330,1560))
 for sd,ts in((1,far),(-1,far[:9])):
  for k,t in enumerate(ts):
   a,b=sx(1095)+k*9,sx(1640)+40-k*6;s=np.arange(a,b,8.);e=np.clip((s-(b-130-k*8))/(130+k*6),0,1);e=e*e*(3-2*e);p,_=w.at(s,sd*(t*(1-e)+(9+k*1.6)*e));gw=BR.ground_track(out,LS(p),G);q,u=gw.at(1.5);out.put('between-buffer',*q,float(gw.h(1.5))+.3,math.atan2(u[1],u[0]));c=BR.LIV[int(r.integers(4))];s0=12+r.uniform(0,30)
   while s0<gw.L-260:
    n=int(r.integers(3,7))
    if r.random()<.78:s0=BR.train(out,gw,s0,0,BR.unit(n,c)if r.random()<.75 else BR.goods(r,n+2),z=clear)
    s0+=r.uniform(8,90)
  for i,x in enumerate((1190,1430)):openshed(site(out,G,sx(x),sd*20.9),108,20.5,7.,'CARRIAGE SHED %d'%(1+i+2*(sd<0)),['8a3a32','3f6f8c','4c6f66','8a4638'][i+2*(sd<0)],CREAM)
  for x in(1210,1480):openshed(site(out,G,sx(x),sd*42.9),84,20.5,7.,'PAINT SHOP'if sd>0 else'WHEEL SHOP','8fa3ad','4d5358')
  for s in np.arange(sx(1100),sx(1620),70):q=site(out,G,s,sd*32.);q.put('between-floodmast',0,0,None,0);solid_round(out,*q.P(0,0),.25,q.z-.5,q.z+17.5,'8b969e')
  for s in np.arange(sx(1110),sx(1640),16.):
   if r.random()<.7:q=site(out,G,s,sd*(67.5+r.uniform(-.5,.5)));q.put(['works-bogie','works-rails','works-beams','works-drums-many','utilityBoxC','works-hut','works-reel','palletStack','works-tubes'][int(r.integers(9))],0,0,None,0)
 q=site(out,G,sx(1085),14);h=8. # signal box on legs
 for x in(-4,4):
  for y in(-2.4,2.4):q.block(x-.25,x+.25,y-.25,y+.25,-1,h,'brick_t','8c5546')
 q.block(-5,5,-3.2,3.2,h,h+.3,'concrete');q.block(-4.8,4.8,-3,3,h+.3,h+1.2,'paint_t','2e5d52');q.block(-4.6,4.6,-2.8,2.8,h+1.2,h+3.,'glass')
 for x in np.arange(-4.8,4.9,1.6):
  for y in(-3,3):q.block(x-.06,x+.06,y-.06,y+.06,h+1.2,h+3,'paintW',base=False)
 q.slab([[(-5.6,-3.8,h+3),(5.6,-3.8,h+3),(5.6,0,h+4.6),(-5.6,0,h+4.6)],[(-5.6,0,h+4.6),(5.6,0,h+4.6),(5.6,3.8,h+3),(-5.6,3.8,h+3)]],.15,'roofSlate');q.word('MAIA EAST',0,-3.1,h+.75,0,5,.6,'f1e6cc')
 q=site(out,G,sx(1625),-60);q.put('roof-tank',0,0,None,0,1.8,1.9,1.8);solid_round(out,*q.P(0,0),2.4,q.z+5.5,q.z+11,'7d4a3f')
def west(out,G):
 """Market tables under the trees beside the western arches."""
 for k,x in enumerate(np.arange(-180,40,13.)):
  q=site(out,G,sx(x),-24);q.put(['stallVegetables','stallFruit','stallCloth','stallPottery','stallBread','cartFood'][k%6],0,0,None,0 if k%2 else 180);q.put(['cafeLong','crateStack','treeBirch','palletStack'][k%4],4,-8,None,k*25)
  if k%3==0:q.put('lampLane',6,-12,None,0)
