from common65 import *
acts=[
('Exchange steps','Landings around a low plinth','bank messengers at lunch'),
('Lantern night stalls','Two stall bars with an aisle','night cooks after the tram'),
('High Court porch','One-sided colonnade','petitioners waiting at opening'),
('Paper awning','Foldout paper racks','printers before the rain'),
('West Mill workbench','Saw horses and covered end','joiners at first light'),
('Garden gallery','Paired planters','garden club at noon'),
('North Steps seats','Seats in pairs','children after class'),
('Weir listening post','Sheltered dial and gauge','pump crew at first shift'),
('Wharf porters bench','Rear bench with a clear flank','porters changing at six'),
('Central departures','Board above a waiting rail','commuters at rush hour'),
('Copper trade gate','Paired gateposts','carriers at shift change'),
('Scales table','Scales under canopy','market porters at dawn'),
('Switchback ledge','Shallow stepped bench','walkers before the climb'),
('Kiln racks','Double drying rack','potters at noon'),
('Common play court','Chalk games and a seat','children in the afternoon'),
('Nursery bench','Glazed plant bench','gardeners before noon'),
('Freight shelter','Covered signing table','loaders on the night shift'),
('Spindle loom stand','Cloth beam on piers','weavers drying yarn'),
('Ink drying court','Long paper drying racks','binders hanging sheets'),
('Halt signals','Rail clock and a bench','evening train passengers')]
def design(p,data):
 for r in data:
  d=r['id'];a=r['kind'];x=np.array(r['centre']);road=G(r['access']);u=pt(road.interpolate(0));v=x-u;v/=np.linalg.norm(v);dx=np.array([-v[1],v[0]]);rad=r['radius']
  if d<20:name,piece,busy=acts[d]
  else:
   name=r['name'];piece=['market seat','toll shelter','garden bench','mooring post','notice board','repair bench','game table','cider press'][a];busy=['morning trade','walkers after lunch','gardeners in the morning','boat crews at dusk','commuters before nine','repair crews at noon','families after school','harvest crews at dawn'][a]
  # Fixed edge against the back of the bay. Put paired features off the centre aisle.
  typ='bench';col='#83522e';hh=.5;offs=[(0,.49,1.18,.21)]
  if d in [1,3,11,17,18,13] or d>=20 and a==5:typ='rack';offs=[(-.60,0,.25,1.04),(.60,0,.25,1.04)];hh=1.65;col=red
  elif d in (2,4,7,9,15,16)or d>=20 and a in [1,4,7]:typ='porch';offs=[(0,.46,1.26,.49)];hh=3.15;col='#345b7c'
  elif d in (0,12):typ='steps';offs=[(0,.22,1.34,.18),(0,.42,1.18,.18),(0,.62,.96,.18)];hh=.45
  elif d in [5,6,10,14]or d>=20 and a in [2,6]:typ='pair';offs=[(-.58,.12,.25,.53),(.58,.12,.25,.53)];hh=.75;col=teal
  if rad<2.45:typ='rail';offs=[(0,.62,.84,.15)];hh=1.05
  furniture=[oriented(x+rad*(dx*i+v*j)/1000,np.arctan2(dx[1],dx[0]),k*rad,l*rad)for i,j,k,l in offs]
  assert all(G(r['geometry']).covers(g)for g in furniture)
  if d==112:piece='clock dial and canopy';busy='visitors before the hourly bell'
  r.update(name=name,piece=piece,form=typ,users=busy,fixtures=pack(furniture),height=hh,col=col)
