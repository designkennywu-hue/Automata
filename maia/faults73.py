"""Fault injection only in memory, after loading the entire shipped map."""
import streets73 as s, fit73 as f, sweep73 as sweep,civil73 as c,pack73 as pk
from checkroads73 import Probe
from streets73 import b,r,sh,np,json,defaultdict
def support(m):
 # The signed running edges must still have a deck under both tyre tracks.
 rows=[]
 for k in range(4):
  probe=Probe(m,['motor'+str(k)])
  d=np.arange(.1,f.main[k].length-.1,.5);p=f.station(f.main[k],d);n=f.normal(f.main[k],d)
  for side in (1,-1):
   x=p+n*(np.interp(d,f.widths[k][0],f.slides[k])+side*3.295)[:,None]
   z=f.profile(k,d);y=probe.query(x*.001,z)
   miss=np.flatnonzero(~np.isfinite(y)|(abs(y-z)>.15))
   rows.append(dict(axis=k,side=side,count=len(d),unsupported=len(miss),first=None if not len(miss) else d[miss[0]]))
 return rows
def inject(m):
 # Three independent sites around the interchange. Use the original
 # alignment and profile on 48, restore the full motor 0 shoulder beside
 # 45, and put the running lanes back in the middle on motor 1.
 old=48;motor=0
 for key in list(m):
  if key.split('_')[0]in ('ramp48','underramp48','motor0','undermotor0'):del m[key]
 f.fit[old]=f.old[old];f.profiles[old]=f.gz[old];del f.widths[old]
 f.widths[motor][1:]=5.5
 f.slides[1][:]=0
 c.trim={}
 for k,name in [(old,'ramp48'),(motor,'motor0')]:
  t=c.beam(k);h=np.interp(f.project(f.fit[k],t.reshape(-1,2)*1000),*f.profiles[k])
  top=b.xyz(t,h.reshape(-1,3)).astype('f4')
  m[name+'_fault']=top
  m['under'+name+'_fault']=(top[:,::-1]-[0,.62,0]).astype('f4')
if __name__=='__main__':
 s.read();f.read();m,_=pk.load(b.here/'world.bin.gz')
 clean=support(m);print('support',sum(x['unsupported'] for x in clean),flush=True)
 inject(m);planted=support(m);hits=sweep.scan(m)
 result=dict(asBuilt=clean,changed=planted,planted=hits)
 (r.out/'faults.json').write_text(json.dumps(result,indent=2))
 print('zero slide',sum(x['unsupported']for x in planted if x['axis']==1))
 assert not any(x['unsupported']for x in clean)
 assert any(x['unsupported']for x in planted if x['axis']==1)
 assert any(x['axis']==45 and 'motor0' in x['obstacle']for x in hits['hits'])
 assert any(x['axis']==48 or 'ramp48' in x['obstacle']for x in hits['hits'])
