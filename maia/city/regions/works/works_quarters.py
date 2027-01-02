"""The seven quarters: which piece of town is which, and the rules that make each one look like itself."""
import rules as RU,uses as U
from streets import PAINT
T=RU.T
OF={}
for k,ids in dict(wmill=(178,179,182,190,207,208,209,210),wcopper=(186,187,205,176),wtank=(213,214,217,222),wkiln=(34,39,41,46,47,48),wloft=(35,37,38,43,44,45),wquay=(31,33,65),whill=(60,),wsail=(193,)).items():
 for i in ids:OF[i]=k
W_=dict(things=RU.WORK,hedge=0.,taxis=.0)
NEW=dict(
 # West Mill: deep red and plum brick, saw-tooth after saw-tooth
 wmill={**RU.RULES['mill'],'fams':'mill:8 walk:2 shed:.5:big arch:.8:big','tints':dict(mill='8c4438 7a3a30 9a5444 6b3a34 a5563e 84504a'.split(),walk='8c4438 9a5444 7d4a3f b9764e'.split(),shed='2f5148 7a3a30 3a4a52'.split(),arch='8a5a48 9a6a54'.split()),'roofs':'saw:7:big flat:3 gable:1.6:lo terrace:1','slate':'3f464c 4d5358 5a4440 4c6f66'.split(),'rooftints':['6fa090','3f464c'],'escape':.4,'tank':.6,'wallsign':.4,'blade':.4,'trees':.55,'wires_in':('wmill',),'climber':.14},
 # Copper Row: near-black brown brick under green copper
 wcopper={**RU.RULES['works'],'fams':'mill:5 shed:4:big walk:2','tints':dict(mill='5d4038 6b473c 4f3a34 7a5240 463c3a'.split(),walk='6b473c 84604c 5d4038 9a7a5c'.split(),shed='5f9482 3f5a50 74a894 4a3a34 8a5a3c'.split()),'roofs':'gable:4:lo saw:4:big flat:2 lean:1:lo','slate':'6fa090 5f9482 7fb09e 4f7f70'.split(),'rooftints':['6fa090','8a5a3c'],'wires_in':('wcopper',),'trees':.3,'species':[T['birch'],T['pine']],'parked':.45},
 # Tank Ground: rust, yellow and silver sheds on gravel
 wtank={**RU.RULES['works'],'fams':'shed:8 mill:1','tints':dict(shed='b0593c d8a02c bcc8c4 8a5a3c c9b98c 7d8f95'.split(),mill='96664f 8a7a6a'.split()),'roofs':'lean:3:lo gable:3:lo saw:1:big flat:3','slate':'bcc8c4 b0593c 9aa7a6 8a5a3c'.split(),'rooftints':['b0593c','c9b98c'],'wires_in':('wtank',),'trees':.15,'species':[T['pine']],'vans':.5,'fences':'chain:8'},
 # Kiln Yards: cream and ochre brick, clay-red roofs
 wkiln={**RU.RULES['works'],'fams':'mill:5 shed:4:big walk:2 arch:.7:big','tints':dict(mill='d2b48c c9a070 dcc8a0 b9764e c8ab84'.split(),walk='d2b48c e0cfae c9a070 a5563e'.split(),shed='c98a4b b0593c d8c4a0 a5724e'.split(),arch='d8c4a0 c9a070'.split()),'roofs':'saw:5:big gable:3:lo flat:3','slate':'a0523a b0593c 8a4638 b9764e'.split(),'rooftints':['a0523a','c9a070'],'wires_in':('wkiln',),'trees':.35,'species':[T['birch'],T['small']],'fences':'wall_brick:5 chain:3'},
 # The Lofts: mills gone pale, washed white and grey, with roof terraces
 wloft={**RU.RULES['mill'],'fams':'mill:6 walk:2 rend:1.5 grid:1:hi','tints':dict(mill='d6cdbc b8b2a6 e4ddcc a89a88 8f9694 c8a896'.split(),walk='cfc4b0 b5a594 9c8f84'.split(),rend='e8e0cc c9d4cc d8cbb8'.split(),grid='c4c8c4 8f9694'.split()),'roofs':'terrace:4 garden:2.5 flat:3 saw:3:big','slate':'6a6e70 4d5358 8fa39a'.split(),'rooftints':['8fa39a','6a6e70'],'balcony':.3,'boards':.7,'cafe':.95,'awning':.7,'trees':.9,'species':[T['birch'],T['plane'],T['ginkgo']],'wires':False,'wires_in':(),'things':RU.THINGS,'lamp':['lampModern','lampLane']},
 # Lime Wharf: blue, white and sea-green sheds
 wquay={**RU.RULES['wharf'],'fams':'shed:8:big mill:1.5 clap:1.5:lo','tints':dict(shed='3f6f8c e0e4e0 4f9a96 27506b 9fc0c4 d6553c'.split(),mill='e4ddcc 96664f 7d8f95'.split(),clap='e8ece8 7fb0b4 3f6f8c d6d2c4'.split()),'roofs':'gable:5:lo saw:2:big flat:3','slate':'e0e4e0 7d98a4 4f7f8c 9fb0b4'.split(),'rooftints':['d6553c','4f9a96'],'trees':.15,'species':[T['pine']],'wallsign':.6,'fences':'chain:7 board_fence:2'},
 # Scales Hill: workers' brick terraces climbing the slope
 whill={**RU.RULES['south'],'fams':'walk:6 rend:2 clap:1.5:lo mill:.6','tints':dict(walk='a5563e 8c4438 b9764e 7d4a3f c9a070'.split(),rend='d8a08a e0cfae c9b98c b5c4b4'.split(),clap='7fa39a c98a6b d8cdb0'.split()),'roofs':'gable:6:lo flat:3 terrace:1','chimney':.9,'slate':'8a4638 6b4a42 54575a'.split(),'rooftints':['8a4638','54575a'],'wires_in':('whill',)},
 # Sail Lofts: long pale boarded lofts by the big river
 wsail={**RU.RULES['mill'],'fams':'clap:6:lo mill:3 rend:2','tints':dict(clap='e8ece8 d8cdb0 9fb8bc c4d0c4 e0c8b4'.split(),mill='d6cdbc c8a896 a89a88'.split(),rend='e8e0cc d8cbb8'.split()),'roofs':'gable:5:lo saw:2:big flat:2 terrace:1','slate':'54686e 3f464c 7d98a4'.split(),'rooftints':['54686e','8a4638'],'trees':.7,'species':[T['birch'],T['oak']],'wires_in':('wsail',)})