def public(p,spaces):
 real=observed();cases=json.load(open(out/'public.json'))
 for j in range(2):
  w,h=3480,2580;s=page(w,'65    /    PUBLIC GROUND','From the long frontage to the sheltered edge    /    '+str(j+1),'Real site and Maia are drawn at the same scale. The dashed line is the cut. The two profiles use one scale within each pair. Dotted edges lack heights. Gold shows the reserved room. Red paths meet a street.')
  for m in range(4):
   k=j*4+m;e=cases[k];pool=[r for r in spaces if r['kind']==k];r=max(pool,key=lambda r:r['radius'])if pool else spaces[7]
   if k==4:r=spaces[9]
   r=p.z['large65'][k];x=49;y=237+570*m;span=e['span'];a=G(e['line']);u=np.array(r['centre']);dr=np.subtract(*sh.get_coordinates(G(r['geometry']))[:2]);dr=dr/np.linalg.norm(dr);dv=np.array([-dr[1],dr[0]])*a.length*.5;b=L([u-dv,u+dv]);height=158
   for t,l in enumerate([a,b]):
    xx=x+t*1140;f=Frame(xx,y,503,496,*(e['centre']if not t else u),span);name=e['place']if t==0 else r['name']
    body=osm(f,real[e['key']])if t==0 else window(p,f,False)+f.geom(G(r['geometry']),'#eacc89',ink,1.3)+f.geom(vec(r['stalls']),teal)+line(f,[G(c0['line'])for c0 in r['entries']],4,red)
    s+=f.border(body+f.geom(l,'none',rail,3.2,'stroke-dasharray="9 6"'))+scale(f,50)+label(xx+530,y+41,name,28,ink,1)
    wall=e['walls']if not t else []
    if t:
     for i in p.ft.query(l,predicate='intersects'):
      tr=sh.line_locate_point(l,sh.points(sh.get_coordinates(p.fp[i].intersection(l))))*1000
      wall.append([int(i),min(tr),max(tr),p.ht[i],'roof'])
    x0=xx+542;yy=y+377;gain=512/(span*900)
    s+=box(x0,yy-265,512,265,'#e3ece9')+stroke(x0,yy,x0+512,yy,ink,2)
    for n,x1,x2,ht,how in wall:
     wd=(x2-x1)*gain;y1=yy-min(252,ht*gain)
     if ht:s+=box(x0+x1*gain,y1,wd,yy-y1,teal if how=='levels'else ink)
     else:s+=stroke(x0+x1*gain,yy,x0+x1*gain,yy-41,mut,3,'stroke-dasharray="5 5"')+label(x0+x1*gain,yy-49,'?',19,mut)
    if t:s+=box(x0+256-r['span'][1]*gain*.5,yy-11,r['span'][1]*gain,11,yellow)+label(x0,y+429,f"{r['span'][0]:.0f} × {r['span'][1]:.0f} m   /   {len(r['entries'])} ways in",22,teal,1)
    else:s+=label(x0,y+429,f"{e['toM']-e['fromM']:.1f} m clear on cut",23,mut,1)
   x=2346;s+=label(x,y+39,e['name'],32,teal,1)+paragraph(x,y+117,e['note'],65,26,40)+paragraph(x,y+317,r['activate'],65,25,37,mut)
  finish('public-'+str(j+1),w,h,s,'Teal profiles use 3.2 m per mapped level. Black profiles use tagged height or the Maia roof list. A clear intercept measures the space between buildings across the focus, including road and planting.',out)
