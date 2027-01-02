from local63 import *
from plots63 import attach
p=Plan(loadplan(63));p.units=np.r_[p.units,[p.wall]];z=p.z
real=observed();v=vec(z['titles']);m=np.array(z['front']);old=vec(loadplan()['titles']);tree=sh.STRtree(v)
occ=vec([u['geometry']for u in z['holdings']]);uses=np.array([h['use'] for h in z['holdings']])
pal={'Wet shelf':'#91bb82','Basin water':'#529cb9','Pump embankment':'#c3a17b','Overflow meadow':'#b1ce9b','Rail garden':'#81b48d','Garden plots':'#aacc92','River park':'#a3be96','Sports ground':'#9eb595','Orchard':'#bec689','Service yard':'#c5bbba','Forecourt':'#edc286','Freight yard':'#b1b1b3','Waterworks':'#94b9c3','Burial ground':'#87a897','Pasture':'#d7d8a3'}
focus=[(1.472,-.55),(.535,-.456),(.32,.88),(-.355,-.235),(-1.756,-.659),(-.42,2.172),(.825,1.74),(1.904,.787),(3.091,.555),(.67,-1.234),(-2.452,-1.116),(-1.652,-1.581),(-2.296,1.09),(2.953,-1.605),(.314,-2.078),(1.453,-1.972),(2.945,-.663),(-1.982,.414),(-.907,-.785),(2.723,1.217)]
codes='S1 S4 D1 I3 J3 J4 S2 T3 I4 Shibuya D3 T7 J2 Concord D2 Glass D4 Garten T2 Nord'.split()
roster=[(p.names[i],codes[i],xy0)for i,xy0 in enumerate(focus)]+[('Reservoir','Elk Grove',(1.696,2.728)),('Cable edge','D5',(-4.128,-1.484)),('South dairy','D6',(.02,-4.971)),('Old Town','D7',(-4.26,3.06)),('Weavers','Vale',(-1.66,4.69)),('East fields','I6',(5,-2.517)),('College','J5',(1.46,-4.15)),('East bank','S3',(1.375,.033))]
def survey(v0,pt0):
 a,b=pt0;f=B(a-.5,b-.5,a+.5,b+.5)
 lines=[l for k in c.ranks[2:]for l in v0[k]if f.intersects(l)]
 if not lines:return []
 gs=sh.get_parts(sh.union_all(lines,grid_size=.000001));faces=sh.get_parts(sh.polygonize(gs));sizes=sh.area(faces)*1e6
 return q3(sizes[sh.contains(f,faces)&(sizes>=500)])
def data():
 rows=[];rr=[('North Sacramento','[Design guide p.14](https://www.cityofsacramento.gov/content/dam/portal/cdd/Planning/Urban-Design/Design-Review/North-Sac-Design-Guidelines.pdf#page=14)','50 × 100–130 ft, about 15.2 × 30.5–39.6 m','Garden streets and estates','Adjust the front to each bend, split deeper plots'),('New York R4-1','[Zoning handbook](https://www.nyc.gov/assets/planning/download/pdf/about/publications/zonehand.pdf#page=7)','25 ft minimum width, 7.62 m','Small frontages','Width precedent only. Compare Gangnam and Ximending in the B60 register.')]
 for j,(name,k,xy0)in enumerate(roster):
  src=real[k];x,y=src['pos'];ma=survey(p.net,xy0);re0=survey(src,(0,0))
  f=B(xy0[0]-.5,xy0[1]-.5,xy0[0]+.5,xy0[1]+.5)
  ids=tree.query(f,predicate='contains')
  def fields(v,b):
   v=np.asarray(v);return q3(1e6*sh.area(v[sh.contains(b,v)]))if len(v)else []
  item=dict(district=name,source=src['name'],point=xy0,sourceCentre=[x,y],maiaBlocks=ma,realBlocks=re0,titles=q3(1e6*sh.area(v[ids])),frontM=q3(m[ids,6]),fields=fields(p.farm,f),realFields=fields(src['field'],B(-.5,-.5,.5,.5)))
  rows.append(item)
  rr.append((src['name'],f'[1 km window]({uri(x,y)})','Closed street blocks '+show(re0)+' m²',name,'Preserve B71 alignments. Vary the depth of street plots.'))
 refs('B63 · Address comparisons',rr)
 write(out/'scale.json',rows)
 return rows
