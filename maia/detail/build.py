"""Maia with the Exchange in detail. Same map and blocks as maia/whole; writes only maia/detail/. sh maia/preview80/run.sh maia/detail/build.py"""
import sys;sys.path[:0]=['maia/detail']
import time,numpy as np,shapely as sh
sys.path.insert(0,'maia/whole');import mesh as M
import parts as D,houses as HS,street as ST
from parts import rgb,put,skin,box,cyl
from mesh import E,LS,Pt,PG,unary_union,polys,lines,GR,ROAD,KERB,V3
X=E.X;WHITE,YEL,RED_=rgb('dcdcd4')[0],rgb('d9a534')[0],rgb('a8453a')[0]
ZONE=E.P.buffer(34).intersection(E.P.buffer(34)) # the piece and the roads round it
# ---------------------------------------------------------------- roads
def roads():
 o=[]
 for k,n,g in GR:
  if k in('avenue','street')and g.distance(E.P)<25:
   for l in lines(g.intersection(E.P.buffer(140)),20):o.append((n,ROAD[k],'main',l,3 if k=='avenue'else 2,(1,1)))
 mainU=unary_union([r[3]for r in o])
 for n,w,r,k,l in X.ST:
  if k!='street'or not l.intersects(E.P):continue
  c=[np.array(q)for q in l.coords]
  for e in(0,-1): # reach the middle of the road it opens from
   a=c[e];b=c[3 if e==0 else -4]if len(c)>4 else c[-1 if e==0 else 0];u=(a-b)/np.hypot(*(a-b));hit=LS([a,a+u*40]).intersection(mainU)
   if Pt(a).distance(mainU)>1 and not hit.is_empty:q=min((np.array(p)for p in sh.get_coordinates(hit)),key=lambda p:np.hypot(*(p-a)));c=[q]+c if e==0 else c+[q]
  o.append((n,r/2,'in',LS(c),1,{11:(1,1),13:(1,1),8:(0,1)}.get(r,(0,0))))
 return o
RD=roads();S=ST.Streets(RD,ZONE)
cl=[r[3]for r in RD if r[0]=='Climb Street'][0];dk=[r[3]for r in RD if r[0]=='Dock Street'][0]
for s in(70,250,360):c,u,n=ST.at(cl,s);S.words('SLOW',c-n*1.7,u);S.words('SLOW',c+n*1.7,-u)
x=cl.intersection(dk)
if not x.is_empty: # yellow box where the climb meets Dock Street
 p=np.array(x.centroid.coords[0]);_,u,_=ST.at(cl,cl.project(Pt(p)));q=ST.rect(p,u,-6.2,6.2,-5.2,5.2);S.yellow+=[q.boundary.buffer(.07)]+[LS([p+u*a+np.array([-u[1],u[0]])*-20,p+u*(a+s*40)+np.array([-u[1],u[0]])*20]).intersection(q).buffer(.05)for s in(1,-1)for a in np.arange(-44,44,2.4)]
PW,PY,PR=S.paint(None)
M.add('pw',M.parts([PW]));M.add('py',M.parts([PY]));M.add('pr',M.parts([PR]))
_ground=M.ground;_sheet=M.sheet
def split(R,fn,c,paint):
 """Road surface with the paint cut out of it, so both lie on exactly the same plane."""
 o=[];left=R
 for g,col in paint:
  g=M._m(polys(M.II(g,left),.004))
  if g.is_empty:continue
  o+=_sheet(g,col,'asphalt',0,c,fn);left=M.DD(left,g)
 return o+_sheet(left,27,'asphalt',0,c,fn)
def sheet(g,col,src,dy,c=12.,fn=M.H):
 if col==27 and src=='asphalt'and g.intersects(NEAR_):
  b=sh.box(*g.bounds);return split(g,fn,c,[(M.II(q,b),k)for q,k in((PW,WHITE),(PY,YEL),(PR,RED_))if q.intersects(b)])
 return _sheet(g,col,src,dy,c,fn)
