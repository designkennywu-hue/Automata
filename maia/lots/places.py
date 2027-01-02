"""Camera places, test drives, names and minimap pictures for the test page. Run after mesh.py."""
import sys;sys.path[:0]=['maia/whole','maia/roads','maia/preview80','maia/exchange']
import pickle,json,numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt
import net as W
N=W.N_ if hasattr(W,'N_')else pickle.load(open('maia/whole/net.pkl','rb'));L=pickle.load(open('maia/whole/land.pkl','rb'));T=pickle.load(open('maia/lots/town.pkl','rb'));I=pickle.load(open('maia/lots/info.pkl','rb'))['info']
R={}
for r in L['roads']:
 if r['name']and not r['local']:R.setdefault(r['name'],[]).append(r)
def on(n,x,y,d=60,side=0):
 """Stand on a road near a point and look along it."""
 r=min(R[n],key=lambda r:r['g'].distance(Pt(x,y)));g=r['g'];s=np.clip(g.project(Pt(x,y)),2,g.length-2);e=np.clip(s+d,0,g.length);a,b=np.array(g.interpolate(s).coords[0]),np.array(g.interpolate(e).coords[0]);u=(b-a)/max(1,np.hypot(*(b-a)));n_=np.array([-u[1],u[0]]);return[np.round(a+n_*side,1).tolist(),np.round(b+n_*side,1).tolist()]
V={'Climb Street':[[1790,-330],[1783,-470]],'Court':None,'Exchange Avenue':on('Exchange Avenue',1250,-800,90,4),'Station Square':[[866,-1222],[812,-1300]],'Old bridge':on('Old Bridge Road',900,560,-120,4),'High Court':on('Old Bridge Road',925,1150,80,4),'North Steps':[I['hill'][0][2][2],I['hill'][0][2][5]],'Lantern Market':[I['hill'][1][2][3],I['hill'][1][2][6]],'Garden Town':on('North Road',-600,1250,90,4),'East Halt':on('Steps Avenue',3200,1770,90,4),'Lime Wharf':on('North Bank Road',3700,620,90,4),'South Common':on('Old Bridge Road',480,-2500,-90,4),'Glasshouse':on('Drovers Road',1500,-2580,90,4),'Copper Row':on('Scales Road',-2000,-2060,90,4),'West Mill':on('Exchange Avenue',-2000,-850,90,4),'Kiln Yards':on('Kiln Road',3730,-1400,-90,4),'Old Town gate':on('Old Town Road',-4300,3290,-90,4),'South Expressway':on('South Expressway',500,-3650,200,5),'East Expressway':on('East Expressway',4640,500,-200,5),'Hill road':on('Reservoir Road',600,3700,90,1),'Village':on('College Road',1000,-4500,90,2)}
import land as LD
E=LD.E;S_=lambda s,v:np.round(E.A+E.ax*s+E.ay*v,1).tolist();V['Court']=[S_(138,-12),S_(40,2)]
high=[['Downtown blocks',[2150,-1330],[2170,-900],210,42],['Suburb blocks',[640,-3500],[680,-3100],150,42],['Row house blocks',[-2640,1000],[-2660,1400],130,42],['South side blocks',[1700,930],[1730,1300],130,42],['Old quarter blocks',[-880,-1180],[-880,-800],120,42],['Works yards',[3100,-2150],[3100,-1700],160,42],['Garden estates',[3845,1230],[3845,1600],150,42],['Whole city',[600,-5200],[700,-600],2300,38],['Centre from above',[1000,-2700],[1200,-900],620,27],['Skyline',[1250,-1750],[1770,-660],75,3],['River from above',[3300,-700],[1500,300],420,22],['North side from above',[2300,500],[900,2000],420,24],['West side from above',[-700,-2600],[-2200,-1400],420,25],['Junction from above',[1400,-3950],[1850,-3630],150,24],['Old Town from above',[-4100,2700],[-4890,3540],330,24]]
# drives: main roads both ways are cut in legs of about 700 m, plus side streets, lanes and ramps
q=lambda g,a,b,st=6.:np.round(sh.get_coordinates(sh.line_interpolate_point(g,np.arange(a,b,st*np.sign(b-a)))),1).tolist();P={};Y={};rng=np.random.default_rng(3)
for n,rs in R.items():
 if n=='Old Town':continue
 for k,r in enumerate(rs):
  g=r['g'];m=max(1,round(g.length/750))
  for i in range(m):
   a,b=g.length*i/m+3,g.length*(i+1)/m-3
   if b-a<60 or max(abs(np.array(g.interpolate(a).coords[0])).max(),abs(np.array(g.interpolate(b).coords[0])).max())>7850:continue
   l=g.parallel_offset(3.,'right')if r['kind']!='highway'else g.parallel_offset(5.,'right');l=l if l.geom_type=='LineString'else g;f=l.length/g.length
   if Pt(l.coords[0]).distance(Pt(g.coords[0]))>20:l=l.reverse()
   Y['%s %d.%d'%(n,k,i)]=float(np.interp(a,r['s'],r['h']));P['%s %d.%d'%(n,k,i)]=q(l,a*f,b*f)
