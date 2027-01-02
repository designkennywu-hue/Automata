"""B68 second review. Replace individual tail choices with common drainage or headland rights.
Keep the earlier drawing as the control and retain woodland, rural land and three street designs.
"""
from mill68 import *
def shared(l,a,b,w):
 # One continuous rear line per side of a road between valley boundaries.
 # Keep the bias from the uphill side and measure taper by rise at each offset.
 t,u=sorted([l.project(P(a)),l.project(P(b))]);t=max(.005,t-.68*w);u=min(l.length-.005,u+.72*w)
 banks=[]
 for side in [1,-1]:
  bank=[]
  for f in np.linspace(0,1,2+int((u-t)/.077)):
   j=t+(u-t)*f+(.12-.27*f)*w*side
   j=np.clip(j,.002,l.length-.002);v=tangent(l,j);x=pair(l.interpolate(j))
   normal=side*v[::-1]*[1,-1];deep=x+normal*w
   rise=height(*deep)-height(*x)
   bank.append(x+normal*w*(1+side*(.096-.174*f)-np.clip(rise/66,-.12,.23)))
  banks.append(bank)
 return sh.Polygon(banks[0]+banks[1][::-1]).buffer(0).simplify(.0015)
def deeds():
 def sides(t,u):return sh.Polygon([*bend(t).coords,*bend(u).coords])
 return {
 'North halt':mill(),
 'College':sides('1.351,-2.533 1.321,-2.822 1.332,-3.083 1.38,-3.442 1.409,-3.81 1.37,-4.047 1.346,-4.209',
                 '1.634,-4.299 1.788,-4.113 1.837,-3.842 1.843,-3.645 1.777,-3.217 1.728,-2.877 1.739,-2.584'),
 # South road shares one cut with the gliding field beyond the brook.
 'Airfield':sides('1.837,-4.116 2.06,-4.097 2.387,-4.034','2.399,-4.107 2.074,-4.176 1.862,-4.199'),
 'Cable':sides('-5.335,-1.553 -4.878,-1.487 -4.44,-1.392 -4.222,-1.311 -3.745,-1.075',
                '-3.61,-1.241 -4.147,-1.51 -4.421,-1.612 -4.86,-1.701 -5.342,-1.776'),
 'Engineers':sides('-4.315,-1.29 -4.352,-1.554 -4.39,-2.022 -4.415,-2.523',
                    '-4.211,-2.566 -4.184,-2.061 -4.176,-1.641 -4.127,-1.33'),
 'Nursery':sides('-4.453,1.494 -4.056,1.388 -3.694,1.279 -3.383,1.239 -3.154,1.255',
                 '-3.124,1.061 -3.453,1.046 -3.743,1.089 -4.106,1.207 -4.508,1.284')}
