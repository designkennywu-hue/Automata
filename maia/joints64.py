from rooms64 import *
from shapely.ops import polygonize
links,nodes=streets()
wide={2829:.03151,2592:.03867}
walk={750,1233}
g0=p.st[1207];p.st[1207]=L([g0.coords[0],g0.coords[-1]])
p.net['local'][1207-49]=p.st[1207];p.stree=sh.STRtree(p.st)
for r in links:
 if r[0]==1207:r[2]=p.st[1207].length;r[-1]=p.st[1207]
 if r[0]in wide and r[1]<.002:r[3]=4
rw=np.select([p.kinds==k for k in c.ranks[2:]],[12,8,4.5,2.5])
cw=np.select([p.kinds==k for k in c.ranks[2:]],[8,4,2.5,1.75])
gs=np.array([a[-1]for a in links]);gtree=sh.STRtree(gs)
pairs=[(5,48,2.2744,1.2667,109.22,'Tram fork','Half signal. Hold cars outside the split while the tram turns.'),(6,23,2.0866,-1.7105,70.50,'Salt fork','One mouth. Turn from the outside lane before the split.'),(6,23,2.623,-1.8697,86.17,'Loom west','Carry the collector as a one-way frontage lane to the nose.'),(6,23,2.6939,-1.9077,69.66,'Loom east','Continue the pocket beyond the same junction. No second stop.'),(6,20,-.6152,-1.5328,152.16,'Paddock fork','Combine the approach and peel off for the track after the refuge.'),(22,48,3.2053,1.2826,56.07,'East Halt','Use the outer arms for a single Y. No crossing through the point.'),(24,40,-2.3572,1.4766,60.10,'Switch throat','One raised junction before the railway. Yield on the climbing arm.')]
def merge(row):
 i,j,x,y,length,n,txt=row
 a,b=p.st[[i,j]];cen=P(x,y);point=nearest_points(a.intersection(b),cen)[0];v0=pt(point)
 u=a.project(cen);l=length/2000
 return dict(name=n,pair=[i,j],node=v0,span=length,reach=geo(substring(a,u-l,u+l)),rule=txt)
unified=[merge(r)for r in pairs]
def streetdata():
 return [[i,round(lo,8),round(hi,8),t,'walk'if i in walk else 'shared'if t==7 else 'drive']for i,lo,hi,t,g in links]
def allnodes():
 out0=[]
 for u,ids in nodes.items():
  if len(ids)<3:continue
  arms=[]
  for k in sorted(ids):
   i,lo,hi,t,g=links[k]
   if i in walk:continue
   flip=P(g.coords[0]).distance(P(u))>.000002
   h=L(g.coords[::-1])if flip else g
   arms.append((k,i,h))
  if len(arms)<2:continue
  major=[i for k,i,g in arms if i<49]
  target=any(P(u).distance(P(q['node']))<.001 for q in unified)
  ctrl='split'if target else 'lights'if len(set(major))>=2 and min(major)<10 else 'refuge'if major and min(major)<10 else 'priority'if major else 'table'
  cuts=[]
  for k,i,g in arms:
   w0=max([rw[v]for l,v,h in arms if v!=i]or[3.]);start=(w0+3.5)/1000
   if g.length<2*(start+.004):continue
   if ctrl=='split' and any(G(q['reach']).distance(g.interpolate(start))<.021 for q in unified):continue
   m0=pt(g.interpolate(start));a=pt(g.interpolate(start+.001))-pt(g.interpolate(start-.001))
   n=np.array([-a[1],a[0]])/max(np.linalg.norm(a),1e-12)
   rad=(cw[i]if i not in wide else 2.5)*.001
   cuts.append([k,*(m0-n*rad),*(m0+n*rad),3.5 if i<49 else 2.5])
  out0.append(dict(xy=u,control=ctrl,arms=sorted(ids),radiusM=(8 if ctrl=='lights'else 5 if major else 3),crossings=cuts))
 return out0
def pavement(f,jj=None,old=False):
 a=gtree.query(B(*f.b));s=laid(f,False)
 for layer in [0,1,2]:
  for k in a:
   i,lo,hi,t,g=links[k];g=g0 if old and i==1207 else g
   foot=(i in walk and not old);w=rw[i];u=cw[i]
   if i in wide and lo<.002 and not old:w=4.5;u=2.5
   if layer==0:s+=line(f,g,f.p*.002*w,'#ebcd92')
   elif layer==1:s+=line(f,g,f.p*.002*u,'#98b299'if foot else '#49626a')
   elif i<49:s+=f.geom(g,'none',yellow,1.8,'stroke-dasharray="8 6"')
 for r in (jj or []):
  if not B(*f.b).covers(P(r['xy'])):continue
  for k,x,y,a,b,d in r['crossings']:
   s+=f.geom(L([(x,y),(a,b)]),'none',snow,d*.001*f.p,'stroke-dasharray="'+str(.00055*f.p)+' '+str(.00048*f.p)+'" stroke-linecap="butt"')
  if r['control']in ['lights','split']:s+=circle(*f.pos(*r['xy']),8,red)
 return s
