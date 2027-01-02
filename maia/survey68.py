"""B68. Pre-occupation survey, purchases and earlier claims. Local km.
The drawing starts from the B62 brief and transport / relief, never the painted city.
"""
from pilot68 import *
terrain_lines,bench,scarp=terrain()
lines=roads+byways+railways+flows+[bend(t)for t in grooves]+list(pieces(bench.boundary,1))
index68=sh.STRtree(lines)
def close_line(p):
 return lines[index68.nearest(p)]

def stakes(t):
 # Walk the original deed between corner stakes. Follow nearby headlands for the
 # portion within the easement, and preserve long unbroken sides away from them.
 a=seq(t);v=[]
 for p,q in zip(a,np.roll(a,-1,axis=0)):
  m=np.linalg.norm(q-p)
  n=max(1,int(np.ceil(m/.083)))
  for j in range(n):
   x=p+(q-p)*j/n;g=close_line(P(x));d=g.project(P(x));z=pair(g.interpolate(d))
   h=np.linalg.norm(x-z)
   if h<.065 and abs(np.dot(tangent(g,d),(q-p)/m))>.76:
    x=x+(z-x)*np.clip((.065-h)/.036,0,1)
   v.append(x)
 return sh.Polygon(v).buffer(0).simplify(.003)

def flank(l,a,b,w,k,small=False):
 # Survey the two sides independently. Shallow crossing parcels, deeper tail
 # fields, staggered breaks between separate leases. Tighten at the uphill end.
 t,u=sorted([l.project(P(a)),l.project(P(b))])
 if small:t-=w*.952;u+=w*.952
 else:t-=w*.73;u+=w*.73
 t=max(.005,t);u=min(l.length-.005,u)
 banks=[]
 for side in [1,-1]:
  rng=np.random.default_rng(892+k*5+side)
  n=max(1,int((u-t)/rng.uniform(.207,.432))) if not small else 1
  div=np.r_[0,np.arange(1,n)+rng.uniform(-.29,.29,n-1),n]/n
  bank=[]
  for i,(p,q) in enumerate(zip(div,div[1:])):
   reach=w*rng.uniform(.72,1.29)
   shift=rng.uniform(-.123,.123)
   for z in np.linspace(p,q,1+max(1,int(np.ceil((u-t)*(q-p)/.073)))):
    j=t+(u-t)*z
    if z==0 or z==1:j=np.clip(j+side*w*rng.uniform(-.28,.32),.003,l.length-.003)
    v=tangent(l,j);x=pair(l.interpolate(j))
    normal=side*v[::-1]*[1,-1]
    deep=x+normal*reach
    ascent=max(0,height(*deep)-height(*x))
    bank.append(x+normal*reach*(1+shift*(z-p)/(q-p)-min(.3,ascent/55)))
  banks.append(bank)
 return sh.Polygon(banks[0]+banks[1][::-1]).buffer(0).simplify(.002)

