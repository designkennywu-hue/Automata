"""Cuts the blocks into plots, chooses a house and a garden for each, and builds them."""
import numpy as np,shapely as sh
from shapely.geometry import Polygon as PG,Point as Pt,LineString as LS,box
from shapely.ops import unary_union
import house as HO,types_ as TY,fronts as F
from house import N
polys=F.polys
# ------------------------------------------------ the moods of the streets
CLAP='b9cbd2 e8dcb8 a9bda0 f4f2ea 7f93a8 d8a08a c9c2b0 8fa08c e6d3c0 9fb3b8 d9c7a0 6f8492 efe7d6 a98f7c'.split();REND='ecdfc8 e2cfae d9bfa0 f2ece0 cfc3ae dcd3c4 e8c9a8 c9bba6 d8cdb8 e9dccb b9ad9c e0c4b0'.split();BRICK='8c5546 9c6a54 a5785a 7a4a3e b89a78 94604c'.split();SHIN='8a7a66 6f7468 9a8a74 5f6b70 a59682 7a5f4c'.split();BOLD='c8643c 3f6b73 d9a84a 7a3b4a 4f7a5c e0b8a8 6a7fa8'.split()
GREY='6b6460 5d5a58 77706a 544f4d 84796c 6a6a70 7b6f60'.split();BROWN='7a5a48 8a6a52 6b5040 9a7a60 5d4a42 8f6a50'.split();RED='8a4a38 9b5a40 a8654a 7a3c32'.split();SLATE='4d5358 5b6066 3f464c 6a6e70'.split();GREEN='4f5f54 5f6b5c'.split()
MOODS=dict(
 palm=dict(types='spanish:5 modern:3 longranch:2.5 ranch:3 shedroof:1 bungalow:1 square:.6 twofront:1.2',wall=REND+['f1d9c6','bcd3cf','f0e0a8'],mats='render_t:6 clap_t:1',roof=BROWN+RED,pitch=(.3,.45),front='palm',hedge=.12,fence='board_fence:3 wall_brick:2 wall_stone:1',low='none:7 wall:2 hedge:1',pool=.42,species=[['suburbs-fanA','suburbs-fanB','suburbs-fanC'],['suburbs-dateA','suburbs-dateB']],gap=13.,trees=.9),
 oak=dict(types='ranch:4 split:3 square:2.5 farmhouse:1.5 longranch:2 shedroof:2 twofront:1 tudor:1 bungalow:1',wall=CLAP+SHIN,mats='clap_t:5 brick_t:2 roofTile_t:1 render_t:1',roof=GREY+BROWN,pitch=(.4,.62),front='oak',hedge=.2,fence='board_fence:4 picket:1 chain:.6 hedge:1',low='none:8 hedge:1 picket:1',pool=.16,species=[['treeOak'],['treePlane','treeZelkova'],['treeOak','treeZelkova']],gap=17.,trees=.9),
 hedge=dict(types='tudor:4 square:4 spanish:1 farmhouse:1.5 duplex:1 split:1 ranch:1.5 modern:1',wall=REND+['f4f2ea','e8dcb8'],mats='brick_t:4 render_t:4 clap_t:1',roof=SLATE+RED+BROWN,pitch=(.6,.9),front='hedge',hedge=.85,fence='hedge:6 wall_brick:2 board_fence:1',low='hedge:7 wall:2 none:1',pool=.2,species=[['treeCherryGreen'],['conifer','pine'],['treeZelkova'],['treeDogwood','treeOak']],gap=15.,trees=.6),
 estate=dict(types='twofront:7 framed:1 split:1.4 ranch:2 duplex:1.5 modern:1 square:1 spanish:1.4',wall=REND,mats='render_t:6 clap_t:1.5',roof=BROWN+GREY+RED,pitch=(.38,.55),front='new',hedge=.05,fence='board_fence:6 wall_brick:.8',low='none:1',pool=.22,species=[['suburbs-sapling'],['suburbs-sapling'],['treeDogwood','treeBirch'],['treePlane']],gap=13.,trees=.9),
 cottage=dict(types='bungalow:6 farmhouse:2.5 tudor:1.4 tiny:2 square:1.3 ranch:1 duplex:.5',wall=CLAP+BOLD,mats='clap_t:6 roofTile_t:2 render_t:1',roof=GREY+GREEN+RED,pitch=(.5,.8),front='cottage',hedge=.3,fence='picket:4 board_fence:3 hedge:1 wall_brick:.6',low='picket:5 hedge:2 none:3 wall:.7',pool=.06,species=[['treeCrape','treeDogwood'],['treeCherry'],['treeDogwood','treeOlive'],['treeCherryGreen']],gap=13.,trees=.75),
 farm=dict(types='stonehouse:5 plaster:4 rowhouses:2.2 barnhouse:1.2 farmhouse:1.6 tudor:.8 tiny:1',wall=CLAP+REND,mats='clap_t:2 render_t:2',roof=SLATE+RED+BROWN,pitch=(.7,1.),front='village',hedge=.5,fence='wall_stone:4 hedge:3 picket:2 board_fence:1',low='stone:5 hedge:2 picket:2 none:2',pool=.02,species=[['treeOak'],['pine','conifer'],['treeCherry','treeOlive'],['treeBirch']],gap=20.,trees=.45))
