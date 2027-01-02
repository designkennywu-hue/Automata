from stride66 import *
def frameviews(p):
 prep(p);z=p.z;vws=z['lookouts66'];results=[];used=Counter()
 for k in [9,14,10,11,12,13,0,1,2,3,4,5,6,7,8]:
  q=vws[k];a=q['start'];h=q['eye'];test=[]
  for j,v in enumerate(z['anchors']):
   b=v['xy'];top=p.top[p.limit+j];l=L([a,b])
   t=angle(p,j,a,b,h,top)
   if t and t['visibleM']>=min(5,p.ht[p.limit+j]*.3):
    sc=t['visibleM']**.4/(1+l.length*.35)/(1+used[j]*.8);test.append((sc,j,b,top,t['visibleM']))
  if not test:
   g=p.st[q['road']];d=g.project(P(q['roadPoint']));places={}
   for shift in [.012,-.012,.025,-.025,.04,-.04]:
    v0=d+shift
    if not .01<v0<g.length-.01:continue
    near=pt(g.interpolate(v0));dr=pt(g.interpolate(v0+.001))-pt(g.interpolate(v0-.001));nor=np.array([-dr[1],dr[0]])/np.linalg.norm(dr)
    for sign in [-1,1]:
     aa=near+sign*nor*(.0064 if q['road']>=10 else .010)
     hh=float(app(p.lvl[1],[aa])[0])+1.65
     if len(p.ft.query(P(aa).buffer(.00095),predicate='intersects'))or hh-app(p.lvl[0],[aa])[0]<1:continue
     for j,v in enumerate(z['anchors']):
      b=v['xy'];top=p.top[p.limit+j];l=L([aa,b]);t=angle(p,j,aa,b,hh,top)
      if t and t['visibleM']>=min(5,p.ht[p.limit+j]*.3):
       sc=t['visibleM']**.4/(1+l.length*.35)/(1+used[j]*.8);test.append((sc,j,b,top,t['visibleM']));places[sc]=(aa,hh,near)
   if test:
    a,h,near=places[max(test)[0]];q.update(start=a,eye=h,landingRise=0,roadPoint=near)
  if test:
   _,j,b,top,m=max(test);used[j]+=1;name=z['anchors'][j]['name'];target=name+' skyline' if j==1 else name+' roof'
   q.update(index=p.limit+j,target=target,name=name+' from '+q['name'],end=b,top=top,visibleM=m,metres=round(L([a,b]).length*1000),bearing=round((90-np.degrees(np.arctan2(*(np.array(b)-a)[::-1])))%360))
  elif q['target']=='river':
   q.update(name='River bend from '+q['name'],target='river bend',visibleM=0)
  else:
   q.update(name=q['name']+' rest',rest=True,reason='No verified landmark or river view. Keep the seat and charger.',target='rest stop',metres=0,visibleM=0)
  print(k+1,q['name'],q['visibleM'],flush=True)
 write(out/'outlooks2.json',vws)
if __name__=='__main__':frameviews(atlas(66))

