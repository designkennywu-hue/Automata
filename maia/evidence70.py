"""T-147 to T-149. Read the export back. List even inherited and protected pairs."""
from blocksheets70 import *
from thin70 import initial70,thin
from observations70 import six
prev=initial70()[0]
cases=[
 ('Copper Row',(-2.382,-.852),'The workshop approach continues to Copper Street.'),
 ('North Steps',(1.147,1.963),'Two cross streets link the academy terrace to the avenues.'),
 ('Lime Wharf',(2.925,.458),'Warehouse streets meet the old quay road at its gates.'),
 ('Switchback',(-2.29,1.113),'Streets climb between the lower bends and the railway approach.'),
 ('Spindle',(-1.938,.41),'Garden Row alone serves the south gardens.'),
 ('Garden Town',(-.403,2.308),'Orchard lanes meet the cattle road. The last gardens back onto fields.'),
 ('East Halt',(2.46,1.234),'Short links join the tram road. The green stays whole.'),
 ('South Common',(.637,-2.133),'One junction replaces the fan beside the old racecourse.')]
def edgesheet():
 w,h=3290,3200;s=header(w,'B70    /    REVISIONS','Eight streets at the edge of the city','Each pair covers 700 m across. First drawing on the left, revised streets on the right. No street is made from the settlement outline.')
 for i,(name,p,caption)in enumerate(cases):
  x=54+(i%2)*1612;y=262+(i//2)*724
  s+=label(x,y-23,name,30,ink,1)
  for j,v in enumerate([prev,V]):
   u=x+j*783;f=Frame(u,y,767,562,*p,.70)
   s+=label(u+764,y-24,['FIRST','REVISED'][j],23,pine if j else mut,1,'end')
   z=land(f)+street(f,v)+haloed(f,pick(railways,B(*f.b)),f.p*.009,trackink)
   s+=f.border(z)+ruler69(f,100)
  s+=label(x,y+603,caption,25,ink)
 finishSheet('edges',w,h,s,'North up    /    Copper Row was tested first. See copper.png for the street trial beside Itabashi.')
def controls():
 z,v,e=readback();test={}
 for k,u in [('first',prev),('revision',v)]:
  hits=thin(u);small=[];main=[];trial=[]
  for h in hits:
   (trial if h['trial'] else main if {h['a'],h['b']}<={'avenue','collector'} else small).append(h)
  gs=sh.set_precision([g for c,g in surf(u)],.000001);tree=sh.STRtree(gs)
  same=[]
  for i,g in enumerate(gs):
   for j in tree.query(g):
    if j<=i:continue
    b=g.intersection(gs[j])
    if b.length>.00001:same.append(dict(m=round(1e3*b.length,3),at=np.round(pair(b.centroid),4).tolist(),inside=bool(W.covers(b))))
  test[k]=dict(smalls=small,fixed=main,trial=trial,coincident=same)
  print(k,len(small),len(main),len(trial),same,flush=True)
 marks=test['first']['smalls']
 assert all(any(P(h['at']).distance(p)<.15 for h in marks)for p in [P(-1.9,.25),P(.75,-2.04)])
 assert not test['revision']['smalls']
 assert not any(not z['inside']for z in test['revision']['coincident'])
 test['streetCases']=[dict(district=t,centre=p,cause=b)for t,p,b in cases]
 test['edgeEndCandidates']=[dict(centreline=c,path=l)for c,l in load70('entries')]
 test['beforeSouthWindow']=census.sample(v,(.314,-2.078),.5)
 # The recount uses a single dissolved, quantised network intersection.
 # Compare the same mask after clipping one noded segment at a time.
 for k,u in [('B69',R),('B70',v)]:
  union=sh.union_all([g for c,g in surf(u)],grid_size=1e-6);d=sh.union_all(r['ds'])
  test[k]=dict(individualKm=round(sum(g.intersection(d).length for c,g in surf(u)),4),
   nodedKm=round(sum(sh.length(sh.intersection(sh.get_parts(union),d))),4),
   dissolvedKm=round(union.intersection(d).length,4),directDenseKm=round(sum(g.intersection(dense).length for c,g in surf(u)),4))
  print(k,test[k])
 (out70/'separation.json').write_text(json.dumps(test,indent=2)+'\n')
if __name__=='__main__':edgesheet();controls()
