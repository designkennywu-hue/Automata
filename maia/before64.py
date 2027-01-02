from bounds64 import *
a=np.load(home/'levels-64.npz')['metres']
cross=q['heights']['railRoad']
u=np.array([row[2:4]for row in cross]);base=np.load(cache/'bench63.npz')['street']
def count(q):
 ids=[r['title']for r in q['exclusions']if r['use']=='rail headwall']
 return np.bincount(cKDTree(u).query(m[ids,3:5])[1],minlength=len(cross))
def firstpass():
 loss=count(q)
 with open(out/'before.csv','w')as f:
  w=csv.writer(f);w.writerow('id track street kind role chainage dip lost'.split())
  for n,(i,j,x,y,h,t)in enumerate(cross):
   d=round(app(base,[[x,y]])[0]-h,2);b=round(p.rail[i].project(P(x,y)),4)
   w.writerow([n,i,j,p.kinds[j],('through' if j<10 else 'distribution' if j<49 else 'local access'),b,d,loss[n]])
   if j>=49:print(n,i,j,b,d,loss[n])
 print('main',sum(loss[j]for j,r in enumerate(cross)if r[1]<49),'all',loss.sum())
if __name__=='__main__':firstpass()
