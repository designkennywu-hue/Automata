from draw65 import *
def skyline(p):
 w=3770;h=2670;s=page(w,'65    /    FOUR ELEVATIONS','A cluster above the platforms, a clock beyond the fields','Each elevation projects every building onto one baseline. Same 12.5 km horizontal scale. Vertical scale enlarged 5 times. Near, middle and far rooflines are measured from each facade, including the ground below it.')
 base=np.array([r['base']for r in p.rows]);top=base+p.ht
 for j,name in enumerate(['South   /   west to east','West   /   north to south','North   /   east to west','East   /   south to north']):
  y=236+j*582;gain=1.44;cx=1890;bottom=y+466
  s+=label(48,y,name,30,ink,1)+box(90,y+37,3600,439,'#e6efe9')
  def rotate0(xx):return [xx[:,0],-xx[:,1],-xx[:,0],xx[:,1]][j]
  x=rotate0(p.at);depth=[p.at[:,1],p.at[:,0],-p.at[:,1],-p.at[:,0]][j]
  for v in (300,350,400,450,500,550):
   y0=bottom-gain*(v-280);s+=label(34,y0,str(v),20,mut)+stroke(90,y0,3690,y0,snow,1.4)
  for lo,hi,c in [(2,7,'#99b7ac'),(-2,2,'#477b7e'),(-7,-2,'#183d4a')]:
   xx=np.linspace(-6.25,6.25,2400);rr=np.zeros(len(xx))
   ix=(depth>=lo)&(depth<hi);i=np.rint((x[ix]+6.25)/12.5*(len(xx)-1)).astype(int)
   for n in (-1,0,1):np.maximum.at(rr,np.clip(i+n,0,len(rr)-1),top[ix])
   arr=np.c_[cx+288*xx,bottom-gain*np.clip(rr-280,0,292)]
   s+=path(points(arr)+f'L3690 {bottom} H90 Z',c)
  for i,n in [(1,'Exchange'),(2,'Clock hall')]:
   xx=cx+x[i+p.limit]*288;yy=bottom-gain*(top[i+p.limit]-280)
   s+=stroke(xx,yy-8,xx,y+73,red,2)+circle(xx,yy,6,red)+label(xx,y+62,n,23,red,1,'middle')
  s+=bar(95,bottom+44,'1 km',288)+label(w-94,bottom+44,'Teal in the middle 4 km    /    pale beyond    /    ink in front',22,mut,0,'end')
 finish('skyline',w,h,s,'Grade and roofs only. Distance bands show the roof envelope at 5.2 m intervals. Ground between buildings and mountain ridges are omitted. See views.png for the actual terrain on the sightlines.',out)
