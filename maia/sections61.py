from atlas import *
from shapely import prepare
def stage(f,r,j):
 k=r['k'];s=contours(f,k,False)+f.geom(r['wood'],grass)
 ds=r['ds'];c=centre[k]
 for g in [r['town']]:s+=f.geom(g,'#b76445')
 s+=f.geom(r['roads'][0],'none',wine,2)
 if j==0 and k=='C':s+=circle(*f.pos(*r['centres'][5]),5,slate)
 if j>=1:
  for i in [1,2]+([5]if k=='C' else []):s+=f.geom(ds[i],slate)
  s+=f.geom(r['roads'][1],'none',burg,1.7)
 if j>=2:
  for i in [3,4,6,9]:s+=f.geom(ds[i],'#839494')
  s+=f.geom(r['railway'],'none',rail,2.5)+f.geom(r['villages'],'#ac8465')
 if j>=3:
  s+=f.geom(r['outer'].difference(r['dense']),'#b4bfb2')
  for i in [5,7,8,10,11]:s+=f.geom(ds[i],'#829e93')
  s+=f.geom(r['hw'],'none',ink,2.1)
 if j==4:s+=f.geom(ds[0],burg)+f.geom(r['ave'],'none',snow,2)
 if k=='B' and j==0:s+=f.geom(streams(k)[1],'none','#f1ead6',3)
 return f.border(s)
def trueprofile(k):
 a,x,y,n=refsites[k];cx,cy=xy(a,x,y)
 d=np.linspace(-4000,4000,200);u=np.zeros_like(d)
 return elev(a,cx+(d if k!='A' else u),cy+(u if k!='A' else d),12)
def samplecut(k,l,n=360):
 p=sh.line_interpolate_point(l,np.linspace(0,l.length,n));return z(k,*sh.get_coordinates(p).T),p
def ground(x,y,w,h,arr,title,colors=None):
 a,b=float(arr.min()),float(arr.max());s=label(x,y,title,24,ink,1)+label(x+w,y,f'{a:.0f}–{b:.0f} m',21,teal,1,'end')
 base=y+h
 pos=np.stack([np.linspace(x,x+w,len(arr)),base-18-(arr-a)/(b-a+.0001)*(h-59)],axis=1)
 curve=points(pos)
 s+=path(curve+f'L{x+w} {base}H{x}Z','#c7d5b7')+path(curve,'none',teal,2.4)+stroke(x,base,x+w,base,mut)
 if colors:
  for j,v in enumerate(colors):s+=box(x+j*w/len(arr),base+3,w/len(arr)+.3,13,v)
 return s
def groundcolors(p,r):
 col=np.full(len(p),farm,dtype=object)
 for key,c in [('wood',palm),('outer',sub),('dense',slate),('town',burg),('villages',burg),('reserve',rail),('water','#509aba')]:col[sh.intersects(r[key],p)]=c
 return col.tolist()
def profile(r,x,y,w,h,axis):
 k=r['k'];mx='South' if axis==0 else 'East'
 src=np.array(r['heights']);v=src[:,axis+1];groundZ=z(k,src[:,1],src[:,2]);roof=groundZ+src[:,3];bot=y+h
 lo=groundZ.min()-2;hi=roof.max()
 s=label(x,y,'From the '+mx.lower(),25,ink,1)+label(x+w,y,'Highest roof level  '+str(round(hi))+' m',20,mut,0,'end')
 # Roof marks include their own base elevation, no inferred floor counts.
 for j in np.argsort(src[:,2] if axis==0 else -src[:,1])[::-1]:
  c=src[j];X=x+w*(v[j]+4)/8;H=bot-(roof[j]-lo)/(hi-lo)*(h-45)
  shade=wine if c[3]>95 else burg if c[0]==0 else '#997854'if c[0]>=13 else '#5e7678' if c[0]!=12 else '#9ba69b'
  s+=stroke(X,bot,X,H,shade,2 if c[3]<95 else 4)
 s+=stroke(x,bot,x+w,bot,mut)
 return s
def plate(k):
 r=getplan(k);W,H=2620,2130;X=48
 s=head(W,'How '+titles[k]+' grew','Five stages in the imagined history. The three land profiles use separate vertical scales. Heights refer to existing ground or to the proposed local datum.','TIME AND HEIGHT   /   '+k)
 for j,(title,p) in enumerate(growth[k]):
  x=48+508*j
  s+=label(x,233,f'{j+1}    /    '+title,25,teal,1)+stage(Frame(x,264,484,484,0,0,8),r,j)+paragraph(x,792,p,43,21,28)
 s+=stroke(48,948,W-48,948)+label(X,1005,'Across the land',33,ink,1)+label(W-48,1002,'Whole 8 km sections    /    real surface includes trees and roofs',22,mut,0,'end')
 for j,axis in enumerate([line([(-4,centre[k][1]),(4,centre[k][1])]),line([(centre[k][0],-4),(centre[k][0],4)])]):
  heights,p=samplecut(k,axis)
  s+=ground(48+850*j,1065,800,206,heights,['West to east at the market','South to north at the market'][j],groundcolors(p,r))
 s+=ground(1748,1065,818,206,trueprofile(k),refsites[k][3]+('   /   S to N'if k=='A'else'   /   W to E'))
 s+=label(48,1332,'Strips below the cuts show farms, woods, city, suburbs, settlement, transport reserves and water in the map colours.',21,mut)
 s+=stroke(48,1378,W-48,1378)+label(X,1433,'From the city to the gate',32,ink,1)
 l=r['chord'];h,p=samplecut(k,l)
 s+=ground(48,1499,1200,193,h,f"Market to market   /   {l.length:.2f} km",groundcolors(p,r))
 s+=label(48,1776,f"{r['open'].length:.2f} km through fields    •    {r['nfields']} plots crossed",31,teal,1)
 s+=paragraph(48,1829,{'A':'Small plots follow orchard tracks. The rail line cuts across the growing strips, then stays below the old gate. The far western rail approach needs a tunnel.','B':'The longest break in development includes river wood and two banks. Take the bridge off the merchant square and keep the mill track below it.','C':'The tributary breaks the farm approach. Keep the valley road below the hill. The rail line takes a separate bend to the station outside the ring.'}[k],79,23,31)
 s+=label(48,1990,'Counts include partial plots. The old road bends, so travel is longer.',21,mut)
 s+=profile(r,1360,1499,1206,182,0)+profile(r,1360,1766,1206,182,1)
 s+=label(1360,2000,'One mark per sampled block. Red shows finance. Three peaks rise 112, 130 and 174 m.',20,mut)
 render(out/k/'sections.png',W,H,s+credit(W,H,'Terrain Tiles   /   all design heights are proposals. No 3D model.'))
if __name__=='__main__':
 for k in 'ABC':plate(k)
