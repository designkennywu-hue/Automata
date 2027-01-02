from bases65 import *
from sky65 import skyline,closeups
from audit65 import audit
def joinplan():
 z=pickle.load(open(cache/'joined65','rb'));storeplan(z,65)
 p=atlas();audit(p);table=list65(p)
 for f in ('skyline','corners'):
  run(['cp',str(d0/(f+'.png')),str(out/(f+'-prior.png'))])
 skyline(p);closeups(p)
 w=3480;h=2600;s=page(w,'65b   /   ROWS','Where the wall is shared','Each window is 225 m wide. The gold wall belongs to the two adjacent houses. The same street corner is shown before, after and beside a real neighbourhood with one scale.')
 rr=observed();idx=sh.STRtree(vec([r[2]for r in p.z['walls65']]))
 before=vec([e['geometry'] for e in json.load(gzip.open(d0/'plan-65.json.gz'))['shells']]);bt=sh.STRtree(before)
 stats={int(v[0]):v for v in list(csv.reader(open(out/'joined.csv')))[1:]}
 for m,(d,k,r)in enumerate([(17,'D2',[.63,.08]),(18,'T2',[-.745,.63]),(112,'D7',[.08,-.195])]):
  v0=[G(g)for i,j,g in p.z['walls65']if p.rows[i]['district']==d]
  best=max(v0[::4],key=lambda g:len(idx.query(g.centroid.buffer(.085))))
  u=pt(best.centroid);y=255+777*m
  for i in range(3):
   f=Frame(45+i*811,y,788,688,*(r if i==2 else u),.225)
   if i==0:body=p.land(f)+p.street(f)+f.geom(before[bt.query(B(*f.b))],ink,snow,.9)
   elif i==1:body=window(p,f)+line(f,idx.geometries[idx.query(B(*f.b))],3,yellow)
   else:body=osm(f,rr[k])
   s+=f.border(body)+scale(f,50)
  x=2510;row=stats[d];s+=label(x,y+66,p.names[d],41,ink,1)+label(x,y+151,'Before    /    0 shared',29,mut)+label(x,y+226,'Now    /    '+row[4]+' joined, '+row[5]+' free',32,teal,1)+label(x,y+308,'Maia   '+str(round(float(row[6])*100,1))+'%    •    '+row[2]+'   '+str(round(float(row[3])*100,1))+'%',29,ink,1)+paragraph(x,y+431,'Only a common wall longer than 2.5 m counts. Hold the doors, courts, sightlines and walk landings open.',49,27,39)
 run(['mv',str(out/'corners.png'),str(out/'middles.png')]);finish('corners',w,h,s,'Separate records can share a side wall. Compare joined.csv and walls.json. See middles.png for the usable strips behind them.',out)
 run(['mv',str(out/'skyline.png'),str(out/'skyline-current.png')])
 w=3800;h=2980;s=page(w,'65b    /    EAVES','The same skyline before and after','Same axes, bearings and scales. Changes are local, concentrated near halts and dense streets. The Exchange cluster is held. See skyline-current.png for the larger final drawing.')
 for k,t in enumerate(['prior','current']):
  x=55+1870*k;s+=label(x,255,'Before'if not k else 'After',35,ink,1)+embed(out/('skyline-'+t+'.png'),x,282,1810,1290)
 for j,d in enumerate([17,45,112]):
  arr=[(i,e)for i,e in enumerate(z['shells'])if e['district']==d];arr.sort(key=lambda r:tuple(p.at[r[0]]))
  before=json.load(gzip.open(d0/'plan-65.json.gz'))['shells'];y=1674+j*414
  for k,Q in enumerate([before,z['shells']]):
   x=58+1870*k;front=sorted(arr,key=lambda r:(r[1]['street'],r[1]['angle'],r[0]))[:65];s+=label(x,y,p.names[d]+'     /     first '+str(len(front))+' roofs in street order',25,mut,1)
   for n,(i,e)in enumerate(front):
    hh=Q[i]['height']*10;s+=box(x+n*27,y+333-hh,26,hh,ink if not k else teal)
   s+=stroke(x,y+233,x+1783,y+233,red,1)+label(x+1786,y+239,'10 m',16,red)
 finish('skyline',w,h,s,'Lower strips compare the same frontage IDs. They show heights above grade in street order, without gaps, independent of street length.',out)
 print('flat',sum(r['count']for u in table.values()for r in u if r['heights'][0]==r['heights'][2]))
 # Samples and plate index already rebuilt for these shells.
if __name__=='__main__':joinplan()