def fixes(jj):
 w,h=3150,2410;s=page(w,'64    /    LOCAL REPAIRS','Two wider approaches and a walking street','Before at left and current at right, 355 m across. Green is reserved for walking, gold for the kerb. White stripes meet the edge of the carriageway.')
 names=[(-1.76,.393,'Spindle    /    east bend','Carry the 9 m court street through both short approaches, 32 m and 39 m. Keep the narrow tails as shared lanes. Both feeds now meet street 1208 at full width.'),(-2.067,.38,'Spindle    /    west kink','Straighten street 1207 between the two existing ends. That removes the 7.5 m reversal at 1078 and preserves its avenue mouth.'),(3.09,.625,'Lime Wharf    /    yards','Keep streets 738 and 751 for vehicles. Give 1233 and 750 to walkers and handcarts. A quay walk links the south crossing to the upper fork.')]
 for j,(x0,y0,t,r)in enumerate(names):
  y=240+j*695
  for k in range(2):
   f=Frame(44+941*k,y,912,630,x0,y0,.355);b=pavement(f,None if not k else jj,not k)
   for i in ([2829,2592,1271]if not j else [1207]if j==1 else [750,1233]):
    g=g0 if i==1207 and not k else p.st[i];b+=line(f,g,5,red if not k else '#09bba5')+label(*f.pos(*pt(g.interpolate(.5,normalized=True))),i,21,ink,1,'middle','paint-order="stroke" stroke="white" stroke-width="4"')
   s+=f.border(b)+scale(f,50)
  s+=label(1977,y+84,t,38,ink,1)+paragraph(1977,y+161,r,63,30,42)
  f=Frame(1981,y+342,474,268,0,0,.355);id=['680.8','42.15','1.4'][j];s+=locator(f,id)+embed(cache/'photos'/(id+'.jpg'),2492,y+342,524,268)
 finish('repairs',w,h,s,'Examples in order    /    Im Winkel, Gaggiano and Porta Ticinese. Red dots on the small maps mark the real view.',out)
def ruler(f):
 w=f.w*25/160;x=f.x+23;y=f.y+f.h-40
 return box(x-8,y-9,w+16,44,snow)+box(x,y,w/2,6,ink)+box(x+w/2,y,w/2,6,teal)+label(x+w/2,y+27,'25 m',17,ink,1,'middle')
def realjunction(x,y,id):
 f=Frame(x,y,566,513,0,0,.16)
 return f.border(osm(f,photos0[id])+circle(*f.pos(0,0),9,red))+ruler(f)
def junctions(jj):
 w,h=3140,3210;s=page(w,'64    /    MAIN JUNCTIONS','From the stop line to the far kerb','Each pair is 160 m across. The last column shows Kenny’s junction examples. Red dots on real maps mark the street view, on Maia maps the main control.')
 examples=[('37.44',2, (.72,-.55),'Signal square','Separate the through and turning phases. Stop 1.5 m before the stripe. Walk in two stages with the refuge clear.'),('1.4',10,(2.24,1.21),'Tram fork','Hold the diverging turn. Cross outside the fan. Keep the platform approach free of poles.'),('53.0',8,(-2.28,-1.07),'Goods crossing','Turn trucks across the apron at walking pace. The stop line stays back from the cycle crossing.'),('680.8',21,(-.94,2.52),'Estate entry','Carry the path across a slow mouth. Tuck the parking behind the corner.'),('42.15',4,(2.97,.57),'Lane threshold','Keep the foot strip at a single level. A painted triangle gives the larger road priority.')]
 for j,(id,r,xy,t,txt)in enumerate(examples):
  v0=min([v for v in jj if (v['control']=='lights'if not j else v['control']=='split'if j==1 else v['control']in (['priority','lights']if j==2 else ['table']))],key=lambda b:math.dist(xy,b['xy']))
  y=227+j*575;f=Frame(46,y,566,513,*v0['xy'],.16)
  s+=f.border(pavement(f,jj)+circle(*f.pos(*v0['xy']),8,red))+ruler(f)+realjunction(636,y,id)
  s+=embed(cache/'photos'/(id+'.jpg'),1224,y,620,513)+embed(cache/f'int{r}.jpg',1872,y,574,513)
  x=2496;s+=label(x,y+64,t,32,ink,1)+paragraph(x,y+127,txt,36,26,37)+label(x,y+401,f"Radius {v0['radiusM']} m   /   {id}   /   Ref {r}",24,teal,1)+label(x,y+461,'  '.join(f'{c:.4f}'for c in v0['xy']),23,mut)
 finish('junctions',w,h,s,'Gangnam, Ticinese, Dianaplatz, Gartenstadt, Gaggiano. Each approach uses a crossing set back from the side street. Merged mouths have one control.',out)
if __name__=='__main__':
 jj=allnodes();write(out/'nodes.json',jj);write(out/'links.json',streetdata());write(out/'mouths.json',unified);print(Counter(v['control']for v in jj));fixes(jj);junctions(jj)
