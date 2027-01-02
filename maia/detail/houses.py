"""Real fronts for the simple blocks: storeys, shopfronts, signs, awnings, balconies, roofs. Same rules for every area; RULES says which kinds suit it."""
import numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt,Polygon as PG
from shapely.ops import unary_union
import parts as D
from parts import rgb,skin,put,box,cyl,quad
polys=lambda g,a=.05:[q for q in sh.get_parts(g)if q.geom_type=='Polygon'and q.area>a]
STOREY={0:3.7,1:3.8,2:3.9,3:3.6,4:3.1,5:3.2,6:3.8,7:4.4,16:4.2};BAY={0:3.2,1:5.2,2:1.5,3:3.2,4:3.6,5:2.7,6:2.4,7:4.6,16:3.,8:6.4,9:4.2,10:4.6,11:5.4}
STONE,TILE,BRICK,MIX=(0,1,10,3,9),(2,3,5,11,13,6),(7,8,14,4,1),(1,2,4,10,14,5,13)
# zone: (front style, colours, weight) ..., shops share, awning share, upright signs share
RULES=dict(court=([(0,STONE,.35),(1,(2,1,0),.25),(6,STONE,.25),(2,(12,15),.15)],.55,.3,.1),bond=([(6,STONE,.3),(0,STONE,.25),(3,TILE,.15),(1,(2,1,0),.15),(2,(12,11),.15)],.55,.25,.15),crest=([(3,TILE,.25),(0,STONE,.25),(6,TILE,.2),(1,(2,1,3),.15),(2,(12,15),.15)],.5,.25,.15),
 climb=([(1,(2,1,0,10),.28),(0,STONE,.17),(4,TILE,.25),(5,BRICK,.2),(3,TILE,.1)],.9,.45,.45),west=([(4,TILE,.3),(1,(2,1,0),.2),(5,BRICK,.25),(3,TILE,.15),(0,STONE,.1)],.8,.4,.4),lanes=([(5,BRICK,.55),(4,MIX,.35),(1,(2,1,10),.1)],.85,.5,.6))
SHAFT=[(2,(12,11,15),.38),(6,(0,2,3,9),.24),(0,(0,1,10),.2),(3,(3,2,12),.18)]
NAMES='CAFE|BAKERY|TEA HOUSE|NOODLE|BOOKS|TAILOR|PHARMACY|INK & CO|TALLY|HALFWAY|NORTHLIGHT|PRESS ROOM|LANTERN|CLIMB ST|WEAVERS|OPTIC|RECORDS|PAPER|FLORA|DUMPLING|SOUP BAR|GROCER|HARDWARE|CERAMICS|GALLERY|BANK|TRAVEL|DENTAL|HAIR|LAUNDRY|RAMEN|DELI|WINE|CHEESE|FISH|TOOLS|RADIO|CAMERA|WATCHES|SHOES|COAT & CO|MARKET|DONUT|JUICE|BIKES|TOYS|KEYS|PRINT|STUDIO|CURRY|GRILL|PIE SHOP|TAILWIND|AUTOMAT|QUAY 42|HOTEL|ARCADE|BONSAI|LINEN|MAPS'.split('|')
TALLN='CAFE|BOOKS|HOTEL|RAMEN|BAR|TEA|GRILL|DENTAL|KARAOKE|STUDIO|GYM|LOANS|SALON|OPTIC|NOODLE|CURRY|ARCADE|PIANO|DANCE|BOARD GAMES|CINEMA'.split('|')
SIGNC=['1d3a5f','7c1f22','17402f','23272b','c8452f','d9a22e','f1ede2','2f6c8f','5a2f57','0f6f6a','e7e3d6','b5532a','31363a','efc63f'];DARKTXT={'d9a22e','f1ede2','e7e3d6','efc63f'}
def txt(c):return rgb('20242a')if c in DARKTXT else rgb('f6f1e3')
def pick(R,ks):w=np.array([k[2]for k in ks]);k=ks[int(R.choice(len(ks),p=w/w.sum()))];return k[0],int(R.choice(k[1]))
def strip(p,q,lo,hi,code,u0,u1,v0,v1):
 """One upright piece of wall from p to q, outside on the right; u and v are the numbers the page draws windows from."""
 o=np.zeros((2,3,6));P=[(p[0],lo[0],-p[1],u0,v0),(q[0],lo[1],-q[1],u1,v0),(q[0],hi[1],-q[1],u1,v1),(p[0],hi[0],-p[1],u0,v1)]
 if np.ndim(v0):P[0]=P[0][:4]+(v0[0],);P[1]=P[1][:4]+(v0[1],)
 for t,ix in enumerate(((0,1,2),(0,2,3))):
  for c,i in enumerate(ix):x,y,z,u,v=P[i];o[t,c]=(x,y,z,code,u,v)
 return o
