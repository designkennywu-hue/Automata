"""The Reservoir estate trial, B69 round two."""
from banks69 import *
def orchard(R,E,rec):
 book={n:g for n,c,g in rec};new=[]
 for n,h,t in [
 ('Back gardens','Reservoir east','2.045,2.781 2.114,2.766 2.108,2.683 2.055,2.627'),
 ('Hillside','Reservoir east','2.035,2.862 2.104,2.886 2.087,2.941'),
 ('Blossom spur','Blossom','1.99,2.812 1.982,2.882 2.002,2.91'),
 ('Green yard','Green','1.97,3.166 2.009,3.157 2.006,3.092'),
 ('View close','View','2.062,3.21 2.091,3.192 2.099,3.105'),
 ('Crest lower','Crest','1.759,3.165 1.733,3.139 1.723,3.076'),
 ('Crest bend','Crest','1.774,3.373 1.733,3.361 1.723,3.266'),
 ('North orchard','Crest','1.814,3.483 1.772,3.523 1.777,3.573'),
 ('Cider path','View','2.012,3.347 2.005,3.415 1.956,3.419'),
 ('Stone side','Stone','1.959,2.706 1.973,2.756'),
 ('Granary','Reservoir east','1.89,2.603 1.877,2.555 1.929,2.523'),
 ('Reed','Reservoir east','1.862,2.62 1.859,2.688 1.911,2.757'),
 ('Spring','Reservoir west','1.639,2.68 1.683,2.643 1.735,2.647'),
 ('Hazels','Reservoir west','1.616,2.66 1.603,2.757 1.649,2.799 1.729,2.812 1.77,2.887 1.759,2.954'),
 ('Hazel fork','Hazels','1.624,2.772 1.672,2.735'),
 ('Coppice','Hazels','1.741,2.824 1.713,2.873 1.726,2.942'),
 ('Hazel lane','Hazels','1.679,2.81 1.665,2.882 1.687,2.974'),
 ('Cottage','Reservoir west','1.472,2.171 1.401,2.062 1.434,1.992 1.495,1.959 1.512,2.027'),
 ('Hill path','Hollow','1.675,2.003 1.678,1.924 1.617,1.878'),
 ('Billet','Reservoir west','1.478,2.32 1.459,2.362 1.483,2.412'),
 ('Sweet','Reservoir west','1.474,2.176 1.455,2.129 1.396,2.167'),
 ('Gatehouse','Reservoir west','1.549,2.149 1.543,2.062 1.498,2.012'),
 ('Court row','Reservoir west','1.521,2.403 1.602,2.387 1.627,2.43'),
 ('Beeches','Lower orchards','1.846,2.39 1.889,2.419 1.879,2.479'),
 ('Pears','Lower orchards','1.776,2.216 1.704,2.212 1.663,2.152'),
 ('Smithy','Hollow','1.715,2.002 1.72,1.942 1.775,1.93'),
 ('Stile','Hollow','1.802,2.022 1.822,2.063 1.787,2.085 1.715,2.075'),
 ('Blackthorn','Hollow','2.062,2.391 2.054,2.421 2.09,2.446'),
 ('Reed mouth','Blossom','1.925,2.827 1.896,2.816 1.885,2.847')]:
  if h not in book:continue
  a=seq(t);a[0]=pair(about(book[h],*a[0]));g=bend(a) if len(a)>2 else L(a)
  if any(g.distance(v)<.014 for c,v in surf(R) if v.hausdorff_distance(book[h])>.00002)or g.distance(water)<.01:
   print('close',n);continue
  book[n]=g;new.append(g)
  R['lane'].append(g);E[key(P(g.coords[-1]))]='orchard court';rec.append((n,'lane',g))
 return new
def trial():
 import maps69 as m
 R,E,paths,rec,r=banks();v=orchard(R,E,rec)
 print('new streets',len(v))
 for g in v:
  if g.difference(r['sub']).length>.008:
   r['es'][24]=r['es'][24].union(g.buffer(.034).difference(join([r['wood'],r['dense'],water,freeway])))
 r['sub']=sealed(join(r['es']));r['built']=sealed(join([r['dense'],r['sub'],r['rural']]))
 m.r,m.R=r,R
 s=header(2190,'B69    /    SECOND SURVEY','Reservoir     /     Inside the loops','Trial before the other suburbs. Both views are 2 km wide. Green dots on the left mark new courts. No new street opens directly onto the hill road.')
 f=Frame(54,218,1022,1022,1.696,2.728,2);b=Frame(1114,218,1022,1022,0,0,2)
 s+=f.border(m.land(f)+m.transit69(f,R)+''.join(circle(*f.pos(*g.coords[-1]),5,pine)for g in v))+m.ruler69(f)+b.border(m.real(b,m.OS['Elk Grove']))+m.ruler69(b)
 s+=label(54,1291,'Maia    /    Return streets in the orchard',26,ink,1)+label(1114,1291,'Elk Grove    /    Camden and White Peacock',26,ink,1)
 render(out/'trial.png',2190,1406,s+credit(2190,1406,'Street lines only. Plot divisions follow the trial.'))
 (cache/'orchard69').write_bytes(pickle.dumps((R,E,paths,rec,r)))
def reservoir():return pickle.loads((cache/'orchard69').read_bytes())
if __name__=='__main__':trial()

