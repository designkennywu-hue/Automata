"""Three early purchase strategies on the same survey. Labels stay off the land."""
from basin62 import *
mist='#f3eee0';forest='#94b395';wet='#60a7bd';asphalt='#414c54';townink='#747778';outerink='#baa89d';copper='#bc5432';streetink='#a47850';trackink='#49334e'
def getroad(i,a,b):
 g=(roads+railways)[i]
 return substring(g,g.project(P(a)),g.project(P(b)))
def acquire(i,a,b,r):
 return margin(getroad(i,a,b),r)
def settle(lines,free,q):
 a=np.zeros(len(q['plots']),dtype=bool)
 for j,x,y,w in lines:a|=sh.contains_xy(acquire(j,x,y,w),*q['xy'].T)
 return join(q['plots'][a]).intersection(free)
core=[(0,(.23,.55),(.2,-1.7),.59),(1,(-1.95,-.7),(2.7,-.86),.6),(5,(.2,1.49),(1.7,.9),.42),(6,(2,.76),(1.6,-2.36),.39)]
rural=[(0,town,(-4.24,3.05),.42),(8,(-4.72,-4.47),(-4.45,-4.26),.17),(3,(-1.9,3.31),(-1.7,3.97),.15),(2,(-5.52,1.3),(-4.3,1.41),.12),(9,(4.6,1.2),(5.1,2.7),.14),(10,(1.9,-4.1),(2.5,-4),.13)]
buys=[
 ([(1,(-3.89,-1.3),(3.81,-1.1),.74),(7,(-2,-2),(3.08,-2.26),.53),(2,(-1.74,.92),(.25,.53),.33),(5,(1.4,1.3),(3,.5),.39)],[(1,(-5.8,-1.92),(-4.1,-1.44),.33),(13,(-3.21,-2),(-1.2,-3.1),.33),(15,(3,.6),(3.6,-2.42),.38),(5,(3,.5),(5.91,1.45),.31),(0,(.35,-2),(-.14,-3.6),.48),(6,(2,1),(2.6,1.6),.29)]),
 ([(21,(-3.55,-1.6),(-.38,-1),.41),(7,(-1.68,-1.9),(1.6,-1.72),.48),(15,(3.6,.55),(3.5,-2.31),.42),(11,(-.35,2.52),(-.33,.1),.35),(5,(-.2,1.4),(3.2,.58),.42),(0,(.2,-1.77),(.21,-2.79),.37),(3,(-2,.25),(-2,-1.77),.29),(2,(-2.67,1.21),(-1.81,.9),.34)],[(2,(-4.2,1.4),(-3,1.15),.24),(3,(-1.8,2.06),(-1.89,3.23),.22),(1,(-5.3,-1.67),(-3.36,-.84),.3),(6,(1.56,-2.2),(1.58,-4),.28),(7,(-3.03,-2.03),(-1.96,-1.84),.19),(4,(1.51,1.86),(1.92,3.25),.31),(10,(-1.67,-4.23),(.61,-3.7),.2),(18,(4,-1.51),(5.68,-.62),.3),(3,(-1.59,-2.29),(-1.48,-3.09),.36),(15,(3.37,-2.15),(2.98,-3.82),.26),(6,(2.46,1.57),(2.91,2.31),.23),(11,(-.46,2.69),(-.44,4.18),.23),(9,(4.48,-1.9),(4.37,-3.89),.21)]),
 ([(3,(-1.82,3.26),(-1.27,-2.57),.4),(11,(-.5,3.42),(-.4,-.5),.55),(0,(-1.44,1.56),(.3,-1),.43),(19,(-2,2.15),(.5,1.6),.4),(4,(1.75,3.2),(.7,.72),.55),(7,(-.44,-1.52),(1.8,-1.78),.51)],[(3,(-1.9,3.4),(-1.7,4.77),.25),(12,(-2.65,3),(-.33,3.06),.22),(6,(2.26,1.5),(3.6,3.8),.32),(15,(3.4,0),(3.58,-2.5),.39),(0,(.24,-2.22),(-.23,-4.83),.24),(10,(-1.9,-4.1),(1.42,-4.21),.27),(21,(-4.6,-2.1),(-1.88,-1.09),.38)])]
def sketch(i):
 q=base()
 free=frame.difference(join([q['steep'],water.buffer(.043),*[margin(g,.038) for g in ways]]))
 a,b=buys[i];d=settle(core+a,free,q)
 g=settle(b+rural,free,q);u=join([d,g])
 return dict(dense=d,sub=g.difference(d),built=u,wood=q['wood'].difference(u),water=water,flow=flows,highway=ways,road=roads,rail=railways)
def simple(f,r,old=False,mono=False):
 s=box(f.x,f.y,f.w,f.h,mist)
 if old:
  s=box(f.x,f.y,f.w,f.h,'#deded6')+f.geom(B(-4,-4,4,4),mist)
 s+=f.geom(r.get('scrub',[]),'#cdd6af')+f.geom(r['wood'],forest)+f.geom(r['built'],outerink)+('' if mono else f.geom(r['dense'],townink))+f.geom(r['water'],wet)+f.geom(r.get('flow',[]),'none',wet,.69)
 for layer,col,w in [('road',streetink,1.2),('highway',copper,2.8),('rail',trackink,1.8)]:
  g=r[layer];w*=f.p/65
  s+=f.geom(g,'none',snow,w+.9)+f.geom(g,'none',col,w)
  if layer=='rail':s+=f.geom(g,'none',snow,w*.45,'stroke-dasharray="4 4"')
 return f.border(s)
def keys(w,y):
 s=''
 for i,(n,c) in enumerate([('Dense',townink),('Lower cover',outerink),('Woods',forest),('Water',wet),('Through road',streetink),('Highway',copper),('Rail',trackink)]):
  x=46+i*(w-90)/7;s+=box(x,y-17,24,17,c)+label(x+34,y,n,19,ink,1)
 return s
def studies():
 w=2640;h=2310
 s=head(w,'Where did the land change hands?','Three trials at left. Read across each row against the same three real maps.  •  North up    /    12 km each','B62     /     01')
 data=[neighbourhoods(k)for k in 'IDT']
 a=Atlas('T');b=rect(*xy('T',*refs62['T'][:2]),6000)
 built=join(sh.buffer(np.concatenate([a.read(n,b,True)[2] for n in ('built','site')]),0))
 # Union in UTM, then localise the result.
 data[2]['built']=sh.transform(built,lambda v:(v-np.array(xy('T',*refs62['T'][:2])))/1000)
 for i in range(3):
  m=sketch(i);print(i,m['built'].area,m['dense'].area,flush=True)
  for j,r in enumerate([m,*data]):
   x=46+644*j;y=222+665*i
   s+=label(x,y-12,(['01    Long quay','02    Branch lines','03    Upper mills'][i]if not j else refs62['IDT'[j-1]][2]),23,teal if not j else ink,1)
   s+=simple(Frame(x,y,620,620,0,0,12),r,mono=True)+bar(x+18,y+600,'2 km',620/6)
 s+=label(46,2218,'Clay = settled land    /    Green = wood or park    /    Blue = water    /    Ochre = roads    /    Red = highways    /    Plum = rail.     Puli uses mapped land use because many roofs are missing.',22)
 render(out/'sketches.png',w,h,s+credit(w,h,'B60 windows expanded to 12 km. Mapped gaps may include missing features.'))
if __name__=='__main__':studies()