def survey(original):
 # Keep whole titles where the original deed only clips a headland.
 # If both halves of a title are useful, split it once on the deed instead.
 ti=sh.STRtree(original)
 def adjust(g):
  fields=original[ti.query(g.boundary,predicate='intersects')]
  p=sh.area(sh.intersection(fields,g))/sh.area(fields)
  keep=fields[p>.72];release=fields[p<.28]
  return join([g,*keep]).difference(join(release))
 # Reserved gardens & flood land between existing routes. These limits cut the
 # survey ahead of purchase, just as do the rail bed and the highway rights.
 reserve=[(n,adjust(stakes(t)))for n,t in preserved]
 inner=[(n,j,t,adjust(stakes(a)))for n,j,d,m,t,a in book]
 outer=[(n,4,t,adjust(stakes(a)))for n,t,a in pockets]
 for k,(n,j,r,a,b,w,t)in enumerate(fringe):
  depth={'West End':.83,'College':.90,'North halt':.8,'Airfield':.34,'Sheds':.390,'Dike':.32}.get(n,.476)
  g=flank((roads+railways)[r],a,b,w*depth,k)
  if n=='Reservoir':g=reservoir().difference(polygon('2.138,2.784 2.15,2.676 2.41,2.649 2.41,2.8'))
  if n!='Reservoir':g=adjust(g)
  if n=='Sheds':
   # A narrow packing yard on the east lip of the clay pit, reached from the branch.
   g=join([g,polygon('3.52,-2.686 3.558,-2.449 3.625,-2.48 3.583,-2.716 3.538,-2.82')])
  outer.append((n,j,t,g))
 rural=[]
 for k,(n,j,i,a,w)in enumerate(villages):
  l=(roads+railways)[i]
  field=flank(l,a,a,w*1.022,80+k,True)
  if n=='Farm 31': # east shelf of the pass, between ridge and water
   field=polygon('2.796,-5.105 2.847,-5.092 2.871,-5.27 2.896,-5.376 2.845,-5.391 2.828,-5.22')
  if n=='Farm 36':field=sh.Polygon()  # keep the south goods line clear
  rural.append((n,j,'Farm access'if n.startswith('Farm')else 'Village road',field))
 # Keep the west end of Central on the dry strip outside the cemetery.
 hall=polygon('-.534,-1.412 -.474,-1.212 -.423,-1.253 -.381,-1.433 -.419,-1.464')
 reserve[9]=(reserve[9][0],reserve[9][1].difference(hall))
 def add_title(i,t):
  n,j,why,g=inner[i];inner[i]=(n,j,why,join([g,t]))
 add_title(9,hall)
 # Unloading court south of the Exchange and tail properties of the copper works.
 add_title(0,polygon('1.39,-1.052 1.58,-1.17 1.939,-1.187 1.972,-1.083 1.68,-1.004'))
 add_title(10,polygon('-3.504,-1.524 -3.654,-1.522 -3.671,-1.72 -3.557,-1.852 -3.39,-1.735'))
 return reserve,inner,outer,rural

def subdivide(pl,rows):
 # Split original whole properties once by the accepted new lines.
 index=sh.STRtree(pl)
 more=[];changed=np.zeros(len(pl),bool);holds={};cuts={}
 for *_,g in rows:
  for j in index.query(g.boundary,predicate='intersects'):
   cuts.setdefault(j,[]).append(g)
 for j,cutters in cuts.items():
  bits=[pl[j]]
  for g in cutters:
   new=[]
   for f in bits:
    if g.contains(f) or g.disjoint(f):new.append(f);continue
    new.extend(pieces(f.intersection(g)))
    new.extend(pieces(f.difference(g)))
   bits=new
  more.extend(bits);changed[j]=True
 a=np.r_[pl[~changed],sh.set_precision(np.array(more),.000001)]
 return a[sh.area(a)>1.e-9]

def holdings(rows):
 # Follow infrastructure first. In each resulting basin, divide on a locally
 # curved axis aligned with the nearest road or ditch. A fan cut on each side
 # of the headland makes strip depths diverge. No fixed grid across valleys.
 barriers=[frame.boundary,*roads,*railways,*byways,*flows,scarp.boundary,quay.boundary,tracks.boundary,cut.boundary,park.boundary,wall.boundary,*sh.boundary(list(sites.values())),*[t[-1].boundary for t in rows]]
 net=sh.node(sh.MultiLineString([l for l in pieces(barriers,1)if not l.is_empty]))
 blocks=sh.get_parts(sh.polygonize(sh.get_parts(net)))
 rng=np.random.default_rng(410);plots=[]
 for g in blocks:
  if not frame.contains(g.representative_point()):continue
  c=pair(g.representative_point())
  w,h=(.133,.053) if c[1]>1.5 and c[0]<0 else ((.268,.116)if c[1]<-2.4 else (.174,.087))
  if g.area<1.68*w*h:plots.append(g);continue
  l=close_line(P(c));d=l.project(P(c));v=tangent(l,d);m=np.array([v,v[::-1]*[-1,1]])
  edge=sh.get_coordinates(g);a,b=np.min((edge-c)@m.T,axis=0)-.01;A,D=np.max((edge-c)@m.T,axis=0)+.01
  # Bend the strips with the end-to-end deflection of the guide line.
  u=np.arange(a-.25,A+.35,.064)
  line=sh.get_coordinates(sh.line_interpolate_point(l,np.clip(u+d,0,l.length)))
  across=(line-c)@m[1];across-=np.interp(0,u,across)
  along=np.cumsum(np.clip(np.diff(across),-.028,.028))
  shift=.83*(np.r_[0,along]-np.interp(0,u,np.r_[0,along]))
  cuts=[];p=b-shift.max()-.07
  while p<D-shift.min()+.07:
   cuts.append(np.c_[u,p+shift+rng.uniform(-.18,.18)*h*np.sin(4*u+rng.uniform(-3,3))])
   p+=h*rng.uniform(.7,1.45)
  p=a-.12;curves=[]
  while p<A+.12:
   # Paired offsets at successive strip boundaries connect non-parallel fences.
   x=p+rng.uniform(-.137,.137,len(cuts))*w
   curves.append(np.c_[x,[np.interp(z,u,cut[:,1])for cut,z in zip(cuts,x)]])
   p+=w*rng.uniform(.69,1.4)
  lines_local=[L(c+t@m) for t in cuts+curves]
  s=sh.node(sh.MultiLineString([*pieces(g.boundary,1),*lines_local]))
  cells=sh.get_parts(sh.polygonize(sh.get_parts(s)))
  sh.prepare(g);plots.extend(cells[sh.contains(g,sh.point_on_surface(cells))])
 pl=sh.set_precision(np.array(plots),.000001);pl=pl[sh.area(pl)>1.e-10]
 return pl

