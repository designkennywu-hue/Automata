"""The B60 window register. All pairs are longitude then latitude, WGS84."""
from pathlib import Path
import json
cache=Path('capital/old/stage-sources/B60-study')
notes=Path('capital/research/maia')
shots=Path('capital/chunk/shots/maia/B60')
zones=['Centre','Inner city','Mixed district','Suburb','City edge','Farmland','Old town']
names={'J':'Tokyo to Kawagoe','T':'Taichung via Fengyuan to Puli','I':'Milan to Vigevano','D':'Nuremberg to Nördlingen','S':'Seoul • Gangnam and the Han'}
areas={'D':(10.36,48.78,11.24,49.55,32632),'T':(120.53,23.89,121.06,24.31,32651),'I':(8.76,45.26,9.26,45.55,32632),'J':(139.40,35.61,139.84,35.97,32654),'S':(126.94,37.45,127.13,37.61,32652)}
regions={'mittelfranken':'D','schwaben':'D','taiwan':'T','south-korea':'S','nord-ovest':'I','kanto':'J'}
samples={
'J':[('Marunouchi',139.7637,35.6795),('Iidabashi',139.7443,35.7017),('Itabashi',139.7123,35.7503),('Narimasu',139.631,35.7774),('Fujimi',139.5550,35.8491),('Nanbata',139.5717,35.8575),('Kurazukuri',139.4828,35.9221)],
'T':[('Taichung Station',120.6825,24.1381),('Yizhong',120.6857,24.1511),('Fengyuan',120.7193,24.2502),('Tanzi',120.704,24.207),('Wufeng',120.68637,24.04757),('Puli north',120.95981,23.98615),('Puli market',120.9653,23.9670)],
'I':[('Duomo',9.1882,45.4642),('Porta Ticinese',9.1796,45.4519),('Porta Genova',9.169,45.452),('Corsico',9.111,45.43),('Gaggiano',9.0320,45.4064),('Abbiategrasso east',8.93665,45.39249),('Piazza Ducale',8.8571,45.3176)],
'D':[('Hauptmarkt',11.077,49.454),('Steinbühl',11.069,49.441),('Schweinau',11.042,49.433),('Eibach',11.034,49.404),('Reichelsdorf',11.01825,49.38012),('Ries plain',10.55394,48.87152),('Nördlingen',10.489,48.851)],
'S':[('Teheran-ro',127.0368,37.5008),('Yeoksam lanes',127.039,37.4954),('Banpo riverfront',126.997,37.5127),('Jongno',126.9865,37.5705),('COEX',127.059,37.5115),('Seoul Forest',127.040,37.544)]}
def windows():
 return {k+str(i+1):(n,x,y,zones[i] if k!='S' else ['Financial centre','Low lanes','River edge','Older centre','Tower campus','North bank'][i]) for k,ls in samples.items() for i,(n,x,y) in enumerate(ls)}
def fetch():
 import osmium as o,pickle,os,sys,time
 for region in sys.argv[1:] or regions:
  k=regions[region];lo,bot,hi,top,_=areas[k]
  path=cache/(region+'.osm.pbf');dest=cache/(region+'.ways')
  if dest.exists():continue
  while not path.exists():time.sleep(4)
  print('start',region,time.ctime(),flush=True)
  processor=o.FileProcessor(path).with_locations('sparse_mem_array').with_filter(o.filter.EntityFilter(o.osm.WAY)).with_filter(o.filter.KeyFilter('highway','railway','building','landuse','natural','waterway','leisure','amenity','man_made','aeroway','tourism'))
  factory=o.geom.WKBFactory();n=0
  with dest.with_suffix('.tmp').open('wb') as stream:
   for w in processor:
    if len(w.nodes)<2:continue
    p=w.nodes[0].location
    if not p.valid() or not(lo<p.lon<hi and bot<p.lat<top):continue
    tags=dict(w.tags)
    if 'building' in tags and k!='S' and not any(abs(p.lon-x)<.06 and abs(p.lat-y)<.05 for _,x,y in samples[k]+([("Morimondo",8.9549,45.34945)] if k=="I" else [])):continue
    try:b=bytes.fromhex(factory.create_linestring(w))
    except (RuntimeError,ValueError):continue
    pickle.dump((w.id,tags,b),stream,5);n+=1
  dest.with_suffix('.tmp').rename(dest);print(region,n,time.ctime(),flush=True);del processor
if __name__=='__main__':fetch()
