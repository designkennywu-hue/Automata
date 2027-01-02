"""Maia / Castle Junction. All plates share one plan and scale bar construction."""
from commons62 import *
from sketch62 import simple,keys,forest,outerink,townink,mist,trackink,wet
pine='#215446';clay='#ab4226';roadcolour='#bb8542';mainink='#233e44';umber='#896849';gold='#f6bc55'
fields=['#f1e5bd','#ebdfb9','#ede5c8','#dfd6a1','#f1e7c7','#e1dcae','#e9d7aa','#e7e2bc','#f6edce']
urban=['#d7835e','#a67660','#909d9b','#859b9a','#8e948b','#98a28e','#899991','#869c9a','#9f968b','#9c8f8a','#a5998e','#8d938e','#879894','#9e9285','#94a39c','#92a5a3','#96928e','#789b9d','#78878c','#91a399']
siteink='#625478';suburb='#cab5a3'
graphic=20
def halo(x,y,s,size=24,c=ink,w=4,anchor='middle',b=1):
 return label(x,y,s,size,snow,b,anchor,f'stroke="{snow}" stroke-width="{w}"')+label(x,y,s,size,c,b,anchor)
def legend62(x,y,items,step=208,size=20):
 s=''
 for j,(n,c)in enumerate(items):
  x0=x+step*j;s+=box(x0,y-size*.85,1.2*size,size*.87,c)+label(x0+1.6*size,y,n,size,ink,1)
 return s
def header(w,num,name,sub):
 return label(54,47,'M A I A     /     CASTLE JUNCTION      +      '+num,19,pine,1)+label(50,114,name,54,ink,1)+label(54,157,sub,24,mut)+stroke(54,183,w-54,183,ink,2)
def foot(w,h,note):
 return stroke(54,h-61,w-54,h-61,mut)+label(54,h-25,note,18,mut)+label(w-54,h-25,'MAIA    /    2D REGIONAL STUDY     •     B62',17,pine,1,'end')
def tag(f,p,t,size=21,c=mainink,dy=0):
 x,y=f.pos(*p);return halo(x,y+dy,t,size,c,5)
def pick(g,b):
 a=sh.get_parts(g)
 return a[sh.intersects(a,b)]
def haloed(f,g,w,col,casing=snow):
 return f.geom(g,'none',casing,w+max(w*.52,1.5))+f.geom(g,'none',col,w)
def dashed(f,g,w,c,d):
 return f.geom(g,'none',c,w,'stroke-dasharray="'+d+'"')
def basecol(r):
 p=cache/'colour62Rev2'
 if p.exists():return pickle.loads(p.read_bytes())
 q=base();u,v=q['xy'].T
 # Field colours denote the direction of cultivation and runs of one crop.
 t=np.random.default_rng(1731)
 cols=np.mod(np.floor(4*np.sin(u*1.76-v*2.46)+2*np.cos(4*v)).astype(int)+t.integers(-2,3,len(u)),len(fields))
 banks=join([g for l,g in arms[:4]]+[bed]).buffer(.044)
 woods=r['wood'];wetwoods=woods.intersection(join([margin(g,.34)for g in flows[:5]]))
 islands=join([sh.Polygon(q)for p in pieces(join([bed,*[g for l,g in arms[:4]]]))for q in p.interiors])
 # Camp land between the flood channels. Keep islands and a scattering of gravel above water.
 alluvium=islands.difference(water)
 path=cache/'uses62c'
 if path.exists():land,mat=pickle.loads(path.read_bytes())
 else:land,mat=commons(r,q)
 # Clip only those subdivisions intersecting the expressly retained farm districts.
 pl=q['plots'];farm=mat['Farm'];sh.prepare(farm)
 a=sh.intersects(farm,pl)
 agr=np.full(len(a),sh.Polygon(),dtype=object)
 agr[a]=sh.intersection(pl[a],farm)
 q.update(cols=cols,banks=banks,wetwoods=wetwoods,alluvium=alluvium,agri=agr,land=land,mat=mat)
 p.write_bytes(pickle.dumps(q,5));return q