def views(p):
 w=3660;h=3100;s=page(w,'65   /    SIGHTLINES','Ten landmarks and two ridge views','Gold is the protected sightline. Red shows the old clock approach. Each profile follows the dashed direction on the plan. See views.json for levels, margins and test widths.')
 for j,r in enumerate(p.z['outlooks65']):
  x=47+1194*(j%3);y=240+j//3*690;a=np.array(r['start']);b=np.array(r['end']);l=L([a,b]);xy=(a+b)/2
  f=Frame(x,y+35,527,482,*xy,max(.135,max(abs(b-a))*1.37))
  s+=label(x,y,str(j+1).zfill(2)+'   '+r['name'],29,ink,1)
  b0=window(p,f,False)
  if j==2:b0+=line(f,L([r['previous'],a]),5,red)
  b0+=line(f,l,7,ink)+f.geom(l,'none',yellow,4,'stroke-dasharray="8 4"')+circle(*f.pos(*a),10,ink)+circle(*f.pos(*b),11,red)
  s+=f.border(b0)+scale(f,1000 if j>9 else 25 if l.length<.21 else 100)
  x0=x+550;y0=y+516;uu=samp(l,.002);land=app(p.lvl[0],uu);ii=p.ft.query(l,predicate='intersects');lo=min(land)-4;hi=max([r['top'],r['eye'],*[p.ht[k]+p.rows[k]['base'] for k in ii]])+6
  gain=402/(hi-lo);s+=box(x0,y+35,585,482,'#e4eeeb')
  s+=path(points(np.c_[np.linspace(x0,x0+584,len(uu)),y0-gain*(land-lo)])+f'L{x0+584} {y0}H{x0}Z','#97ab87')
  for k in ii:
   e=p.rows[k];d=sh.get_coordinates(p.fp[k].intersection(l));dx=sh.line_locate_point(l,sh.points(d))*584/l.length
   s+=box(x0+min(dx),y0-(e['base']+e['height']-lo)*gain,max(1,np.ptp(dx)),e['height']*gain,red if k==j+p.limit else ink)
  for c,d in [(ink,5),(yellow,3)]:s+=stroke(x0,y0-gain*(r['eye']-lo),x0+584,y0-gain*(r['top']-lo),c,d)
  s+=label(x0+12,y+67,f"{r['eye']:.1f} m   to   {r['top']:.1f} m",21,ink,1)
  result='Open' if r['clear']else 'Blocked'
  note=['Old approach blocked. Move onto the wall walk.'if j==2 else f"{len(r['before'])} roof interventions    /    {r['wideM']:.1f} m corridor"][0]
  s+=label(x,y+563,f"{result}    /    {l.length*1000:,.0f} m    •    {note}",24,teal,1)
 finish('views',w,h,s,'All shells use full roof height. 1 m ground samples, walls and motorway decks. Intervening vegetation, rail furniture and signs are untested. Last two lines end on the sampled ridge.',out)
def closeups(p):
 w=3390;h=2330;s=page(w,'65    /    COURTS','Where the plot rows turn the corner','Gold dots mark doors. Green marks the land left between plots. Read each row from street block to roof plan to a neighbourhood with a similar grain. All nine windows are 380 m wide.')
 real=observed()
 for j,(i,k,note)in enumerate([(18,'J2','Bindery courts leave air behind the bookshops.'),(17,'D2','Yards face the weaving rooms behind the corner stoops.'),(112,'D7','A planted strip follows the covered parapet. Leave two road openings.')]):
  mm=p.m;ix=np.where((mm[:,1]==i)&(mm[:,9]==1))[0]
  if j==2:
   u=np.array(json.load(open(folder(64)/'ten.json'))[5]['xy']);v=sh.get_coordinates(real[k]['roof']);r=np.array([0,.428])
  else:
   c=sh.points(mm[ix,3:5]);scores=np.array([len(p.lt.query(t.buffer(.092))) for t in c]);u=pt(c[scores.argmax()]);r=[-.59,.37]if i==18 else [.38,-.12]
  y=245+653*j
  for m in range(3):
   f=Frame(48+818*m,y,788,580,*(u if m!=2 else r),.38)
   if m==0:body=p.land(f)+p.street(f)+f.geom(p.rr[p.rt.query(B(*f.b))],leaf)+f.geom(p.v[p.lt.query(B(*f.b))],snow,'#8a886f',1.3)
   elif m==1:body=window(p,f)
   else:body=osm(f,real[k])
   s+=f.border(body)+scale(f,50)
  s+=label(2522,y+60,p.names[i],37,ink,1)+label(2522,y+123,'Beside '+real[k]['name'],27,teal,1)+paragraph(2522,y+211,note,42,28,39)
  rows=list(csv.reader(open(out/'middles.csv')));r=next(t for t in rows[1:]if int(t[0])==i)
  s+=label(2522,y+423,r[-1]+'% outside all land titles',25,ink,1)+label(2522,y+468,f"{len(set(ix)&set(p.lot[e]for e in p.id))} of {len(ix)} corner plots built",24,mut)
 finish('corners',w,h,s,'Nördlingen, Iidabashi and Steinbühl use the archived ground maps. See middles.csv for the area ledger. Large pockets at least 460 m² have their own measured uses in common.json.',out)
if __name__=='__main__':
 p=atlas();skyline(p);closeups(p);views(p)