def lid(g,z,code,flat,down=False):
 c=flat(np.array([g]));c=c[:,::-1]if down else c;o=np.zeros((len(c),3,6));o[:,:,0]=c[...,0];o[:,:,1]=z;o[:,:,2]=-c[...,1];o[:,:,3]=code;return o
def both(t):return[('city','b0',t),('distant','f0',t)]
def near(t):return('near','n0',t)
class Town:
 """Everything needed to judge one wall: what touches it, and whether a street lies in front."""
 def __init__(s,boxes,blocks,H,flat):
  s.B=boxes;s.T=sh.STRtree([b['p']for b in boxes]);s.blocks=unary_union(blocks);sh.prepare(s.blocks);s.H=H;s.flat=flat
 def walls(s,i):
  """Split the outline of box i in straight runs: (a, b, kind, height of the neighbour)."""
  b=s.B[i];g=sh.geometry.polygon.orient(b['p']);c=np.array(g.exterior.coords);nb=[(j,s.B[j])for j in s.T.query(g.buffer(.5),predicate='intersects')if j!=i and s.B[j]['hi']>b['lo']+2 and s.B[j]['lo']<b['hi']-1];out=[]
  for a,e in zip(c[:-1],c[1:]):
   L=np.hypot(*(e-a))
   if L<.05:continue
   d=(e-a)/L;n=np.array([d[1],-d[0]]);cuts=[(0,L,None)]
   l=LS([a+n*.22,e+n*.22]);hit=[]
   for j,o in nb:
    x=l.intersection(o['p'].buffer(.12))
    if x.length>.3:k=[np.dot(np.array(q)-a,d)for q in sh.get_coordinates(x)];hit.append((max(0,min(k)),min(L,max(k)),o['hi'],o['lo']))
   ks=sorted({0.,L,*[h for q in hit for h in q[:2]]});run=[]
   for k0,k1 in zip(ks[:-1],ks[1:]):
    if k1-k0<.02:continue
    m=(k0+k1)/2;h=max([q[2]for q in hit if q[0]<=m<=q[1]],default=None);run.append([k0,k1,h])
   # slivers join their neighbour
   z=[]
   for r in run:
    if z and(r[1]-r[0]<.5 or z[-1][2]==r[2]):z[-1][1]=r[1]
    else:z.append(r)
   for k0,k1,h in z:
    m=a+d*(k0+k1)/2
    kind='party'if h is not None else('street'if not any(s.blocks.contains(Pt(m+n*q))for q in(1.2,2.8))else'yard');out.append((a+d*k0,a+d*k1,kind,h,n,d))
  return out
