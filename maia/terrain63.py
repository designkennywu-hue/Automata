from survey63 import *
import contourpy
p=init();a=np.load(home/'levels-63.npz')['metres'];q=json.loads((out/'levels.json').read_text())
def register():
 rows=[('Semmering','[UNESCO p.29](https://whc.unesco.org/uploads/nominations/785.pdf#page=29)','61% at 20–25‰ maximum inclines','Rail profiles','Use ≤ 2.5%, lower where stations cluster'),('Mountain freeway','[FHWA guide p.20](https://highways.dot.gov/sites/fhwa.dot.gov/files/2022-06/appendix-l-user-guide.pdf#page=20)','Usually under 6%, some over 7%','North and east climbs','Project limits 6% freeway, 7% approach roads'),('Nuremberg gardens','[Green space plan p.26](https://www.nuernberg.de/imperia/md/umweltamt/dokumente/umweltplanung/1gutachterbericht_gfk.pdf#page=26)','8,334 leases, 393 m² mean, 7 m² per resident','Food plots','Break large holdings into leases or restore non-garden purposes')]
 for h in q['real']:
  x,y=h['centre'];r=h['metres'];rows.append((h['name'],f'[Terrarium z12](https://registry.opendata.aws/terrain-tiles/) · [centre]({uri(x,y)})',f"{h['span']} km across, {min(r):.1f}–{max(r):.1f} m",'Terrain sections','Use the shape of the slope. Preserve the B71 frame and local relief.'))
 refs('B63 · Grades, landmarks and land',rows)
def chain(l,w,centre):
 d=centre if type(centre)==float else l.project(P(centre))
 d=np.clip(d,w/2,l.length-w/2)
 return substring(l,d-w/2,d+w/2)
def mark():
 # Site, orientation tier, proposed crown height over grade, road, view, context and access.
 target=[
 ('Spur fort',(.34,.79),1,21,'Old bridge',(.80,.59),'Orchard on the spur. Lift from the road gallery, stairs on rock.','D1'),
 ('Exchange', (1.47,-.52),1,201,'Bond',(1.91,-.16),'Tower court about 500 m inland. Cars stop on the inland front.','S1'),
 ('Clock hall',(-4.26,3.06),1,54,'Market road',(-3.89,2.92),'A clock over the walled square. Deliveries from the east.','D7'),
 ('Train shed',(.70,-1.19),2,31,'Central north',(.72,-.87),'Platform canopy. Lifts from the north concourse.','J1'),
 ('Cooler stack',(-2.21,-1.16),2,68,'Works sidings',(-2.39,-.85),'Long yard at the freight branch. Bot gate west of the gantry.','D3'),
 ('Weir house',(1.93,.61),2,19,'Leat',(1.79,.46),'Sluice court above the bend. Bot gate on the bypass.','T3'),
 ('Paddock stand',(.62,-2.29),2,23,'Racecourse',(.45,-2.27),'Stable yard above the field. Gate below the stand.','D2'),
 ('Booksellers arch',(-.73,-.51),3,9,'Bindery',(-.67,-.48),'A narrow print court. Walk in from the arcade.','T2'),
 ('Lantern canopy',(.69,-.64),3,13,'Toll',(.61,-.70),'Market crossing. Bots under cover, cars at the kerb.','S4'),
 ('Nursery roof',(1.31,-2.18),3,8,'West nursery',(1.38,-2.19),'Glass span between practice ground and beds. Loading gate west.','D4')]
 ans=[]
 for j,(n,xy0,tier,h,street,eye,setting,code)in enumerate(target):
  s=P(xy0)
  if j not in [0,3,4]:
   # Keep an actual address patch clear of street centrelines.
   b=min(p.blocks,key=s.distance)
   s=nearest_points(s,b.buffer(-.006) if not b.buffer(-.006).is_empty else b.representative_point())[1]
  if j==3:s=P(.70,-1.161)
  if j==4:s=P(-2.24,-1.192)
  if not j:g=p.paths[9];u=P(g.coords[-1]);reach=g
  else:
   k=p.stree.nearest(s);g=p.st[k];u=nearest_points(g,s)[0];reach=L([u,s])
  v=nearest_points(p.st[p.stree.nearest(P(eye))],P(eye))[0]
  line0=samp(L([v,s]),.005);x=app(a[0],line0)
  base0=float(x[-1]);e=float(app(a[1],[pt(v)])[0]+1.65)
  crown=base0+h;rise=max(0,float((x-np.linspace(e,crown,len(x))).max())+1)
  ans.append(dict(name=n,tier=tier,xy=pt(s).tolist(),gate=pt(u).tolist(),path=geo(reach),road=['Old bridge road','Portico','Clock lane','North gate lane','South works lane','Leat bypass','Stand lane','Bindery','Old bridge road','West nursery'][j],roadIndex=int(p.stree.nearest(u)),eye=pt(v).tolist(),height=h,base=base0,context=setting,ref=code,raiseEyeM=round(rise,2),lengthM=round(1000*reach.length,1)))
 write(out/'anchors.json',ans);return ans
