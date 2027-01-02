from before64 import *
import networkx as nx
from levels63 import mask,limit,edt,blur,X,Y
from shapely.ops import substring
import base64
new=loadplan(64);links,nodes=pickle.load(open(cache/'net64','rb'))
closed=[n for n,r in enumerate(cross)if r[1]>=49 and n not in [22,24]]
def paths():
 graph=nx.Graph();blocked=[];both=nx.Graph()
 for i,lo,hi,k,h in links:
  src,dst=[tuple(np.round(q,6))for q in [h.coords[0],h.coords[-1]]]
  both.add_edge(src,dst)
  if i in (750,1233):continue
  cut=[n for n in closed if cross[n][1]==i and h.distance(P(u[n]))<.000002]
  if cut:blocked.extend(cut);continue
  graph.add_edge(src,dst)
 print('graph',nx.number_connected_components(graph),nx.number_connected_components(both),blocked)
 assert set(blocked)==set(closed) and nx.is_connected(graph) and nx.is_connected(both)
def recompute():
 # Only recover roadbed inside the stationing intervals of the redundant local dips.
 protect=mask([g.buffer(.025) for g in [*p.st[:49],*p.net['motor'],*p.net['ramp'],*p.paths[:8]]]+[P(u[j]).buffer(.045)for j in range(45)if j not in closed])
 d=edt(~mask([P(u[j]).buffer(.11)for j in closed]))
 candidate=a[1]+np.maximum(0,base-a[1])*np.clip(1-d/12,0,1)
 b=np.maximum(a[1],limit(np.where(protect,a[1],candidate),.048))
 b[protect]=a[1][protect];print('raised',round(np.max(b-a[1]),2))
 return b
def regroup():
 paths()
 b=recompute()
 site=a.copy();site[1]=b;np.savez_compressed(home/'levels-64b.npz',metres=site)
 new['levelGrid']['b64npz']=base64.b64encode((home/'levels-64b.npz').read_bytes()).decode()
 active=set(new['titleIDs']);removed={r['title']:r for r in new['exclusions']};oldid=set(active);approach=[];gates=sh.points(m[:,3:5])
 # Return held frontages only on recovered dry ground. Keep each new turning head out of the titles.
 t0=p.st[m[:,2].astype(int)];xx=sh.get_coordinates(sh.line_interpolate_point(t0,sh.line_locate_point(t0,gates)))
 diff=app(a[0],m[:,3:5])-app(b,xx);raise0=app(b-a[1],xx)
 held=[k for k,e in removed.items()if e['use']=='rail headwall']
 for k in held:
  if diff[k]<=1.50 and raise0[k]>0:active.add(k);removed.pop(k)
 orig=count(q);test=[];maxgrad=0;doors=[]
 for n,(i,j,x,y,h,t)in enumerate(cross):
  g=p.st[j];d=g.project(P(x,y));depth=app(base,[[x,y]])[0]-app(b,[[x,y]])[0]
  v0=dict(id=n,track=i,street=j,km=d,xy=[x,y],role='foot'if n in closed else 'road',dip=depth,rail=t)
  if n in closed:
   v0.update(gallery=t-5.1,clearM=3.3,widthM=4)
   ends=[]
   for sign in [-1,1]:
    end=np.clip(d+sign*.032,0,g.length);v1=pt(g.interpolate(end));top=app(b,[v1])[0]
    # Step-free cabin also reaches low streets where the railway already stands high.
    ends.append(dict(at=end,xy=v1,level=top,lift=abs(top-t+5.1)))
    w0=P(v1).buffer(.009)
    for k in vt.query(w0,predicate='intersects'):
     if int(k)in active:
      active.remove(int(k));removed[int(k)]=dict(title=int(k),use='turn and lift',geometry=z0['titles'][k])
   v0.update(ends=ends,line=geo(substring(g,ends[0]['at'],ends[1]['at'])))
  else:v0.update(clearM=t-app(b,[[x,y]])[0]-1.8)
  test.append(v0)
 for i,g in enumerate(p.st):
  pts=samp(g,.006);r0=app(b,pts);maxgrad=max(maxgrad,abs(np.diff(r0)).max()*(len(r0)-1)/(10*g.length))
  if np.max(app(a[0],pts)-r0)>18:raise ValueError(i)
 new['crossings64']=test
 plots=np.array(sorted(active));new['titleIDs']=plots.tolist()
 new['exclusions']=list(removed.values())
 new['titles']=[z0['titles'][j]for j in plots];new['front']=[z0['front'][j]for j in plots]
 new['district64']=[new['districtByTitle63'][j]for j in plots]
 for rec,n in zip(new['front'],new['district64']):rec[1]=n
 new['gradeDoors']=[dict(r,rise=diff[r['title']])for r in q['gradeDoors']if r['title']in active and diff[r['title']]>1.5]
 loss=count(new);saved=sorted(active-oldid)
 with open(out/'after.csv','w')as f:
  w=csv.writer(f);w.writerow('id track street kind result dip headroom before after'.split())
  for n,r in enumerate(test):w.writerow([n,r['track'],r['street'],p.kinds[r['street']],r['role'],round(r['dip'],2),round(r['clearM'],3),orig[n],loss[n]])
 write(out/'rail-changes.json',dict(before=int(sum(orig)),after=int(loss.sum()),restored=saved,turnLoss=list(sorted(oldid-active)),net=len(plots),maxPct=maxgrad,roadClear=min(d['clearM']for d in test if d['role']=='road'),foot=closed,details=test))
 print('before and after',sum(orig),loss.sum(),len(saved),len(oldid-active),'max',maxgrad,'approaches',[(r['id'],np.round([q['lift']for q in r['ends']],1).tolist())for r in test if 'ends'in r])
 assert maxgrad<7 and loss.sum()<sum(orig)
 new['changes'].append('T-159. Keep the driving bridge on 63 and the sole connector at 62 east. Eleven local crossings now terminate at turning heads linked by lifts and pedestrian galleries. See crossings64 and the revised local grade plane.')
 storeplan(new,64)
if __name__=='__main__':regroup()
