"""Finds kit pieces by what they are for, collects placements, and keeps a list of what was missing. Nothing fails on a missing piece."""
import json,os,re,sys,numpy as np
from collections import Counter
from functools import lru_cache
HERE=os.path.dirname(os.path.abspath(__file__));CITY=os.path.dirname(HERE);sys.path[:0]=[CITY]
import tiles as TL
# what a thing is for -> patterns over piece names, best first. The first pattern that finds anything wins.
ROLE=dict(
 canopy=['canopy(flat|glass)'],porch=['canopystone'],doorlamp=['walllamp','lampwall'],clutter=['meters','louvre','cables','acstack'],roofsign=['signroof'],stair=['stair(granite|concrete|run)'],
 shop=['shop[a-z0-9]{1,2}','shop(?!sign|rail|cart).*'],awning=['awning.*'],balcony=['balcony.*','.*balcony.*'],escape=['.*escape.*'],ac=['ac(?!roof).{0,8}','aircon.*','.*condenser.*','airunit.*'],pipe=['drainpipe','(down|rain)?pipe.*'],arcade=['arcadebay.*','arcade.*'],
 board=['sign(box|letters|board|fascia).*'],blade=['sign(blade|round|tall)'],climber=['ivypanel.*','#climber'],windowbox=['windowbox(trail)?','planterwindow.*'],
 tank=['(roof)?(water)?tank.*'],roofac=['roofduct','roof(ac|cool|hvac).*'],hut=['roofhut','(hut|stairhead).*'],vent=['roof(vent|pipe)','.*(vent|cowl).*'],aerial=['roof(aerial|dish)','.*(aerial|antenna).*'],solar=['roofsolar','.*solar.*'],plant=['roof(plant|machine).*','.*(cooling|plantroom).*'],dormer=['.*dormer.*'],chimney=['.*chimney.*'],skylight=['(roof|sky)?skylight','(roof|sky)light.*'],pergola=['roofgarden','.*pergola.*'],
 tree=['#tree'],shrub=['shrub.*','#shrub','bush.*'],hedge=['hedge(?!end).*'],flower=['flowerbed.*','#flower'],grass=['grass.*','#grass'],cover=['cover(?!round|square).*'],planter=['planter(?!window|tree).*','#planter'],pot=['planter(terracotta|bowl|trough).*','pot.*','planter.*'],pit=['tree(pit|grate).*'],reeds=['reeds.*'],
 lamp=['lamp(?!wall).*','streetlamp.*'],signal=['(traffic)?signal(arm|mast|main|long|gantry).*','(traffic)?signal.*'],signalpost=['(traffic)?signal(post|walk|ped|small|pole).*','(traffic)?signal.*'],stop=['.*(signstop|stopsign|yield).*'],speed=['signlimit','.*(speed|limit).*'],nopark=['signparking','.*(nopark|nostop|noentry|signround).*'],walksign=['.*(signwalk|signcross|crossingsign|zebra).*'],nameplate=['streetnames','.*nameplate.*'],
 meter=['meterparking'],phone=['phonebooth'],pillar=['infopillar','clockpost'],news=['newsstand'],
 bench=['bench(?!round).*'],bin=['bin(iron|square)','(litter|street)?bin.*','trash.*'],bollard=['bollard.*'],hydrant=['hydrant.*'],cabinet=['utilitybox.*','.*cabinet.*'],postbox=['post(box|pillar)'],pole=['utilitypole.*','(wood|power|wire)pole.*'],cafe=['(cafe|table)(table|set|cafe).*','cafe(?!umb|sign|board).*'],parasol=['.*(parasol|umbrella).*'],stall=['#stall','.*stall.*'],goods=['(fruitdisplay|flowerstand|tablebooks|cratefruit|cratestack)','(crate|display|goods|shopcrate|fruit).*'],rack=['bikerack','(bike|cycle)(rack|stand|hoop).*','bi(ke|cycle).*'],shelter=['shelterbus','.*shelter.*'],drain=['drain(grate|cover)','gully.*'],manhole=['cover(round|square)','manhole.*'],scooter=['(scooter|moped|motorbike|motorcycle).*'],sandwich=['aboard','.*(aboard|sandwich|menu).*'],
 car=['#car','car.*'],van=['van.*'],truck=['(lorry|truck).*'],bus=['bus'],wheelie=['binwheelie','bin.*'],allot=['allotment.*'],bbq=['barbecue'],lounger=['gardenlounger','gardenchair'],shed=['(garden)?shed(garden)?','gardenhut.*'],gtable=['(garden|patio|picnic)(table|set).*','.*picnic.*','(cafe|table)(table|set|cafe).*'],line=['laundryline','.*(washing|laundry|clothes).*'],play=['(play|sandpit).*'],fountain=['.*fountain.*'],statue=['statue.*','(statue|sculpture|monument).*'],pallets=['.*pallet.*','crate.*'],skip=['skip.*','dumpster.*'],container=['.*container.*'],forklift=['(forklift|trolley).*'],gas=['(gas|drum|barrel).*'],
 wall_brick=['(garden)?wallbrick','retainbrick'],wall_stone=['wall(stone|garden)','(garden)?wall(ashlar)?'],board_fence=['fence(slat|timber|board|wood)','fence.*'],picket=['fencepicket','fence.*'],chain=['fence(chain|mesh|wire)','fence.*'],railing=['railing(modern)?','fenceiron.*'],gate=['gatetimber','gate.*'])
