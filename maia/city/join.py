"""Joins the near detail of all regions into 128 m tiles.  sh maia/preview80/run.sh maia/city/join.py [only these regions]"""
import sys,os,pickle,json,gzip,struct,glob,numpy as np
from concurrent.futures import ThreadPoolExecutor
H='maia/city/';OUT=os.environ.get('OUT',H);Q=128;K=json.load(open(H+'kit/kit.json'));ID={n:p.get('id',i)for i,(n,p)in enumerate(K['pieces'].items())}
regs=sys.argv[1:]or[os.path.basename(os.path.dirname(f))for f in sorted(glob.glob(H+'regions/*/near.npz'))];P=[];T=[]
for r in regs:
 d=np.load(H+'regions/'+r+'/near.npz');n=d['names'];p=d['put'];gone=[x for x in n if x not in ID]
 if gone:print(r,'unknown pieces',gone)
 i=np.array([ID.get(x,-1)for x in n],float)
 if len(p):p=p.copy();p[:,0]=i[p[:,0].astype(int)];P.append(p[p[:,0]>=0])
 t=d['tris'];mm=np.array([{m['name']:j for j,m in enumerate(K['materials'])}.get(str(x),0)for x in d['materials']])if'materials'in d else np.arange(999)
 if len(t):
  c=d['tint'];c5=((c>>19)&31)<<11|((c>>10)&63)<<5|((c>>3)&31);code=mm[d['mat']]+256*c5;o=np.concatenate([t,np.repeat(code[:,None,None],3,1)],2);T.append(o)
# trees the map already had, where no region has brought its own: one or two kinds to a street or yard, not a mix everywhere
MIX=dict(exch=['treeGinkgo','treeOak'],quay=['treeOak','treeBirch'],hotel=['treeCherryGreen','treeGinkgo','treeMapleSmall'],old=['treeCherryGreen','treeMapleSmall','treeOlive'],south=['treeGinkgo','treeCherryGreen','treeCrape'],garden=['treeOak','treeCherry','treeMapleSmall'],estate=['treeOak','treeBirch','pine'],mill=['treeBirch','treeOak'],works=['treeBirch','pine'],wharf=['treeBirch','treeOak'],sub=['treeOak','treeCrape','treeOlive','treeCherry','conifer'],village=['treeOak','pine','treeOlive'])
if not sys.argv[1:]and glob.glob(H+'trees/*.npy'):
 TP=pickle.load(open('maia/lots/town.pkl','rb'))['pieces'];KN=sorted(ID);HT={n:p['box'][4]for n,p in K['pieces'].items()};import shapely as sh
 PT=sh.STRtree([q['b']for q in TP]);assert len(K['materials'])<=256,'too many surfaces'
 NO=sh.STRtree([g for r in regs if os.path.exists(H+'regions/'+r+'/clear.pkl')for g in pickle.load(open(H+'regions/'+r+'/clear.pkl','rb'))])
 for f in glob.glob(H+'trees/*.npy'):
  b=os.path.basename(f)[:-4].split('_');st0=TP[int(b[1])]['st']if b[0]=='building'and int(b[1])>=0 else None
  A=np.load(f).reshape(-1,4);A=A[[not len(NO.query(sh.Point(x,y),predicate='intersects'))for x,y in A[:,:2]]]
  ST=[st0]*len(A)if st0 else[TP[i]['st']for i in PT.nearest(sh.points(A[:,:2]))]if len(A)else[] # trees along wide roads take after the quarter beside them
  for(x,y,r,z),st in zip(A,ST):
   R=np.random.default_rng(int(abs(x)*13+abs(y)*7919));q=MIX[st];g=np.random.default_rng(int((x//70)*7919+(y//70)*104729)%2**31);w=q[int(g.integers(len(q)))]
   c=[n for n in KN if n.startswith(w)and n[len(w):].isdigit()or n==w]
   if not c:continue
   n=c[int(R.integers(len(c)))];s=np.clip(r*3.4/HT[n],.55,1.3);P.append(np.array([[ID[n],x,z-.05,-y,R.uniform(0,6.28),s*R.uniform(.9,1.1),s*R.uniform(.9,1.12),s*R.uniform(.9,1.1),0xffffff,R.integers(4096)]]))
P=np.concatenate(P)if P else np.zeros((0,10));T=np.concatenate(T)if T else np.zeros((0,3,9))
# nothing stands on a highway or a ramp; lane paint is made of special shapes and stays
import shapely as sh
L_=pickle.load(open('maia/whole/land.pkl','rb'));RP=sh.union_all([sh.LineString(q).buffer(6.3)for q,_,_ in L_['ramps']]+[r['g'].buffer(13.3)for r in L_['roads']if r['kind']=='highway']);sh.prepare(RP)
if len(P):P=P[~sh.contains_xy(RP,P[:,1],-P[:,3])]
# things check-lanes.mjs found standing in a driving lane
if len(P)and os.path.exists(H+'in-lanes.json'):
 L=json.load(open(H+'in-lanes.json'));from scipy.spatial import cKDTree
 k=cKDTree(P[:,[1,3]]);out=np.zeros(len(P),bool)
 for n,x,y,h,_ in L:
  for i in k.query_ball_point([x,-y],.12):
   if int(P[i,0])==ID.get(n,-1):out[i]=True
 print('taken out of lanes',int(out.sum()));P=P[~out]
far=np.array([0]*(max(ID.values())+1));
for n,p in K['pieces'].items():far[ID[n]]=p['lods'][-1]['to']>600
isf=far[P[:,0].astype(int)]>0;F=P[isf];P=P[~isf]
kp=np.floor(P[:,1]/Q).astype(int)*10000+np.floor(-P[:,3]/Q).astype(int);c=T[:,:,:3].mean(1);kt=np.floor(c[:,0]/Q).astype(int)*10000+np.floor(-c[:,2]/Q).astype(int)
os.makedirs(OUT+'tiles',exist_ok=True)
for f in glob.glob(OUT+'tiles/*.gz'):os.remove(f)
op=np.argsort(kp,kind='stable');ot=np.argsort(kt,kind='stable');kp,P,kt,T=kp[op],P[op],kt[ot],T[ot];keys=np.union1d(kp,kt);big=[]
def one(k):
 a=P[np.searchsorted(kp,k):np.searchsorted(kp,k,'right')];t=T[np.searchsorted(kt,k):np.searchsorted(kt,k,'right')];j=(k+5000)%10000-5000;i=(k-j)//10000
 return write('%d_%d'%(i,j),a,t)
def write(name,a,t):
 r=np.zeros((len(a),10),'<u4');r[:,0]=a[:,0];r[:,1:8]=a[:,1:8].astype('<f4').view('<u4').reshape(-1,7);r[:,8]=a[:,8];r[:,9]=a[:,9]
 raw=struct.pack('<4I',len(a),len(t),0,0)+r.tobytes()+t.astype('<f4').tobytes();open(OUT+'tiles/'+name+'.bin.gz','wb').write(gzip.compress(raw,5));return name,len(a),len(t)
with ThreadPoolExecutor(12)as ex:R=list(ex.map(one,keys.tolist()))
write('far',F,T[:0]);json.dump(dict(tiles=['far']+[q[0]for q in R],names=sorted(ID,key=ID.get),materials=[m['name']for m in K['materials']]),open(OUT+'tiles/index.json','w'));print('tiles',len(R),'pieces',len(P),'trees',len(F),'special triangles',len(T),'fullest',sorted([(b,a)for a,b,_ in R])[-3:])
