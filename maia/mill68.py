"""B68 second trial. Fixed boundary stakes for the two hay strips along the pass road."""
from plates68 import *
def first():return pickle.loads((cache/'ready68-first').read_bytes())
def mill():
 # West field stops at a shared hedge, east at a tail drain. The two
 # holdings above the crossing share their own line running to the upper hay field.
 low=bend('-2.044,2.621 -2.129,2.908 -2.152,3.076 -2.136,3.301')
 high=bend('-2.174,3.318 -2.061,3.558 -1.977,3.805')
 east=bend('-1.578,3.659 -1.622,3.5 -1.657,3.237')
 south=bend('-1.711,3.24 -1.727,3.028 -1.713,2.865 -1.655,2.712')
 return sh.Polygon([*low.coords,*high.coords,*east.coords,*south.coords,(-1.86,2.666)])
def trial2():
 old,q=first();r=old.copy();r['es']=r['es'].copy()
 r['es'][21]=mill().difference(join([old['wood'],water,quay,park,tracks,cut,scarp]))
 r['sub']=sealed(join(r['es']));r['built']=sealed(join([r['dense'],r['sub'],r['rural']]))
 streetplan(r)
 d=730;w=2360;h=1220
 s=header(w,'B68    /    SECOND TRIAL','One back fence for the whole row','Mill valley. The upper holding changes depth at the crossroad. The east drain runs beside the gardens, with a single offset where the road divides the leases.')
 for j,(k,n) in enumerate([(old,'First review'),(r,'A shared drain and hedge'),(control('I'),'East of the Ticino    /    real')]):
  x=54+767*j;y=270;f=Frame(x,y,d,d,*((1.78,2.55)if j==2 else(-1.89,3.2)),1.45)
  g=panel(f,k)
  t=step_test(k['built'],tolerance=45)
  g+=haloed(f,pick([L(l)for l in t['locations']],B(*f.b)),5,terra)
  s+=label(x,y-24,n,30,ink,1)+f.border(g)+ruler(f,250)
 s+=label(54,1064,'Red picks out alternating turns of 45° to 135°. The lane on the south-east side gives a fixed end to the lower gardens.',25,ink,1)
 s+=label(54,1108,'Three 1.45 km windows. Public roads are orange. Woodland, fields and the stream stay in place while the holding changes.',23,mut)
 render(out/'mill-trial.png',w,h,s+credit(w,h,'North up. Street plots in the test window stop at the surveyed edges.'))
def worst(a,width=.7,n=5):
 # Sorted by length in a 700 m square centred on a tread. Suppress overlapping windows.
 p=np.array(a['locations']);c=p.mean(1);d=np.linalg.norm(p[:,0]-p[:,1],axis=1)
 if not len(p):return []
 scores=[d[(abs(c-v).max(axis=1)<=width/2)].sum() for v in c];best=[]
 for i in np.argsort(-np.array(scores)):
  if all(max(abs(c[i]-u))>=width for _,u in best):best.append((round(1000*scores[i]),c[i]))
  if len(best)>=n:break
 return [(d,v.tolist())for d,v in best]
if __name__=='__main__':
 trial2()
 for name,r in [('B62',finalmap()),('First',first()[0]),('I',control('I')),('D',control('D'))]:
  t=step_test(r['built'],tolerance=45)
  print(name,t['pct'],t['steps'],worst(t)if name=='First'else'')
