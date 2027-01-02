from walk65 import *
from audit65 import audit
def homes(p):
 z=p.z;rooms=z['interiors65']
 for k in (1,2,3):
  r=rooms[k];i=r['building'];g=p.fp[i];a=p.rows[i]['angle'];X,N=coords(np.array([a]));mat=np.array([X[0],N[0]]);u=pt(g.centroid)
  local=lambda a:np.round((np.array(a)-u)@mat.T*1000,6)
  world=lambda a:np.round(u+np.array(a)@mat/1000,12)
  gg=sh.transform(g,local);x0,y0,x1,y1=gg.bounds
  A,B0=local(r['doors']);aa=A[0];bb=B0[0]
  defs=[]
  def room(name,x,y,w,d,wall=''):
   if wall=='left':x+=.000025
   if wall=='back':y-=.000025
   o=B(x,y,x+w,y+d);door=[x+w if wall=='left' else x,y+d*.5];win=None
   if wall=='left':win=L([(x,y+d*.5-.86),(x,y+d*.5+.86)])
   if wall=='back':win=L([(x+w*.5-.94,y+d),(x+w*.5+.94,y+d)]);door=[x+w/2,y]
   if wall=='front':win=L([(x+w*.5-.94,y),(x+w*.5+.94,y)]);door=[x+w/2,y+d]
   if name in ['Lift','Stair']:door=[x+w*.5,y+d]
   if name=='Bath':door=[x,y+d*.5]
   assert gg.buffer(.0001).covers(o),(k,name,o.bounds)
   defs.append(dict(name=name,size=[w,d],entry=world(door),window=geo(sh.transform(win,world))if win else None,geometry=geo(sh.transform(o,world))))
  room('Lift',aa-1,y0+.23,2,2);room('Stair',bb-1.17,y0+.24,2.34,3.9)
  y=y0+4.65
  if k==1:
   room('Studio',x0,y,5.14,4.32,'left');room('Bath',1.91,y+.18,2.03,1.88)
   route=[[aa,y0+2.65],[.98,y0+2.65],[.98,y+2.16],[-2,y+2.16],[.98,y+2.16],[.98,y-.29],[bb,y-.29]]
  if k==2:
   room('Living',x0,y,5.06,3.75,'left');room('Kitchen',x0,y+4.02,3.43,3.23,'left')
   # The twin gables have different rear lines. Both bedroom windows face the private gardens.
   cap=max(sh.get_coordinates(gg)[sh.get_coordinates(gg)[:,0]<-1.0,1])
   room('Bed 1',x0+.65,cap-3.23,3.51,3.23,'back');room('Bed 2',1.83,y1-2.90,3.75,2.90,'back');room('Bath',2.0,y+.56,2.03,1.88)
   route=[[aa,y0+2.77],[-.8,y0+2.77],[-.8,y+1.875],[-5,y+1.875],[-.8,y+1.875],[-.8,3.89],[3.7,3.89],[3.7,8.3],[3.7,3.89],[.55,3.89],[.55,y-.28],[bb,y-.28]]
  if k==3:
   room('Lounge',x0,y,5.06,4.87,'left');room('Kitchen',x0,y+5.15,4.87,3.45,'left')
   room('Bed 1',x0,y+8.89,4.97,3.5,'left');room('Bed 3',x0,y+12.75,5.39,2.43,'left')
   room('Bed 2',1.4,y1-3.39,4.03,3.39,'back');room('Bath',1.74,y+.5,2.03,1.88)
   route=[[aa,y0+2.67],[-.48,y0+2.67],[-.48,y+2.435],[-4.7,y+2.435],[-.48,y+2.435],[-.48,8.0],[3.415,8.0],[3.415,11.32],[3.415,8],[.6,8],[.6,y-.3],[bb,y-.3]]
  full=G(r['path']);path0=world([A,*route,B0]);path0[[0,-1]]=np.array(r['doors']);full=L([full.coords[0],*path0,full.coords[-1]])
  r.update(rooms=defs,path=geo(full),inside=geo(L(path0)),distance=full.length*1000+2*r['rise'])
  print(k,[(v['name'],round(G(v['window']).hausdorff_distance(g.boundary),2),round(G(v['window']).difference(g.boundary.buffer(.000002)).length,9))for v in defs if v.get('window')])
 write(out/'inside.json',rooms);return rooms
if __name__=='__main__':
 p=atlas();hh=homes(p);audit(p)
