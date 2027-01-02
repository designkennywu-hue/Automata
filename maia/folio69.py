from plates69 import *
def boundary():
 w=2640;h=2452;s=header(w,'B69    /    15     +     SETTLEMENT','Where the gardens end','1.2 km across each view. Red shows land released since B68. Turquoise shows new holdings. The street layout belongs to B69.')
 for i,(title,x,y,t)in enumerate([
  ('Garden Town',-.364,2.38,'The new lane returns to the orchard road.'),
  ('South Common',-.019,-2.684,'The allotment road takes the last wedge.'),
  ('East Halt',2.58,1.16,'The low edge meets the head race.'),
  ('Glasshouse',1.454,-1.978,'The practice keeps a yard behind the nursery.'),
  ('Rail sidings',2.198,-1.393,'Keep the north yard and drop the sliver across the line.'),
  ('Spindle',-1.975,.368,'The last gardens turn back at the new street.'),
  ('West repair yards',-4.439,-1.943,'A lane reaches the last sheds south of the railway.'),
  ('College',1.553,-3.54,'Halls cluster off two side streets below the highway.'),
  ('East stop',5.297,-1.61,'Keep the cottages and leave a break by the dyke.')]):
  u=54+i%3*859;v=266+i//3*698;f=Frame(u,v,810,546,x,y,1.2)
  z=land(f)
  for l,m,c in [(b68,r,'#ce5332'),(r,b68,'#1c9f90')]:
   z+=f.geom(clip(f,l['built'].difference(m['built'])),c,'none',0,'opacity=".90"')
  z+=transit69(f,R)
  s+=label(u,v-21,title,27,ink,1)+f.border(z)+ruler69(f)+label(u,v+39+f.h,t,21,mainink)
 save('back-lines',w,h,s+foot69(w,h,'The two edge tests count 0.671% near square and 5.357% with skew included. Both stay below the higher real edge.'))
def cover():
 w=2500;h=3912
 s=header(w,'B69    /    REVIEW','Maia     /     From the river to the farms','The street network, the two revised crossings and eight measured places. The last row compares the two B69 surveys.')
 files=['region','streets-only','street-size','before-after','market','exchange','highway','seam','loops','fringe','crossings','districts','jackson','escalon','back-lines','trial','suburbs','work']
 titles=['The valley','Without names','Road sizes','Two plans','Station streets','The bank walk','Beside the highway','Where the grids meet','Orchard estate','The last street','Slip roads','Which district?','Jackson Road','Escalon','How much moved?','First trial at Reservoir','Six edges, twice','Six districts, twice']
 for i,(n,t) in enumerate(zip(files,titles)):
  x=54+(i%3)*808;y=217+(i//3)*598
  thumb=cache/('plate69-'+n+'.jpg')
  run(['sips','-s','format','jpeg','-s','formatOptions','94','-Z','840',str(out/(n+'.png')),'--out',str(thumb)],check=True,capture_output=True)
  s+=box(x,y,772,506,'#e9e9de')+embed(thumb,x+5,y+5,762,496)+label(x,y+547,t,24,ink,1)+label(x+770,y+547,n+'.png',18,pine,1,'end')
 fn=cache/'sheet69.png'
 render(fn,w,h,s+credit(w,h,'2D only    /    Original map sources in the field register.'))
 run(['sips','-s','format','jpeg','-s','formatOptions','94',str(fn),'--out',str(out/'sheet.jpg')],check=True,capture_output=True)
if __name__=='__main__':boundary();cover()

