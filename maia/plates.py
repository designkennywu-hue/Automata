from ink import *
from relief import elev
import contourpy
keys={
'J':('Station, moat, railway','The rail fan compresses the approach to the palace. At Iidabashi the line bends by water. Side streets turn with the banks and climb away.','Beyond Narimasu, the fine grid breaks into strips. Field tracks cross open ground before dense roofs return around a merchant street.','Keep several busy knots. Use the farm detour to study wet ground, not as proof that Kawagoe is isolated.'),
'T':('A turn back to the basin','Go north through Tanzi to Fengyuan. Return south along the developed side of the hills to Wufeng. Only then turn east up the valley.','Rail orders the first three centres. Mountain shoulders pinch the through road. In Puli the grain changes again, from field paths to a market grid.','Keep the detour visible. A drawing with Fengyuan midway along one eastbound avenue would get the terrain wrong.'),
'I':('Radials become a canal road','Spokes converge around the Duomo. At Porta Ticinese the grain pivots. Beyond the rail yard, the canal pulls long plots southwest.','Gaggiano is a knot, then irrigated land opens up. The Ticino separates the last urban approach from Vigevano and its enclosed square.','Let water and freight set different block depths. Concentrate through traffic at the crossing, off the square.'),
'D':('Two markets and a long interval','The Pegnitz splits the old centre. The southern rail yards cut across the spokes. Large works and garden plots intervene before smaller roofs.','Schwabach and Gunzenhausen interrupt the journey. Beyond the upland the route enters the open Ries, then turns into a separate ring of streets.','Preserve the sense of leaving one catchment and finding another. Keep an outer approach between the first fields and the historic gates.'),
'S':('Several centres, two banks','Teheran-ro carries offices along a long ridge of tall fronts. Small residential and business plots fill its flanks. COEX occupies a much bigger site.','Banpo is a separate river park behind a fast road. Cross the Han and the ground rises again before the older lanes of Jongno.','Give the skyline a public route to water through intervening streets. Move the financial core closer only if the approach survives.')}
def sheet(a):
 k=a.k;W,H=2550,1810
 cs=[i for i in windows()if i[0]==k]
 s=head(W,names[k],'Every window is 1,000 × 1,000 m. Grid north up. Compare shapes first, then use the register for sample sizes and missing tags.',k+'   /   STREET FABRIC')
 for j,c in enumerate(cs):
  q=load(c);x=46+j%4*620;y=207+j//4*748
  f=Frame(x,y+47,584,584,*xy(k,q['lon'],q['lat']),1000)
  s+=badge(x+19,y+9,c,20,teal)+label(x+54,y+17,q['name'],26,ink,1)+label(x+581,y+16,q['zone'],19,mut,0,'end')
  s+=f.map(a)+bar(x+18,y+610,'200 m',116.8)
  s+=label(x,y+663,'Street km   '+str(q['roadKm'])+'       Roof   '+(str(q['roofPct'])+'%' if k!='T' else 'unknown')+'       Green   '+str(q['greenPct'])+'%',19,ink,1)
  s+=label(x,y+697,('Fields  m²     '+txt(q['fieldM2']) if c[1]=='6' else 'Junction spacing  m      '+txt(q['junctionM'])),19,mut)
 if k=='S':
  x=1286;y=955
  s+=label(x,y+16,'A large block can hide small streets',26,ink,1)
  s+=paragraph(x,y+73,'Between Gangnam and Yeoksam, a documented 850 × 750 m block contains about 1,340 plots. More than one in three fall between 200 and 300 m².',45,22,31)
  s+=paragraph(x,y+274,'Secondary streets measure 4, 6 and 8 m. Keep tall fronts on the avenue. Leave room behind them for deliveries, small firms and homes.',45,22,31)
  s+=label(x,y+504,'SeMA   /   The FAR Game, pp. 34–37',19,teal,1)
 x=1906;y=955
 s+=label(x,y+16,'How to read the squares',26,ink,1)
 for i,(title,body) in enumerate([('Spread','Small / middle / large are the 10th, 50th and 90th percentiles. A dash means unknown.'),('Coverage','Green includes mapped recreation and woodland. Blank paper can mean missing data, especially for roofs in Taiwan.'),('Height','Dark ink means a reported height of at least 50 m or 15 levels. Other roofs can lack height data.'),('Scale','Line weights identify streets by class. Measured widths and plot evidence are in the tables.')]):
  s+=label(x,y+75+157*i,title,21,teal,1)+paragraph(x,y+108+157*i,body,51,20,26)
 s+=legend(46,1723)+credit(W,H,'Building footprints and surface streets   /   mapped shares only')
 render(shots/'zones'/(k+'.png'),W,H,s)
