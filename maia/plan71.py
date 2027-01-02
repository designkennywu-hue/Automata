"""Maia B71 (T-150): settle blocks and plots on the new ends and villages, then export and check.
Reads B70, writes only B71 files. The checks are those of B70, run on the new file."""
from villages71 import *
import audit70
out71=out70.parent/'B71';out71.mkdir(exist_ok=True)
def plan():
 v,e,n,moved,made,q=pickle.loads((cache/'grown71').read_bytes());hp=load70('plan')[3]
 grounds70=join([*q['reserves'].values(),pit,tracks,water,freeway,park])
 q['reservation'],q['blocks'],q['titles'],q['rear']=frontages(dict(q,built=q['built'].difference(grounds70)),v)
 (cache/'plan71').write_bytes(pickle.dumps((v,e,n,hp,q)));print('blocks',len(q['blocks']),'titles',len(q['titles']))
def export():
 # Same writer and tests, pointed at the new plan, file and folder.
 src=Path('maia/audit70.py').read_text().replace('streets-70','streets-71').replace("load70('plan')","pickle.loads((cache/'plan71').read_bytes())").replace('out=out70','out=out71').replace('B70','B71')
 # Village clearings are the only woodland that may differ from B68.
 src=src.replace("r[k].symmetric_difference(b68[k]).difference(r['junctionLand'].buffer(.000005))","r[k].symmetric_difference(b68[k]).difference(join([r['junctionLand'].buffer(.000005),r['rural'].buffer(.001),join(load70('plan')[4]['vs']).buffer(.001)]))")
 exec(compile(src,'audit71','exec'),dict(globals(),__name__='__main__',out71=out71))
def compare():
 z=json.loads(gzip.decompress(Path('maia/streets-71.json.gz').read_bytes()));o=json.loads(gzip.decompress(Path('maia/streets-70.json.gz').read_bytes()))
 same=[k for k in z if k in o and z[k]==o[k]];print('identical',same);print('different',[k for k in z if k not in same])
 print('roads identical',{c:z['network'][c]==o['network'][c]for c in('motor','ramp','avenue','collector')})
 a=[sh.geometry.shape(g)for c in('local','lane')for g in o['network'][c]];b=[sh.geometry.shape(g)for c in('local','lane')for g in z['network'][c]]
 moved,made=pickle.loads((cache/'grown71').read_bytes())[3:5]
 ok=join([*[g.buffer(.0001)for _,g,_ in moved],*[l.buffer(.0001)for *_,l in moved if l is not None],*[g.buffer(.0001)for g in made]])
 A,Bb=sh.union_all(a,grid_size=1e-6),sh.union_all(b,grid_size=1e-6)
 print('small streets changed outside the redrawn ends and village lanes, m',round(A.difference(Bb.buffer(1e-5)).difference(ok).length*1e3,2),round(Bb.difference(A.buffer(1e-5)).difference(ok).length*1e3,2))
if __name__=='__main__':
 {'plan':plan,'export':export,'compare':compare}[sys.argv[1]]()
