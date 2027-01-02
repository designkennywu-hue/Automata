"""Round two. Keep ring starts and 200 m windows fixed for transport sensitivity."""
from revise68 import *
from audit68 import change
def clear_of_transport(r):
 # Remove whole runs, without artificially cutting any woodland rings.
 v=[]
 for g in pieces(r['wood']):
  for h in [g.exterior,*g.interiors]:
   if h.length<.2:continue
   pts=sh.get_coordinates(sh.line_interpolate_point(h,np.arange(0,h.length+.00000001,.02)))
   v.extend(pts[j:j+11] for j in range(0,len(pts)-10,10))
 points=np.array(v);p=sh.points(points.reshape(-1,2));yes=sh.distance(p,frame.boundary)>.0001
 ok=yes.reshape(-1,11).all(axis=1)
 loss=np.maximum(0,100*(1-np.linalg.norm(np.diff(points,axis=1),axis=2).sum(axis=1)/.2))
 def coeff(x):return round(float(x.std()/x.mean()),3)
 allscore=coeff(loss[ok])
 for lines,width in [(list(r['road'])+list(r['street']if 'street'in r else byways+r['local']+r['access']),.014),(r['rail'],.018),(r['highway'],.029)]:
  segs=pieces(lines,1)
  if len(segs):
   index=sh.STRtree(segs);no=sh.distance(p,segs[index.nearest(p)])<=width
   ok&=~no.reshape(-1,11).any(axis=1)
 return dict(all=allscore,left=int(ok.sum()),clear=coeff(loss[ok]))
def observations(o):
 narrow=step_test(o['built']);wide=step_test(o['built'],tolerance=45)
 f=fray(o['wood']);fc=clear_of_transport(o)
 assert f['CV']==fc['all']
 return dict(narrow=narrow,wide=wide,worst=worst(wide),forest=fc,runs=f['n'])
def series(now):
 v={}
 for key,o in [('B62',finalmap()),('First',first()[0]),('B68',now),('I',control('I')),('D',control('D'))]:
  data=observations(o)
  print(key,data['narrow']['pct'],data['wide']['pct'],data['forest'],data['runs'],flush=True)
  v[key]=data
 old=first()[0];extra=dict()
 for k in ['dense','sub','built','rural','wood']:extra[k]=change(old[k],now[k])
 extra['sites']=dict()
 for i in [15,17,19]:
  diff=old['ds'][i].symmetric_difference(now['ds'][i])
  extra['sites'][names[i]]=dict(area_m2=round(diff.area*1e6,2),bounds=diff.bounds if diff.area>0 else None)
 for k in ['narrow','wide']:
  ceiling=max(v[n][k]['pct']for n in ['I','D'])
  assert v['B68'][k]['pct']<=ceiling<v['B62'][k]['pct']
 assert v['First']['wide']['pct']>max(v[k]['wide']['pct'] for k in ['I','D'])
 assert old['wood'].equals_exact(now['wood'],0) and old['scrub'].equals_exact(now['scrub'],0)
 assert all(old['grounds'][i][j][1].symmetric_difference(now['grounds'][i][j][1]).area<.000001 for i in names for j in range(2))
 v.update(changes=extra)
 (out/'second.json').write_text(json.dumps(v,indent=1))
 return v
if __name__=='__main__':
 series(pickle.loads((cache/'street68').read_bytes())[0])
