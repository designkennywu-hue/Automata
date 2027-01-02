"""What every building is for, from its district, size, street and corner. Returned as data and saved as regions/<name>/uses.json."""
import numpy as np
from collections import Counter
# district: small, middle and large buildings; share of street fronts with shops on a main road, a side street, a corner
MIX=dict(
 exch=dict(s='office:5 flats:3 workshop:1',m='office:7 flats:2 hotel:.6',l='office:8 hotel:1 civic:.5',shop=(.85,.45,.9),street='high'),
 quay=dict(s='flats:4 office:3 workshop:1',m='flats:4 office:4 hotel:1',l='office:5 flats:3 hotel:1 market:.3',shop=(.8,.4,.85),street='busy'),
 hotel=dict(s='flats:6 home:1 office:1',m='flats:6 hotel:2 office:2',l='hotel:3 flats:4 office:2 civic:.5',shop=(.85,.4,.85),street='busy'),
 old=dict(s='flats:5 home:4 workshop:1',m='flats:6 workshop:1 hotel:.5',l='market:1 civic:1 flats:2',shop=(.85,.5,.85),street='lane'),
 south=dict(s='flats:6 home:3 workshop:.6',m='flats:8 office:1 workshop:.6',l='flats:5 market:.6 office:1',shop=(.85,.42,.85),street='busy'),
 mill=dict(s='workshop:3 flats:3 home:1',m='workshop:5 flats:3 office:1',l='workshop:5 warehouse:3 office:1',shop=(.5,.16,.5),street='work'),
 garden=dict(s='home:8 flats:2',m='flats:5 home:2',l='flats:6 civic:.5',shop=(.5,.06,.4),street='local'),
 estate=dict(s='flats:5 home:2',m='flats:8',l='flats:8',shop=(.4,.08,.25),street='local'),
 works=dict(s='workshop:5 office:1',m='workshop:4 warehouse:4',l='warehouse:6 workshop:2',shop=(.12,.03,.1),street='work'),
 wharf=dict(s='workshop:4 office:1',m='warehouse:5 workshop:3',l='warehouse:7',shop=(.1,.03,.1),street='work'),
 sub=dict(s='home:1',m='home:4 flats:1',l='flats:1',shop=(.1,.0,.07),street='local'),village=dict(s='home:1',m='home:5 workshop:1',l='workshop:1',shop=(.16,.03,.12),street='local'))
# places every district needs: how far apart, and how large a building they take (smallest, largest m2)
NEED=dict(school=(750,420,3200),clinic=(900,220,1500),market=(1100,500,3200),civic=(800,260,2600))
def assign(B,R,mix=None):
 """B: buildings with area, z, main (on a main road), corner, low, xy. Sets use, shop and street on each and returns a count."""
 M={k:{**v,**(mix or{}).get(k,{})}for k,v in MIX.items()};W={k:{s:(lambda q:([a for a,_ in q],np.array([float(b)for _,b in q])/sum(float(b)for _,b in q)))([x.split(':')for x in v[s].split()])for s in'sml'}for k,v in M.items()}
 for b in B:
  m=M[b['z']]
  if b.get('low'):b['use']='outbuilding';b['shop']=False;b['street']=m['street'];continue
  a=b['area'];k,p=W[b['z']]['s'if a<190 else'm'if a<750 else'l'];u=k[int(R.choice(len(k),p=p))]
  if u=='home'and(b['h']>12 or a>260):u='flats'
  q=m['shop'][2]if b['corner']else m['shop'][0]if b['main']else m['shop'][1];b['use']=u;b['shop']=bool(u not in('warehouse','workshop','civic')and R.random()<q or u=='workshop'and R.random()<q*.4);b['street']=m['street']
  if u=='home'and b['shop']:b['use']='flats'
 # civic places, spread out, on buildings of the right size
 tall=[b for b in B if not b.get('low')and not b.get('tiers')]
 for u,(gap,lo,hi)in NEED.items():
  got=[b['xy']for b in B if b.get('use')==u]
  for i in R.permutation(len(tall)):
   b=tall[i]
   if not lo<b['area']<hi or b['use']in NEED or b['h']>26:continue
   if all((b['xy'][0]-x)**2+(b['xy'][1]-y)**2>gap*gap for x,y in got):b['use']=u;b['shop']=u=='market';got.append(b['xy'])
 return Counter(b['use']for b in B)
def table(B):
 return[dict(id=b['id'],use=b['use'],shops=[s[:2]for s in b.get('shops',[])]or bool(b.get('shop')),name=b.get('name'),district=b['z'],area=round(b['area']),height=round(b.get('top',0)-b.get('fr',0),1),x=round(float(b['xy'][0]),1),y=round(float(b['xy'][1]),1),family=b['spec']['fam'],colour=b['spec']['tint'],roof=b['spec']['roof'])for b in B]