NEAR_=ZONE.buffer(5);M.sheet=sheet
# ---------------------------------------------------------------- the buildings of the first piece
def massing(g,R):
 """Same plots as the simple blocks, but each box knows its floors, style and neighbours."""
 hs=[dict(h)for h in X.houses if h['p'].centroid.within(E.P)];hs.sort(key=lambda h:('shaft'in h,h['p'].area),reverse=True);T=sh.STRtree([h['p']for h in hs]);B=[];ways=unary_union([l.buffer(2.3)for l in X.PASS])
 for i,h in enumerate(hs):
  for j in T.query(h['p'],predicate='intersects'):
   if j<i and h['p'].intersection(hs[j]['p']).area>.02:h['p']=max(polys(h['p'].difference(hs[j]['p'].buffer(.02))),key=lambda q:q.area)
 for h in hs:
  p=h['p'];e=sh.get_coordinates(sh.segmentize(p.exterior,4))[:-1];z=g.H(e[:,0],e[:,1]);d=np.hypot(*(e-np.array(h['f'])).T);front=z[d<max(7,d.min()+3)].max()+.15;foot=z.min()-.8;zn=h['z'];ks,sh_,*_=HS.RULES.get(zn,HS.RULES['west']);st,ti=HS.pick(R,ks);q=R.random();shops=0 if h.get('back')else 1 if q<sh_ else 3 if q<sh_+.08 else 2
  if p.area>700 and st==5:st=0;ti=0
  k=dict(p=p,style=st,tint=ti,seed=int(R.integers(64)),zone=zn,shops=shops,gh=min(4.3,max(3.3,h['h']*.4)));top=front+h['h'];cut=ways.intersection(p);rr=sh.get_coordinates(cut.minimum_rotated_rectangle)if cut.area>3 else[]
  if len(rr)>3 and min(np.hypot(*(rr[1]-rr[0])),np.hypot(*(rr[2]-rr[1])))>1.8:
   q=sh.get_coordinates(sh.segmentize(cut,2));clear=min(top-1.5,g.H(q[:,0],q[:,1]).max()+4.4);B+=[{**k,'p':w,'lo':foot,'fr':front if clear-front>3.2 else None,'hi':clear,'par':0.,'gh':clear-front,'roof':0}for w in polys(p.difference(ways),1)];B.append({**k,'lo':clear,'fr':None,'hi':top,'under':1})
  else:B.append({**k,'lo':foot,'fr':front,'hi':top})
  if'shaft'in h:
   B[-1]['roof']=0;s=h['shaft'];t=front+h['top'];st,ti=HS.pick(R,HS.SHAFT);b=dict(style=st,tint=ti,seed=k['seed'],zone='shaft',shaft=1);H0=h['top']-h['h']
   def tier(ins,a,z_,**kw):
    q=s.buffer(-ins,join_style='mitre')if ins else s
    if q.area>40:B.append({**b,'p':q,'lo':a,'hi':z_,**kw})
   if st in(0,6)and H0>40: # older towers step back as they rise
    a,c=top+H0*.58,top+H0*.84;tier(0,top,a);tier(2.2,a,c,roof=0);tier(4.4,c,t-3);tier(7.,t-3,t+5,style=6,par=2.,roof=0)
   elif st==2:tier(0,top,t-4.5,par=.5,roof=0);tier(1.2,t-4.5,t,style=2,par=.4)
   else:tier(0,top,t-5);tier(3.,t-5,t,par=.6,style=3)
 L1,L2=E.L1,E.L2;gate=E.rect(10,60,-6,6);tw=dict(style=16,tint=10,seed=5,zone='tower',roof=0)
 B+=[{**tw,'p':q,'lo':L1-1,'fr':L1,'hi':L1+11,'par':0.,'gh':4.3}for q in polys(X.BASE.difference(gate))]+[{**tw,'p':X.BASE,'lo':L1+11,'hi':L1+16.5,'under':1,'par':1.1}]
 s=X.SHAFT;B+=[{**tw,'p':s,'lo':L1+15,'hi':L1+104,'par':1.4},{**tw,'p':s.buffer(-1.6,join_style='mitre'),'lo':L1+103,'hi':L1+150,'par':1.4},{**tw,'p':s.buffer(-3.4,join_style='mitre'),'lo':L1+149,'hi':L1+184,'par':1.6},{**tw,'p':s.buffer(-6.2,join_style='mitre'),'lo':L1+183,'hi':L1+201,'par':2.}]
 return B
