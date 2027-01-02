"""Dedicated corrected edges for B62."""
from details62 import *
def windows62(r,q):
 for name,u,v,x,y,title0,subtitle in [
 ('mill-valley',-1.38,3.85,-1.37,1.5,'Mill valley','Pasture cuts into the wooded slope. Trees follow the stream through the fields and reach back up the gullies.'),
 ('north-pass',2.24,4.15,2.3,-1.76,'North pass','Small stands and scrub break the edge above the last houses. Narrow clearings climb the mountainside.')]:
  w,h=2910,1750;d=1374
  s=header(w,'11     /     FOREST EDGE',title0,subtitle)
  for i,(cx,cy,rr) in enumerate([(u,v,r),(x,y,neighbourhoods('I'))]):
   x0=54+i*1427;y0=262;f=Frame(x0,y0,d,d,cx,cy,3)
   g=box(x0,y0,d,d,'#f3efde')
   if i==0:
    g+=f.geom(sh.clip_by_rect(r['scrub'],*f.b),palette['Scrub'])
    g+=f.geom(sh.clip_by_rect(q['mat']['Scrub'],*f.b),palette['Scrub'])
    g+=f.geom(sh.clip_by_rect(q['mat']['Pasture'],*f.b),palette['Pasture'])
    g+=f.geom(sh.clip_by_rect(q['mat']['Orchard'],*f.b),palette['Orchard'])
    g+=f.geom(pick(q['agri'],B(*f.b)),'#f0e4bd','#c8b684',1)
   else:
    # Actual mapped field lines rather than cover-reporting cells for the wood comparison.
    a=Atlas('I');c=np.array(xy('I',*refs62['I'][:2]))
    for key in ['field','built','site']:
     g0=a.read(key,rect(*(c+np.array([cx,cy])*1000),1500),True)[2]
     pl=sh.transform(g0,lambda ar:(ar-c)/1000)
     g+=f.geom(pl,'#f0e4bd'if key=='field'else '#c9b3a0','#c8b684',1)
   g+=f.geom(sh.clip_by_rect(rr['wood'],*f.b),'#83a786')
   if not i:
    g+=f.geom(pick(q['contours'],B(*f.b)),'none',pine,1.1,'opacity=".38"')+f.geom(sh.clip_by_rect(r['built'],*f.b),'#c9b3a0')
    g+=f.geom(r['local'],'none',snow,2.2)
   else:g+=f.geom(rr['street'],'none',snow,1.7)
   g+=f.geom(rr['water'],'#78b5c9')+f.geom(rr['flow'],'none','#669bae',1.6)
   g+=haloed(f,rr['road'],3.8,roadcolour)+haloed(f,rr['rail'],3,trackink)+haloed(f,rr['highway'],4,clay)
   s+=label(x0,y0-21,['Maia    /    '+title0,'Italy    /    Ticino woods'][i],27,pine,1)+f.border(g)+bar(x0+24,y0+d-30,'500 m',f.p*.5)
  render(out/(name+'.png'),w,h,s+credit(w,h,'3 km square each. Green = woods. Pale green = scrub or grass. Real map shows land use polygons directly.'))
 w,h=2750,1890
 s=header(w,'12     /     THE FINANCIAL BANK','A walk, a public square and a working yard','Three places that used to read as crop strips. The park follows the shore. A forecourt and an apron share the station side.')
 f=Frame(54,221,1920,1520,1.32,-.43,2.64)
 g=landpaint(f,r,q)+townpaint(f,r)+transit(f,r)
 shoreline=channel.offset_curve(-.136)
 k=substring(shoreline,shoreline.project(P(.2,-.1)),shoreline.project(P(2.24,-.22)))
 g+=haloed(f,k,6,pine)
 for i,(p,n,c)in enumerate([((1.1,.4),'River park','Exchange bank'),((1,-1),'Forecourt','Station square'),((2,-1.25),'Goods apron','Goods apron')]):
  a=next(g for t,use,w0,g in q['land']if t==c)
  g+=f.geom(next(z for z in pieces(a) if z.contains(P(p))),'none',pine,3.4)
  g+=badge(*f.pos(*p),i+1,23,pine)
 for p,t in [((.8,.72),'Old bridge'),((.45,-.5),'Market'),((1.64,-.56),'Exchange'),((2.45,-.42),'Pump basin'),((.78,-1.297),'Central'),((.25,.65),'Fort orchard')]:
  g+=tag(f,p,t,26,ink)
 s+=f.border(g)+bar(79,1713,'500 m',f.p*.5)
 for i,(title1,desc,col) in enumerate([('Exchange bank','Take the riverside path below the bridge. The bend makes room for a floodable lawn on the low side of the offices.','River park'),('Station forecourt','A paved square in the gap between the first office streets and the tracks leads towards Central.','Forecourt'),('Goods apron','Keep room to unload along the railway. Trucks enter from the eastern collector clear of the public square.','Freight yard')]):
  X,Y=2046,311+i*387
  s+=badge(X,Y,i+1,23,pine)+label(X+52,Y+12,title1,35,ink,1)+box(X-16,Y+64,48,32,palette[col])+label(X+54,Y+93,col,27,pine,1)+paragraph(X-16,Y+161,desc,44,27,37,mut)
 s+=label(2028,1486,'The three checks',31,ink,1)+paragraph(2028,1546,'Each marker falls within its reserved ground in the saved map. No marker touches farmland.',42,27,37,pine)
 render(out/'exchange-bank.png',w,h,s+foot(w,h,'The proposed uses fill the original gaps. The footprint of the city and the station site stay fixed.'))
def report(r,q):
 a=['# Open ground in Branch lines','','[Two pilot windows](../../chunk/shots/maia/B62/trial.png) · [Mill valley](../../chunk/shots/maia/B62/mill-valley.png) · [North pass](../../chunk/shots/maia/B62/north-pass.png) · [Exchange bank](../../chunk/shots/maia/B62/exchange-bank.png)','','Each reservation has geometry under openGround in the saved plan. The larger woods, scrub along the forest, water, transport corridors, Meadow Park and the built groups have separate layers. A use can span several polygons. Areas below are total holdings for each use and reason.','','| Reservation | Use | ha | Why |','|---|---|---:|---|']
 for n,c,reason,g in q['land']:
  a.append(f'| {n} | {c} | {g.area*100:.2f} | {reason} |')
 (notes/'open62.md').write_text('\n'.join(a)+'\n')
if __name__=='__main__':
 r=finalmap();q=basecol(r);windows62(r,q);report(r,q)