def laid(f,old0=False,neutral=False):
 z0=box(f.x,f.y,f.w,f.h,snow)if neutral else p.land(f,True)
 if not neutral:
  for u,col in pal.items():z0+=f.geom(pick(occ[uses==u],f),col)
  for g in [*z['civic'].values(),*[h for d in z['grounds'].values() for h in d.values()]]:z0+=f.geom(G(g),'#9ec884','#659569',1)
  z0+=f.geom(G(z['civic']['College']),'#a29bbb')
 a0=pick(old if old0 else v,f)
 z0+=f.geom(a0,'#f7f7f0' if neutral else '#faf4df','#809290' if neutral else '#b8a98e',max(.85,f.p*.00035))
 return z0+p.street(f,neutral)
def duos(rows):
 for j in range(7):
  w,h=3490,2220
  s=page(w,'63    /    CITY '+str(j+1),'The street and the plot     /     '+str(4*j+1).zfill(2)+' – '+str(4*j+4).zfill(2),'One kilometre per square. Cream shows planned plots, grey shows mapped roofs where available. Below each map are closed block areas in m² at 10%, 50% and 90%.')
  for i in range(4):
   n=i+4*j;name,k,xy0=roster[n];x=45+i%2*1720;y=260+i//2*979
   for b in range(2):
    f=Frame(x+b*830,y,805,805,*(xy0 if not b else (0,0)),1)
    label0=name if not b else real[k]['name']
    s+=label(f.x,y-22,label0,32,teal if not b else ink,1)+label(f.x+802,y-21,'MAIA' if not b else 'OSM',20,mut,1,'end')
    s+=f.border(laid(f) if not b else osm(f,real[k]))+scale(f)
    s+=label(f.x,y+843,'Blocks    '+show(rows[n]['realBlocks' if b else 'maiaBlocks']),24,ink,1)
    s+=label(f.x,y+882,('Fields    '+show(rows[n]['realFields'])+' m²')if b else 'Frontage    '+show(rows[n]['frontM'])+' m      •      Plot    '+show(rows[n]['titles'])+' m²',21,mut)
  finish(f'pairs-{j+1}',w,h,s,'North up. Excludes blocks below 500 m². Dash means no complete observations. Scale data and map centres in scale.json.')
def blind():
 w,h=3560,3150
 s=page(w,'63    /    UNNAMED','Can you find the freight gate, the Exchange and the market?','Each square is one kilometre across. Only the road lines, railway and parcel edges remain. Read across in letter order. The key is in metrics.md.')
 order=[16,0,4,18,9,10,6,12,3,8,11,5,15,1,19,13,17,2,14,7]
 for j,i in enumerate(order):
  x=46+j%5*697;y=210+j//5*721;f=Frame(x,y,668,668,*focus[i],1)
  s+=f.border(laid(f,neutral=True))+label(x,y+702,chr(65+j),24,ink,1)+scale(f)
 finish('blind',w,h,s,'The district centres and patches are independent of the 1 km comparison squares.')
def focus0():
 w,h=3230,2350;s=page(w,'63    /    CLOSER','From placeholder parcels to street fronts','Each pair spans 340 m. Before on the left, new plots on the right. Red dots mark the frontage point. A side street can carry a second set of doors.')
 for j,(n,xy0) in enumerate([('Exchange',(1.42,-.5)),('Ink Court',(-.80,-.66)),('East Halt',(2.5,1.18)),('Spindle',(-1.897,.44)),('Weavers',(-1.63,4.67)),('Old Town',(-4.26,3.06))]):
  x=44+j%2*1594;y=263+j//2*674
  s+=label(x,y-19,n,27,ink,1)
  for i in range(2):
   f=Frame(x+783*i,y,766,580,*xy0,.34);d=laid(f,not i)
   if i:
    for k in tree.query(B(*f.b)):d+=circle(*f.pos(*m[k,3:5]),4,red,snow,1)
   s+=f.border(d)+scale(f,50)
 finish('plots',w,h,s,'The street reserve is unchanged. The empty centres of deep blocks are shared backs, service courts and planting strips.')
if __name__=='__main__':duos(data());blind();focus0()
