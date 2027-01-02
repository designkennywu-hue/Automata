"""All B70 maps use the same network, even in the unlabelled test."""
from window70 import *
V,H,book,walks,land70=load70('plan')
vintage=samples70()
source=json.loads((out70/'sources.json').read_text())
def finishSheet(name,w,h,s,footnote,osm=False):
 line=credit(w,h,footnote)if osm else foot(w,h,footnote).replace('B62','B70')
 render(out70/(name+'.png'),w,h,s+line)
def plan(f,before=False,titles=False,dots=True):
 m.r,m.R,m.paths,m.E=(r,R,paths,E)if before else (land70,V,walks,H)
 if not dots:m.E={}
 s=m.land(f,False,titles)
 if not before:s+=f.geom(list(land70['reserves'].values()),'#f4e0b3','#b4905f',1.0)
 return s+m.transit69(f,m.R)
def naked(f,data,landform=False):
 z=box(f.x,f.y,f.w,f.h,snow)
 if landform:z+=f.geom(water,'#c6e0e5')+f.geom(tracks,'#e3dce6')
 return z+street(f,data,True,True)
def regions():
 d=4432;w=d+108;h=d+579
 f=Frame(54,214,d,d,0,0,12)
 s=header(w,'B70     /     REGIONAL PLAN','Maia     /     From the old gate to the river','12 × 12 km     •     North up     /     26.71 km² built     /     A gold line follows the road between the two markets.')
 z=plan(f,dots=False)+f.geom(trip,'none','#733b2d',5.1)+f.geom(trip,'none','#ffea84',2.9)
 for i,g in enumerate(r['ds']):
  p=sh.maximum_inscribed_circle(g,tolerance=.005).coords[0]
  z+=badge(*f.pos(*p),i+1,23,ink)
 for pos,t in [((-4.34,3.58),'WALLED MARKET'),((-3.39,1.84),'Vineyards'),((-.985,.29),'Meadow park'),((1.59,3.861),'Reservoir'),((.515,-4.825),'South dairy'),((5.155,-2.46),'East fields'),((-.08,4.31),'High pass'),((-2.4,3.987),'Mill valley'),((1.225,-4.582),'College'),((4.637,.421),'East ford'),((3.035,-2.59),'Old clay pit')]:
  z+=tag(f,pos,t,33,pine)
 z+=tag(f,(.414,.885),'Fort',26,ink)+tag(f,(.644,-1.293),'Central',26,siteink)
 s+=f.border(z)+ruler69(f,1000)
 s+=legend62(65,d+282,[('City','#bdcaca'),('Exchange','#e1a07f'),('Suburb','#dfcbb7'),('Village','#c7997c'),('Site','#c6b7c8'),('Farm','#e9dfb7'),('Forest','#91b59a'),*k69,('Bank walk',quayInk)],277,26)
 for i,n in enumerate(names69[:20]):
  x=82+i%5*871;y=d+349+i//5*48
  s+=badge(x,y-9,i+1,19,ink)+label(x+37,y,n,29,ink,1)+label(x+366,y,['First lanes','Market','Railway','Estates','Finance'][b68['record'][i]['phase']-1],22,mut)
 finishSheet('region',w,h,s,'Maia     /     The street plan and the size of the region await Kenny’s decision.')
 d=3990;w=d+108;h=d+356;f=Frame(54,214,d,d,0,0,12)
 s=header(w,'B70     /     STREET NETWORK','Streets only','12 × 12 km     •     The same roads, from highway to courtyard, without names, plot lines or land colour.')
 s+=f.border(naked(f,V))+ruler69(f,1000)
 finishSheet('streets-only',w,h,s,'North up     /     Two carriageways per motorway. A crossing on paper does not set a level.')
def blind():
 w=3630;h=3210;d=675
 s=header(w,'B70    /    RECOGNITION','Twenty districts without names','One kilometre across every square. Pale blue shows water. Pale violet shows the railway. The letter key is in metrics.md.')
 for i,j in enumerate(order):
  x=54+711*(i%5);y=218+732*(i//5)
  f=Frame(x,y,d,d,*centres[j],1)
  s+=f.border(naked(f,V,True))+label(x,y+d+36,chr(65+i),29,ink,1)+bar(x+494,y+d+35,'100 m',67.5)
 finishSheet('districts',w,h,s,'The drawing leaves out names, land uses, district edges, plots and paths. North up.')
def changes():
 d=1850;w=3890;h=2710
 s=header(w,'B70     /     DENSE CITY','Where the small streets go','8 km across each map. The street scale stays the same from the older drawing to this one. The four pairs below are one kilometre across.')
 for j,v in enumerate([R,V]):
  x=54+j*1930
  f=Frame(x,260,d,1670,0,-.1,8)
  s+=label(x,235,['B69     /     Original side streets','B70     /     Through streets and courts'][j],30,ink,1)
  s+=f.border(plan(f,not j,dots=False))+ruler69(f,500)
  for i,k in enumerate([9,12,6,7]):
   t=x+466*i;f=Frame(t,2017,449,449,*centres[k],1)
   s+=label(t,1993,names69[k],25,pine,1)+f.border(naked(f,v,True))+ruler69(f,100)
 s+=legend62(62,2560,k69,451,27)
 finishSheet('before-after',w,h,s,'North up     /     Main colours are held across both drawings. The four details use street width only.')
if __name__=='__main__':blind();changes();regions()