QUART=dict(palm={113,130,131,133,111,90,95,96,99,102,76,59},oak={77,79,85,88,92,98,101,67,40},hedge={211,216,220,221,223,224,225,226,227,229,230,232,233,234,235},estate={5,6,9,13,19,22,23,24,25,26,27,28,29,30,32},cottage={163,174,175,140,144,166,169,155,188,196,199,201,138,136})
MIXIN=dict(palm=['oak','cottage','palm','estate'],oak=['cottage','hedge','palm'],hedge=['oak','cottage','hedge'],estate=['palm','oak','estate','estate'],cottage=['oak','palm','hedge'],farm=['farm'])
HOME={i:k for k,v in QUART.items()for i in v}
ACC='2f5a46 3d5a73 7a3b30 31363a 5b6f52 8a6a3c 1f3b4d a8432f 54402f d9a84a 6a8a94 4a3a55'.split()
def mood(i,l,st):
 """Every street has one mood, mostly that of its quarter."""
 if st=='village':return'farm'
 c=l.centroid;R=np.random.default_rng([int(abs(c.x)*3),int(abs(c.y)*3),5]);k=HOME.get(i,'oak');return k if R.random()<.62 else str(R.choice(MIXIN[k]))
def wpick(R,t):
 a=[q.split(':')for q in t.split()];p=np.array([float(b)for _,b in a]);return a[int(R.choice(len(a),p=p/p.sum()))][0]
# ------------------------------------------------ plots
def spans(c,x,vs):
 """Left and right of a polygon ring c (local x, v) round x at heights vs."""
 a,b=c[:-1],c[1:];L=np.full(len(vs),np.nan);H=np.full(len(vs),np.nan)
 for i,v in enumerate(vs):
  m=(a[:,1]>v)!=(b[:,1]>v)
  if not m.any():continue
  q=np.sort(a[m,0]+(v-a[m,1])/(b[m,1]-a[m,1])*(b[m,0]-a[m,0]));k=np.searchsorted(q,x)
  if k%2==1:L[i],H[i]=q[k-1],q[k]
 return L,H
def cut(R):
 """All plots: dict(p polygon, b house record, piece, block)."""
 O=[];homes={}
 for b in R.buildings:
  if not b.get('low'):homes.setdefault(b['piece'],[]).append(b)
 for i,t in R.pieces.items():
  hs=homes.get(i,[])
  if not hs:continue
  ft=sh.STRtree(t['fences']or[PG()]);ht=sh.STRtree([Pt(b['xy'])for b in hs]);used=set();st=sh.STRtree([l for _,_,l in t['streets']]or[PG()])
  for k,g in enumerate(t['blocks']):
   ls=[]
   for j in ft.query(g,predicate='intersects'):
    for l in sh.get_parts(t['fences'][j]):
     c=sh.get_coordinates(l)
     if len(c)<2:continue
     for e,f in((0,1),(-1,-2)): # the lines stop short of each other and of the street: lengthen each to the next one
      d=c[e]-c[f];d=d/max(.01,np.hypot(*d));ray=LS([c[e]-d*.1,c[e]+d*9]);h=[ray.project(Pt(c[e]-d*.1))]and[g.exterior]+[t['fences'][int(o)]for o in ft.query(ray)if int(o)!=int(j)];x=[u for o in h for u in sh.get_coordinates(ray.intersection(o))];x=min([(u-c[e])@d for u in x]or[.0]);c[e]=c[e]+d*(x+.15)
     ls.append(LS(c).buffer(.04,cap_style='flat'))
   parts=polys(g.difference(unary_union(ls))if ls else g,12)
   for q in parts:
    q=max(polys(q.buffer(.04,join_style='mitre')),key=lambda z:z.area).simplify(.05);js=[int(j)for j in ht.query(q,predicate='contains')if int(j)not in used]
    if not js:continue
    used|=set(js);js.sort(key=lambda j:-hs[j]['area']);O.append(dict(p=q,bs=[hs[j]for j in js],piece=i,g=g,st=t['st']))
 return O
