"""The base world of detailed Maia: lots/build.py with each region's own changes put in.  sh maia/preview80/run.sh maia/city/world.py
regions/<r>/town.pkl  {piece number: changed piece of maia/lots/town.pkl}: streets, lots, houses, trees. Ground follows by itself.
regions/<r>/base.pkl  [(kind, source, n x 3 x 6)]: the region's buildings, in place of the plain boxes.
Trees are no longer drawn here; they are kept in trees/ and join.py sets real ones, except where a region brings its own."""
import os,sys,glob,json,pickle,numpy as np
H_='maia/city/';T_=pickle.load(open('maia/lots/town.pkl','rb'));REG=json.load(open(H_+'regions.json'));CH=0
B_IN=H_+'regions/between/';NEW=None # what lies between the regions: its own pieces of ground come after the town's
if all(os.path.exists(B_IN+f)for f in('sites.pkl','base.pkl','woods.npz','woods.pkl')):NEW=pickle.load(open(B_IN+'sites.pkl','rb'));REG['between']={'pieces':list(range(len(T_['pieces']),len(T_['pieces'])+len(NEW['pieces'])))};T_['pieces']=list(T_['pieces'])+NEW['pieces']
for f in glob.glob(H_+'regions/*/town.pkl'):
 for i,p in pickle.load(open(f,'rb')).items():T_['pieces'][i]=p;CH+=1
TP_=os.environ.get('OUT',H_)+'town.pkl';os.makedirs(os.path.dirname(TP_),exist_ok=True);pickle.dump(T_,open(TP_,'wb'));BASE={};DONE={}
for f in glob.glob(H_+'regions/*/base.pkl'):
 r=f.split('/')[-2];k=r.split('-')[0]
 if r not in REG:print('not a region, skipped:',r);continue
 BASE[REG[r]['pieces'][0]]=f
 for i in REG[r]['pieces']:DONE[i]=r
print('changed pieces',CH,'dressed regions',sorted(set(DONE.values())))
sys.path[:0]=['maia/whole'];src=open('maia/lots/build.py').read();src=src.replace("os.environ['TOWN']='maia/lots/town.pkl'","os.environ['TOWN']=TP_")
import importlib;os.environ['TOWN']=TP_;M=importlib.import_module('mesh');TR=[]
def tree(x,y,r,z):TR.append((x,y,r,z));return[]
M.tree=tree;main=src.index("if __name__=='__main__'");exec(compile(src[:main],'lots/build.py','exec'),globals())
if NEW:sys.path[:0]=[B_IN];import world_part;world_part.setup(M,NEW,B_IN)
PLAIN=M.building
def building(i):
 if i in DONE:
  o=[r for r in pickle.load(open(BASE[i],'rb'))if r[1]!='grove'and len(r[2])]if i in BASE else[]
  return M.bins(offroad(o)),(0,0,0,0)
 return PLAIN(i)
def offroad(o):
 """Fences, posts and furniture never stand on a highway or a ramp."""
 q=[]
 for k,s,t in o:
  if k not in('city','distant'):
   c=np.asarray(t)[:,:,:3];b=(c.min(1)+c.max(1))/2;hit=M.sh.contains_xy(M.OUTOF2,b[:,0],-b[:,2])
   if hit.any():t=np.asarray(t)[~hit]
   if not len(t):continue
  c=np.asarray(t)[:,:,:3];b=(c.min(1)+c.max(1))/2;small=(c.max(1)-c.min(1)).max(1)<(3 if k in('city','distant')else 12)
  for x,y in((1327.5,2045.5),(3543.3,-3810.7),(3568.9,-3823.7)):small2=small&(np.hypot(b[:,0]-x,-b[:,2]-y)<4.5);t=np.asarray(t)[~small2];b=b[~small2];small=small[~small2] # odd bits on the edge of a road
  if len(t):q.append((k,s,t))
 return q
def bare(d):return{k:v for k,v in d.items()if k[0]not in('city','distant')}
if REG['exchange']['pieces'][0]in BASE:F1=M.first;M.first=lambda:(lambda r:(bare(r[0]),r[1]))(F1())
if REG['central']['pieces'][0]in BASE:F2=M.hill;M.hill=lambda n:(lambda r:(bare(r[0]),r[1]))(F2(n))
M.building=building;TASK=M.task
def task(j):
 TR.clear();r=TASK(j)
 if TR and not os.environ.get('ONLY'):np.save(H_+'trees/'+'_'.join(map(str,j)).replace(' ','-'),np.array(TR,float))
 return r
M.task=task
if os.environ.get('ONLY'): # a quick copy for one region: the ground and plain boxes of far places are left out
 r_=os.environ['ONLY'];own=set(REG[r_]['pieces'])|{-1};B_=[T_['pieces'][i]['b'].bounds for i in REG[r_]['pieces']]+([M.E.P.bounds]if r_=='exchange'else[])+([p.bounds for p in M.QP.values()]if r_=='central'else[]);ALLT=M.task
 def task(j):
  if j[0]=='building'and j[1]not in own and not any(T_['pieces'][j[1]]['b'].bounds[0]<b[2]+250 and T_['pieces'][j[1]]['b'].bounds[2]>b[0]-250 and T_['pieces'][j[1]]['b'].bounds[1]<b[3]+250 and T_['pieces'][j[1]]['b'].bounds[3]>b[1]-250 for b in B_)and j[1]not in{REG[q]['pieces'][0]for q in REG}:return{},(0,0,0,0)
  if j[0]=='gr'and not any(j[1]<b[2]+700 and j[1]+M.Q>b[0]-700 and j[2]<b[3]+700 and j[2]+M.Q>b[1]-700 for b in B_):return{},None
  return ALLT(j)
 M.task=task
if __name__=='__main__':
 os.makedirs(H_+'trees',exist_ok=True);o_=os.environ.get('OUT',H_).rstrip('/');os.makedirs(o_,exist_ok=True)
 if o_==H_.rstrip('/'):
  for f in glob.glob(H_+'trees/*.npy'):os.remove(f)
 M.main(o_)