loc=[(w,g)for t in T['pieces']for w,r,g in t['streets']if g.length>45];lan=[(w,g)for t in T['pieces']for w,g in t['lanes']if g.length>45]
for nm,l_,k in(('street',loc,9999),('lane',lan,9999)):
 for i in rng.choice(len(l_),min(k,len(l_)),replace=False):g=l_[i][1];P['%s %d'%(nm,i)]=q(g,4,g.length-4)
for i,(c,h,_)in enumerate(L['ramps']):g=LS(c);Y['ramp %d'%i]=float(h[0]);P['ramp %d'%i]=q(g,2,g.length-1)
P['Long Bridge']=np.round(np.array(I['dk'][0][2]),1).tolist()
for i in(0,1):
 P['hill %d'%i]=I['hill'][i][2];P['hill back %d'%i]=I['hill'][i][2][::-1]
P['Court']=[S_(a,b)for a,b in((138,-12),(90,-6),(40,2))]
def route(n):
 l=LS(P[n]);d=np.arange(0,l.length,.8);a=sh.get_coordinates(sh.line_interpolate_point(l,d));b=sh.get_coordinates(sh.line_interpolate_point(l,np.minimum(d+6,l.length)));c=sh.get_coordinates(sh.line_interpolate_point(l,np.maximum(d-6,0)));u,w=b-a,a-c;t=abs(np.arctan2(u[:,0]*w[:,1]-u[:,1]*w[:,0],(u*w).sum(1)));v=np.clip(np.sqrt(3./np.maximum(t/6,1e-4)),4,13 if n.startswith(('street','lane','hill'))else 16);v=np.array([v[max(0,i-4):i+30].min()for i in range(len(v))]);return dict(name=n,kind='car',y=Y.get(n,float(LD_H(*a[0]))),targets={},points=np.round(np.c_[a[:,0],-a[:,1],v],2).tolist())
from scipy.ndimage import map_coordinates as mc
LD_H=lambda x,y:mc(L['H'],[[(y+8060)/4],[(x+8060)/4]],order=1)[0]
json.dump([route(n)for n in P if len(P[n])>3],open('maia/lots/drives.json','w'))
json.dump(dict(views=V,high=high),open('maia/lots/places.json','w'))
st_=[dict(name=n,w={'highway':30,'avenue':32,'street':23,'hill':10}[r['kind']],line=np.round(r['g'].simplify(.6).coords,1).tolist())for n,rs in R.items()for r in rs if r['kind']!='old'];X=json.load(open('maia/exchange/minimap-names.json'));st_+=[s for s in X['streets']if s['name']in('Climb Street','Ring Street','Dock Street','Bond Street','Cross Walk','Weavers Street','Level Street','Tally Lane','Press Lane','Notary Lane')]
ar=[dict(name=c['name'],at=np.round(np.array(c['focus'])*1000).tolist())for c in W.p['centres']if c['id']<20];
for a in ar:
 if a['name']=='North Steps':a['at']=[1262,2330]
 if a['name']=='Lantern Market':a['at']=[1060,-1030]
ar.append(dict(name='Old Town',at=[-4900,3540]));json.dump(dict(streets=st_,places=X['places']+[dict(name=n,at=np.round(W.SITE[n].centroid.coords[0],1).tolist(),kind='work')for n in('Hospital','Academy','Mall','Prison','Works','College')],areas=ar),open('maia/lots/minimap-names.json','w'));print(len(V),'views',len(P),'drives')