def terrain(f,k):
 x,y,X,Y=f.b;u,v=np.meshgrid(np.linspace(x,X,270),np.linspace(Y,y,268));h=elev(k,u,v)
 levels={'D':40,'T':160,'J':12,'S':35,'I':10};step=levels[k]
 cg=contourpy.contour_generator(x=u[0],y=v[:,0],z=h)
 s=box(f.x,f.y,f.w,f.h,'#f4eedb')
 for level in range(int(h.min()//step+1)*step,int(h.max()),step):
  for p in cg.lines(level):
   if len(p)>5:s+=path(points(zip(*f.pos(p[:,0],p[:,1]))),'none','#bfae8f',.82)
 return s,step
def region(a):
 k=a.k;W,H=2130,1590;w=1300;h=1085
 cs=[c for c in windows() if c[0]==k]
 pts=np.array([xy(k,*v[1:3])for c,v in windows().items()if c[0]==k])
 if k!='S':
  q=json.loads((cache/(k+'.trace')).read_text());line=sh.from_geojson(q['line'])
  span=np.vstack([pts,sh.get_coordinates(line)])
  sub=f"{q['km']:.1f} km along connected roads     /     {q['straight_km']:.1f} km straight between snapped ends     /     study trace, not driving directions"
 else:
  span=pts;sub='Six windows across the capital. The section links Yeoksam to Jongno directly. The red dashes show a cut, not a route.'
  line=sh.LineString([pts[1],pts[3]])
 mn=span.min(axis=0);mx=span.max(axis=0);cx,cy=(mn+mx)/2
 width=max(mx[0]-mn[0],(mx[1]-mn[1])*w/h)*1.17
 f=Frame(46,203,w,h,cx,cy,width);rel,step=terrain(f,k)
 s=head(W,names[k],sub,k+'   /   REGION')+f.map(a,'region',rel)
 s+=f.geom(line,'none',snow,7)+f.geom(line,'none',red,4,'stroke-dasharray="10 8"' if k=='S' else '')
 occupied=[]
 for j,((u,v),c) in enumerate(zip(pts,cs)):
  x,y=f.pos(u,v);X,Y=x,y
  for r in [0,51,82,113,146]:
   for di in [0,math.pi,1.57,-1.57,.786,-.786,2.35,-2.35]:
    X,Y=x+r*math.cos(di),y+r*math.sin(di)
    if 70<X<1323 and 230<Y<1250 and all(math.dist((X,Y),o)>46 for o in occupied):break
   else:continue
   break
  occupied.append((X,Y))
  s+=box(x-500*f.p,y-500*f.p,1000*f.p,1000*f.p,'none',teal,2)+stroke(x,y,X,Y,ink,1.9)+circle(x,y,4,teal)+badge(X,Y,c,19,teal)
 dist=10000 if width>70000 else 5000 if width>30000 else 2000
 s+=bar(69,1262,str(dist//1000)+' km',dist*f.p)+box(62,218,90,35,snow)+label(78,243,'N   ↑',20,ink,1)
 x=1404;t,*p=keys[k];s+=label(x,240,t,35,ink,1)
 for i,c in enumerate(cs):
  z=load(c);y=300+43*i;s+=label(x,y,c,21,teal,1)+label(x+65,y,z['name'],21,ink,1)+label(x+675,y,z['zone'],20,mut,0,'end')
 for i,c in enumerate(['Read the route' if k!='S' else 'The avenue','Where the grain changes','What to carry forward']):
  y=653+201*i;s+=stroke(x,y-33,x+675,y-33,'#a6b5b5')+label(x,y,c,23,teal,1)+paragraph(x,y+36,p[i],62,21,28)
 s+=label(x,1273,'Land contours every '+str(step)+' m   /   grid north up',18,mut)
 if k=='S':
  u,v=sh.get_coordinates(sh.line_interpolate_point(line,np.linspace(0,line.length,400))).T;heights=elev(k,u,v)
 else:heights=np.array(q['elevations'])
 bot=1481;top=1364;lo=int(heights.min());hi=int(heights.max());arr=np.stack([np.linspace(48,1346,len(heights)),bot-(heights-lo)/(hi-lo)*(bot-top)],axis=1)
 s+=label(45,1332,'GROUND PROFILE   /   '+str(round(line.length/1000,1))+' km     •     '+str(lo)+' to '+str(hi)+' m     •     vertical scale exaggerated',19,ink,1)
 s+=path(points(arr)+f'L1346 {bot}H48Z','#c1d5b3')+path(points(arr),'none',teal,2.6)
 for i in range(5):s+=label(48+324*i,1510,str(round(i*line.length/4000,1)),15,mut,0,'start' if i==0 else 'end')
 for i,(n,c) in enumerate([('Street trace' if k!='S' else 'Section',red),('Main road','#b8835f'),('Surface rail',rail),('Water',sky),('Agriculture',field),('Green',leaf),('Settlement','#d0c5b9'),('Large site','#ebcebc')]):
  X=x+i%3*221;Y=1354+i//3*55;s+=box(X,Y-16,26,15,c)+label(X+38,Y,n,19,mut)
 s+=credit(W,H,'Relief from AWS Terrain Tiles   /   city ID marks a 1 km window')
 render(shots/'routes'/(k+'.png'),W,H,s)
if __name__=='__main__':
 for k in sys.argv[1:] or 'SDITJ':
  a=Atlas(k);sheet(a);print(k,'zones',flush=True);region(a);print(k,'region',flush=True);del a