def hall():
 """The domed hall: a colonnade round a stone room."""
 o=[];h=X.HALL;L=E.L2;st=(skin(13,0,3),0.);c=np.array(sh.geometry.polygon.orient(h.buffer(.1,join_style='mitre')).exterior.coords)
 B=[dict(p=h.buffer(-2.2,join_style='mitre'),lo=L+1,fr=L+1,hi=L+13,style=0,tint=0,seed=3,zone='hall',gh=5.5,par=.6,roof=0)];o+=M.prism(h.buffer(1.6,join_style='mitre'),L-1,L+.5,49,48)+M.prism(h.buffer(.9,join_style='mitre'),L+.5,L+1,49,48);ent=h.buffer(.5,join_style='mitre')
 o+=M.prism(ent,L+11.6,L+13.6,st[0],st[0],True)+M.prism(h.buffer(1.1,join_style='mitre'),L+13.6,L+14.1,st[0],st[0],True)+M.prism(h.buffer(-3,join_style='mitre'),L+14.1,L+15.4,st[0],st[0])
 for a,b in zip(c[:-1],c[1:]):
  l=np.hypot(*(b-a));u=(b-a)/l;n=np.array([u[1],-u[0]]);m=max(2,round(l/4.2))
  for i in range(m):p=a+(b-a)*i/m-n*.55;o+=HS.both(put(np.concatenate([cyl(0,0,0,.35,.72,.66,st,10,False),cyl(0,0,.35,9.9,.52,.44,st,12,False),cyl(0,0,9.9,10.6,.46,.8,st,10)]),*p,L+1,u))
 return B,o
def court(g,R,T):
 """Lamps, benches, planters, flags, a long basin and rails on the steps."""
 o=[];at=lambda s,v:E.A+E.ax*s+E.ay*v;N=lambda m,s,v,z,u:o.append(('near','n0',put(m,*at(s,v),z,u)))
 L1,L2,L3=E.L1,E.L2,E.L3
 for s in(62,):
  for v in(-34,-22,22,34):N(D.globe(),s-3,v,L1,E.ax)
 for s in range(76,142,13):
  for v in(-14,10):N(D.globe(),s,v,L2,E.ax)
 for s in range(80,140,9):N(D.bench(),s,-28.5,L2,E.ax);N(D.bench(),s+4,-14.8,L2,-E.ax)
 for s in(82,100,118,136):N(D.planter(5.,1.4,.5),s,-31.5,L2,E.ax)
 for i,v in enumerate((-9,-3,3,9)):N(D.flag(['b5382f','1f4b7a','d9a22e','2f6b4a'][i],'efe9da'),58,v,L1,E.ax)
 b=E.rect(84,128,-8.2,4.2);o+=M.prism(b,L2-.4,L2+.45,skin(13,0,3),skin(13,0,3));o+=M.prism(b.buffer(-.55,join_style='mitre'),L2+.4,L2+.47,1,1)
 # cafe tables on the sheltered side and on Halfway square
 for s in range(88,140,6):N(D.table(['c8452f','efe9da','17402f'][s%3]),s,8.3,L2,E.ax)
 c=np.array(X.HALF.centroid.coords[0]);hq=X.HALF.buffer(-2.6).difference(unary_union([l.buffer(w/2+1.6)for n_,w,r_,k_,l in X.ST if k_=='lane']))
 for i in range(-2,3):
  for j in range(-1,2):
   p=c+np.array([i*5.2,j*5.6])
   if hq.contains(Pt(p)):o.append(('near','n0',put(D.table(['d9a22e','efe9da',None][(i+j)%3]),*p,g.LH+.11,(1,0))))
 # market stalls round the yard, clear of the lanes that cross it
 way=unary_union([l.buffer(w/2+1.7)for n_,w,r_,k_,l in X.ST if k_!='court']);yd=X.YARD.buffer(-1.5).difference(way);put_=[];x0,y0,x1,y1=X.YARD.bounds
 for a in np.arange(x0,x1,1.5):
  for b_ in np.arange(y0,y1,1.5):
   if len(put_)<8 and yd.contains(Pt(a,b_))and all(np.hypot(a-q[0],b_-q[1])>4.2 for q in put_):put_.append((a,b_))
 yc=np.array(X.YARD.centroid.coords[0])
 for i,q in enumerate(put_):u=yc-q;u=np.array([-u[1],u[0]])/max(.1,np.hypot(*u));o.append(('near','n0',put(D.stall(['c8452f','17402f','d9a22e','1d3a5f'][i%4],'efe9da'),*q,float(g.H([q[0]],[q[1]])[0])+.11,u)))
 print('stalls',len(put_))
 # rails beside the great steps
 zs=lambda s:float(np.interp(s,[168,172,178.5,200,206.5,228,234.5,252],[L3,L3,L3-(L3-E.L4)/3,L3-(L3-E.L4)/3,L3-2*(L3-E.L4)/3,L3-2*(L3-E.L4)/3,E.L4,E.L4]))
 for v in(-10.3,0,10.3):
  k=np.arange(171,236,1.6)
  for a,b in zip(k[:-1],k[1:]):
   p,q=at(a,v),at(b,v);za,zb=zs(a),zs(b);t=np.concatenate([D.tube((*p,za+1.),(*q,zb+1.),.03,D.STEEL,5),D.tube((*p,za-.1),(*p,za+1.),.025,D.STEEL)]);m=t.copy();m[:,:,1]=t[:,:,2];m[:,:,2]=-t[:,:,1];o.append(('near','n0',m))
 return o
