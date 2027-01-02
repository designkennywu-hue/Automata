from hill64 import *
import spurs63 as s,water63 as w
from horizons64 import horizons
from inspect import getsource
def sheet():
 a=np.load(home/'levels-64.npz')['metres'];p=init()
 def draw(mod,fn):
  def put(n,W,H,x,note):
   finish(n,W,H,x.replace('63    /','64    /').replace('A lower river plain opens beyond the gorge at Old Town.','A single cliff south of Old Town faces the fields.').replace('gorge at Old Town','single cliff at Old Town'),note,out)
  mod.a=a;mod.finish=put;fn()
 draw(s,s.topo);draw(w,w.waterMap);horizons(p,a[0])
 print([(round(r['depth'],1))for r in json.load(open(out/'gullies.json'))['swales']])
if __name__=='__main__':sheet()