def landpaint(f,r,q,detailed=True,showforest=True):
 b=B(*f.b);s=box(f.x,f.y,f.w,f.h,mist)
 def crop(g):
  return sh.clip_by_rect(g,*f.b) if f.p>320 else g
 if detailed:
  for n,c in palette.items():
   if n!='Farm':s+=f.geom(crop(q['mat'][n]),c)
  a=sh.intersects(q['agri'],b)
  for i,c in enumerate(fields):
   g=q['agri'][a&(q['cols']==i)]
   s+=f.geom(g,c,'#c4b783',max(.43,.0012*f.p))
 if showforest:
  s+=f.geom(crop(r['scrub']),palette['Scrub'])+f.geom(crop(r['wood']),'#98b596')+f.geom(crop(q['steep'].intersection(r['wood'])),'#7ca287')+f.geom(crop(q['wetwoods']),'#638c76')
  s+=f.geom(pick(q['contours'],b),'none','#486b52',max(.63,.0011*f.p),'opacity=".46"')
  s+=f.geom(park,'#b4c992','#6d985d',1.1)
 s+=f.geom(water,'#7dbbcb','#538da0',.87)+f.geom(bars,'#d9cea5')
 return s
def townpaint(f,r,numbers=False):
 s=f.geom(r['sub'],suburb)+f.geom(r['rural'],'#ac7960')
 for i,g in enumerate(r['ds']):s+=f.geom(g,urban[i])
 s+=f.geom(pieces(sh.boundary(wall),1),'none',clay,max(3,.008*f.p))
 b=B(*f.b)
 s+=f.geom(pick(r['paths'],b),'none','#687975',max(.59,f.p*.0023))
 s+=f.geom(pick(r['local'],b),'none','#fffef5',max(1.5,f.p*.006))
 s+=f.geom(pick(r['access'],b),'none',snow,max(1.3,f.p*.005))
 for n,g in sites.items():
  s+=f.geom(g,'#c4b5cd',siteink,max(1.4,f.p*.003))
 return s
def transit(f,r,country=True,showlinks=True):
 d=f.p;b=B(*f.b);s=''
 if country:
  s+=haloed(f,pick(byways,b),max(1.12,d*.0055),'#968365','#faf4db')
  s+=dashed(f,pick(walk,b),max(1.9,d*.0049),pine,'5 4')
 s+=haloed(f,pick(roads,b),max(1.65,d*.011),roadcolour)
 if showlinks:
  s+=f.geom(pick(ramps,b),'none',snow,max(2.45,d*.013))+f.geom(pick(ramps,b),'none',clay,max(1.55,d*.008))
 s+=haloed(f,ways,max(4,d*.029),clay)+f.geom(ways,'none',snow,max(1,d*.004))
 s+=haloed(f,railways,max(2.55,d*.014),trackink)+dashed(f,railways,max(1.3,d*.0065),snow,'6 7')
 for a in halts:s+=circle(*f.pos(*pair(a)),max(4,d*.017),snow,trackink,max(1.75,d*.006))
 return s
axis=roads[0]
trip=substring(axis,axis.project(P(market)),axis.project(P(town)))
bridge=trip.intersection(bed)
gate=min(pieces(axis.intersection(wall.boundary),0),key=lambda p:p.distance(P(market)))
def legendmap(w,y):
 return legend62(54,y,[('City',urban[3]),('Monument',urban[0]),('Suburb',suburb),('Village','#ac7960'),('Big plots','#c4b5cd'),('Park','#b4c992'),('Farm',fields[3]),('Woods','#7ca287'),('Road',roadcolour),('Highway',clay),('Rail',trackink),('Old road',pine)],(w-90)/12,23)
