"""The station, exchange and river path on the south bank."""
from details62 import *
def financial():
 r=finalmap();q=basecol(r)
 w=2440;h=1590;d=1835
 s=header(w,'09     /     MONUMENT INSIDE CITY','The bank above the old freight yard','Use the existing core and riverfront. Keep the single towers and public square. Leave the repeated low roofs behind.')
 f=Frame(54,210,d,1224,1.28,-.4,3.04)
 avenue=roads[1];a=substring(avenue,avenue.project(P(.86,-.68)),avenue.project(P(2.27,-.92)))
 urban=r['ds'][0]
 def stripe(w):return a.buffer(w,cap_style='flat').intersection(urban)
 zone=stripe(.142).difference(stripe(.025))
 mid=stripe(.261).difference(stripe(.142))
 g=landpaint(f,r,q)+townpaint(f,r)
 g+=f.geom(urban,'#d8b79c')+f.geom(mid,'#bf7754')+f.geom(zone,'#853e2c')+f.geom(stripe(.025),'#ffe5ad')
 g+=f.geom(pick(r['local'],B(*f.b)),'none',snow,3.75)
 g+=transit(f,r)
 # A lower walk follows the outer bank, linked to the avenue via two openings.
 shoreline=channel.offset_curve(-.136)
 section=substring(shoreline,shoreline.project(P(.2,-.1)),shoreline.project(P(2.56,-.2)))
 north=about(section,1.48,.2);south=about(a,1.52,-.73)
 route1=bend([pair(north),(1.33,.01),(1.42,-.24),(1.46,-.57),pair(south)])
 route2=bend([pair(about(section,2,-.03)),(1.92,-.315),pair(about(avenue,1.9,-.85))])
 g+=haloed(f,[section,route1,route2],4,pine)
 # Key dimensions are reserved bands, not individual tower footprints.
 square=B(1.43,-.70,1.55,-.59)
 g+=f.geom(square,'#fee9ae',umber,1.6)+circle(*f.pos(1.495,-.645),8,ink)
 for i,(p,n)in enumerate([((.74,-.6),'Market'),((1.48,-.514),'Statue square'),((.52,.85),'Hill fort'),((1.68,.084),'Bank walk'),((1.5,-1.39),'Central'),((.84,.68),'Old bridge')]):
  g+=tag(f,p,n,25)
 for j,(x,y,t) in enumerate([(1.12,-.633,'112 m'),(1.68,-.88,'174 m'),(1.95,-.773,'130 m')]):
  g+=circle(*f.pos(x,y),11,gold,snow,3)+tag(f,(x,y-.069),t,20)
 s+=f.border(g)+bar(89,1402,'500 m',f.p*.5)
 for j,(n,t,c)in enumerate([
 ('01   Walk down','Keep two routes to the water past the statue. Low shops give the bank a public face.',pine),
 ('02   Rise at the avenue','A 50 m street passes the square. Hold up to 117 m behind each kerb for towers. Three heights are proposals.','#853e2c'),
 ('03   Step down','Use the next 119 m for 18–36 m offices. Behind them, keep narrow shop and house lanes at 6–15 m.','#bf7754'),
 ('04   Meet the tracks','Two crossings link station hotels to workshops. Preserve loading access on the south.',siteink),
 ('05   Keep the weather','Rain can travel across the entire region. No permanent rain zone at the exchange.',mut)]):
  x=1936;y=273+j*233;s+=label(x,y,n,29,c,1)+paragraph(x,y+45,t,36,23,31)
 s+=foot(w,h,'E01 Gangnam and S1–2 Yeoksam    /    86 and 117 m bands in the reference. Use 4, 6 and 8 m lanes with small plots behind. Heights remain design choices.')
 render(out/'exchange.png',w,h,s)
 print('section wet',section.intersection(water).length,'tower footprints',[(p,urban.contains(P(p)),zone.contains(P(p)))for p in [(1.12,-.633),(1.68,-.88),(1.95,-.773)]])
if __name__=='__main__':financial()
