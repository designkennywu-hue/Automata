from ink import *
from relief import elev
topics=['Centre to inner city','Inner city to suburb','Suburb to farm','Farm to old town','City to river','City to hill','City to rail','City to highway']
# Photo ID, region, title, centre lon/lat, length, degrees north of grid east.
cuts=[
('37.44','S','Gangnam Station',127.0295,37.49855,980,-69),
('1.4','I','Porta Ticinese',9.1802,45.4524,940,-94),
('39.1','D','Gibitzenhof to Werderau',11.062,49.423,1220,-98),
('40.9','I','Giambellino estates',9.1343,45.4473,1320,199),
('33.0','D','Bucher Landgraben',11.0334,49.49555,1540,149),
('20.0','I','SP38 at Gaggiano',9.0469,45.4058,1180,-84),
('7.1','I','Morimondo Abbey',8.9549,45.34945,1420,92),
('14.0','D','Berger Tor approach',10.478,48.846,2150,32),
('38.35','S','Banpo and the Han',126.9962,37.5108,1460,106),
('4.6','I','Naviglio Grande',9.03036,45.40612,850,98),
('30.14','D','Castle hill',11.0744,49.4574,900,83),
('32.0','S','North slope of Namsan',126.9867,37.5556,1220,-84),
('12.9','D','Nuremberg Hauptbahnhof',11.081,49.445,1150,-82),
('13.6','I','Porta Genova rail land',9.16865,45.45358,880,-55),
('53.0','D','Frankenschnellweg at Dianaplatz',11.0633,49.42815,810,1)]
def photo(id):
 i,j=id.split('.');return json.loads((cache/'photos'/('area'+i+'.json')).read_text())[int(j)]
def axis(c):
 id,k,n,x,y,L,theta=c
 ctr=np.array(xy(k,x,y));d=np.array([math.cos(math.radians(theta)),math.sin(math.radians(theta))])*L/2
 return sh.LineString([ctr-d,ctr+d])
def strips(a,c):
 line=axis(c);L=round(line.length);b=rect(*line.centroid.coords[0],L*.7)
 result={}
 for layer in ['main','street','path','rail','flow','roof','green','site','water','field']:
  ids,ts,g=a.read(layer,b)
  ix=sh.intersects(g,line);r=[]
  for id,t,p in zip(ids[ix],ts[ix],g[ix]):
   if t.get('area')=='yes' or (layer=='rail' and t.get('railway')=='subway'):continue
   for geo in sh.get_parts(sh.intersection(line,p)):
    w=[round(line.project(sh.Point(u)),1) for u in geo.coords]
    if not w:continue
    r.append(dict(s=min(w),e=max(w),osm=int(id),name=t.get('name:en',t.get('name','')),use=next((t[j]for j in ['highway','railway','building','waterway','landuse','amenity','leisure','natural'] if j in t),''),h=metric(t,'height'),levels=metric(t,'building:levels'),width=metric(t,'width')))
  result[layer]=sorted(r,key=lambda p:p['s'])
 u,v=sh.get_coordinates(sh.line_interpolate_point(line,np.linspace(0,L,101))).T
 result['height']=elev(a.k,u,v,12).round(1).tolist()
 return result
def runall():
 for k in 'DIS':
  a=Atlas(k)
  for j,c in enumerate(cuts):
   if c[1]!=k:continue
   q=strips(a,c)
   (cache/f'e{j}.json').write_text(json.dumps(q,ensure_ascii=False))
  del a
if __name__=='__main__':runall()
