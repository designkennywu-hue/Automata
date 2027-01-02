from survey66 import *
from social65 import passages
from source65 import folder0
def walks(p,all0):
 for j,r in enumerate(all0):
  if j not in (1,2,3):continue
  w=3460;h=2190;k=r['building'];e=p.rows[k];g=p.fp[k];l=G(r['path']);d=p.names[r['district']]
  s=page(w,'65    /    WALK    '+str(j+1).zfill(2),r['name']+'     /     '+d,f"Street {r['road']}    •    {r['distance']:.1f} m including return and both vertical trips    •    Floor {r['level']+1}, +{r['rise']:.1f} m    •    Building {k}    •    Source drawings retain their published dimensions.")
  y=250;s+=label(46,y-23,r['source'],28,ink,1)+embed(folder0/r['page'],46,y,1190,1030)
  u=pt(g.centroid);size=max(np.ptp(sh.get_coordinates(g),axis=0))*1.15
  f=Frame(1280,y,1050,1030,*u,size)
  b0=box(f.x,f.y,f.w,f.h,'#ede7d8')+f.geom(g,snow,ink,4)
  for i,a in enumerate(r['rooms']):
   q=G(a['geometry']);c=['#b0d5c9','#e3cead','#ccdadb','#abbfce'][i%4]
   if a.get('window'):b0+=line(f,G(a['window']),12,'#159ab8')
   b0+=f.geom(q,c,ink,2)+badge(*f.pos(*pt(q.centroid)),i+1,17,ink)+circle(*f.pos(*a['entry']),6,snow,teal,2)
  b0+=line(f,l,6,red)
  for ii,xy in enumerate(r['doors']):b0+=badge(*f.pos(*xy),'AB'[ii],17,teal)
  s+=label(f.x,y-23,'Room fit    /    A in, B out',28,ink,1)+f.border(b0)+scale(f,2 if size<.045 else 10)
  u=pt(l.centroid);span=1.65*max(np.ptp(sh.get_coordinates(l),axis=0));f=Frame(2365,y,1036,685,*u,max(span,.112))
  s+=label(f.x,y-23,'Street and approach',28,ink,1)+f.border(window(p,f)+f.geom(g,'#ffd272',ink,2)+line(f,l,6,red)+circle(*f.pos(*l.coords[0]),10,ink))+scale(f,20)
  for i,a in enumerate(r['rooms']):
   x=2370+i%2*496;yy=990+i//2*68
   s+=badge(x+22,yy-9,i+1,18,ink)+label(x+55,yy,a['name']+'   '+ ' × '.join(str(v)for v in a['size'])+' m',24,ink,1)
  y0=1987;wd=2184;gain=min(487/max(5,e['height']),39);x=49;lo=x+wd*P(l.coords[0]).distance(P(r['doors'][0]))/l.length;hi=x+wd*(1-P(l.coords[-1]).distance(P(r['doors'][1]))/l.length)
  s+=label(x,1370,'Unrolled section    /    walking distance on plan',26,ink,1)+box(x,1402,wd,602,'#e2eeea')
  z=e['height'];s+=box(lo,y0-z*gain,hi-lo,z*gain,snow,ink,3)
  for n in range(1,e['floors']):s+=stroke(lo,y0-n*e.get('storey',7)*gain,hi,y0-n*e.get('storey',7)*gain,'#9baba8',3)
  up=r['rise']*gain
  if up:
   l1=x+wd*l.project(P(r['upAt']))/l.length;l2=x+wd*l.project(P(r['downAt']))/l.length
   for a in (l1,l2):
    s+=box(a-17,y0-up-40,34,up+40,'#99c0bb',teal,2)
   s+=stroke(l1,y0-up,l2,y0-up,red,7)+stroke(l1,y0,l1,y0-up,red,7)+stroke(l2,y0-up,l2,y0,red,7)
  else:l1=lo;l2=hi;s+=stroke(l1,y0,l2,y0,red,7)
  s+=stroke(x,y0,l1,y0,red,7)+stroke(l2,y0,x+wd,y0,red,7)+label(x+15,1450,f"Roof    {z:.1f} m     /     floor interval    {e.get('storey',7):.1f} m",23,ink,1)
  # Sample the walls met by the actual route. A return through the same door appears twice.
  level=y0-up;clear=e.get('storey',7)-.38;ceil=level-clear*gain
  s+=stroke(l1,ceil,l2,ceil,teal,4)
  used=[];met=[]
  for jj,rm in enumerate(r['rooms']):
   if rm['name']in ['Lift','Stair']:continue
   pos=0;seen=[]
   for kk,(v0,v1) in enumerate(zip(list(l.coords),list(l.coords)[1:])):
    bit=L([v0,v1]);hit=bit.intersection(G(rm['geometry']))
    if kk>=2 and kk<len(l.coords)-3 and hit.length>1e-7:
     ar=sh.line_locate_point(bit,sh.points(sh.get_coordinates(hit)))
     seen.append([pos+min(ar),pos+max(ar)])
    pos+=bit.length
   if not seen:continue
   dx=min(h0[0] for h0 in seen);dx1=max(h0[1]for h0 in seen)
   xl=x+wd*dx/l.length;xr=x+wd*dx1/l.length;door=level-min(clear-.12,2.25)*gain
   s+=box(xl,ceil,xr-xl,level-ceil-3,'#b8d3c7')+stroke(xl,ceil,xl,door,ink,5)+stroke(xr,ceil,xr,door,ink,5)
   for xi in (xl,xr):s+=stroke(xi,door,xi,level,teal,2,'stroke-dasharray="4 5"')
   yc=min(ceil-36,1575+56*(len(met)%2))
   if yc<1475:yc=1482
   s+=stroke((xl+xr)/2,ceil,(xl+xr)/2,yc,mut,1)+badge((xl+xr)/2,yc,jj+1,17,ink)
   met.append(rm['name'])
  s+=label(x,y0+74,f"Street {app(p.lvl[1],[l.coords[0]])[0]:.1f} m     •     ceiling +{clear:.2f} m     •     door 2.25 m     •     green rooms   /   "+' and '.join(met),24,ink,1)
  s+=label(2374,1382,'The crossing',30,teal,1)+paragraph(2374,1448,r['comment'],61,27,39)+paragraph(2374,1632,('Blue marks a window. The red line rises at the lift and returns by stair. Ground bots use the lift both ways. Both open to the same landing.' if up else 'Street level throughout. Small white marks give the openings. The red line enters the working bays and comes back along the other side of the aisle.'),62,26,37)+paragraph(2374,1878,'Soft furnishings and door swings are still open. Clear room sizes follow the published survey. Light areas within the shell allow for a lobby, partitions and service space.',67,23,33,mut)
  finish(f'walk-{j+1:02}',w,h,s,'Real estate and venue plans are private reference only. Dimensions taken from the plans or venue schedules. The Maia route is a separate proposal. See references.md.',out)
