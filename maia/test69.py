"""Re-read the public drawing. Test repeated boxes independently of pitch."""
from coverage69 import *
def check2():
 data=json.loads(gzip.decompress(Path('maia/crossings-69.json.gz').read_bytes()))
 old=json.loads(gzip.decompress((cache/'B69-first.gz').read_bytes()))
 def read(d):return {k:[sh.geometry.shape(a) for a in v]for k,v in d['network'].items()}
 A=read(old);Z=read(data)
 a,b=chain(A),chain(Z)
 def ok(t):
  # Two short block groups on either side of a break are acceptable.
  # No unbroken line of 16 boxes. At least half the old exposure removed.
  return t['longest']<16 and t['large']*2<=a['large']
 wet=sh.geometry.shape(data['water'])
 anchors=[P(-3.277,-1.904),P(-3.401,-1.817)]
 net=census.graph(surf(Z))
 j=[min(net,key=lambda k:p.distance(census.pt(k)))for p in anchors]
 clear=[round(census.pt(k).distance(wet)*1000,1)for k in j]
 ends={(round(x*1e6),round(y*1e6))for x,y,n in data['ends'] if n}
 clipped={k for k in net if net.degree(k)==1 and frame.contains(census.pt(k))}
 checks=dict(firstFailsBoxTest=not ok(a),revisedPassesBoxTest=ok(b),dryJunctions=min(clear)>100 and all(net.degree(k)>=3 and p.distance(census.pt(k))<.001 for k,p in zip(j,anchors)),exactEndRegister=ends==clipped)
 print(checks,clear)
 d=json.loads((out/'audit.json').read_text())
 d['rowTest']=dict(first=a,revision=b)
 d['westJunctionsM']=clear
 d['checks'].update(checks)
 (out/'audit.json').write_text(json.dumps(d,indent=2,default=float)+'\n')
 assert all(d['checks'].values())
if __name__=='__main__':check2()
