from jobs66b import *
def profiles(p):
 prep(p);w=2900;h=2100;s=page(w,'66 / 10','What breaks the skyline?','Five views from the actual side landings. Amber marks the target roof. Each outline spans 22 degrees. The vertical angles are enlarged separately to make the distant roofs readable.')
 for i,j in enumerate([7,3,5,6,2]):
  q=p.z['lookouts66'][j];a=np.array(q['start']);b=np.array(q['end']);dy,dx=(b-a)[::-1];angle=np.arctan2(dy,dx)
  ids=p.ft.query(P(a).buffer(np.linalg.norm(b-a)+.15));ct=p.at[ids]-a;dist=np.linalg.norm(ct,axis=1);dir0=np.angle((ct[:,0]+1j*ct[:,1])*np.exp(-1j*angle));ang=np.linspace(.192,-.192,1051)
  r=np.linspace(.004,np.linalg.norm(b-a)+.10,480)
  xy=a+np.stack([np.cos(angle+ang),np.sin(angle+ang)],1)[:,None,:]*r[None,:,None]
  land=app(p.lvl[0],xy.reshape(-1,2)).reshape(len(ang),-1)
  terrain=np.rad2deg(np.arctan((land-q['eye'])/(r*1000))).max(axis=1);ht=terrain.copy();target=np.zeros_like(ht,dtype=bool)
  for ii in np.where((np.abs(dir0)<.45)|(dist<.3))[0]:
   k=ids[ii];v=sh.get_coordinates(p.fp[k])-a;d=np.angle((v[:,0]+1j*v[:,1])*np.exp(-1j*angle))
   if np.ptp(d)>np.pi:continue
   high=np.rad2deg(np.arctan((p.top[k]-q['eye'])/(dist[ii]*1e3)))
   mask=(ang>=min(d))&(ang<=max(d))&(high>ht);ht[mask]=high;target[mask]=k==q['index']
  x=49;y=213+i*354;lo=min(terrain)-.45;hi=max(ht)+.38
  xx=np.linspace(x,2010,len(ht));yy=lambda t:y+304-(t-lo)*291/(hi-lo)
  s+=box(x,y,1962,309,'#e4eeed')+path(points([(x,y+309),*zip(xx,yy(ht)),(2010,y+309)])+'Z',ink)+path(points([(x,y+309),*zip(xx,yy(terrain)),(2010,y+309)])+'Z','#8eafa0')
  for k in np.where(target)[0]:s+=stroke(xx[k],yy(ht[k]),xx[k],yy(terrain[k]),'#df8e22',2.3)
  s+=label(2070,y+72,q['name'],29,ink,1)+label(2070,y+139,f"Pass {j+1}    /    bearing {q['bearing']}°",24,teal,1)+label(2070,y+193,f"{q['metres']:,} m away    /    {q['visibleM']:.1f} m visible",23)+label(2070,y+241,'Eye at %.1f m'%q['eye'],22,mut)
  print(q['name'],sum(target))
 finish('profiles',w,h,s,'Terrain at 480 ranges, building silhouettes by angular span of the roof. Towers behind terrain may be hidden. Trees and wires omitted.',out)
def paths2(p):
 t=p.z['player66'];w=2690;h=1490;s=page(w,'66 / 10','Stay on the pavement','The shaded road carries vehicles. Gold is a B64 marked crossing. Each trip includes the real door approaches. The walking route also uses a gallery on its own level.')
 for i,k in enumerate([1,2,4]):
  q=t['routes'][k];l=G(q['line']);c=G(q['crossed'][0]['line']);x=46+876*i
  f=Frame(x,268,838,808,*pt(c.centroid),.042);v=window(p,f,False)+f.geom(G(q['carriageway']),'#69767b')+f.geom(G(q['paving']),yellow)+f.geom(G(q['gallery']),rail)+line(f,c,4,ink)+line(f,l,15,snow)+line(f,l,7,red)
  s+=label(x,233,q['id'].upper()+'    /    link '+str(q['crossed'][0]['link']),28,teal,1)+f.border(v)+scale(f,5)+label(x,1134,f"{q['lengthM']} m   /   {q['seconds']} seconds",27,ink,1)+paragraph(x,1202,['The bakery is across the collector from the flat. Use the first marked link and approach the stair from the south side.','Stay at the edge of the office block. Cross the short side street before turning in at the bank lobby.','Cross before the west lift. The 64 m gallery passes under the track and opens at the other turning head.'][i],62,22,33)
 finish('pavement',w,h,s,'Foot trace shown in red. The grey overlay is clipped to 9 m either side of the tested path. Check the full trip in homes.png.',out)
 w,h=2300,1550;s=page(w,'66 / 10','A floor to sweep and a wall to climb','The stall is covered in overlapping passes. At the bank the job starts on the wall at the lobby door and ends on the roof. The climb is drawn in section.')
 for i,k in enumerate([0,3]):
  q=t['routes'][k];x=47+i*1120;l=G(q['line']);g=p.fp[q['start']]if i else G(p.z['interiors65'][0]['rooms'][0]['geometry']);span=max(np.ptp(sh.get_coordinates(g),axis=0))*1.55
  f=Frame(x,261,1064,841,*pt(g.centroid),span);v=f.geom(g,snow,teal,4)
  if not i:v+=f.geom(l.buffer(.00034).intersection(g),field)+line(f,l,5,red)
  else:
   v+=line(f,l,8,red)+badge(*f.pos(*l.coords[-1]),'B',20,ink)+badge(*f.pos(*l.coords[0]),'A',20,red)
   u=pt(l.centroid);v+=box(x+15,300,151,650,pale)+stroke(x+52,895,x+52,350,red,7)+stroke(x+52,350,x+146,350,red,7)+label(x+66,740,'38.8 m',19,ink,1)
  s+=label(x,228,q['id'].upper(),28,teal,1)+f.border(v)+scale(f,5 if i else 1)+label(x,1166,q['job'],27,ink,1)+label(x,1234,f"{q['lengthM']} m in plan   /   {q['vertical']} m vertical   /   {q['seconds']} s",23)+paragraph(x,1300,['A 68 cm swept width covers the 4.67 × 7.02 m room in plan. Leave time to turn at each end. Shelves are still to be placed.','Crawl stays on the fitted facade for the climb. The straight roof leg stays inside the measured footprint. Parapet contact remains untested.'][i],78,22,32)
 finish('climb',w,h,s,'Nominal routes for the two jobs. The coverage test uses the empty room polygon.',out)
if __name__=='__main__':
 p=atlas(66);paths2(p);profiles(p);index()

