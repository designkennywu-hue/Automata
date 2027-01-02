"""Real 1 km windows plus OSM plan registers reused across the 2D study."""
from survey63 import *
from survey import windows
from collections import defaultdict
import count69 as c
def archive():
 hh=json.loads((folder(70)/'sources.json').read_text());loc={k:(k[0] if len(k)==2 else next(z[1]for z in c.places if z[0]==k),*h['lonlat'],h['name'])for k,h in hh.items()}
 for name in ['D7','D6','D5','I5','I6','T6','J5','J6','I1','D2','T5','D4','D1','I2','S5','S6','S3','J1','J7','J3','J4','T1','T2','I7','J2','S1']:
  n,x,y,_=windows()[name];loc[name]=(name[0],x,y,n)
 for id,k,x,y,*_ in c.places:loc[id]=(k,x,y,id)
 loc.update(Garten=('D',11.0754,49.4147,'Gartenstadt'),Nord=('D',11.11015,49.471,'Nordostbahnhof'),Glass=('P',11.54274,49.7525,'Fuchshofstraße'),Vale=('D',11.0256,49.5048,'Buch'))
 areas['P']=(11.48,49.72,11.61,49.81,32632)
 data={}
 for k0 in sorted(set(v[0]for v in loc.values())):
  a=Atlas(k0)
  for n,(k,x,y,name)in loc.items():
   if k!=k0:continue
   d=defaultdict(list);m=xy(k,x,y);b=rect(*m,1020)
   for layer in ['street','main','path','rail','site','water','flow','green','field','roof']:
    if not (cache/(k+'-'+layer+'.pkl')).exists():continue
    ids,tags,gs=a.read(layer,b,True)
    for id,t,g in zip(ids,tags,sh.transform(gs,lambda v:(v-m)/1000)):
     t0=c.size(t) if layer in ['street','main','path']else layer
     if t0:
      d[t0].extend(sh.get_parts(g));d['features'].append((int(id),t0,t,g))
   d['pos']=[x,y];d['name']=name;data[n]=d
  del a;print(k0,len(data),flush=True)
 (cache/'real63').write_bytes(pickle.dumps(data,5))
def observed():return pickle.loads((cache/'real63').read_bytes())
def osm(f,d,roofs=True):
 s=box(f.x,f.y,f.w,f.h,'#f7f4e9')
 for k,c0 in [('field','#ece0b5'),('green','#bcd39e'),('site','#dfcfbf'),('water',sky)]:
  s+=f.geom(pick(d[k],f),c0,'#aaa98f'if k=='field'else 'none',.6)
 if roofs:s+=f.geom(pick(d['roof'],f),'#a9b6b6',snow,.5)
 for k,c0,u in [('flow','#6cabb7',2),('lane','#8c9695',1.3),('local','#425c67',1.7),('collector',teal,3.2),('avenue','#c26b32',4),('motor',red,6),('ramp',red,2.8),('rail',rail,3)]:
  s+=line(f,pick(d[k],f),u*f.w/540,c0)
 return s
if __name__=='__main__':archive()
