"""What stands at the places where a test drive hit something."""
import gzip,struct,json,numpy as np,collections,sys,os
D='maia/'+os.environ.get('DIR','whole')+'/'
R=[r for r in json.load(open(D+'drive-report.json'))if not r.get('error')and(not r['finished']or r['hit']>1.5)]
raw=gzip.open(D+'world.bin.gz').read();n=struct.unpack_from('<I',raw)[0];H=json.loads(raw[4:4+n]);pos=(7+n)&~3
P=[]
for r in R:
 q=max(r['impacts'],key=lambda v:max(v[4],v[5]))if r['impacts']else[0,*r['position']];P.append((q[1],q[2]-.5,q[3]))
P=np.array(P);hit=[[]for _ in P]
for name,nv,ni,rg in H['meshes']:
 v=np.frombuffer(raw,'<f4',nv*6,pos).reshape(-1,6);pos+=nv*24;t=np.frombuffer(raw,'<u4',ni,pos);pos+=ni*4
 if name.startswith(('distant','rim')):continue
 b0,b1=v[:,:3].min(0)-3,v[:,:3].max(0)+3;I=[i for i,p in enumerate(P)if(p>b0).all()and(p<b1).all()]
 if not I:continue
 T=v[t][:,:3].reshape(-1,3,3);C=v[t][:,3].reshape(-1,3)[:,0];lo,hi=T.min(1),T.max(1);s=np.repeat([a for a,_ in rg],[c for _,c in rg])
 for i in I:
  p=P[i];k=(lo[:,0]<p[0]+2)&(hi[:,0]>p[0]-2)&(lo[:,2]<p[2]+2)&(hi[:,2]>p[2]-2)&(hi[:,1]>p[1]+.35)&(lo[:,1]<p[1]+2)
  for a,c in set(zip(s[k],C[k].astype(int))):hit[i].append(f'{name.split("_")[0]}:{a}:{c}')
g=collections.defaultdict(list)
for r,h,p in zip(R,hit,P):g[' '.join(sorted(set(h)))].append((r['name'],[round(float(x),1)for x in p]))
for k,v in sorted(g.items(),key=lambda q:-len(q[1])):print(len(v),k or '-',v[:3])
