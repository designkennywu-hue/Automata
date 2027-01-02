"""Mountain forests follow the slope, sheltered gullies and wet margins at 8 m.
No landholding is an input to this calculation. Work in km, relief in metres.
"""
from basin62 import *
from scipy.ndimage import gaussian_filter
import rasterio.features as rf
from rasterio.transform import from_origin
from shapely.geometry import mapping
# Sleeves of wet ground and broad scars of older channels. Their area comes off the pasture.
grooves=[
 '-6.32,.7 -5.71,.07 -5.62,-.44 -5.03,-.92 -4.7,-.85',
 '-5.33,-.08 -5.1,.41 -4.7,.7 -4.11,.67 -3.54,.85',
 '-3.68,.74 -3.24,1.04 -2.89,.83 -2.77,.46',
 '-4.46,-.14 -3.83,-.56 -3.48,-.48',
 '3.69,-.12 4.14,.35 4.74,.83 5.46,.61',
 '4.11,-.56 4.7,-.22 5.07,-.23 5.58,.12 5.92,.01 6.3,.34',
 '-1.58,1.63 -2.14,1.96 -2.2,2.28 -2.33,2.44',
 '-4.12,2.67 -3.82,2.51 -3.55,2.36 -3.24,2.56',
 '-2.56,-1.02 -2.88,-1.94 -3.42,-2.38 -3.75,-3.68',
 '-1.18,4.43 -1.57,4.24 -1.93,4.04 -2.16,4.18 -2.51,4',
 '-1.37,3.17 -1.25,3.52 -.86,3.65 -.74,3.79 -.41,3.83',
 '-1.84,5.18 -2.19,5.12 -2.48,4.98 -2.97,5.27',
 '-1.12,2.59 -.62,2.64 -.35,2.88 .03,3.15 .65,3.15',
 '2.16,2.17 1.75,2.62 1.43,2.89 1.28,3.23 1.08,3.28',
 '2.32,4.12 1.89,4.28 1.62,4.14 1.38,4.31 .94,4.48',
 '2.83,5.37 3.16,5.02 3.2,4.74 3.77,4.65',
 '2.46,3.22 2.82,3.59 3.51,3.43 3.96,3.45',
 '-5.63,3.7 -5.4,3.41 -5.03,3.18 -5.11,2.62',
 '-5.27,3.51 -4.71,3.87 -4.23,4.05 -3.95,4.61',
 '-3.61,-3.27 -3.17,-3.68 -3.23,-4.06 -3.08,-4.52',
 '-.88,-4.55 -1.65,-4.37 -2.03,-4.68 -2.54,-4.87',
 '3.7,-4.47 3.06,-4.18 2.64,-4.26 2.12,-4.86']
# Tapered hay cuts, grazed saddles, fire clearings. Half-width at each stake in km.
clearings=[
 # Branching grazed hollows widened at springs. Some join existing hay cuts.
 '-5.55,4.95,.025 -5.29,5.12,.161 -5.4,5.36,.056',
 '-3.77,4.28,.032 -3.44,4.35,.107 -3.2,4.23,.045 -3.18,4.04,.01',
 '-2.32,3.96,.048 -2.64,4.06,.088 -2.85,4.32,.01',
 '-.14,4.81,.018 .17,4.63,.152 .39,4.41,.032',
 '.86,3.24,.04 1.08,3.36,.161 .94,3.73,.016',
 '3.32,2.35,.051 3.65,2.42,.144 3.81,2.38,.07',
 '4.67,3.47,.066 4.36,3.41,.105 4.12,3.07,.012',
 '5.06,5.62,.012 5.31,5.54,.166 5.56,5.31,.07',
 '-4.8,-3.23,.035 -4.86,-2.99,.152 -4.67,-2.79,.014',
 '-2.84,-4.14,.04 -2.86,-4.43,.092 -2.62,-4.79,.013',
 '1.78,-4.95,.034 1.85,-5.15,.103 1.68,-5.38,.042',
 '-5.74,5.31,.031 -5.33,4.99,.115 -5.08,4.98,.071 -4.94,5.39,.018',
 '-4.28,4.06,.02 -3.74,4.11,.136 -3.54,4.36,.065 -3.56,4.7,.019',
 '-3.72,5.05,.016 -3.56,5.36,.047 -3.58,5.56,.014',
 '-2.65,5.6,.033 -2.4,5.34,.079 -2.26,5.09,.019',
 '-2.29,3.69,.029 -2.3,4.01,.11 -2.1,4.4,.021',
 '-.42,4.84,.033 .27,4.71,.083 .64,4.97,.032',
 '.66,5.4,.023 1.07,5.6,.064 1.52,5.47,.017',
 '1.44,3.75,.064 1.19,3.56,.146 .81,3.3,.089 .64,3.31,.024',
 '2.55,2.51,.032 3.17,2.45,.124 3.33,2.71,.075 3.69,2.88,.02',
 '4.44,4.19,.023 4.64,3.31,.15 4.91,3.1,.087 5.17,3.23,.014',
 '5.79,1.87,.015 5.67,2.51,.12 5.48,2.74,.018',
 '4.14,5.59,.029 4.39,5.18,.099 4.56,5.21,.013',
 '-4.15,-2.93,.045 -4.7,-3.21,.102 -5.41,-3.52,.022',
 '-2.23,-4.38,.03 -2.94,-4.19,.126 -3.24,-4.5,.038 -3.63,-4.31,.02',
 '-2.7,-5.73,.026 -2.87,-5.52,.094 -3.3,-5.37,.011',
 '1.33,-4.52,.02 1.85,-4.96,.152 2.04,-4.92,.071 2.68,-5.17,.031',
 '4.26,-4.36,.016 4.81,-4.67,.089 4.89,-4.93,.04']
