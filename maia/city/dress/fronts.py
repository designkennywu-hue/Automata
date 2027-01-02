"""Fronts. Each building becomes one or more boxes; each box has runs of wall; each run gets base-world walls with a front code and, in front of them, kit bays."""
import numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG
from shapely.ops import unary_union
import signs as SG
from book import yaw
polys=lambda g,a=.05:[q for q in sh.get_parts(g)if q.geom_type=='Polygon'and q.area>a]
TINTS='cfc8b8 d8d0bf e0dfda bdbfbf a19f99 857b72 564b47 7d4a3f 96664f a98f86 b9a68a 8b969e 484b4f a5aea2 af9c80 655746'.split()
_T=np.array([[int(t[i:i+2],16)for i in(0,2,4)]for t in TINTS],float)
def tint_of(c):
 """The nearest of the sixteen wall colours the page knows, for the far view."""
 v=np.array([int(c[i:i+2],16)for i in(0,2,4)],float);return int(abs(_T-v).sum(1).argmin())
def skin(style,tint=0,seed=0):return 128+int(style)+32*int(tint)+512*(int(seed)%64)
# family: (front style, u per kit bay, v per storey, best storey heights, ground style)
FAM=dict(stone=(0,3.2,3.7,(3.4,3.9),10,'ashlar_t'),arch=(17,4.2,3.6,(3.5,4.0),10,'stone_t'),pier=(6,2.4,3.8,(3.5,4.0),10,'stone_t'),mill=(7,4.6,4.4,(3.6,4.0),9,'brick_t'),walk=(5,2.7,3.2,(3.2,3.5),11,'brick_t'),tile=(4,3.6,3.1,(3.17,3.4),11,'tile_t'),rend=(18,3.2,3.6,(3.2,3.6),11,'render_t'),grid=(3,3.2,3.6,(3.4,3.8),10,'concrete_t'),curt=(2,3.,3.9,(3.6,4.0),10,'clad_t'),clap=(19,3.2,3.6,(3.17,3.4),11,'clap_t'),bayw=(20,3.6,3.6,(3.3,3.7),11,'render_t'),shed=(21,4.,3.6,(3.5,4.0),9,'sheet_t'))
W0,F0,G0,S0=3.2,3.6,4.2,6.4;Z=.30  # kit sizes: bay width, storey, ground storey, shop width; how far a bay's face stands out
SHOP,ENTRY,ROLLER,BACK,PLAIN,STONE,ROOF,LOUVRE=8,10,9,11,12,13,14,15
def strip(p,q,lo,hi,code,u0,u1,v0,v1):
 o=np.zeros((2,3,6));P=((p[0],lo,-p[1],u0,v0),(q[0],lo,-q[1],u1,v0),(q[0],hi,-q[1],u1,v1),(p[0],hi,-p[1],u0,v1))
 for t,ix in enumerate(((0,1,2),(0,2,3))):
  for c,i in enumerate(ix):x,y,z,u,v=P[i];o[t,c]=(x,y,z,code,u,v)
 return o
def flat(g):
 tr=sh.get_parts(sh.constrained_delaunay_triangles(g))
 if not len(tr):return np.zeros((0,3,2))
 c=sh.get_coordinates(tr).reshape(-1,4,2)[:,:3];a=(c[:,1,0]-c[:,0,0])*(c[:,2,1]-c[:,0,1])-(c[:,1,1]-c[:,0,1])*(c[:,2,0]-c[:,0,0]);k=abs(a)>1e-4;c=c[k];a=a[k];c[a<0]=c[a<0][:,::-1];return c
def lid(g,z,code,down=False):
 c=flat(g);c=c[:,::-1]if down else c;o=np.zeros((len(c),3,6));o[:,:,0]=c[...,0];o[:,:,1]=z;o[:,:,2]=-c[...,1];o[:,:,3]=code;return o
def solid(g,lo,hi,code,top=None,under=False):
 """A plain block of the base world with front code `code`."""
 o=[]
 for q in polys(g,.01):
  q=sh.geometry.polygon.orient(q)
  for r in[q.exterior,*q.interiors]:
   c=np.array(r.coords);s=0.
   for a,e in zip(c[:-1],c[1:]):L=np.hypot(*(e-a));o.append(strip(a,e,lo,hi,code,s,s+L,0,hi-lo));s+=L
  o.append(lid(q,hi,code if top is None else top))
  if under:o.append(lid(q,lo,code,True))
 return np.concatenate(o)if o else np.zeros((0,3,6))
def clean(p):
 """Round walls made of many short pieces become a few longer faces, so bays fit on them."""
 p=p.simplify(.06)
 if p.geom_type!='Polygon':p=max(polys(p),key=lambda q:q.area)
 c=np.array(p.exterior.coords);l=np.hypot(*np.diff(c,axis=0).T)
 if len(c)>7 and(l<2.7).sum()>2:
  q=p.simplify(.4)
  if q.geom_type=='Polygon'and q.is_valid and q.area>.9*p.area:p=q
 return sh.geometry.polygon.orient(p)
