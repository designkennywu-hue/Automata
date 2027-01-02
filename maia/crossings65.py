from social65 import *
def sections(p,rooms):
 for j in range(2):
  w=3380;h=2750;s=page(w,'65b    /    TERRACES','Inside the space    /    '+str(j+1),'Plans and cuts from the public register. Purple dashed lines give the section. Gold ground is the reserved space, the dark edge is built or planted. Red walks reach the street. Profiles show height above the same datum as the roads.')
  for m in range(4):
   i=m+j*4;r=rooms[i];x=52;y=244+m*615;u=np.array(r['centre']);g=G(r['geometry']);span=[.25,.194,.96,.235,.205,.174,.244,.176][i]
   f=Frame(x,y,739,538,*u,span);fw=f.w/f.p;v0=np.array(r['direction'])if i!=7 else np.subtract(*sh.get_coordinates(G(r['section']))[:2]);v0=v0/np.linalg.norm(v0)
   if i==7:v0=pt(nearest_points(P(u),p.wall.boundary)[1])-u;v0/=np.linalg.norm(v0)
   if i==2:v0=np.array([1.,0.])
   l=L([u-v0*span*.354,u+v0*span*.354]);fence=G(p.z['wallPlan']['axis'])
   foot=[G(q['line'])for q in r['entries']]
   b=window(p,f,False)+f.geom(g,yellow,ink,1)+f.geom(vec(r['stalls']),teal,ink,1.7)+line(f,foot,5,red)+f.geom(l,'none',rail,4,'stroke-dasharray="7 5"')
   if i==2:b+=line(f,G(r['footbridge']),8,'#d4831f')
   if i==7:b+=line(f,G(r['stairs']),9,rail)
   s+=f.border(b)+scale(f,100 if i==2 else 25)
   x=836;ww=1540;yy=y+450;pts=samp(l,.001);lv=app(p.lvl[0],pts);lo=min(lv)-3;gain=min(23,363/(max(lv)-lo+17))
   s+=label(x,y+34,r['name']+'    /    '+r['kind'],29,ink,1)+box(x,y+60,ww,396,'#e8efeb')
   s+=path(points(np.c_[np.linspace(x,x+ww,len(pts)),yy-gain*(lv-lo)])+f'L{x+ww} {yy}H{x}Z','#b6ac87')
   def coord0(U):return x+ww*l.project(U)/l.length,yy-gain*(app(p.lvl[0],[pt(U)])[0]-lo)
   for h0 in sh.get_parts(p.water.intersection(l)):
    if h0.length:
     ll,rr=sorted([coord0(P(c))[0]for c in [h0.coords[0],h0.coords[-1]]]);xx0,yb=coord0(h0.centroid);s+=box(ll,yb-4,rr-ll,yy-yb+5,'#5babc8')+label(xx0,yb-20,'water',20,ink,1,'middle')
   def mass(g,hgt,col,lab):
    nonlocal s
    for d in sh.get_parts(g.intersection(l)):
     if d.length==0:continue
     ll,rr=sorted([coord0(P(c))[0]for c in [d.coords[0],d.coords[-1]]]);xx0,yb=coord0(d.centroid);y1=max(y+89,yb-hgt*gain)
     s+=box(ll,y1,max(2,rr-ll),yb-y1,col,snow,1)
     if lab:s+=label(xx0,y1-9,lab,18,ink,1,'middle')
   for d in p.ft.query(l,predicate='intersects'):mass(p.fp[d],p.ht[d],ink,'')
   for o in r['stalls']:mass(G(o),r['height'],teal,str(r['height'])+' m')
   if i==7:mass(fence.buffer(.0012),8,red,'wall 8 m')
   if i==2:
    for f0 in [-1,1]:
     xx0,yb=coord0(P(u+f0*np.array([.038,0])));s+=box(xx0-3,yb-100,6,100,ink)+circle(xx0,yb-121,32,teal)
   for t in p.rail:
    for q in sh.get_coordinates(l.intersection(t)):
     xx0,yb=coord0(P(q));ht=app(p.lvl[2],[q])[0];y1=yy-gain*(ht-lo)
     s+=box(xx0-27,y1,54,9,rail)+stroke(xx0,y1,xx0,y1-54,rail,2)+label(xx0,y1-63,f'rail {ht:.1f} m',21,rail,1,'middle')
   s+=label(x,y+502,f'Ground    {min(lv):.2f}–{max(lv):.2f} m    /    {l.length*1000:.0f} m cut    /    {r["span"][0]:.0f} × {r["span"][1]:.1f} m public room',23,mut)
   x=2448;s+=label(x,y+54,'To streets '+' and '.join(str(v['street'])for v in r['entries']),26,teal,1)+paragraph(x,y+135,r['activate'],54,25,37)+label(x,y+408,f"{r['area']:,.0f} m²   /   "+r['kind'],24,ink,1)
  finish('ground-'+str(j+1),w,h,s,'Vertical scale enlarged to read the ground. Tall background buildings clipped. Trees are indicative mature height. The footbridge is a plan reservation, without structural or flood verification.',out)
