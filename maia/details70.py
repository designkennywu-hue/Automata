"""Detail sheets for the frozen window, edge repairs and closed blocks."""
from pairs70 import *
def edges():
 w=2750;h=2780
 s=header(w,'B70     /     POCKETS','Six grounds and the streets around them','1 km wide each. Green marks the ground. Fine lines on the right show the provisional plots. The gold dash follows the limit of the saved Central plan.')
 for j,(i,p,line)in enumerate([
  (15,(1.44,-2.087),'The practice ground keeps a full circuit. Nursery streets avoid the growing beds to its south.'),
  (17,(-1.929,.405),'A passage separates the court and the kitchen gardens. A bent street follows their upper edge.'),
  (19,(2.50,1.188),'Tram court and the estate green face different streets. The north–south lanes keep the centre of each ground clear.')]):
  for k in range(2):
   x=54+1340*k;y=266+823*j
   f=Frame(x,y,1300,674,*p,1)
   s+=label(x,y-24,names69[i]+'     /     '+('Final' if k else 'Saved trial'),30,ink,1)
   if k:z=plan(f,False,True)
   else:z=m.land(f)+street(f,U)
   z+=f.geom(W.boundary,'none','#96552d',4,'stroke-dasharray="13 11"')
   for ix,(t,g) in enumerate(b68['grounds'][i]):z+=badge(*f.pos(*pair(g.centroid)),2*j+ix+1,20,pine)
   s+=f.border(z)+ruler69(f,100)
  s+=label(54,y+716,line,27,mut)
 finishSheet('grounds',w,h,s,'1  Practice ground      2  Growing beds      3  Court      4  Kitchen gardens      5  Tram court      6  Estate green')
def hard():
 w=2700;h=2300
 s=header(w,'B70     /     CONNECTIONS','At the pit, the west exit and the trial boundary','The two versions in each row are at the same scale. Red marks the earlier route. Dark green follows the new line.')
 for j,(title,p,span,caption)in enumerate([
  ('Union Street    /    900 m',(2.687,-2.29),.9,'Union turns west of the pit. Brown marks the older stretches on pit land. Their levels remain open.'),
  ('Exit 2    /    260 m',(-3.492,-2.232),.26,'An 88 metre bend replaces the sharp turn. The largest sideways change is 4.09 m. The ramps stay in place.'),
  ('Western edge of Central    /    850 m',(-.43,-.671),.85,'The dashed line marks the edge. The streets to its right are identical. Through lanes join from the west.')]):
  for k in range(2):
   x=54+1310*k;y=266+661*j
   f=Frame(x,y,1277,517,*p,span)
   s+=label(x,y-22,title+'     /     '+(['B69' if j<2 else 'Saved trial','B70'][k]),27,ink,1)
   z=plan(f,not k,k==1,dots=False) if j<2 or k else m.land(f)+street(f,U)+haloed(f,pick(railways,B(*f.b)),f.p*.009,trackink)
   if j<2:
    l=next(g for t,c,g in [rec,book][k]if t=='Union') if j==0 else min([R,V][k]['avenue'],key=lambda g:g.distance(P(p)))
    if not j:
     z+=f.geom(pit.boundary,'none','#7e573a',3.8,'stroke-dasharray="10 6"')
     for t,c,g in (book if k else rec):
      if t in ('Brick pit','Kiln frontage','Orchard lane','Goods west') and g.intersects(pit):z+=f.geom(g.intersection(pit),'none','#96552d',6)
    z+=f.geom(l,'none',[red,pine][k],7.5 if not j else 12)
   else:z+=f.geom(W.boundary,'none','#985117',5,'stroke-dasharray="14 10"')
   s+=f.border(z)+ruler69(f,50 if j==1 else 100)
  s+=label(54,y+559,caption,25,mut)
 finishSheet('joins',w,h,s,'North up    /    Western junctions remain 124 m and 267 m clear of water. The trial boundary carries no new road of its own.')
if __name__=='__main__':edges();hard()
