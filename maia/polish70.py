"""Complete the pockets behind the works and the old yard and test the joints."""
from comb70 import *
def mend():
 v,e,n=load70('city')
 def at(p,arr=None):return min(arr if arr!=None else [h for k,h in surf(v)],key=lambda g:g.distance(P(p)))
 def remove(g):
  for c in ('local','lane'):
   if g in v[c]:v[c].remove(g);return
 def route(t,points,k='local',last=None):
  a=seq(points)
  for j in ([0]if last else [0,-1]):
   a[j]=pair(near([h for c,h in surf(v)],P(a[j])))
  g=L(a)
  if g.intersects(prohibit)or g.intersects(W)or g.length<.018:
   print('blocked',t,[(x,round(g.intersection(y).length*1e3))for x,y in dict(water=water,tracks=tracks,park=park,freeway=freeway,grounds=join(grounds),**sites).items()if g.intersects(y)]);return
  if last:e[key(P(a[-1]))]=last
  v[k].append(g);n.append((t,k,g))
 # At each surviving group of three, retain the two approaches serving
 # different courts. The third is an unnecessary second service entrance.
 for t in combs(v):
  p=P(t['mouths'][1]);matches=[g for g in v['lane']if g.distance(p)<.00001 and any(key(P(g.coords[j]))in e for j in [0,-1])]
  side=[g for g in matches if not g.intersects(W) and g.intersection(r['sub']).length<.0001]
  if side:remove(min(side,key=lambda g:g.length))
 # Keep the old suburban links and continue the last few metres to the new street.
 for start,tip,j in [((.195,-2.847),(.146,-2.725),0),((-2.738,1.226),(-2.708,1.103),-1)]:
  q=at(start,R['local']+R['lane'])
  if any(h.hausdorff_distance(q)<.001 for k,h in surf(v)):continue
  a=list(q.coords);p=near([h for c,h in surf(v)],P(tip))
  a=a+[p.coords[0]]if j==-1 else [p.coords[0]]+a
  v['local'].append(L(a))
 # The long narrow southern tongue at Lime Wharf is a barge hardstanding.
 # Remove the doubled return. A shared street meets the quays at both ends.
 route('Glass cargo','3.091,.316 3.084,.231')
 route('Barge steps','3.279,.307 3.273,.173')
 # Long blocks behind the two faces of the works. Follow the freight right
 # of way with a road one plot deep and offset doors to the two banks.
 # Divide the loading pocket inside the rail fork. The road doubles back
 # to the sheds before the railway cutting.
 route('Kiln court','2.655,-1.483 2.61,-1.427 2.693,-1.384 2.785,-1.362 2.862,-1.416')
 route('Kiln loading','2.694,-1.383 2.704,-1.489','lane')
 route('West store','-3.447,-1.398 -3.505,-1.448 -3.576,-1.429 -3.625,-1.4','lane','timber shed')
 route('West loading','-3.299,-1.5 -3.339,-1.549 -3.382,-1.584','lane','metal store')
 route('Common mews','-.341,-2.709 -.243,-2.658 -.122,-2.64 -.055,-2.684')
 # Distinguish the hill and nursery pockets by long garden access.
 # The car access to the working face predates settlement. Drop any new
 # alley inside the pit, leaving the older entries to the works untouched.
 old=sh.STRtree(R['local']+R['lane'])
 for c,g in surf(v):
  if c in ('local','lane') and g.intersection(pit).length>.00005 and not present(g,old):remove(g)
 from seam70 import retain
 v,e,n=retain(v,e,n)
 save70('repair',(v,e,n))
if __name__=='__main__':mend()
