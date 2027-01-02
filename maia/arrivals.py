"""The last 6 km along each study trace. All distances use the existing road path."""
from ink import *
from shapely.ops import substring
def scan(k):
 a=Atlas(k);route=sh.from_geojson(json.loads((cache/(k+'.trace')).read_text())['line'])
 line=substring(route,route.length-6000,route.length)
 b=line.buffer(101).bounds
 qs={};roads=[]
 for layer in ['field','roof','green','water','main','street']:
  ids,t,g=a.read(layer,b,True);tree=sh.STRtree(g)
  if layer in ['main','street']:
   band=line.buffer(1)
   for j in tree.query(band,predicate='intersects'):
    cross=g[j].intersection(band)
    if cross.length<20:continue
    roads.append((round(6000-line.project(cross.representative_point())),t[j].get('name') or t[j].get('ref','–'),int(ids[j])))
   continue
  vals=[]
  for i in range(60):
   part=substring(line,i*100,(i+1)*100).buffer(100,cap_style='flat')
   stock=g[tree.query(part)]
   vals.append(round(100*sh.union_all(sh.intersection(stock,part)).area/part.area,1))
  qs[layer]=vals
 qs['roads']=sorted(roads,reverse=True)
 last=[i for i,v in enumerate(qs['field'])if v>=10]
 qs['last']=None if not last else (59-max(last))*100
 print(k,qs['last'],list(dict.fromkeys([r[1]for r in qs['roads']]))[-16:],qs['field'][::5],flush=True)
 (cache/(k+'.arrival')).write_text(json.dumps(qs))
 return a,line,qs
if __name__=='__main__':
 for k in 'JTID':scan(k)
