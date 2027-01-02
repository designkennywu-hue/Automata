"""The suburbs and the villages of Maia.   sh maia/preview80/run.sh maia/city/regions/suburbs/build.py [x0 y0 x1 y1]   (a small area for tests)"""
import sys,os,time,multiprocessing as mp
HERE=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[HERE,'maia/city/dress']
import numpy as np,shapely as sh
from shapely.geometry import box,Polygon as PG,Point as Pt
from shapely.ops import unary_union
import region,check,rules as RU,streets as S
from book import Out
import house as HO,plots as PL,spots as PC
t0=time.time();say=lambda*a:print('%5.1fs'%(time.time()-t0),*a,flush=True)
A=box(*map(float,sys.argv[1:5]))if len(sys.argv)>4 else None
R=region.Region('suburbs',area=A);K=R.K
# palms and young trees serve as street trees here
extra=[n for n in K.names if n.startswith('suburbs-')and'palm'in K.P[n].get('tags',())];_like=K.like;K.like=lambda role,words:[n for n in extra if any(w in n for w in words)]if role=='tree'and words and words[0].startswith('suburbs-')else _like(role,words)
_trees=S.put_trees;SMALL=['treeOlive','treeBirch','treeDogwood','treeCherryGreen']
def put_trees(out,x,y,z,room,species,Rn,lo=.8,hi=1.25):
 # a smaller tree of the right kind rather than any kind that fits
 a=K.like('tree',species);r=np.array([S.radius(K,n)for n in a]);rm=np.broadcast_to(room,(len(x),))
 if not len(x):return np.zeros(0,bool)
 if species and species[0]in('treeOak','treePlane','treeZelkova'):room=rm=np.minimum(rm*1.45,9.) # old streets: crowns that meet over the road
 if len(a)and r.min()*.58<=rm.min():return _trees(out,x,y,z,room,species,Rn,.58,hi)
 return _trees(out,x,y,z,room,SMALL,Rn,.45,hi)
S.put_trees=put_trees;import yards;yards.put_trees=put_trees
HO.learn(K)
for k,m in PL.MOODS.items():
 if k!='farm':RU.RULES[k]={**RU.RULES['sub'],'species':m['species'],'tree_gap':m['gap'],'trees':m['trees'],'wires':k in('cottage','oak','palm'),'wires_in':(k,)if k in('cottage','palm')else(),'lamp':dict(palm=['lampModern'],estate=['lampModern'],hedge=['lampIron','lampGlobes'],oak=['lampLane'],cottage=['lampIron'])[k],'lamp_gap':dict(hedge=34.).get(k,46.),'parked':dict(estate=.12,cottage=.3).get(k,.2),'park_species':m['species'][0]+m['species'][1]}
RU.RULES['farm']={**RU.RULES['village'],'species':PL.MOODS['farm']['species'],'tree_gap':18.,'trees':.45,'lamp':['lampIron'],'wires':True,'wires_in':('farm',)}
R._ground();G=R.G;R.T=list(R.T)
MD={}
for i,t in R.pieces.items():
 for w,r,l in t['streets']:MD[l.wkb]=PL.mood(i,l,t['st'])
old=R._roads
def roads():
 o=old();T=sh.STRtree([l for t in R.pieces.values()for _,_,l in t['streets']]);ks=[l.wkb for t in R.pieces.values()for _,_,l in t['streets']]
 for r in o:
  if r['cls']=='lane'or r['st']not in('sub','village'):continue
  if r['name'][0]=='s'and r['name'][1:2].isdigit():r['st']=MD[ks[int(T.nearest(r['line'].interpolate(.5,normalized=True)))]]
  else:i=min(R.pieces,key=lambda i:R.pieces[i]['b'].distance(r['line'])if not R.pieces[i]['b'].is_empty else 1e9);r['st']='farm'if R.pieces[i]['st']=='village'else PL.HOME.get(i,'oak')
 return o
