from index66 import *
def research():
 r=observed();rows=[];plans=[]
 for k,title,ids in [('J3','Primary',[41501182,147501362,153864452,266761609,266761610,266761611,267003303]),('J3','Middle',[147647877,266491458,266761613]),('D7','Shared',[446899204]),('I2','Primary',[404740744,556204569])]:
  d=r[k];v=np.array(d['roof']);tree=sh.STRtree(v)
  for id in ids:
   _,_,t,g=next(e for e in d['features']if e[0]==id and e[1]=='site')
   b=uni([u for u in v[tree.query(g,predicate='intersects')]if u.is_valid and u.intersection(g).area>u.area*.4 and u.area<.8*g.area]).intersection(g)
   name=t.get('name');site=round(g.area*1e6);build=round(b.area*1e6)
   if not build:continue
   rows.append((d['name']+' '+name,f'[OSM school {id}](https://www.openstreetmap.org/way/{id})',f'{title}. Site {site} m², mapped roofs {build}, open balance {site-build}.','School grounds','Join front plots and keep an open court. The open balance includes paths.'))
   plans.append(dict(place=k,stage=title,id=id,name=name,land=geo(g),roof=geo(b),area=site,built=build,yard=site-build));print(title,id,site,build,site-build)
 shops=[];stats=[]
 for k,d in r.items():
  inside=B(-.5,-.5,.5,.5);a=b=c=0
  for i,h,t,g in d['features']:
   if h!='roof'or not g.is_valid:continue
   if inside.contains(g.centroid):
    a+=1;b+=t.get('building')not in [None,'yes','roof'];c+=t.get('building') in ['commercial','retail','supermarket','kiosk','department_store','mall']or bool(t.get('shop'))
   if t.get('shop')=='supermarket'or t.get('building')=='supermarket':
    if .0002<g.area<.0038 and i>0 and i not in [q['id']for q in shops]:shops.append(dict(key=k,id=i,area=round(g.area*1e6)))
  if a>200:stats.append((round(b/a,3),k,d['name'],a,c,round(c/a*100,1)))
 print('best',sorted(stats,reverse=True)[:12]);print('retail',sorted(stats,key=lambda q:-q[-1])[:6])
 shops=sorted(shops,key=lambda q:q['area']);print('sizes',[(q['key'],q['area'])for q in shops[:8]],len(shops))
 for q in shops:
  k=q['key'];i=q['id'];rows.append((r[k]['name'],f'[OSM {i}](https://www.openstreetmap.org/way/{i})',str(q['area'])+' m² tagged supermarket roof','Groceries','Measure roof area separately from available selling area.'))
 refs('B66 · School grounds and supermarkets',rows);write(out/'school-examples.json',plans);write(out/'shop-examples.json',shops);write(out/'tagged.json',stats)
def check():
 p=atlas(66);z=p.z;ff=z['functions66'];blocks=np.array([p.m[p.lot[e['id']],0]for e in p.rows[:p.limit]],int);k0=sh.area(p.blocks)*1e6
 print('blocks',len(blocks),min(blocks),max(blocks),p.m[:2])
 for i in [0,1,2,3,600,1120,1500,2100]:
  ids=np.where(blocks==i)[0];u=p.blocks[i];print(i,int(k0[i]),len(ids),round(sum(sh.area(p.fp[ids]))*1e6),int(sum(p.fp[j].within(u)for j in ids)),[p.rows[j]['district']for j in ids[:1]],round(u.distance(p.st[p.stree.nearest(u)])*1000))
 print('gaps',len(p.blocks),p.z['rear'][0].keys(),p.z['clearIslands'][0].keys())
 print('street canopy',len(z['spaces65']),len(z['wallPlan']))
if __name__=='__main__':research();check()

