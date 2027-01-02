from tracks63 import *
from pass63 import bins
import csv
def record(p,a):
 q=json.loads((oldDir/'levels.json').read_text());v=np.load(cache/'bench63.npz')
 spans=[];cross=[];runs=[];walk=[];elevated=[]
 for i,g in enumerate(p.rail):
  u,t,z,k,l=bins(g,a[0],a[2])
  for j in np.split(np.arange(len(k)),np.where(k[:-1]!=k[1:])[0]+1):
   b=int(k[j[0]]);mid=u[int(j.mean())]
   cause=['direct wagon or farm access','hold a through gradient across falling ground','span rail approaches' if np.linalg.norm(mid-[.68,-1.24])<.8 else 'keep the waterway and adjacent roads open','retain upper pasture','below the spur'][b]
   spans.append([i,j[0]*l,(j[-1]+1)*l,['grade','bank','viaduct','cut','tunnel'][b],cause])
   if b==2:elevated.append(substring(g,j[0]*l,(j[-1]+1)*l))
  runs.append(np.bincount(k,minlength=5)*l)
 for i,j,x,y,*_ in q['railRoad']:
  g=p.st[j];c=g.project(P(x,y));h,r=[app(z,[[x,y]])[0]for z in a[1:3]]
  row=[i,j,x,y,c,'road below',r,h,r-h-1.8]; total=0
  for side in [-1,1]:
   w=c if side<0 else g.length-c
   d=np.linspace(0,w,max(2,1+int(np.ceil(w/.004))))
   u=sh.get_coordinates(sh.line_interpolate_point(g,c+side*d));f=app(a[1],u)
   dif=app(v['street'],u)-f;sel=np.where(dif<.2)[0];n=sel[0]if len(sel)else len(d)-1
   row.extend([1000*d[n],f[n]-h,max(abs(np.diff(f[:n+1])),default=0)*.1/(d[1]or 1),'street node'if not len(sel)else 'returns'])
  cross.append(row)
 for i,g in enumerate(p.paths[:8]):
  u=samp(g,.003);z=app(a[1],u);r=app(a[2],u[:1])[0]
  walk.append([i,g.length*1000,z[-1],z[0],r,r-z[0]-1.8,abs(z[-1]-z[0])/(10*g.length),r-app(a[0],u[:1])[0]])
 for name,title,arr in [('rail-spans','line from_km to_km type purpose',spans),('rail-cross','rail street x y at_km layout rail_m road_m headroom_m back_m rise_m peak_pct end ahead_m rise_m peak_pct end',cross),('rail-walk','stop walk_m street concourse rail clear direct_walk_pct rail_minus_site',walk)]:
  with open(out/(name+'.csv'),'w')as f:
   w=csv.writer(f);w.writerow(title.split());w.writerows([[round(r,5)if isinstance(r,float)else r for r in row]for row in arr])
 summary=dict(km=runs,crossings=cross,entries=walk,spans=spans)
 print('rail',np.sum(runs,axis=0),'min clear',min(r[8]for r in cross),'max grade',max(max(r[11],r[15])for r in cross),'max walk',max(r[6]for r in walk))
 write(out/'railtest.json',summary)
 d=observed()['T1']
 w,h=2860,2030;s=page(w,'63b    /    RAIL LEVELS','A high central station and two working yards','All three plans show 1 km. Orange marks the raised track in Maia, plum the rest of the line. Street approaches descend together at the low underpasses.')
 for j,name in enumerate(['Taichung    /    station district','Central    /    river approach','Works    /    level freight apron']):
  x=47+934*j;f=Frame(x,265,899,899,*([0,0]if j==0 else pt(p.stations[[0,2,6][j]])),1)
  b=osm(f,d)if not j else p.land(f,True)+p.street(f)+line(f,elevated,10,red)+line(f,p.paths[[0,2,6][j]],7,'#e5a31a')
  s+=label(x,241,name,30,ink,1)+f.border(b)+scale(f)
  tot=np.sum(runs,axis=0)
  s+=paragraph(x,1213,['The elevated line through Taichung and Fengyuan removes 17 level crossings along 21.7 km. Compare the streets passing through the station district.',f'Raise the train over Central. Leave the surface for buses and the station square. Rail is {walk[2][-1]:.1f} m above its site.','Keep freight on the surface. Lower the crossing roads. The goods gate stays at yard level while passengers enter the subway.'][j],66,24,33)
  u,t,z,k,l=bins(p.rail[j],a[0],a[2]);xs=np.linspace(x,x+898,len(z));y=1760
  s+=label(x,1422,['Main line','Works branch','South freight'][j],27,teal,1)+box(x,1451,899,325,snow)
  s+=path(points(np.c_[xs,y-(t-290)*4.25])+f'L{x+898} {y}H{x}Z','#aec9ac')+path(points(np.c_[xs,y-(z-290)*4.25]),'none',rail,4)
  s+=label(x,1828,f'{p.rail[j].length:.2f} km    /    raised {runs[j][2]:.2f} km    /    peak {abs(np.diff(z)).max()/(l*10):.2f}%',25,mut)
 s+=label(49,1927,'Network km      '+ '      '.join(f'{k}   {d:.2f}'for k,d in zip(['Grade','Bank','Viaduct','Cut','Tunnel'],tot)),31,ink,1)
 finish('rail',w,h,s,'Plots share vertical scale. See rail-cross.csv for both ramps. Every road passes beneath the railway. Passenger approaches use direct slopes between the listed levels.')
if __name__=='__main__':
 p=init();u=np.load(cache/'bench63.npz');record(p,[u['land'],*tracks(p,u['street'])])
