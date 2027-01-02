from spurs63 import *
def waterMap():
 w,h=3360,2360;s=page(w,'63    /    06','A common level for the five river arms','Twenty metre ground samples. Numbers identify the five arms and six tributaries. The arrows in the table go from high water to low.')
 f=Frame(48,211,2004,2004,0,0,13.5)
 dy,dx=np.gradient(a[0],20);sl=np.hypot(dx,dy)*100
 cg=contourpy.contour_generator(x=np.linspace(-7,7,701),y=np.linspace(-7,7,701),z=sl,fill_type='OuterOffset')
 z='';tones=['#f0edda','#d6dcb7','#b3c693','#84a786','#52796b','#364e56'];lim=[0,2,5,10,20,40,3000]
 for i,col in enumerate(tones):
  ll,of=cg.filled(lim[i],lim[i+1]);z+=path(''.join(points(np.column_stack(f.pos(*g[u:v].T)))+'Z'for g,o in zip(ll,of)for u,v in zip(o,o[1:])),col,ex='fill-rule="evenodd"')
 z+=f.geom(p.farm,'none','#82775a',.52)+line(f,p.built.boundary,1.1,'#80876e')+f.geom(p.water,'#66b2dd')
 for i,g in enumerate(p.streams):
  z+=line(f,g,4,'#145981')
  z+=badge(*f.pos(*pt(g.interpolate(.56 if i in [1,2,3,4]else .83,normalized=True))),i,18,'#125578')
 s+=f.border(z)+scale(f,1000)
 x=2117;s+=label(x,253,'Proposed surface slopes',34,ink,1)
 for j,c in enumerate(tones):
  s+=box(x+j*194,290,189,59,c)+label(x+j*194,393,(f'{lim[j]}–{lim[j+1]}%'if j<5 else '40% +'),25,ink)
 s+=paragraph(x,463,'Light ground holds crops and settlement terraces. Stone walls hold cut banks above 10%. Dark faces carry woods, stream banks and the fort.',78,26,36)
 for i,u in enumerate(q['streams']):
  y=640+i*69
  s+=badge(x+16,y,i,19,'#125578')+label(x+60,y+10,['Main river','Gravel arm','West meander','Mill channel','East shoal','North mill stream','Old Town brook','Weir stream','West drain','Clay run','Dairy drain'][i],28,ink,1)
  s+=label(x+485,y+10,f"{u['range'][1]:.1f}   →   {u['range'][0]:.1f} m",25,teal,1)+label(x+810,y+10,['west outlet','west islands','west islands','east islands','east islands','main river','north mill stream','main river','main river','main river','main river'][i],23,mut)
 s+=label(x,1493,'From the bridge to the keep',34,ink,1)
 # Great circle is not used. Project along the existing 204 m stair by distance.
 v=samp(p.paths[9],.002);z0=app(a[0],v);u=np.linspace(x,x+1140,len(v));y=2050-(z0-305)*3.8
 s+=path(points(np.c_[u,y])+'L'+str(x+1140)+' 2080H'+str(x)+'Z','#a1ba90')
 drop=(q['fort']-app(a[1],v[-1:])[0]);level=2050-(app(a[1],v[-1:])[0]-305)*3.8
 s+=stroke(u[0],y[0],u[0],level,red,13)+stroke(u[0],level,u[-1],level,ink,9)
 s+=label(x,1555,f"Fort {q['fort']:.1f} m    /    Gallery lift {drop:.1f} m    /    Road {app(a[1],v[-1:])[0]:.1f} m",26,mut)
 s+=label(x+123,1930,'Step-free gallery beneath the stair, 205 m',25,ink,1)
 s+=paragraph(x,2144,'Stairs climb the planted spur. Bots use the gallery and lift from the avenue. Cars stop at the lower landing. The bridge deck is at 313.4 m.',80,24,32)
 finish('water',w,h,s,'Arms use 1.6 m of fall per km of easting. Tributaries follow chainage. Stage estimates do not establish flood limits.')
def checks():
 g=q['profiles'];t=np.array(q['railRoad']);r=np.array(q['waterRoad'])
 peak=[];lineid=[]
 for j,l in enumerate(p.st):
  v=samp(l,.008);d=abs(np.diff(app(a[1],v)))*(len(v)-1)/(10*l.length)
  peak.append(float(d.max()));lineid.append(v[d.argmax()].tolist())
 q0=dict(base=digest(base),minWaterDeckM=r[:,2].min(),minRailRoadM=(t[:,5]-t[:,4]).min(),railMax=max(b['peakPct']for b in g[:3]),streetMax=max(peak),steepestStreet=int(np.argmax(peak)),where=lineid[np.argmax(peak)],streetCount=len(peak),landmarkMaxMissM=max(1000*P(v['gate']).distance(p.st[v['roadIndex']])for v in anchors),gladeCount=len(glades))
 q0['checks']=dict(waterFall=all(u['minDropM']>0 for u in q['streams']),mouths=all(m['waterAtMouth']for m in q['joins']),bridge=q0['minWaterDeckM']>5,rail=q0['railMax']<2.5,road=q0['streetMax']<7,overpass=q0['minRailRoadM']>8,entry=all(max(z['endMissM'],z['stopMissM'])<.01 and z['headroomM']>5 for z in q['stations']),glades=all(G(i['managed']).area>0 for i in glades),landmarks=q0['landmarkMaxMissM']<.01)
 write(out/'terrain-audit.json',q0);print(q0);assert all(q0['checks'].values())
if __name__=='__main__':checks();waterMap()
