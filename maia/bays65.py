from social65 import *
from bases65 import key
# Edge construction, ground use, people and source measured in the public or threshold register.
forms=[
('bank steps','Hauptmarkt','three shallow seating steps','lunch queue','stair'),
('split counters','Piazza Ducale','two offset counters','night cooks','lane'),
('judge porch','Servi portico','porch on three piers','morning hearings','porch'),
('paper fans','Galleria','splayed book walls','noon paper sale','fan'),
('mill court','Steinbühl','right-angle timber bench','shift handover','corner'),
('pergola walk','Parco Parri','trees in two short rows','gardening club','allee'),
('school amphitheatre','Spanish Steps','curved listening steps','afternoon class','arc'),
('gauge wall','Darsena','narrow ledge with gauge','water crew','ledge'),
('bale lift','Ponte Vecchio','timber gantry at the end','quay porters','arch'),
('platform wedge','Taichung Station','flared waiting rail','train queue','point'),
('copper gate','Scala arch','offset gate leaves','coppersmiths','gate'),
('scale island','Piazza Ducale','weighing plinth in a fork','grain buyers','island'),
('turn seats','Spanish Steps','seats beside a dogleg','rest on the climb','bend'),
('drying comb','Steinbühl','clay racks across the back','morning kiln crew','comb'),
('games terrace','Kitayabata park','chalk court with a backstop','after-school games','field'),
('seed trays','Parco Parri','three stepped benches','nursery staff','trays'),
('goods gallery','King’s Cross','one long side shelter','truck crews','bar'),
('loom bays','Steinbühl','staggered warp bars','cloth sellers','weave'),
('screen yard','Servi portico','parallel drying screens','bookbinders','parallel'),
('signal pocket','Taichung Station','angled board and shelter','platform watchers','diagonal'),
('gate bench','Nördlingen wall walk','stone seats inside the turn','wall walkers','alcove')]
outer=[
 ('ticket nook','Taichung Station','split shelter','commuters','gate'),('rill','Darsena','stepped drain and stone seat','water crew','stair'),('school steps','Spanish Steps','two rows of seats','afternoon games','arc'),('crossing','Hauptmarkt','fanned waiting island','morning crossing','fan'),('barn court','Steinbühl','L-shaped bale stand','grain carriers','corner'),('orchard','Parco Parri','fruit trees and seat','pickers at dawn','allee'),('repair stall','Piazza Ducale','tools behind a screen','mechanics','comb'),('garden shelter','Servi portico','roof over a bench','evening rest','porch'),('field table','Piazza Ducale','raised crate table','farm collection','island'),('turnout','Ponte Vecchio','widened loading shelf','carters','ledge'),('lookout','Nördlingen wall walk','wall on a bend','sunset walkers','bend'),('play corner','Kitayabata park','short wall for ball games','after school','field')]
def register(p):
 s=defaultdict(list)
 for i,r in enumerate(p.z['spaces65']):
  if r['id']<20 or r['id']==112:
   k=key(r['id']);s[k].append(r['name']+' using '+forms[r['id']if r['id']<20 else 20][1])
 real=observed()
 refs('B65 · Local signature spaces',[(real[k]['name'],f"[Street map]({uri(*real[k]['pos'])})",str(round(100*json.load(open(out/'rates.json'))[k]['share'],1))+'% of mapped buildings share walls. Dimensions for the named references appear in the public register above.',', '.join(v),'Use the local street shape and the named public edge inside the clear site.')for k,v in s.items()]+[('Upper Dicker and Poole','[Plans and modules](../../chunk/shots/maia/B65/inside.json)','Bathroom width is absent from the plan. Borrow Cubitt 2.03 × 1.88 m.','Two larger flats','Open a window in every living and sleeping room.')])