def second_plates():
 v=json.loads((out/'second.json').read_text());r,q=current();old,qr=first()
 # Two fixed examples, both worst windows from the reviewed plan and
 # both worst windows remaining in the replacement. Show every flagged tread.
 rows=[('Mill valley',(-1.903,3.207),1.31),('College and south road',(1.811,-3.741),1.52)]
 for title0,name in [('First','First review'),('B68','Revised')]:
  for j,(score,p)in enumerate(v[title0]['worst'][:2]):
   rows.append((name+'   /   '+str(j+1)+'     •     '+str(score)+' m',p,1.06))
 w=2760;h=2485;d=635
 s=header(w,'B68    /    SECOND REVIEW','Where the longest runs were found','First drawing on the left of each pair, revised on the right. The lower four pairs are ranked by the total length in red inside a 700 m square. North up.')
 for i,(name,p,span) in enumerate(rows):
  x=53+1358*(i%2);y=289+724*(i//2)
  s+=label(x,y-55,name,25,ink,1)
  for j,(o,tag0,b)in enumerate([(old,'First',qr),(r,'B68',q)]):
   f=Frame(x+653*j,y,d,d,*p,span)
   a=dict(o,plots=pick(b['plots'],B(*f.b)))
   g=panel(f,a,wood=False)
   g+=haloed(f,pick([L(l)for l in v[tag0]['wide']['locations']],B(*f.b)),4.5,terra)
   if i>=2:g+=dashed(f,B(*rect(*p,.35)),1.5,pine,'6 6')
   s+=label(f.x,y-16,'Before' if j==0 else 'After',21,mut,1)+f.border(g)+ruler(f,200)
 s+=label(54,h-87,'Search one square centred on each connecting leg. Rank by tread length inside the square by midpoint, skipping overlaps. Turns from 45° to 135° count.',22,ink)
 render(out/'back-lines.png',w,h,s+finish(w,h,'Top row spans 1.31 km and 1.52 km. Each lower panel spans 1.06 km. The dashed box marks the measurement window.'))
 w=2690;h=1660;d=496
 s=header(w,'B68    /    TWO ANGLE RANGES','The wider check caught the slanted teeth','Red shows alternating turns from 45° to 135°. All maps show 12 km squares. Both tests measure the length carried by treads up to 180 m, with legs of at least 10 m.')
 for j,(k,o,n)in enumerate([('B62',finalmap(),'B62'),('First',old,'B68   /   first'),('B68',r,'B68   /   revised'),('I',control('I'),'Vigevano'),('D',control('D'),'Nuremberg')]):
  x=54+519*j;y=274;f=Frame(x,y,d,d,0,0,12);t=v[k]
  g=box(x,y,d,d,'#faf7ee')+f.geom(o['wood'],'#c3d6ba')+f.geom(o['built'],'#9ba9a8')+f.geom(o['water'],'#8fbfc9')
  g+=f.geom([L(l)for l in t['wide']['locations']],'none',terra,2.7)
  s+=label(x,y-26,n,30,pine if j==2 else ink,1)+f.border(g)+ruler(f,1000)
  for i,(key,txt,limit)in enumerate([('narrow','78–102°',7.013),('wide','45–135°',11.153)]):
   val=t[key]['pct'];c=pine if val<=limit else terra;u=860+145*i
   s+=label(x,u,txt,24,ink,1)+label(x+d,u,f'{val:.3f}%',40,c,1,'end')
   s+=box(x,u+18,d,10,pale)+box(x,u+18,d*val/18,10,c)+stroke(x+d*limit/18,u+11,x+d*limit/18,u+35,ink,2)
   s+=label(x,u+63,str(t[key]['steps'])+' treads',20,mut)
  t1=t['forest']
  s+=label(x,1241,'All forest edges',23,ink)+label(x+d,1241,f"{t1['all']:.3f}",27,ink,1,'end')
  s+=label(x,1297,'Away from transport',23,pine)+label(x+d,1297,f"{t1['clear']:.3f}",27,pine,1,'end')
  s+=label(x,1346,str(t1['left'])+' of '+str(t['runs'])+' runs retained',21,mut)
 s+=stroke(54,1111,w-54,1111,mut)+label(54,1171,'Woodland    /    How much 200 m stretches vary in roughness',29,ink,1)+stroke(54,1403,w-54,1403,mut)
 s+=put('Ticks mark the higher of the two real shares. The first B68 proposal passed the square test and failed the wider one. The revised edge is below both ceilings.',54,1462,95,24,34)
 s+=put('Forest outline unchanged since the first B68 review. To exclude transport, drop a whole run if a sample is within 14 m of a street, 18 m of rail or 29 m of a highway.',1374,1462,92,24,34)
 render(out/'checks.png',w,h,s+credit(w,h,'The same tests apply to all five maps. The full survey with coordinates is in second.json.'))
if __name__=='__main__' and '--draw' in sys.argv:second_plates()
