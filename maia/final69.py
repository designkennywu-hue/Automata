"""Second survey. Rebuild the street-derived layers from the revised network."""
from last69 import *
from plan69 import audit
def finish2():
 R,E,paths,rec,r=last()
 ends=splitroads(R,[(census.pt(k),v) for k,v in E.items()])
 assert not report(R,ends)['unassigned']
 (cache/'roads69').write_bytes(pickle.dumps((R,ends,paths,rec)))
 for k in ['farm','blocks','titles','rear']:print(k,len(r[k]),flush=True)
 r['reservation'],r['blocks'],r['titles'],r['rear']=frontages(r,R)
 r['farm'],r['tones'],r['plainCount']=farmland(r,R)
 # Return retired lease fragments at both exits to highway or woodland.
 f=r['farm'];take=sh.intersects(f,r['junctionLand'])
 f[take]=sh.difference(f[take],r['junctionLand'])
 live=sh.area(f)>.0002
 r['farm'],r['tones']=f[live],r['tones'][live]
 (cache/'land69').write_bytes(pickle.dumps(r))
 audit()
if __name__=='__main__':finish2()