def choose(p):
 z=p.z;es=z['spaces65'];nhood={e['id']:set() for e in es}
 for e in z['edges64']:
  i,j=e['pair']
  if j>=0:nhood[i].add(j);nhood[j].add(i)
 for i in p.centres:
  for j in p.centres:
   if i!=j and p.units[i].distance(p.units[j])<.105:nhood[i].add(j)
 for i in [d for d in p.centres if d>=20 and d<112]:
  for j in sorted([d for d in p.centres if d>=20 and d<112 and d!=i],key=lambda j:p.units[i].distance(p.units[j]))[:2]:
   nhood[i].add(j);nhood[j].add(i)
 plan={};tr=sh.STRtree(np.r_[p.stations,sh.points([q['xy']for q in z['tram']['stops']])]);trees=sh.STRtree(p.farm);junction=sh.STRtree(sh.points([q['xy']for q in z['junctions64']]))
 for r in sorted(es,key=lambda r:(20<=r['id']<112,-len(nhood[r['id']]))):
  i=r['id'];a=P(r['centre']);m=z['mix65'][str(i)]
  if i<20 or i==112:
   code=i if i<20 else 20;rec=forms[code];reason=p.centres[i]['origin']
  else:
   def dist(t):return t.geometries[t.nearest(a)].distance(a)
   yard=bool(set(m)&{23,25,27});action=np.array([dist(tr)/.16,p.water.distance(a)/.08,min(a.distance(G(z['civic']['College'])),a.distance(p.sites['Academy']))/.26,dist(junction)/.045+.12,0 if yard else 4,dist(trees)/.13+.17,.1 if set(m)&{4,10,11,13} else 3,.16 if 22 in m or 20 in m else 2,dist(trees)/.09+.2,dist(junction)/.065+.43,abs(340-app(p.lvl[0],[pt(a)])[0])/22+.3,.09 if r['largeUse']=='play field'else 1.25])
   # Keep the dominant cause where no neighbour has it. Otherwise take a local alternative.
   selected={plan[j] for j in nhood[i]if j in plan}
   if yard:action[4]=min(.48,dist(trees)/.14)
   for n0 in range(12):action[n0]+=.205*sum(n1==21+n0 for n1 in plan.values())
   n=next(int(x)for x in np.argsort(action)if 21+x not in selected and outer[x][-1]not in [(forms[v] if v<21 else outer[v-21])[-1]for v in selected] and (x!=0 or dist(tr)<.35)and(x!=2 or action[2]<1.1)and(x!=1 or action[1]<1.2)and(x!=4 or yard)and(x!=8 or i>=66))
   code=21+n;rec=outer[n];reason=['Transit stop','Water edge','School grounds','Nearest junction','Barn type','Orchard edge','Work frontage','Neighbourhood garden','Farm fields','Road junction','Rising ground','Family yards'][n]
   r['name']=p.names[i]+' '+rec[0]
  plan[i]=code;nm,ref,edge,busy,typ=rec
  origin=np.asarray(r['centre']);u=origin-pt(G(r['access']).interpolate(0));u=u/np.linalg.norm(u);x=np.array([-u[1],u[0]]);R=r['radius']
  def g(a):return origin+np.asarray(a)@np.stack([x,u])*R/1000
  def block(b,c,w,h):return B(b-w/2,c-h/2,b+w/2,c+h/2)
  def pole(u,v,r=.095):return P(u,v).buffer(r,quad_segs=5)
  shape=B(-.67,-.62,.67,.69)
  if typ=='stair':parts=[block(0,.19+i*.18,1.32-.18*i,.14)for i in range(3)];shape=sh.union_all([block(0,-.19,1.4,.96),block(0,.4,1.12,.65)])
  if typ=='lane':parts=[block(-.5,.17,.23,.87),block(.5,-.15,.24,.73)];shape=uni(parts+[B(-.5,-.8,.5,.82)]).convex_hull
  if typ=='porch':parts=[block(0,.45,1.18,.34)]+[pole(h,.2,.055)for h in [-.53,0,.53]];shape=uni([B(-.62,.05,.62,.75),B(-.29,-.9,.29,.3)])
  if typ=='fan':parts=[L([(s*.34,-.54),(s*.74,.41)]).buffer(.065)for s in (-1,1)];shape=sh.Polygon([(-.32,-.8),(.32,-.8),(.86,.45),(0,.84),(-.86,.45)])
  if typ=='corner':parts=[B(-.68,-.32,-.46,.64),B(-.45,.43,.42,.64)];shape=B(-.69,-.62,.69,.68)-B(.34,.21,.78,.81)
  if typ=='allee':parts=[pole(s*.5,j)for j in (-.42,0,.42)for s in (-1,1)];shape=sh.Polygon([(-.61,-.6),(.61,-.6),(.63,.62),(0,.94),(-.63,.62)])
  if typ=='arc':parts=[(P(0,-.2).buffer(r0)-P(0,-.2).buffer(r0-.12)).intersection(B(-.8,.07,.8,1))for r0 in [.58,.84]];shape=P(0,-.15).buffer(.91).intersection(B(-1,-.48,1,1))
  if typ=='ledge':parts=[B(-.72,.28,.72,.45),pole(-.63,.04)];shape=B(-.78,-.25,.78,.53).union(B(-.3,-.87,.3,0))
  if typ=='arch':parts=[pole(s*.55,.3,.134)for s in (-1,1)]+[block(0,.52,1.24,.12)];shape=B(-.71,-.2,.71,.62).union(B(-.41,-.79,.41,.18))
  if typ=='point':parts=[L([(-.63,.54),(.61,.21)]).buffer(.07)];shape=sh.Polygon([(-.28,-.91),(.73,.13),(.69,.47),(-.5,.8),(-.86,.29)])
  if typ=='gate':parts=[block(-.4,.3,.58,.16),block(.49,-.18,.32,.16)];shape=B(-.73,-.52,.73,.54).union(B(-.28,-.83,.28,.83))
  if typ=='island':parts=[block(.12,.28,.62,.46)];shape=sh.Polygon([(0,-.95),(.8,-.23),(.66,.61),(0,.95),(-.78,.33),(-.83,-.38)])
  if typ=='bend':parts=[L([(-.72,-.13),(-.28,.57),(.57,.52)]).buffer(.105)];shape=sh.Polygon([(-.25,-.76),(.74,.1),(.62,.72),(-.38,.78),(-.91,-.1)])
  if typ=='comb':parts=[block(t,.44,.15,.47)for t in (-.57,-.19,.19,.57)];shape=B(-.71,-.53,.71,.68)-B(.31,-.57,.78,-.25)
  if typ=='field':parts=[block(0,.57,1.18,.1),block(.58,-.04,.11,.95)];shape=B(-.7,-.66,.7,.66)
  if typ=='trays':parts=[block(x0,.19+i*.2,.83,.14)for i,x0 in enumerate([.29,.05,-.27])];shape=sh.union_all([*parts,B(-.47,-.75,.5,.15)]).convex_hull
  if typ=='bar':parts=[B(-.66,-.43,-.32,.52)];shape=B(-.68,-.54,.58,.68)-B(.14,-.7,.7,-.21)
  if typ=='weave':parts=[block(-.46,.1,.23,.88),block(.42,-.28,.22,.72),block(.22,.49,.59,.11)];shape=uni(parts+[B(-.33,-.85,.26,.86)]).convex_hull
  if typ=='parallel':parts=[block(s*.49,.15,.16,1.08)for s in (-1,1)];shape=B(-.62,-.71,.62,.71)-B(-.75,-.81,-.31,-.55)
  if typ=='diagonal':parts=[L([(-.61,-.25),(.12,.68)]).buffer(.12)];shape=sh.Polygon([(-.76,-.52),(0,-.95),(.78,.22),(.21,.87),(-.4,.43)])
  if typ=='alcove':parts=[pole(-.57,.13),pole(.57,.13),block(0,.49,.64,.18)];shape=B(-.68,-.54,.68,.38).union(P(0,.18).buffer(.59))
  def tr0(o):return sh.transform(o.intersection(P(0,0).buffer(.99)),lambda v:np.round(g(v),11))
  parts=[tr0(h)for h in parts];shape=uni([tr0(shape),*parts]);assert shape.is_valid and not len(p.ft.query(shape,predicate='intersects'))
  r.update(code=code,form=typ,cause=reason,precedent=ref,users=busy,piece=edge,fixtures=pack(parts),geometry=geo(shape),col=teal if typ in ['arc','allee','field','stair']else red)
 write(out/'spaces.json',es);write(out/'adjacency.json',{i:list(q)for i,q in nhood.items()});print(Counter(plan.values()))
if __name__=='__main__':
 p=atlas();register(p);choose(p)
