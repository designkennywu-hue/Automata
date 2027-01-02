from shoulder63 import *
import csv
def bins(g,land,grade):
 u=samp(g,.006);t=app(land,u);z=app(grade,u);d=(z-t);f=(d[1:]+d[:-1])/2;l=g.length/len(f)
 kinds=np.select([f<-18,f<-2,f>4,f>2],[4,3,2,1],0)
 return u,t,z,kinds,l
def roads(p,a):
 rows=[];look=[];tunnels=[]; forest=sh.intersects(p.st,p.wood);start=len(p.all)-len(p.st)
 for i,g in enumerate(p.all):
  j=i-start
  name=('motor '+str(i)if i<len(p.net['motor'])else 'ramp '+str(i-len(p.net['motor'])))if j<0 else p.kinds[j]+' '+str(j if j<10 else j-10 if j<49 else j)
  u,t,z,k,l=bins(g,a[0],a[1]);km=np.bincount(k,minlength=5)*l
  peak=abs(np.diff(z)).max()/(l*10)
  rows.append([name,j,int(j>=0 and forest[j]),*km,peak,np.ptp(z)])
  if (k==4).any():
   for r in np.split(np.where(k==4)[0],np.where(np.diff(np.where(k==4)[0])>1)[0]+1):
    tunnels.append([name,l*len(r),*u[r[len(r)//2]]])
  if 0<=j<49 and np.ptp(z)>25:
   q=np.where((np.abs(u).max(axis=1)<5.93)&(np.abs(z-t)<2))[0]
   if len(q):
    n=q[z[q].argmax()];look.append(dict(name=name,road=j,xy=u[n].tolist(),height=z[n],rise=np.ptp(z),at=n*l))
 m=np.array([r[3:]for r in rows]);main=m[start:start+49]
 print('main km',main[:,:5].sum(0),'trunk grade',m[:start,5].max(),'usual',m[start:,5].max(),'looks',len(look),'bore',len(tunnels),tunnels[:2])
 with open(out/'road-km.csv','w')as f:
  w=csv.writer(f);w.writerow('name street_id forest ground bank bridge cut tunnel peak_pct relief_m'.split());w.writerows([r[:3]+list(np.round(r[3:],5))for r in rows])
 summary=dict(lookouts=look,tunnels=tunnels,main=main[:,:5].sum(0),forest=m[start+49:][forest[49:],:5].sum(0),maxMotor=m[:start,5].max(),maxStreet=m[start:,5].max(),smallForest=int(forest[49:].sum()),mainMin=((main[:,0]+main[:,1])/main[:,:5].sum(1)).min(),passMin=(main[main[:,-1]>25,0]/main[main[:,-1]>25,:5].sum(1)).min())
 write(out/'roadtest.json',summary)
 print('min pass',summary['passMin'])
 w,h=3130,2210;s=page(w,'63b    /    PASS ROADS','Views from the open road','A numbered pull-off on every main climb over 25 m. Road heights follow the same B71 line in both profiles below. The regional map includes approaches beyond the boundary.')
 f=Frame(46,230,1650,1650,0,0,13.5)
 b=p.land(f)+p.street(f,minor=False)+line(f,p.bounds.boundary,3,ink)
 for i,o in enumerate(look):
  b+=badge(*f.pos(*o['xy']),i+1,19,red)
  x=1772+int(i//9)*648;y=297+(i%9)*62
  s+=badge(x,y,i+1,20,red)+label(x+42,y+9,f"{o['name'].title()}    /    {o['height']:.0f} m    /    km {o['at']:.2f}",24,ink)
 s+=f.border(b)+scale(f,1000)
 for ix,(t0,a0)in enumerate([('Avenue 5    /    first survey',prior),('Same pass    /    new saddle',a)]):
  x=1764;y=949+ix*464;g=p.st[5];u,t,z,k,l=bins(g,a0[0],a0[1]);xs=np.linspace(x,x+1264,len(z))
  s+=label(x,y,t0,28,ink,1)+box(x,y+34,1264,349,snow)
  s+=path(points(np.c_[xs,y+378-(t-290)*.9])+f'L{x+1264} {y+382}H{x}Z','#a9c8a3')+path(points(np.c_[xs,y+378-(z-290)*.9]),'none',red,4)
  s+=label(x,y+420,f'{sum(k==4)*l:.2f} km under rock    /    peak grade {abs(np.diff(z)).max()/(l*10):.2f}%    /    {g.length:.2f} km road',24,mut)
 s+=paragraph(52,1962,'Puli to Wuling climbs 2,720 m in 55 km, a net 4.95%. Trail Ridge Road rises over 1,219 m and stays within 7%. Use the latter as the ceiling. Overlooks sit on the highest open ground with room inside the frame.',112,27,36)
 s+=paragraph(1766,1962,'Green is natural ground. Red is the running surface. Both plots use a 290 m base. The table separates grade, bank, bridge, open cut and tunnel at 6 m intervals or less.',85,26,35)
 finish('passes',w,h,s,'Road order in road-km.csv. Dark arterial lines continue off the map. Pull-off positions are on the road centreline for setting out.')
if __name__=='__main__':
 v=np.load(cache/'bench63.npz');roads(init(),[v['land'],v['street']])
