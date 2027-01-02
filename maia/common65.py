from inside65 import *
# Centre, named use, focus and cuts in the archived real study grids.
examples=[
 ('Square','D1',[0,0],.245,'Hauptmarkt','Keep the church flank open for morning market carts. A short shaded edge serves people waiting at dusk.'),
 ('Market','I7',[0,0],.238,'Piazza Ducale','A long enclosed court lets sellers use the edges. Keep the centre for the lunch rush.'),
 ('Garden','I7',[-.425,-.190],.315,'Parco Parri','Keep a quiet side away from the front street. Garden paths provide the afternoon shortcut.'),
 ('Landing','I2',[-.314,.191],.298,'Darsena','Give a dry upper bank to evening walkers. Break the quay at the landing.'),
 ('Forecourt','T1',[0,0],.365,'Taichung Station','Hold the centre for arriving crowds and collect taxis along one edge.'),
 ('Work yard','D2',[.38,-.12],.218,'Steinbühl','A side yard lets a morning delivery reverse away from people on the shopping street.'),
 ('Play court','J3',[.777,-.7],.187,'Kitayabata park','Keep the back of the court visible from homes at school closing time.'),
 ('Orchard','D7',[0,.427],.278,'Nördlingen wall walk','An inner garden gives the parapet stair a clear landing. Pick fruit away from the busy gate.')]
# Measured principal horizontal dimension and rise or clear height. The cases with missing dimensions are shown explicitly.
passages=[
 ('Arcade','Milan · Galleria','arcade',14.50,32.38,6,7.8,'Across the long arm below the skylight. Rain cover lets the market stay open in bad weather.'),
 ('Porch','Bologna · Servi portico','portico',5.9,None,2.8,3.15,'Nearly 6 m wide. Local height unknown. Bologna required 2.66 m to pass on horseback. Here a cart waits out of the rain.'),
 ('Passage','Florence · Ponte Vecchio','bridge',8.7,None,4.2,4.5,'Clear width between shops on a 24 m deck. Open the centre of the run to give a view up river.'),
 ('Steps','Rome · Spanish Steps','stairs',100,29,18,3.0,'A longitudinal cut toward the church. The 25 m foot fans out. In Maia a lift sits beside each main stair.'),
 ('Lobby','London · Glaziers Hall','glaziers.pdf',5.81,3.51,5.81,3.51,'Cut across an 18.59 m foyer. Separate the counter and public passage in the bank.'),
 ('Underpass','London · Greenwich','green',3.2,2.65,4,3.3,'Width and clear height inside a 370 m crossing. Use the smaller rise at the rail to remove two lift pairs.'),
 ('Upper link','Kuala Lumpur · Petronas','sky65',58.4,170,14,9.3,'Longitudinal span and height over street. A proposed link at third floor level keeps a second entrance dry.'),
 ('Concourse','London · King’s Cross','station',150,20,96,31,'Full span and maximum height over the hall. Maia uses the landmark train shed. Split the ticket queue off the walking line.'),
 ('Market door','Milan · Scala arch','arcade',12,24,4.6,6.2,'Keep a tall arch visible above the crowd. The short passage leads to a smaller quiet lane.'),
 ('Hall','London · BDC','bdc.pdf',30.7,16.5,19.75,7,'Transverse cut through the mezzanine hall. In Maia the platform atrium uses the smaller gallery plan.')]
def surveypublic():
 real=observed();rows=[];data=[]
 for name,k,u,span,place,note in examples:
  d=real[k];x,y=d['pos'];u=np.array(u)
  # Take the most continuous opening through the mapped focus with built edges on both sides.
  feats=[(i,t,g)for i,h,t,g in d['features']if h=='roof'and g.distance(P(u))<span*.73]
  boxes=sh.STRtree([g for i,t,g in feats]);best=None
  for t in np.arange(.001,np.pi,.055):
   a=np.array([np.cos(t),np.sin(t)])
   for off in [-.19,-.10,0,.10,.19]:
    v=u+np.array([-a[1],a[0]])*span*off;l=L([v-.45*span*a,v+.45*span*a]);m=l.length*.5;cut=[]
    for j in boxes.query(l,predicate='intersects'):
     i,tag,g=feats[j];c=sh.line_locate_point(l,sh.points(sh.get_coordinates(g.intersection(l))))
     if not len(c):continue
     try:h=float(tag.get('height','').split(' m')[0]);method='height'
     except:
      try:h=float(tag['building:levels'])*3.2;method='levels'
      except:h=0;method='?'
     cut.append([i,float(min(c)*1000),float(max(c)*1000),h,method])
    left=max([v[2]for v in cut if v[1]<m*1000]+[0]);right=min([v[1] for v in cut if v[2]>m*1000]+[l.length*1000])
    if left>=right:continue
    rating=(right-left)*(.3 if left==0 or right==l.length*1000 else 1)+min(25,5*sum(v[3]>0 for v in cut))
    if best is None or rating>best[0]:best=(rating,l,cut,left,right)
  _,l,cut,a,b=best
  data.append(dict(name=name,place=place,key=k,centre=u,span=span,line=geo(l),walls=cut,fromM=a,toM=b,note=note))
  rows.append((place,f'[OSM window]({uri(x,y)})',f'{span*1000:.0f} m map. Clear intercept {b-a:.1f} m. Facade IDs and heights in public.json.',name,note))
 for name,place,k,w,h,v,b,note in passages:
  rows.append((place,'[Dimension source]('+urls[k]+')',f'{w} m across, '+(f'{h} m vertically'if h else 'height unknown'),name,f'{v} × {b} m. '+note))
 rows.append(('Bologna','[Municipal history]('+urls['arcade2']+')','2.66 m statutory height in 1250','Porch','3.15 m in Maia.'))
 refs('B65 · Public rooms and thresholds',rows);write(out/'public.json',data)
if __name__=='__main__':surveypublic()