def frame(q):
 """Where the street lies, and how wide and deep the plot is behind it."""
 b=q['bs'][0];c=np.array(b['p'].minimum_rotated_rectangle.exterior.coords)[:-1]if b['p'].area>1 else np.zeros((4,2));d=np.array(b['f'])-b['xy'];e=[c[1]-c[0],c[2]-c[1]];e=[v/max(.01,np.hypot(*v))for v in e];n=max([e[0],-e[0],e[1],-e[1]],key=lambda v:v@d);V=-n;X=np.array([V[1],-V[0]]);ring=np.array(sh.geometry.polygon.orient(q['p']).exterior.coords);L=np.c_[(ring-b['xy'])@X,(ring-b['xy'])@V];lo,hi=L[:,1].min(),L[:,1].max();vs=np.arange(lo+.05,hi,.5);a,z=spans(L,0.,vs);ok=~np.isnan(a)
 if not ok.any():return None
 mid=int(np.argmin(abs(vs)));i0=mid
 if not ok[mid]:return None
 i1=mid
 while i0>0 and ok[i0-1]:i0-=1
 while i1<len(vs)-1 and ok[i1+1]:i1+=1
 return dict(X=X,V=V,o=b['xy'],vs=vs[i0:i1+1],a=a[i0:i1+1],z=z[i0:i1+1],v0=vs[i0],T=vs[i1]-vs[i0])
def room(f,sb,D):
 m=(f['vs']>=f['v0']+sb)&(f['vs']<=f['v0']+sb+D)
 return(float(f['a'][m].max()),float(f['z'][m].min()))if m.any()else(0,0)
