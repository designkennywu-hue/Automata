from sides66 import *
import fix65,audit65
def sites(p):
 z=p.z;ex=read('school-examples');ff=z['functions66'];school=z['school66'];w,h=3140,2600
 s=page(w,'66 / 09','A school needs a yard     /     Six joined sites','All panels span 310 m. Purple buildings share the ochre school site. The circle shows the largest clear play space in the former back land. Red marks a gate.')
 for k,(j,i)in enumerate([(0,10),(1,2),(2,1),(6,5),(21,7),(24,9)]):
  r=school[j];e=ex[i];x=48+k%2*1540;y=231+761*(k//2)
  for a,q in enumerate([r,e]):
   u=G(q['land']);b=G(q['roof'])if a else p.fp[r['wings']];x0=x+a*741
   f=Frame(x0,y+44,714,570,*pt(u.envelope.centroid),.31)
   if not a:
    v=window(p,f,False);name=r['name']
   else:
    v=osm(f,real[q['place']]);name=('Nördlingen   /   shared grounds'if q['place']=='D7'else 'Itabashi   /   '+q['stage'])+'    ·    '+str(q['id'])
   v+=f.geom(u,'#f0d995',ink,1.6)+f.geom(b,rail,snow,.7)
   if not a:
    v+=f.geom(P(q['center']).buffer(q['radius']/1000),'#b6c887',teal,1.4)+circle(*f.pos(*ff[q['gate']]['entry']),8,red)
   s+=label(x0,y+16,name,23,ink,1)+f.border(v)+scale(f,50)
   area=q['area'];roof=q['built']if a else q['roof']
   s+=label(x0,y+653,f"Site {area:,}   /   roofs {roof:,}   /   open {area-roof:,} m²",21,ink,1)
   if not a:s+=label(x0,y+689,f"{q['loss']} homes removed    ·    {len(q['wings'])} buildings converted",20,mut)
 finish('schools',w,h,s,'Open area includes circulation. Compare school-examples.json and schools.csv. School rooms and enrolment are unverified.',out)
def coverage2(p):
 z=p.z;s=z['services66'];w=2860;h=1880;old=json.load(open(oldplan/'B66/services.json'))
 v=page(w,'66 / 09','The same homes, different service doors','Residents within 1,500 m of fire service and 2,000 m of groceries. Fire coverage is a road access proxy. School assignments share demand and can be farther than the closest gate.')
 ff=z['functions66']
 for k,n in enumerate(['Primary school','Supermarket','Fire station']):
  x=45+927*k;y=220;q=next(a for a in s['coverage']if a['use']==n);o=next(a for a in old['coverage']if a['use']==n)
  f=Frame(x,y+57,898,858,-.2,-.25,9.8)
  t=p.land(f)+p.street(f,minor=False)
  for r in ff:
   if r['homes']and n in r['walk']:t+=circle(*f.pos(*r['entry']),1.5,teal if r['walk'][n][1]<=q['target']else red,'none',0)
  for r in ff:
   if r['ground']==n:t+=circle(*f.pos(*r['entry']),10,rail,snow,2)
   if n=='Primary school'and r['ground']=='Middle school':t+=circle(*f.pos(*r['entry']),10,yellow,ink,2)
  v+=label(x,y+25,n+'    /    '+str(q['buildings'])+' sites',31,ink,1)+f.border(t)+scale(f,1000)
  v+=label(x,y+980,f"Dense city   /   {q['target']:,} m",24,ink,1)
  for b0,val in enumerate([o['city']['servedPct'],q['city']['servedPct']]):
   y0=y+1042+b0*63;v+=box(x+125,y0-21,577,21,'#dcded4')+box(x+125,y0-21,5.77*val,21,teal if b0 else mut)+label(x,y0,['Before','After'][b0],22)+label(x+733,y0,f'{val:.1f}%',24,ink,1)
  a=q['region'];v+=label(x,y+1180,f"Region   /   90% by {a['p90']:,} m, longest {a['max']:,} m",23,teal,1)
  v+=paragraph(x,y+1242,['Yellow marks ten middle schools. Use the school gate list to follow each primary group into a middle school. A building is assigned as one group.','Every dense district has a supermarket. Some occupy the ground floor of housing. Compact stores take cues from Fengyuan and Nördlingen.','The new crews have a direct main road or a short approach from a local street. Walking distance does not establish emergency drive time.'][k],61,23,34)
 v+=label(46,1746,'Purple dots show service doors. For school and grocery walks, teal marks homes inside the threshold and red marks longer walks.',22,mut)
 finish('reach',w,h,v,'The edge of the 12 km region is cropped. Statistics cover the full plan. Compare access.png for the longest school walk.',out)
def check2(p):
 z=p.z;ff=z['functions66'];schools=z['school66']
 def bad(r):
  g=G(r['yard']);v=G(r['land']);b=uni(p.fp[r['wings']]);m=r['stage']=='Middle school'
  return g.is_empty or g.area<.001 or g.intersection(b).area>1e-9 or (v.area-b.area)*1e6<(7900 if m else 3500) or sh.maximum_inscribed_circle(g,tolerance=.0005).length<.011 or not 5207<=v.area*1e6<=16083
 def cluster(items):
  return [list(map(int,u))for u in cKDTree([e['entry']for e in items]).query_pairs(.035)]
 def missing(ss):return sorted(set(range(20))-set(e['district'] for e in ss if e['ground']=='Supermarket'))
 s0=[q for q in ff if q['ground']=='Supermarket'];x=s0[0];y=dict(s0[1],entry=np.array(x['entry'])+[.025,0]);m=[r for r in s0 if r['district']!=2]
 v=vec([a['land']for a in schools]);i,j=sh.STRtree(v).query(v,predicate='intersects')
 data=dict(noYard=[r['gate']for r in schools if bad(r)],overlappingSites=int(sum(sh.area(sh.intersection(v[i[i<j]],v[j[i<j]]))>1e-9)),schoolStreetConflicts=p.stree.query(v,predicate='intersects').shape[1],cluster={n:cluster([q for q in ff if q['ground']==n])for n in ['Primary school','Middle school','Supermarket','Fire station']},missing=missing(s0),faultYard=bad(dict(schools[0],yard=geo(sh.Polygon()))),faultPair=bool(cluster([x,y])),faultDistrict=missing(m),foodMax=max(r['walk']['Food within 200 m'][1]for r in ff if r['homes']and r['district']<20),separatedWalls=sum('wall66'in q and bool(q['separatedBy'])for q in z['exclusions']),removals=sum(q['loss']for q in schools),retail=sum(q['group']==1 for q in ff))
 print(data,flush=True);write(out/'revision.json',data)
 assert not any(data[k]for k in ['noYard','overlappingSites','schoolStreetConflicts','missing','separatedWalls'])and not any(data['cluster'].values())and data['faultYard']and data['faultPair']and data['faultDistrict']==[2]and data['foodMax']<=200
 fix65.out=out;audit65.out=out;fix65.check(p,z);audit65.audit(p)
if __name__=='__main__':
 p=atlas(66);check2(p);real=observed();sites(p);coverage2(p);maps(p);streets(p);worst(p);district(p)

