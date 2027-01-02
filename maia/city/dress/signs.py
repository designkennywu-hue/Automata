"""Names in real letters: boards over shops, blades across the wall, letters fixed to stone, painted walls. Letters are kit pieces (letter-a ...) when the kit has them, flat shapes when not."""
import numpy as np,shapely as sh
from shapely.geometry import LineString as LS
from functools import lru_cache
import names as NM
from book import yaw
O_=[(1,0),(0,1),(0,5),(1,6),(3,6),(4,5),(4,1),(3,0),(1,0)]
G={'A':[[(0,0),(2,6),(4,0)],[(.7,2),(3.3,2)]],'B':[[(0,0),(0,6),(2.6,6),(3.6,5.2),(3.6,4),(2.6,3.2),(0,3.2)],[(2.6,3.2),(4,2.3),(4,.9),(2.8,0),(0,0)]],'C':[[(4,5),(3,6),(1,6),(0,5),(0,1),(1,0),(3,0),(4,1)]],'D':[[(0,0),(0,6),(2.4,6),(4,4.6),(4,1.4),(2.4,0),(0,0)]],'E':[[(4,6),(0,6),(0,0),(4,0)],[(0,3.1),(3.2,3.1)]],'F':[[(4,6),(0,6),(0,0)],[(0,3.1),(3.2,3.1)]],'G':[[(4,5),(3,6),(1,6),(0,5),(0,1),(1,0),(3,0),(4,1),(4,2.8),(2.4,2.8)]],'H':[[(0,0),(0,6)],[(4,0),(4,6)],[(0,3),(4,3)]],'I':[[(0,0),(0,6)]],'J':[[(3.2,6),(3.2,1),(2.4,0),(1,0),(0,1)]],'K':[[(0,0),(0,6)],[(4,6),(0,2.4)],[(1.5,3.7),(4,0)]],'L':[[(0,6),(0,0),(3.6,0)]],'M':[[(0,0),(0,6),(2.3,2.4),(4.6,6),(4.6,0)]],'N':[[(0,0),(0,6),(4,0),(4,6)]],'O':[O_],'P':[[(0,0),(0,6),(2.8,6),(4,5),(4,3.6),(2.8,2.7),(0,2.7)]],'Q':[O_,[(2.5,1.6),(4.2,-.4)]],'R':[[(0,0),(0,6),(2.8,6),(4,5),(4,3.8),(2.8,2.9),(0,2.9)],[(2.2,2.9),(4,0)]],'S':[[(4,5),(3,6),(1,6),(0,5),(0,4),(1,3.1),(3,2.9),(4,2),(4,1),(3,0),(1,0),(0,1)]],'T':[[(0,6),(4,6)],[(2,6),(2,0)]],'U':[[(0,6),(0,1),(1,0),(3,0),(4,1),(4,6)]],'V':[[(0,6),(2,0),(4,6)]],'W':[[(0,6),(1.3,0),(2.6,4.4),(3.9,0),(5.2,6)]],'X':[[(0,0),(4,6)],[(0,6),(4,0)]],'Y':[[(0,6),(2,3),(4,6)],[(2,3),(2,0)]],'Z':[[(0,6),(4,6),(0,0),(4,0)]],'&':[[(4,0),(.8,4.4),(1,5.6),(2,6),(2.9,5.3),(2.6,4.2),(.4,2.4),(.1,1),(1,0),(2.4,0),(4,2)]],
'0':[O_],'1':[[(0,4.8),(1.4,6),(1.4,0)]],'2':[[(0,5),(1,6),(3,6),(4,5),(4,3.8),(0,0),(4,0)]],'3':[[(0,5.2),(1,6),(3,6),(4,5),(4,4),(3,3.1),(1.5,3.1)],[(3,3.1),(4,2.2),(4,1),(3,0),(1,0),(0,.8)]],'4':[[(3,0),(3,6),(0,1.8),(4.2,1.8)]],'5':[[(3.8,6),(.3,6),(0,3.3),(2.8,3.5),(4,2.5),(4,1),(3,0),(1,0),(0,.8)]],'6':[[(3.6,5.6),(2.6,6),(1,5.6),(0,4),(0,1),(1,0),(3,0),(4,1),(4,2.4),(3,3.3),(1,3.3),(0,2.4)]],'7':[[(0,6),(4,6),(1.4,0)]],'8':[[(1,3.2),(0,4),(0,5.2),(1,6),(3,6),(4,5.2),(4,4),(3,3.2),(1,3.2),(0,2.3),(0,.9),(1,0),(3,0),(4,.9),(4,2.3),(3,3.2)]],'9':[[(.4,.4),(1.4,0),(3,.4),(4,2),(4,5),(3,6),(1,6),(0,5),(0,3.6),(1,2.7),(3,2.7),(4,3.6)]],"'":[[(0,6),(0,4.8)]],'-':[[(0,3),(2.4,3)]],'.':[[(0,0),(0,.2)]]}
WID={k:max(q[0]for l in v for q in l)for k,v in G.items()};PIECE=lambda ch:'letter-'+({'&':'and',"'":'tick','-':'dash','.':'dot'}.get(ch,ch.lower()))
@lru_cache(None)
def glyph(ch,w=1.):
 g=sh.union_all([LS(l).buffer(w/2,cap_style='square',join_style='mitre',mitre_limit=1.6)for l in G[ch]]).simplify(.02);t=sh.get_parts(sh.constrained_delaunay_triangles(g));c=sh.get_coordinates(t).reshape(-1,4,2)[:,:3];p,q=c[:,1]-c[:,0],c[:,2]-c[:,0];a=p[:,0]*q[:,1]-p[:,1]*q[:,0];c[a<0]=c[a<0][:,::-1];return g,c
