from seams64 import *
import base64
level=np.load(home/'levels-64.npz')['metres']
M=p.net['motor'];R=p.net['ramp'];high=np.r_[M,R]
stack=json.load(open(out/'stack.json'));profiles=[np.array(l)for l in stack['profiles']]
def roadgraph():
 G0=nx.Graph()
 for i,lo,hi,k,h in links:
  if i in walk:continue
  u,v0=[tuple(np.round(q,6))for q in [h.coords[0],h.coords[-1]]];G0.add_edge(u,v0,km=h.length)
 return G0
def exits():
 out0=[];G0=roadgraph();comp=max(nx.connected_components(G0),key=len)
 for i in range(0,40,4):
  a,b=[P(R[q].coords[-1])for q in [i,i+2]];j=int(p.stree.nearest(a));l=p.st[j];s,t=l.project(a),l.project(b)
  line0=substring(l,s,t)
  assert b.distance(l)<.0001
  result=[]
  for k in [i,i+2]:
   mo=(k%4)//2+2*(i>=24)
   start=M[mo].project(P(R[k].coords[0]));end=M[mo].project(P(R[k+1].coords[-1]))
   result.append([mo,start,end,end-start])
  touch=any(tuple(np.round(u,6)) in comp for k0,_,_,_,g in links if k0==j for u in [g.coords[0],g.coords[-1]])
  out0.append(dict(name=z['slips'][i][0],ramps=list(range(i,i+4)),road=j,returnRoad=geo(line0),offToOnM=round(1000*(R[i].length+R[i+1].length)),otherM=round(1000*(R[i+2].length+R[i+3].length)),betweenM=round(line0.length*1000),traces=result,terminalMiss=max(a.distance(l),b.distance(l))*1e3,toCity=touch))
 print('exits',[(q['road'],q['betweenM'],q['toCity'],[round(r[-1],3)for r in q['traces']])for q in out0])
 return out0
def tram():
 # West end to East Halt via the bend of the old toll road.
 u=p.st[1].intersection(p.st[5]);j=p.st[1];k=p.st[5];t=j.project(u);s=k.project(u)
 start=j.project(P(-.1,-.51));end=k.project(P(2.31,1.38))
 g1=substring(j,start,t-.045);g2=substring(k,s-.045,end);r0,r1=P(g1.coords[-1]),P(g2.coords[0])
 c=np.linspace(0,1,37)[:,None];turn=(1-c)**2*pt(r0)+2*c*(1-c)*pt(u)+c*c*pt(r1)
 g=L([*g1.coords,*turn[1:-1],*g2.coords])
 # Keep each platform off the bridge and clear of side-street mouths.
 obstacles=[]
 for i in p.stree.query(g,predicate='intersects'):
  if i in [1,5]:continue
  for w0 in sh.get_coordinates(g.intersection(p.st[i])):obstacles.append((g.project(P(w0)),rw[i]/1000+.021))
 options=np.arange(.017,g.length-.016,.002)
 possible=np.array([d for d in options if all(abs(d-w0)>s0 for w0,s0 in obstacles)and g.interpolate(d).distance(p.water)>.038 and g.interpolate(d).distance(L(turn))>.06])
 eq=np.unique(np.array([possible[np.argmin(abs(possible-d))]for d in np.linspace(0,g.length,int(g.length/.44)+1)]))
 eq=eq[np.r_[True,np.diff(eq)>.20]]
 print('platforms',eq, np.diff(eq));assert min(np.diff(eq))>.20
 names=['Bindery Market','Bridge south','Exchange','Slip court','Bond','Salt turn','Toll','River steps','Weir','Upper weir','North green','Upper tram']
 stops=[]
 for i,d in enumerate(eq):
  q=pt(g.interpolate(d));stops.append(dict(name=names[min(i,len(names)-1)]if i<len(eq)-1 else 'East Halt',at=d,xy=q,platformM=32,waterM=g.interpolate(d).distance(p.water)*1000,clearToSideM=min((abs(d-w0)-s0+.005)*1000 for w0,s0 in obstacles)))
 u=samp(g,.005);z0=app(level[1],u)
 return dict(axis=geo(g),stops=stops,km=g.length,intervalM=np.diff(eq).mean()*1e3,peakPct=abs(np.diff(z0)).max()*(len(z0)-1)/(g.length*10),turn=geo(L(turn)))
