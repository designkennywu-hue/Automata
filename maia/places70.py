"""B70. Read the local registered OSM extracts using the B69 street hierarchy."""
from check70 import *
from survey import windows
places=windows()
for n,k,x,y,*t in census.places:places[n]=(n,x,y,'')
# Place, street-making decision, intended visible difference
refs=[
('S1','Bank frontages and former dock plots','Long tower faces open to a curved exchange forecourt'),
('S4','Close lanes at the bridge','Preserve the toll road fan and narrow cross passages'),
('D1','Castle approach and market lanes','Follow the saddle around the fort hill'),
('I3','Long yards by the canal','Run a mill lane around the old loading reach'),
('J3','Small workshops on long plots','Give the mill side a through lane along the yard backs'),
('J4','Residential bends behind the main road','Keep the cattle green and paths to the orchard'),
('S2','Short cross streets behind larger holdings','Step uphill between school and hospital'),
('T3','Mixed shops and service plots','One fork along the mill leat with no overlapping return'),
('I4','Large delivery yards along a canal','Set the quay gates far apart and keep the warehouse blocks deep'),
('Shibuya','Rail cut between fine and coarse blocks','Keep the station street layout from the trial'),
('D3','Railway and industrial yards','Give workshop frontages deeper blocks along the tracks'),
('T7','Market streets between bigger streets','Bend the loading street around the weigh yard'),
('J2','Broken street lines at a hillside rail cut','Terraces across an inclined approach'),
('Concord','Oblique transition at rail','Turn courts with the branch line above the pit'),
('D2','Long terraces along a railway','Keep the curved racecourse frontage'),
('Beitun','Avenue and side streets around large grounds','Two entries around practice land and growing beds'),
('D4','Open land and varied housing blocks','Leave whole delivery blocks near the freight gate'),
('Nantun','A small residential pocket in a larger block','Loop around the court and kitchen garden'),
('T2','Compact shops behind a school frontage','Hold an enclosed book court at the printers'),
('T4','Side streets along a rail approach','Run terraces up to a tram court and an estate green')]
def study():
 real={};stats={}
 for k in sorted(set((ref[0]if len(ref)==2 else next(q[1] for q in census.places if q[0]==ref))for ref,*_ in refs)):
  atlas=census.Atlas(k)
  for ref,_,_ in refs:
   code=ref[0] if len(ref)==2 else next(q[1] for q in census.places if q[0]==ref)
   if code!=k:continue
   n,x,y,_=places[ref];a,b=census.xy(k,x,y);box0=census.rect(a,b,1040)
   v=real[ref]=defaultdict(list)
   for layer in ['main','street','path','water','green','field','site','flow','rail']:
    if not (cache/(k+'-'+layer+'.pkl')).exists():continue
    _,tags,gg=atlas.read(layer,box0,True)
    for t,h in zip(tags,sh.transform(gg,lambda p:(p-[a,b])/1000)):
     c=census.size(t) if layer in ('main','street','path')else layer
     if c:v[c].extend(sh.get_parts(h))
   q=census.sample(v,radius=.5,osm=True)
   lines=sh.get_parts(sh.union_all([h for c,h in surf(v)],grid_size=1e-6))
   faces=sh.get_parts(sh.polygonize(lines));sel=faces[sh.contains(B(-.5,-.5,.5,.5),faces)&(sh.area(faces)>=.0005)]
   sides=[np.linalg.norm(np.diff(sh.get_coordinates(h.minimum_rotated_rectangle),axis=0)[:2],axis=1)for h in sel]
   q['aspect']=census.quantile([max(s)/min(s)for s in sides]);q['name']=n;q['lonlat']=[x,y]
   stats[ref]=q
   print(ref,n,q['blocks'],q['blockM2'],q['aspect'][1],q['endPct'],q['total'],flush=True)
  del atlas
 (cache/'references70').write_bytes(pickle.dumps(real))
 (out70/'sources.json').write_text(json.dumps(stats,indent=2)+'\n')
def samples70():return pickle.loads((cache/'references70').read_bytes())
if __name__=='__main__':study()