MAT=dict(roof=[r'roof.*_t',r'(tile|terra).*_t',r'roof.*',r'.*_t'],slate=[r'roofSlate',r'slate.*_t',r'slate.*',r'roof.*'],metal=[r'sheet_t',r'(metal|steel|zinc|iron|corr).*_t',r'(steel|iron|metal).*'],stone=[r'(ashlar|stone).*_t',r'(ashlar|stone).*'],brick=[r'brick.*_t',r'brick.*'],plaster=[r'(plaster|render|rend|stucco).*_t',r'plaster.*'],wood=[r'(wood|clap|board).*_t',r'wood.*'],paint=[r'paint.*_t',r'.*_t',r'paintW',r'.*'],glass=[r'glass.*'],concrete=[r'concrete.*',r'slab.*',r'stone.*'],water=[r'water.*'],white=[r'paintW.*',r'paint.*'],wire=[r'(wire|cable).*',r'(paintK|iron|rubber).*',r'.*'])
class Book:
 def __init__(s,path=None):
  real=CITY+'/kit/kit.json';s.path=path or(real if os.path.exists(real)else HERE+'/stand-in/kit.json')
  if not os.path.exists(s.path):import standin;raise SystemExit('run standin.py first')
  TL._K=json.load(open(s.path));s.K=TL._K;s.P=s.K['pieces'];s.names=sorted(s.P);s.missing=Counter();s.fams={n.split('-')[0]for n in s.names if n.endswith('-bay-a')};s.cache={};s.mats=[m['name']for m in s.K['materials']]
 def role(s,r):
  """All pieces that serve this purpose, or an empty list."""
  if r not in s.cache:
   o=[]
   for p in ROLE.get(r,[re.escape(r.lower())+'.*']):
    o=[n for n in s.names if(p[1:]in s.P[n].get('tags',())if p[0]=='#'else re.fullmatch(p,n.lower().replace('-','').replace('_','')))and not('wall'in s.P[n].get('tags',())and'front'in s.P[n].get('tags',())and'w:'in' '.join(s.P[n]['tags'])and n.split('-')[0]in s.fams)]
    if o:break
   s.cache[r]=o
  if not s.cache[r]:s.missing[r]+=1
  return s.cache[r]
 def like(s,r,words):
  """Pieces of a role whose names or tags hold one of the words; all of the role when none do."""
  k=(r,tuple(words or()))
  if k not in s.cache:
   a=s.role(r);b=[n for n in a if any(w in n or w in s.P[n].get('tags',())for w in k[1])];s.cache[k]=b or a
   if words and not b:s.missing[r+':'+'/'.join(words)]+=1
  return s.cache[k]
 def fam(s,f,part):
  """Every version of one part of a wall family, e.g. ('stone','bay-a')."""
  k=(f,part)
  if k not in s.cache:s.cache[k]=[n for n in s.names if re.fullmatch(re.escape(f+'-'+part)+r'-?[0-9]{0,2}',n)]
  if not s.cache[k]:s.missing[f+'-'+part]+=1
  return s.cache[k]
 def tag(s,n,k,d=None):
  """A number the kit wrote in a tag, such as w:3.2 (width) or h:3.6."""
  c=('tag',n,k)
  if c not in s.cache:s.cache[c]=next((float(t[len(k)+1:])for t in s.P[n].get('tags',())if t.startswith(k+':')),d)
  return s.cache[c]
 def w(s,f):a=s.fam(f,'bay-a');return s.tag(a[0],'w',3.2)if a else 3.2
 def nums(s,n,k):
  """Numbers from a tag such as face:x0,y0,x1,y1,z, or nothing."""
  return next(([float(v)for v in t[len(k)+1:].split(',')]for t in s.P[n].get('tags',())if t.startswith(k+':')),None)
 def tone(s,n,seed,own='ffffff'):
  """One of the colours the kit gives for this piece, the same for the same seed."""
  c=('tone',n)
  if c not in s.cache:s.cache[c]=next((t[6:].split(',')for t in s.P[n].get('tags',())if t.startswith('tints:')),None)
  q=s.cache[c];return q[int(seed)%len(q)]if q else own
 def off(s,n,face):
  """Pieces made for walls already stand out from the base wall; others are moved to the face."""
  return 0. if s.P[n]['box'][2]>.2 or'wall'in s.P[n].get('tags',())else face
 def tints(s,f):
  a=s.fam(f,'bay-a');return next((t[6:].split(',')for t in s.P[a[0]].get('tags',())if t.startswith('tints:')),['cfc8b8','b9a68a','a5aea2'])if a else['cfc8b8']
 def box(s,n):return s.P[n]['box']
 def wide(s,n):b=s.P[n]['box'];return b[3]-b[0]
 def high(s,n):b=s.P[n]['box'];return b[4]
 def mat(s,r):
  k=('mat',r)
  if k not in s.cache:
   o=s.mats[0]
   for p in MAT.get(r,[r]):
    q=[n for n in s.mats if re.fullmatch(p,n)]
    if q:o=q[0];break
   s.cache[k]=o
  return s.cache[k]
