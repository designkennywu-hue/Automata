"""Close plans and the edge test, independent of the regional styling."""
from plates68 import *
edge_views=[('Copper Row',(-2.85,-1.43),'D',(-3.1,-2.7),'Nuremberg    /    goods tracks','The works keep one long yard. Where the rail line clips the field, the last plot narrows.'),
 ('Reservoir',(1.83,2.963),'I',(1.8,2.56),'East of the Ticino    /    village road','Follow the catch drain on the left, then the old lane below the crossroads on the right.'),
 ('College',(1.71,-3.55),'I',(2.3,3.5),'Ticino plain    /    rail and roadside','The north and south leases end at different depths. The through road continues between fields.')]
woods_views=[('Mill valley',(-1.646,4.138),'I',(-2,1),'Ticino    /    river meadow','A hay cut stops the wood west of the stream. A narrow side gully carries trees downhill.'),
 ('Brick road',(4.64,1.8),'D',(4.72,-2.37),'Nuremberg    /    forest road','The edge above the road follows a working meadow. The grazed hollow at the top left breaks into smaller bays.'),
 ('South ridge',(-1.847,-4.955),'I',(4.45,-2.85),'Ticino    /    side channel','On the right, the field reaches the bank. Across the ridge, grazing opens small bays beside the road.')]
def data68():
 v=json.loads((out/'baseline.json').read_text());audit=json.loads((out/'audit.json').read_text());v['B68']=audit['measurements'];return v
def views(r,q,woods=False):
 rows=woods_views if woods else edge_views
 old=finalmap();prior=basecol(old);v=data68()
 d=713;w=2332;h=2835;span=2.25 if woods else 1.8
 s=header(w,'B68    /    '+('FOREST LIMITS'if woods else'BUILT EDGE'),'Where the clearing stops' if woods else 'Who owns the last strip?',f'Each window spans {span:g} km. North is up. '+('Deep green lines mark a surveyed clearance. Gold marks the margins of a grazed cut.'if woods else'Red marks the lengths caught by the stair test. Fine ochre lines show the holdings beyond the built edge.'))
 real={k:control(k)for k in ['I','D']}
 for m,(n,p,k,u,title1,why)in enumerate(rows):
  y=264+829*m
  for j,(z,t,kk)in enumerate([(old,n+'    /    B62','B62'),(r,n+'    /    B68','B68'),(real[k],title1,k)]):
   x=55+j*753
   f=Frame(x,y,d,d,*(u if j==2 else p),span);b=B(*f.b)
   a=dict(z)
   if j<2:a['plots']=pick((prior if j==0 else q)['plots'],b)
   g=panel(f,a,wood=woods,roads_only=woods)
   if not woods:
    g+=f.geom(pick(a['highway'],b),'none','#b76744',3)
    g+=haloed(f,pick([L(l)for l in v[kk]['stairs']['locations']],b),4.7,terra)
   elif j==1:
    def edge(key,d):
     boundary=q['causes'][key].boundary.intersection(b)
     return boundary.intersection(a['wood'].boundary.intersection(b).buffer(d))
    g+=f.geom(edge('meadow',.001),'none',pine,4.5)
    g+=dashed(f,edge('grazed',.065),3.8,'#b57724','8 7')
   s+=label(x,y-18,t,26,ink,1)+f.border(g)+ruler(f,500)
  s+=label(56,y+d+41,why,23,ink,1)
 key=[('Wood','#76a486'),('Cut for hay',pine),('Pasture limit','#b57724'),('Water','#7eb6cd'),('Built','#c6b29c'),('Dense city','#97a5a1'),('Road','#c16430')]if woods else [('Repeated step',terra),('Street',mainink),('Holding','#bfae80'),('Water','#7eb6cd'),('Built','#c6b29c'),('Dense city','#97a5a1'),('Rail',trackink)]
 s+=legend62(55,h-102,key,316,23)
 render(out/('forest.png' if woods else 'city-edge.png'),w,h,s+credit(w,h,'Unmapped ground is pale. '+('Pasture line shows the grazing limit within 65 m of woodland. Minor streets omitted.'if woods else 'The stair test measures the outside of all built land, including gaps. Trees omitted.')))
def checks(r):
 w=2550;h=1796;d=588;v=data68()
 s=header(w,'B68    /    TWO CHECKS','Which borders change most?','Every map is 12 km across. The rows underneath use the same measurements as the drawings. Open the close views to see individual turns.')
 s+=label(55,239,'01     /     Red marks runs of three or more alternating right turns. The small circles sample forest edges every 200 m.',24,ink,1)
 for j,(k,name,o)in enumerate([('B62','Before',finalmap()),('B68','Proposed',r),('I','Vigevano',control('I')),('D','Nuremberg',control('D'))]):
  x=54+614*j;f=Frame(x,336,d,d,0,0,12);a=v[k]['stairs'];b=v[k]['forest']
  g=box(x,336,d,d,'#f7f5ec')+f.geom(o['built'],'#afb7b2')+f.geom(o['wood'],'#c8dac4')+f.geom(o['water'],'#a8cdd5')
  for u,y,z in b['samples']:
   if z<.25 or z>2.5:g+=circle(*f.pos(u,y),1.63,blue if z<.25 else ochre,'none',0)
  g+=f.geom([L(l)for l in a['locations']],'none',terra,3.1)
  s+=label(x,309,name,30,pine if k=='B68' else ink,1)+f.border(g)+ruler(f,1000)
  col=terra if k=='B62' else pine
  s+=label(x,1009,f"{a['pct']:.2f}%",47,col,1)+label(x+205,1002,'of built edge in steps',23,ink)
  s+=box(x,1033,d,13,'#e5dccd')+box(x,1033,d*a['pct']/14,13,col)
  s+=label(x,1091,f"{a['steps']} treads over {a['km']:.1f} km of border",23,mut)
  s+=label(x,1247,f"{b['CV']:.3f}",47,col,1)+label(x+205,1241,'variation in roughness',23,ink)
  left=0
  for num,c in [(b['calm'],blue),(100-b['calm']-b['torn'],'#c5ccbb'),(b['torn'],ochre)]:
   s+=box(x+left,1275,d*num/100,24,c);left+=d*num/100
  s+=label(x,1345,f"{b['calm']:.1f}% calm     /     {b['torn']:.1f}% rough     /     {b['n']:,} runs",22,mut)
 s+=stroke(54,1139,w-54,1139,mut)+label(54,1180,'02     /     A high score means the amount of fine detail changes more from one stretch of forest to another.',24,ink,1)
 s+=legend62(54,1435,[('Steps',terra),('Calm',blue),('In between','#c5ccbb'),('Rough',ochre),('Built','#afb7b2'),('Wood','#c8dac4'),('Water','#a8cdd5')],331,24)
 s+=label(54,1516,'Reading the tests',31,ink,1)
 s+=put('Use the larger real share of repeated steps as the ceiling, 7.013%. Measure each turn within 12° of square on a line simplified by 4 m. Adjacent legs must reach 10 m and the tread can extend up to 180 m.',54,1568,91,24,34)
 s+=put('Use the smaller real variation as the floor, 1.071. Compare ten straight 20 m chords with a 200 m walk along the edge. Under 0.25% loss is calm. Over 2.5% is rough. Variation is the standard deviation divided by the mean loss.',1300,1568,90,24,34)
 render(out/'checks.png',w,h,s+credit(w,h,'Use original land-use polygons. Omit the frame. The real sources have different mapping detail. Intermediate forest runs appear in the bars only.'))
if __name__=='__main__':
 r,q=current();views(r,q);views(r,q,True);checks(r)