@lru_cache(None)
def setting(s,down=False):
 """Where each letter of a word stands, in letter units: [(letter, middle x, foot y)], width, height."""
 x=y=0.;o=[]
 for ch in s:
  if ch==' ':x+=3.2;y-=4.;continue
  if ch not in G:continue
  if down:o.append((ch,0.,y-6));y-=8.
  else:o.append((ch,x+WID[ch]/2,0.));x+=WID[ch]+2.1
 if down:return o,5.2,-y-2
 return[(c,a-(x-2.1)/2,b)for c,a,b in o],max(1,x-2.1)+1,6.
def word(out,s,p,d,n,z,wide,high,tint,down=False,off=0.):
 """Write s centred at plan point p, its middle at height z, facing n. d runs to the reader's right."""
 o,w,h=setting(s.upper(),down)
 if not o:return
 k=min(wide/w,high/h);a=yaw(n);cap=6*k;K=out.K;y0=z-(h*k/2 if not down else -h*k/2)
 q=np.array([(x*k,y*k)for _,x,y in o]);P=np.asarray(p)+np.outer(q[:,0],d)+np.asarray(n)*off
 if PIECE('A')in K.P:
  for i,(c,_,_)in enumerate(o):out.put(PIECE(c),P[i,0],P[i,1],y0+q[i,1],a,cap,cap,1.,tint)
 else:
  K.missing['letter-*']+=1;T=[]
  for i,(c,_,_)in enumerate(o):
   t=glyph(c)[1];v=np.empty(t.shape[:2]+(3,));u=(t[...,0]-WID[c]/2)*k;v[...,0]=P[i,0]+d[0]*u;v[...,2]=-(P[i,1]+d[1]*u);v[...,1]=y0+q[i,1]+t[...,1]*k;T.append(v)
  out.tris(np.concatenate(T),'paint',tint)
SIGNC=['1d3a5f','7c1f22','17402f','23272b','c8452f','d9a22e','f1ede2','2f6c8f','5a2f57','0f6f6a','e7e3d6','b5532a','31363a','efc63f','3c5a2e','8a3d5c','26486b','d8d3c4','4a2b20','9db3a6'];PALE={'d9a22e','f1ede2','e7e3d6','efc63f','d8d3c4','9db3a6'}
ink=lambda c:'20242a'if c in PALE else'f6f1e3'
def pick_shop(R,street,avoid=()):
 """A trade and a name for one shop."""
 for _ in range(4):
  k=str(R.choice(NM.STREET.get(street,NM.STREET['local'])))
  if k not in avoid:break
 return k,str(R.choice(NM.K[k]))