def hexint(c):return int(c,16)
class Out:
 """Everything one job makes: placements by piece, special shapes, base world triangles, doors, notes."""
 def __init__(s,book):s.K=book;s.P={};s.T=[];s.B=[];s.D=[];s.N=[]
 def put(s,n,x,y,h,a=0.,sx=1.,sy=1.,sz=1.,tint='ffffff',seed=0):
  """Plan coordinates and height; any argument may be an array."""
  if n is None or n not in s.K.P:s.K.missing[str(n)]+=1;return
  x=np.asarray(x,float);m=[np.size(v)for v in(x,y,h,a,sx,sy,sz,seed)]
  if min(m)==0:return
  if isinstance(tint,str)and tint=='ffffff'and'front'not in s.K.P[n].get('tags',()):
   s.K.tone(n,0);q=s.K.cache['tone',n]
   if q:tint=np.array([int(v,16)for v in q])[np.broadcast_to(np.asarray(seed,int)%len(q),(max(m),))]
  m=max(m);r=np.empty((m,9));r[:,0]=x;r[:,1]=h;r[:,2]=-np.asarray(y,float);r[:,3]=a;r[:,4]=sx;r[:,5]=sy;r[:,6]=sz;r[:,7]=int(tint,16)if isinstance(tint,str)else tint;r[:,8]=np.asarray(seed)%4096;r=r[(np.abs(r[:,4:7])>.01).all(1)]
  if len(r):s.P.setdefault(n,[]).append(r)
 def tris(s,t,mat,tint='ffffff'):
  t=np.asarray(t,float)
  if len(t):s.T.append((t.astype('<f4'),s.K.mat(mat),tint))
 def base(s,kind,src,t):
  if len(t):s.B.append((kind,src,np.asarray(t,'<f4')))
 def both(s,t):
  """A solid of the base world: drawn near and far, and drones collide with it."""
  s.base('city','b0',t);s.base('distant','f0',t)
 def pack(s):return dict(P={n:np.concatenate(v)for n,v in s.P.items()},T=s.T,B=s.B,D=s.D,N=s.N,M=s.K.missing)
def yaw(n):return float(np.arctan2(n[0],-n[1]))