def locate(p,spaces,rooms,inside):
 z=p.z;records=z['transitions65']
 for j in range(3):
  if j==1:continue
  W=3360;H=2330;s=page(W,'65b   /   SITE SECTIONS','Where the threshold goes    /    '+str(j+1),'The source drawing uses the measured principal span. The plan in the middle locates the proposal in gold. At right is its section. The cuts share a horizontal and vertical scale within each pair. Open depths are diagrammatic.')
  for l,r in enumerate(records[3*j:3*j+3]):
   i=r['number'];t,place,k,w,h,wd,ht,note=passages[i];wd,ht=r['profile'];q=G(r['geometry']);u=pt(q.centroid);span=max(.059,max(np.ptp(sh.get_coordinates(q),axis=0))*1.75)
   y=232+662*l;s+=label(48,y+14,t+'    /    '+place,29,ink,1);f=Frame(1236,y,847,597,*u,span);b=window(p,f)
   for m in rooms:b+=f.geom(vec(m['stalls']),'#b78155')
   if 'through'in r:b+=line(f,G(r['through']),5,teal)
   if i==0:b+=line(f,G(r['access']),6,red)+line(f,G(r['front']),6,ink)
   if i==2:
    b+=f.geom(p.fp[r['between']],ink,snow,1)+f.geom(p.rr[r['back']],leaf)
    note='4.26 m between the two walls. Keep a 2.6 m open walk from Avenue 6 into the actual rear court.'
   if i==0:note='Enter level 4 from the 2.75 m arcade of 6908. Turn inside the recess to clear the next yard.'
   if i==8:note='Place the arch across the existing southern entry line. Keep the middle of the market open.'
   s+=f.border(b+f.geom(q,yellow,red,3))+scale(f,10 if span<.12 else 25)
   s+=label(2148,y+16,r['site'],30,teal,1)
   sc=min(1025/max(w,wd),257/max(h or 2,ht))
   for n,(a0,b0)in enumerate([(w,h),(wd,ht)]):
    x=55+n*2094;bot=y+456;wid=a0*sc;col=teal if n else ink
    s+=label(x,y+72,f'{a0:.2f} m   /   '+(f'{b0:.2f} m high'if b0 else 'height unknown'),22,col,1)+box(x,y+100,wid,60,'#dce9df')
    for x0 in [x,x+wid]:s+=stroke(x0,y+100,x0,y+160,col,6)
    if i in [0,1,2,8]:
     for xx in np.linspace(x,x+wid,6):s+=circle(xx,y+107,4.5,col)+circle(xx,y+155,4.5,col)
    s+=stroke(x,bot,x+wid,bot,ink,3)
    if b0:
     ty=bot-b0*sc
     if i==3:
      for j1 in range(22):s+=box(x+wid*j1/22,bot-(j1+1)*b0*sc/22,wid/22,(j1+1)*b0*sc/22,col)
     elif i in [0,5,7,8]and not(i==5 and n):
      s+=path(f'M{x} {bot}V{ty+.25*b0*sc}Q{x+wid*.5} {ty-.25*b0*sc} {x+wid} {ty+.25*b0*sc}V{bot}','none',col,6)
     else:s+=path(f'M{x} {bot}V{ty}H{x+wid}V{bot}','none',col,6)
     if i==5 and n:s+=box(x-16,ty-16,wid+32,14,rail)
   if i==2:
    for xw in (2149,2149+wd*sc):s+=stroke(xw,y+456,xw,y+213,ink,14)
    s+=label(2149,y+103,'Open to sky',22,teal,1)
   s+=paragraph(48,y+512,note,78,23,33,mut)+paragraph(2150,y+512,'Plan footprint   '+str(round(q.area*1e6,1))+' m². '+('The 5 m stair joins the inner walk to the parapet.'if i==3 else 'Main dimension in section. See the room and walk drawings for the approach.'),77,23,34,mut)
  finish(f'site-{j+1}',W,H,s,'The tenth type, an elevated roof link, is withdrawn. There is no suitable pair of public landings at one height. Keep the route on the street.',out)
 return records
