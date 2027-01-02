"""The two test quarters. Main climb is drawn by hand points, the rest follows the rules."""
from quarter import *
import time,heapq
def both():
 return [Quarter('North Steps',(1300,2330),300,'villa',(1235,2360),[(1322,2005),(1318,2060),(1340,2115),(1318,2165),(1332,2215),(1300,2262),(1310,2305),(1272,2345),(1262,2395),(1240,2425),(1236,2475)],5),
         Quarter('Lantern Market',(1060,-1030),270,'market',(1090,-985),[(735,-1098),(800,-1082),(850,-1108),(900,-1112),(935,-1085),(985,-1075),(1030,-1035),(1085,-1022),(1135,-985),(1180,-990),(1240,-965),(1300,-975),(1385,-958)],8)]
def easiest(q):
 """Lowest steepest grade needed to drive from the ring to the top, by lane."""
 lanes=unary_union([q.bend(l.buffer(w/2-.6))for k,w,l in q.roads if w>3.4]);s=4;x0,y0,x1,y1=q.P.bounds
 X,Y=np.meshgrid(np.arange(x0,x1,s),np.arange(y0,y1,s));on=sh.contains_xy(lanes,X,Y);h=q.H(X,Y);d=mc(q.d,[(Y-q.o[1])/3,(X-q.o[0])/3],order=1);tj,ti=np.unravel_index(np.where(on,h,-1e9).argmax(),h.shape)
 cost=np.full(h.shape,np.inf);hp=[]
 for j,i in zip(*np.nonzero(on&(d<9))):cost[j,i]=0;heapq.heappush(hp,(0,j,i))
 while hp:
  c,j,i=heapq.heappop(hp)
  if c>cost[j,i]:continue
  for a in(-1,0,1):
   for b in(-1,0,1):
    y,x=j+a,i+b
    if(a or b)and 0<=y<h.shape[0]and 0<=x<h.shape[1]and on[y,x]:
     n=max(c,abs(h[y,x]-h[j,i])/(s*np.hypot(a,b)))
     if n<cost[y,x]:cost[y,x]=n;heapq.heappush(hp,(n,y,x))
 return cost[tj,ti]*100
def report(q):
 g=[]
 for k,w,l in q.roads:
  L=q.bend(l);t=np.arange(0,L.length,6);c=sh.get_coordinates(sh.line_interpolate_point(L,t));z=q.H(c[:,0],c[:,1]);g+=[(k,v)for v in abs(np.diff(z))/6*100]
 g=np.array(g);gy,gx=np.gradient(q.Hg,3);s=np.hypot(gx,gy)[q.ins]*100;m=q.bend(q.main);c=sh.get_coordinates(sh.line_interpolate_point(m,np.arange(0,m.length,15)));mh=q.H(c[:,0],c[:,1])
 print(q.name,'houses',len(q.houses),'was',len(q.gone),'lanes km',round(sum(l.length for _,_,l in q.roads)/1000,2),'| ground slope p50/p90',np.percentile(s,[50,90]).round(1),'| lane grade p50/p90/max',np.percentile(g[:,1],[50,90,100]).round(1),'| main climb',mh.round(0).astype(int).tolist(),'max %.0f%%'%(abs(np.diff(mh)).max()/15*100),'| easiest drive to top %.0f%%'%easiest(q),'| rise in patch',np.ptp(q.Hg[q.ins]).round(1),'| footing over 3 m',sum(h['base']-h['foot']>3.7 for h in q.houses),'max',round(max(h['base']-h['foot']for h in q.houses)-.7,1))
if __name__=='__main__':
 from PIL import Image,ImageDraw
 im=Image.new('RGB',(2000,1000),'white')
 for n,q in enumerate(both()):
  report(q);x0,y0,x1,y1=q.P.bounds;s=min(960/(x1-x0),960/(y1-y0));t=lambda c:[((x-x0)*s+20+n*1000,980-(y-y0)*s)for x,y in np.asarray(c)[:,:2]]
  d=ImageDraw.Draw(im);d.polygon(t(q.P.exterior.coords),fill='#8a8f92')
  for l in q.lots:
   for z in sh.get_parts(l):d.polygon(t(z.exterior.coords),fill='#d9d2c2')
  for g in q.gardens:
   for z in sh.get_parts(g):d.polygon(t(z.exterior.coords),fill='#8fb07a')
  for h in q.houses:d.polygon(t(h['p'].exterior.coords),fill={32:'#bc7956',31:'#ceb9a2',37:'#d7ccac',35:'#ac8d87',34:'#968b81',33:'#859baa'}[h['col']],outline='#333')
  for x,y,r in q.trees:a,b=t([(x,y)])[0];d.ellipse((a-r*s,b-r*s,a+r*s,b+r*s),fill='#4e7346')
  lo=int(q.Hg[q.ins].min()//4*4)
  import contourpy
  cg=contourpy.contour_generator(q.X,q.Y,np.where(q.d>0,q.Hg,np.nan))
  for v in range(lo,lo+60,4):
   for c in cg.lines(v):d.line(t(c),fill='#1060c0',width=1)
 im.save('maia/preview80/plan.png')
