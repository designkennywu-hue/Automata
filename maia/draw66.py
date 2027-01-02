from hooks66 import *
colors0={'walk':teal,'bot':'#078473','air':'#9a3880','road':'#b64b28','climb':'#805127','indoor':ink}
def portrait(p):
 z=p.z;prep(p);w,h=2800,2060;s=page(w,'66 / 10','Four street views with more than the tip showing','Left, the original approach in grey and the new street position in red. Right, a section to the landmark. Gold marks the visible height on its centre line.')
 for i,r in enumerate(z['views66']):
  old=z['outlooks65'][r['id']-1];a,b=r['start'],r['end'];l=L([a,b]);y=208+i*441;v=np.array([a,b,old['start']]);cx,cy=(v.max(axis=0)+v.min(axis=0))/2;f=Frame(46,y,805,405,cx,cy,max(.13,*np.ptp(v,axis=0)*[1.25,2.55]));t=window(p,f,False)+line(f,L([old['start'],b]),5,mut)+line(f,l,6,red)+badge(*f.pos(*a),'E',15,red)+badge(*f.pos(*b),r['id'],17,ink)
  s+=f.border(t)+scale(f,50)
  d,land,obs=profile(p,l,r['id']-1+p.limit);base=p.rows[p.limit+r['id']-1]['base'];lo=min(min(land),base,r['eye'])-4;hi=max(max(land),r['top'],r['eye'])+5
  xx=lambda u:895+1160*u/l.length;yy=lambda u:y+390-(u-lo)/(hi-lo)*365
  s+=box(895,y,1180,390,'#e5efe9')+path(points([[895,y+390],*zip(xx(d),yy(land)),[2055,y+390]])+'Z','#a7b994')
  for u,t,j in obs:s+=box(xx(u),yy(t),max(2,1160*min(.02,l.length*.025)/l.length),max(0,yy(lo)-yy(t)),ink if j>=0 else rail)
  s+=box(2045,yy(r['top']),20,yy(base)-yy(r['top']),ink)+box(2045,yy(r['top']),20,yy(r['top']-r['visibleM'])-yy(r['top']),yellow)
  for h0 in [r['top'],r['top']-r['visibleM']]:s+=stroke(895,yy(r['eye']),2055,yy(h0),red,2)
  x=2130;s+=label(x,y+51,f"{r['id']:02}    {r['name']}",35,ink,1)+label(x,y+113,f"Street {r['road']}    /    {r['lengthM']:.0f} m away",25,teal,1)
  for k,txt in enumerate([f"Before      {r['previous']['visibleM']:.1f} m visible",f"Now          {r['visibleM']:.1f} m of {r['top']-base:.0f} m",f"Top ray clears by {r['topMargin']:.2f} m",f"Looking up {r['maxAngle']:.1f}°"]):s+=label(x,y+188+k*48,txt,24,ink,k==1)
 finish('views',w,h,s,'Sections fit independently. Vertical scale varies. First roof contact shown as a bar. Includes terrain, wall, motorway and rail. No trees.',out)
