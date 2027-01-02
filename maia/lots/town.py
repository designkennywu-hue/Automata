"""Every block of Maia from lots up. The whole block is divided first, each lot faces a street or lane, then its building and yard go in.
Same streets and roads as maia/whole (reads its net.pkl). Writes maia/lots/town.pkl.  sh maia/preview80/run.sh maia/lots/town.py"""
import sys;sys.path[:0]=['maia/whole']
import pickle,time,numpy as np,shapely as sh,multiprocessing as mp
from collections import Counter
import town as T
from town import N,M_,OPEN,STREET,RULE,TOWERS,TOP,mt,polys,lines,LS,Pt,PG,box,unary_union,WALL,F,special,style,W
from shapely.ops import substring
LAND=pickle.load(open('maia/whole/land.pkl','rb'));KEEP=unary_union([LS(q).buffer(10)for q,_,_ in LAND['ramps']]+[g.buffer(17)for _,k,g in M_ if k=='highway']+[W.water.buffer(4)]);sh.prepare(KEEP) # new lanes stay off ramps and water
HILLST=unary_union([l.buffer(10)for st,b,L,E in N['pieces']if st.startswith('hill')for l in E]+[LS(q[2]).buffer(7.5)for q in pickle.load(open('maia/whole/info.pkl','rb'))['info']['hill']]+[b.buffer(3)for st,b,L,E in N['pieces']if st.startswith('hill')])
# block width that suits two rows back to back: smallest, largest, lane width wall to wall
FIT=dict(exch=(40,124,10),quay=(40,120,10),hotel=(42,74,8),old=(32,54,5),south=(34,56,6),mill=(44,92,9),garden=(44,68,7),wharf=(50,150,12),works=(50,150,12),estate=(60,170,9),sub=(46,70,13),village=(46,90,12))
# block types and how often each is used
MIX=dict(exch=dict(full=.3,half=.34,plaza=.14,deep=.16,court=.06),quay=dict(full=.22,half=.34,plaza=.12,deep=.24,court=.08),hotel=dict(avenue=.42,half=.16,court=.18,deep=.14,complex=.1),
 old=dict(rows=.46,small=.24,deep=.2,court=.1),south=dict(rows=.36,small=.22,deep=.18,complex=.14,avenue=.1),mill=dict(rows=.26,sheds=.34,half=.14,deep=.16,complex=.1),garden=dict(rows=.56,avenue=.22,small=.16,complex=.06),
 wharf=dict(sheds=1.),works=dict(sheds=1.),estate=dict(complex=.8,half=.08,avenue=.12),sub=dict(homes=1.),village=dict(homes=1.))
PARK=dict(old=.022,south=.022,garden=.02,mill=.02,estate=.03,sub=.018,village=.01,hotel=.025,exch=.0,quay=.02)
big=lambda g:max(polys(g,.5),key=lambda q:q.area,default=None)
sw=lambda g:sh.transform(g,lambda c:c[:,::-1]) # swap the two directions
def orient(g):return sh.geometry.polygon.orient(g)
def front(q,d):
 """The side of a lot that faces direction d, left to right."""
 c=np.array(orient(q).exterior.coords);a,b=c[:-1],c[1:];e=b-a;l=np.hypot(*e.T);n=np.c_[e[:,1],-e[:,0]]/np.maximum(l,1e-9)[:,None];k=(n@d>.62)&(l>.3)
 if not k.any():return None
 t=np.array([-d[1],d[0]]);P=np.vstack([a[k],b[k]]);dep=P@d;m=dep>dep.max()-max(4,.35*np.ptp(c@d));P=P[m];P=P[np.argsort(P@t)];keep=[P[0]]
 for p in P[1:]:
  if (p-keep[-1])@t>.25:keep.append(p)
 if len(keep)<2:return None
 L=LS(keep);return np.array(L.simplify(.5).coords)
def strip(q,F_,d,s,D,side=0):
 """The part of the lot between s and s+D behind its front."""
 g=PG(np.vstack([F_-d*s,(F_-d*(s+D))[::-1]]))
 if not g.is_valid:g=g.buffer(0)
 return big(g.intersection(q.buffer(-side,join_style='mitre')if side else q))
def part(q,d,F_,a,b):
 """The part of the lot between shares a and b of its width."""
 t=np.array([-d[1],d[0]]);x=F_@t;lo,hi=x.min(),x.max();w=hi-lo;c=(lo+w*a,lo+w*b);o=t*c[0],t*c[1];return big(q.intersection(PG([o[0]+d*4e3*0+d*(F_@d).max()+d*50,o[1]+d*(F_@d).max()+d*50,o[1]+d*(F_@d).max()-d*400,o[0]+d*(F_@d).max()-d*400])))
def cutx(q,xs):
 x0,y0,x1,y1=q.bounds;e=np.r_[x0-1,xs,x1+1];return[p for a,b in zip(e,e[1:])for p in polys(q.intersection(box(a,y0-1,b,y1+1)),.5)]
def widths(lo,hi,w,r,cw=1.):
 """Uneven cuts along a front; no two neighbours the same."""
 L=hi-lo;n=max(1,round(L/((w[0]+w[1])/2)));v=r.uniform(*w,n);v[[0,-1]]*=cw;return lo+np.cumsum(v)[:-1]*L/v.sum()
