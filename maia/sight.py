from details import *
def viewlines(r):
 # Straight chords inside mapped channels. Test a sample of possible endpoints, longest first.
 ret=[]
 for j,(label1,l) in enumerate(r['views']):
  if j in (0,3):
   p=sh.get_coordinates(sh.line_interpolate_point(l,np.linspace(0,l.length,162)))
   window=r['water'].buffer(.00001)if j==0 else l.buffer(.027)
   sh.prepare(window)
   segments=sorted(((math.dist(p[a],p[b]),a,b)for a in range(162)for b in range(a+1,162)),reverse=True)
   for _,a,b in segments:
    cand=line([p[a],p[b]])
    if window.covers(cand):l=cand;break
  ret.append((label1,l))
 return ret
def annotate(f,s,pts,rad=15,c=ink):
 used=[]
 for key,loc in pts:
  p=np.array(f.pos(*loc));u=p.copy()
  for rr in (0,36,67,99):
   for t in np.arange(8)*np.pi/4:
    u=p+np.array([math.cos(t),math.sin(t)])*rr
    if min(u[0]-f.x,f.x+f.w-u[0],u[1]-f.y,f.y+f.h-u[1])>rad and all(math.dist(u,v)>2.3*rad for v in used):break
   else:continue
   break
  used.append(u);s+=stroke(*p,*u,c,2)+badge(*u,key,rad,c)
 return s
def edgepoints(r):
 k=r['k'];q=r['centres']
 return [('1',r['ave'].coords[0]),('2',xyat(last(r,r['dense']))),('3',xyat(last(r,r['outer']))),('4',r['gate']),('5',r['access'].coords[-1]),('6',q[5]),('7',r['central']),('8',xyat(r['ramps'][0]))]
def packet(r):
 k=r['k']
 return [('Office front','86–117 m of offices behind the avenue, then low service streets.'),('District edge','Courts take over from continuous fronts. The collector carries on.'),('Final plots',edgeText[k][1][1].split('.')[0]+'.'),('Old entrance',edgeText[k][2][1].split('.')[0]+'.'),('Water','Follow the green walk from Exchange to the park and Naru.'),('High ground',dict(A='The northern terrace faces the river. Paths climb above the garden.',B='The raised bank above the mill channel carries the old court.',C='The castle stair climbs as the road bends round the hill.')[k]),('Station','A public passage crosses the platforms to the second entrance.'),('Bypass','Keep the joins on dry land. Other roads pass above or below.')]
def show(k):
 r=getplan(k);W,H=2800,1950
 s=head(W,titles[k]+'    /    Finding the way','Left, the eight changes of street pattern and ground. Right, landmarks and long views to test. Both windows span 8 km.','NETWORK    /    '+k)
 f=Frame(46,263,1180,1180,0,0,8);g=Frame(1400,263,1180,1180,0,0,8)
 s+=label(f.x,228,'01    /    Crossings and steep ground',30,ink,1)+label(g.x,228,'02    /    What stays visible',30,ink,1)
 for F in (f,g):
  h=background(F,r,True)
  if F==f:
   h+=paths(F,r,True)
   for i,v in steep(r):h+=dashes(F,v,'#edbf47',6,'6 4')
   h=annotate(F,h,edgepoints(r),18,wine)
  else:
   h+=F.geom(r['main'],'none','#f7f5e9',2)+F.geom(r['railway'],'none',rail,1.45)
   for j,(nm,v)in enumerate(viewlines(r)):
    h+=dashes(F,v,ink if j in (0,3)else wine,3.5,'7 5')
    for pt in v.coords[0],v.coords[-1]:h+=circle(*F.pos(*pt),5,yellow,ink,1.8)
    x,y=F.pos(*v.interpolate(.54,normalized=True).coords[0]);h+=badge(x,y,'V'+str(j+1),17,burg)
   h=annotate(F,h,[(str(i+1),p)for i,(t,p)in enumerate(r['landmarks'])],16,teal)
  s+=F.border(h)+bar(F.x+18,F.y+F.h-24,'1 km',F.p)
 s+=label(46,1495,'Gold dashes need a cutting, tunnel or raised crossing. Road grades are still open.',22,wine,1)
 for j,(t,p) in enumerate(packet(r)):
  x=48+(j//4)*658;y=1556+j%4*83
  s+=badge(x+17,y-7,j+1,16,wine)+label(x+46,y,t,20,ink,1)+paragraph(x+46,y+24,p,60,19,22,mut)
 for j,(t,p) in enumerate(r['landmarks']):
  x=1400+(j//5)*378;y=1550+j%5*62
  s+=badge(x+17,y-6,j+1,16,teal)+label(x+45,y,t,22,ink,1)
 for j,(t,l)in enumerate(viewlines(r)):
  x=2175;y=1550+j*62
  s+=badge(x+17,y-6,'V'+str(j+1),17,burg)+label(x+53,y,t,22,ink,1)+label(x+505,y,f'{l.length:.2f} km',23,teal,1,'end')
 s+=label(1400,1496,'1–3 across the city     /     4–7 across a district     /     8–10 on foot',23,teal,1)
 s+=label(1400,1866,'Straight lines in plan. Buildings and slopes can hide a target. Check before locking.',21,mut)
 render(out/k/'network.png',W,H,s+credit(W,H,'Proposed corridors    /    sight lengths are plan distances, not visibility tests'))
if __name__=='__main__':
 for k in 'ABC':show(k)