def first():
 g=E.Ground(M.fixer(E.P));SF=E.surfaces(g);_,DOME,_=E.blocks(g);o=[];R=np.random.default_rng(21);t0=time.time()
 road=SF['road'];kerb=road.buffer(.28).difference(road)
 for s,col,src,dy,kb in SF['parts']:
  if src=='asphalt':o+=sheet(s,col,src,dy,6.,g.H);continue
  if col in(4,48,26):k=s.intersection(kerb);s=s.difference(kerb);o+=_sheet(k,skin(13,4),src,dy,6.,g.H)
  o+=_sheet(s,col,src,dy,6.,g.H);o+=M.skirt(s,skin(13,4)if col==4 else col,src,dy,kb,g.H,6)if kb else[]
 for z,f,col,k in E.court(g):o+=_sheet(z,col,'walk',0,6.,f)+M.skirt(z,col,'walk',0,k,f,6)
 o+=M.skirt(E.P,27,'asphalt',0,1.5,g.H,3)
 HB,h=hall();o+=h;B=massing(g,R)+HB;tw=HS.Town(B,X.blocks,g.H,M.flat);solid=[b['p']for b in B if b['lo']<float(g.H(*[[v]for v in b['p'].centroid.coords[0]])[0])+3];sT=sh.STRtree(solid);free=lambda p:not road.buffer(.25).contains(Pt(p))and not len(sT.query(Pt(p),predicate='intersects'));RO=road.buffer(.25);sh.prepare(RO);free=lambda p:not RO.contains(Pt(p))and not len(sT.query(Pt(p),predicate='intersects'))
 jobs=[]
 for i in range(len(B)):HS.facade(tw,i,R,jobs)
 for q in jobs:
  if q[0]=='front':o+=[('near','n0',t)for t in HS.front(q[1],R,free,HS.RULES.get(q[1]['z'],HS.RULES['bond']))]
  elif q[0]=='balcony':b=HS.balcony(q[1],R);o+=[('near','n0',t)for t in b]
  else:o.append(q)
 x,y,z,r,rise=DOME;a=np.linspace(0,2*np.pi,33);lev=[(z,r),(z+2.5,r)]+[(z+2.5+rise*np.sin(t),r*np.cos(t))for t in np.linspace(.2,np.pi/2,9)];T_=[]
 for(h0,r0),(h1,r1)in zip(lev,lev[1:]):
  for i in range(32):
   f=lambda j,h,q:V3(x+np.cos(a[j])*q*(1.012 if j%4==0 else 1),y+np.sin(a[j])*q*(1.012 if j%4==0 else 1),h);T_.append([f(i,h0,r0),f(i+1,h0,r0),f(i+1,h1,r1)])
   if r1>.01:T_.append([f(i,h0,r0),f(i+1,h1,r1),f(i,h1,r1)])
 o+=HS.both(M.six(T_,47));o+=HS.both(put(np.concatenate([cyl(0,0,0,2.2,1.5,1.4,(skin(13,0),0.),8),cyl(0,0,2.2,4.,1.6,.05,rgb('7d9c8c',1),8),cyl(0,0,4,7,.05,.03,D.STEEL,5)]),x,y,z+2.4+rise))
 TR=E.trees(g,road,[(p,)for p in solid]);k=0
 for x,y,r in TR:
  inn=E.COURT.contains(Pt(x,y));h=E.L2 if inn else float(g.H([x],[y])[0]);o+=D.tree(x,y,r,h,R,int(R.choice(4,p=[.45,.35,.14,.06])))
  if X.GARDEN.contains(Pt(x,y)):continue
  e=cl.distance(Pt(x,y));u=ST.at(cl,cl.project(Pt(x,y)))[1]if e<12 else E.ax;o.append(('near','n0',put(box(-.75,.75,-.75,.75,-.3,.1,D.CONC,rgb('5a4a3a')),x,y,h+.11*(not inn),u)))
 gh=lambda a,b:g.H([a],[b])[0]if E.P.contains(Pt(a,b))else M.H(a,b);lan=[(l,w)for n,w,r,k_,l in X.ST if k_=='lane'];o+=ST.dress(S,gh,solid+[X.COURT,X.STEPS]+[l.buffer(w/2)for l,w in lan],None,R,[(l,w)for l,w in lan],TR);o+=court(g,R,TR)
 n={}
 for k_,_,t in o:n[k_]=n.get(k_,0)+len(t)
 print('first piece: triangles',n,'boxes',len(B),'junctions',len(S.J),'crossings',len(S.cross),'%.0fs'%(time.time()-t0),flush=True);return M.bins(o),('first piece',len(B))
