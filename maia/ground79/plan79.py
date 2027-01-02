"""plan-77 + the approved ground (ground-79) = plan-79. Streets, footprints, water, rail: untouched."""
import json,gzip,io,base64,hashlib,numpy as np,shapely as sh
from shapely.geometry import shape
from scipy.ndimage import map_coordinates as mc
raw=open('maia/plan-77.json.gz','rb').read();p=json.loads(gzip.decompress(raw));g=np.load('maia/ground-79.npz');M=g['metres'];d=g['delta'].astype(float)
old=np.load(io.BytesIO(base64.b64decode(p['levelGrid']['b64npz'])))['metres'];assert abs(old-np.load('maia/levels-64b.npz')['metres']).max()<1e-4
assert (M[2]==old[2]).all()and(M[3]==old[3]).all()   # rail and water surfaces
at=lambda q,G=d:float(mc(G,[[(q[1]+8.05)/.023],[(q[0]+8.05)/.023]],order=1,mode='nearest')[0])
SB={}
for s in p['shells']+p['special65']:
 o_=s['base'];s['base']=round(o_+at(s['door']),3)
 if 'name'in s:SB[s['name']]=(s['base']-o_,s['base'])
n=0
def views(l):
 global n
 for v in l:v['eye']=round(v['eye']+at(v['start']),3);t=next((k for k in SB if k.lower()==str(v.get('landmark')or v.get('target')or v.get('name')or'').split(' from ')[0].lower()),None);a_=at(v['end']);b_=SB[t][0]if t else a_;print('  view',v.get('name'),'|',t,'| at end %.2f, building %.2f'%(a_,b_));v['top']=round(v['top']+b_,3);n+=1
views(p['views66']);views(p['lookouts66'])
cat=p['anchors'];A=cat if isinstance(cat,list)else list(cat.values())
print('anchor keys',[k for k in A[0]])
for a in A:
 q=a.get('door')or a.get('xy')or a.get('at')or a.get('position')or(a.get('point')if not isinstance(a.get('point'),dict)else a['point']['coordinates'])
 if q is None and a.get('geometry'):q=shape(a['geometry']).centroid.coords[0]
 if q is None:print('NO POSITION',a.get('name'),{k:str(v)[:60]for k,v in a.items()});continue
 a['base']=SB[a['name']][1]if a['name']in SB else round(a['base']+at(q),3)
b=io.BytesIO();np.savez_compressed(b,metres=M);p['levelGrid']['b64npz']=base64.b64encode(b.getvalue()).decode()
p['source77']=hashlib.sha256(raw).hexdigest();p['ground79']=dict(note='Approved for a 3D trial by Kenny, 31 December 2026',stale=['contours','checks77','load67 floor/top','player66 route grades','anchors eye'])
with gzip.GzipFile('maia/plan-79.json.gz','wb',mtime=0,compresslevel=5)as f:f.write(json.dumps(p,separators=(',',':')).encode())
q=json.load(gzip.open('maia/plan-79.json.gz'));o=json.loads(gzip.decompress(raw))
print('views',n,'same network',q['network']==o['network'],'rail',q['rail']==o['rail'],'water',q['water']==o['water'],'footprints',all(a['geometry']==b['geometry']and a['height']==b['height']for a,b in zip(q['shells']+q['special65'],o['shells']+o['special65'])))
fo=[];N=M[0].astype(float)
for s in q['special65']:
 c=sh.get_coordinates(shape(s['geometry']));h=[at(x,N)for x in c];fo.append((s['base']-min(h),max(h)-s['base'],s.get('id',len(fo)),s.get('name')or s.get('use')or s.get('type')))
print('special buildings',len(fo),'most footing showing',sorted(fo,key=lambda x:-x[0])[:3],'most buried',sorted(fo,key=lambda x:-x[1])[:3])
for c in q['centres']:
 if c['name']in('Exchange','High Court','Lantern Market'):print(c['name'],c['focus'])
fr=sh.box(.2,-1.25,2.9,2.1);F=[shape(s['geometry'])for s in q['shells']+q['special65']];print('in frame',sum(f.intersects(fr)for f in F),'fort',q['fort'],'anchors in frame',[(a.get('name'),a['base'])for a in A][:12])
