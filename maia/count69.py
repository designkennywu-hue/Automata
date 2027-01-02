"""Identical street sample windows. Geometry in km with a buffer beyond the window."""
from california69 import *
import networkx as nx
from collections import Counter,defaultdict
from shapely import LineString as Line, box as box69, Point as Point69
from shapely.ops import substring
ranks=['motor','ramp','avenue','collector','local','lane']
def size(t):
 h=t.get('highway','')
 if h in ('motorway','trunk'):return 'motor'
 if h in ('motorway_link','trunk_link'):return 'ramp'
 if h in ('primary','primary_link','secondary','secondary_link'):return 'avenue'
 if h in ('tertiary','tertiary_link'):return 'collector'
 if h in ('residential','road','unclassified'):return 'local'
 if h in ('living_street','track','service') and t.get('service') not in ('driveway','parking_aisle','drive-through','emergency_access') and t.get('access')!='private':return 'lane'
def extract(k,x,y,r=2):
 a=Atlas(k)
 x,y=xy(k,x,y);bb=rect(x,y,r*1000)
 result=defaultdict(list)
 for n in ['street','main','path','rail','water','flow','green','field','site']:
  if not (cache/(k+'-'+n+'.pkl')).exists():continue
  _,t,g=a.read(n,bb,True)
  g=sh.transform(g,lambda v:(v-[x,y])/1000)
  for u,v in zip(t,g):
   c=size(u) if n in ['street','main','path'] else n
   if c:
    result[c].extend(sh.get_parts(v))
 return result
def cuts(g):
 for x in sh.get_parts(g):
  if x.geom_type=='LineString' and x.length>.000001:yield x
def graph(ls,osm=False):
 # A common OSM vertex means a connection. Crossing decks without a common
 # vertex stay independent. For Maia break the road survey at true junctions.
 E=nx.Graph()
 if not osm:
  raw=[g for c,g in ls];tree=sh.STRtree(raw)
  nodes=sh.get_parts(sh.union_all(raw,grid_size=.000001))
  near=tree.nearest(sh.line_interpolate_point(nodes,.5,normalized=True))
  ls=[(ls[i][0],g) for i,g in zip(near,nodes)]
 for c,g in ls:
  a=sh.get_coordinates(g)
  if not osm:a=a[[0,-1]]
  a=np.round(a*1e6).astype(int)
  for p,q in zip(a,a[1:]):
   u,v=tuple(map(int,p)),tuple(map(int,q))
   if u!=v:E.add_edge(u,v,kind=c,length=np.linalg.norm(q-p)/1e6 if osm else g.length)
 return E
def pt(p):return Point69(p[0]*1e-6,p[1]*1e-6)
def quantile(vals,scale=1):
 return (np.percentile(vals,[10,50,90])*scale).round(2).tolist() if len(vals) else [None]*3
def spacings(G,core):
 # Distances along the higher-order routes between consecutive mouths.
 H=nx.Graph((a,b,d) for a,b,d in G.edges(data=True) if d['kind'] in ('avenue','collector'))
 gates={v for v in H if any(e['kind'] in ('local','lane') for e in G[v].values())}
 s=[]
 for u in gates&core:
  for b in H[u]:
   a=u;d=H[a][b]['length']
   while H.degree(b)==2 and b not in gates and b!=u:
    a,b=b,next(j for j in H[b] if j!=a)
    d+=H[a][b]['length']
   if b in gates&core and b>u:s.append(d)
 return s
def sample(R,xy=(0,0),radius=1,osm=False):
 x,y=xy;b=box69(*rect(x,y,radius));h=b.buffer(.25)
 a={c:[g for g in sh.get_parts(R.get(c,[]))if g.intersects(h)and g.geom_type=='LineString']for c in ranks}
 ds={c:round(sum(v.intersection(b).length for v in gs)/b.area,3)for c,gs in a.items()}
 lines=[(c,g) for c in ranks[2:]for g in a[c]]
 G=graph(lines,osm)
 inside={u for u in G if abs(u[0]/1e6-x)<radius-.0001 and abs(u[1]/1e6-y)<radius-.0001}
 deg=Counter(G.degree(u)for u in inside);stops=[u for u in inside if G.degree(u)==1]
 mouths=spacings(G,inside)
 rr=sh.union_all([g for _,g in lines],grid_size=.000001)
 blocks=sh.get_parts(sh.polygonize(sh.get_parts(rr)))
 closed=blocks[sh.contains(b,blocks)&(sh.area(blocks)>=.0005)]
 motor=sh.union_all(a['motor'])
 # Merge duplicate crossings on the paired carriageways within 35 m.
 cross=sh.get_parts(sh.intersection(motor,rr).intersection(b))
 at=sum(1 for u in stops if pt(u).distance(motor)<.060)
 return dict(length=ds,total=round(sum(ds.values()),3),ends=deg[1],endPct=round(100*deg[1]/max(1,len(inside)-deg[2]),1),T=deg[3],X=deg[4],larger=sum(n for d,n in deg.items() if d>=5),blocks=len(closed),blockM2=quantile(sh.area(closed),1e6),entrances=len(mouths),gateM=quantile(mouths,1000),cross=len(sh.get_parts(sh.union_all(sh.buffer(cross,.0175)))),stop=at)

places=[
 ('Beitun','T',120.6821,24.2021,'Old diagonal beside the stadium. Finer lanes beyond 74','Urban fringe','Keep a continuous nursery diagonal and vary the blocks along it'),
 ('Daya','T',120.6577,24.2025,'Ramps need ground of their own. A second road gathers side traffic','Exit','Separate the new slip landings from the rail and brook'),
 ('Nantun','T',120.6260,24.1511,'Very small lanes survive inside larger avenues. The river follows the expressway','Exchange','Hold a group of former dock lanes under the larger bank streets'),
 ('Shibuya','J',139.7016,35.6587,'Avenues fan out from the station between long rail cuts','Market and Central','Give two station approaches different bearings'),
 ('Elk Grove','C',-121.3824,38.4299,'Camden and White Peacock turn away from the park. Few entries off Bond','Estate','Use a small number of mouths for the Reservoir courts'),
 ('Concord','C',-122.0396,37.9783,'Street angles change across the railway and Willow Pass','Yards seam','Order the clay and freight streets from different lines'),
 ('Jackson','C',-121.2949,38.5180,'Jackson Road remains oblique to long survey lines, many without a street','Farm approach','Hold separate field and street intervals south of the city'),
 ('Escalon','C',-120.9976,37.8269,'The Escalon Bellota and Lone Tree crossroads have long arms and short side entries','Farm interior','Run through roads over many field strips. Send a few side tracks to farm gates')]
def realdata():
 return pickle.loads((cache/'real69').read_bytes())
if __name__=='__main__':
 R={};entries=[];nums={}
 for n,k,x,y,t,use,ch in places:
  g=R[n]=extract(k,x,y,2.6)
  m=nums[n]=sample(g,osm=True)
  print(n,m,flush=True)
  entries.append('\t'.join(['B69 · '+n,f'https://www.openstreetmap.org/#map=15/{y}/{x}',t+f". {m['total']} km per km² in 2 km square",use,ch]))
 p=Path(__file__).with_name('places.tsv')
 p.write_text('\n'.join([s for s in p.read_text().splitlines()if not s.startswith('B69 ·')]+entries)+'\n')
 (cache/'real69').write_bytes(pickle.dumps(R))
 (notes/'streets69.json').write_text(json.dumps(nums,indent=2)+'\n')

