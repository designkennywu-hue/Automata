"""Maia's highways and main roads, drawn by hand from Kenny's rules (1 Jan 2027). Kilometres, x east, y north.
Long straights, short bends. Each line: name, kind, corner points, reason for its bends."""
import numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt
ROADS=[
# highways: cross the whole map
('South Expressway','highway',[(-8,-.62),(-4.75,-1.58),(-3.35,-2.12),(-1.75,-3.68),(2.75,-3.62),(4.5,-4.12),(8,-4.72)],'under the city, past the stream mouths'),
('East Expressway','highway',[(4.45,8),(3.95,5.6),(3.33,4.1),(3.42,2.62),(4.62,1.1),(4.66,-2.0),(6.36,-4.95),(6.38,-6.15),(6.05,-8)],'valley floor, river bridge, hills'),
('North Bypass','highway',[(-8,2.32),(-4.75,2.28),(-3.0,3.05),(-.3,3.28),(2.1,2.98),(3.42,2.98)],'below Old Town, then the city edge'),
('Southwest Highway','highway',[(-8,-5.62),(-5.75,-4.72),(-4.35,-2.75),(-3.72,-1.98)],'stream valley'),
('North Highway','highway',[(-.48,8),(-.3,6.15),(-.84,4.3),(-.84,3.23)],'between the hills'),
# avenues
('Exchange Avenue','avenue',[(-8,-2.5),(-5.3,-1.97),(-4.72,-1.47),(-3.72,-1.45),(-3.0,-.94),(-.62,-.69),(.45,-.61),(2.62,-1.115),(3.0,-1.07),(4.1,-1.0),(4.66,-.9),(5.5,-.98),(8,-1.62)],'prison, works, court, mall'),
('Old Bridge Road','avenue',[(.55,3.18),(.60,1.95),(.97,1.28),(.925,.78),(.76,-.4),(.6,-2.03),(.42,-2.95),(.25,-3.65),(-.3,-5.3),(.28,-8)],'the old bridge, then the farm valley'),
('North Road','avenue',[(-.84,3.23),(-.84,2.3),(-.58,1.15),(-.33,.1),(-.2,-.64),(-.26,-1.2),(-.2,-1.9),(-.42,-2.85),(-.5,-3.66)],'bridge, east bank of the stream'),
('Weir Bridge Road','avenue',[(2.28,8),(2.28,6.3),(1.97,5.05),(2.2,3.9),(2.1,2.98),(1.87,2.1),(2.33,.95),(2.33,-.3),(2.62,-1.115),(2.5,-1.83),(2.45,-2.31),(1.85,-3.63),(1.5,-4.55),(1.35,-5.9),(1.1,-8)],'weir, bridge, mall, college'),
('Scales Road','avenue',[(-3.25,-2.22),(-.78,-1.9),(-.2,-1.9),(2.45,-2.31),(3.4,-2.44),(5.34,-3.05),(8,-3.72)],'stream crossings'),
('West Bridge Road','avenue',[(-8,1.62),(-5.0,1.48),(-3.6,1.5),(-2.9,1.15),(-2.5,.3),(-2.37,-.3),(-2.35,-.87),(-2.335,-1.45),(-2.25,-2.09),(-2.35,-3.1),(-1.95,-4.1),(-2.55,-5.3),(-2.62,-8)],'hill foot, bridge, hills'),
('Weavers Road','avenue',[(-2.15,8),(-2.12,6.3),(-1.9,5.2),(-2.2,3.85),(-2.08,3.13),(-1.93,2.2),(-1.58,1.6),(-.97,1.36),(-.58,1.15)],'tributary valley and its mouth'),
('Old Town Road','avenue',[(-8,5.3),(-6.45,4.8),(-5.6,3.98),(-5.22,3.78),(-4.51,3.35),(-3.45,3.2),(-2.9,2.72),(-2.35,2.25),(-1.93,2.2)],'town gates, stream bank'),
('North Bank Road','avenue',[(-.49,.77),(.2,.585),(.62,.778),(.93,.86),(1.5,1.03),(2.33,.58),(2.95,.5),(3.95,.66),(4.63,.72),(5.5,1.32),(6.5,1.52),(8,2.35)],'fort spur, weir'),
('Steps Avenue','avenue',[(-.71,1.72),(.72,1.73),(1.98,1.82),(2.55,1.72),(3.3,1.78),(4.07,1.8)],'below the hospital and the steps'),
('Hill Road East','avenue',[(3.42,2.98),(3.77,4.43),(3.99,4.72),(4.75,5.35),(5.09,5.75),(5.41,6.4),(5.72,7.36),(5.8,8)],'between ridges'),
('Ridge Road','avenue',[(8,5.6),(6.3,4.15),(5.65,3.1),(5.5,1.32),(5.3,.42),(5.12,-.5),(5.0,-.93),(5.12,-2.0),(5.34,-3.05),(5.05,-4.2),(4.95,-5.2),(5.5,-8)],'pit, river bridge'),
('Kiln Road','avenue',[(3.66,-.44),(3.74,-1.02),(3.72,-1.66),(3.4,-2.44),(3.45,-3.8),(3.12,-5.6),(3.35,-8)],'behind the mall, then the valley'),
# main streets
('Quay Street','street',[(-.29,-.13),(.84,.03),(1.61,-.14),(1.92,-.21),(2.35,-.34),(3.3,-.36),(3.9,-.47)],''),
('Market Street','street',[(-.24,-.34),(.77,-.34),(1.57,-.42)],''),
('Station Street','street',[(-.24,-1.02),(.69,-1.17),(2.15,-1.36),(2.57,-1.43),(3.1,-1.36),(4.1,-1.16)],''),
('South Station Street','street',[(-.22,-1.7),(.64,-1.68),(2.17,-1.8),(2.5,-1.83),(3.72,-1.66)],''),
('Climb West','street',[(1.61,-.14),(1.48,-.85),(1.40,-1.26)],''),
('Climb East','street',[(1.92,-.21),(2.0,-.51),(2.08,-.99),(2.15,-1.36),(2.17,-1.8),(2.11,-2.26)],''),
('Paper Street','street',[(.25,-.06),(.2,-.63),(.17,-1.09)],''),
('Carousel Road','street',[(1.27,-1.73),(1.17,-2.11),(1.02,-3.0)],''),
('Common Road','street',[(-.42,-2.85),(.42,-2.95),(1.02,-3.0),(2.13,-3.03),(3.42,-3.0)],''),
('Slip Road','street',[(3.95,.66),(3.9,.1),(3.9,-.47),(4.1,-1.0),(4.1,-1.16)],''),
('Mill Street','street',[(-2.8,-.92),(-2.85,-.5),(-2.4,-.64),(-1.45,-.5),(-.7,-.38),(-.24,-.34)],''),
('Copper Street','street',[(-2.66,-2.14),(-2.72,-1.7),(-.22,-1.52)],''),
('Scales Street','street',[(-1.45,-.5),(-1.4,-.77),(-1.28,-1.59),(-1.22,-1.96),(-1.33,-2.7),(-1.15,-3.68)],''),
('Founders Street','street',[(-1.9,-.82),(-1.78,-1.63),(-1.73,-2.02)],''),
('Bowling Street','street',[(-2.3,-2.6),(-1.33,-2.7),(-.42,-2.85)],''),
('Ferry Street','street',[(-3.6,1.5),(-3.47,1.0),(-3.42,.3),(-3.52,-.5),(-3.6,-1.37)],''),
('Cable Road','street',[(-4.88,3.15),(-4.88,2.29),(-5.0,1.48),(-4.6,.7),(-4.55,-.1),(-4.75,-.9),(-4.98,-1.69),(-5.0,-2.7),(-5.0,-3.67)],''),
('Ford Road','street',[(-5.35,8),(-5.45,5.6),(-4.97,3.93)],''),
('Spindle Street','street',[(-2.63,.58),(-1.98,.92),(-1.6,1.62)],''),
('Switchback Road','street',[(-2.93,1.17),(-2.6,1.75),(-2.35,2.25)],''),
('Court Street','street',[(1.5,1.03),(1.44,1.78),(1.72,2.1),(1.72,2.58),(1.55,3.06)],''),
('Garden Street','street',[(.0,.65),(-.08,1.73)],''),
('Canon Street','street',[(-.84,2.68),(.57,2.6),(1.72,2.58),(1.98,2.52)],''),
('East Halt Street','street',[(3.1,.52),(3.15,1.77)],''),
('Pool Street','street',[(2.3,1.2),(3.12,1.18),(4.58,1.16)],''),
('Reservoir Road','hill',[(-.84,4.05),(-.45,3.75),(.0,3.62),(.38,3.78),(.85,3.66),(1.3,3.5),(1.75,3.68),(2.18,3.62)],'follows the ridge foot'),
('Quarry Road','hill',[(3.62,3.85),(4.05,3.52),(4.45,3.6),(4.9,3.38),(5.3,3.42),(5.65,3.1)],'follows the ridge foot'),
('Farm Road','hill',[(-5.9,-4.78),(-5.45,-5.12),(-4.7,-5.2),(-4.1,-5.0),(-3.4,-5.1),(-2.42,-5.05),(-1.9,-4.75),(-1.2,-4.5),(-.15,-4.85)],'over the south hills'),
('Drovers Road','avenue',[(.6,-2.03),(1.95,-2.86),(3.45,-3.8)],'old country road, older than the grids'),
('Old Mill Way','street',[(-1.9,-.82),(-.78,-1.9)],'old road from the west bridge'),
('Fort Street','street',[(-.58,1.15),(.18,.60)],'old road to the bridge'),
('College Road','street',[(-.15,-4.85),(.75,-4.5),(1.5,-4.55),(3.28,-4.75),(4.98,-4.72),(6.34,-5.0)],''),
]
RAD=dict(highway=420,avenue=170,street=60,hill=90)
def fillet(c,R):
 """Straight runs with a short round bend at each corner."""
 c=[np.array(q,float)for q in c];out=[c[0]]
 for a,b,d in zip(c,c[1:],c[2:]):
  u,v=a-b,d-b;lu,lv=np.hypot(*u),np.hypot(*v);u/=lu;v/=lv;th=np.arccos(np.clip(u@v,-1,1));t=R/np.tan(th/2);t=min(t,.42*lu,.42*lv)
  p,q=b+u*t,b+v*t;n=max(3,int(np.degrees(np.pi-th)/3)+2);s=np.linspace(0,1,n)[:,None];out+=list((1-s)**2*p+2*s*(1-s)*b+s*s*q)
 return LS(out+[c[-1]])
def build():
 L=[[n,k,fillet(np.array(c)*1000,RAD[k]),why]for n,k,c,why in ROADS]
 # every end meets the road it was drawn to
 for i,r in enumerate(L):
  c=np.array(r[2].coords)
  for e in(0,-1):
   if max(abs(c[e]))>7400:continue
   o=sorted(((q[2].distance(Pt(c[e])),j)for j,q in enumerate(L)if j!=i))[0]
   if o[0]<160:g=L[o[1]][2];c[e]=g.interpolate(g.project(Pt(c[e]))).coords[0]
   else:print('open end',r[0],np.round(c[e]/1000,2))
  r[2]=LS(c)
 return L