def player(p):
 z=p.z;t=z['player66'];w=3380;h=2450;s=page(w,'66 / 10','Where to start and what to find','A through trip in rust, flight in plum, local work in green. The numbered points are landmarks. The grey circles mark the pass lookouts. A white dot is a public recovery and charge point.')
 f=Frame(46,220,2110,2110,0,0,12.55);v=p.land(f)+p.street(f)
 for q in t['recovery']:v+=circle(*f.pos(*q['xy']),5,snow,ink,1.5)
 for q in t['routes']:
  l=G(q['line']);c=colors0[q['mode']];v+=line(f,l,8,snow)+f.geom(l,'none',c,4,'stroke-dasharray="13 6"'if q['mode']=='air'else '')
 for a in t['docks']:v+=box(*np.subtract(f.pos(*a['xy']),6),12,12,yellow,ink,1)
 for i,a in enumerate(z['lookouts66']):v+=badge(*f.pos(*a['start']),i+1,15,mut)
 for i,a in enumerate(z['anchors']):v+=badge(*f.pos(*a['xy']),i+1,18,ink)
 for i,a in enumerate(t['homes']):v+=badge(*f.pos(*p.at[a['id']]),'ABC'[i],17,red)
 s+=f.border(v)+scale(f,1000);x=2210
 s+=label(x,255,'Vehicle and task',31,ink,1)+label(3110,255,'m',20,mut,1,'end')+label(3314,255,'min : sec',20,mut,1,'end')
 for i,r in enumerate(t['routes']):
  y=322+i*101;m,sec=divmod(round(r['seconds']),60);c=colors0[r['mode']]
  s+=box(x,y-23,15,65,c)+label(x+33,y,r['id'].upper()+'    /    '+r['mode'],24,c,1)+label(3110,y,f"{r['lengthM']:,.0f}",24,ink,1,'end')+label(3314,y,f'{m}:{sec:02}',24,ink,1,'end')+label(x+33,y+35,r['job'],22,ink)
 for i,a in enumerate(z['anchors']):
  x0=x+i%2*533;y=1900+63*(i//2);s+=badge(x0+16,y,i+1,16,ink)+label(x0+51,y+8,a['name'],23)
 s+=paragraph(x,2250,'Gold squares are handoffs or roof docks. Red letters are the three homes. Times include planned crossing waits, lift cycles and vertical climbs. No loading, traffic or wind.',83,22,30)
 finish('player',w,h,s,'Street routes use the B64 links. Homes, docks and encounters are indexed in player.json. Route times are estimates.',out)
def passes(p):
 w,h=2930,2070;s=page(w,'66 / 10','Eleven landmark views and four places to rest','Each number is a street stop on the player map. Lines run from the side landing to visible ground or a roof. A high bank needs a stair or lift. Bearings clockwise from north.')
 for i,r in enumerate(p.z['lookouts66']):
  x=46+569*(i%5);y=218+605*(i//5);a,b=r['start'],r['end'];b=np.add(a,[.0001,.0001])if r.get('rest')else b;l=L([a,b]);f=Frame(x,y+55,541,357,*pt(l.centroid),max(.37,*np.abs(np.subtract(a,b))*[1.2,1.78]))
  v=(window(p,f,False) if l.length<1.1 else p.land(f)+p.street(f,minor=False))+line(f,l,6,snow)+line(f,l,3,red)+badge(*f.pos(*a),i+1,17,ink)+circle(*f.pos(*b),7,red)
  s+=label(x,y+22,f"{i+1:02}    {r['name']}",23,ink,1)+f.border(v)+scale(f,500 if f.p<350 else 50)
  s+=label(x,y+457,f"Street {r['road']}   /   {r['target']}   /   {str(r['bearing'])+'°' if not r.get('rest')else 'no view'}",22,teal,1)+label(x,y+496,('Keep a seat and charging point' if r.get('rest') else f"{r['metres']:,} m    ·    rise to landing {r['landingRise']:.1f} m"),21)
 finish('pass',w,h,s,'A terrain reading with roofs, crossings and wall. The target is an actual building crest. Canopy visibility remains unknown.',out)
def local(p):
 w,h=2860,2030;z=p.z;t=z['player66'];s=page(w,'66 / 10','Three places to live, three ways to work nearby','Monthly rent and purchase bands in game credits. Area sums the named private rooms. Storage counts equipment slots. The measured windows are on the next sheet.')
 for i,a in enumerate(t['homes']):
  x=46+i*925;y=246;f=Frame(x,291,888,470,*p.at[a['id']],.33);v=fill(p,f)
  v+=f.geom(p.fp[a['id']],yellow,ink,2)+badge(*f.pos(*p.doors[a['id']]),'ABC'[i],17,red)
  s+=label(x,y,'ABC'[i]+'   '+a['name']+'    /    '+a['tier'],32,ink,1)+f.border(v)+scale(f,50)
  for j,text in enumerate([f"{a['area']} m²    ·    floor {a['level']}    ·    {a['quality']}",'Rent %d–%d     /     buy %d–%d'%tuple(a['rent']+a['buy']),f"{a['storage']} slots   /   {a['charging']}   /   {a['signal']}",f"Food  {a['food']} m     •     Nearby work    {a['jobs'][0][0]}"]):s+=label(x,816+43*j,text,23,teal if j==1 else ink,j==1)
  r=t['routes'][[1,4,2][i]];l=G(r['line']);u,v0,V,U=l.bounds;f=Frame(x,1130,888,409,(u+V)/2,(v0+U)/2,max(.14,(V-u)*1.2,(U-v0)*2.62))
  v=window(p,f,False)+f.geom(G(r['carriageway']),'#69757d')+f.geom(G(r['paving']),yellow)+f.geom(G(r['gallery']),rail)+line(f,l,9,snow)+line(f,l,5,red)
  for j,q in enumerate(r['finds']):v+=badge(*f.pos(*q['xy']),j+1,15,ink)
  s+=label(x,1080,['01   Supper to the studio','02   Under street 82','03   From Sky flat to the bank'][i],29,ink,1)+f.border(v)+scale(f,50)
  for j,q in enumerate(r['finds']):s+=label(x,1584+32*j,str(j+1)+'     '+str(q['at'])+' m     '+q['proposal'],22,ink)
  s+=label(x,1918,f"{r['lengthM']} m   /   {r['seconds']} s including {r['wait']} s waiting   /   {r['vertical']} m climb",21,teal,1)
 finish('homes',w,h,s,'Lower panels are independent routes. Small finds are proposals on actual frontages. See routes and room records in player.json.',out)
if __name__=='__main__':
 p=atlas(66);attach(p);portrait(p);local(p);passes(p);player(p)

