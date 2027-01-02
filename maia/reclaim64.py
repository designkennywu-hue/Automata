from atlas64 import *
from before64 import u
import pickle
rev=json.load(open(out/'rail-changes.json'));site=np.load(home/'levels-64b.npz')['metres']
def reuse():
 w,h=3320,2660;s=page(w,'64b    /    UNDERPASSES','The street stops, the footway continues','Each window is 640 m. Left shows the first dip, right the revised layout. Blue dots are lift and stair landings. Gold lots recover entrances. Remaining green land protects a wall or turning head.')
 before=json.load(gzip.open(cache/'first64/plan-64.json.gz'))
 lost=vec([r['geometry']for r in before['exclusions']]);gold=v[rev['restored']]
 for j,n in enumerate([1,28,38]):
  r=rev['details'][n];g=p.st[r['street']];d=r['km'];a=max(0,d-.31);b=min(g.length,d+.31)
  for k in range(2):
   f=Frame(52+k*1050,260+j*769,1016,612,*r['xy'],.64)
   b0=maps(f)+f.geom(pick(lost,f),'#96b38a')if not k else now(f)+f.geom(pick(gold,f),'#e8ae40','#96641b',1)
   if k:
    b0+=line(f,G(r['line']),8,teal)
    for end in r['ends']:b0+=circle(*f.pos(*end['xy']),15,'#14779c')
   s+=label(f.x,f.y-19,'Street '+str(r['street'])+('    /    lifted passage'if k else '    /    road cutting'),28,ink,1)+f.border(b0)+scale(f)
  x=2186;y=302+j*769;pts=samp(substring(g,a,b),.003);floor=app(level[0],pts);old=app(level[1],pts);new=app(site[1],pts)
  lo=min(r['gallery'],min(old),min(floor))-1;dy=349/(max(floor.max(),r['rail'])+1-lo)
  xs=np.linspace(x,x+1045,len(pts));Y=lambda a0:y+377-(a0-lo)*dy
  s+=box(x,y,1045,409,snow)+path(points(np.c_[xs,Y(floor)])+f'L{x+1045} {y+377}H{x}Z','#b2c598')+path(points(np.c_[xs,Y(old)]),'none',red,3)
  idx=[int((e['at']-a)/(b-a)*len(pts))for e in r['ends']];idx[1]=min(len(pts)-1,idx[1])
  for ix in [slice(None,idx[0]+1),slice(idx[1],None)]:
   if len(xs[ix])>1:s+=path(points(np.c_[xs[ix],Y(new[ix])]),'none',ink,5)
  s+=stroke(xs[idx[0]],Y(r['gallery']),xs[idx[1]],Y(r['gallery']),teal,10)+box(x+1045*(d-a)/(b-a)-20,Y(r['rail']),40,11,rail)
  for i in idx:s+=stroke(xs[i],Y(new[i]),xs[i],Y(r['gallery']),'#17689b',8)
  s+=paragraph(x,y+482,'Red is the former street. The 4 m foot and bot passage has 3.3 m headroom. Lifts cover '+ ' m and '.join(f"{o['lift']:.1f}"for o in r['ends'])+' m. The side stairs follow the lift wall.',66,25,34)
 finish('returned',w,h,s,'At each road end reserve an 18 m turning head. A step-free passage joins the two landings. The ground profiles use the actual local street slopes.',out)
def local():
 w,h=3290,2780;s=page(w,'64b    /    LOCAL ROUTES','Eleven passages under the tracks','Upper road ends are blue, lower paths green. Gold marks returned lots. Ground bots use the lift at either end. The last map shows the retained vehicle bridge to the small island on 62.')
 for j,n in enumerate(rev['foot']+[24]):
  r=rev['details'][n];x=49+(j%4)*808;y=280+j//4*819
  f=Frame(x,y,774,650,*r['xy'],.28);b=now(f)+f.geom(pick(v[rev['restored']],f),'#f4c45c','#b48b2a',1)
  if j<11:
   b+=line(f,G(r['line']),14,teal)
   for e in r['ends']:b+=circle(*f.pos(*e['xy']),.009*f.p,'#317d9a',ink)
  else:b+=line(f,p.st[62],11,red)
  s+=label(x,y-21,f"{n}    /    street {r['street']}",26,ink,1)+f.border(b)+scale(f,50)
  s+=label(x,y+698,f"{r['clearM']:.1f} m clear    /    km {r['km']:.3f} on street",22,mut)
 finish('local',w,h,s,'Bot paths are shown separately from the base street centrelines. The road register controls where the vehicle route ends.',out)
def model():
 w,h=3210,1780;s=page(w,'64b    /    SPACING','A road crossing and a foot crossing serve different trips','The upper maps are 2 km across. Lower diagrams follow the real rail centreline from its mapped start. Red marks a road and blue a walking route.')
 data=json.load(open(out/'cross-sources.json'))
 for j,(q0,id)in enumerate(zip(data[:2],['J3','T1'])):
  x=54+j*1040;f=Frame(x,266,1006,889,0,0,2);g=G(q0['axis']);b=osm(f,real[id])+line(f,g,6,rail)
  s+=label(x,230,real[id]['name'],30,ink,1)
  for k,dy,c0 in [('drive',0,red),('foot',60,'#237e9f')]:
   y=1245+dy;s+=stroke(x,y,x+1006,y,ink,2)
   for d in q0[k]:
    b+=circle(*f.pos(*pt(g.interpolate(d*.001))),10,c0)
    s+=circle(x+1006*d/(1000*g.length),y,11,c0)
  s+=f.border(b)+scale(f,200)+paragraph(x,1420,f"Road gaps {show(q3(np.diff(q0['drive'])))} m at the 10th, 50th and 90th percentiles. The two foot contacts lie {abs(np.diff(q0['foot'])[0]):.0f} m apart.",60,25,36)
 f=Frame(2140,266,1000,889,0,0,2);b=osm(f,real['S1']);g=G(data[2]['axis']);b+=line(f,g,8,teal)
 for d in data[2]['foot']:b+=circle(*f.pos(*pt(g.interpolate(d*.001))),10,red)
 s+=label(2140,230,'Teheran-ro    /    Seoul',30,ink,1)+f.border(b)+scale(f,200)
 s+=paragraph(2140,1250,'The first pair of crossing paths is 37.7 m apart. The next gap is 173.2 m. Keep a 38 m minimum between marks on the same Maia avenue. The largest junction takes priority.',65,26,37)
 finish('spacing',w,h,s,'OpenStreetMap way IDs and centreline contacts in cross-sources.json. Points within 12 m counted together. Access rights and grade separation are unknown.',out)
if __name__=='__main__':reuse();local();model()
