"""Which pieces of the town belong to which region -> regions.json"""
import pickle,json,collections
t=pickle.load(open('maia/lots/town.pkl','rb'))['pieces'];O=dict(exch='exchange',quay='exchange',hotel='central',old='old',south='south',garden='garden',estate='garden',mill='works',works='works',wharf='works',sub='suburbs',village='suburbs')
R=collections.OrderedDict((k,dict(pieces=[],buildings=0,blocks=0))for k in('exchange','central','old','south','garden','works','suburbs'))
for i,p in enumerate(t):r=R[O[p['st']]];r['pieces'].append(i);r['buildings']+=len(p['houses']);r['blocks']+=len(p['blocks'])
json.dump(R,open('maia/city/regions.json','w'));print({k:(len(v['pieces']),v['blocks'],v['buildings'])for k,v in R.items()})