def plan(R,say=print):
 """Main process: what stands on each plot. Neighbours never share a type or a colour."""
 Q=cut(R);AFTER_CUT(Q);out=[];cells={};gone=0
 RL=[(l,i,t['st'])for i,t in R.pieces.items()for _,_,l in t['streets']]+[(r['line'],None,None)for r in R.roads if r['name'][0]not in'sl'or not r['name'][1:2].isdigit()];T=sh.STRtree([l for l,_,_ in RL])
 for n,q in enumerate(Q):
  f=frame(q);q['n']=n
  if f is None or any(q['p'].intersects(h)for h in KEEP):gone+=1;continue
  Rn=np.random.default_rng([int(abs(f['o'][0])*7),int(abs(f['o'][1])*7),3]);face=f['o']+f['V']*(f['v0']-5);j=int(T.nearest(Pt(face)));l,i,st=RL[j];md=mood(q['piece'],l,q['st']);M=MOODS[md];v=md=='farm';tt=f['T'];sb=(min(6.5,tt*.2)if v else float(np.clip(tt*.24+Rn.uniform(-.7,1.),2.2,7.5)));sb=max(1.,sb if tt>15 else 1.4);D=min(13.5,tt-sb-(3.5 if tt>17 else 1.5))
  if D<5:gone+=1;continue
  a,z=room(f,sb,D*.8);W=z-a;k=1
  if W>29 and not v:k=int(W//16)
  for u in range(k):
   x0,x1=a+W*u/k,a+W*(u+1)/k;w=x1-x0-(2.2 if x1-x0>11 else 1.2)
   if w<4.4:gone+=1;continue
   c=f['o']+f['X']*(x0+x1)/2+f['V']*(f['v0']+sb);key=(int(c[0]//30),int(c[1]//30));nb=[o for dx in(-1,0,1)for dy in(-1,0,1)for o in cells.get((key[0]+dx,key[1]+dy),[])if np.hypot(*(o['O']-c))<34];best=None
   for _ in range(12):
    t=wpick(Rn,M['types'])
    if w<8.5 and not(v and w>7.4):t='tiny'
    elif tt<19 and t in('bungalow','farmhouse','barnhouse')and D<9.5:t='tiny'if w<10 else'square'
    mat=wpick(Rn,M['mats']);wl=M['wall']if mat in('clap_t','render_t')else BRICK if mat=='brick_t'else SHIN;cl=str(Rn.choice(wl));rc=str(Rn.choice(M['roof']));s=sum(3*(o['type']==t)+2*(o['wall']==cl)+1.*(o['roofc']==rc)+.5*(o['mat']==mat)for o in nb)
    if best is None or s<best[0]:best=(s,t,mat,cl,rc)
    if s<.6:break
   _,t,mat,cl,rc=best;P=dict(q=n,O=c,X=f['X'],W=min(w,20.),D=D,sb=sb,type=t,mat=mat,wall=cl,roofc=rc,mood=md,seed=int(Rn.integers(2**30)),back=tt-sb,x=(x0-(x0+x1)/2,x1-(x0+x1)/2),unit=(u,k),piece=q['piece'],b=q['bs'][0],T=tt,f=face);cells.setdefault(key,[]).append(P);out.append(P)
 say('plots',len(Q),'houses',len(out),'left empty',gone);return Q,out
KEEP=[];AFTER_CUT=lambda Q:None
# ------------------------------------------------ one plot, built in a helper process
def look(h,P):
 R=h.R;M=MOODS[P['mood']];h.wallcol=P['wall'];h.mat=P['mat'];h.roofc=P['roofc'];h.pitch=float(R.uniform(*M['pitch']));h.trim=str(R.choice(['f4f2ea','f4f2ea','efe6d2','fbfaf4','e2ddcf','4a4640','5b6a5c','6a4a3a'],p=[.3,.2,.16,.12,.08,.05,.05,.04]));h.acc=str(R.choice(ACC));h.shut=[None,'shut','shutBoard'][int(R.choice(3,p=[.55,.28,.17]))];h.post=str(R.choice(dict(cottage=['pier','pier','turned','square','column'],farm=['log','square','turned'],palm=['square','steel','square'],hedge=['column','square','column']).get(P['mood'],['square','turned','pier','column'])));h.doors=dict(palm=['d-panel','d-modern','d-craft','d-arch'],cottage=['d-craft','d-craft','d-panel','d-plank'],farm=['d-plank','d-craft'],hedge=['d-panel','d-arch','d-panel']).get(P['mood'],['d-panel','d-craft','d-panel']);h.fbox=dict(cottage=.35,farm=.35,hedge=.2).get(P['mood'],.04)
 w=dict(palm=['w-slide','w-sashB','w-arch'],estate=['w-slide','w-sashB','w-pair'],oak=['w-slide','w-sash','w-pair'],hedge=['w-sash','w-cott','w-tall'],cottage=['w-sash','w-cott','w-pair'],farm=['w-cott','w-stone','w-sash'])[P['mood']];a=int(R.integers(3));h.wins=[w[a],w[a],w[(a+1)%3]];h.arch=P['mood']=='palm';h.stonef=R.random()<.35
 u=R.random();h.wall2=str(R.choice(MOODS[P['mood']]['wall']))if u<.35 else HO.dark(h.wallcol,.82)if u<.6 else h.wallcol
 g=R.random()
 if h.mat=='brick_t':h.gmat,h.gcol='clap_t',str(R.choice(['f4f2ea','e8dcb8','c9c2b0']))
 elif g<.25:h.gmat,h.gcol='roofTile_t',str(R.choice(SHIN))
 elif g<.4 and h.mat!='clap_t':h.gmat,h.gcol='clap_t',h.trim
 h.chm,h.chc=[('brick_t',str(R.choice(BRICK))),('stone_t',str(R.choice(['b8ac98','a59a88','c9bda6']))),('render_t',h.wallcol)][int(R.choice(3,p=[.55,.3,.15]))];h.foot=str(R.choice(['9a948a','8a857c','a89c8a','7d5a4c']));h.footm='brick_t'if h.foot=='7d5a4c'else'concrete_t'
 if P['mood']=='estate'or R.random()<.06 and P['mood']!='farm':h.roofm='roofTile_t'
 if P['mood']=='cottage'and R.random()<.12:h.roofm='sheet_t'
def make(P,Q,tree,out,G):
 """Returns (footprint pieces in plan, lots, doors)."""
 R=np.random.default_rng(P['seed']);mx=1 if R.random()<.5 else-1;h=HO.House(out,P['O'],P['X'],G,R,mx);look(h,P);r=TY.TYPES[P['type']](h,P['W'],P['D'])
 if R.random()<.16:h.solar(int(R.integers(5,11)))
 import gardens as GA
 lots=GA.garden(h,P,Q,tree,r);h.done();L=lambda c:[tuple(h.P(x,v))for x,v in c];foot=[PG(L([(a,c),(b,c),(b,d),(a,d)]))for a,b,c,d in h.rects()+h.dk];dx,dv=r['door'];n=-h.V;p=h.P(dx,dv);return foot,lots,[(*p,*n,h.z,1.)]
