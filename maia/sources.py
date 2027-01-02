import requests,concurrent.futures as c,hashlib,pathlib
def fetch(f):
 u='https://download.geofabrik.de/'+f+'/'+f.split('/')[-1]+'-261230.osm.pbf'
 p=pathlib.Path('capital/old/stage-sources/B60-study/'+f.split('/')[-1]+'.osm.pbf')
 if p.exists():return
 r=requests.get(u,stream=True,timeout=90);r.raise_for_status()
 with p.with_suffix('.part').open('wb') as out:
  for b in r.iter_content(1024*1024):out.write(b)
 assert int(r.headers['content-length'])==p.with_suffix('.part').stat().st_size
 p.with_suffix('.part').rename(p)
 print(f,r.url,hashlib.file_digest(p.open('rb'),'sha256').hexdigest(),flush=True)
with c.ThreadPoolExecutor(2) as e:list(e.map(fetch,['europe/germany/bayern/mittelfranken','europe/germany/bayern/schwaben','asia/taiwan','asia/south-korea','asia/japan/kanto','europe/italy/nord-ovest']))
