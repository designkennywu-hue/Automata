from work66 import *
def inventory(p):
 z=p.z;ff=z['functions66'];t=cKDTree(p.doors);places=defaultdict(list)
 for q in ff:places[q['ground']].append(q['id'])
 with open(out/'uses.csv','w')as file:
  w=csv.writer(file);w.writerow(['ground','buildings','homes','p10 p50 p90 nearest like door in m','modal neighbours by 6 nearest doors','B65 type IDs'])
  for k,ii in sorted(places.items()):
   same=cKDTree(p.doors[ii]).query(p.doors[ii],k=2)[0][:,1]*1000
   others=t.query(p.doors[ii],k=7)[1][:,1:];names=Counter(ff[j]['ground']for j in others.ravel())
   w.writerow([k,len(ii),sum(ff[j]['homes']for j in ii),show(q3(same))if len(ii)>1 else '',', '.join(n for n,m in names.most_common(4)),sorted(set(p.rows[j]['type']for j in ii))])
 print('homes by class',[(q['name'],ff[q['building']]['ground'],ff[q['building']]['homes'])for q in z['interiors65']])
 print('potential small floors',[(r['ground'],r['id'],r['gross'])for r in ff if r['homes']>0 and r['gross']<35][:5])
def link(p,j,k):
 steps=nx.shortest_path(p.g,int(j),int(k),weight='m');a=steps[1:-1];coords=[p.doors[j],p.gates[j],a[0]]
 for u,v in zip(a,a[1:]):coords.extend(along(p,u,v)[1:])
 return L([*coords,p.gates[k],p.doors[k]]),a
def worst(p):
 z=p.z;w=2360;h=1500;s=page(w,'66 / 09','Who has a long walk to school?','Estimated residents weighted by home capacity. The line follows the longest approach from home to a proposed primary school. No bus ride or shortcut is counted.')
 data=z['services66']['coverage'];r=data[0];u=r['region'];a=u['fromID'];b=u['toID'];l,_=link(p,a,b);print('school',l.length,u,p.names[p.rows[a]['district']])
 X,Y,x,y=l.bounds;f=Frame(46,211,1470,1160,(X+x)/2,(Y+y)/2,max(x-X,(y-Y)*1.3)*1.19)
 v=p.land(f)+p.street(f)
 for q in z['functions66']:
  if 'walk'in q and B(*f.b).contains(P(q['entry'])):v+=circle(*f.pos(*q['entry']),1.95,teal if q['walk']['Primary school'][1]<=1000 else '#ba7745','none',0)
  if q['ground']=='Primary school':v+=badge(*f.pos(*q['entry']),'S',14,rail)
 v+=line(f,l,8,snow)+line(f,l,4.5,red)+badge(*f.pos(*p.doors[a]),'H',20,ink)+badge(*f.pos(*p.doors[b]),'S',19,rail)
 s+=f.border(v)+scale(f,500);x=1570
 s+=label(x,251,p.names[p.rows[a]['district']]+'    /    %.2f km'%(l.length),32,ink,1)+paragraph(x,306,'The longest walk needs a school run. Orange homes lie beyond 1 km by street. Green homes are closer. Purple marks school doors.',56,23,32)
 for j,q in enumerate([data[i]for i in [0,1,4,5,6,10]]):
  y=491+j*141;s+=label(x,y,q['use']+'    /    '+str(q['buildings'])+' sites',24,teal,1)
  for k,nm in enumerate(['city','region']):
   o=q[nm];s+=label(x,y+38+k*30,('Dense city' if not k else 'All homes'),21,mut)+label(x+169,y+38+k*30,f"90% by {o['p90']:,} m     /     longest {o['max']:,} m",21)
 finish('access',w,h,s,'Measured along B64 centre lines with door approaches. Crossings and lifts do not add wait time here. S = school. H = home.',out)
if __name__=='__main__':
 p=atlas(66);streets(p);inventory(p);worst(p);banks(p)

