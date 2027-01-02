"""Check every separation from the actual floor and soffit triangles."""
import streets73 as s,pack73 as pack,blocks as b,region73 as r
from checkroads73 import Probe,road,rail
from streets73 import np,sh,shape,Counter,Point,json,defaultdict
def clear(m):
 deck=['motor'+str(i)if i<4 else 'ramp'+str(i)for i in range(52)]
 tracks=['rail52','rail53','rail54']
 ground=Probe(m,road+['parking','green'])
 river=Probe(m,['water'])
 bridgeLow=Probe(m,['underbridge'],True)
 train=Probe(m,tracks);railLow=Probe(m,['under'+k for k in tracks],True)
 crown=Probe(m,deck)
 soffit=Probe(m,['under'+k for k in deck],True)
 answer=[]
 def y(P,p,h):
  return float(P.query(np.array([p]),np.array([h]))[0])
 for a in s.cross:
  p=np.array(a['xy'])*1.15;h=a['rail'];lo=a['gallery']if a['role']=='foot'else b.level(p,1)[0]
  z=y(railLow,p,h-1.8);g=y(ground,p,lo)
  answer.append(dict(kind='rail-'+a['role'],id=a['id'],axis=a['street'],xy=p.tolist(),floor=g,soffit=z,clearM=z-g,required=3.3 if a['role']=='foot'else 5.))
 for i,j,x,n,k,h,low,need,delta in s.events:
  if k in ('signal','merge','terminal'):continue
  p=np.array([x,n])*1.15
  other=dict(street=ground,rail=train,stack=crown,water=river)[k]
  top=y(crown,p,h);below=y(other,p,low)
  z=y(soffit,p,top-1.2)if h>low else y(soffit if k=='stack'else railLow,p,below-1.5)
  g=min(top,below)
  answer.append(dict(kind=k,id=i,axis=j,xy=p.tolist(),floor=g,soffit=z,clearM=z-g,required=0 if k=='water'else 5.,gap=abs(top-below),planned=need))
 for i,axis in enumerate([*b.streets,*s.rail]):
  if not s.wet.intersects(axis):continue
  for part in sh.get_parts(axis.intersection(s.wet)):
   if part.length<1e-6:continue
   q=sh.get_coordinates(sh.line_interpolate_point(part,np.linspace(.001,.999,max(3,int(np.ceil(part.length*1000)))),normalized=True))
   h=river.query(q,b.level(q,3))
   if i<len(b.streets):
    u=bridgeLow.query(q,b.level(q,1)-1.12)
    kind='road-river'
   else:u=railLow.query(q,rail(i-len(b.streets),q)-1.8);kind='rail-river'
   d=u-h;w=np.argmin(d)
   answer.append(dict(kind=kind,id=i,xy=q[w].tolist(),floor=h[w],soffit=u[w],clearM=d[w],required=0))
 result=defaultdict(list)
 for row in answer:result[row['kind']].append(row['clearM'])
 fail=[a for a in answer if not np.isfinite(a['clearM'])or a['clearM']<a['required'] or a.get('gap',0)<a.get('planned',0)]
 print({k:(len(a),round(float(np.nanmin(a)),4))for k,a in result.items()})
 print('short',len(fail),[(a['kind'],a['id'],round(float(a['clearM']),2),round(a.get('gap',0)-a.get('planned',0),2))for a in fail[:26]])
 return dict(crossings=answer,fail=fail)
if __name__=='__main__':
 import fit73 as f
 s.read();f.read()
 m,stats=pack.load(b.here/'world.bin.gz');result=clear(m)
 (r.out/'clearances.json').write_text(json.dumps(result,indent=2).replace('NaN','null'))