M.first=first
def views():
 import json;f=lambda p:[round(float(v),1)for v in p]
 def on(n,x,y,d=70,side=0,kind=None):
  l=min([r[3]for r in RD if r[0]==n]or[l for m,w,r,k,l in X.ST if m==n],key=lambda l:l.distance(Pt(x,y)));s=l.project(Pt(x,y));a,u,nn=ST.at(l,s);b,_,_=ST.at(l,min(max(s+d,1),l.length-1));return[f(a+nn*side),f(b+nn*side)]
 v={'Climb Street':[[1790,-330],[1783,-470]],'Climb foot':on('Climb Street',1797,-215,90,-2.5),'Dock Street':on('Dock Street',1690,-470,60,2),'Tally Lane':on('Tally Lane',1686,-505,45),'Press Lane':on('Press Lane',1612,-500,40),'Shopfronts':on('Climb Street',1789,-345,24,7.6),'Halfway square':[[1775,-398],[1752,-397]],'Court':[[1745.1,-763.7],[1770.3,-668]],'Great steps':[[1741,-893],[1768,-700]],'Exchange Avenue':on('Exchange Avenue',1700,-950,80,-3),'Ring Street':on('Ring Street',1650,-640,45,2),'Bond Street':on('Bond Street',1894,-596,50,2)}
 high=[['Exchange from above',[1500,-180],[1790,-620],230,26],['Rooftops',[1700,-330],[1800,-640],75,12],['Over the court',[1620,-1050],[1775,-720],95,24],['Skyline',[1250,-1750],[1770,-660],75,3],['Whole centre',[1000,-2700],[1200,-900],620,27]]
 json.dump(dict(views=v,high=high),open('maia/detail/places.json','w'))
if __name__=='__main__':views();M.main('maia/detail')
