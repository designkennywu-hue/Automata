"""Before / redrawn / on the ground. Every row shares one projection and scale."""
from region68 import *
import textwrap
from cuts import photo
terra='#b2462b';blue='#176577';ochre='#b58532';pale='#eee9dd'
def finish(w,h,note):return foot(w,h,note).replace('B62','B68')
def put(t,x,y,w,pt=23,dy=32,c=ink):
 return ''.join(label(x,y+i*dy,l,pt,c)for i,l in enumerate(textwrap.wrap(t,w)))
def ruler(f,m):return bar(f.x+23,f.y+f.h-20,str(m)+' m',m*f.p/1000)
def realkey(i):
 k,x,y,n=examples[i];a=Atlas(k);c=np.array(xy(k,x,y));nm={17:'Im Winkel',19:'Leipziger Straße',15:'Fuchshofstraße'}[i]
 _,t,g=a.read('street',rect(*c,800),True)
 return nm,sh.transform(g[[p.get('name')==nm for p in t]],lambda z:(z-c)/1000)
district={
 17:('spindle',(-1.98,.39),1.04,'680.8','Im Winkel, row houses','A cooperative took forest land for workers’ homes. Short branches open into courts. Long gardens occupy the backs, between the approach road and the railway.',
 'A through street crosses the feeder. The next street turns beside a small court. The two rows part at the gardens, and the rail path closes the pointed end.',
 'The same six corners repeat at the feeder, at the wet ground and beside the railway. None of the three changes the plan.'),
 15:('glasshouse',(1.733,-1.83),1.86,'685.8','Hauptstraße 32, older town centre','At Fuchshofstraße a nursery gave way to housing and a medical practice. The approach from the old centre meets a different grain of housing towards the railway.',
 'Keep the old delivery lane open from the main street to the orchard lane. Put the practice at the bend and retain a strip of growing beds. North of the junction the streets follow the rail yard.',
 'The linked squares assume one centre after another, even where the goods line leaves a shallow site.'),
 19:('east-halt',(2.864,1.312),1.6,'683.0','Nordostbahnhof, rail terminus','A planned estate grew out of a 1928 competition. The tram once approached Leipziger Platz. Shop fronts and an open strip lead into narrower residential streets.',
 'Put the tram court at the brook road. Let one shop street climb to the upper road. Turn the short side streets to face the hill where the usable shelf runs out.',
 'The loops have the same depth on both sides. They give no clue where to get off the tram or how to reach the uphill road.')}
def streetplate(i,r):
 file,p,span,ph,caption,story,plan,former=district[i];d=790;w=2546;h=1612
 ref=source(i,span+.02);nm,focus=realkey(i)
 s=header(w,'B68    /    DISTRICT    '+str(i+1),names[i]+'     /     '+headings[i],f'All three windows are {span:g} km across. North is up. The gold wash marks the study district. Turquoise on the real map picks out {nm}.')
 for j,(o,name)in enumerate([(finalmap(),'Before    /    B62'),(r,'Proposed streets    /    B68'),(ref,examples[i][3]+'    /    real')]):
  x=54+j*822;y=261
  f=Frame(x,y,d,d,*((0,0) if j==2 else p),span)
  g=panel(f,o,i)
  if j==2:
   g+=haloed(f,focus,4.2,blue)
   k,X,Y,n=examples[i];z=photo(ph)
   pt=(np.array(xy(k,z['x'],z['y']))-xy(k,X,Y))/1000
   g+=badge(*f.pos(*pt),'P',15,blue)
  if j==1:
   for z,(n,l)in enumerate(o['grounds'][i]):
    g+=f.geom(l,['#b04c28','#58804b'][z],snow,1)
    g+=badge(*f.pos(*pair(l.centroid)),z+1,14,[terra,pine][z])
  s+=label(x,y-21,name,31,[mut,pine,blue][j],1)+f.border(g)+ruler(f,200)
  a=[former,plan,story][j]
  s+=label(x,1110,['What went wrong','The street rule','Where it comes from'][j],27,ink,1)+put(a,x,1155,62,24,33)
  if j==1:
   for z,(n,l)in enumerate(o['grounds'][i]):
    s+=badge(x+17,1349+57*z,z+1,17,[terra,pine][z])+label(x+49,1357+57*z,n+'    /    '+format(l.area*1e6,',.0f')+' m²',24,ink,1)
  if j==2:
   s+=embed(cache/'photos'/(ph+'.jpg'),x,1312,254,210)+label(x+280,1355,'P    /    Photograph',20,blue,1)+put(caption,x+280,1392,37,22,30)
   s+=label(x+280,1491,'Wikimedia Commons   •   '+ph,19,mut)
 data=measures(source(i))
 s+=label(54,1344,'Real streets in the central 1.6 km square',24,blue,1)
 s+=label(54,1392,str(data['km'])+' km of streets, '+str(data['blocks'][0])+' closed blocks sampled',23)+label(54,1434,'Median block   '+format(data['blocks'][2],',.0f')+' m²',23)
 s+=legend62(54,1511,[('Street',mainink),('Path','#948666'),('Main road','#c16430'),('Rail',trackink),('Water','#7eb6cd'),('Roof on real map','#a4aba4')],241,20)
 render(out/(file+'.png'),w,h,s+credit(w,h,'P gives camera location. See references.md for the original file, photographer and licence. The proposed reserves are sites, with footprints still open.'))
