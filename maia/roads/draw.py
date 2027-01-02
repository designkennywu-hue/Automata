"""Plan pictures and checks for the road redraw."""
import sys;sys.path[:0]=['maia/roads'];from under import *
from roads import build
from shapely.geometry import Point as Pt
R=build();COL=dict(highway='#7f95bd',avenue='#8ea2c4',street='#aebbd0',hill='#9aacc8');WID=dict(highway=4.4,avenue=2.7,street=1.7,hill=1.5)
def roads(s,L,f=1.):
 for c,w in(('#ffffff',1.6),(None,0)):
  for k in('street','hill','avenue','highway'):
   for n,kk,g,*_ in L:
    if kk==k:s.line(g,c or COL[k],max(1,round((WID[k]+w)*f)))
if __name__=='__main__':
 S=sys.argv[1]
 s=Sheet();
 for g in rail:s.line(g,'#222',2)
 s.line(LAY['wall'].exterior,'#804080',3);roads(s,R)
 for q in F[special]:s.fill(q.buffer(12),'#7030c0')
 for v in range(-7000,7001,1000):s.line(sh.LineString([(v,-7000),(v,7000)]),'#b8c2cc',1);s.line(sh.LineString([(-7000,v),(7000,v)]),'#b8c2cc',1);s.text((v+20,6900),str(v//1000),'#06c',16,'lm');s.text((-6980,v),str(v//1000),'#06c',16,'lm')
 for n,k,g,*_ in R:
  a=g.interpolate(.43,normalized=True);s.text((a.x,a.y),n,'#224',10)
 s.im.save(S+'/roads.png')
 clear={k:geo(v)for k,v in p['clearSites'].items()};HW=dict(highway=17,avenue=12.6,street=9.9,hill=7)
 for n,k,g,*_ in R:
  msg=[];b=g.buffer(HW[k]+4)
  for q,i in((F[i],i)for i in np.flatnonzero(special)):
   if q.intersects(b):msg.append('hits '+str(rows[i]['name']))
  w=[round(q.length)for q in lines(g.intersection(water))];step=dict(highway=150,avenue=60,street=40,hill=40)[k];a=np.arange(0,g.length-step,step/3)
  q0=sh.get_coordinates(sh.line_interpolate_point(g,a));q1=sh.get_coordinates(sh.line_interpolate_point(g,a+step));on=sh.distance(water,sh.points((q0+q1)/2))>60 if 1 else 0;gr=abs(H(*q1.T)-H(*q0.T))/step*100*on*(abs(q0).max(1)<7000);j=gr.argmax();lim=dict(highway=6,avenue=8,street=10,hill=12)[k]
  if gr[j]>lim:msg.append('steep %.0f%% at %s, %d%% of it over %d'%(gr[j],np.round(q0[j]/1000,2).tolist(),100*(gr>lim).mean(),lim))
  if len(w)>1 or any(x>700 for x in w):msg.append('water '+str(w))
  if msg:print(n,'|',' ; '.join(msg[:5]))
 # close parallels and sharp crossings
 for i,a in enumerate(R):
  for b in R[:i]:
   x=a[2].intersection(b[2])
   for q in sh.get_parts(x):
    if q.is_empty:continue
    if q.geom_type!='Point':print('overlap',a[0],b[0]);continue
    def dr(g):t=g.project(q);u=np.array(g.interpolate(min(t+40,g.length)).coords[0])-np.array(g.interpolate(max(t-40,0)).coords[0]);return u/np.hypot(*u)
    v=np.degrees(np.arccos(min(1,abs(dr(a[2])@dr(b[2])))))
    if v<38:print('sharp %d deg'%v,a[0],b[0],np.round(np.array(q.coords[0])/1000,2))
 def share(L):
  st=al=0
  for g in L:
   q=sh.get_coordinates(sh.line_interpolate_point(g,np.arange(0,g.length,50)));d=np.diff(q,axis=0)
   if len(d)<3:continue
   t=abs(np.degrees(np.diff(np.unwrap(np.arctan2(d[:,1],d[:,0])))));st+=(t<.6).sum();al+=len(t)
  return round(st/al,2),round(sum(g.length for g in L)/1000,1)
 print('straight share, km: old highways',share([motor[0],motor[2]]),'old main',share([l for k,g in net if k in('avenue','collector')for l in lines(sh.line_merge(g))]),'new highways',share([r[2]for r in R if r[1]=='highway']),'new main',share([r[2]for r in R if r[1]!='highway']))