def face(K,n):b=K.box(n);return b[0],b[3],b[1],b[4],b[5]
def board(out,R,p,d,n,z,w,h,name,col,kind,off):
 """Name over one shop, middle of its foot at (p,z). kind: board, letters, lit."""
 K=out.K;bs=K.role('board')
 if kind=='letters'or not bs:word(out,name,p,d,n,z+h/2,w*.82,h*.62,col if col not in PALE else'31363a',off=off+.03);return
 b=bs[int(R.integers(len(bs)))];x0,x1,y0,y1,f=face(K,b);q=K.nums(b,'face');off=K.off(b,off);sx=w/max(.1,x1-x0);sy=h/max(.1,y1-y0);out.put(b,*(np.asarray(p)+np.asarray(n)*off),z-y0*sy,yaw(n),sx,sy,1.,col,int(R.integers(4096)));word(out,name,p,d,n,z+h/2,w*.78,h*.5,ink(col),off=off+(q[4]if q else f)+.012)
def blade(out,R,p,d,n,z,h,wd,text,col,tall,off):
 """An upright sign that stands out from the wall, read from both directions along the street."""
 K=out.K;bs=K.role('blade')
 if bs:
  # a tall text wants a tall frame
  bs=sorted(bs,key=lambda q:(K.box(q)[4]-K.box(q)[1])/max(.1,K.box(q)[5]-K.box(q)[2]));b=bs[-1 if tall else 0];x0,y0,z0,x1,y1,z1=K.box(b);S_=K.nums(b,'side');off=K.off(b,off)
  if S_:wd=min(wd,1.15*(z1-max(0,z0)));h=min(h,1.2*(y1-y0))if not tall else h
  sy=h/max(.1,y1-y0);sz=1. if S_ else wd/max(.1,z1-max(0,z0));out.put(b,*(np.asarray(p)+np.asarray(n)*off),z-y0*sy,yaw(n),1.,sy,sz,col,int(R.integers(4096)));t=max(x1,-x0)+.012;m=off+(max(0,z0)+z1)/2*sz
  if S_:t=S_[4]+.012;m=off+(S_[0]+S_[2])/2*sz;wd=(S_[2]-S_[0])*sz;h=(S_[3]-S_[1])*sy;z=z+(S_[1]-y0)*sy
 else:t=.1;m=off+.2+wd/2
 for s in(1,-1):q=np.asarray(p)+np.asarray(n)*m+np.asarray(d)*s*t;word(out,text,q,np.asarray(n)*-s,np.asarray(d)*s,z+h/2,wd*.62,h*.84,ink(col),tall)
def painted(out,R,p,d,n,z,w,h,name,col,off):
 """A big faded name on a blank wall."""
 word(out,name,p,d,n,z,w,h,col,off=off+.02)
def kitfile(path):
 """Write letters.kit.mjs: every letter as a raised kit piece, one metre tall."""
 import json
 D={}
 for c in G:
  g,t=glyph(c);u=lambda a:[[round(float(x-WID[c]/2)/6,4),round(float(y)/6,4)]for x,y in a];D[PIECE(c)]=dict(f=[u(v)for v in t],r=[u(r.coords)for q in sh.get_parts(g)for r in[sh.geometry.polygon.orient(q).exterior,*sh.geometry.polygon.orient(q).interiors]])
 open(path,'w').write('// Letters for shop and building names, one metre tall. Written by maia/city/dress/signs.py (kitfile); do not edit by hand.\nconst D='+json.dumps(D,separators=(',',':'))+''';
export default K=>{const m=K.id('paint_t'),T=.06,N=[0,0,1];for(const n in D){const face=(s,z)=>{for(const t of D[n].f)s.tri([t[0][0],t[0][1],z],[t[1][0],t[1][1],z],[t[2][0],t[2][1],z],m,N)};
 K.piece(n,{tint:true,tags:['letter','sign','wall'],lods:[[()=>{const s=new K.Shape();face(s,T);for(const r of D[n].r)for(let i=0;i+1<r.length;i++){const a=r[i],b=r[i+1];s.quad([a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],T],[a[0],a[1],T],m,[b[1]-a[1],a[0]-b[0],0])}return s},22],[()=>{const s=new K.Shape();face(s,T);return s},130]]})}};
''')
if __name__=='__main__':
 import os;p=os.path.dirname(os.path.abspath(__file__))+'/letters.kit.mjs';kitfile(p);print(NM.COUNT,'names',len(G),'letters',os.path.getsize(p))