# ---------------------------------------------------------------- one building -> boxes
def boxes(b,H,ways=None):
 """Floors are whole: the height is settled to fit storeys of the family's own height. Returns boxes, lowest first."""
 s=b['spec'];p=clean(b['p']);e=sh.get_coordinates(sh.segmentize(p.exterior,4))[:-1];z=H(e[:,0],e[:,1]);d=np.hypot(*(e-np.array(b['f'])).T);fr=float(z[d<max(7,d.min()+3)].max())+.15;foot=float(z.min())-.8;h=b['h'];F=s['F'];par=s['par'];low=b.get('low')
 if low or h<4.4:gh=max(2.3,h-(0 if par<.5 else par));n=0;par=min(par,.35)
 else:
  gh=s['gh'];n=max(0,round((h-gh-par)/F))
  if s.get('floors'):n=max(0,s['floors']-1)
 hi=fr+gh+n*F+par;k=dict(b=b,s=s,fr=fr,foot=foot,gh=gh,F=F,n=n,par=par);B=[]
 cut=unary_union([w for w in ways if w.intersects(p)]).intersection(p)if ways is not None and len(ways)else PG();rr=sh.get_coordinates(cut.minimum_rotated_rectangle)if cut.area>3 else[]
 arc=s.get('arcade')and n>0 and arcade_cut(p,b['f'])
 if len(rr)>3 and min(np.hypot(*(rr[1]-rr[0])),np.hypot(*(rr[2]-rr[1])))>1.8 and n>0: # a way through at street level
  hi+=max(0,4.3-gh);gh=max(gh,4.3);k['gh']=gh
  B+=[{**k,'p':w,'lo':foot,'hi':fr+gh,'par':0.,'n':0,'roof':'none'}for w in map(sh.geometry.polygon.orient,polys(p.difference(cut.buffer(.02)),1))];B.append({**k,'p':p,'lo':fr+gh,'hi':hi,'gh':0.,'fr':fr+gh,'under':1,'roof':s['roof']})
 elif arc: # the ground floor stands back behind columns
  q,line=arc;B+=[{**k,'p':q,'lo':foot,'hi':fr+gh,'par':0.,'n':0,'roof':'none','behind':1},{**k,'p':p,'lo':fr+gh,'hi':hi,'gh':0.,'fr':fr+gh,'under':1,'roof':s['roof'],'arcade':line}]
 else:B.append({**k,'p':p,'lo':foot,'hi':hi,'roof':s['roof']})
 tt=b.get('tiers')or[];t0=hi-par;sp=s.get('tower')if b.get('shaft')else s;sp=sp or s
 for j,(g,u)in enumerate(tt):
  g=clean(g);m=max(1,round((fr+u-t0)/sp['F']));m=max(1,m);top=t0+m*sp['F'];last=j==len(tt)-1;B[-1]['roof']='step'if B[-1]['roof']!='none'else'none';B.append({**k,'s':sp,'p':g,'lo':t0-.02,'fr':t0,'gh':0.,'n':m,'F':sp['F'],'hi':top+sp['par'],'par':sp['par'],'tier':j+1,'roof':('flat'if sp['roof']not in('garden','terrace','flat','mech')else sp['roof'])if last else'step','foot':t0});t0=top
 for x in B:x.setdefault('tier',0)
 b['top']=B[-1]['hi'];b['fr']=fr;return B
def arcade_cut(p,f):
 c=np.array(p.exterior.coords);best=None
 for a,e in zip(c[:-1],c[1:]):
  L=np.hypot(*(e-a))
  if L<9:continue
  d=(e-a)/L;n=np.array([d[1],-d[0]]);m=(a+e)/2;q=LS([a,e]).distance(Pt(f))
  if (np.array(f)-m)@n>-.5 and(best is None or q<best[0]):best=(q,a,e,d,n,L)
 if best is None or best[0]>9:return None
 _,a,e,d,n,L=best;q=p.difference(PG([a-d*.01+n*.1,e+d*.01+n*.1,e+d*.01-n*3.7,a-d*.01-n*3.7])).buffer(-.25,join_style='mitre').buffer(.25,join_style='mitre');q=polys(q,1)
 if len(q)!=1 or q[0].area<.55*p.area or q[0].area<55:return None
 return sh.geometry.polygon.orient(q[0]),(a,e)