def locate(p,spaces,rooms,inside):
 z=p.z;records=[]
 for i,(t,place,k,w,h,wd,ht,caption)in enumerate(passages):
  if i==6:continue
  if i in [0,1,2,8]:
   g=G(rooms[1 if i in (2,8)else 0]['geometry']);name='Scales market'if i in (2,8)else 'High Court square'
   if i==1:g=G(spaces[2]['geometry']);name='High Court porch'
   pts=sh.get_coordinates(g);axes=sorted(np.diff(pts[:3],axis=0),key=np.linalg.norm);d=axes[-1]/np.linalg.norm(axes[-1]);v=np.array([-d[1],d[0]])
   if i==0:
    g0=max(vec(rooms[0]['stalls']),key=lambda v:v.area);u=pt(sh.get_point(sh.maximum_inscribed_circle(g0,tolerance=.0003),0));ht=9
   elif i==8:u=pt(g.centroid)+d*.018
   else:u=pt(g.centroid)
   area=oriented(u,np.arctan2(d[1],d[0]),[12,3,17,0,0,0,0,0,3][i],wd)
   if i==1:area=G(spaces[2]['fixtures'][0]);wd=float(min(dims([area])[0]))
  elif i==3:
   area=G(rooms[7]['stairs']).buffer(.0009,cap_style='flat');name='East gate';wd=12;ht=5
  elif i==5:
   e=z['crossings64'][3];area=G(e['line']).buffer(.002);name='Street 104';ht=e['clearM']
  elif i==7:area=p.fp[p.limit+3];name='Train shed'
  elif i in [4,9]:
   route=inside[8 if i==4 else 9];area=G(route['rooms'][0]['geometry']);name=route['name'];ht=p.rows[route['building']].get('storey',7)-.38
  records.append(dict(type=t,site=name,geometry=geo(area),source=place,profile=[wd,ht],number=i))
 write(out/'transitions.json',records)
 for j in range(3):
  W=3360;H=2330;s=page(W,'65b   /   SITE SECTIONS','Where the threshold goes    /    '+str(j+1),'The source drawing uses the measured principal span. The plan in the middle locates the proposal in gold. At right is its section. The cuts share a horizontal and vertical scale within each pair. Open depths are diagrammatic.')
  for l,r in enumerate(records[3*j:3*j+3]):
   i=r['number'];t,place,k,w,h,wd,ht,note=passages[i];wd,ht=r['profile'];q=G(r['geometry']);u=pt(q.centroid);span=max(.059,max(np.ptp(sh.get_coordinates(q),axis=0))*1.75)
   y=232+662*l;s+=label(48,y+14,t+'    /    '+place,29,ink,1);f=Frame(1236,y,847,597,*u,span);b=window(p,f)
   for m in rooms:b+=f.geom(vec(m['stalls']),'#b78155')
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
   s+=paragraph(48,y+512,note,78,23,33,mut)+paragraph(2150,y+512,'Plan footprint   '+str(round(q.area*1e6,1))+' m². '+('The 5 m stair joins the inner walk to the parapet.'if i==3 else 'Main dimension in section. See the room and walk drawings for the approach.'),77,23,34,mut)
  finish(f'site-{j+1}',W,H,s,'The tenth type, an elevated roof link, is withdrawn. There is no suitable pair of public landings at one height. Keep the route on the street.',out)
 return records
if __name__=='__main__':
 p=atlas();z=p.z;z['interiors65']=json.load(open(out/'inside.json'));z['spaces65']=json.load(open(out/'spaces.json'));z['large65']=json.load(open(out/'rooms.json'))
 z['transitions65']=locate(p,z['spaces65'],z['large65'],z['interiors65']);sections(p,z['large65']);storeplan(z,65)