def before(r,q):
 old=finalmap();d=1190;w=2520;h=2100
 s=header(w,'B68    /    THE SAME REGION','Three changes to the map','The bridge, river, park, railways and high roads stay in place. All three close views below use the same scale before and after.')
 for j,a in enumerate([old,r]):
  x=54+1220*j;f=Frame(x,266,d,d,0,0,12)
  s+=label(x,237,['B62    /    Before','B68    /    Proposal'][j],30,pine if j else mut,1)+simple(f,a)+ruler(f,1000)
  for n,(t,p,span,i) in enumerate([('Field edge',(1.853,2.958),1.25,None),('Spindle',(-1.98,.392),.88,17),('Mill valley',(-1.35,3.91),2.2,None)]):
   u=Frame(x+n*401,1534,386,386,*p,span)
   g=panel(u,a,i,wood=n!=0,roads_only=n==2)
   s+=u.border(g)+ruler(u,200)+badge(x+17+401*n,1500,n+1,17,pine)+label(x+48+401*n,1509,t,23,ink,1)
   s+=f.geom(B(*u.b),'none',snow,4)+f.geom(B(*u.b),'none',pine,2)+badge(*f.pos(u.b[0],u.b[3]),n+1,17,pine)
 s+=legend62(54,1990,[('Dense city',townink),('Other settlement',outerink),('Forest',forest),('Water',wet),('Railway',trackink),('Highway',clay),('Study district','#ebc287')],351,23)
 render(out/'before-after.png',w,h,s+finish(w,h,'12 km square. The three lower views are 1.25 km, 880 m and 2.2 km across. Trees omitted in the first close view to expose the plot line.'))
def motion(r):
 old=finalmap();d=1640;w=2520;h=1964
 f=Frame(54,215,d,d,0,0,12)
 s=header(w,'B68    /    OVERLAP','How much land changed hands?','Both boundaries are drawn in the same coordinates. A change from one built use to another stays grey on this map.')
 a,b=old['built'],r['built'];lost=a.difference(b);gained=b.difference(a)
 g=box(f.x,f.y,d,d,'#f2f0e7')+f.geom(water,'#bfdae0')+f.geom(a.intersection(b),'#859392')+f.geom(lost,terra)+f.geom(gained,'#136b60')
 g+=f.geom(roads,'none','#624927',.83)+f.geom(railways,'none',trackink,1.5)+f.geom(ways,'none','#a98674',2)
 s+=f.border(g)+ruler(f,1000)
 x=1760
 for j,(k,l,c)in enumerate([('Held in both',a.intersection(b),'#859392'),('Released',lost,terra),('Newly occupied',gained,'#136b60')]):
  y=259+j*145
  s+=box(x,y-27,32,32,c)+label(x+55,y,k,29,ink,1)+label(x+55,y+67,f'{l.area:.3f} km²',48,c,1)
 s+=label(x,766,'Net change',26,ink,1)+label(x,845,f'{b.area-a.area:+.3f} km²',64,pine,1)
 s+=put(f'The net figure hides the move. Together the red and green strips cover {lost.area+gained.area:.3f} km². About {100*(1-lost.area/a.area):.1f}% of the previous built area stays built.',x,928,46,27,39)
 for i,row in enumerate([('Built area','B62','B68'),('Dense city','dense','dense'),('Suburb','sub','sub'),('Rural','rural','rural'),('All','built','built')]):
  y=1205+75*i
  s+=stroke(x,y-46,w-65,y-46,mut,.8)+label(x,y,row[0],25,ink,i in [0,4])
  for j,n in enumerate(row[1:]):s+=label(x+461+195*j,y,n if not i else format([old,r][j][n].area,'.3f'),25,pine,i in [0,4],'end')
 s+=put('The financial centre is included in the dense city. Village land includes the walled town. A highway or rail cut can split a settlement into separate pieces.',x,1652,51,24,36)
 render(out/'movement.png',w,h,s+finish(w,h,'All areas in km². Changes use geometric differences before rounding. The proposal keeps the full 12 × 12 km extent.'))
if __name__=='__main__':
 r,q=current();before(r,q);motion(r)
 for i in names:streetplate(i,r)

