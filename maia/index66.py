from draw66 import *
def report(p):
 z=p.z;ff=z['functions66'];t=z['player66'];routes=t['routes']
 checks=dict(missingPurpose=sum(not q['ground'] for q in ff),fields=len(z['fieldUse66']),buildings=len(ff),railTitles=sum('role66'in q for q in z['exclusions']),lookouts=len(z['lookouts66']),visibleM=[q['visibleM'] for q in z['views66']],increased=all(q['visibleM']>q['previous']['visibleM']for q in z['views66']),foodMax=max(q['walk']['Food within 200 m'][1]for q in ff if q['district']<20 and q['homes']),routeLengthErrors=[],doorErrors=[],openings=[round(min(e['opening'] for e in q['views']),2)for q in t['homes']],roster=[],carGalleryErrors=[])
 assert len(ff)==len(p.rows)and len(z['fieldUse66'])==len(p.farm)
 for r in routes:
  l=G(r['line']);i=r['id']
  if abs(1000*l.length-r['lengthM'])>.1:checks['routeLengthErrors'].append(i)
  if i not in ['school','walk','across']:checks['roster'].append(i)
  if r['mode']=='road' and (r['lifts']or set(r['roads'])&{750,1233}):checks['carGalleryErrors'].append(i)
  for j,k in [(0,r['start']),(-1,r['end'])]:
   u=P(l.coords[j]);d= u.distance(p.fp[k])if r['mode']in ['air','indoor','climb']else u.distance(P(ff[k]['entry' if r['mode']=='road'else 'door']))
   if d>.000002:checks['doorErrors'].append([i,k,d])
 print(checks,flush=True);write(out/'review.json',checks)
 assert len(set(checks['roster']))==12 and not any(checks[k]for k in ['doorErrors','routeLengthErrors','missingPurpose','carGalleryErrors'])
def routes(p):
 z=p.z;t=z['player66'];jobs=[r for r in t['routes']if r['id']not in ['across','school','walk']]
 for k in range(2):
  w=2880;h=1980;s=page(w,'66 / 10','Handoffs on the ground' if not k else 'Passenger and roof trips','A starts the job. B ends it. Yellow marks an encounter. A purple outline indicates possible signal loss. Time includes the planned delays and changes of level.')
  for i,r in enumerate(jobs[6*k:6*k+6]):
   l=G(r['line']);x=48+i%3*938;y=242+(i//3)*830;u,v,U,V=l.bounds;span=max(.022,(U-u)*1.3,(V-v)*2.19);f=Frame(x,y+38,901,528,(u+U)/2,(v+V)/2,span)
   if r['mode']=='indoor':
    a=z['interiors65'][0];v0=box(x,y+38,901,528,pale)+f.geom(p.fp[r['start']],snow,ink,3)+f.geom(G(a['rooms'][0]['geometry']),field,teal,2);span0=2
   else:v0=window(p,f,False);span0=500 if span>4 else 200 if span>1 else 20
   if 'paving'in r:v0+=f.geom(G(r['carriageway']),'#65717b')+f.geom(G(r['paving']),yellow)
   for q in t['shadows']:
    g=G(q['shape'])
    if g.intersects(B(*f.b)):v0+=f.geom(g,'none',rail,3,'stroke-dasharray="4 4"')
   v0+=line(f,l,10,snow)+line(f,l,5,colors0[r['mode']])
   for q in r['finds']:v0+=circle(*f.pos(*q['xy']),6,yellow,ink,1)
   for xy,n in [(l.coords[0],'A'),(l.coords[-1],'B')]:v0+=badge(*f.pos(*xy),n,21,ink if n=='A'else red)
   s+=label(x,y,r['id'].upper()+'    /    '+r['mode'],28,teal,1)+f.border(v0)+scale(f,span0)+label(x,y+612,r['job'],23,ink,1)
   s+=label(x,y+657,f"{r['lengthM']} m    /    {r['seconds']} s including {r['wait']} s at crossings and lifts",21,mut)+label(x,y+700,f"Buildings {r['start']} to {r['end']}    /    {r['vertical']} m vertical travel",21,mut)
   if 'levels'in r:s+=label(x,y+743,'Levels    '+'   →   '.join(f'{v0:.1f} m'for v0 in r['levels']),21,rail,1)
  finish('trips-'+str(k+1),w,h,s,'Route line only. Affects neither the approved street plan nor the live vehicle files.',out)
def index():
 items=[('schools','Six schools and their yards'),('reach','Access before and after'),('districts','Selling and living'),('functions','Where people live and work'),('mill','Two neighbourhoods at 1 km'),('access','The longest walk to school'),('banks','Street 82 and the railway'),('barns','Three measured barns'),('ground-1','Five shelves at High Court'),('site-1','Arcade and through passage'),('site-3','Market approach'),('windows','Ten window tests'),('walk-02','Arcade studio'),('walk-03','Merchant flat'),('walk-04','Sky flat'),('player','Jobs and major routes'),('homes','Rent and local discoveries'),('views','Four better sightlines'),('pass','Eleven views and four rest stops'),('profiles','Five named skyline outlines'),('pavement','The marked crossings'),('climb','Floor and wall jobs'),('trips-1','Street and indoor handoffs'),('trips-2','Passenger and roof trips')]
 board(out,'Homes, work and the way between them',items,'B66    /    T-161, T-138, T-139     •     The rail banks, windows and walks come from the same 2D plan. Time and demand are estimates.')
if __name__=='__main__':
 p=atlas(66);report(p);passes(p);routes(p);index()

