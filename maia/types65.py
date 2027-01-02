from survey64 import *
from collections import Counter
out=folder(65)
# type, mapped use, typical envelope, levels, proposed floor and crown, plan key, entry
stock=[
('Exchange shaft','office commercial',29,33,25,4,'terrace','podium','bank lobby'),
('Gallery slab','apartments',16,28,8,3.1,'flat','L','gallery stair'),
('Lit shop house','commercial retail',7,15,4,3.5,'ridge','bar','stall and side stair'),
('Courtyard house','apartments residential',15,20,4,3.2,'hip','U','court arch'),
('Workshop wing','industrial',16,26,2,4.5,'saw','L','goods and man door'),
('Attic row','house terrace',7,12,3,3.1,'mansard','bar','stoop'),
('Stacked studio','apartments commercial',10,17,5,3.3,'terrace','step','paired doors'),
('Inn and yard','hotel apartments',15,23,6,3.4,'hip','U','porch'),
('Wharf shed','warehouse',29,43,1,7,'ridge','bar','sliding pair'),
('Station office','office',18,25,11,3.8,'terrace','step','station lobby'),
('Factory hall','industrial',23,40,1,6,'saw','bar','double bay'),
('Weigh house','commercial',11,17,2,4,'ridge','L','arch'),
('Hill house','house detached',9,14,3,3,'skillion','step','upper door'),
('Yard shop','retail',10,18,2,3.8,'flat','L','corner shop'),
('Garden pair','house',12,14,2,3,'hip','twin','porch pair'),
('Nursery','greenhouse farm_auxiliary',10,21,1,4,'glass','bar','end gable'),
('Goods hall','warehouse',25,39,2,5,'flat','step','dock'),
('Print works','commercial industrial',9,18,3,3.8,'saw','step','loading court'),
('Book house','house residential',7,14,3,3.1,'ridge','L','alley door'),
('Halt flats','apartments',13,20,5,3.2,'flat','twin','stair bay'),
('Cottage','house',9,11,2,3,'ridge','bar','garden porch'),
('Coach house','house residential',12,17,2,3.25,'hip','L','yard gate'),
('Orchard house','house',9,12,1,3.6,'hip','step','porch'),
('Field barn','farm_auxiliary barn',14,23,1,4.2,'ridge','bar','wagon door'),
('Lean-to','shed garage',7,10,1,3.2,'skillion','bar','tool door'),
('Courtyard farm','farm_auxiliary house',14,20,2,3.4,'ridge','U','yard door'),
('Gable shop','house residential',7,15,2,3.4,'steep','bar','gabled entry'),
('Byre','barn farm_auxiliary',12,18,1,4,'hip','L','cart bay'),
('Arcade office','commercial',14,23,6,3.8,'flat','U','arcade stair'),
('Village chapel','church',13,25,1,8,'steep','step','porch'),
('School wing','school university',22,60,4,3.8,'flat','L','court'),
('Concourse','train_station public',37,95,2,7,'glass','bar','forecourt'),
('Ward block','hospital',25,55,7,4,'flat','step','lobby')]
keys='name use breadth depth floors storey roof plan entry'.split()
def collect():
 r=observed();db=defaultdict(list)
 for j,d in r.items():
  entries=[(i,t,g)for i,k,t,g in d['features']if k=='roof' and g.area>.00002 and g.is_valid and g.geom_type=='Polygon' and g.area<.07]
  if not entries:continue
  v=np.array([g for i,t,g in entries]);rects=sh.oriented_envelope(v)
  w=sh.get_coordinates(rects).reshape(len(v),5,2)
  sizes=np.sort(np.linalg.norm(np.diff(w[:,:3],axis=1),axis=2)*1000,axis=1)
  for (i,t,g),(a,b)in zip(entries,sizes):
   def number(k):
    try:return float(t.get(k,'').split(' m')[0])
    except:return 0
   h,l=number('height'),number('building:levels')
   if l and h and not 2.25<=h/l<=12:continue
   db[t.get('building')].append((i,a,b,h,l,j,g,t))
 sources=[];types=[];seen=set()
 for n,typ in enumerate(stock):
  name,uses,w,d,f,st,roof,key,entry=typ
  choices=[]
  for use in uses.split():
   for i,a,b,h,l,j,g,t in db[use]:
    if i in seen:continue
    dev=abs(np.log(a/w))+abs(np.log(b/d))
    val=dev+(.9*abs(np.log(l/f))if l else .84)+(abs(np.log(h/(f*st)))*.6 if h else .65)+.45*uses.split().index(use)+.08*int('roof:shape'not in t)
    if n==26 and j=='D7':val-=1.6
    choices.append((val,dict(id=i,site=j,place=r[j]['name'],use=use,span=np.round([a,b],1),levels=l or None,height=h or None,perFloor=round(h/l,2)if h*l else None,roof=t.get('roof:shape','?'),area=round(g.area*1e6),shape=geo(g))))
  refs0=[]
  for _,m in sorted(choices,key=lambda r:r[0]):
   if m['id']in seen:continue
   seen.add(m['id']);refs0.append(m)
   a,b=m['span'];h=m['height']or '?';l=m['levels']or '?';t=m['perFloor']or '?'
   sources.append((m['place'],f"[OSM way {m['id']}](https://www.openstreetmap.org/way/{m['id']})",f"{m['use']} {a} × {b} m, {m['area']} m². {l} levels, {h} m total, {t} m/level gross. Roof {m['roof']}. Entrance unknown.",name,f"{st} m floor, {roof}, {entry}. Scale plan to frontage."))
   if len(refs0)==2:break
  assert len(refs0)==2
  types.append(dict(**dict(zip(keys,typ)),examples=refs0))
  print(n,refs0[0]['site'],refs0[0]['span'],refs0[0]['height'],refs0[0]['levels'])
 refs('B65 · Building footprints and sections',sources);write(out/'types.json',types)
if __name__=='__main__':collect()