def revised():
 old,q=first()
 # The former sale decisions are reopened at the outer edge only. Keep the
 # lands under accepted uses, including the original forest and scrub limits.
 fixed=join([old['wood'],old['scrub'],old['rural'],quay,scarp,park,tracks,cut,*sites.values()])
 preserve0,inner0,outer0,rural=q['sv']
 d=deeds()
 # The two pointy ends belong to the adjoining flood garden and slope pasture.
 spindle_cut=polygon('-2.31,.053 -2.305,.315 -2.14,.27 -2.055,.233 -2.04,.071')
 east_cut=polygon('2.143,1.329 2.308,1.435 2.416,1.465 2.39,1.563 2.15,1.59')
 priority={15:old['ds'][15],17:old['ds'][17].difference(spindle_cut),19:old['ds'][19].difference(east_cut)}
 left=frame.difference(join([fixed,*priority.values(),spindle_cut,east_cut]))
 # Sale deeds for the three districts share their existing limits with the
 # neighbours. Garden Town meets a common drove instead of a succession of strips.
 reserve=[(n,stakes(t)if n in ['Old drove','Fort orchard','Garden leases','Freight triangle','Old pit','Waterworks','Pumping station']else g) for (n,t),(_,g)in zip(preserved,preserve0)]
 # The boundary wall makes one return to meet the station lane.
 reserve[9]=('Burial ground',polygon('-.928,-1.369 -.594,-1.005 -.309,-.876 -.089,-.734 -.008,-1.001 -.404,-1.268 -.477,-1.208 -.542,-1.42 -.708,-1.482'))
 reserved=join([a for _,a in reserve]);left=left.difference(reserved)
 registry={};areas={}
 def claim(n,g,threshold=.003):
  nonlocal left
  registry[n]=g
  h=largest(g.intersection(left),threshold)
  areas[n]=h;left=left.difference(h)
 for i,(n,why,t) in enumerate(pockets):
  g=stakes(t)if n not in ['Wool','Reed','Grange','Gardeners']else outer0[i][-1]
  if n=='Reed':
   # One drain on each bank of the meadow instead of separate garden backs.
   g=polygon('1.726,1.81 1.97,1.973 2.052,1.735 2.138,1.516 2.156,1.365 2.219,1.267 2.406,1.114 2.564,.815 2.337,.806 1.976,1.262 1.891,1.512')
  if n=='Sawyers':g=polygon('-1.12,1.483 -.891,1.407 -.688,1.311 -.646,1.353 -.886,1.491 -1.059,1.555')
  claim(n,g)
 for i in [18,*range(18),19]:
  n,j,pattern,m,t,a=book[i]
  if i in priority:registry[n]=areas[n]=priority[i];continue
  g=inner0[i][-1] if i in [0,1,3,8,9,10,16]else stakes(a)
  if n=='Lime Wharf':g=polygon('2.252,.243 2.909,.136 3.641,.284 3.745,.488 3.713,.718 3.304,.889 3.186,.911 3.132,1.181 2.65,.9 2.38,.86')
  if n=='Freight Gate':g=stakes(a)
  if n=='Exchange':g=join([stakes(a),polygon('1.25,-1.037 1.439,-1.117 1.867,-1.166 2.242,-1.071 2.379,-.924 2.228,-.746 1.657,-.765')])
  if n=='Central':
   g=join([stakes(a),polygon('-.55,-1.405 -.478,-1.219 -.407,-1.298 -.362,-1.449 -.518,-1.477')])
  if n=='Garden Town':g=polygon('-.912,.81 -.525,.946 -.246,1.071 -.201,1.589 -.031,2.066 -.152,2.541 -.695,2.684 -.632,2.144 -.956,1.821 -.804,1.335')
  claim(n,g)
 for k,(n,j,h,a,b,w,t)in enumerate(fringe):
  scale={'West End':.83,'College':.90,'North halt':.8,'Airfield':.34,'Sheds':.39,'Dike':.32}.get(n,.476)
  g=d.get(n,shared((roads+railways)[h],a,b,w*scale))
  if n=='Reservoir':g=outer0[18+k][-1]
  if n=='Sheds':g=join([g,polygon('3.52,-2.686 3.558,-2.449 3.625,-2.48 3.583,-2.716 3.538,-2.82')])
  claim(n,g)
 for n,i in zip(sites,[6,6,10,16,9,10]):
  k=book[i][0];areas[k]=sealed(join([areas[k],sites[n].difference(blocked)]))
 def changed(rows):return [(*x,registry[x[0]])for x in rows]
 ds,es=[[areas[n]for n,*a in rows]for rows in [inner0,outer0]]
 dense,sub=[sealed(join(a)) for a in [ds,es]]
 built=sealed(join([dense,sub,old['rural']]))
 r=dict(old,ds=ds,es=es,dense=dense,sub=sub,built=built)
 q.update(sv=(reserve,changed(inner0),changed(outer0),rural))
 return r,q
def inspect_plan(r,q):
 old=first()[0]
 a=step_test(r['built'],tolerance=45);b=step_test(r['built'])
 print('turns',b['pct'],a['pct'],worst(a),flush=True)
 print('areas',[(k,round(r[k].area,4),round(old[k].difference(r[k]).area,4),round(r[k].difference(old[k]).area,4))for k in ['dense','sub','built']])
 print('old patches',[(round(g.area,3),np.round(pair(g.centroid),2))for g in pieces(old['built'])if g.area>=.01 and g.intersection(r['built']).area/g.area<.2])
 print('B62 losses',[(round(g.area,3),np.round(pair(g.centroid),2))for g in pieces(finalmap()['built'])if g.area>=.01 and g.intersection(r['built']).area/g.area<.2])
 print('boundaries',r['built'].intersection(r['wood']).area,r['dense'].intersection(r['sub']).area)
 print('centres',r['ds'][0].area,wall.distance(r['sub']))
 f=Frame(0,0,1200,1100,0,-.3,11)
 s=panel(f,r,wood=False,roads_only=True)
 s+=f.geom([L(l)for l in a['locations']],'none',terra,3)
 render(Path('/tmp/maia68/rev.png'),1200,1100,s)
if __name__=='__main__':inspect_plan(*revised())
def phase_two():
 r,q=revised()
 # Repartition original farm strips on the new common lines, retaining the
 # chosen urban boundaries as survey lines. Slopes and barriers were already cut.
 original=pickle.loads((cache/'fields68').read_bytes())
 holdings2=subdivide(original,[*q['sv'][0],*[(a,)for a in r['ds']+r['es']+r['vs']]])
 q.update(plots=holdings2,xy=sh.get_coordinates(sh.point_on_surface(holdings2)))
 tree=sh.STRtree(sh.point_on_surface(holdings2))
 for a,g in zip(r['record'],r['ds']+r['es']+r['vs']):
  a.update(km2=round(g.area,6),lots=np.sort(tree.query(g,predicate='covers')).tolist())
 streetplan(r)
 print('survey',len(holdings2),sh.area(holdings2).sum(),audit62.continuity(r),flush=True)
 (cache/'street68').write_bytes(pickle.dumps((r,q),5))
 if '--draw'in sys.argv:
  r,q=complete(keep=True);map68(r,q);save(r,q)
if __name__=='__main__' and '--save'in sys.argv:phase_two()