def facade(tw,i,R,out):
 """All walls, roof and street dressing of one box. b: p, lo foot, fr street floor or None, hi top, style, tint, shops, zone, under."""
 b=tw.B[i];g=b['p'];hi=b['hi'];fr=b.get('fr');st,ti,sd=b['style'],b['tint'],b['seed'];F=STOREY[st];par=b.get('par',1.);body=hi-par;stone=skin(13,ti,sd);W=tw.walls(i);O=[];gh=b.get('gh',0.)
 if fr is None:fr=b['lo'];gh=0
 if body-fr-gh<2.2:gh=max(0,body-fr)
 up=body-fr-gh;n=max(1,round(up/F));shops=b.get('shops',0);zone=b['zone'];lanes=zone=='lanes'
 for a,e,kind,h,nn,d in W:
  L=np.hypot(*(e-a));y=lambda v:(v,v)
  if kind=='party':
   t=min(hi,h)
   if t<hi-.3:O.append(strip(a,e,y(max(b['lo'],t-.3)),y(hi),skin(12,ti,sd),0,L,0,hi-t))
   if b.get('under')and t<b['lo']+.1:O.append(strip(a,e,y(b['lo']),y(hi),skin(12,ti,sd),0,L,0,hi-b['lo']))
   continue
  # foot of the wall, below the street floor
  if fr-b['lo']>.02:
   O.append(strip(a,e,y(b['lo']),y(fr),skin(12,ti,sd),0,L,b['lo']-fr,0))
  blank=L<1.5
  if gh>1:
   B=BAY;s=13 if blank else(8 if kind=='street'and shops==1 else 9 if kind=='street'and shops==3 else 10 if kind=='street'else 11);k=1 if s==13 else B[s];m=max(1,round(L/k))
   # a shop is never squeezed into a narrow end
   if s in(8,10)and L<3.4:s=11;k=5.4;m=1
   u1=L if s==13 else(m*k if L>k*.72 else L);O.append(strip(a,e,y(fr),y(fr+gh),skin(s,ti,sd+int(a[0])%7),0,u1,0,gh))
   if kind=='street'and s in(8,9,10)and L>3.4:out.append(('front',dict(a=a,d=d,n=nn,L=L,fr=fr,gh=gh,m=m,s=s,z=zone,hi=body,st=st,F=up/n if up>1 else 3,ti=ti)))
  if up>1:
   if blank:O.append(strip(a,e,y(fr+gh),y(body),stone,0,L,0,up))
   else:k=BAY[st];m=max(1,round(L/k));O.append(strip(a,e,y(fr+gh),y(body),skin(st,ti,sd),0,m*k if L>k*.6 else k,0,n*F))
   if st==4 and not blank and L>5 and kind!='party'and not b.get('shaft'):out.append(('balcony',dict(a=a,d=d,n=nn,L=L,m=max(1,round(L/3.6)),v0=fr+gh,F=up/n,k=n,ti=ti,street=kind=='street')))
  O.append(strip(a,e,y(body),y(hi),stone,0,L,0,par))
  if kind!='party'and L>1.2 and st not in(2,)and b['hi']-b['lo']>6:
   # ledges stand a little proud of the wall, so they catch the sun
   for z,t,p in([(fr+gh-.16,.3,.16)]if gh>1 and up>1 else[])+[(body-.12,.34,.24 if st in(0,1,6)else .1)]:
    q=box(.0,L,-p,.02,0,t,(stone,0.),base=True);O.append(put(q,a[0],a[1],z,d))
 # roof with a low wall round it
 ins=g.buffer(-.28,join_style='mitre');flat=tw.flat;roof=skin(14,ti,sd)
 if ins.geom_type=='Polygon'and ins.area>6 and par>.3:
  O.append(lid(ins,hi-.85,roof,flat));O.append(lid(g.difference(ins),hi,stone,flat));c=np.array(sh.geometry.polygon.orient(ins).exterior.coords)[::-1]
  for a,e in zip(c[:-1],c[1:]):O.append(strip(a,e,(hi-.85,)*2,(hi,)*2,skin(12,ti,sd),0,1,0,.9))
 else:O.append(lid(g,hi,roof,flat))
 if b.get('under'):O.append(lid(g,b['lo'],skin(13,4,sd),flat,True))
 if b.get('roof',1):O+=rooftop(ins,hi-.85,b,R,out)
 out+=[q for t in O for q in both(t)];return
