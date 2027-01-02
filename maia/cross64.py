from atlas64 import *
def infrastructure():
 w,h=3260,2380;s=page(w,'64    /    FLYOVERS','Four carriageways and eight turning ramps','Numbers are the ramp IDs, beginning at 40 for the stack. Red and green distinguish the turns. Profiles along each ramp use chainage in its direction of travel.')
 u=pt(M[0].intersection(M[2]));f=Frame(50,250,1400,1340,*u,1.38)
 b=ramps(f,range(40,48))
 for i,g in enumerate(R[40:]):b+=badge(*f.pos(*pt(g.interpolate(.38 if i%2 else .6,normalized=True))),40+i,20)
 s+=f.border(b)+scale(f)
 for j in range(8):
  x=1490+(j%2)*866;y=278+(j//2)*401;g=R[40+j];prof=profiles[44+j]
  s+=label(x,y,f'{j+40}     /     {z["slips"][j+40][1]} to {z["slips"][j+40][2]}     /     {max(abs(np.diff(prof[:,1])/np.diff(prof[:,0])))/10:.2f}%',25,ink,1)+graph(x,y+21,820,306,g,0,g.length,track=prof)
 for j,k in enumerate([5,18,11]):
  s+=embed(cache/f'int{k}.jpg',48+j*480,1630,463,326)
 for j,(g,prof)in enumerate(zip(M,profiles)):
  x=48+j*793;s+=label(x,2014,f'Carriageway {j}     /     {max(abs(np.diff(prof[:,1])/np.diff(prof[:,0])))/10:.2f}%',24,ink,1)+graph(x,2041,754,207,g,0,g.length,track=prof)
 s+=paragraph(1490,1836,'At a stack crossing leave 7.35 m deck to deck. At a street leave 7.1 m. Reserve 1.8 m for the structure at those crossings. Major spans keep columns away from lower paths.',113,23,34)
 finish('stack',w,h,s,'See stack.json for 228 controls and 52 profiles. These are preliminary grades. Support engineering, transitions, stopping distances and swept envelopes remain to be checked.',out)
def under():
 w,h=3040,2260;s=page(w,'64    /    LOWER STREETS','A door above the retaining wall','Amber lots have a second entrance or gallery and a lift. Green withdrawals become the wall, ramp, planted setback or stairs. Each plan is 560 m across.')
 rows=q['heights']['railRoad']
 near=np.array([len(sh.STRtree(changed).query(P(x,y).buffer(.19)))for i,j,x,y,*_ in rows]);indices=[]
 for n in np.argsort(-near):
  if all(math.dist(rows[n][2:4],rows[k][2:4])>.48 for k in indices):indices.append(n)
  if len(indices)==2:break
 for j,id in enumerate([*indices,None]):
  x=48+j*997;y=258
  if j==2:
   s+=label(x,232,'Werderau    /    lower path',29,ink,1)+locator(Frame(x,y,952,734,0,0,.56),'39.10')+embed(cache/'photos/39.10.jpg',x,1037,952,370)
   continue
  i,b,x0,y0,r,t=rows[id];f=Frame(x,y,952,734,x0,y0,.56)
  s+=label(x,232,f'Street {b}     /    {t-r-1.8:.1f} m clear',29,ink,1)+f.border(now(f)+circle(*f.pos(x0,y0),12,red))+scale(f)
  l=p.st[b];d=l.project(P(x0,y0));s+=graph(x,1038,952,367,l,max(0,d-.28),min(l.length,d+.28))
 for j,(title,text0)in enumerate([('Up to 1.5 m','Step the floor back into the lot. Bring the walk level with the door at the low front.'),('1.5–3 m','Open a low shop and put a second entrance in the high court. A lift connects both.'),('Above 3 m','Keep a 2 m high-side walk on wider roads up to 7.5 m rise. Else release the lot for the return stairs and wall.')]):
  x=49+j*995;y=1500
  s+=label(x,y,title,29,ink,1)
  H=[45,123,232][j]
  s+=box(x,y+342,926,38,charcoal)+box(x,y+342-H,360,H+38,'#c1bd9b')+box(x,y+239-H//2,246,103+H//2,'#42646b')+box(x+246,y+327-H,126,15,teal)+box(x+355,y+342-H,24,H,'#84705e')+box(x+379,y+324,122,18,teal)
  if j>0:s+=box(x+268,y+317-H,42,H+7,red)+stroke(x+237,y+333,x+367,y+333,yellow,7)
  s+=paragraph(x,y+446,text0,58,24,34)
 finish('wall',w,h,s,'Cross sections at representative rises, approximate 50 px per m. At Werderau the railway passage retains a separate path. Wall supports stay outside both walking lines.',out)
def stops():
 w,h=3190,2230;s=page(w,'64    /    TRANSIT','A tram from Bindery to East Halt','Eleven 32 m platforms along two avenues. Stop dots follow the line. Below, the curve at Salt turn and three precedents. The tram stays at road grade.')
 f=Frame(46,246,1813,1544,1.14,.17,3.27);g=G(q['tram']['axis']);d=now(f)+line(f,g,10,teal)
 for j,st in enumerate(q['tram']['stops']):
  d+=badge(*f.pos(*st['xy']),j+1,21)
  s+=badge(1933,295+j*75,j+1,18)+label(1971,302+j*75,st['name'],26,ink,1)+label(2390,302+j*75,f"{st['at']:.2f} km",25,mut)
 s+=f.border(d)+scale(f,250)
 for j,id in enumerate(['40.1','1.4','53.3']):
  s+=embed(cache/'photos'/(id+'.jpg'),2605,236+j*313,518,288)
 f=Frame(1914,1222,601,558,2.46,-.95,.192);s+=f.border(now(f)+line(f,g,17,teal))+scale(f,25)+locator(Frame(2548,1222,601,558,0,0,.192),'1.4')
 s+=paragraph(50,1868,'A raised crossing reaches each near-side platform. Widen the platform to 2.5 m by bringing the outside traffic lane to 3 m and taking 1.5 m from the 4 m pavement. Put a shelter on the next block where width is tight.',113,28,40)
 s+=paragraph(1918,1868,'Hold turning cars before the track. The curve cuts the corner by agreement with the plot register. The route rises at most 1.68%.',71,26,37)
 finish('tram',w,h,s,'The central reserve is 8 m. Provide a 4 m clear tram envelope per track. The stop and curve are a layout study. Vehicle dynamics are unverified.',out)
def audit():
 d=json.load(open(out/'plot-check.json'));e=stack['events']
 print('matches',max(r['terminalMiss']for r in ext))
 assert all(r['terminalMiss']<.01 and r['toCity'] and min(l[-1]for l in r['traces'])>0 for r in ext)
 step=[np.max(abs(np.diff(g[:,1])/np.diff(g[:,0])))/10 for g in profiles]
 roadA=json.load(open(out/'roadtest.json'));hills0=json.load(open(out/'gullies.json'));test=json.load(open(out/'landtest.json'))
 peak=[a-b for a,b in hills0['groups'].values()]
 f=nx.number_connected_components(roadgraph());S=q['tram']
 t=loadplan(71);diff=[k for k in t['network']if q['network'][k]!=t['network'][k]]
 base=np.load(home/'levels-63.npz')['metres']
 ck=dict(held=diff==['local']and sum(i!=j for i,j in zip(q['network']['local'],t['network']['local']))==1,railStreetWater=np.array_equal(level[1:],base[1:]),maxHills=max(abs(b)for b in peak)<15,feet=test['bowl75'][1]+test['wall75'][1]==0,street=roadA['maxStreet']<7 and len(roadA['tunnels'])==0,exits=all(r['toCity']for r in ext),stack=all((r[8]+.0001>=r[7] if r[7]else r[8]<.001)for r in e),motor=max(step[:4])<=6,ramp=max(step[4:])<=7,tram=S['peakPct']<7,plots=all(a[1]==0 for a in d['strips'].values()),allTypes=all(sum(t[0]for t in parts(i))==r[1]for i,r in enumerate(spec)),numbered=len(q['edges64'])==161)
 print(ck,'components',f)
 write(out/'audit.json',dict(checks=ck,gradePct=step,connections=f,plots=d,control=freq([r[4]for r in e]),source=digest(home/'plan-63.json.gz')))
 assert all(ck.values())
if __name__=='__main__':audit();infrastructure();under();stops()