MIX=dict(
 wmill=dict(s='workshop:4 flats:3 office:1',m='workshop:5 flats:2 office:2',l='workshop:5 warehouse:2 office:2',shop=(.6,.2,.65),street='work'),
 wcopper=dict(s='workshop:3 flats:4',m='workshop:6 warehouse:2',l='workshop:5 warehouse:4',shop=(.35,.1,.4),street='work'),
 wtank=dict(s='workshop:5 office:1',m='workshop:3 warehouse:5',l='warehouse:7',shop=(.1,.02,.1),street='work'),
 wkiln=dict(s='workshop:5 office:1',m='workshop:5 warehouse:3',l='warehouse:5 workshop:3',shop=(.25,.05,.3),street='work'),
 wloft=dict(s='flats:5 workshop:2 office:1',m='flats:5 office:3 workshop:2',l='flats:4 office:4 market:.3',shop=(.85,.4,.9),street='busy'),
 wquay=dict(s='workshop:4 office:1',m='warehouse:5 workshop:3',l='warehouse:7',shop=(.15,.04,.15),street='work'),
 whill={**U.MIX['south']},wsail=dict(s='workshop:3 flats:4',m='flats:4 workshop:4',l='workshop:5 office:2',shop=(.4,.12,.5),street='work'))
def setup(R):
 """Give pieces and buildings their quarter. Returns what undo() needs before saving."""
 RU.RULES.update(NEW);U.MIX.update(MIX);old={}
 for i,t in R.pieces.items():
  k=OF.get(i)
  if k:old[i]=t['st'];t['st']=k
 for b in R.buildings:
  k=OF.get(b['piece']);b['z0']=b['z']
  if k and(b['z']in('mill','works','wharf')or k=='whill'or k=='wcopper'and b['z']=='south'):b['z']=k
 for q in R.lots:q['st']=R.pieces[q['piece']]['st']
 return old
def undo(R,old):
 """The town file must keep the old names of the districts: the rest of the build knows only those."""
 for i,st in old.items():R.pieces[i]['st']=st
 q=[b['z']for b in R.buildings]
 for b in R.buildings:b['z']=b.get('z0')or old.get(b['piece'],'works')
 return q
