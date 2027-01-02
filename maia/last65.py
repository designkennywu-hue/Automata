from audit65 import *
from copy import deepcopy
def checks(p):
 z=p.z;data=z['spaces65'];graph=json.load(open(out/'adjacency.json'))
 def copies(data):
  idx={e['id']:e for e in data}
  return [(i,j)for i,e in idx.items()for j in graph[str(i)]if i<j and idx[j]['form']==e['form']]
 def homes(records):
  bad=[]
  for r in records:
   if not r['level']:continue
   g=p.fp[r['building']]
   if not any(a['name']=='Bath'for a in r['rooms']):bad.append('bath')
   for e in r['rooms']:
    if e['name']in ('Lift','Stair','Bath'):continue
    if not e.get('window'):bad.append(e['name']);continue
    v=G(e['window']);room=G(e['geometry'])
    if not g.boundary.buffer(.000002).covers(v)or not room.boundary.buffer(.000002).covers(v)or v.length<.0012:bad.append(e['name'])
  return bad
 def garden(d):
  return p.wall.covers(G(d['geometry']))and G(d['geometry']).distance(p.wall.boundary)<.006 and G(d['stairs']).distance(G(z['wallPlan']['walk']))<.0001
 print('copies',copies(data),'homes',homes(z['interiors65']),'garden',garden(z['large65'][7]))
 clone=deepcopy(data);clone[1]['form']=clone[0]['form'];flat=deepcopy(z['interiors65']);next(e for e in flat[2]['rooms']if e['name']=='Bed 2')['geometry']=flat[2]['rooms'][0]['geometry']
 old=json.load(open(cache/'first65'/'rooms.json'))[7];old['stairs']=z['large65'][7]['stairs']
 tests=dict(neighbours=not copies(data),external=not homes(z['interiors65']),parapet=garden(z['large65'][7]),copied=bool(copies(clone)),movedBed=bool(homes(flat)),formerOrchard=not garden(old))
 print(tests);write(out/'planted.json',tests)
 assert all(tests.values())
 audit(p)
def sheet():
 items=[('corners','Rows before and after'),('skyline','The four silhouettes'),('middles','Ink Court, Spindle and the wall'),('ground-1','Scales and the quay'),('ground-2','Gate orchard and works')]+[(f'bays-{j}',f'Local places {j} / 5')for j in range(1,6)]+[(f'site-{j}',f'Built edges {j} / 3')for j in range(1,4)]+[(f'walk-{i+1:02}',r['name'])for i,r in enumerate(json.load(open(out/'inside.json')))]+[('families-25','Walled streets'),('views','Sightlines'),('local','Turning heads')]
 board(out,'Maia    /    Sharing a wall',items,'Round two. See the full size before and after, ground cuts and five entry sheets. The three site sheets supersede the dimension studies. All 11 walks use the revised plans.')
if __name__=='__main__':checks(atlas());sheet()
