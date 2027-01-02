from bounds64 import *
ids=np.load(cache/'owner64.npy');gr=.000000001
where=cache/'new64'
def shape():
 a,b=dt.query(v,predicate='intersects')
 exact=(~sh.covers(ds[ids],sh.buffer(v,-.00000025)))
 border=v[exact];owner=ids[exact]
 moves=[]
 for i,g in enumerate(ds):
  if g.is_empty:moves.append(g);continue
  plus=border[owner==i];minus=border[(owner!=i)&sh.intersects(border,g)]
  d=sh.union_all([g,*plus],grid_size=gr)
  if len(minus):d=sh.difference(d,sh.union_all(minus,grid_size=gr),grid_size=gr)
  moves.append(d)
 units=np.array(moves)
 print('valid',np.all(sh.is_valid(units)))
 # Verify on open interiors with 1 mm survey tolerance. Protect every B63 title, even those now reserved.
 interior=sh.buffer(v,-.000001)
 bt=sh.STRtree(interior)
 def count(lines):
  u,j=bt.query(lines,predicate='intersects');return np.unique(j)
 old=count(sh.boundary(ds));new=count(sh.boundary(units))
 hole=np.where(~sh.covers(units[ids],interior))[0]
 x,y=pt(interior[767].representative_point())
 plant=count([L([(x-.003,y),(x+.003,y)])])
 print('old',len(old),'new',len(new),'uncovered',len(hole),'planted',plant,'area',max(abs(sh.area(units)-sh.area(ds))))
 print('bad',new[:10],hole[:10]);write(out/'borders-test.json',dict(before=len(old),after=len(new),uncovered=len(hole),planted=int(767 in plant),changes=int(sum(ids!=m[:,1])),protected=len(ids)))
 with open(out/'districts.csv','w')as f:
  w=csv.writer(f);w.writerow(['id','name','B71 m2','B64 m2','difference m2','change %','titles with reserves'])
  for i,g in enumerate(units):
   if g.area:w.writerow([i,p.names[i],round(ds[i].area*1e6),round(g.area*1e6),round((g.area-ds[i].area)*1e6),round((g.area/ds[i].area-1)*100,2),int(sum(ids==i))])
 pickle.dump(units,open(where,'wb'))
 if len(new)or len(hole)or 767 not in plant:raise ValueError('district transition crosses a parcel')
def load():return pickle.load(open(where,'rb'))
if __name__=='__main__':shape()
