"""B62. Survey lines and drained holdings precede any town boundary. All units km."""
from test62 import *
from scipy.interpolate import CubicSpline,PchipInterpolator
from scipy.ndimage import map_coordinates,distance_transform_edt
import contourpy
from shapely.ops import nearest_points
P=sh.Point
L=sh.LineString
B=sh.box
def pair(a):return np.array(a.coords[0])
def seq(t):return np.array([list(map(float,p.split(',')))for p in t.split()])
def bend(t):
 a=seq(t) if isinstance(t,str) else np.array(t)
 d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(a,axis=0),axis=1))]
 return L(CubicSpline(d,a,bc_type='natural')(np.unique(np.r_[d,np.arange(.017,d[-1],.017)])))
def ribbon(t):
 # Third ordinate records half-width at a bend.
 a=seq(t);line=bend(a[:,:2]);d=np.array([line.project(P(x,y))for x,y,w in a])
 xy=np.array(line.coords);v=np.gradient(xy,axis=0)[:,::-1]*[1,-1]
 u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(xy,axis=0),axis=1))]
 h=PchipInterpolator(d,a[:,2])(u)
 n=v*(h/np.linalg.norm(v,axis=1))[:,None]
 return line,sh.Polygon(np.r_[xy+n,(xy-n)[::-1]]).buffer(0)
def about(g,x,y):return g.interpolate(g.project(P(x,y)))
def margin(g,w):return g.buffer(w,quad_segs=4)
def polygon(t):return sh.Polygon(seq(t)).buffer(0)
market=(.70,-.65);fort=(.34,.79);town=(-4.26,3.06)
# The Pegnitz bend retained through the centre, broad gravel shoals on either side.
channel,bed=ribbon('-6.5,.72,.09 -5.76,.25,.081 -5.13,-.2,.14 -4.82,-.19,.083 -4,.26,.064 -3.22,.53,.138 -2.9,.49,.081 -2.16,-.2,.117 -1.78,-.36,.058 -1.13,-.14,.054 -.52,-.09,.064 0,0,.047 .48,.38,.058 .75,.58,.045 1,.65,.06 1.48,.41,.071 2,.01,.096 2.63,-.05,.051 3.24,-.2,.083 3.82,-.38,.128 4.31,-.07,.074 4.85,.43,.145 5.5,.26,.104 6.5,.96,.066')
arms=[ribbon(t) for t in [
 '-5.95,.4,.031 -5.43,-.22,.02 -5.33,-.46,.038 -4.98,-.66,.022 -4.28,-.27,.048 -3.94,.25,.033',
 '-4.69,-.13,.04 -4.24,.44,.022 -3.48,.81,.051 -3.06,.7,.023 -2.78,.43,.041',
 '2.97,-.1,.025 3.51,-.05,.056 3.93,-.14,.026 4.39,.28,.036 4.89,.44,.034',
 '3.67,-.31,.053 4.13,-.52,.023 4.31,-.45,.043 4.94,.07,.035 5.43,.24,.022',
 '-1.23,-.22,.017 -1.06,.27,.022 -1.28,.91,.014 -1.53,1.32,.021 -1.33,1.93,.016 -1.02,2.38,.013 -1.35,3.25,.023 -1.16,4.44,.014 -1.48,5.3,.013 -1.09,6.5,.008',
 '-1.42,1.57,.011 -2.29,1.85,.008 -2.98,2.47,.013 -3.58,2.38,.007 -4.13,2.60,.012 -4.7,2.85,.009 -5.18,3.44,.012 -5.47,3.57,.008 -6.4,4.07,.008',
 '2.51,-.08,.012 2.56,.53,.014 2.14,1.28,.01 2.31,1.64,.012 2.19,2.21,.01 2.56,3.17,.008 2.32,4.12,.006 2.89,5.48,.006 2.98,6.5,.005',
 '-2.61,.29,.012 -2.8,-.55,.015 -2.54,-1.08,.01 -2.73,-1.63,.011 -3.53,-2.36,.015 -3.68,-3.29,.009 -4.15,-4.02,.008 -4.12,-6.4,.005',
 '3.34,-.25,.018 3.75,-1.44,.013 3.31,-2.36,.01 3.76,-3.28,.011 3.55,-4.31,.007 4.26,-6.4,.007',
 '-.34,-.1,.009 -.53,-.68,.01 -.37,-1.64,.012 -.82,-2.47,.01 -.6,-3.68,.009 -1.02,-4.88,.011 -.65,-6.4,.005']]
