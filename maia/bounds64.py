from survey64 import *
from collections import Counter
import pickle
first=cache/'first64'
q=json.load(gzip.open(first/'plan-64.json.gz'));p=Plan(q)
ds=np.r_[p.units,[p.wall]];dt=sh.STRtree(ds)
z0=loadplan(63);v=vec(z0['titles']);m=np.array(z0['front']);vt=sh.STRtree(v)
def majority():
 # Fix one historic owner for every parcel, including the ones held for the railway study.
 a,b=dt.query(v,predicate='intersects')
 area=sh.area(sh.intersection(v[a],ds[b]));ix=np.lexsort((b,-area,a))
 select=ix[np.r_[True,np.diff(a[ix])!=0]]
 ids=np.full(len(v),-1);ids[a[select]]=b[select]
 assert (ids>=0).all()
 # Starch is only 1.10 ha. Keep the two cross-boundary fronts on the Ink Court side.
 ids[[27478,27481]]=18
 return ids
def assign():
 ids=majority();q['district64']=ids[q['titleIDs']].tolist()
 for r,d in zip(q['front'],q['district64']):r[1]=d
 q['districtByTitle63']=ids.tolist()
 print(len(ids),len(q['district64']),sum(ids!=m[:,1]))
 storeplan(q,64);np.save(cache/'owner64',ids)
if __name__=='__main__':assign()
