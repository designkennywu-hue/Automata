"""Block-scale crowns. No trunks or foliage. Positions in plan kilometres."""
from landscape74 import *
from groves74 import pieces,wood,clean
from math import pi
colours={'crown':60,'copse':61,'briar':62,'brush':63}
def sample(g,step,rng):
 rings=sh.get_rings(sh.get_parts(g))
 spans=sh.length(rings)
 counts=np.floor(spans/step+.3).astype(int)
 i=np.repeat(np.arange(len(rings)),counts)
 distance=(np.arange(len(i))-(np.cumsum(counts)-counts)[i]+rng.uniform(.22,.78,len(i)))/counts[i]
 return sh.get_coordinates(sh.line_interpolate_point(rings[i],distance,normalized=True))
def clumps(p,rng,dry,pr,edge,mesh):
 if not len(p):return 0
 q=sh.points(p)
 r=np.minimum(sh.distance(q,edge.geometries[edge.nearest(q)])*975,
              rng.uniform(2.4,6.6,len(p)) if dry else rng.uniform(4.4,7.6,len(p)))
 h=pr.query(p,b.level(p))
 # On high viaduct cutbacks keep only blocks that actually seat on soil.
 ok=np.isfinite(h)&(r>(1.45 if dry else 3.55))
 p=p[ok];r=r[ok];h=h[ok];n=len(p)
 if not n:return 0
 # Vary the height with each stand and again within its rim.
 wind=np.sin(p[:,0]*41)*np.cos(p[:,1]*63)
 height=(rng.uniform(1.15,2.75,n)+.23*wind if dry else rng.uniform(6.5,12.1,n)+wind*1.4)
 k=5 if dry else 6
 phase=rng.random((n,1))*2*pi
 angle=phase+np.arange(k)*2*pi/k+rng.uniform(-.17,.17,(n,k))
 vec=np.stack([np.cos(angle),np.sin(angle)],2)
 points=vec*r[:,None,None]*.001*rng.uniform(.83,1,(n,k,1))
 def ring(scale,z):
  return b.xyz(p[:,None]+points*scale,z)
 t=[]
 def join(x,y):
  t.extend([np.stack([x,np.roll(x,-1,1),np.roll(y,-1,1)],2),np.stack([x,np.roll(y,-1,1),y],2)])
 def end(x,y):t.append(np.stack([x,np.roll(x,-1,1),np.broadcast_to(y[:,None],x.shape)],2))
 if dry:
  mid=ring(.77,h[:,None]+height[:,None]*rng.uniform(.52,.84,(n,k)))
  join(ring(1.,h[:,None]-1.6),mid)
  end(mid,b.xyz(p,h+height))
 else:
  z=h[:,None];ht=height[:,None]
  broad=ring(1.,z+ht*rng.uniform(.28,.5,(n,k)))
  join(ring(.60,z-3.),broad)
  peak=ring(rng.uniform(.52,.8,(n,1,1)),z+ht*rng.uniform(.76,.97,(n,k)))
  join(broad,peak)
  end(peak,b.xyz(p+points[:,0]*.18,h+height))
 triangles=np.concatenate(t,axis=1).astype('f4')
 group=wind+rng.uniform(-1,1,n)>0
 for tag,ids in zip(('briar','brush')if dry else ('crown','copse'),(group,~group)):
  if ids.any():mesh[tag].append(triangles[ids].reshape(-1,3,3))
 return n
def edge_blocks(g,pr,name,mesh,trial):
 # In the first pass only construct the three small study pieces. Keep
 # the exact reserved road, walk, glade and sightline boundaries.
 if trial:
  p=[(4.30542,2.19686),(6.80445,1.78206),(-4.929,3.998)]
  g=clean(g.intersection(sh.union_all([Point(q).buffer(.60)for q in p])))
 dry=name=='scrub'
 rng=np.random.default_rng(171 if dry else 170)
 edge=sh.STRtree(sh.linestrings(b.sides(g)))
 if dry:
  # Patches of open grass remain between the thickets.
  chunks=[]
  for section in pieces(g):
   x,y,X,Y=section.bounds
   a=np.mgrid[x:X:.012,y:Y:.012].reshape(2,-1).T
   a+=rng.uniform(-.002,.014,a.shape)
   chunks.append(a[sh.contains_xy(section,*a.T)])
  q=np.concatenate(chunks)
  pos=q[rng.random(len(q))<.82+.14*np.sin(q[:,0]*86+q[:,1]*12)]
  return clumps(pos,rng,True,pr,edge,mesh)
 # Follow the outline in two broken rows. The second row and the
 # connected high canopy fill the bays in the outer row.
 total=0
 for offset,step,drop in [(.0066,.0095,.17),(.015,.013,.22)]:
  body=clean(g.buffer(-offset,quad_segs=2))
  p=sample(body,step,rng)
  p+=rng.uniform(-.0015,.0015,p.shape)
  p=p[sh.contains_xy(g,*p.T)&(rng.random(len(p))>drop+.12*np.sin(p[:,0]*77+p[:,1]*103))]
  total+=clumps(p,rng,False,pr,edge,mesh)
 deep=clean(g.buffer(-.009,quad_segs=2))
 mesh['wood'].append(wood(deep,pr,'wood'))
 return total
