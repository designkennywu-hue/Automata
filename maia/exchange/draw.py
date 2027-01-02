from patch import m as geo
import sys,numpy as np,shapely as sh,contourpy,__main__ as G,subprocess
from shapely.ops import unary_union
from shapely.geometry import Point as Pt
def tone(h):
 k=[(0,(238,226,200)),(16,(232,203,160)),(28,(214,163,118)),(45,(188,112,84)),(75,(142,66,62)),(110,(98,40,62)),(160,(60,26,58)),(201,(28,18,48))]
 for (a,c),(b,d)in zip(k,k[1:]):
  if h<=b:return'#%02x%02x%02x'%tuple(int(c[i]+(d[i]-c[i])*max(0,h-a)/(b-a))for i in range(3))
 return'#1c1230'
def body(x0,y0,x1,y1,labels=True):
 g=G.__dict__;S,ST,H=g['S'],g['ST'],g['H'];o=[];box=sh.box(x0,y0,x1,y1)
 def path(q,**k):
  q=q.intersection(box.buffer(30));d=''
  for z in sh.get_parts(q):
   for r in([z.exterior]+list(z.interiors)if z.geom_type=='Polygon'else[z]if z.geom_type=='LineString'else[]):d+='M'+'L'.join(f'{x:.1f} {-y:.1f}'for x,y in np.asarray(r.coords)[:,:2])+('Z'if z.geom_type=='Polygon'else'')
  if d:o.append(f'<path d="{d}" '+' '.join(f'{a.replace("_","-")}="{v}"'for a,v in k.items())+'/>')
 near=box.buffer(60);net=g['net'];wall=dict(avenue=49,collector=40,local=26,lane=11);road=dict(avenue=33,collector=24,local=13,lane=6)
 path(box,fill='#e7e1d3')
 ctx=[(k,l.difference(S.buffer(.5)))for k,l in net if l.intersects(near)];ctx+=[(k,l)for k,l in net if k in('avenue','collector')and l.intersects(near)]
 ctx=[(k,z)for k,l in ctx for z in sh.get_parts(sh.line_merge(l)if l.geom_type!='LineString'else l)if z.length>1]
 path(unary_union([l.buffer(wall[k]/2)for k,l in ctx]),fill='#cfcac0');
 for r,q in zip(g['rows'],g['F']):
  if q.intersects(near)and not S.contains(q.centroid):path(q,fill='#d8cdb9',stroke='#b9ae9a',stroke_width=.5)
 path(unary_union([w.buffer(a/2)for _,a,_,_,w in ST]).intersection(S),fill='#d3cdc0')
 lanes=unary_union([w.buffer(a/2)for _,a,_,k,w in ST if k=='lane']);path(lanes.intersection(S),fill='#c3b8a8')
 path(unary_union([w.buffer(a/2)for _,a,_,k,w in ST if k=='walk']).intersection(S),fill='#e9d9b8')
 rd=unary_union([l.buffer(road[k]/2)for k,l in ctx]+[w.buffer(r/2)for _,_,r,k,w in ST if k=='street'and r]);path(rd,fill='#83888c')
 for k,l in ctx:
  if k=='avenue':path(l.buffer(4),fill='#9db386')
  if k=='collector':path(l,fill='none',stroke='#e9dfae',stroke_width=.8)
 for _,_,r,k,w in ST:
  if k=='street':path(w,fill='none',stroke='#dfe2e3',stroke_width=.35,stroke_dasharray='3 4')
 for b in g['blocks']:path(b,fill='#d9d2bb')
 path(g['COURT'],fill='#efe6d2',stroke='#b8a888',stroke_width=.8);path(g['STEPS'],fill='#e6d8ba')
 A,ax,ay=g['A'],g['ax'],g['ay'];P=lambda s,v:A+ax*s+ay*v;ln=lambda a,b,w=.5,c='#a08f6c':o.append(f'<line x1="{a[0]:.1f}" y1="{-a[1]:.1f}" x2="{b[0]:.1f}" y2="{-b[1]:.1f}" stroke="{c}" stroke-width="{w}"/>')
 for s in np.arange(174,250,2.2):ln(P(s,-9),P(s,9))
 for v in(-9,9):ln(P(170,v),P(252,v),.9)
 for s in(60,74,88,102,116,130,144,158):ln(P(s,-42),P(s,10 if 88<s<140 else 42),.35,'#cdbd9a')
 path(g['GARDEN'],fill='#9dbb7c',stroke='#6f8d55',stroke_width=.8);path(g['YARD'],fill='#e9d9b8',stroke='#b8a888',stroke_width=.6)
 path(g['HALF'],fill='#e9d9b8',stroke='#b8a888',stroke_width=.6)
 path(unary_union([c for c in g['COURTS']]),fill='#aebf8d')
 tr=[]
 for h in g['houses']:
  path(h['p'],fill=tone(h['h']),stroke='#5a4a3c',stroke_width=.5)
 for h in g['houses']:
  if'shaft'in h:
   path(sh.affinity.translate(h['shaft'],h['top']*.10,-h['top']*.07),fill='#000',fill_opacity=.16);path(h['shaft'],fill=tone(h['top']),stroke='#1b1020',stroke_width=.9)
 for l in g['PASS']:path(l.buffer(2.3,cap_style='flat'),fill='#f3e7c8',stroke='#8a7248',stroke_width=.45,stroke_dasharray='2 1.5')
 path(sh.affinity.translate(g['SHAFT'],20,-14),fill='#000',fill_opacity=.2);path(g['BASE'],fill='#b98a5a',stroke='#3b2a20',stroke_width=.8);path(g['SHAFT'],fill='#1c1230',stroke='#f0c060',stroke_width=1.6)
 path(g['HALL'],fill='#caa04a',stroke='#5a4020',stroke_width=.9);c=g['HALL'].centroid;o.append(f'<circle cx="{c.x:.1f}" cy="{-c.y:.1f}" r="10.5" fill="#e2c272" stroke="#5a4020" stroke-width=".8"/>')
 # trees
 rng=np.random.default_rng(3);built=unary_union([h['p']for h in g['houses']]+[g['BASE'],g['HALL']]).buffer(2)
 for n,w,r,k,l in ST:
  if k=='street'and w>=16:
   for sd in(-1,1):
    e=l.parallel_offset(abs(r/2+2),'left'if sd>0 else'right')
    for d in np.arange(9,e.length,13 if w>20 else 17):q=e.interpolate(d);tr.append((q.x,q.y,2.6))
 for k,l in ctx:
  if k in('avenue','collector'):
   for sd in((-1,0,1)if k=='avenue'else(-1,1)):
    e=l if sd==0 else l.parallel_offset(road[k]/2+2.5,'left'if sd>0 else'right')
    for z in sh.get_parts(e):
     for d in np.arange(6,z.length,13):q=z.interpolate(d);tr.append((q.x,q.y,2.8))
 for s in np.arange(64,152,11):
  for v in(-38,-29):tr.append((*P(s,v),3.6))
 for _ in range(60):
  q=Pt(rng.uniform(1946,2020),rng.uniform(-752,-676))
  if g['GARDEN'].buffer(-4).contains(q)and q.distance(Pt(1982,-712))>13:tr.append((q.x,q.y,rng.uniform(3,5)))
 for b in g['blocks']:
  f=b.buffer(-3).difference(built)
  if f.area>60:
   x0_,y0_,x1_,y1_=f.bounds
   for _ in range(int(f.area/110)):
    q=Pt(rng.uniform(x0_,x1_),rng.uniform(y0_,y1_))
    if f.contains(q):tr.append((q.x,q.y,rng.uniform(2,3.4)))
 clear=rd.buffer(.6)
 for x,y,r in tr:
  q=Pt(x,y)
  if box.contains(q)and(not rd.contains(q)or any(k=='avenue'and l.distance(q)<2 for k,l in ctx))and not built.contains(q):o.append(f'<circle cx="{x:.1f}" cy="{-y:.1f}" r="{r:.1f}" fill="#5f8a4e" fill-opacity=".85"/>')
 # crossings
 L=[(r,l)for _,_,r,k,l in ST if k=='street'and r]+[(road[k],l)for k,l in net if k in('avenue','collector')and l.intersects(near)]
 for i,(r,l)in enumerate(L):
  for j,(q,m)in enumerate(L):
   if i==j:continue
   for p in ([l.intersection(m.buffer(1)).centroid]if l.distance(m)<1 else[]):
    if p.is_empty:continue
    d=l.project(p)
    for sg in(-1,1):
     e=d+sg*(q/2+5)
     if 8<e<l.length-8:
      a,b=l.interpolate(e-1),l.interpolate(e+1);u=np.array([b.x-a.x,b.y-a.y]);u/=np.hypot(*u);n=np.array([-u[1],u[0]]);c=np.array([(a.x+b.x)/2,(a.y+b.y)/2])
      for t in np.arange(-r/2+.7,r/2-.3,1.35):ln(c+n*t-u*1.9,c+n*t+u*1.9,.65,'#fbfbf8')
 xs=np.arange(x0,x1+6,6.);ys=np.arange(y0,y1+6,6.);XX,YY=np.meshgrid(xs,ys);Z=H(XX.ravel(),YY.ravel()).reshape(XX.shape);cg=contourpy.contour_generator(XX,YY,Z)
 for v in range(int(Z.min())//2*2,int(Z.max())+2,2):
  for c in cg.lines(v):o.append('<path d="M'+'L'.join(f'{a:.1f} {-b:.1f}'for a,b in c)+f'" fill="none" stroke="#1c5fb0" stroke-opacity="{.75 if v%10==0 else .32}" stroke-width="{1.3 if v%10==0 else .6}"/>')
 return o
FONT='font-family="Helvetica Neue, Helvetica, Arial"'
def txt(x,y,s,size=15,c='#1d2226',w=400,a='start'):return f'<text x="{x}" y="{y}" {FONT} font-size="{size}" font-weight="{w}" fill="{c}" text-anchor="{a}">{s}</text>'
def frame(o,view,x,y,w,h):
 x0,y0,x1,y1=view;return f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="{x0} {-y1} {x1-x0} {y1-y0}">'+''.join(o)+'</svg>'
def save(n,W,H_,o):
 open(f'maia/exchange/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H_}" viewBox="0 0 {W} {H_}"><rect width="{W}" height="{H_}" fill="#f6f4ef"/>'+''.join(o)+'</svg>');subprocess.run(['rsvg-convert',f'maia/exchange/{n}.svg','-o',f'maia/exchange/{n}.png'],check=True)
SPOTS=[((1769,-663),'Exchange tower','201 m. Moved 93 m onto the hilltop, with a lobby you can walk through.'),
((1752,-760),'Exchange Court','The open heart of the hill, hidden from the avenue until you climb in.'),
((1808,-728),'Old trading hall','New landmark: a low domed hall, now a food hall.'),
((1740,-845),'Exchange Steps','Wide steps from the avenue, with ramps on both sides.'),
((1788,-300),'Climb Street','Rises 29 m and ends at the tower.'),
((1760,-398),'Halfway square','A level place to stop on the climb.'),
((1686,-548),'The lanes','Old 3 to 5 floor houses, tight bends and a small yard.'),
((1905,-565),'Bond Street','A narrow canyon between the tallest towers.'),
((1982,-712),'Crest Garden','A quiet green place beside the towers.'),
((1640,-747),'Cross Walk','Walkers only: straight across the hill through the court.'),
((1716,-903),'Tram stop','Moved from the east so it lands at the foot of the steps.')]
def plan_sheet():
 v=(1440,-1010,2110,-110);o=body(*v);P=lambda s,w:G.A+G.ax*s+G.ay*w
 # tram: track and two platforms at the foot of the steps
 av=[l for k,l in G.main if k=='avenue'and l.distance(Pt(1740,-905))<20][0];c=av.project(Pt(1742,-906))
 for sd in(-2.1,2.1):
  l=av.parallel_offset(abs(sd),'left'if sd>0 else'right').intersection(sh.box(*v));o+=['<path d="M'+'L'.join(f'{x:.1f} {-y:.1f}'for x,y in z.coords)+'" fill="none" stroke="#5b4a3a" stroke-width=".7"/>'for z in sh.get_parts(l)]
 for sd in(-5.6,5.6):
  a=[av.interpolate(c+d)for d in(-46,-14)];a=np.array([(q.x,q.y)for q in a]);u=(a[1]-a[0])/32;n=np.array([-u[1],u[0]])*sd;a=a+n;o.append(f'<line x1="{a[0][0]:.1f}" y1="{-a[0][1]:.1f}" x2="{a[1][0]:.1f}" y2="{-a[1][1]:.1f}" stroke="#f4d27a" stroke-width="3.4"/>')
 for i,((x,y),_,_)in enumerate(SPOTS):o.append(f'<circle cx="{x}" cy="{-y}" r="9.5" fill="#fff" stroke="#12181c" stroke-width="1.3"/>'+txt(x,-y+4.3,str(i+1),12,w=700,a='middle'))
 W,Hh=2200,2040;s=1900/900;w=670*s;q=[frame(o,v,50,90,w,1900),txt(50,58,'Exchange, first piece: the hilltop redrawn',34,w=600)];x=w+95;y=120
 for i,(_,a,b)in enumerate(SPOTS):
  q+=[f'<circle cx="{x+16}" cy="{y-6}" r="17" fill="#fff" stroke="#12181c" stroke-width="2"/>',txt(x+16,y,str(i+1),18,w=700,a='middle'),txt(x+48,y-4,a,23,w=600)];line='';yy=y+23
  for wd in(b+' ~').split():
   if wd=='~'or len(line)+len(wd)>54:q.append(txt(x+48,yy,line,18,'#454e54'));yy+=23;line=''
   if wd!='~':line+=wd+' '
  y=yy+28
 y+=20;q.append(txt(x,y,'Building height',21,w=600));y+=18
 for i,(h,l)in enumerate([(8,'2'),(16,'4'),(28,'7'),(45,'11'),(75,'19'),(110,'28'),(160,'40'),(201,'49')]):q+=[f'<rect x="{x+i*74}" y="{y}" width="74" height="26" fill="{tone(h)}"/>',txt(x+i*74+37,y+48,l,17,a='middle')]
 y+=75;q.append(txt(x,y,'floors',17,'#454e54'));y+=45
 q+=[f'<line x1="{x}" x2="{x+60}" y1="{y-6}" y2="{y-6}" stroke="#1c5fb0" stroke-width="3"/>',txt(x+75,y,'Ground height: thick line every 10 m, thin every 2 m',18)];y+=36
 q+=[f'<rect x="{x}" y="{y-14}" width="60" height="11" fill="#f3e7c8" stroke="#8a7248" stroke-dasharray="5 3"/>',txt(x+75,y,'Way through a block, covered where a building crosses it',18)];y+=36
 q+=[f'<line x1="{x}" x2="{x+100*s}" y1="{y}" y2="{y}" stroke="#12181c" stroke-width="4"/>',txt(x+100*s+15,y+6,'100 m, north up',18)]
 save('plan',W,Hh,q)
def simple(new):
 v=(1440,-1010,2110,-110);b=sh.box(*v);o=[f'<rect x="1440" y="110" width="670" height="900" fill="#cfcac0"/>'];g=lambda q,f,**k:o.extend('<path d="M'+'L'.join(f'{x:.1f} {-y:.1f}'for x,y in z.exterior.coords)+f'Z" fill="{f}" stroke="#4d4036" stroke-width="{k.get("w",.4)}"/>'for z in sh.get_parts(q)if z.geom_type=='Polygon')
 for z in G.p['blocks']:
  z=geo(z)
  if z.intersects(b)and not(new and G.S.contains(z.centroid)):g(z,'#e6dfcf',w=0)
 if new:
  for z in G.blocks:g(z,'#e6dfcf',w=0)
  for z in(G.COURT,G.STEPS,G.YARD,G.HALF):g(z,'#fff7e2',w=0)
  g(G.GARDEN,'#9dbb7c',w=0)
 for i,z in enumerate(G.F):
  if z.intersects(b)and not(new and G.S.contains(z.centroid)):g(z,tone(G.rows[i]['height'])if G.S.contains(z.centroid)else'#d8cdb9',w=.25)
 if new:
  for h in G.houses:g(h['p'],tone(h['h']),w=.25)
  for h in G.houses:
   if'shaft'in h:g(h['shaft'],tone(h['top']))
  g(G.BASE,tone(20));g(G.HALL,'#caa04a');g(G.SHAFT,tone(201),w=1)
 c=(1769,-663)if new else(1703,-597);o.append(f'<circle cx="{c[0]}" cy="{-c[1]}" r="30" fill="none" stroke="#f0b020" stroke-width="5"/>');return o,v
def compare_sheet():
 W=2200;q=[txt(50,58,'What changes',34,w=600)];s=1150/900
 for n,(new,t_)in enumerate([(0,'Now: towers spread evenly, the tower in an ordinary plot'),(1,'Redraw: the tower on the hilltop, heights step down from it')]):
  o,v=simple(new);x=50+n*1070;q+=[txt(x,105,t_,23),frame(o,v,x,122,670*s,1150)]
 # cut from the low road, up Climb Street, through the court, down to the avenue
 L=sh.LineString([(1801,-105),(1797,-176),(1790,-330),(1783,-470),(1776,-615),(1769,-663),(1741,-902),(1733,-985)]);k=2100/L.length;y0=1990;z0=310;X=lambda d:50+d*k;Y=lambda z:y0-(z-z0)*k
 q.append(txt(50,1340,'A walk through it, seen from the west, at true height',28,w=600));d=np.arange(0,L.length+1,3.);c=sh.get_coordinates(sh.line_interpolate_point(L,d));z=G.H(c[:,0],c[:,1]);it=[]
 for h in G.houses:
  a=np.array([(L.project(Pt(t_)),0)for t_ in h['p'].exterior.coords])[:,0];cc=h['p'].centroid;D=L.distance(cc);dn=L.interpolate(L.project(cc))
  if cc.x>dn.x and D<190:
   b_=G.H(cc.x,cc.y)[0];it.append((D,a.min(),a.max(),b_,h['h']))
   if'shaft'in h:
    a=[L.project(Pt(t_))for t_ in h['shaft'].exterior.coords];it.append((D-.1,min(a),max(a),b_,h['top']))
 mix=lambda f:'#%02x%02x%02x'%tuple(int(u+(w-u)*f)for u,w in((0xb9,0xee),(0x8f,0xea),(0x77,0xe2)))
 for D,a,b_,g_,h in sorted(it,key=lambda r:-r[0]):q.append(f'<rect x="{X(a):.1f}" y="{Y(g_+h):.1f}" width="{(b_-a)*k:.1f}" height="{(h+12)*k:.1f}" fill="{mix(min(1,D/190))}" stroke="#8d7a6a" stroke-width=".6"/>')
 T=L.project(G.SHAFT.centroid);tb=G.H(1769,-663)[0];q+=[f'<rect x="{X(T-17):.1f}" y="{Y(tb+16):.1f}" width="{34*k}" height="{20*k}" fill="#b98a5a" stroke="#3b2a20"/>',f'<rect x="{X(T-15):.1f}" y="{Y(tb+201):.1f}" width="{30*k}" height="{189*k}" fill="#1c1230" stroke="#f0b020" stroke-width="2"/>',f'<rect x="{X(T-17):.1f}" y="{Y(tb+9):.1f}" width="{34*k}" height="{9*k}" fill="#f6e3b0"/>']
 hc=G.HALL.centroid;hd=L.project(hc);hz=G.H(hc.x,hc.y)[0];q+=[f'<rect x="{X(hd-22):.1f}" y="{Y(hz+10):.1f}" width="{44*k}" height="{13*k}" fill="#caa04a" stroke="#5a4020"/>',f'<path d="M{X(hd-11):.1f} {Y(hz+10):.1f}A{11*k} {9*k} 0 0 1 {X(hd+11):.1f} {Y(hz+10):.1f}Z" fill="#e2c272" stroke="#5a4020"/>']
 q.append(f'<path d="M{X(0)} {Y(z0-8)}'+''.join(f'L{X(a):.1f} {Y(b):.1f}'for a,b in zip(d,z))+f'L{X(d[-1])} {Y(z0-8)}Z" fill="#6f7a5c"/>')
 from base import mc,M
 zz=mc(M[1],[(c[:,1]+8050)/23,(c[:,0]+8050)/23],order=1);q.append('<path d="M'+'L'.join(f'{X(a):.1f} {Y(b):.1f}'for a,b in zip(d,zz))+'" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="8 6"/>')
 for a,n_ in((35,'Low road'),(260,'Climb Street'),(T,'Tower'),(L.project(Pt(1755,-760)),'Court'),(L.project(Pt(1745,-850)),'Steps'),(L.length-62,'Avenue and tram')):q.append(txt(X(a),Y(z0)+52,n_,20,a='middle',w=600))
 q.append(txt(50,2085,'White dashes: the ground before this redraw.',18,'#454e54'));save('compare',W,2110,q);print('court to avenue: ',z[int(L.project(Pt(1752,-790))//3)].round(1),z[int(L.project(Pt(1741,-892))//3)].round(1),'climb',z[int(75//3)].round(1),'->',z[int(T//3)].round(1))
def sheet():plan_sheet();compare_sheet()