def titles():
 # Test all B63 plots, preserving their original serial numbers.
 hold=np.zeros(len(v),bool);why=np.full(len(v),'',object)
 islands=[];zones=[]
 for j in range(0,48,4):
  if j==44:continue
  g=sh.union_all(R[j:j+4 if j<40 else 48]).convex_hull
  islands.append(g)
  # Closed highway gores need clear sight and drainage. Also remove isolated triangular building remnants.
  ix=tree.query(g,predicate='intersects');sel=ix[sh.area(sh.intersection(v[ix],g))>1e-8]
  why[sel]='exit '+str(j//4+1);hold[sel]=True
 for g in [P(-3.96,-1.23).buffer(.048),P(-4.14,-1.41).buffer(.048)]:
  islands.append(g);ix=tree.query(g,predicate='intersects');why[ix]='Cable splitter';hold[ix]=True
 t=tram();zones=[G(t['turn']).buffer(.0045),p.st[1207].buffer(.0045)]+[substring(p.st[j],0,d).buffer(.0045)for j,d in wide.items()]
 for g in zones:
  ix=tree.query(g,predicate='intersects');sel=ix[sh.area(sh.intersection(v[ix],g))>1e-8];why[sel]='street widening';hold[sel]=True
 gate=np.stack(m[:,3:5]);i0=m[:,2].astype(int);street=sh.line_interpolate_point(p.st[i0],sh.line_locate_point(p.st[i0],sh.points(gate)))
 # Gate sample compared with the fixed road grade. A plot cannot open through a retaining wall.
 dist=sh.distance(sh.points(gate),street)*1e3
 railD=np.min(np.vstack([sh.distance(street,g)for g in p.rail]),axis=0)
 dz=app(level[0],gate)-app(level[1],sh.get_coordinates(street))
 mask0=(railD<.435)&(dz>1.5)
 deep=mask0&(dz>3)
 # Keep a high frontage wherever the reserved walkway is broad enough.
 shelf=deep&(i0<49)&(dz<7.5)
 deep&=~shelf;why[deep&~hold]='rail headwall';hold|=deep
 for j in [2829,2592,1207]:
  ix=(i0==j)&(dist>5)
  why[ix&~hold]='new kerb';hold|=ix
 # Every ramp reserve and rail strip. Area tolerance is 1 cm² for input precision.
 hits={}
 for roads,w,n in [(M,.011,'motor'),(R,.006,'ramp'),(p.rail,.006,'rail')]:
  hm=np.zeros(len(v),bool)
  for l in roads:
   g=l.buffer(w);ix=tree.query(g,predicate='intersects');sel=ix[sh.area(sh.intersection(v[ix],g))>1e-10];hm[sel]=True
  why[hm&~hold]=n;hold|=hm;hits[n]=[int(hm.sum()),int((hm&~hold).sum())]
 depth=list(np.where(mask0&~hold)[0])
 print('upper walks',shelf.sum())
 print('strips',hits,'held',freq(why[hold]),'raised entrances',len(depth),'removed',hold.sum())
 write(out/'plot-check.json',dict(removed=freq(why[hold]),strips=hits,deep=int(deep.sum()),readdress=len(depth),count=len(v),net=int((~hold).sum())))
 keep=np.where(~hold)[0]
 z['gradeDoors']=[dict(title=int(i),street=int(i0[i]),rise=dz[i],entrance='upper gallery and lift to the lower pavement'if shelf[i]else 'lower shop plus upper court and internal lift')for i in depth]
 z['exclusions']=[dict(title=int(i),use=why[i],geometry=z['titles'][i])for i in np.where(hold)[0]]
 z['titleIDs']=keep.tolist();z['titles']=[z['titles'][i]for i in keep];z['front']=[z['front'][i]for i in keep]
 z['clearIslands']=pack(islands)
 print('tram',t['km'],t['peakPct'],len(t['stops']))
 return t
def main():
 z['exits']=exits();z['tram']=titles()
 z['levelGrid']['b64npz']=base64.b64encode((home/'levels-64.npz').read_bytes()).decode()
 z['network']['local'][1207-49]=geo(p.st[1207])
 z['source63']=digest(home/'plan-63.json.gz')
 for key,file in [('edges64','edges'),('sections64','types'),('links64','links'),('junctions64','nodes'),('junctionMouths','mouths'),('gullies','gullies'),('motorProfiles','stack')]:z[key]=json.load(open(out/(file+'.json')))
 z['changes']+=['T-135 straightens 1207. First 31.51 m of 2829 and 38.67 m of 2592 open at 9 m. Streets 1233 and 750 are walking links. All other B71 axes retained.','Exclude highway islands, splitters, street changes and deep rail walls. Title IDs trace each plot to B63. Trench doors have dual entries.','T-157 eases eight mountain feet. Keep B63 street and train grades. Use levels-64 for ground.']
 z['gateFields64']='Each gradeDoor identifies the original B63 title number. On other fronts the gate follows the held ground.'
 z['title']='Maia • B64 • Street and border plan'
 write(out/'exits.json',z['exits']);write(out/'tram.json',z['tram']);storeplan(z,64)
if __name__=='__main__':main()