bars=[polygon(t) for t in ['-3.59,.43 -3.22,.57 -3.02,.53 -3.17,.48 -3.27,.47','3.56,-.36 3.77,-.32 3.99,-.36 3.81,-.45 3.68,-.39','4.59,.3 4.78,.48 5.06,.44 4.92,.38 4.81,.39']]
water=join([bed,*[a[1]for a in arms]]).difference(join(bars)).intersection(frame)
flows=[channel,*[l for l,g in arms]]
# Entries, passes and through routes. The bridge is part of the old road itself.
maintext=[
 '-6.54,4.44 -5.62,4.11 -5.1,3.63 -4.68,3.4 -4.26,3.06 -3.91,2.91 -3.12,2.77 -2.47,2.26 -2.12,1.82 -1.53,1.6 -1.19,1.23 -.55,1.08 -.04,.68 .25,.53 .53,.69 .68,.72 .81,.59 .86,.34 .75,-.06 .70,-.65 .29,-1.55 .15,-2.12 .23,-2.87 -.14,-3.78 -.33,-4.68 .15,-5.83 .18,-6.5',
 '-6.32,-1.92 -5.43,-1.69 -4.25,-1.44 -3.13,-.86 -2.06,-.72 -1.14,-.89 -.38,-.49 .17,-.51 .7,-.65 1.38,-.76 2.46,-.95 3.24,-.88 4.28,-1.33 5.18,-1.31 6.41,-1.81',
 '-6.5,1.96 -5.6,1.28 -4.23,1.35 -3.34,1.13 -2.47,1.31 -1.7,.92 -.93,.44 -.29,.29 .25,.53',
 '-1.84,6.37 -1.81,5.2 -1.64,4.26 -1.9,3.27 -1.72,2.27 -1.53,1.6 -1.98,.53 -2.06,-.72 -1.82,-1.87 -1.26,-2.57 -1.44,-3.18 -2.17,-4.27 -2.3,-5.44 -2.11,-6.4',
 '1.89,6.32 1.98,5.44 1.74,4.49 1.91,3.03 1.65,2.3 1.43,1.48 .68,.72',
 '6.44,2.35 5.74,1.41 4.8,1.19 3.63,.55 2.84,.51 2.04,.72 1.43,1.48 .44,1.63 -.55,1.08',
 '4.97,6.4 4.13,4.65 3.29,3.87 3.08,2.67 2.52,1.64 2.04,.72 2.18,-.36 2.46,-.95 2.05,-1.71 1.52,-2.62 1.61,-4.14 1.02,-5.19 1.18,-6.5',
 '-6.45,-4.55 -5.31,-4.21 -4.33,-3.48 -3.19,-2.01 -1.82,-1.87 -.69,-1.55 .29,-1.55 1.07,-1.85 2.05,-1.71 3.54,-2.41 4.63,-2.7 6.5,-3.32',
 '-4.6,6.43 -4.7,4.85 -4.26,3.06 -4.23,1.35 -3.96,.17 -4.25,-1.44 -4.33,-3.48 -4.67,-4.46 -4.78,-6.52',
 '6.43,4.53 5.07,3.14 4.8,1.19 4.53,-.13 4.28,-1.33 4.63,-2.7 4.34,-4.05 4.98,-6.48',
 '-6.51,-5.33 -4.67,-4.46 -3.5,-4.59 -2.17,-4.27 -.14,-3.78 .61,-3.74 1.61,-4.14 2.91,-3.97 4.34,-4.05 6.42,-4.62',
 '-.54,6.46 -.25,5.19 -.67,3.13 -.35,2.39 -.55,1.08 -.29,.29 -.38,-.49 -.69,-1.55 -1.26,-2.57',
 '-3.12,2.77 -2.47,3.33 -1.9,3.27 -.67,3.13 .65,2.95 1.91,3.03 3.08,2.67 5.07,3.14',
 '-4.25,-1.44 -3.19,-2.01 -2.54,-2.69 -1.44,-3.18 .23,-2.87 1.52,-2.62 2.77,-2.54 3.54,-2.41',
 '.17,-.51 .13,-1.03 -.69,-1.55',
 '3.63,.55 3.24,-.88 3.54,-2.41 2.91,-3.97 2.72,-5.29 3.1,-6.54',
 '-3.34,1.13 -2.93,.31 -3.13,-.86 -3.19,-2.01',
 '2.52,1.64 3.39,1.22 4.8,1.19',
 '6.4,-.47 5.38,-.72 4.28,-1.33 3.71,-1.84 2.05,-1.71',
 '-2.47,1.31 -2.12,1.82 -1.72,2.27 -.35,2.39 .44,1.63']
roads=list(map(bend,maintext))
railways=[bend(t)for t in [
 '-6.55,3.08 -5.23,2.73 -4.3,2.57 -3.15,2.16 -2,1.1 -1.21,-.31 -.37,-1.01 .7,-1.24 2.35,-1.38 3.72,-1.14 5.44,-1.79 6.5,-2.38',
 '-6.5,-2.64 -5.07,-2.34 -3.01,-1.31 -1.72,-1.08 -.37,-1.01',
 '2.35,-1.38 3.21,-1.87 3.96,-3.22 4.07,-4.74 3.63,-6.5']]
