"""Count adjacent one-sided rows from graph structure, even on open blocks."""
from join70 import *
def combs(v):
 G=census.graph(surf(v));roads=[g for c,g in surf(v) if c in ['avenue','collector'] or g.length>.175]
 tree=sh.STRtree(roads);groups=defaultdict(list)
 for k in G:
  if G.degree(k)!=1 or not dense.contains(census.pt(k)):continue
  nxt=list(G[k])[0];prev=k;length=G[k][nxt]['length']
  while length<.16 and G.degree(nxt)==2:
   prev,nxt=nxt,next(i for i in G[nxt]if i!=prev)
   length+=G[prev][nxt]['length']
  if length>.16 or G.degree(nxt)<3:continue
  p=census.pt(nxt);w=pair(census.pt(k))-pair(p);w/=max(np.linalg.norm(w),1e-9)
  for i in tree.query(p,predicate='dwithin',distance=.000004):
   g=roads[i];d=g.project(p)
   if d<.002 or d>g.length-.002:continue
   u=vec(g,d);side=float(w@np.array([-u[1],u[0]]))
   if abs(side)<.74:continue
   groups[int(i),side>0].append((d,w,p))
 found=[]
 for (i,side),group in groups.items():
  ordered=sorted(group,key=lambda t:t[0]);last=[]
  for j,(d,w,p)in enumerate(ordered):
   if last and (d-last[-1][0]>.130 or min(a@w for _,a,_ in last)<.85):
    if len(last)>=3:found.append(last)
    last=[]
   last.append((d,w,p))
  if len(last)>=3:found.append(last)
 return [dict(size=len(t),mouths=[np.round(pair(p),5).tolist()for d,w,p in t])for t in sorted(found,key=lambda t:-len(t))]
if __name__=='__main__':
 for name,v in [('B69',R),('trial',U),('B70',load70('trade')[0])]:
  groups=combs(v);print(name,len(groups),[(t['size'],t['mouths'][0])for t in groups[:12]])
