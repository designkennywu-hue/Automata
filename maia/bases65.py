from draw65 import *
d0=cache/'first65'
bases='S1 S4 D1 I3 J3 J4 S2 T3 I4 Shibuya D3 T7 J2 Concord D2 Glass D4 D2 T2 Nord'.split()
def key(j):return bases[j]if j<20 else 'D7'if j==112 else 'Vale'if j>=66 else 'Garten'
def gather():
 real=observed();rows=[];measure={}
 for k in sorted(set(bases+['D7','Garten','Vale'])):
  d=real[k];gs=np.array(d['roof']);gs=gs[(sh.area(gs)>24e-6)&sh.is_valid(gs)];ii,jj=sh.STRtree(gs).query(gs,predicate='touches')
  ix=ii<jj
  i,j=ii[ix],jj[ix];hit=sh.length(sh.intersection(gs[i],gs[j]))>.0025;joined=len(set(i[hit])|set(j[hit]))
  measure[k]=dict(place=d['name'],joined=joined,count=len(gs),share=round(joined/max(1,len(gs)),4))
  rows.append((d['name'],f"[OSM]({uri(*d['pos'])})",f"{joined} of {len(gs)} footprints over 24 m² share more than 2.5 m of wall.",'Street rows','Join only compatible neighbours. Protect courts and views.'))
  print(k,measure[k]['share'])
 types=json.load(open(d0/'types.json'));old={};seen=set()
 for typ in [5,7,11,18,8]:
  choice=[]
  w,d=stock[typ][2:4]
  for k in (['D7']if typ!=8 else real.keys()):
   entries=[(i,t,g)for i,a,t,g in real[k]['features']if a=='roof'and i not in seen and g.geom_type=='Polygon'and g.area>.000035 and sh.is_valid(g)and ((typ!=8 and g.distance(P(0,0))<.328 and t.get('building')not in ['garage','roof','church'])or (typ==8 and t.get('building')in ['industrial','warehouse'] and g.area>.00089))]
   if not entries:continue
   vs=dims(np.array([g for _,_,g in entries]))
   for (i,t,g),(a,b)in zip(entries,vs):
    if abs(a-w)>w*.38 or abs(b-d)>d*.38:continue
    score=abs(a-w)/w+abs(b-d)/d-.08*int('building:levels'in t)-.07*int('roof:shape'in t)-.1*int('shop'in t and typ in [11,18])
    choice.append((score,dict(id=i,site=k,place=real[k]['name'],use=t.get('building','?'),span=np.round([a,b],1),levels=t.get('building:levels'),height=t.get('height'),perFloor=None,roof=t.get('roof:shape','?'),area=round(g.area*1e6),shape=geo(g))))
  data=[]
  for _,e in sorted(choice,key=lambda e:e[0]):
   if e['id']in seen:continue
   seen.add(e['id']);data.append(e)
   rows.append((e['place'],f"[OSM way {e['id']}](https://www.openstreetmap.org/way/{e['id']})",f"{e['span'][0]} × {e['span'][1]} m, {e['area']} m². {e['levels'] or '?'} floors, {e['roof']} roof.",stock[typ][0],'Footprint and mass precedent. Entrance and fit remain proposals.'))
   if len(data)==2:break
  print(typ,[(e['id'],e['span'])for e in data]);assert len(data)==2
  if typ==8:types[typ]['examples']=data
  else:old[typ]=data
 refs('B65 · Joined walls, old streets and freight sheds',rows);write(out/'rates.json',measure);write(out/'gables.json',old);write(out/'types.json',types)
if __name__=='__main__':gather()