def chart(x,y,w,h,data,name,span,dy=None,extra=None,where=None):
 d=np.array(data);low=d.min() if extra is None else min(d.min(),min(extra))
 low=np.floor(low/5)*5-5;gain=(h-59)/dy
 s=box(x,y,w,h,'#fbfaf5')
 pt0=lambda r:np.c_[x+np.linspace(0,w,len(d)),y+h-12-(np.array(r)-low)*gain]
 co=pt0(d)
 for r in np.arange(low,low+dy,100 if dy>400 else 50 if dy>100 else 20):
  a0=y+h-12-(r-low)*gain;s+=stroke(x,a0,x+w,a0,'#d9dfda',1)
 s+=path(points(np.r_[co,[[x+w,y+h],[x,y+h]]])+'Z','#b8ceac')+path(points(co),'none',teal,3)
 if extra is not None:
  ex=pt0(extra)
  for i in range(len(d)-1):
   c='#682f54' if d[i]-extra[i]>18 else '#ba532f' if extra[i]-d[i]>4 else '#15415c'
   s+=stroke(*ex[i],*ex[i+1],c,5)
 if where:
  for j,t in where:
   u,v=co[j];s+=circle(u,v,7,red)+label(u,y+65,t,19,red,1,'middle')+stroke(u,y+73,u,v-10,red,1.5)
 return s+label(x+16,y+30,name,23,ink,1)+label(x+w-15,y+30,f'{min(d):.0f}–{max(d):.0f} m    /    {span:g} km',20,mut,1,'end')
def section():
 w,h=3000,2390
 s=page(w,'63    /    02','Across the basin, over the spur','The same horizontal and vertical scales within each pair. Pale green is the land. Each baseline starts just below its lowest point. Heights in metres.')
 u=pt(p.bridge.centroid);v=P(p.z['fort']);r0=pt(v)-u;r0/=np.linalg.norm(r0)
 strong=max(q['profiles'],key=lambda r:r['peakPct'])
 runs=[(L([(-7,5.22),(7,5.22)]),'A     North ridge',None),(L([(.34,-7),(.34,7)]),'B     Dairy to north pass',None),(L([u-r0*.47,u+r0*1.13]),'C     Bridge to fort',None),(chain(p.net[strong['kind'].split()[0]][int(strong['kind'].split()[1])],4,strong['at']),'D     Steepest main approach',1),(chain(p.rail[0],4,(-4.54,2.6)),'E     Old Town railway',2)]
 data=[]
 for j,((g,t,k),b)in enumerate(zip(runs,q['real'])):
  pts=sh.get_coordinates(sh.line_interpolate_point(g,np.linspace(0,g.length,401)));z=app(a[0],pts);deck=app(a[k],pts)if k else None
  dy=np.ceil((max(np.ptp(z),np.ptp(b['metres']))+25)*1.13/10)*10
  y=215+j*422
  s+=chart(48,y,1430,359,z,t,b['span'],dy,deck,[(118,'Bridge'),(242,'Fort')]if j==2 else None)+chart(1519,y,1430,359,b['metres'],b['name'],b['span'],dy)
  s+=label(53,y+390,f"Vertical interval {int(dy)} m     /     Endpoints {showxy(pts[0])} to {showxy(pts[-1])}",20,mut)
  s+=label(1523,y+390,f"Terrain Tiles    •    z12     /     {b['centre'][1]}° N    {b['centre'][0]}° E",20,mut)
  data.append(dict(section=t,axis=geo(g),terrain=z.round(2).tolist()))
 write(out/'cuts.json',data)
 finish('sections',w,h,s,'AWS Terrain Tiles   /   Burnt orange is elevated, blue on grade or shallow cut, plum in tunnel. Section D follows a road, E a railway.')
def showxy(v):return f'({v[0]:.2f}, {v[1]:.2f})'
def profiles():
 w,h=2890,2270;s=page(w,'63    /    03','Through the passes and station yards','Blue marks a bench or open cut, plum a covered section and orange a raised deck. Grey-green is the land or the normal water level. Each panel fits its line.')
 for j,b in enumerate([q['profiles'][i] for i in [0,1,2,6,7,8,10,22]]):
  u=np.array(b['samples']);x=45+j%2*1425;y=221+j//2*492
  d=np.ptp(u[:,2:])+22
  s+=chart(x,y,1368,395,u[:,2],b['kind'].title()+'    /    peak '+f"{b['peakPct']:.2f}%",round(b['spanKm'],2),d,u[:,3])
  s+=label(x,y+431,f"Deepest cover {b['cutM']:.1f} m    /    Largest rise over land or water {max(0,b['fillM']):.1f} m    /    Peak at {showxy(b['at'])}",22,mut)
 finish('grades',w,h,s,'Elevation sample every 9 m or closer. Cut at 0–18 m, tunnel above 18 m of cover. Structure depth and pier spacing are design allowances.')
if __name__=='__main__':register();mark();section();profiles()