ways=[bend(t)for t in [
 '-6.5,-.72 -5.28,-.96 -3.48,-1.67 -2.3,-2.45 -.55,-3.37 .64,-3.42 1.99,-3.14 3.25,-3.11 4.72,-3.59 6.54,-3.88',
 '3.67,6.53 3.42,4.88 2.78,3.18 2.91,2.16 3.76,1.12 4.09,.14 4.01,-1.31 4.3,-2.4 5.47,-4.05 5.59,-5.03 5.33,-6.53']]
# Mountain ranges split at the approach and pass roads. Relief is an organising sketch.
def height(x,y):
 def summit(u,v,w,h,b,s):
  return b*np.exp(-((x-u+s*(y-v))/w)**2-((y-v)/h)**2)
 z=0
 for a in [(-5.41,5.91,1.3,1.11,225,.78),(-3.17,5.27,.78,1.71,255,-.16),(-5.8,2.49,1.12,.56,132,-.47),(.9,5.56,.89,2.37,247,-.12),(.03,4.16,.64,.92,106,.41),(4.98,5.09,1.49,2.5,320,-.5),(3.89,2.27,1.24,.67,96,-.1),(5.9,3.05,1.03,1.81,182,.28),(.34,.89,.38,.42,53,.4),(-5.21,-3.04,1.87,.84,147,.4),(-3.07,-5.42,.89,2.03,261,-.29),(-5.85,-5.3,.81,1.28,203,.53),(2.04,-5.61,.86,1.33,189,.06),(4.72,-5.3,.77,1.4,129,-.46),(-1.43,-6.31,1.42,.82,148,.19)]:
  z+=summit(*a)
 return 312+2.65*x+5*np.abs(y)+z*(1+.08*np.sin(6*x-2*y)+.04*np.sin(8*y+2*x)+.02*np.cos(21*x+13*y))
def terrain():
 t=np.linspace(-6.1,6.1,611);x,y=np.meshgrid(t,t)
 z=height(x,y);cg=contourpy.contour_generator(x=t,y=t,z=z)
 contours=[L(l)for level in range(340,750,20)for l in cg.lines(level)if len(l)>2]
 land=contourpy.contour_generator(x=t,y=t,z=z-312-2.65*x-5*abs(y),fill_type='OuterOffset')
 def above(h):
  a,b=land.filled(h,600)
  return join(sh.Polygon(r[:q[1]],[r[i:j] for i,j in zip(q[1:],q[2:])]).buffer(0)for r,q in zip(a,b))
 return contours,above(36),above(78)
def country():
 # The long side follows the longest abutting road, ditch or ridge of each parent holding.
 lines=sh.node(sh.MultiLineString([frame.boundary,*roads,*flows]))
 sectors=sh.get_parts(sh.polygonize(sh.get_parts(lines)))
 rng=np.random.default_rng(1642);plots=[];banks=[]
 for block in sectors:
  if not frame.covers(block.representative_point()) or block.area<.00008:continue
  u,v=block.centroid.coords[0];b=np.array(block.minimum_rotated_rectangle.exterior.coords)
  d=np.diff(b,axis=0);dx,dy=d[np.argmax(np.linalg.norm(d,axis=1))]
  phi=np.arctan2(dy,dx);c=np.array([u,v]);m=np.array([[np.cos(phi),-np.sin(phi)],[np.sin(phi),np.cos(phi)]])
  # Vary the units by valley. Headlands stagger across the cuts.
  w,h=(.122,.044) if (v>1.5 and u<0) else ((.268,.111)if v<-2.4 else (.158,.081))
  def transform(a):return sh.transform(a,lambda x:np.round(x@m.T+c,12))
  r=sh.transform(block,lambda x:np.round((x-c)@m,12))
  x,y,X,Y=r.bounds
  if r.area<w*h*1.8:plots.append(block);continue
  a=x-.016
  while a<X:
   b=a+w*rng.uniform(.64,1.41);b=X+.004 if X-b<w*.44 else b
   f=y-h*rng.random()*.53;rects=[]
   while f<Y:
    g=f+h*rng.uniform(.61,1.45);g=Y+.004 if Y-g<h*.45 else g
    rects.append(B(a,f,b,g));f=g
   plots+=list(pieces(sh.intersection(transform(np.array(rects)),block)))
   a=b
 a=sh.set_precision(np.array(plots),.000001);return a[sh.area(a)>.00000001]
def base():
 p=cache/'holdings62e'
 if p.exists():return pickle.loads(p.read_bytes())
 plots=country();contours,forest,steep=terrain()
 cent=sh.get_coordinates(sh.point_on_surface(plots));u,v=cent.T
 from woods62 import ecology
 wood,margin_scrub=ecology(frame.bounds)
 wood=wood.difference(water)
 q=dict(plots=plots,xy=cent,contours=contours,steep=steep,wood=wood,scrub=margin_scrub.difference(wood).difference(water))
 p.write_bytes(pickle.dumps(q,5));return q
if __name__=='__main__':
 q=base();print(len(q['plots']),sh.area(q['plots']).sum(),q['wood'].area,water.area,roads[0].intersection(bed).centroid)

