from district63 import *
def parks():
 w,h=3250,2660;s=page(w,63,'Water, school and yard land','The blue settling cells occupy the deeper southern holdings. Flood lawns to the north take peak flows. The final two panels check that the yard roads reach the street.')
 views=[('Pumping ground',(2.555,-.21),1.29,'Water 305 m, wet ledge 306 m and service bank 309 m.'),
 ('Hill station wash',(-2.138,1.02),.56,'A dry station approach crosses rain gardens above the wash.'),
 ('Glasshouse green',(1.35,-2.04),.41,'Block 1957 gives the school 0.53 ha west of the practice ground.'),
 ('College',(1.722,-3.53),.59,'A 4.05 ha campus shares the north approach to the workshops.'),
 ('Paddock entries',(.601,-2.26),.65,'Orange lanes meet the road at green dots. Red dots are yard ends.'),
 ('Stand lane',(.551,-2.315),.26,'The lane turns into the stable yard beside the stand.')]
 for j,(title,xy0,span,t)in enumerate(views):
  x=44+j%2*1601;y=255+j//2*775;f=Frame(x,y,1558,640,*xy0,span)
  if j<4:f=Frame(x,y,1558,640,*xy0,span*1.96)
  d=laid(f)
  if j>=4:
   for k in z['paddock']:
    g=p.st[k['street']];d+=line(f,g,7,'#d16423')
    for u,deg in zip([g.coords[0],g.coords[-1]],k['degrees']):d+=circle(*f.pos(*u),9,teal if deg>1 else red)
  if j==1:d+=line(f,next(G(g)for n,c,g in z['named']if n=='Hill station'),9,'#ba532f')
  s+=label(x,y-22,title,30,ink,1)+f.border(d)+scale(f,200 if not j else 50)+label(x,y+682,t,24,ink)
 finish('grounds',w,h,s,'Through tracks and paths are reserved before addresses. One network, all ten yard lanes touch the rest of it.')
def city():
 w,h=4190,4380;f=Frame(44,218,4100,3870,0,0,12.76)
 s=page(w,63,'Maia     /     The land between the roads','The 12 km square as approved. Numbers mark the twenty district centres. Smaller circles mark suburban and village meeting points. Cream strips show street holdings.')
 d=laid(f)+line(f,p.wall.boundary,5,'#9e4531')+line(f,p.oldRoad,5,'#a4432a')+line(f,p.oldRoad,2,yellow)
 for u0 in z['glades']:
  d+=f.geom(G(u0['outline']),'#8eaf92')+f.geom(G(u0['managed']),{'hay strip':'#eac365','coppice ride':'#cfe098','mown sight verge':'#ffeecb'}[u0['kind']],'#486f52',.85)
 d+=p.street(f)
 for v0 in z['centres']:
  i=v0['id'];t=f.pos(*v0['focus'])
  d+=badge(*t,i+1,23,ink)if i<20 else circle(*t,10,teal if i<66 else red)
 for n,g in {**p.sites,'College':G(z['civic']['College']),'Walled market':p.wall,'Meadow park':p.park}.items():
  u=f.pos(*pt(g.representative_point()))
  d+=label(*u,n,28,ink,1,'middle','paint-order="stroke" stroke="#f9f7ed" stroke-width="7"')
 s+=f.border(d)+scale(f,1000)
 for j in range(20):
  x=74+(j%5)*800;y=4140+(j//5)*45;s+=badge(x,y-8,j+1,18,ink)+label(x+36,y,p.names[j],26,ink,1)
 finish('region',w,h,s,'The reserve includes the hospital, academy, prison, mall, train shed, college, west works and ground for the larger parks.')
def verify():
 base0=loadplan();kept=['network','oldRoad','paths','rail','bridge','ds','es','vs','built','sub','rural','farm','wood','ends','grounds','stations','wall','sites']
 hits={k:base0[k]==z[k]for k in kept}
 # Check non-contact at a millimetre. A double-precision overlay on nominally identical shared edges can return a false full lot.
 u=sh.buffer(v,-.000001,join_style='mitre');i,j=sh.STRtree(u).query(u,predicate='intersects')
 bad=(i<j).sum();gates=sh.points(m[:,3:5]);gg=sh.distance(gates,p.st[m[:,2].astype(int)])*1e3
 miss=1000*sh.distance(gates,v);angles=m[:,5];rad=sh.shortest_line(gates,p.st[m[:,2].astype(int)])
 dx=sh.get_coordinates(rad).reshape((-1,2,2));dx=dx[:,0]-dx[:,1];mis=np.degrees(np.arcsin(np.minimum(1,abs(np.sum(dx*np.c_[np.cos(angles),np.sin(angles)],axis=1))/np.maximum(1e-8,np.linalg.norm(dx,axis=1)))))
 # A centreline intersection, tested independently of the rights of way used to carve the plots.
 ii,jj=p.stree.query(v,predicate='intersects')
 print('interlocks',bad,'street',len(ii),max(gg),max(miss),q3(mis))
 links=sh.get_parts(sh.union_all(p.st,grid_size=1e-6))
 import networkx as nx
 net=nx.Graph()
 for g in links:net.add_edge(g.coords[0],g.coords[-1])
 counts={};unmatched=[]
 for idx,g in enumerate(p.units):
  if g.is_empty:continue
  count=int(np.sum(m[:,1]==idx));counts[p.names[idx]]=count
  if count==0:unmatched.append(idx)
 # Surface clearance by original field, not a replacement of legally held land.
 buffer=dict(avenue=.012,collector=.008,local=.0045,lane=.0025)
 runs=sh.buffer(p.st,[buffer[k]for k in p.kinds],quad_segs=3);tr=sh.STRtree(runs)
 envelope=0
 for b in p.farm:
  q0=tr.query(b,predicate='intersects')
  if len(q0):envelope+=b.intersection(uni(runs[q0])).area
 leases=vec(z['allotments'])
 t0=dict(kept=hits,components=nx.number_connected_components(net),joinedYardLanes=sum(max(b['degrees'])>=3 for b in z['paddock']),titleCount=len(v),lotM2=q3(sh.area(v)*1e6),angleErrorDeg=q3(mis),within10=round(100*float(np.mean(mis<10)),1),endPlots=int(m[:,8].sum()),plotOverlapPairs=bad,streetHits=len(ii),gateMissM=miss.max(),maxStreetM=gg.max(),units=counts,unmatched=unmatched,fieldWithinVergesHa=round(100*envelope,2),blockCount=len(p.blocks),gardenCount=len(leases),meanLease=round(1e6*sh.area(leases).mean(),1),gardenNetHa=round(sh.area(leases).sum()*100,2),grossHa=round(sum(v0['ha']for v0 in z['holdings'] if v0['use']=='Garden plots'),2))
 write(out/'audit.json',t0);print({k:v0 for k,v0 in t0.items()if k not in ['units','kept']})
 assert all(hits.values()) and not bad and not len(ii) and not unmatched and max(miss)<.01 and t0['components']==1 and t0['joinedYardLanes']==10
if __name__=='__main__':parks();city();verify()
