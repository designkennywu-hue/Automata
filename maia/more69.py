"""Pairs from both B69 surveys. The same area appears under both plans."""
from banks69 import first69
import maps69 as m
from maps69 import *
A,p=first69()
nearby=[
 ('01   Old clay pit',3,-2.6,'Roads cross the former pit. The new curve clips the western edge.'),
 ('02   College',1.5,-2.9,'Library and lecture courts take access from the older road.'),
 ('03   Wool',-2.4,.75,'A bent lane returns to Steam Street below the mill.'),
 ('04   East Weir',1.5,.55,'The lock road and stepped lanes follow the bend in the bank.'),
 ('05   Kiln Yards',3.6,-1.5,'A second frontage winds back to the firing road.'),
 ('06   Mill halt',-1.985,3.357,'The cider yard has a second approach and the malt house has a court.')]
history=[
 ('B',1.472,-.55,'A trading hall with a curved approach. Look for the older dock road.'),
 ('D',-.848,-.733,'Print shops and a short passage in the angle beside the tracks.'),
 ('I',-.386,-.406,'A pair of delivery courts between a bend in the quay and the mills.'),
 ('J',3.091,.555,'Two curved streets land at different points on the lime road.'),
 ('K',-1.652,-1.581,'An open weighing yard below the goods line.'),
 ('T',1.904,.787,'Mill streets come round a fork and turn towards the water.')]
def pairs(blind):
 w,h=3040,2745
 s=header(w,'B69    /    SECOND SURVEY     +     '+('17' if blind else '16'),'Six parts of town' if blind else 'A street for the last houses',
 'First survey on the left, revision on the right. Each square is 1 km across. '+('The letters match the unnamed district sheet.'if blind else 'Blue dots mark the ends of streets. Short walks are dashed.'))
 for i,(t,x,y,note) in enumerate(history if blind else nearby):
  u=54+(i%2)*1480;v=267+i//2*810
  for j,(roads0,g) in enumerate([(A,p),((R,E,paths,rec),r)]):
   v0,e0,h0,n0=roads0
   f=Frame(u+724*j,v,710,710,x,y,1.)
   if blind:z=box(f.x,f.y,f.w,f.h,snow)+f.geom(water,'#cde6ea')+f.geom(tracks,'#ddd5e0')+street(f,v0,True,True)
   else:
    m.R,m.r,m.E,m.paths=v0,g,e0,h0
    z=m.land(f)+m.transit69(f,v0)
    if i==0:z+=tag(f,(3,-2.59),'Old clay pit',23,ink)
   s+=f.border(z)+ruler69(f)
   s+=label(f.x,v-18,(t+'    /    First survey')if j==0 else 'Revised',25,mut if j==0 else pine,1)
  s+=label(u,v+747,note,23,ink)
 m.R,m.r,m.E,m.paths=R,r,E,paths
 save('work' if blind else 'suburbs',w,h,s+foot69(w,h,'North up     /     '+('Read the road shapes first. The key is in metrics.md.' if blind else 'The pit has little built land. Its road levels and the field and plot lines remain provisional.')))
if __name__=='__main__':
 pairs(False);pairs(True)