# ---------------------------------------------------------------- the town round a wall
class Town:
 def __init__(s,B,blocks,roads):
  s.B=B;s.P=np.array([b['p']for b in B],dtype=object);s.T=sh.STRtree(s.P);s.lo=np.array([b['lo']for b in B]);s.hi=np.array([b['hi']for b in B]);s.bl=np.array(blocks,dtype=object);s.bt=sh.STRtree(s.bl);s.rd=np.array(roads,dtype=object);s.rt=sh.STRtree(s.rd)
 def inblock(s,q):
  o=np.zeros(len(q),bool);o[np.unique(s.bt.query(sh.points(q),predicate='within')[0])]=True;return o
 def onroad(s,q,r=0.):
  """Which plan points lie on a road, or nearer to one than r."""
  q=np.atleast_2d(q);o=np.zeros(len(q),bool);o[np.unique(s.rt.query(sh.points(q),predicate='dwithin',distance=max(r,1e-3))[0])]=True;return o
 def walls(s,i):
  b=s.B[i];g=b['p'];J=[j for j in s.T.query(g.buffer(.5),predicate='intersects')if j!=i and s.lo[j]<b['hi']-1 and(s.hi[j]>b['lo']+2 if s.B[j]['b']is not b['b']else s.hi[j]>b['lo']+1 and s.B[j]['tier']==b['tier'])];out=[]
  for r in[g.exterior,*g.interiors]:
   c=np.array(r.coords);V=c[1:]-c[:-1];l=np.hypot(*V.T);ok=l>.05;A,V,l=c[:-1][ok],V[ok],l[ok];m=len(l)
   if m<3:continue
   D=V/l[:,None];cr=np.roll(D,1,0);turn=np.degrees(np.arctan2(cr[:,0]*D[:,1]-cr[:,1]*D[:,0],(cr*D).sum(1))) # at the start of each side; above 0 sticks out
   for k in range(m):
    a,d,L=A[k],D[k],l[k];n=np.array([d[1],-d[0]]);hit=[]
    if J:
     ln=LS([a+n*.22,a+d*L+n*.22])
     for j in J:
      o=s.P[j]
      if ln.distance(o)>.12:continue
      x=ln.intersection(o.buffer(.12))
      if x.length>.3:t=(sh.get_coordinates(x)-a)@d;hit.append((max(0,t.min()),min(L,t.max()),s.hi[j]-s.B[j]['par']*.0,s.lo[j]))
    ks=sorted({0.,L,*[h for q in hit for h in q[:2]]});run=[]
    for k0,k1 in zip(ks[:-1],ks[1:]):
     if k1-k0<.02:continue
     mid=(k0+k1)/2;h=max([q[2]for q in hit if q[0]<=mid<=q[1]],default=None)
     if run and(k1-k0<.5 or run[-1][2]==h):run[-1][1]=k1
     else:run.append([k0,k1,h])
    if len(run)>1 and run[0][1]-run[0][0]<.5:run[1][0]=0.;run.pop(0)
    for q,(k0,k1,h)in enumerate(run):out.append(dict(a=a+d*k0,d=d,n=n,L=k1-k0,h=h,t0=turn[k]if q==0 else 0.,t1=turn[(k+1)%m]if q==len(run)-1 else 0.,hole=r is not g.exterior))
  free=[w for w in out if w['h']is None]
  if free:
   M=np.array([w['a']+w['d']*w['L']/2 for w in free]);N=np.array([w['n']for w in free]);q=np.concatenate([M+N*t for t in(.5,1.1,2.)]+[M+N*t for t in(1.2,2.8)]);near=np.zeros(len(free)*3,bool);pr=s.T.query(sh.points(q[:3*len(free)]),predicate='within')
   if pr.shape[1]:k=(s.hi[pr[1]]>b['lo']+2.5)&(s.lo[pr[1]]<b['hi']-1)&(pr[1]!=i);near[pr[0][k]]=True
   near=near.reshape(3,-1);inn=s.inblock(q[3*len(free):]).reshape(2,-1).any(0)
   for w,c0,c1,c2,b_ in zip(free,*near,inn):w['kind']='none'if c0 else'gap'if c1 or c2 else'yard'if b_ else'street'
  for w in out:
   if w['h']is not None:w['kind']='party'
  # the main front looks at the point the lot faces
  f=np.array(b['b']['f']);best=None
  for w in out:
   if w['kind']in('street','yard')and w['L']>2.2 and not w['hole']:
    t=np.clip((f-w['a'])@w['d'],0,w['L']);q=np.hypot(*(w['a']+w['d']*t-f))+(0 if(f-w['a'])@w['n']>-.3 else 12)-(1 if w['kind']=='street'else 0)
    if best is None or q<best[0]:best=(q,w)
  if best:best[1]['main']=1;best[1]['kind']='street'if best[1]['kind']=='yard'and b['tier']==0 and best[0]<14 else best[1]['kind']
  return out
