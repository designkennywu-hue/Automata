from draw65 import *
from copy import deepcopy
out=folder(66)
def rays(p,r,fixture=None):
 j=r['building'];shell=p.rows[j];eye=shell['base']+r['rise']+1.27
 result=[]
 for room in r['rooms']:
  if not room.get('window'):continue
  win=G(room['window']);u=pt(win.centroid);d=u-pt(G(room['geometry']).centroid);d=d/np.linalg.norm(d);t=np.array([-d[1],d[0]])
  hits=[]
  for off in [-.00073,0,.00073]:
   a=u+t*off;l=L([a,a+d*.18]);cand=p.ft.query(l,predicate='intersects')
   b=[(float(P(a).distance(g.intersection(l))*1000),int(i),p.rows[i]['base']+p.ht[i])for i in cand if i!=j for g in [p.fp[i]]]
   if fixture is not None and fixture.intersects(l):b.append((fixture.intersection(l).distance(P(a))*1000,-1,eye+2))
   b.sort();front=min([v for v in b if v[2]>=eye],default=(180,None,None));hits.append((front,b[0]if b else None))
  v=min(hits,key=lambda h:h[0][0])[0]
  ray=L([u,u+d*v[0]/1000]);target='street'if len(p.stree.query(ray,predicate='intersects'))else 'garden or court'
  result.append(dict(room=room['name'],start=u,direction=d,eye=eye,first=hits[1][1],opening=v[0],blocking=v[1],top=v[2],faces=target,ray=geo(ray)))
 return result
def fit(p,k):
 r=deepcopy(p.z['interiors65'][k]);j=r['building'];shell=p.rows[j];g=p.fp[j];u=pt(g.centroid);X,N=coords(np.array([shell['angle']]));mat=np.array([X[0],N[0]])
 local=lambda v:np.round((np.array(v)-u)@mat.T*1000,7)
 world=lambda v:np.round(u+np.array(v)@mat/1000,12)
 gg=sh.transform(g,local);x0,y0,x1,y1=gg.bounds
 a,b=local(r['doors']);parts=[];y0+=.00002;y1-=.00002
 def room(n,x,y,w,h,side=0):
  a0=B(x,y,x+w,y+h);xy=[x+w/2,y+h if side==-1 else y]
  if side==0:xy=[x+(w if x<0 else 0),y+h*.5]
  win=L([[x+w/2-.85,y+h if side==1 else y],[x+w/2+.85,y+h if side==1 else y]]) if side else None
  assert gg.buffer(.000001).covers(a0),(name,n,gg.bounds,a0.bounds)
  parts.append(dict(name=n,geometry=geo(sh.transform(a0,world)),size=[w,h],entry=world(xy),window=geo(sh.transform(win,world))if win else None))
 name=r['name']
 if k==1:
  room('Studio',-3.42,y0,5.14,4.32,-1);room('Bath',1.51,y0+5.27,2.03,1.88)
  room('Lift',-4.44,y0+5,2,2);room('Stair',1.38,y0+7.7,2.35,3.85)
  path0=[a,[-3.44,y0+6],[-.85,y0+6],[-.85,y0+1.2],[-.85,y0+6.7],[0,y0+6.7],[0,y0+9.6],[2.45,y0+9.6],b]
 else:
  if k==2:
   room('Living',-5.8,y0,5.06,3.75,-1);room('Kitchen',1.42,y0,3.43,3.23,-1)
   cap=max(sh.get_coordinates(gg)[sh.get_coordinates(gg)[:,0]<-1.,1])
   room('Bed 1',-6.45,cap-3.23-.00002,3.51,3.23,1);room('Bed 2',2,y1-2.90,3.75,2.90,1)
   room('Lift',-6.43,-3.1,2,2);room('Stair',4.23,-2.9,2.34,3.85);room('Bath',-6.45,-.6,2.03,1.88)
   path0=[a,[-5.43,-2.1],[-3.27,-2.1],[-3.27,-6.2],[-3.27,-2.1],[-1,-2.1],[-1,3.6],[3.875,3.6],[3.875,8.85],[3.875,3.6],[1.44,3.6],[1.44,-.975],[5.4,-.975],b]
  else:
   room('Lounge',-5.88,y0,5.06,4.87,-1);room('Kitchen',.88,y0,4.87,3.45,-1)
   room('Bed 1',-5.97,y1-4.97,3.5,4.97,1);room('Bed 2',-1.85,y1-4.03,3.39,4.03,1);room('Bed 3',2.31,y1-5.39,2.43,5.39,1)
   room('Bath',-5.6,-1.5,2.03,1.88);room('Lift',-5.68,-5.6,2,2);room('Stair',3,-5.7,2.34,3.85)
   path0=[a,[-4.68,-4.6],[-3.35,-4.6],[-3.35,-11.6],[-3.35,-4.6],[-1,-4.6],[-1,6.1],[3.525,6.1],[3.525,10.5],[3.525,6.1],[1,6.1],[1,-3.775],[4.17,-3.775],b]
 # The private stair and lift are on the ground floor until the level changes. Only the intermediate path is inside the dwelling.
 ar=world(path0);ar[[0,-1]]=np.asarray(r['doors']);l=G(r['path']);full=L([l.coords[0],*ar,l.coords[-1]])
 r.update(path=geo(full),inside=geo(L(ar)),rooms=parts,distance=full.length*1000+2*r['rise'],upAt=ar[1],downAt=ar[-2],comment='Separate ground lobby. The lift opens on the private landing. See the window survey for distances over the street and courtyard.')
 return r
def barns():
 real=observed();choices=[]
 for k,d in real.items():
  for i,h,t,g in d['features']:
   if h!='roof'or t.get('building')not in ['barn','farm_auxiliary']or not .00021<g.area<.00056:continue
   a,b=dims([g])[0];choices.append((abs(a-14)+abs(b-24),i,k,t.get('building'),a,b,g))
 data=[];rows=[]
 for _,i,k,t,a,b,g in sorted(choices,key=lambda r:r[0]):
  if any(e['way']==i for e in data):continue
  data.append(dict(way=i,place=real[k]['name'],use=t,span=[a,b],area=g.area*1e6,geometry=geo(g)))
  rows.append((real[k]['name'],f'[OSM {i}](https://www.openstreetmap.org/way/{i})',f'{t}, {a:.1f} × {b:.1f} m','Field barn','Keep the full bale depth.'))
  if len(data)==3:break
 print([(r['place'],r['span']) for r in data]);refs('B66 · Farm scale',rows);write(out/'barns.json',data)
def test():
 p=atlas();data=[];prev=[]
 for k in range(1,4):
  r=fit(p,k);m=rays(p,r);prev.append(rays(p,p.z['interiors65'][k]));data.append(dict(plan=r,views=m));print(k,[(a['room'],round(a['opening'],1),a['faces'])for a in m])
 write(out/'before.json',prev);write(out/'homes.json',data);barns()
if __name__=='__main__':test()