def rows(q,r,w,cap=0,capw=None,cw=1.15,thin=20):
 """Two rows of lots back to back along x; the ends may be turned to face the end streets."""
 x0,y0,x1,y1=q.bounds;out=[]
 if cap:
  for s in(-1,1):
   c=cap*r.uniform(.9,1.15);e=q.intersection(box(x0-1,y0-1,x0+c,y1+1)if s<0 else box(x1-c,y0-1,x1+1,y1+1))
   for p in polys(e,1):b=p.bounds;out+=[(sw(z),np.array([float(s),0]),1)for z in cutx(sw(p),widths(b[1],b[3],capw or w,r))]
  q=big(q.intersection(box(x0+cap*1.15,y0-1,x1-cap*1.15,y1+1)))if 0 else big(q.difference(unary_union([o[0]for o in out]).buffer(.001)))
  if q is None:return out
  x0,y0,x1,y1=q.bounds
 xs=np.linspace(x0+1,x1-1,9);ys=[]
 for x in xs:
  l=q.intersection(LS([(x,y0-1),(x,y1+1)]));ys.append(l.bounds[1::2]if not l.is_empty else(np.nan,np.nan))
 ys=np.array(ys);ok=~np.isnan(ys[:,0])&(ys[:,1]-ys[:,0]>.55*np.nanmax(ys[:,1]-ys[:,0]));m=np.polyfit(xs[ok],ys[ok].mean(1),1)if ok.sum()>1 else[0,(y0+y1)/2]
 if np.nanmedian(ys[:,1]-ys[:,0])<thin:
  s=1. if r.random()<.5 else -1.;return out+[(z,np.array([0,s]),0)for z in cutx(q,widths(x0,x1,w,r,cw))]
 f=lambda x:m[0]*x+m[1]
 for s in(1,-1):
  h=PG([(x0-5,f(x0-5)),(x1+5,f(x1+5)),(x1+5,f(x1+5)+s*900),(x0-5,f(x0-5)+s*900)])
  for p in polys(q.intersection(h),1):b=p.bounds;out+=[(z,np.array([0,float(s)]),0)for z in cutx(p,widths(b[0],b[2],w,r,cw))]
 return out
def work(job):
 try:return work_(job)
 except Exception as e:
  import traceback;return dict(error=(job[0],repr(e),traceback.format_exc().splitlines()[-3:-1]))
