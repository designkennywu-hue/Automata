"""Measure direction families and dead-end shapes, with the same 1 km windows as blocks."""
from places70 import *
six=[18,3,7,12,14,8]
def shape70(v):
 g=census.graph(surf(v),True)
 az=[];wt=[];n=0;straight=0;hook=0
 for a,b in g.edges:
  if max(abs(k)for k in (*a,*b))>500000:continue
  dx,dy=np.array(b)-a;az.append(np.degrees(np.arctan2(dy,dx))%90);wt.append(np.hypot(dx,dy))
 for a in g:
  if g.degree(a)!=1 or max(abs(k)for k in a)>500000:continue
  q=[a];b=next(iter(g[a]))
  while g.degree(b)==2:
   q.append(b);b=next(h for h in g[b]if h!=q[-2])
  q.append(b);line=L(np.array(q)/1e6).simplify(.002)
  x=np.diff(sh.get_coordinates(line),axis=0);bear=np.degrees(np.arctan2(x[:,1],x[:,0]))
  angle=max(abs((np.diff(bear)+180)%360-180),default=0)
  n+=1;straight+=int(angle<20);hook+=int(55<angle<125)
 angle,frac=max(((d,np.average(abs((np.array(az)-d+45)%90-45)<10,weights=wt))for d in range(-45,45)),key=lambda p:p[1])
 return dict(bearing=angle,share=round(100*frac,1),ends=n,straight=straight,hooks=hook)
def study6():
 src=json.loads((out70/'sources.json').read_text());data=samples70();z={}
 for i in six:
  key=refs[i][0];q=src[key];result=shape70(data[key])
  z[names69[i]]=dict(place=q['name'],range=q['blockM2'],aspect=q['aspect'][1],endsPct=q['endPct'],**result)
  print(names69[i],z[names69[i]])
 (out70/'six.json').write_text(json.dumps(z,indent=2)+'\n')
if __name__=='__main__':study6()
