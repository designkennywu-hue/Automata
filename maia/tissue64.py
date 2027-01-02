from cadastral64 import *
from shapely.ops import substring
import itertools
district=load()
med=[np.median(sh.area(v[ids==j])*1e6)if (ids==j).any()else 0 for j in range(len(ds))]
height=[94,19,28,22,18,13,21,25,17,41,14,18,16,20,13,11,13,14,23,21]+[9]*46+[7]*46+[12]
faces=sh.STRtree(district)
def split():
 rail=sh.union_all(p.rail);motor=sh.union_all(p.net['motor']);tree=sh.STRtree(p.farm)
 data=[];touch=[]
 rows=[]
 def push(i,j,g,kind):
  if g.length<.00001:return
  u=pt(g.interpolate(.5,normalized=True));st=p.stree.query(g,predicate='intersects')
  near=p.stree.nearest(P(u))
  size=med[i];h=height[i];side=p.names[j]if j>=0 else kind
  score=abs(h-height[j])/10+abs(np.log2(size/med[j]))*2 if j>=0 else h/10+np.log2(1+size/300)
  design={'river':'step a quay walk up to the last doors','rail':'leave a parallel footway outside the rail fence','motorway':'plant a bank and keep gates on the town side','wood':'leave a mown fire break beside the last yards','field':'turn gardens onto a drainage strip','open':'open the plot backs onto a common strip','court':'step down across a shared back court','block':'turn a corner frontage onto the smaller plots','wall':'carry the parapet walk over the gate'}[kind]
  if j>=0 and kind=='block' and med[i]<med[j]:design='turn the larger frontage into the smaller street rhythm'
  data.append(dict(pair=[i,j],type=kind,xy=u,line=geo(g),m=round(g.length*1000,2),nearest=int(near),crossing=len(st),score=round(score,3),rule=f"{p.names[i]} to {side}    /    {design}. Nearest street {near}."))
 for i,d in enumerate(district):
  if d.is_empty:continue
  outer=d.boundary
  for j in faces.query(d,predicate='intersects'):
   if i==j:continue
   g=sh.line_merge(outer.intersection(district[j].boundary))
   if g.length<1e-7:continue
   if j>i:
    for t in sh.get_parts(g):push(i,int(j),t,'court'if g.length<.14 or abs(height[i]-height[j])>17 else 'block')
   outer=outer.difference(g)
  for g in sh.get_parts(sh.line_merge(outer)):
   if g.length<.00001:continue
   n=max(1,int(np.ceil(g.length/.018)));dd=np.linspace(0,g.length,n+1)
   u=sh.line_interpolate_point(g,(dd[1:]+dd[:-1])/2)
   mode=np.select([sh.distance(u,p.water)<.045,sh.distance(u,rail)<.052,sh.distance(u,motor)<.056,sh.distance(u,p.wood)<.023,sh.distance(u,p.farm[tree.nearest(u)])<.05],['river','rail','motorway','wood','field'],'open')
   # Pair the two shores of an internal gap by the nearest other unit.
   a,b=faces.query(u,predicate='dwithin',distance=.10);take=b!=i;a=a[take];b=b[take]
   other=np.full(n,-1,int)
   if len(a):
    dist=sh.distance(u[a],district[b]);o=np.argsort(-dist);other[a[o]]=b[o]
   if i==112:mode[:] = 'wall';other[:]=-1
   for j in range(n):
    if mode[j]in ['field','wood'] and other[j]>=0 and u[j].distance(district[other[j]])>.046:other[j]=-1
    if other[j]>=0 and mode[j]=='open':mode[j]='court'
   k=0
   for (j,kind),idx in itertools.groupby(zip(other,mode)):
    h=k+sum(1 for _ in idx);push(i,int(j),substring(g,dd[k],dd[h]),kind);k=h
 print(len(data),Counter(q['type'] for q in data))
 write(out/'segments.json',data)
 return data
def pickten(data):
 # Highest local contrast per required class, plus maximum remaining scored transitions.
 def valid(q):return q['m']>48
 rows=sorted([q for q in data if valid(q)],key=lambda r:-r['score'])
 tests=[lambda q:q['pair']==[0,1],lambda q:q['pair']==[13,29]]+[lambda q,k=k:q['type']==k and (k!='field' or (max(abs(x)for x in q['xy'])>2.8 and q['m']>600 and q['pair'][0]>=20 and sum(ids[vt.query(P(q["xy"]).buffer(.12))]==q["pair"][0])>=12)) for k in ('river','rail','field','wall')]
 chosen=[next(q for q in rows if test(q))for test in tests]
 for q in rows:
  if len(chosen)==10:break
  if q['pair'][1]<0 or any(set(q['pair'])==set(r['pair'])or math.dist(q['xy'],r['xy'])<.25 for r in chosen):continue
  chosen.append(q)
 print([(p.names[q['pair'][0]],p.names[q['pair'][1]]if q['pair'][1]>=0 else '-',q['type'],q['m'],np.round(q['xy'],2).tolist())for q in chosen]);write(out/'ten.json',chosen)
if __name__=='__main__':pickten(split())