def rooftop(g,z,b,R,out):
 o=[];in_=g.buffer(-1.6,join_style='mitre')
 if in_.is_empty or g.area<45:return o
 in_=max(polys(in_),key=lambda q:q.area,default=None)
 if in_ is None or in_.area<14:return o
 r=np.array(g.minimum_rotated_rectangle.exterior.coords);u=r[1]-r[0];u/=max(.01,np.hypot(*u));x0,y0,x1,y1=in_.bounds;put_=[]
 def spot(w,d,t=14):
  for _ in range(t):
   c=np.array([R.uniform(x0,x1),R.uniform(y0,y1)]);q=PG([c+u*i*w/2+np.array([-u[1],u[0]])*j*d/2 for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
   if in_.contains(q)and all(q.distance(p)>.5 for p in put_):put_.append(q);return c
 c=spot(3.2,4.4);w=(skin(12,b['tint'],b['seed']),0.)
 if c is not None:o.append(put(np.concatenate([box(-1.6,1.6,-2.2,2.2,0,2.7,w),box(-1.75,1.75,-2.35,2.35,2.7,2.85,(skin(13,4),0.),base=True),box(1.58,1.64,-.5,.45,0,2.05,rgb('4a5a60'))]),*c,z,u))
 if b['style']in(4,5)or b['zone']=='lanes':
  c=spot(2.4,2.4)
  if c is not None:
   t=rgb('b9c1c4',1)if R.random()<.55 else rgb('8a6446');o.append(put(np.concatenate([box(i-.06,i+.06,j-.06,j+.06,0,1.5,D.STEEL)for i in(-.7,.7)for j in(-.7,.7)]+[cyl(0,0,1.5,3.5,1.05,1.05,t,10),cyl(0,0,3.5,3.95,1.1,.1,t,10)]),*c,z,u))
 if g.area>420:
  c=spot(7,5)
  if c is not None:o.append(put(box(-3.5,3.5,-2.5,2.5,0,2.9,(skin(15,3,b['seed']),0.)),*c,z,u))
 k=min(8,int(g.area/75)+1);a=rgb('c9cdcb')
 for _ in range(k):
  c=spot(1.7,1.1,6)
  if c is not None:out.append(near(put(np.concatenate([box(-.75,.75,-.45,.45,.12,1.15,a),cyl(0,0,1.15,1.2,.36,.36,rgb('3d4346'),8)]),*c,z,u)))
 if R.random()<.3:
  c=spot(.6,.6)
  if c is not None:out.append(near(put(np.concatenate([D.tube((0,0,0),(0,0,4.6),.03,D.STEEL)]+[D.tube((-.6+.1*i,0,3+.4*i),(.6-.1*i,0,3+.4*i),.015,D.STEEL,3)for i in range(4)]),*c,z,u)))
 return o
def balcony(q,R):
 """Slabs with solid or railed fronts, one per other bay, and cooling boxes beside the windows."""
 o=[];k=q['L']/q['m'];c=(skin(13,q['ti']),0.);rail=R.random()<.5;odd=int(R.integers(2))
 for f in range(q['k']):
  for m in range(q['m']):
   a0=m*k+.35;z=q['v0']+f*q['F']
   if(m+odd)%2==0 and q['street']and k>2.6:
    w=k-.7;s=[box(0,w,-1.05,.02,-.02,.14,c,base=True)]
    if rail:s+=[box(0,w,-1.05,-1.01,1.02,1.08,D.BLK,base=True)]+[box(i-.012,i+.012,-1.04,-1.015,.14,1.02,D.BLK)for i in np.arange(.06,w,.16)]
    else:s+=[box(0,w,-1.05,-.95,.14,1.0,c),box(0,.08,-.95,0,.14,1.0,c),box(w-.08,w,-.95,0,.14,1.0,c)]
    if R.random()<.35:s.append(D.cyl(R.uniform(.4,w-.4),-.6,.14,.8,.22,.34,rgb('557f48'),6))
    p=q['a']+q['d']*a0;o.append(put(np.concatenate(s),*p,z,q['d']))
   elif R.random()<.45:
    p=q['a']+q['d']*(m*k+k-.62);o.append(put(np.concatenate([box(-.42,.42,-.42,-.08,.3,.88,rgb('d5d8d5'),base=True),box(-.2,.25,-.43,-.42,.38,.8,rgb('596064'))]),*p,z,q['d']))
 return o
def front(q,R,free,SH):
 """Name boards, awnings and upright signs along one street wall. free says whether there is room over the pavement."""
 o=[];L,m,gh=q['L'],q['m'],q['gh'];k=L/m;aw,up=SH[2],SH[3];F=lambda t,a,z:put(t,*(q['a']+q['d']*a),z,q['d'])
 if q['s']in(8,9):
  for i in range(m):
   c=str(R.choice(SIGNC));a0,a1=i*k+.18,(i+1)*k-.18;w=a1-a0;z=q['fr']+3.22;h=min(.78,gh-3.36);nm=str(R.choice(NAMES));style=R.random()
   if h<.3:continue
   if style<.7:o.append(F(np.concatenate([box(0,w,-.2,0,0,h,rgb(c,1),base=True),D.letters(nm,w*.78,h*.56,txt(c))+np.array([w/2,0,h/2,0,0,0])+np.array([0,-.215,0,0,0,0])]),a0,z))
   else:o.append(F(D.letters(nm,w*.8,h*.62,rgb('2b2f33')if q['ti']not in(6,7,12,15,5)else rgb('f3ead2'))+np.array([w/2,-.05,h/2,0,0,0]),a0,z))
   dep=1.25 if q['z']!='lanes'else .85
   if R.random()<aw and free(q['a']+q['d']*(a0+a1)/2+q['n']*(dep+.3)):
    c1=str(R.choice(SIGNC));c2=c1 if R.random()<.45 else'efe9da';e=max(2,int(w/.55));s=[]
    for j in range(e):
     x0,x1=w*j/e,w*(j+1)/e;cc=rgb(c1 if j%2 else c2);f=[(x0,-dep,2.45),(x1,-dep,2.45),(x1,-.02,3.15),(x0,-.02,3.15)];s+=[quad(*f,cc),quad(*f[::-1],cc),quad((x0,-dep,2.2),(x1,-dep,2.2),(x1,-dep,2.45),(x0,-dep,2.45),cc),quad((x0,-dep+.01,2.45),(x1,-dep+.01,2.45),(x1,-dep+.01,2.2),(x0,-dep+.01,2.2),cc)]
    o.append(F(np.concatenate(s),a0,q['fr']))
 elif q['s']==10 and L>9:
  w=4.4;a=L/2-w/2
  if free(q['a']+q['d']*L/2+q['n']*2.2):o.append(F(np.concatenate([box(0,w,-1.9,0,3.1,3.34,rgb('4b4238',1),base=True)]+[D.tube((i,-1.7,3.3),(i,0,4.1),.025,D.STEEL)for i in(.3,w-.3)]),a,q['fr']))
 top=q['hi']-q['fr']
 if q['s']in(8,9)and top>gh+3.5:
  for i in range(m+1):
   if R.random()>up*.75:continue
   a=min(L-.2,max(.2,i*k));n=int(R.integers(1,4));z=gh+.45
   for _ in range(n):
    nm=str(R.choice(TALLN));c=str(R.choice(SIGNC));tall=R.random()<.6;wd=.85 if tall else 1.15;h=min(.62*len(nm)+.3,5.)if tall else R.uniform(.9,1.4)
    if z+h>min(top-.6,16)or not free(q['a']+q['d']*a+q['n']*1.3):break
    s=[box(-.09,.09,-.25-wd,-.25,0,h,rgb(c,1),base=True),box(-.03,.03,-.25,0,.2,.26,D.STEEL,base=True),box(-.03,.03,-.25,0,h-.26,h-.2,D.STEEL,base=True)]
    # the board stands across the wall, so its two faces look up and down the street
    w=D.letters(nm,wd*.72,h-.3,txt(c),.95,tall)
    for sg in(1,-1):
     t=w.copy();t[:,:,0]=sg*(.1);t[:,:,1]=-.25-wd/2+(sg*w[:,:,0]);t[:,:,2]=w[:,:,2]+h/2;s.append(t)
    o.append(F(np.concatenate(s),a,q['fr']+z));z+=h+.12
 return o
