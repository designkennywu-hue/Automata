"""Follow connected mapped streets. Study axis only. Ignore one-ways, access, schedules."""
from relief import *
from scipy.sparse.csgraph import dijkstra,connected_components
from scipy.sparse import csr_matrix
from scipy.spatial import cKDTree
via={'D':[(11.023,49.33),(10.82,49.18),(10.753,49.114),(10.599,48.951)],'T':[(120.706111,24.117129),(120.697904,24.013107),(120.845,24.018)],'J':[],'I':[(8.915,45.398)],'S':[]}
def route(a):
 k=a.k
 if k=='S':return
 ids,t,g=(np.concatenate([a.load(n)[i] for n in ['main','street']]) for i in range(3))
 hw=np.array([r['highway'].split('_')[0] for r in t])
 weigh=np.array([dict(motorway=1.8,trunk=1.05,primary=1,secondary=1.1,tertiary=1.25,pedestrian=1.6).get(h,1.55)for h in hw])
 p,ind=sh.get_coordinates(g,return_index=True)
 valid=ind[:-1]==ind[1:]
 p,inv=np.unique(np.round(p,3),axis=0,return_inverse=True);inv=inv.ravel()
 u=inv[:-1][valid];v=inv[1:][valid]
 d=np.linalg.norm(p[u]-p[v],axis=1)
 net=csr_matrix((d*weigh[ind[:-1][valid]],(u,v)),shape=(len(p),len(p)))
 n,lab=connected_components(net,directed=False);idx=np.nonzero(lab==np.bincount(lab).argmax())[0]
 tree=cKDTree(p[idx]);pts=[s[1:] for s in samples[k]]
 anchors=[pts[i] for i in {'J':[0,1,2,3,4,5],'I':[0,1,2,3,4,5],'D':[0,1,2,3,4],'T':[0,1,3,2]}[k]]+via[k]+[pts[-1]]
 # Via stations are allowed to lie off-axis. Anchor on the through junction instead of a side-street spur.
 through={'J':{1:(139.744649,35.702539),2:(139.71186,35.750073),5:(139.569824,35.859084)},
 'T':{2:(120.705028,24.207129)},'I':{3:(9.112208,45.431234),5:(8.933971,45.399690)},
 'D':{1:(11.067858,49.441111),2:(11.047526,49.433634),3:(11.035079,49.403990),4:(11.022943,49.376559),6:(10.824950,49.180878),7:(10.753317,49.115677),8:(10.599792,48.949564)}}
 for j,v in through[k].items():anchors[j]=v
 dist,ns=tree.query([xy(k,*pt) for pt in anchors])
 ns=idx[ns]
 path=[ns[0]];legs=[]
 for src,dst in zip(ns,ns[1:]):
  _,prev=dijkstra(net,directed=False,indices=src,return_predecessors=True)
  x=dst;l=[]
  while x!=src:
   assert x>=0
   l.append(x);x=prev[x]
  path+=l[::-1];legs.append(len(path)-1)
 l=sh.LineString(p[path]);s=np.linspace(0,l.length,640)
 h=elev(k,*sh.get_coordinates(sh.line_interpolate_point(l,s)).T)
 out=dict(line=sh.to_geojson(l),km=l.length/1000,straight_km=np.linalg.norm(p[ns[0]]-p[ns[-1]])/1000,snaps=dist.tolist(),anchors=anchors,elevations=h.round().astype(int).tolist(),via_km=[l.project(sh.Point(p[path[j]]))/1000 for j in legs])
 print(k,out['km'],out['straight_km'],dist,flush=True)
 (cache/(k+'.trace')).write_text(json.dumps(out))
if __name__=='__main__':
 for k in sys.argv[1:] or 'DTIJ':
  while not (cache/(k+'.ok')).exists():time.sleep(4)
  route(Atlas(k))
