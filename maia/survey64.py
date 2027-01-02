from local63 import *
from cuts import photo
import pickle,csv
out=folder(64)
# width in metres, reference views and nearby measured precedent
spec=[
('Exchange boulevard',24,'37.44 37.13 0.5','Gangnam','S1','4 walk / 6 bus and car / 4 refuge / 6 bus and car / 4 walk','Canopy at the bus door. Set the exchange entrance back.','two stages, raised median'),
('Tram avenue',24,'40.1 1.4 53.3','Milan and Diana','I2','4 walk / 4 traffic / 8 tram / 4 traffic / 4 walk','Island stops take one track bay on staggered approaches.','tram signal, pedestrian phase'),
('Market collector',16,'31.8 19.1 31.2','Kagurazaka','J2','3 walk / 2 loading / 6 traffic / 2 stalls / 3 walk','Stalls yield to the pavement at a raised crossing.','loading cut back 8 m'),
('Works street',16,'3.3 53.1 39.1','Lorenteggio and south Nuremberg','D3','2 walk / 3 apron / 7 traffic / 2 bay / 2 walk','Recess the goods gate behind a waiting apron.','wide truck mouth, separate walk'),
('Court street',9,'40.9 39.1 53.4','Giambellino and Werderau','D2','2 walk / 5 passing / 2 walk','Arches lead to a shared garden off a narrow through road.','continuous footway'),
('Garden street',9,'680.0 680.8 680.6','Gartenstadt','Garten','1.8 walk / 5.4 passing / 1.8 walk','Front gardens absorb the bend. No parking on the inside.','slow entry, tight radius'),
('Old gate street',9,'14.0 25.4 30.14','Nördlingen and Kaiserburg','D7','2 walk / 5 shared / 2 walk','Deliveries take turns. Pedestrians slip by on the wall side.','yield outside the gate'),
('Back lane',5,'42.15 30.2 7.1','Gaggiano and castle lanes','D1','1.5 foot strip / 3.5 shared','Raised threshold. Vans enter one way. Keep door swings inside.','table at the mouth'),
('Farm road',9,'20.7 15.4 4.6','Gaggiano and Vermezzo','I6','2 ditch / 5 passing / 2 path','Keep a dry shelf beside the drain and a culvert at the gate.','field access gives way'),
('Open avenue',24,'20.0 53.5 54.9','SP38 and distributor roads','D5','4 verge / 7 traffic / 2 median / 7 traffic / 4 verge','A planted shoulder replaces the retail frontage.','turn pocket before crossroads')]
def parts(j):return [(float(r.split()[0]),r.split(' ',1)[1])for r in spec[j][5].split(' / ')]
def locate():
 ids=set(' '.join([r[2]for r in spec]+['53.0 39.10 4.4 683.6 38.35 53.6 53.7 53.8 54.7 54.8 12.9 13.6 33.1 7.4 30.14 15.1 33.0 32.1 38.4 8.8 683.0 3.5 18.0 19.1 30.2 7.2 27.0 7.0']).split())
 data={};rows=[]
 for k in 'DIJS':
  a=Atlas(k)
  for id in sorted(ids):
   pic=photo(id);x,y=pic['x'],pic['y'];x0,y0,x1,y1,_=areas[k]
   if not x0<=x<=x1 or not y0<=y<=y1:continue
   m=xy(k,x,y);b=rect(*m,430);d=defaultdict(list)
   for layer in ['street','main','path','rail','water','flow','green','field','roof']:
    if not (cache/(k+'-'+layer+'.pkl')).exists():continue
    ii,tt,gg=a.read(layer,b,True)
    for ii0,t,g in zip(ii,tt,sh.transform(gg,lambda v:(v-m)/1000)):
     kk=c.size(t)if layer in ['street','main','path']else layer
     if kk:d[kk].extend(sh.get_parts(g));d['features'].append((int(ii0),kk,t,g))
   d['pic']=pic
   g=[(g.distance(P(0,0)),i,kind,t,g)for i,kind,t,g in d['features']if kind in c.ranks]
   if g:
    _,i,kind,t,l=min(g,key=lambda r:r[0])
    d['index']=[i,kind,t.get('width','unknown'),t.get('lanes','unknown')]
   else:d['index']=['unknown']*4
   d['length']=int(1000*sum(g.intersection(B(-.12,-.12,.12,.12)).length for _,_,_,_,g in g))
   data[id]=d
 print('not located',ids-set(data))
 pickle.dump(data,open(cache/'photo64','wb'))
 for j,(n,w,pics,place,key,rule,r,s) in enumerate(spec):
  for t in pics.split():
   d=data[t];pic=d['pic'];i,k,b,l=d['index']
   rows.append((pic['title'].replace('|','-')[:58],f"[View {t}]({pic['link']}) · [Map]({uri(pic['x'],pic['y'])})",f"{d['length']} m street in 240 m window. Nearest classified way {i}, width {b}, lanes {l}.",n,r))
 for id in '53.0 53.6 53.7 53.8 39.10 4.4 683.6 38.35 54.7 54.8 12.9 13.6 15.1 33.0 33.1 7.4 32.1 38.4 8.8 683.0'.split():
  d=data[id];pic=d['pic'];rows.append((pic['title'][:46],f"[Photo {id}]({pic['link']}) · [Map]({uri(pic['x'],pic['y'])})",f"{d['length']} m in 240 m", 'Junction and edge register','Reserve a separate edge route and a marked walking line.'))
 for j in [0,2,4,6,8,10,11,12,14,15,18,20,22,26,29]:
  img=sorted(Path('Ref/Intersection (street)').glob('*.png'))[j]
  rows.append((f'Kenny {j:02}',f'[Ref](../../../Ref/Intersection%20(street)/{img.name.replace(" ","%20")})','Plan or street view, metric scale unknown','Junction and crossing plates','Read stop lines and corner storage. Verify dimensions separately.'))
 refs('B64 · Street rooms',rows)
def photos():return pickle.load(open(cache/'photo64','rb'))
if __name__=='__main__':locate()