def ecology(bounds,save=False):
 a,b,c,d=bounds
 pad=.32;step=.008;u=np.arange(a-pad,c+pad,step);v=np.arange(b-pad,d+pad,step)
 x,y=np.meshgrid(u,v);shape=x.shape;tr=from_origin(u[0]-step/2,v[-1]+step/2,step,step)
 def distance(gs):
  a=rf.rasterize([(mapping(g),1)for g in gs],out_shape=shape,transform=tr,all_touched=True)[::-1]
  if not a.any():return np.full(shape,100.)
  return distance_transform_edt(1-a)*step
 def signed(gs):return distance(gs)-distance([B(a-pad,b-pad,c+pad,d+pad).difference(join(gs))])
 def region(z,minimum=.0004):
  co=contourpy.contour_generator(x=u,y=v,z=z,fill_type='OuterOffset')
  rings,offset=co.filled(0,1e6);gs=[]
  for p,i in zip(rings,offset):
   poly=sh.Polygon(p[:i[1]],[p[j:k]for j,k in zip(i[1:],i[2:])])
   if poly.area>minimum:gs.append(poly if poly.is_valid else poly.buffer(0))
  if not gs:return sh.Polygon()
  return sh.simplify(sh.union_all(gs).intersection(B(*bounds)),.0028)
 z=height(x,y);gy,gx=np.gradient(gaussian_filter(z,3),step*1000)
 slope=np.hypot(gx,gy);rise=z-312-2.65*x-5*abs(y)
 # A shaded hollow collects more moisture than an exposed ridge at the same height.
 hollow=gaussian_filter(z,14)-z
 deep=distance(flows[:5]);streams=distance(flows[5:]);gully=distance(list(map(bend,grooves)))
 cuts=signed([ribbon(t)[1] for t in clearings])
 # Canopy contact varies at stand and crown scales. Fixed seed for local stand breaks only.
 rng=np.random.default_rng(708)
 def canopy(sz):
  f=gaussian_filter(rng.standard_normal(shape),sz);return f/f.std()
 stand=canopy(10);crowns=canopy(2.0)
 edge=.145*stand+.075*crowns
 slopewood=np.minimum(1.5,rise/80+slope*3.15+.13*gy+.063*hollow)-.94
 riparian=np.maximum.reduce([(.19+.065*stand-deep)/.21*(1),(.057-streams)/.095,(.043-gully)/.075])
 riparian=np.where((abs(x)<2.58)&(abs(y)<1.9),np.maximum((.025-deep)/.07,(.03-streams)/.06),riparian)
 cover=np.minimum(np.maximum(slopewood,riparian),cuts/.115+edge*1.6)+edge
 # Several working upland pastures are interrupted by scrub without being re-forested.
 wooded=region(cover);scrub=region(cover+.17,.00027)
 return wooded,scrub
def corner_share(woods,window=frame):
 # Remove survey detail below 5 m. Measure the half-length on each side of a near-right corner.
 total=right=0
 for poly in pieces(woods.simplify(.005)):
  for r in [poly.exterior,*poly.interiors]:
   a=np.array(r.coords);d=np.diff(a,axis=0);n=np.linalg.norm(d,axis=1)
   v=d/np.maximum(n[:,None],1e-9);m=(a[:-1]+a[1:])/2
   ok=sh.distance(sh.points(m),window.boundary)>.0001
   cos=(v*np.roll(v,1,axis=0)).sum(axis=1)
   good=ok&(n>=.012)
   corners=(np.abs(cos)<np.sin(np.pi/36))&good&np.roll(good,1)
   right+=((n+np.roll(n,1))[corners]/2).sum();total+=n[ok].sum()
 return dict(km=round(total,3),corner_km=round(right,3),percent=round(100*right/total,3))
def pilot():
 old=pickle.loads((cache/'castle62Before').read_bytes());ref=neighbourhoods('I')
 w=2650;h=1990;s=head(w,'A valley wall at the same scale as a river wood','First two trials    /    3 km square each. Retain urban holdings, change only the forest boundary. Pale green is the scrub margin.','B62   /   FOREST TRIAL')
 for j,(n,x,y,X,Y)in enumerate([('Mill valley',-1.35,3.89,-1.37,1.5),('North pass',2.28,4.25,2.3,-1.76)]):
  b=B(*rect(x,y,1.5))
  w1,w2=ecology(b.bounds)
  for i,(k,t)in enumerate([(old['wood'],'First study'),(w1.difference(old['built']),'Slope and wet ground'),(ref['wood'],'Ticino')]):
   r=ref if i==2 else old
   u=48+i*865;v=232+j*856
   f=Frame(u,v,815,815,*( (X,Y)if i==2 else(x,y) ),3)
   g=box(u,v,815,815,'#f4efd9')
   if i==1:g+=f.geom(w2,'#cad4a6')
   g+=f.geom(k,'#7ba382')+f.geom(r['water'],'#6faebf')+f.geom(r['built'],'#b7a290')+f.geom(r['road'],'none','#916b41',2)
   s+=label(u,v-13,(n+'    /    'if i<2 else '')+t,22,ink,1)+f.border(g)+bar(u+25,v+790,'500 m',f.p*.5)
 render(out/'trial.png',w,h,s+credit(w,h,'West bank and low ground in I7. Compare canopy shape. Relief differs by design.'))
 print(corner_share(old['wood']),corner_share(ref['wood']))
if __name__=='__main__':pilot()