def full(r,q):
 w=3456;d=w-108;h=d+590
 f=Frame(54,214,d,d,0,0,12)
 s=header(w,'02     /     REGIONAL PLAN','From the bridge market to the high pass','12 × 12 km      /      North up      /      The river turns west below the fort. The old road follows the side valley to a second market with its own walls.')
 g=landpaint(f,r,q)+townpaint(f,r)+transit(f,r)
 g+=haloed(f,trip,4.5,pine)
 for p,t in [((-.19,5.43),'North pass'),((-5.4,4.42),'West pass'),((4.7,4.67),'Pine ridge'),((-3.34,-5.16),'South ridge'),((2.79,-5.57),'Saddle pass'),((-4.37,3.59),'WALLED MARKET'),((-.86,.13),'MEADOW PARK'),((.29,.99),'Fort'),((.36,-.57),'Market'),((1.58,-.58),'Exchange'),((.68,-1.49),'Central'),((-1.58,3.77),'Mill valley'),((-4.54,.61),'Willow islands'),((4.62,.19),'Gravel reach'),((-1.07,5.68),'Headwater'),((-3.39,2.02),'Vineyards')]:
  g+=tag(f,p,t,25,pine if t[0].isupper()else ink)
 for n,p in [('Prison',(-3.56,-.95)),('Works',(-2.25,-1.36)),('Hospital',(-.03,1.85)),('Academy',(.84,2.12)),('Mall',(2.84,-.65))]:g+=tag(f,p,n,20,siteink)
 for p in (town,market,fort,pair(bridge.centroid)):g+=circle(*f.pos(*p),9,pine,snow,3)
 for i,(x,y)in enumerate([(1.56,-.27),(.62,-.29),(.92,.84),(-.1,-.28),(-1.78,-.86),(-.57,1.27),(.39,1.6),(1.68,.88),(3.09,.48),(.34,-1.13),(-1.61,-1.4),(-1.27,-1.8),(-2.42,1.2),(3.14,-1.54),(.41,-2.14),(1.47,-1.93),(3.02,-1.01),(-1.93,.36),(-.82,-.84),(2.66,1.34)]):
  g+=badge(*f.pos(x,y),i+1,19,ink)
 s+=f.border(g)+bar(85,d+185,'1 km',d/12)
 s+=legendmap(w,d+261)
 for i,(n,*_) in enumerate(book):
  x=71+i%10*335;y=d+306+i//10*48
  s+=badge(x,y,i+1,17,ink)+label(x+28,y+8,n,23,ink,1)
 for i in range(2):s+=legend62(54,d+423+i*52,list(palette.items())[8*i:8*i+8],(w-100)/8,22)
 render(out/'region.png' ,w,h,s+foot(w,h,'Contours at 20 m on proposed hills. The lines show space held for roads, rail and public paths. The heights and crossing structures still need a survey.'))
def compare(r):
 w=3000;d=942;h=1290
 s=header(w,'03     /     ONE SCALE','Three outlines with the names off','Each frame spans 12 km. Grey outside the smaller study marks land it never covered. The two tones separate dense and lower cover.')
 for j,t in enumerate([oldmap(),r,neighbourhoods('I')]):
  x=54+j*974;f=Frame(x,210,d,d,0,0,12)
  s+=simple(f,t,j==0)+bar(x+23,210+d-22,'2 km',d/6)
 s+=keys(w,1200)+credit(w,h,'C  /  Branch lines  /  Vigevano. Roof-cover cells of 160 m introduce steps on some large real blocks.')
 render(out/'beside.png',w,h,s)
def blind(r):
 w=2800;h=1670;d=878
 s=header(w,'04     /     OUTLINE TEST','Which one was drawn?','Three identical 12 km windows. The lower strip enlarges each 5 km approach at the same scale. Roads and rail stay visible.')
 for j,(t,p)in enumerate([(neighbourhoods('D'),(-2,2)),(neighbourhoods('I'),(-1,-1)),(r,(-1.5,1.2))]):
  x=54+908*j;f=Frame(x,204,d,d,0,0,12)
  s+=simple(f,t,mono=True)+bar(x+22,1061,'2 km',d/6)
  u=Frame(x,1110,d,437,*p,5);s+=simple(u,t,mono=True)+bar(x+22,1527,'1 km',d/5)
  s+=f.geom(B(*u.b),'none',ink,1.75)
 render(out/'blind.png',w,h,s+credit(w,h,'Some steps in real settlements come from 160 m reporting cells. See metrics for the key.'))
if __name__=='__main__':
 r=finalmap();q=basecol(r);compare(r);blind(r);full(r,q)

