from measure import *
def load(c):return json.loads((cache/(c+'.stats')).read_text())
def uri(x,y,z=16):return f'https://www.openstreetmap.org/#map={z}/{y}/{x}'
def link(i):
 return f"https://www.openstreetmap.org/{'relation' if i<0 else 'way'}/{abs(i)}"
def ref():
 lines=['# Maia field register','', 'Read across each row before opening its plate. All views and extracted map shapes stay local. Stations on each route are study windows, including lateral samples. The number identifies a zone type, not necessarily the travel order. See [methods and evidence](measurements.md) for populations, coverage and limitations.','', '| Place | Source | Measured or read | Used in | Change for Maia |','|---|---|---|---|---|']
 def row(*a):lines.append('| '+' | '.join(map(str,a))+' |')
 for n,src,see,rule in [('Puli basin and hill edge','Google map','10.36.37 PM and 10.34.58 PM, 25 Dec. Bypass outside, grain bends on the hillside','Keep valley openings visible before choosing a grid'),('Road and field','Intersection (street)','10.00.15, 10.00.31 and 10.01.44 AM, 26 Dec. Four-way farm crossing, small road past compound and change of surface','Give the final small road a job after the houses stop'),('Road hierarchy','Intersection (street)','10.03.45, 10.04.04, 10.04.41 and 10.06.12 AM. Planted avenue, narrow box, deck and service side','Separate through movement from the door side'),('Lane and open land','References','023-regions, 036-regions and 072-landscape. Tight white lane, climbing path, roof cluster','Carry changes in enclosure across scales'),('White canyon','styles/shared','white-canyon-city.jpg repeats the 023 idea. No dimensions inferred','Use as a light and enclosure cue only')]:
  row(n,'Kenny • Ref/'+src,see,'Starting references',rule)
 row('All five regions','[OSM contributors](https://www.openstreetmap.org/copyright) • [Geofabrik](https://download.geofabrik.de/) • [six dated extracts](extracts.txt)','Metre projection, 1 km squares, network paths, mapped land use. ODbL.','All maps','Read dimensions and relationships, discard geometry at design time')
 row('Regional relief','[AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) • [format and credits](https://github.com/tilezen/joerd)','Terrarium z11 for routes, z12 for cuts, approx. 25–70 m samples. Relative landform only.','Long and short sections','Retain fall and ridge order. No kerb or deck height derived')
 for k in 'JTIDS':
  n,x,y=samples[k][0]
  if k!='S':
   q=json.loads((cache/(k+'.trace')).read_text());m=f"{q['km']:.1f} km street trace, {q['straight_km']:.1f} km end chord"
  else:m='Six samples on two banks, office to lane and historic centre'
  row(k+' · '+names[k],f'[Regional map]({uri(x,y,10)})',m,k+' composition','Shorten inter-centre distance only' if k!='S' else 'Retain several intervening neighbourhoods and a visible river route')
  for c,(n,x,y,z) in windows().items():
   if c[0]!=k:continue
   q=load(c)
   use={'Centre':'Bend local streets round the largest public plot','Inner city':'Keep compact plots behind the main street','Mixed district':'Keep service courts and older through lanes','Suburb':'Separate collectors from the streets at front doors','City edge':'Let the last yards occupy the wedges','Farmland':'Follow tracks and drains. Keep the full-sized fields','Old town':'Separate the old street from the modern approach','Financial centre':'Hold the tallest band on the avenue','Low lanes':'Preserve small addresses behind the avenue','River edge':'Bring a continuous path through the fast road','Older centre':'Bring old market routes to a bridge approach','Tower campus':'Give the large site multiple public edges','North bank':'Keep space for a riverside park'}[z]
   row(c+' · '+n,f'[1 km centre]({uri(x,y)})',f"{q['roadKm']} km street axis • {str(q['roofPct'])+'% mapped roofs' if k!='T' else 'roof coverage unknown'} • {q['fieldPct']}% mapped agricultural land",z,use)
 for n,url,f,use,ch in [
 ('Gangnam–Yeoksam','https://sema.seoul.go.kr/semaaa/data/upload/attach/10000/17095/20210917134957772.pdf#page=34','SeMA, pp. 34–37. 850 × 750 m, about 1,340 plots, over a third 200–300 m², access streets 4, 6, 8 m','S1–2, tower edge','Keep deep blocks permeable, step height at back streets'),
 ('Banpo','https://english.visitseoul.net/gangnamarea/Banpo-Hangang-Park/ENP003968','6.4 km park reach in city visitor guide','S3, river','Keep longitudinal walk and cross-bank access'),
 ('Kawagoe','https://www.city.kawagoe.saitama.jp/_res/projects/default_project/_page_/001/010/641/kinensi.dennkenntiku.pdf#page=2','Wider roads at Fudanotsuji, bent approaches and Shingashi trade','J7','Use a crooked entry, leave out continuous sprawl'),
 ('Puli','https://tcmb.culture.tw/zh-tw/detail?id=218847&indexCode=Culture_Place','1877 earthwork, four gates, lost in 1917','T7','Layer a new route on a vanished enclosure'),
 ('Puli reconstruction','https://tcmb.culture.tw/zh-tw/detail?id=185887&indexCode=Culture_Place','1916–17 earthquake sequence and street reform','T7','Avoid inventing an extant wall'),
 ('Vigevano','https://www.italia.it/en/lombardy/vigevano','1492–94 ducal square, arcades on three sides, across the Ticino','I7','Give the route a court as its destination'),
 ('Lomellina','https://www.vigevanoaumentata.it/wp-content/uploads/2024/01/%5EPUV-vigevano_documento_230531_V6-2.pdf#page=193','Municipal castle dossier, pp. 193 ff. 14th–15th century diversion served mills, defences and rice country','I6–7','Connect working water to the old settlement'),
 ('Nördlingen','https://www.munich.travel/en/pois/lakes-mountains/noerdlingen','Two intersecting long trade routes, first wall 1215','D7','Bring merchants to one crossing, take through traffic outside'),
 ('Ginza 6-10','https://www.toshiseibi.metro.tokyo.lg.jp/documents/d/toshiseibi/pdf_bosai_pdf_kushi_data_32#page=3','9,080 m² site, four rights of way 14.55–27 m. See ../city-scale.md','Large urban plots','Keep the cross-block walk'),
 ('Ximending','https://www-ws.gov.taipei/001/Upload/public/MMO/URO/%E8%90%AC%E8%8F%AF%E5%8D%80B0767.pdf#page=5','5,041 m², 69 titles and 27 buildings. See ../city-scale.md','Small plots','Do not use title count for number of shopfronts')]:row(n,'[Source]('+url+')',f,use,ch)
 for entry in Path(__file__).with_name('places.tsv').read_text().splitlines():
  n,url,f,use,ch=entry.split('\t')
  row(n,'[Source]('+url+')',f,use,ch)
 for p in sorted(cache.glob('extra-*.md')):lines+=p.read_text().splitlines()
 (notes/'references.md').write_text('\n'.join(lines)+'\n')
if __name__=='__main__':ref()