# ---------------------------------------------------------------- how bays are laid along a wall
def cells(L,c0,c1,rh,W0=3.2):
 """Bays and plain strips along a wall of length L. c0, c1: width lost at an inner corner. Returns start, width, kind (1 bay, 0 plain)."""
 a,z=c0,L-c1;l=z-a
 if l<.25:return np.array([[0,L,0.]])
 o=[];lead=(a>0);
 def bays(x,w):
  m=max(1,round(w/(W0*rh['w'])))
  if not .88*W0<=w/m<=1.12*W0:m=int(w//(.9*W0))
  if m<1 or w<.88*W0:return[(x,w,0.)]if w>.02 else[]
  q=min(1.12*W0,w/m);g=(w-q*m)/2
  if g<.02:return[(x+i*q,q,1.)for i in range(m)]
  return[(x,g,0.)]+[(x+g+i*q,q,1.)for i in range(m)]+[(x+w-g,g,0.)]
 p=rh['pier']if l>9 else 0.
 if rh['group']and l>14: # bays in groups with plain strips between
  g=rh['group'];k=max(1,round((l-p)/(g*W0+p+.01)));w=(l-p*(k+1))/k;o=[(a,p,0.)]if p else[]
  for i in range(k):o+=bays(a+p+i*(w+p),w)+([(a+p+i*(w+p)+w,p,0.)]if p else[])
 elif p:o=[(a,p,0.)]+bays(a+p,l-2*p)+[(z-p,p,0.)]
 else:o=bays(a,l)
 if a>0:o=[(0.,a,-1.)]+o
 if c1>0:o.append((z,c1,-1.))
 o=np.array(o);return o[o[:,1]>.02]
def rhythm(R,fam):
 return dict(w=float(R.choice([.92,.96,1.,1.05,1.1])),pier=float(R.choice([0,0,.5,.8]))if fam not in('curt','shed')else 0.,group=int(R.choice([0,0,2,3,4]))if fam in('stone','arch','mill','walk','pier','rend')else 0,pat=int(R.integers(7)),step=int(R.integers(6,11)))
def variants(m,n,pat,R,top=True):
 """Which of the window kinds a, b, c goes where: columns line up; the first and last floors may differ."""
 i=np.arange(m);c=np.zeros(m,int)
 if pat==1:c=(i%2)
 elif pat==2:c=np.where((i==0)|(i==m-1),1,0)
 elif pat==3:c=np.where(abs(i-(m-1)/2)<.6,2,0)
 elif pat==4:c=np.minimum(i,m-1-i)%2
 elif pat==5:c=np.where(i%3==1,1,0)
 elif pat==6:c[:]=1
 v=np.tile(c,(n,1))
 if n>2 and pat in(0,2,4):v[0]=np.where(v[0]==0,2,v[0])
 if n>3 and top and pat in(1,3,5,0):v[-1]=(v[-1]+1)%3
 return v
# ---------------------------------------------------------------- one box
def street_floor(K,L,c0,c1,ce,wf,shops,door,R,x,g):
 """What stands along the street floor: [start, width, 'shop' | 'door' | 'bay' | 'blank']."""
 o=[[q,v,'bay'if k>0 else'blank']for q,v,k in ce if k>=0]
 if shops and abs(wf-3.2)>.25: # wide or narrow bays above: shops are laid out on their own
  l=L-c0-c1;best=None
  for k in range(0,int(l/5.5)+1):
   for j in range(0,4):
    t=k*S0+(j+door)*wf
    if t<.1:continue
    q=l/t;c=abs(q-1)*10+j*.35-(.0 if k else -3)
    if .88<=q<=1.14 and(best is None or c<best[0]):best=(c,k,j,q)
  if best is None:return shopless(o,door,x,g,R)
  _,k,j,q=best;T=['shop']*k+['bay']*j
  if door:T.insert(int(R.choice([0,len(T),len(T)//2])),'door')
  y=c0;o=[]
  for t in T:v=(S0 if t=='shop'else wf)*q;o.append([y,v,t]);y+=v
  return o
 o=shopless(o,door and not(shops and sum(q[2]=='bay'for q in o)<3),x,g,R,shops)
 if shops:
  r=[];i=0
  while i<len(o):
   if i+1<len(o)and o[i][2]==o[i+1][2]=='bay':r.append([o[i][0],o[i][1]+o[i+1][1],'shop']);i+=2
   else:r.append(o[i]);i+=1
  return r
 return o
def shopless(o,door,x,g,R,shops=False):
 """The door goes where the street is highest, so that few steps are needed; otherwise near the middle or an end."""
 J=[i for i,q in enumerate(o)if q[2]=='bay']
 if door and J:
  h=np.array([np.interp(o[i][0]+o[i][1]/2,x,g)for i in J]);m=abs(np.arange(len(J))-(len(J)-1)/2)/len(J);w=1 if not shops and R.random()<.7 else-1;e=np.array([i%2 for i in range(len(J))])*(.6 if shops and len(J)%2 else 0);o[J[int(np.argmin((h.max()-h)*3+m*w*.8+e))]][2]='door'
 return o
def facade(tw,i,out,G):
 """Walls of box i. G(x,y): height of the ground surface."""
 b=tw.B[i];B=b['b'];s=b['s'];K=out.K;fam=s['fam'];st,up,vp,_,gst,_=FAM[fam];wf=K.w(fam);ti=s['ti'];sd=s['seed'];R=np.random.default_rng([sd,b['tier'],int(abs(b['p'].bounds[0])*10)]);col=s['tint'];fr,gh,F,n,par,hi=b['fr'],b['gh'],b['F'],b['n'],b['par'],b['hi'];body=hi-par;rh=s['rh'];z0=fr+gh;home=s.get('home');O=[];Wl=tw.walls(i);stone=skin(STONE,ti,sd);low=B.get('low')
 pick=lambda part:(lambda a:a[sd%len(a)]if a else None)(K.fam(fam,part))
 bay=[pick('bay-'+c)for c in'abc'];bay=[v or bay[0]for v in bay];blank=pick('blank');gr=pick('ground')or bay[0];door=pick('door');cn=pick('corner');ex=[w for w in Wl if w['kind']in('street','yard')];doors=0
 face=Z+.015
 def P(w,name,t,z,sx=1.,sy=1.,sz=1.,off=0.,tint=None):
  if name is None:return
  q=w['a']+np.outer(np.atleast_1d(t),w['d'])+w['n']*off;q=np.repeat(q,1,0);m=max(len(q),np.size(z),np.size(sx),np.size(sy));x=np.broadcast_to(q[:,0],(m,))if len(q)==1 else q[:,0];y=np.broadcast_to(q[:,1],(m,))if len(q)==1 else q[:,1];out.put(name,x,y,z,yaw(w['n']),sx,sy,sz,tint or col,R.integers(0,4096,m))
 for w in Wl:
  a,d,nn,L,kind=w['a'],w['d'],w['n'],w['L'],w['kind'];e=a+d*L;main=w.get('main')
  if kind=='party':
   t=min(hi,w['h'])
   if t<hi-.3:O.append(strip(a,e,max(b['lo'],t-.3),hi,skin(PLAIN,ti,sd),0,L,0,hi-t));P(w,blank,L/2,max(t,fr),L/wf,(hi-max(t,fr))/F0)
   elif b.get('under')and t<b['lo']+.1:O.append(strip(a,e,b['lo'],hi,skin(PLAIN,ti,sd),0,L,0,hi-b['lo']))
   if t<hi-4 and L>6 and R.random()<s['wallsign']and B.get('name'):SG.painted(out,R,a+d*L/2,d,nn,(max(t,fr)+hi)/2,L*.7,min(2.2,(hi-t)*.4),B['name'],s['signcol'],face)
   continue
  # ground line along this wall
  x=np.linspace(0,L,max(3,int(L/1.6)+2));g=G(*(a+np.outer(x,d)+nn*.5).T);gmin,gmax=float(g.min()),float(g.max())
  c0=Z+.02 if w['t0']<-25 else 0.;c1=Z+.02 if w['t1']<-25 else 0.
  ce=cells(L,c0,c1,rh,wf);cs,cw,ck=ce.T;cm=cs+cw/2;isb=ck>0;cg=np.interp(cm,x,g);ch=np.array([g[(x>=q-1e-6)&(x<=q+v+1e-6)].max(initial=np.interp(q+v/2,x,g))for q,v in zip(cs,cw)]);cl=np.array([g[(x>=q-1e-6)&(x<=q+v+1e-6)].min(initial=np.interp(q+v/2,x,g))for q,v in zip(cs,cw)])
  tierwall=b['tier']>0 or b.get('under')
  if tierwall:ch=cl=cg=np.full(len(cm),fr)
  blind=kind=='gap'or kind=='none'
  # base world ------------------------------------------------------------
  if fr-b['lo']>.02:O.append(strip(a,e,b['lo'],fr,skin(PLAIN,ti,sd),0,L,b['lo']-fr,0))
  m=int(isb.sum());shops=s['shops']and(kind=='street')and b['tier']==0 and not low
  if gh>0:
   if blind or L<1.6 or m==0:O.append(strip(a,e,fr,z0,stone,0,L,0,gh))
   else:
    c,k=(SHOP,S0/2)if shops and m>1 else(gst,{10:4.6,9:4.2,11:2.7}[gst])if not home and kind=='street'else((st,up)if home or fam in('walk','tile','rend','clap','bayw')else(BACK,2.7));v1=vp if c==st else gh;O.append(strip(a,e,fr,z0,skin(c,ti,sd),0,m*k*L/max(.1,cw[isb].sum()),0,v1))
  if body-z0>.05:
   if blind or L<1.6 or m==0:O.append(strip(a,e,z0,body,stone,0,L,0,body-z0))
   else:
    # windows are drawn exactly behind the kit bays: one strip for each group of bays
    j=0
    while j<len(ck):
     k=j
     while k+1<len(ck)and isb[k+1]==isb[j]:k+=1
     p0,p1=a+d*cs[j],a+d*(cs[k]+cw[k]);O.append(strip(p0,p1,z0,body,skin(st,ti,sd)if isb[j]else stone,0,(k-j+1)*up,0,n*vp)if isb[j]else strip(p0,p1,z0,body,stone,0,1,0,1));j=k+1
  if par>.01:O.append(strip(a,e,body,hi,stone,0,L,0,par))
  if kind=='none':continue
  # kit ---------------------------------------------------------------------
  topf=np.full(len(cm),fr)
  if blind:
   t=body-fr
   if L>.6:q=min(fr,float(cl.min())-.2)if not tierwall else fr;P(w,blank,L/2,q,L/wf,(body-q)/F0)
   if L>2.5 and R.random()<.5 and not low:
    for q in K.role('pipe')[:1]:P(w,q,np.full(max(1,round(t/F0)),R.uniform(.4,L-.4)),fr+np.arange(max(1,round(t/F0)))*F0,off=K.off(q,face))
   if L>2 and R.random()<.45 and not low and K.role('clutter'):
    q=K.role('clutter');q=q[int(R.integers(len(q)))];P(w,q,R.uniform(.9,L-.9),fr+R.choice([.5,.9]),off=K.off(q,face),tint='ffffff')
   continue
  plain=(ck==0)
  if plain.any()and body-fr>.3:zb=z0 if shops and abs(wf-3.2)>.25 else fr;P(w,blank,cm[plain],zb,cw[plain]/wf,(body-zb)/F0)
  bi=np.flatnonzero(isb)
  # street floor ---------------------------------------------------------------
  units=[]
  if gh>0 and len(bi):
   GC=street_floor(K,L,c0,c1,ce,wf,bool(shops),bool(main and door and not b.get('arcade')),R,x,g);gt=np.array([q[2]for q in GC]);gs=np.array([q[0]for q in GC]);gw=np.array([q[1]for q in GC]);gm=gs+gw/2
   ga=[g[(x>=q-1e-6)&(x<=q+v+1e-6)].max(initial=np.interp(q+v/2,x,g))for q,v in zip(gs,gw)];ga=np.array(ga)if not tierwall else np.full(len(gs),fr);dz=np.clip(fr-ga-.06,0,3.1);hh=np.minimum(gh+dz,max(gh,1.14*G0));bur=ga>fr+.9 # shops step down with the street; where the hill covers the floor, plain wall
   SN=K.role('shop');yardy=home or kind=='yard'and fam not in('curt','shed')
   def down(j,_):
    # a unit that steps down with the street: plain wall above it, none below
    topf[(cm>gs[j]-.01)&(cm<gs[j]+gw[j]+.01)]=fr-dz[j];r=gh+dz[j]-hh[j]
    if r>.05:P(w,blank,gm[j],fr-dz[j]+hh[j],gw[j]/wf,r/F0)
   for j,(q,v,t)in enumerate(GC):
    if t=='blank':
     if not plain.any()or abs(wf-3.2)>.25 and shops:P(w,blank,gm[j],fr,v/wf,gh/F0)
     continue
    if bur[j]:P(w,blank,gm[j],fr,v/wf,gh/F0);continue
    if t=='shop'and SN:down(j,S0);P(w,SN[int(R.integers(len(SN)))],gm[j],fr-dz[j],v/S0,hh[j]/G0,tint='ffffff');out.D.append((*(a+d*gm[j]),*nn,fr-dz[j],2.2));units.append(j)
    elif t=='door':dz[j]=dz[j]if dz[j]>.95 else 0.;hh[j]=hh[j]if dz[j]else gh;down(j,wf);P(w,door,gm[j],fr-dz[j],v/wf,hh[j]/G0);out.D.append((*(a+d*gm[j]),*nn,fr-dz[j],1.));doors+=1;entry(out,K,w,gm[j],fr-dz[j],float(ga[j]),s,R,face,P,tw)
    elif t=='shop':P(w,gr,gm[j]+np.array([-.25,.25])*v,fr,v/2/wf,gh/G0)
   q=(gt=='bay')&~bur
   if q.any():P(w,bay[0]if yardy else gr,gm[q],fr,gw[q]/wf,gh/(F0 if yardy else G0))
  # foot of the wall below the street floor, with windows where a whole storey shows
  if not tierwall and not low:
   depth=np.maximum(0,topf-cl);lowf=np.where(isb&(topf>fr-.01),np.floor(np.maximum(0,fr-ch-.15)/F),0).astype(int)
   for k in range(1,int(lowf.max(initial=0))+1):q=lowf>=k;P(w,bay[0],cm[q],fr-k*F,cw[q]/wf,F/F0)
   q=(depth-lowf*F>.12)&(ck>=0)
   if q.any():dd=(depth-lowf*F+.25)[q];P(w,blank,cm[q],cl[q]-.25,cw[q]/wf,dd/F0,tint=s['foot'])
  # upper floors ---------------------------------------------------------------
  if n>0 and len(bi):
   zf=z0+np.arange(n)*F;v=variants(len(bi),n,rh['pat']if kind=='street'or b['tier']else rh['pat']%3,R)
   if b['tier']and n>14:v=np.where(((np.arange(n)//rh['step'])%2)[:,None]==1,(v+1)%3,v)
   zz=np.repeat(zf,len(bi));tt=np.tile(cm[bi],n);sw=np.tile(cw[bi]/wf,n);gg=np.tile(ch[bi],n);vv=v.ravel();under=gg>zz+.9
   for k in range(3):
    q=(vv==k)&~under
    if q.any():P(w,bay[k],tt[q],zz[q],sw[q],F/F0)
   if under.any():q=under&(gg<zz+F);P(w,blank,tt[q],zz[q],sw[q],F/F0)
   fix(out,K,w,b,s,R,cm[bi],cw[bi],zf,F,face,P,kind,tw,len(units))
   if fam=='bayw': # projecting bays need a foot and a cap
    pr=v<2;q=pr[0]&~under[:len(bi)]
    if q.any()and gh>0 and units:P(w,pick('foot'),cm[bi][q],zf[0],cw[bi][q]/wf)
    for r in range(1,n):
     q=pr[r]&~pr[r-1]
     if q.any():P(w,pick('foot'),cm[bi][q],zf[r],cw[bi][q]/wf)
    for r in range(n):
     q=pr[r]&~(pr[r+1]if r+1<n else np.zeros(len(bi),bool))
     if q.any():P(w,pick('cap'),cm[bi][q],zf[r]+F,cw[bi][q]/wf,.8)
  # mouldings --------------------------------------------------------------------
  def run(part,z,sy=1.):
   nm=pick(part)
   if nm is None:return
   u=K.tag(nm,'w',3.2)
   if u<=1.01:u=L if K.P[nm]['lods'][0]['count']<=75 else 1.5 # plain mouldings are one length; carved ones repeat
   k=max(1,round(L/u));P(w,nm,(np.arange(k)+.5)*L/k,z,L/k/K.tag(nm,'w',3.2),sy)
   if w['t1']>60 and pick(part+'-corner'):P(w,pick(part+'-corner'),L,z,1.,sy)
  if L>.6 and not low:
   if gh>0 and n>0 and not home and kind=='street':run('band',z0)
   if b['tier']and n>14:
    for q in range(rh['step'],n-2,rh['step']):run('band',z0+q*F)
   if kind=='street'or b['tier']or L>7 or home:run('cornice',body)
   if par>.5:run('parapet',body,par/K.tag(pick('parapet'),'h',1.1)if pick('parapet')else 1.)
  # corner at the far end of this wall
  if cn and not low and w['t1']>18:
   q=max(1,round((body-fr)/F0));zc=fr-min(.3,max(0,fr-float(g[-1])));hc=(body-zc)/q;ang=w['t1']
   if ang>60:P(w,cn,np.full(q,L),zc+np.arange(q)*hc,1.,hc/F0)
   else:wedge(out,w,ang,zc,body,s)
  if units and kind=='street':shopfronts(out,K,w,b,s,R,units,gs,gw,dz,hh,tw,face)
  if b['tier']==0 and not low and not b.get('behind')and main and not units and B.get('name')and L>6:
   SG.word(out,B['name'],a+d*L/2,d,nn,z0+.32 if n>0 else fr+gh-.5,min(L*.6,9),.5,s['lettercol'],off=face+.14)
 if b.get('arcade'):arcade(out,K,b,s,R,O,rh)
 out.both(np.concatenate(O)if O else np.zeros((0,3,6)));return Wl
def wedge(out,w,ang,lo,hi,s):
 """Fills the slit between two fronts that meet at a wide angle."""
 v=w['a']+w['d']*w['L'];t=np.radians(ang);n2=np.array([w['n'][0]*np.cos(t)-w['n'][1]*np.sin(t),w['n'][0]*np.sin(t)+w['n'][1]*np.cos(t)]);p,q=v+w['n']*(Z-.004),v+n2*(Z-.004);m=(w['n']+n2);m=v+m/np.hypot(*m)*Z/np.cos(t/2)
 T=[]
 for a,b in((p,m),(m,q)):A,B_,C,D=(a[0],lo,-a[1]),(b[0],lo,-b[1]),(b[0],hi,-b[1]),(a[0],hi,-a[1]);T+=[[A,B_,C],[A,C,D]]
 out.tris(T,s['mat'],s['tint'])
def entry(out,K,w,t,z,g,s,R,face,P,tw):
 """Steps up to the door where the floor is above the street; lamps and a canopy at better doors."""
 a=w['a']+w['d']*t;u=w['d'];n=w['n'];h=z-g
 if h>.12:
  D=min(2.4,max(.4,2.1*h/.9))
  if not tw.onroad(a+n*(D+.1)).any():
   k=max(1,int(np.ceil(h/.18)));T=[]
   for i in range(k):q=PG([a-u,a+u,a+u+n*(.05+D*(1-i/k)),a-u+n*(.05+D*(1-i/k))]);T.append(solid(q,g-.3,g+h*(i+1)/k-.02,skin(STONE,s['ti'],0)))
   out.both(np.concatenate(T));st=K.role('stair')
   if st:q=st[s['seed']%len(st)];out.put(q,*(a+n*(D+.05)),g,yaw(n),1.,h/K.tag(q,'h',.9),D/K.tag(q,'d',2.1),'ffffff',0)
 if R.random()<.6:
  for q in K.role('doorlamp')[:1]:P(w,q,np.array([t-1.25,t+1.25]),z+2.1,off=K.off(q,face),tint='ffffff')
 cp=K.role('canopy')
 if cp and s['use']in('office','hotel','market','civic','clinic','school','flats')and not s.get('home')and R.random()<(.75 if s['use']!='flats'else .3)and not tw.onroad(a+n*2.5).any():q=cp[s['seed']%len(cp)];P(w,q,t,z+3.3,off=K.off(q,face),tint=K.tone(q,s['seed'],'3a3f44'))
def fix(out,K,w,b,s,R,cm,cw,zf,F,face,P,kind,tw,shops):
 """Things fixed to upper floors: balconies, fire escape, cooling units, pipes, climbers."""
 n=len(zf);m=len(cm);L=w['L'];bal=K.role('balcony')if s['balcony']else[];esc=False;taken=np.zeros((n,m),bool)
 if b['tier']and n>14 and s['fam']in('curt','grid'):return
 if 2<n<9 and not b['tier']and R.random()<s['escape']*(1 if kind=='yard'else .6)and m>=2 and K.role('escape'):
  j=int(R.integers(m));e=K.role('escape')[0];q=np.arange(0 if not shops else 0,n);P(w,e,np.full(len(q),cm[j]),zf[q],min(1.1,max(.9,cw[j]/max(.5,K.wide(e)))),F/F0,off=K.off(e,face));taken[:,j]=True
 if bal and R.random()<s['balcony']:
  nm=bal[s['seed']%len(bal)];mode=int(R.integers(4));c=np.zeros((n,m),bool)
  if mode==0:c[:,::2]=True
  elif mode==1:c[:,1::2]=True
  elif mode==2:c[::2,::2]=c[1::2,1::2]=True
  else:c[:,[0,m-1]]=True
  c[-1]&=R.random()<.5;c&=~taken
  if m<2:c[:]=~taken
  if not b['tier']and tw.onroad(w['a']+np.outer(cm,w['d'])+w['n']*1.5).any():c[:1]=False
  i,j=np.nonzero(c)
  if len(i):wd=min(1.12,(cw.min()-.1)/max(1.,K.wide(nm)));P(w,nm,cm[j],zf[i],wd,1.,1.,K.off(nm,face),K.tone(nm,s['seed'],s['tint'])if s['seed']%3 or not K.tone(nm,0,'')else s['tint']);taken|=c;plants(out,K,w,cm[j],zf[i],face+.7,R,.22,s)
 if s['ac']and not b['tier']and K.role('ac'):
  a=K.role('ac');c=(R.random((n,m))<s['ac']*(1 if kind=='yard'else .35))&~taken;i,j=np.nonzero(c)
  if len(i):P(w,a[s['seed']%len(a)],cm[j]+cw[j]*.5-.02-.45*0,zf[i]+.35,off=K.off(a[s['seed']%len(a)],face))
 if s['pipe']and R.random()<s['pipe']and K.role('pipe')and L>3:
  q=max(1,round((b['hi']-b['par']-b['fr'])/F0));P(w,K.role('pipe')[0],np.full(q,.18 if R.random()<.5 else L-.18),b['fr']+np.arange(q)*(b['hi']-b['par']-b['fr'])/q,1.,(b['hi']-b['par']-b['fr'])/q/F0,off=K.off(K.role('pipe')[0],face))
 if s['climber']and R.random()<s['climber']:
  v=K.role('climber')
  if v:j=int(R.integers(m));k=int(R.integers(1,min(3,n)+1));P(w,v[int(R.integers(len(v)))],np.full(k,cm[j]),b['fr']+np.arange(k)*3.,1.,1.,off=face)
 if s['window_box']and R.random()<s['window_box']:
  v=K.role('windowbox')
  if v:c=(R.random((min(n,4),m))<.5)&~taken[:4];i,j=np.nonzero(c);nm=v[s['seed']%len(v)];P(w,nm,cm[j],zf[i]+.82,off=K.off(nm,face+.14),tint=K.tone(nm,s['seed']//7,s['tint']))
def plants(out,K,w,t,z,off,R,share,s):
 q=K.role('pot')
 if q:
  k=R.random(len(t))<share
  if k.any():p=w['a']+np.outer(t[k]+R.uniform(-.8,.8,k.sum()),w['d'])+w['n']*off;out.put(q[int(R.integers(len(q)))],p[:,0],p[:,1],z[k]+.14,R.uniform(0,6,k.sum()),.7,.7,.7)
def shopfronts(out,K,w,b,s,R,units,gs,gw,dz,hh,tw,face):
 """Names, awnings and upright signs over the shops of one wall."""
 a,d,n,fr,gh=w['a'],w['d'],w['n'],b['fr'],b['gh'];last=None;shopz=K.box(K.role('shop')[0])[5]if K.role('shop')else face;aw=K.role('awning');col=None
 for u in units:
  W=gw[u];t=gs[u]+W/2;p=a+d*t;dd=dz[u];z=fr-dd;sy=hh[u]/G0;kd,nm=SG.pick_shop(R,s['street'],(last,));last=kd
  c=col
  while c==col:c=str(R.choice(SG.SIGNC))
  col=c;bh=.62*min(1.1,sy);style='board'if R.random()<s['boards']else'letters';SG.board(out,R,p,d,n,z+3.28*sy,W*.86,bh,nm,c,style,min(shopz,face+.1));b['b'].setdefault('shops',[]).append((kd,nm,round(float(p[0]),1),round(float(p[1]),1)))
  if aw and R.random()<s['awning']and not tw.onroad(p+n*1.9).any():
   q=aw[int(R.integers(len(aw)))];bx=K.box(q);aw_=max(.5,bx[3]-bx[0]);k=max(1,round(W*.86/aw_));t_=(np.arange(k)-(k-1)/2)*W*.86/k;p_=p+np.outer(t_,d)+n*K.off(q,face);out.put(q,p_[:,0],p_[:,1],z+2.42*sy,yaw(n),W*.86/k/aw_,1.,1.,K.tone(q,R.integers(99),c)if R.random()<.7 else c,int(R.integers(4096)))
  if b['n']>0 and R.random()<s['blade']:
   tall=R.random()<.6;txt=SG.NM.TALL[kd]if tall or len(nm)>9 else nm;h=min(.6*len(txt)+.3,b['n']*b['F']-1.,4.6)if tall else .9;x=gs[u]+(.16 if R.random()<.5 else W-.16);q=a+d*x
   if h>.7 and not tw.onroad(q+n*1.5).any():SG.blade(out,R,q,d,n,fr+gh+.5,h,.8 if tall else 1.1,txt,c,tall,face)
  if s['cafe']and kd in('cafe','bakery','noodle','bar','grill'):out.N.append(('cafe',*p,*n,W,z))
  elif kd in('grocer','plants','food','books'):out.N.append(('goods',*p,*n,W,z,kd))
def arcade(out,K,b,s,R,O,rh):
 """Columns under the front of a building whose ground floor stands back. The gaps can be driven through."""
 a,e=b['arcade'];L=np.hypot(*(e-a));d=(e-a)/L;n=np.array([d[1],-d[0]]);nm=K.role('arcade');aw=K.tag(nm[0],'w',W0)if nm else W0;k=max(2,round(L/aw));w=L/k;z=b['lo']-b['s']['gh'];g=b['foot']
 for i in range(k+1):
  p=a+d*min(L-.3,max(.3,i*w))-n*.28;O.append(solid(PG([p+d*x*.28+n*y*.28 for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]),g,b['lo'],skin(STONE,s['ti'],0)))
 if nm:
  t=(np.arange(k)+.5)*w;p=a+np.outer(t,d);q=nm[s['seed']%len(nm)];out.put(q,p[:,0],p[:,1],z,yaw(n),w/K.tag(q,'w',W0),s['gh']/G0,1.,K.tone(q,s['seed'],s['tint']),0)
