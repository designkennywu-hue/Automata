"""Central and the market, B69, B70 and Shibuya at one scale."""
import maps69 as m
from maps69 import *
from split70 import *
from last69 import merge
out70=shots.parent/'B70';out70.mkdir(exist_ok=True)
C=(.57,-.89);W=B(*census.rect(*C,1))
def tidy(R1,E,courts):
 """Remove streets left hanging by the change. Report what is still loose."""
 ends={k:v for k,v in E.items()};ends.update({key(p):'court'for p in courts})
 cut=[]
 for i in range(8):
  G=census.graph(surf(R1));bad=[u for u in G if G.degree(u)==1 and u not in ends and frame.contains(census.pt(u))]
  gone=0
  for u in bad:
   p=census.pt(u)
   for c in('lane','local'):
    for g in list(R1[c]):
     if min(P(g.coords[0]).distance(p),P(g.coords[-1]).distance(p))<3e-6:R1[c].remove(g);cut.append(g);gone+=1
  if not gone:break
 G=census.graph(surf(R1));comp=sorted(map(len,nx.connected_components(G)),reverse=True)
 E1={u:ends[u]for u in G if G.degree(u)==1 and u in ends}
 loose=[u for u in G if G.degree(u)==1 and u not in ends and frame.contains(census.pt(u))]
 return R1,E1,dict(removed=len(cut),removedKm=round(sum(g.length for g in cut),2),parts=comp[:5],loose=len(loose))
def plots(R1):
 q=dict(r);w=W.buffer(.15);q['built']=r['built'].intersection(w).difference(join([polygon(t)for n,t in squares]))
 return frontages(q,R1)[2]
def main(seed=70):
 R1,k,zone,rec1=redraw(R,E,rec,r,W,seed)
 splitroads(R1,[])
 R1,E1,note=tidy(R1,E,k.courts)
 merge(R1,{},rec1);R1,E1,_=tidy(R1,E1,k.courts)
 p=cache/'trial70-ref'
 if not p.exists():p.write_bytes(pickle.dumps((census.sample(R,C),census.sample(OS['Shibuya'],osm=True))))
 old0,ref=pickle.loads(p.read_bytes());new=census.sample(R1,C)
 for n,v in [('B69',old0),('B70',new),('Shibuya',ref)]:print(n,{a:v[a]for a in['total','length','endPct','ends','T','X','larger','blocks','blockM2','gateM']})
 print(note,'new',len(k.new),'courts',len(k.courts),'edge streets',len(k.edges))
 (cache/f'trial70-{seed}').write_bytes(pickle.dumps((R1,E1,rec1,zone,plots(R1),new)))
 return R1,E1
def sheet(seed=70):
 R1,E1,rec1,zone,titles,new=pickle.loads((cache/f'trial70-{seed}').read_bytes());old0,ref=pickle.loads((cache/'trial70-ref').read_bytes())
 w=3660;h=1530;d=1140
 s=header(w,'B70    /    01     +     TRIAL','Central and the market','Three 2 × 2 km squares at one scale, north up. Main roads are unchanged. Only the small streets are new.')
 for j,(t,v,o)in enumerate([('Before / B69',R,False),('New / B70',R1,False),('Real / Shibuya',OS['Shibuya'],True)]):
  x=54+j*1204;f=Frame(x,262,d,d,0 if o else C[0],0 if o else C[1],2)
  a=[old0,new,ref][j]
  s+=label(x,238,t,32,ink,1)+label(x+d,238,f"{a['total']:.1f} km / km²",26,teal,1,'end')
  if o:z=real(f,v)
  else:
   m.R=R1 if j else R;m.E=E1 if j else E
   m.r=dict(r,titles=titles)if j else r
   globals()['R_']=v;z=m.land(f,False,True)+m.transit69(f,m.R)
  s+=f.border(z)+ruler69(f)
 s+=legend62(54,1452,k69,400,24)
 render(out70/f'trial-{seed}.png',w,h,s)
if __name__=='__main__':
 j=int(sys.argv[1])if len(sys.argv)>1 else 70
 import time;t=time.time();main(j);print('streets',round(time.time()-t,1));sheet(j);print('sheet',round(time.time()-t,1))