def purchase(plots,sv):
 reserve,inner,outer,rural=sv
 p=sh.point_on_surface(plots);idx=sh.STRtree(p)
 rights=[scarp,quay,park,wall,cut,tracks,*sites.values(),*[a for n,a in reserve]]
 left=np.ones(len(plots),bool)
 for g in rights:left[idx.query(g,predicate='covers')]=False
 record={};groups={}
 def take(item,group):
  n,j,t,g=item;ii=idx.query(g,predicate='covers')
  ix=np.sort(ii[left[ii]]);left[ix]=False
  land=largest(sealed(join(plots[ix])),.005 if group=='rural' else .003)
  record[n]=dict(name=n,phase=j,group=group,reason=t,lots=ix.tolist())
  groups[n]=land
 for g in outer[:len(pockets)]:take(g,'suburb')
 for i in [18,*range(18),19]:take(inner[i],'dense')
 for g in outer[len(pockets):]:take(g,'suburb')
 for g in rural:take(g,'rural')
 for n,i in zip(sites,[6,6,10,16,9,10]):
  k=inner[i][0];groups[k]=sealed(join([groups[k],sites[n].difference(blocked)]))
 log=[]
 for n,*_ in inner+outer+rural:
  log.append(dict(**record[n],km2=round(groups[n].area,6)))
 ds,es,vs=[[groups[i[0]] for i in a] for a in (inner,outer,rural)]
 dense,sub,vill=[sealed(join(g))for g in [ds,es,vs+[wall]]]
 built=sealed(join([dense,sub,vill]))
 return dict(dense=dense,sub=sub,rural=vill,built=built,ds=ds,es=es,vs=vs,record=log,water=water,highway=ways+ramps,road=roads,rail=railways,flow=flows)
def compareareas(r):
 old=finalmap()
 for k in ['dense','sub','rural','built','wood']:
  if k not in r:continue
  g=r[k];print(k,round(g.area,4),round(g.difference(old[k]).area,3),round(old[k].difference(g).area,3),sum(sh.area(pieces(g))>=.01))
 print('overlap',sum(r[k].area for k in ['dense','sub','rural'])-r['built'].area,flush=True)
 for k in ['ds','es','vs']:print(k,np.round([g.area for g in r[k]],3),flush=True)
def prepare():
 p=cache/'fields68'
 if not p.exists():p.write_bytes(pickle.dumps(holdings([])))
 original=pickle.loads(p.read_bytes())
 sv=survey(original)
 pl=subdivide(original,sum(sv,[]))
 print('titles',len(pl),sh.area(pl).sum(),flush=True)
 r=purchase(pl,sv);compareareas(r)
 q=dict(plots=pl,xy=sh.get_coordinates(sh.point_on_surface(pl)),contours=terrain_lines,steep=scarp,sv=sv)
 (cache/'survey68').write_bytes(pickle.dumps((r,q),5))
if __name__=='__main__':prepare()