def work_(job):
 i,(st0,b,L,_)=job;r=np.random.default_rng(41000+i)
 if st0.startswith('hill'):return None
 near=[M_[j]for j in mt.query(b.buffer(70),predicate='intersects')];zs=lambda c:style(c)if st0 not in('sub','village')else st0
 w0,r0=STREET[st0];ST=[(w0,r0,l)for l in L];outer=unary_union([g.buffer(WALL[k],cap_style='flat')for _,k,g in near if k!='highway']);corr=unary_union([l.buffer(w0/2,cap_style='flat',join_style='round')for l in L]+([HILLST.intersection(box(*b.bounds))]if HILLST.intersects(b)else[]))
 acc=unary_union([outer,corr]+[OPEN.intersection(box(*b.buffer(30).bounds))]);NEW=[];BULB=[];mainU=unary_union([g for _,k,g in near if k in('avenue','street')])
 H_=[];LOT=[];FENCE=[];TREE=[];PATH=[];PASS=[];GREEN=[];BL=[];CHECK=[]
 # ------------------------------------------------ local frame of one block
 class Frame:
  def __init__(s,q):
   c=np.array(q.simplify(3).exterior.coords);e=np.diff(c,axis=0);l=np.hypot(*e.T);a=np.degrees(np.arctan2(e[:,1],e[:,0]))%90;best=max(a,key=lambda t:(l*(abs((a-t+45)%90-45)<9)).sum());t=np.radians(best);s.R=np.array([[np.cos(t),np.sin(t)],[-np.sin(t),np.cos(t)]]);s.o=c[:-1].mean(0);x0,y0,x1,y1=s.to(q).bounds
   if y1-y0>x1-x0:s.R=np.array([[0,1],[-1,0]])@s.R
  def to(s,g):return sh.transform(g,lambda c:np.round(np.c_[(c[:,0]-s.o[0])*s.R[0,0]+(c[:,1]-s.o[1])*s.R[0,1],(c[:,0]-s.o[0])*s.R[1,0]+(c[:,1]-s.o[1])*s.R[1,1]],5))
  def back(s,g):return sh.transform(g,lambda c:np.round(np.c_[c[:,0]*s.R[0,0]+c[:,1]*s.R[1,0]+s.o[0],c[:,0]*s.R[0,1]+c[:,1]*s.R[1,1]+s.o[1]],4))
  def pt(s,p):return tuple(np.array(p)@s.R+s.o)
  def dir(s,d):return np.array(d)@s.R
 # ------------------------------------------------ 1. oversized blocks get real streets or straight lanes
 def chop(q,z,k=0):
  fr=Frame(q);g=fr.to(q);x0,y0,x1,y1=g.bounds;L_,W_=x1-x0,y1-y0;lo,hi,lw=FIT[z]
  if z in('sub','village')and not b.buffer(1).contains(q):pass
  if k>2 or W_<=hi*1.06 and(z in('sub','village','old','garden','south','hotel')and L_<(230 if z in('sub','village')else 170)or W_<=hi and L_<hi*2.1)or g.area<lo*lo*.9:return[q]
  def plan(D):
   best=None
   for n in range(1,12):
    s=(D-(n-1)*lw)/n;c=max(0,lo-s)*2+max(0,s-hi)+(0 if lo<=s<=hi else 8)+n*.5
    if best is None or c<best[0]:best=(c,n,s)
   return best
  a,c=plan(W_),plan(L_);along=a[0]+6<c[0]if a[1]>1 else False # lanes along the block, or across it
  if not along and c[1]==1:
   if a[1]==1:return[q]
   along=True
  n,s=(a if along else c)[1:];h=sw(g)if along else g;x0,y0,x1,y1=h.bounds;pos=[];x=x0;sh.prepare(h)
  for j in range(n-1):x+=s*(1+r.uniform(-.07,.07)*(n>2 or s<hi*.93));pos.append(x+lw/2);x+=lw
  was=[fr.to(l).buffer(w/2+13,cap_style='flat')for w,l in[(w0,l)for l in L]+[(w,l)for _,w,l in NEW]if l.distance(q)<30];was=unary_union([sw(v)if along else v for v in was]or[PG()])
  def beside(v): # runs next to a lane that is there already
   l=LS([(v,y0),(v,y1)]).intersection(h);return 0 if l.length<1 else l.intersection(was).length/l.length
  def thin_(o): # narrow leftovers beside a lane
   P=polys(h.difference(unary_union([box(v+o-lw/2,y0-1,v+o+lw/2,y1+1)for v in pos])),40);return sum(min(p.area,1500)for p in P if 2*sh.maximum_inscribed_circle(p).length<lo*.62)+abs(o)+sum(1500*(beside(v+o)>.55)for v in pos)
  if pos:
   o=min((0,5,-5,10,-10,16,-16,22,-22),key=thin_);pos=[v+o for v in pos]
   if thin_(0)>500:
    for v in list(pos):
     w_=thin_(0);keep=pos;pos=[u for u in pos if u!=v]
     if thin_(0)>w_-200:pos=keep
   if not pos:return[q]
  dead=z!='village'and not along and y1-y0>(95 if z=='sub'else 62)and r.random()<(.55 if z=='sub'else .3);top=r.random()<.5;far=(31 if z=='sub'else 19);cut=[];new=[];bul=[]
  for x in pos:
   l=LS([(x,y0-30),(x,y1+30)]).intersection(h);l=max(lines(l,1),key=lambda v:v.length,default=None)
   if l is None:continue
   lo_,hi_=l.bounds[1],l.bounds[3]
   if dead:
    lo_,hi_=(lo_,hi_-far)if top else(lo_+far,hi_)
    e=(x,hi_-8)if top else(x,lo_+8)
    if z=='sub':bul.append(e);cut.append(Pt(e).buffer(13))
   l=LS([(x,lo_-(0 if dead and not top else 2)),(x,hi_+(0 if dead and top else 2))]);new.append(l);cut.append(LS([(x,lo_-(0 if dead and not top else 20)),(x,hi_+(0 if dead and top else 20))]).buffer(lw/2,cap_style='flat'))
  if not new:return[q]
  P=[]
  if dead: # a strip of lots facing the far street closes the lane
   y_=y1-far if top else y0+far;e=box(x0-1,y_,x1+1,y1+1)if top else box(x0-1,y0-1,x1+1,y_);P+=polys(h.intersection(e),1);h=h.difference(e)
  P+=polys(h.difference(unary_union(cut)),1)
  wl=lambda v:fr.back(sw(v)if along else v)
  for v in new:NEW.append((z,lw,wl(v)))
  BULB.extend(tuple(np.array(wl(Pt(e)).coords[0]))for e in bul)
  small=[p for p in P if p.area<260];P=[p for p in P if p.area>=260]
  for p in small:
   m=max(P,key=lambda v:v.buffer(.1).intersection(p).area,default=None)
   if m is not None and m.buffer(.1).intersects(p):P.remove(m);P.append(big(unary_union([m.buffer(.02),p.buffer(.02)])))
  return[y for p in P for y in chop(wl(p),z,k+1)]
 raw=[q.simplify(.25)for q in polys(b.difference(unary_union([outer,corr,OPEN.buffer(.01)])).buffer(-2).buffer(2),200)]
 tow={}
 for x,y,h,bw,bd in TOWERS:
  if b.distance(Pt(x,y))<1 and raw:tow.setdefault(min(range(len(raw)),key=lambda j:raw[j].distance(Pt(x,y))),[]).append((x,y,h,bw,bd))
 for j,q in enumerate(raw):
  z=zs(q.representative_point().coords[0]);ps=[p.buffer(-.02).simplify(.2)for p in chop(q,z)];ps=[x for p in ps for x in polys(p,60)];own=[[]for _ in ps]
  for t in tow.get(j,[]):own[min(range(len(ps)),key=lambda v:ps[v].distance(Pt(t[:2]))+40*len(own[v])-min(ps[v].area,4000)*.01)].append(t)
  BL+=list(zip(ps,own))
 acc=unary_union([acc]+[l.buffer(w/2+.3,cap_style='flat')for _,w,l in NEW]+[Pt(e).buffer(13.3)for e in BULB]);sh.prepare(acc)
 touch=lambda p,rad=1.6:acc.dwithin(p,rad)if hasattr(acc,'dwithin')else acc.distance(p)<rad
 last=None
 for n,(q0,tw)in enumerate(BL):
  z=zs(q0.representative_point().coords[0]);fr=Frame(q0);q=fr.to(q0);A=fr.to(acc.intersection(box(*q0.buffer(12).bounds)));x0,y0,x1,y1=q.bounds;L_,W_=x1-x0,y1-y0;wd,dp,cw,hh=RULE[z];lots=[];cen=np.array(q0.centroid.coords[0])
  hk=1.
  if z=='exch':hk=np.interp(np.hypot(*(cen-TOP)),[350,700,1150],[1.25,1.,.75])
  def tall(f):
   return rnd(*hh)*hk*({'works':1,'wharf':1,'sub':1.2,'village':1.1,'south':1.45}.get(z,1.3)if not mainU.is_empty and mainU.distance(Pt(fr.pt(f)))<26 else 1)
  rnd=lambda a,c:float(r.uniform(a,c))
  def house(p,f,h,**k):
   for v in polys(p,7 if k.get('low')else 16):H_.append(dict(p=fr.back(v),f=fr.pt(f),h=float(h),z=z,b=n,**{a:([(fr.back(g),t)for g,t in c]if a=='tiers'else c)for a,c in k.items()}))
  def land(p,use):
   for v in polys(p,.3):LOT.append((use,fr.back(v)))
  def plant(p,k,lo=1.9,hi=3.,pad=2.2):
   p=p.buffer(-pad)
   if p.is_empty:return
   a=p.bounds;c=0;sh.prepare(p)
   for _ in range(k*7):
    v=(rnd(a[0],a[2]),rnd(a[1],a[3]))
    if c<k and p.contains(Pt(v)):TREE.append((*fr.pt(v),rnd(lo,hi)));c+=1
  def fence(g):
   for l in lines(g,1.2):FENCE.append(fr.back(l))
  fits=lambda a,l=0:W_>=a and L_>=l
  sq=q.area/max(1,L_*W_)
  # ---------------------------------------------- 2. which type this block is
  mix=dict(MIX[z])
  if last in mix and len(mix)>1:mix[last]*=.35
  if not fits(38,46)or sq<.66:mix.pop('court',0);mix.pop('complex',0);mix.pop('avenue',0);mix.pop('plaza',0)
  if not fits(44,70):mix.pop('avenue',0);mix.pop('court',0)
  if not fits(50,56):mix.pop('complex',0)
  if z in('exch','quay')and q.area>7200:mix.pop('full',0);mix['half']=mix.get('half',.2)+.3
  if z=='hotel'and q.area>7000:mix.pop('deep',0)
  if not mix:mix={'rows'if z in('old','south','garden','hotel')else'half':1}
  k=list(mix);ty=str(r.choice(k,p=np.array([mix[v]for v in k])/sum(mix.values())))
  if tw:ty='half'if len(tw)>1 or q.area>6200 else'full'
  elif q.area<6000 and q.area>500 and r.random()<PARK.get(z,0)*(1.6 if q.area<2200 else 1):ty='park'
  elif q.area<420 and z!='sub':ty='full'
  last=ty;CHECK.append([ty,z,q.area])
  if ty=='park':GREEN.append(n);land(q,'park');continue
  # ---------------------------------------------- 3. lots, every one with a front
  def settle(ls,amin,fmin=4.):
   """A lot with no street, or too small to build on, joins its neighbour. Each lot turns to a side that has a street."""
   ls=[[p,d,e]for p,d,e in ls if p.area>.5];done=[]
   def face(p,d):
    for c in(d,np.array([d[1],d[0]]),-np.array([d[1],d[0]]),-d):
     F_=front(p,c)
     if F_ is None:continue
     l=LS(F_)
     if l.length>=fmin and A.distance(l.interpolate(.5,normalized=True))<1.8:return c,F_
    return None
   for _ in range(len(ls)*2):
    bad=[j for j,(p,d,e)in enumerate(ls)if p.area<amin or face(p,d)is None]
    if not bad or len(ls)==1:break
    j=min(bad,key=lambda v:ls[v][0].area);p=ls[j][0];o=[(p.buffer(.06).intersection(v[0]).area,m)for m,v in enumerate(ls)if m!=j];s,m=max(o,default=(0,0))
    if s<=0:break
    ls[m][0]=big(unary_union([ls[m][0].buffer(.01,join_style='mitre'),p.buffer(.01,join_style='mitre')]));ls.pop(j)
   for p,d,e in ls:
    f=face(p,d);done.append((p,*(f if f else(d,None)),e))
   return done
  def corner(p,d):
   t=np.array([-d[1],d[0]]);o=0
   for s in(1,-1):
    F_=front(p,t*s)
    if F_ is not None and A.distance(LS(F_).interpolate(.5,normalized=True))<1.8:o=s
   return o
  mid=lambda F_:tuple(np.array(LS(F_).interpolate(.5,normalized=True).coords[0]))
  def tiers(p,h,F_=None,d=None):
   """A large building on a whole lot: full base, then set back as it rises. Long ones get a light well open to one side."""
   a=p.minimum_rotated_rectangle;e=sh.get_coordinates(a);s1,s2=np.hypot(*(e[1]-e[0])),np.hypot(*(e[2]-e[1]));thin=min(s1,s2);body=p
   if h>34 and thin>24:
    b1=p.buffer(-rnd(2.5,4.5),join_style='mitre');b2=b1.buffer(-rnd(3,5),join_style='mitre');hb=h*rnd(.3,.5);out=[]
    if big(b1)is not None and big(b1).area>260:out.append((big(b1),h*rnd(.68,.82)if h>46 else h))
    if h>46 and big(b2)is not None and big(b2).area>260:out.append((big(b2),h))
    return p,hb if out else h,out
   if p.area>1500 and thin>30:
    u=(e[1]-e[0])/s1;v=(e[2]-e[1])/s2;lo,sh_=(u,s1),(v,s2)
    if s1<s2:lo,sh_=sh_,lo
    c=e[:4].mean(0);m=rnd(.15,.2)*thin;g=max(7,lo[1]*rnd(.16,.26));side=1 if r.random()<.5 else -1;a_=c-lo[0]*g/2;b_=c+lo[0]*g/2;w=sh_[0]*side
    well=PG([a_-w*(thin*.5-m),b_-w*(thin*.5-m),b_+w*thin,a_+w*thin]);body=big(p.difference(well));gr=g>11 and z not in('exch','quay')or g>14 and r.random()<.3;land(p.intersection(well),'court'if gr else'patio'if r.random()<.5 else'well')
    if gr:plant(p.intersection(well),2)
   return body,h,[]
  def whole(p,d,F_,h,tower=None):
   if F_ is None:F_=np.array(p.exterior.coords)[:2]
   f=mid(F_)
   if tower:
    _,_,h,bw,bd=tower;a=sh.get_coordinates(p.minimum_rotated_rectangle);u,v=a[1]-a[0],a[2]-a[1];lu,lv=np.hypot(*u),np.hypot(*v);u=u/lu;v=v/lv
    if(lu>lv)!=(bw>bd):bw,bd=bd,bw
    bw,bd=min(max(bw*1.15,lu*.5),lu-7,46),min(max(bd*1.15,lv*.5),lv-7,46);c=np.array(p.centroid.coords[0]);R_=lambda w,e,o=0:big(PG([c+u*i*w/2+v*j*e/2 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]).intersection(p.buffer(-2.5,join_style='mitre')))
    t=[(R_(bw+8,bd+8),h*.34),(R_(bw,bd),h*.9),(R_(bw-6,bd-6),h)];t=[(g,z_)for g,z_ in t if g is not None and g.area>60];house(p,f,22 if h>80 else 15,tiers=t,shaft=1);return
   body,h1,t=tiers(p,h);house(body,f,h1,**(dict(tiers=t)if t else{}))
  def backyard(p,built,use=None):
   """What is left of a lot belongs to its building."""
   y=p.difference(built.buffer(.02))
   if y.area<.3:return y
   use=use or str(r.choice(['gardenA','gardenB','patio','parking'],p={'old':[.25,.15,.55,.05],'south':[.15,.15,.55,.15],'exch':[0,0,.8,.2],'quay':[0,0,.75,.25],'hotel':[.35,.25,.35,.05],'mill':[.12,.08,.45,.35]}.get(z,[.45,.35,.14,.06])))
   land(y,use)
   if use[:6]=='garden'and y.area>34 and r.random()<.6:plant(y,1 if y.area<160 else 2,1.5,2.6,1.7)
   return y
  Y=[]
  def row(p,d,F_,e,dep,fill=.62,wing=.45,shed=.25,use=None,hs=1.,s0=0):
   """A building on the street line, its wing and shed behind, the rest its own yard."""
   if F_ is None:land(p,'patio');return
   ld=p.area/max(1,LS(F_).length);co=corner(p,d);D=min(dep,ld*fill)
   if co:D=max(D,min(ld*.86,dep*1.5))
   if ld-D<3.2:D=ld+30
   g=strip(p,F_,d,s0,D);f=mid(F_)
   if g is None or g.area<18:land(p,use or'patio');return
   h=tall(f)*hs;house(g,f,h);B=[g];rest=ld-D-s0
   if rest>7.5 and r.random()<wing:
    a=(0,rnd(.42,.6))if r.random()<.5 else(rnd(.42,.56),1);w=part(p,d,F_,*a);w=w and strip(w,F_,d,s0+D,min(rest*.5,rnd(3.5,8)))
    if w is not None and w.area>9:house(w,f,min(h*.7,rnd(3.4,7)),low=1);B.append(w)
   if rest>11 and r.random()<shed:
    a=(.03,.45)if r.random()<.5 else(.55,.97);w=part(p.buffer(-.3,join_style='mitre'),d,F_,*a);w=w and strip(w,F_,d,ld-3.6,2.8)
    if w is not None and 5<w.area<40 and all(w.distance(v)>1 for v in B):house(w,f,2.7,low=1);B.append(w)
   Y.append((backyard(p,unary_union(B),use),p))
  if ty=='full':
   F_=None
   for d in([0,1.],[0,-1.],[1.,0],[-1.,0]):
    F_=front(q,np.array(d))
    if F_ is not None and A.distance(LS(F_).interpolate(.5,normalized=True))<2:break
   whole(q,None,F_,tall(mid(F_)if F_ is not None else(0,0))*(1.25 if z in('exch','quay')else 1),tw[0]if tw else None);lots=[q]
  elif ty in('half','plaza'):
   size=(34,58)if z in('exch','quay')else(30,52);p=q
   if ty=='plaza':
    s=1 if r.random()<.5 else -1;c=min(max(16,L_*rnd(.22,.32)),34);pl=q.intersection(box(x0-1,y0-1,x0+c,y1+1)if s<0 else box(x1-c,y0-1,x1+1,y1+1))
    if A.distance(pl)<2.5:
     p=big(q.difference(pl.buffer(.01)));land(pl,'plaza');a=pl.bounds
     for x in np.arange(a[0]+5,a[2]-3,8):
      for y in np.arange(a[1]+5,a[3]-3,8):
       if pl.buffer(-3).contains(Pt(x,y))and abs(y-(a[1]+a[3])/2)>7:TREE.append((*fr.pt((x,y)),rnd(1.8,2.3)))
   need=max(1,len(tw));v=p.bounds;n_=max(need,round((v[2]-v[0])/rnd(*size)));xs=widths(v[0],v[2],(.8,1.25),r)if 0 else v[0]+np.cumsum((c_:=r.uniform(.75,1.3,n_))/c_.sum()*(v[2]-v[0]))[:-1];ls=[]
   for c in cutx(p,xs):
    a=c.bounds
    if a[3]-a[1]>58 and c.area>2400 and r.random()<.75:y=a[1]+(a[3]-a[1])*rnd(.38,.62);ls+=[(o,np.array([0,1. if o.centroid.y>y else -1.]),0)for o in(big(c.intersection(box(a[0]-1,y,a[2]+1,a[3]+1))),big(c.intersection(box(a[0]-1,a[1]-1,a[2]+1,y))))if o is not None]
    else:ls.append((c,np.array([0,1. if r.random()<.5 else -1.]),0))
   ls=settle(ls,330,8);order=sorted(range(len(ls)),key=lambda j:-ls[j][0].area);tt={j:t for j,t in zip(order,tw)}
   for j,(p,d,F_,e)in enumerate(ls):
    h=tall(mid(F_)if F_ is not None else(0,0))*(1.35 if ty=='plaza'else 1)*rnd(.8,1.25);whole(p,d,F_,h,tt.get(j))
   lots=ls
  elif ty=='deep': # plots built almost to the back, small light yards
   ls=settle(rows(q,r,wd,thin=24),90)
   for p,d,F_,e in ls:row(p,d,F_,e,200,.86 if z not in('exch','quay')else .9,0,0,'well'if r.random()<.6 else'patio')
   lots=ls
  elif ty=='small': # little houses on little lots, a step apart
   ls=settle(rows(q,r,(8.5,13),thin=18),60)
   for p,d,F_,e in ls:
    if F_ is None:land(p,'patio');continue
    ld=p.area/max(1,LS(F_).length);s=rnd(.5,2.4);g=strip(p,F_,d,s,ld*rnd(.58,.8)if ld<20 else rnd(10,14.5),rnd(.45,.9));f=mid(F_)
    if g is None or g.area<24:land(p,'parking'if p.area<220 else'gardenA');continue
    if r.random()<.05:land(p,'parking');Y.append((PG(),p));continue
    house(g,f,tall(f)*rnd(.7,1.05));B=[g]
    if ld>25:
     w=strip(p,F_,d,s+15.5,ld-s-15.5-2,rnd(.5,1.2)) # a second house behind, reached along the side
     if w is not None and w.area>34 and w.area<200:house(w,f,tall(f)*.75);B.append(w)
    Y.append((backyard(p,unary_union(B),None if r.random()<.5 else'patio'),p))
   lots=ls
  elif ty in('rows','avenue'):
   cap=0;capw=None
   if ty=='avenue':cap=rnd(20,27);capw=(W_*.45,W_*.6)
   elif z in('garden','old','south')and fits(40,80)and r.random()<.35:cap=rnd(17,22);capw=(wd[0]*1.1,wd[1]*1.2)
   ls=settle(rows(q,r,wd if z!='hotel'else(7.5,12),cap,capw),75)
   close=z=='south'and r.random()<.6 # backs almost touch, as in Taipei
   for p,d,F_,e in ls:
    if e and ty=='avenue'and F_ is not None:whole(p,d,F_,max(tall(mid(F_))*1.25,15));continue
    row(p,d,F_,e,rnd(*dp)+(2 if z!='garden'else 0),.9 if close else .66,0 if close else(.55 if z=='garden'else .45),.3 if z=='garden'else .12,hs=.8 if ty=='avenue'else 1)
   lots=ls
  elif ty=='court': # a ring round a planted court with a way in from the street
   D=rnd(12,15);g=q.buffer(-D,join_style='mitre');g=big(g)
   if g is None or 2*sh.maximum_inscribed_circle(g).length<15:
    ls=settle(rows(q,r,wd),75)
    for p,d,F_,e in ls:row(p,d,F_,e,rnd(*dp),.8)
    lots=ls
   else:
    g=g.simplify(1);ring=q.difference(g);ps=T.plots(q,(wd[0]*1.2,wd[1]*1.3),(D+4,D+4.1),D*1.1,r);u=None
    for p,f in sorted(ps,key=lambda v:-v[0].area):
     p=big(p.intersection(ring)if u is None else p.intersection(ring).difference(u));
     if p is None or p.area<30:continue
     u=p.buffer(.02)if u is None else u.union(p.buffer(.02));house(p,f,tall(f));lots.append((p,0,0,0))
    left=ring.difference(u)if u is not None else ring;land(left,'patio');land(g,'court');c=g.centroid;a=g.bounds
    way=[]
    for s in((0,1),(0,-1),(1,0),(-1,0)):
     l=LS([(c.x,c.y),(c.x+s[0]*900,c.y+s[1]*900)]).intersection(q);l=min(lines(l,1),key=lambda v:v.distance(c),default=None)
     if l is not None and A.distance(Pt(l.coords[-1]))<2.5:way.append(l)
    for l in way[:2]:PASS.append(fr.back(l))
    PATH.append(fr.back(unary_union([c.buffer(min(6,(a[3]-a[1])*.22))]+[l.buffer(1.6)for l in way]).intersection(g)))
    for x in np.arange(a[0]+4,a[2]-3,9):
     for y in(a[1]+4,a[3]-4):
      if g.buffer(-2.6).contains(Pt(x,y)):TREE.append((*fr.pt((x,y)),rnd(1.9,2.7)))
  elif ty=='complex': # one estate: slabs or towers in a shared garden, with paths and its own parking
   g=q.buffer(-3.5,join_style='mitre');g=big(g);a=g.bounds;P_=[];pk=None;lay=str(r.choice(['cross','long','point','ell']))
   if a[2]-a[0]>74:
    s=1 if r.random()<.5 else -1;pk=big(g.intersection(box(a[0],a[1],a[0]+16,a[3])if s<0 else box(a[2]-16,a[1],a[2],a[3])));g=big(g.difference(pk.buffer(4)));a=g.bounds
   X0,Y0,X1,Y1=a;dd=rnd(12,14.5);S_=[]
   if lay=='long'and Y1-Y0>46:
    m=max(2,int((Y1-Y0+19)//(dd+20)));ys=np.linspace(Y0,Y1-dd,m)
    for y in ys:
     c=(X0+X1)/2 if X1-X0>64 else None;S_+=[box(X0,y,X1,y+dd)]if c is None else[box(X0,y,c-4,y+dd),box(c+4,y+(3 if r.random()<.5 else 0),X1,y+dd+3)]
   elif lay=='point'and Y1-Y0>44:
    w=rnd(19,24);nx=max(1,int((X1-X0+18)//(w+20)));ny=max(1,int((Y1-Y0+15)//(w+17)))
    for i_,x in enumerate(np.linspace(X0,X1-w,nx)if nx>1 else[(X0+X1-w)/2]):
     for y in(np.linspace(Y0,Y1-w,ny)if ny>1 else[(Y0+Y1-w)/2]):S_.append(box(x,y,x+w,y+w))
   elif lay=='ell':
    m=max(1,round((X1-X0)/58));w=(X1-X0+8)/m-8
    for i_ in range(m):
     x=X0+i_*(w+8);f=i_%2;y=Y0 if f else Y1-dd;S_.append(unary_union([box(x,y,x+w,y+dd),box(x,Y0,x+dd,Y1-(8 if f else 0))if f else box(x+w-dd,Y0+8,x+w,Y1)]))
   else:
    m=max(2,int((X1-X0+18)//(dd+20)))
    for i_,x in enumerate(np.linspace(X0,X1-dd,m)):o=(i_%2)*min(7,(Y1-Y0)*.12);S_.append(box(x,Y0+o,x+dd,Y1-(7-o if o<7 else 0)))
   hb=tall((X0,Y0))*(1.5 if lay=='point'else 1.1)
   for s in S_:
    v=big(s.intersection(g))
    if v is None or v.area<.45*s.area or v.area<110:continue
    P_.append(v);house(v,tuple(np.array(v.centroid.coords[0])+[0,1]),hb*rnd(.85,1.15))
   U=unary_union(P_)if P_ else PG();free=q.difference(U)
   if pk is not None:land(pk,'parking');free=free.difference(pk)
   ym=(Y0+Y1)/2;pt=[LS([(x0-1,y0+2.),(x1+1,y0+2.)]),LS([((X0+X1)/2+k_*26,y0),((X0+X1)/2+k_*26,y1)])if 0 else LS([(x0,y1-2.),(x1,y1-2.)])]
   for i_,v in enumerate(P_):c=v.centroid;pt.append(LS([(c.x+dd*.5+3,y0),(c.x+dd*.5+3,y1)]))
   w=unary_union([l.buffer(1.3)for l in pt]).intersection(free);PATH.append(fr.back(w));land(free,'gardenA'if r.random()<.5 else'gardenB');plant(free.difference(U.buffer(1.5)).difference(w),int(free.area/210),2.,3.4,1.5);lots=[q]
  elif ty=='sheds': # works and warehouses: a hall, its loading yard, a fence
   ls=settle(rows(q,r,(30,62)if z!='mill'else(20,42),thin=52 if z!='mill'else 40),420,10)
   for p,d,F_,e in ls:
    if F_ is None:land(p,'yard');continue
    ld=p.area/max(1,LS(F_).length);f=mid(F_);yardfront=r.random()<.45;D=ld*rnd(.5,.72);s=(ld-D-1.5)if yardfront else 1.;k_=(0,rnd(.68,1))if r.random()<.5 else(1-rnd(.68,1),1);g=part(p,d,F_,*k_);g=g and strip(g,F_,d,s,D,1.2)
    if r.random()<.07 or g is None or g.area<90:land(p,'parking');Y.append((PG(),p));continue
    house(g,f,rnd(*hh));B=[g]
    if yardfront and s>12:
     w=part(p.buffer(-1.2),d,F_,.05,.35);w=w and strip(w,F_,d,1.,7)
     if w is not None and w.area>30:house(w,f,rnd(4,8),low=1);B.append(w)
    land(p.difference(unary_union(B)),'yard'if r.random()<.6 else'parking');Y.append((PG(),p))
   lots=ls
  elif ty=='homes': # houses set back behind a drive, back yards meeting at a fence
   vil=z=='village';deep=W_>84;qq=q;inner=None
   ls=rows(q,r,(15,23)if not vil else(17,30),0,thin=34)
   if W_>46 and L_>95 and r.random()<.4:ls=rows(q,r,(15,22)if not vil else(18,28),rnd(26,32),(15,22)if not vil else(18,30),thin=34)
   ls=settle(ls,190,9)
   for p,d,F_,e in ls:
    if F_ is None:land(p,'gardenB');plant(p,int(p.area/300),2,3);continue
    wl=LS(F_).length;ld=p.area/wl;f=mid(F_)
    if p.area<150 or r.random()<(.02 if not vil else .05):land(p,'gardenB');plant(p,max(1,int(p.area/260)),2,3.2);Y.append((PG(),p));continue
    s=rnd(4.5,6.5)if not vil else rnd(2,8);hw=min(wl-2.6,rnd(10.5,15.5));D=min(ld-s-5,rnd(10.5,15));t=np.array([-d[1],d[0]]);x=F_@t;m_=(x.min()+x.max())/2;gs=1 if r.random()<.5 else -1;y=(F_@d);base_=np.interp(m_,x,y)
    if D<7 or hw<6:
     g=strip(p,F_,d,1.5,max(6,ld-5),1.3);B=[g]if g is not None and g.area>35 else[];[house(v,f,rnd(5,7))for v in B];land(p.difference(unary_union(B)if B else PG()),'gardenA');continue
    J=p.buffer(-1.1,join_style='mitre')
    R_=lambda a,b_,c,e_:big(PG([t*(m_+a)+d*(base_-c),t*(m_+b_)+d*(base_-c),t*(m_+b_)+d*(base_-e_),t*(m_+a)+d*(base_-e_)]).intersection(J))
    gw=6.2 if hw>11 and r.random()<.75 else 0;off=rnd(-1,1)*max(0,(wl-2.6-hw)/2);a,c=off-hw/2,off+hw/2;main=R_(a,c,s+(2.2 if gw else 0),s+D);B=[]
    if main is None or main.area<45:land(p,'gardenA');plant(p,1);continue
    h=tall(f);house(main,f,h);B.append(main);ga=(c-gw,c)if gs>0 else(a,a+gw)
    if gw:
     g=R_(*ga,s,s+2.18)
     if g is not None and g.area>6:house(g,f,3.3,low=1);B.append(g)
    dr=R_(ga[0]+.5,ga[1]-.5,-1,s+(0 if gw else 2)+.0)if gw else None
    if dr is None:dr=big(PG([t*(x.min()+.3)+d*(base_+3),t*(x.min()+3.2)+d*(base_+3),t*(x.min()+3.2)+d*(base_-s-8),t*(x.min()+.3)+d*(base_-s-8)]).intersection(p.difference(unary_union(B))))
    else:dr=big(dr.union(PG([t*(m_+ga[0]+.5)+d*(base_+3),t*(m_+ga[1]-.5)+d*(base_+3),t*(m_+ga[1]-.5)+d*(base_-2),t*(m_+ga[0]+.5)+d*(base_-2)])).intersection(p))
    U=unary_union(B);free=p.difference(U)
    if dr is not None:dr=dr.difference(U);land(dr,'drive');free=free.difference(dr)
    fy=strip(p,F_,d,0,s+3);bk=free.difference(fy)if fy is not None else free;land(free.intersection(fy)if fy is not None else PG(),'gardenA');pa=R_(off-3.4,off+3.4,s+D,s+D+3.2)
    if pa is not None and ld-s-D>7:pa=pa.difference(U);land(pa,'patio');bk=bk.difference(pa)
    land(bk,str(r.choice(['gardenA','gardenB','gardenC'],p=[.45,.35,.2])))
    if r.random()<.55:plant(bk,1 if ld<36 else 2,1.8,2.9,2.4)
    if r.random()<.35 and fy is not None:plant(free.intersection(fy),1,1.5,2.1,1.4)
    Y.append((bk,p))
   lots=ls
  # ---------------------------------------------- 4. fences between yards, once each
  if Y:
   edge=unary_union([p.exterior for _,p in Y]);solid=unary_union([fr.to(h['p'])for h in reversed(H_)if h['b']==n]or[PG()]).buffer(.35)
   fr_=PG()
   if ty=='homes':fr_=unary_union([v for v in(strip(p,F_,d,-2,6.5+2)for p,d,F_,e in lots if F_ is not None)if v is not None]or[PG()]).buffer(.3)
   rim=q.exterior.buffer(.4)if ty not in('sheds',)else PG();g=edge.difference(solid).difference(fr_)
   if ty in('sheds',): # a gate for each works yard
    g=g.difference(unary_union([Pt(mid(F_)).buffer(5)for p,d,F_,e in lots if F_ is not None]or[PG()]))
   elif ty!='homes':
    g=g.difference(unary_union([Pt(mid(F_)).buffer(1.6)for p,d,F_,e in lots if F_ is not None]or[PG()]));back=g.intersection(rim);g=g.difference(rim);fence(back) # garden wall where a yard meets the street
   fence(sh.line_merge(sh.node(g)if g.geom_type=='MultiLineString'else g)if g.geom_type in('LineString','MultiLineString')else g)
  CHECK[-1]+=[len(lots),n]
 # -------------------------------------------------- nothing overlaps
 O=[h['p']for h in H_];tr=sh.STRtree(O);drop=0;out=[]
 for j,h in enumerate(H_):
  m=[k for k in tr.query(h['p'],predicate='intersects')if k<j and O[k].intersection(h['p']).area>.6]
  if m:
   p=big(h['p'].difference(unary_union([O[k].buffer(.03)for k in m])));drop+=1
   if p is None or p.area<8:O[j]=PG();continue
   h['p']=p;O[j]=p
   h.pop('tiers',0)
  out.append(h)
 # ownership: every metre of a block is a building or has a named use
 by={};[by.setdefault(h['b'],[]).append(h['p'])for h in out];LT=sh.STRtree([g for _,g in LOT]);res=[]
 for c,(q,_)in zip(CHECK,BL):
  n=len(res);o=[LOT[k][1]for k in LT.query(q,predicate='intersects')];bu=unary_union([g.buffer(.02)for g in by.get(n,[])]);fre=q.difference(unary_union([bu]+[g.buffer(.03)for g in o]));lost=[g for g in polys(fre,.5)]
  LOT.extend(('patio',g)for g in lost);res.append(c[:3]+[bu.area/q.area,sum(g.area for g in lost)/q.area,c[3]if len(c)>3 else 0,max((g.area for g in by.get(n,[])),default=0)/q.area,len(by.get(n,[]))])
 NEW=[(z,w,v)for z,w,l in NEW for v in(lines(l.difference(KEEP),14)if KEEP.intersects(l)else[l])]
 streets=ST+[(w,7.,l)for z,w,l in NEW if z in('sub','village')];lanes=[(w,l)for z,w,l in NEW if z not in('sub','village')]
 return dict(st=st0,b=b,streets=streets,lanes=lanes,blocks=[q for q,_ in BL],greens=GREEN,houses=out,passes=PASS,courts=[],bulbs=BULB,lots=LOT,fences=FENCE,trees=TREE,paths=PATH,check=res,clipped=drop)
if __name__=='__main__':
 t0=time.time();J=list(enumerate(N['pieces']));only=[int(v)for v in sys.argv[1:]]
 if only:
  for i in only:work_(J[i])
  sys.exit()
 with mp.get_context('fork').Pool(16)as pool:R=pool.map(work,J,chunksize=1)
 R=[x for x in R if x];bad=[x['error']for x in R if'error'in x];print('failed pieces',len(bad),Counter(b[1][:90]+' '+b[2][0][-20:]+b[2][1][:110]for b in bad).most_common(8),[b[0]for b in bad][:9]);R=[x for x in R if'error'not in x];C=[c for x in R for c in x['check']];print('blocks',len(C),'buildings',sum(len(x['houses'])for x in R),'fences km',round(sum(l.length for x in R for l in x['fences'])/1000),'trees',sum(len(x['trees'])for x in R),'new lanes km',round(sum(l.length for x in R for _,l in x['lanes'])/1000),'overlaps clipped',sum(x['clipped']for x in R),'towers',sum('shaft'in h for x in R for h in x['houses']),'of',len(TOWERS),'%.0fs'%(time.time()-t0))
 print('zone     blocks built% biggest% types')
 for z in MIX:
  v=[c for c in C if c[1]==z];print(f'{z:8}{len(v):6}{100*np.median([c[3]for c in v]):7.0f}{100*np.median([c[6]for c in v]):8.0f}  ',dict(Counter(c[0]for c in v).most_common()))
 print('ground with no named use: worst %.1f%% of a block, %d blocks over 2%%'%(100*max(c[4]for c in C),sum(c[4]>.02 for c in C)),'| one building fills the block',sum(c[6]>.8 and c[7]==1 for c in C),'| biggest over half',sum(c[6]>.5 for c in C))
 pickle.dump(dict(pieces=R,farms=T.farms()),open('maia/lots/town.pkl','wb'));print('%.0fs'%(time.time()-t0))
