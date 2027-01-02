"""The three street plans are staked on the new survey, in local km.
No extraction geometry or coordinates enter this file.
"""
from survey68 import *
import audit62
# Clinic lane joins the nursery entrance to its old delivery lane. The north
# side has its own alignment parallel to the railway. Keep the sidings clear.
glass=[
 '1.32,-1.672 1.337,-1.846 1.345,-1.937 1.391,-2.077 1.397,-2.19 1.384,-2.343 1.362,-2.435',
 '1.05,-1.743 1.078,-1.863 1.091,-1.944 1.145,-2.064 1.194,-2.185',
 '1.176,-1.691 1.202,-1.847 1.207,-1.94 1.254,-2.072 1.272,-2.252',
 '.958,-1.936 1.091,-1.944 1.207,-1.94 1.345,-1.937 1.504,-1.903 1.764,-1.827',
 '1.076,-2.073 1.254,-2.072 1.391,-2.077 1.516,-2.06 1.68,-1.991',
 '1.21,-2.18 1.397,-2.19 1.604,-2.121',
 '1.482,-1.653 1.505,-1.803 1.504,-1.903 1.516,-2.06 1.57,-2.184',
 '1.63,-1.685 1.66,-1.839 1.727,-1.91',
 '1.757,-1.843 1.793,-1.633 1.799,-1.548 1.773,-1.44',
 '1.624,-1.55 1.799,-1.548 2.061,-1.496 2.222,-1.49 2.56,-1.505',
 '1.917,-1.387 1.944,-1.537 1.97,-1.743',
 '2.061,-1.496 2.075,-1.399 2.095,-1.29',
 '2.061,-1.496 2.102,-1.614 2.152,-1.703',
 '2.212,-1.416 2.222,-1.49 2.359,-1.614 2.424,-1.736',
 '2.231,-1.769 2.259,-1.649 2.359,-1.614 2.457,-1.637',
 '2.34,-1.145 2.339,-1.259 2.368,-1.381',
 '2.167,-1.274 2.339,-1.259 2.481,-1.288',
 '1.558,-2.438 1.679,-2.461 1.824,-2.492']
# One arrival route from the tram stop to the hillside road. Streets fan out
# towards the brook. Offset ends allow people to walk through to pasture.
east=[
 '2.12,1.286 2.302,1.313 2.436,1.274 2.584,1.243 2.77,1.239 2.923,1.282 3.103,1.365 3.257,1.461 3.438,1.51',
 '2.216,1.178 2.405,1.166 2.554,1.142 2.776,1.152 2.963,1.223 3.076,1.248 3.225,1.244',
 '2.422,1.466 2.436,1.274 2.405,1.166 2.331,1.008',
 '2.536,1.493 2.571,1.339 2.584,1.243 2.554,1.142 2.493,.93',
 '2.703,1.42 2.695,1.248 2.665,1.142 2.635,.94',
 '2.898,1.45 2.923,1.282 2.963,1.223 2.972,1.091',
 '2.775,1.071 2.792,1.24 2.801,1.383',
 '3.028,1.485 3.103,1.365 3.165,1.201 3.18,1.094',
 '3.172,1.691 3.257,1.461 3.332,1.289 3.287,1.013',
 '3.375,1.068 3.417,1.236 3.441,1.332 3.526,1.43',
 '3.103,1.365 3.291,1.376 3.441,1.332 3.57,1.262',
 '2.391,1.055 2.52,1.057 2.655,1.032']
garden=spindle.copy()
garden[1]='-2.099,.08 -2.008,.204 -1.958,.264 -1.93,.322 -1.882,.47 -1.832,.57 -1.812,.637 -1.851,.731'
garden[5]='-1.933,.039 -1.902,.158 -1.867,.229 -1.84,.281'
garden[6]='-1.995,.572 -1.903,.587 -1.832,.57 -1.747,.532'
garden.append('-2.291,.402 -2.165,.41 -2.115,.474')
plans={17:garden,15:glass,19:east}
names={17:'Spindle',15:'Glasshouse',19:'East Halt'}
headings={17:'Gardens behind the feeder road',15:'The nursery lane stays open',19:'A tram stop at the foot of the slope'}
reasons={17:'Workers buy the wedge between the feeder and the railway. A shared court opens inside the garden streets.',
 15:'A practice and flats take over former glass sheds. The nursery road still reaches the orchard lane.',
 19:'A tram stop on the brook road draws a shop street uphill. Shorter streets serve the estate beside it.'}
grounds={
 17:[('Court','-1.968,.343 -1.946,.339 -1.923,.355 -1.909,.397 -1.951,.409'),('Kitchen gardens','-1.874,.444 -1.895,.408 -1.823,.387 -1.802,.423')],
 15:[('Practice','1.361,-1.971 1.437,-1.958 1.457,-2.039 1.388,-2.05'),('Growing beds','1.294,-2.232 1.362,-2.227 1.355,-2.314 1.312,-2.286')],
 19:[('Tram court','2.281,1.251 2.336,1.285 2.375,1.264 2.351,1.213 2.309,1.218'),('Estate green','2.602,1.21 2.616,1.159 2.65,1.16 2.666,1.213')]}
def access(r):
 # An orthogonal projection may land on the wrong bank. Search both
 # directions along the public route, respecting the three crossing masks.
 mask=join([tracks,water,cut]);sh.prepare(mask)
 main=roads+byways
 pts=sh.points(np.concatenate([sh.get_coordinates(l.segmentize(.014))for l in main]))
 tree=sh.STRtree(pts)
 for j,g in enumerate(r['access']):
  if not mask.intersects(g) and g.length<.30:continue
  start=P(g.coords[0]);near=pts[tree.query(start.buffer(1.25))]
  options=sh.linestrings(np.stack([np.repeat(pair(start)[None,:],len(near),axis=0),sh.get_coordinates(near)],axis=1))
  ok=options[~sh.intersects(mask,options)]
  if len(ok):
   shortest=min(ok,key=lambda l:l.length)
   if g.intersects(mask) or shortest.length<g.length:r['access'][j]=shortest
def streetplan(r):
 reroute(r,{'hex':garden,'squares':glass,'loops':east})
 access(r)
 r['grounds']={}
 road=join([*sh.buffer(r['local']+byways,.004),*sh.buffer(roads,.008)])
 for i,name in names.items():
  r['record'][i]['reason']=reasons[i]
  g=r['ds'][i]
  r['grounds'][i]=[(n,title(polygon(t).intersection(g).difference(road)))for n,t in grounds[i]]
def recalc():
 r,q=pickle.loads((cache/'survey68').read_bytes());streetplan(r)
 for i in names:
  g=r['ds'][i]
  local=pieces(sh.intersection(pick(r['local'],g),g),1)
  print(names[i],[(n,round(a.area*1e6))for n,a in r['grounds'][i]],len(local),sh.length(local).sum(),[j for j,p in enumerate(roads+byways)if sh.intersects(local,p).any()])
  f=Frame(0,0,650,514,*{17:(-1.98,.396),15:(1.7,-1.86),19:(2.85,1.28)}[i],.92 if i==17 else 1.8)
  body=panel(f,r,i,False)+f.geom([a for n,a in r['grounds'][i]],'#bf682d')
  render(Path('/tmp/maia68/street'+str(i)+'.png'),650,514,body)
 print(audit62.continuity(r))
 (cache/'street68').write_bytes(pickle.dumps((r,q),5))
if __name__=='__main__':recalc()