R._roads=roads;R._roads()
_rl=[r for r in R.roads if r['cls']!='lane'];_rt=sh.STRtree([r['line'].buffer(r['half']+.1)for r in _rl])
def nogo(q):o=np.ones(len(q),bool);o[_rt.query(sh.points(q),predicate='within')[0]]=False;return o
HO.NOGO=nogo
PC.before(R,PL)                       # signature places clear their ground first
if os.environ.get('QUICK'):PC.place(R,PL);say('only the places');sys.exit()
PL.AFTER_CUT=lambda Q:PC.corners(R,PL,Q)
Q,P=PL.plan(R,say);tree=sh.STRtree([q['p']for q in Q]);busy={p['q']for p in P}
for q in Q:q['empty']=q['n']not in busy
def job(r):
 out=Out(K);K.missing.clear();res=[]
 for i in range(*r):
  n=({k:len(v)for k,v in out.P.items()},len(out.T),len(out.B))
  try:res.append(PL.make(P[i],Q,tree,out,G))
  except Exception as e:
   if os.environ.get('STOP'):raise
   import traceback;q=traceback.extract_tb(e.__traceback__)[-1];K.missing[f"FAILED {P[i]['type']}: {type(e).__name__} {e} ({os.path.basename(q.filename)}:{q.lineno})"[:150]]+=1;res.append(None)
   for k in list(out.P):out.P[k]=out.P[k][:n[0].get(k,0)];
   for k in[k for k,v in out.P.items()if not v]:del out.P[k]
   del out.T[n[1]:];del out.B[n[2]:]
 # one array for each surface and colour, rather than one for each house
 T={}
 for t,m,c in out.T:T.setdefault((m,c),[]).append(t)
 out.T=[(np.concatenate(v),m,c)for(m,c),v in T.items()];B={}
 for k,s,t in out.B:B.setdefault((k,s),[]).append(t)
 out.B=[(k,s,np.concatenate(v))for(k,s),v in B.items()];return out.pack(),res
with mp.get_context('fork').Pool(6)as pool:RES=pool.map(job,[(a,min(len(P),a+40))for a in range(0,len(P),40)],chunksize=1)
say('houses built');FOOT=[];DOORS=[];B=[];lots=[];miss={};r=iter(P)
for o,res in RES:
 for n,v in o['P'].items():R.out.P.setdefault(n,[]).append(v)
 R.out.T+=o['T'];R.out.B+=o['B']
 for k,v in o['M'].items():miss[k]=miss.get(k,0)+v
 for q in res:
  p=next(r)
  if q is None:continue
  foot,ls,doors=q;FOOT+=foot;DOORS+=[(*d[:2],*d[2:4],*d[4:])for d in doors];u=unary_union(foot);u=u if u.geom_type=='Polygon'else u.convex_hull;b=dict(p=sh.geometry.polygon.orient(PG(u.exterior)),f=p['f'],h=4.5 if p['type']in('ranch','longranch','bungalow','tiny','spanish')else 7.,z='village'if p['mood']=='farm'else'sub',b=0);B.append((p,b));lots+=[dict(use=a,p=g,piece=p['piece'],st=p['mood'],skip=True)for a,g in ls if g.is_valid]
for k,v in sorted(miss.items(),key=lambda q:-q[1])[:25]:print('  ',k,v)
# the record of the town: my houses in place of the old ones, my plots in place of the old lots
gone=sh.STRtree([Q[i]['p'].buffer(-.3)for i in busy]+PL.KEEP);old_l=[q for q in R.lots if not len(gone.query(q['p'].representative_point(),predicate='intersects'))];keepb=[b for b in R.buildings if b.get('keep')];mine={id(b)for q in Q for b in q['bs']};R.buildings=keepb
st={k:v for k,v in HO.FAR.items()}
for p,b in B:
 x=R._make(p['piece'],-len(R.buildings)-1,b);x['over'].update(fam=dict(clap_t='clap',render_t='rend',brick_t='walk',roofTile_t='clap').get(p['mat'],'rend'),tint=p['wall'],roof='flat'if p['type']=='modern'else'gable',use='home',shops=False,style=p['type'],mood=p['mood']);R._rep[x['id']]=PC.nothing
R._tree=None;R.lots=old_l+lots
for i,t in list(R.pieces.items()):R.pieces[i]={**t,'fences':[],'trees':[]};R.changed.add(i)
clear=S.Clear
S.Clear=lambda b,roads,doors,cross,drives:clear(list(b)+FOOT+PC.FOOT,roads,doors,cross,drives)
R.out.D+=DOORS
PC.place(R,PL);PC.place_corners(R)
R.run({'*':dict(hedge=0.)});say('region done')
F=check.check(R,3)
from collections import Counter
_t=sh.STRtree(FOOT+PC.FOOT);_f=[q for q in F['floating over 0.3 m']if not len(_t.query(Pt(q[1],q[2]),predicate='dwithin',distance=.6))];print('floating, and not on one of my porches or floors:',len(_f),Counter(q[0]for q in _f).most_common(12),_f[:6])
print('in a lane:',Counter(q[0]for q in F['in a driving lane']).most_common(8),F['in a driving lane'][:5])