def directions():
 for j in range(2):
  w=3230;h=2440;s=page(w,'65   /   TRANSITIONS','From outdoors to shelter    /    '+str(j+1),'Each pair shares a scale. Blue is the measured plan width, below it the section. Pale green is the proposal. Longitudinal cuts for steps and upper links. Dotted ends indicate an open slice. Unknown dimensions stay blank.')
  for m,(name,place,k,a,b,u,v,note)in enumerate(passages[5*j:5*j+5]):
   x=48;y=230+425*m;s+=label(x,y+6,name,31,teal,1)+label(x,y+63,place,25,ink,1)+paragraph(x,y+126,note,47,24,36)
   gain=min(1040/max(a,u),222/max(b or 1,v))
   for t,(l,ht)in enumerate([(a,b),(u,v)]):
    col=ink if not t else teal;xx=835+t*1170;X=xx+gain*l;bot=y+325
    desc=('Source   'if t==0 else 'Maia   ')+str(l)+' m   ×   '+(str(ht)+' m'if ht else 'unknown')
    s+=label(xx,y+5,desc,24,col,1)+box(xx,y+37,gain*l,42,sky if not t else leaf)+stroke(xx,y+58,X,y+58,red,2,'stroke-dasharray="6 5"')
    if name in ['Steps','Arcade','Porch','Market door','Concourse']:
     for xx0 in np.linspace(xx,X,9):s+=stroke(xx0,y+37,xx0,y+79,col,1.6)
    if not ht:s+=label(xx,bot-96,'No height recorded',24,mut);continue
    top=bot-gain*ht;s+=stroke(xx-10,bot,X+10,bot,col,3)
    if name=='Steps':
     for l0 in range(18):s+=box(xx+gain*l*l0/18,bot-gain*ht*(l0+1)/18,gain*l/18,gain*ht*(l0+1)/18,col)
    elif name=='Upper link':s+=stroke(xx,top,X,top,col,9)+stroke(xx,top-19,xx,bot,col,14)+stroke(X,top-19,X,bot,col,14)
    else:
     s+=stroke(xx,bot,xx,top+.18*ht*gain,col,5)+stroke(X,bot,X,top+.18*ht*gain,col,5)
     if name in ['Concourse','Underpass','Arcade','Market door']:s+=path(f'M{xx} {top+.18*ht*gain} Q{(xx+X)/2} {top-.18*ht*gain} {X} {top+.18*ht*gain}','none',col,5)
     else:s+=path(f'M{xx} {top+.18*ht*gain} V{top} H{X} V{top+.18*ht*gain}','none',col,5)
   s+=stroke(48,bot+45,w-50,bot+45,'#acb9af',1)
  finish(f'thresholds-{j+1}',w,h,s,'Measured spans in plan and section. The sliced depth, arch curvature and step marks are diagrammatic. Upper link is a design option. The height at the Scala entrance differs from the gallery skylight.',out)
def places(p,spaces):
 for j in range(5):
  w,h=3480,2950;s=page(w,'65    /    SPACES','The last few metres from the street    /    '+str(j+1),'Each detail covers 31 m. White is the 1.8 m entry. Gold is the bay. The fixture stands off the approach. See ladder.csv for the street and the larger space in each district.')
  for m,r in enumerate(spaces[j*20:j*20+20]):
   x=47+m%4*851;y=263+m//4*525;f=Frame(x,y,427,405,*r['centre'],.031)
   body=window(p,f,False)+f.geom(G(r['geometry']),yellow,ink,1.3)+f.geom(G(r['walk']),snow,ink,1.2)+f.geom(vec(r['fixtures']),r['col'],ink,1)
   s+=label(x,y-24,r['name'],26,ink,1)+f.border(body)+scale(f,10)
   x+=454;s+=paragraph(x,y+38,r['piece'],25,23,29,teal)+paragraph(x,y+135,r['users'],26,22,28,ink)+label(x,y+251,f"Street {r['road']}   /   {2*r['radius']:.1f} m",21,ink,1)+paragraph(x,y+303,r['precedent']+'  /  '+r['form'],25,21,27,mut)+paragraph(x,y+369,r['cause'][:31],33,16,20,mut)
  finish(f'bays-{j+1}',w,h,s,'The diagram reserves a footprint. It does not check furniture clearances, structural posts or the turning path of a particular bot.',out)
if __name__=='__main__':
 p=atlas();data=json.load(open(out/'places.json'));design(p,data);write(out/'spaces.json',data);p.z.update(spaces65=data,interiors65=json.load(open(out/'inside.json')),transitions65=passages);storeplan(p.z,65)
 directions();public(p,data);places(p,data)
