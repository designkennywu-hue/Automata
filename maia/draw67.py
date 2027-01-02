"""B67. Planning drawings only. Read the saved plan, no geometry writes."""
from speed67 import *
from index import Atlas,xy
import sky65, work66
def region(p):
 w=3700;h=1640;s=page(w,'67   /   01','Castle Junction    /    From the fort to the market gates','Each square covers 12 × 12 km. North is up. Follow the rail line past the new centre, then look for the open land that separates Old Town from the city.')
 real=[('D','Nuremberg',11.077,49.448),('T','Taichung',120.68,24.146)]
 notes=['A ridge above the railway and a second town across the fields.','Rail bends around the old core. Woods come close on the east.','Long roads cut across the local grids. Fields reach the southern edge.']
 pairs=[];maps=[]
 for j,(k,n,x,y)in enumerate(real):
  a=Atlas(k);f=Frame(1255+1209*j,258,1189,1189,*xy(k,x,y),12000)
  km=sum(sh.length(a.read('street',f.b,True)[2]))*.001
  pairs.append((n,f'[OSM, 12 km]({uri(x,y,13)})',f'{km:.1f} km local streets in the 12 km square, excluding main roads, tracks and paths','Whole plan',notes[j+1]))
  maps.append((a,f))
 refs('B67 · Regional comparison',pairs)
 for j,n in enumerate(['Maia','Nuremberg','Taichung']):
  x=46+1209*j;s+=label(x,228,f'0{j+1}     {n}',34,ink,1)
  if not j:
   f=Frame(x,258,1189,1189,0,0,12);v=p.land(f,True)+p.street(f)
   for i,t,dx,dy in [(2,'Old Town',25,-46),(0,'Spur fort',-124,-74),(1,'Exchange',65,-34),(3,'Station',-104,102),(4,'West Mill',-99,-57)]:
    u,b=f.pos(*p.z['anchors'][i]['xy']);ww=14*len(t)+18;xx=u+dx;yy=b+dy
    v+=stroke(u,b,xx,yy,ink,2)+circle(u,b,8,red)+box(xx-ww/2,yy-19,ww,37,ink)+label(xx,yy+7,t,22,snow,1,'middle')
   s+=f.border(v)+scale(f,1000)
  else:
   a,f=maps[j-1];s+=f.map(a,'local')+bar(x+24,1420,'1 km',f.p*1000)
  s+=label(x,1496,notes[j],24,ink,1)
 s+=key(46,1544,{'Rail':rail,'Main roads':'#ce8451','River':sky,'Fields':field,'Woods and parks':leaf},260)
 finish('region',w,h,s,'Local road coverage and land tags vary. The two real maps are clipped from the B60 study. Blank ground can mean missing data.',out)

def local67(p):
 # Reuse the B65 and B66 scales for direct comparison, with current data.
 sky65.out=out;work66.out=out
 sky65.page=lambda w,b,t,n: page(w,'67    /    FOUR ELEVATIONS',t,n)
 work66.page=lambda w,b,t,n: page(w,'67 / 09',t,n)
 work66.finish=lambda name,w,h,s,n,d:finish(name,w,h,s,n.replace('plan-66','plan-67'),d)
 sky65.finish=lambda name,w,h,s,n,d:finish(name,w,h,s,n.replace('views.png','B65/views.png'),d)
 sky65.skyline(p);work66.maps(p)
if __name__=='__main__':
 p=atlas(67);attach(p);prep(p);region(p);local67(p)

