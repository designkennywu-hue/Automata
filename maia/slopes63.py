from shoulder63 import *
import csv
def census(land):
 p=init();d,e,items=realSlope()
 fields=[('field',j,g) for j,g in enumerate(p.farm)]+[('village',j+66,g)for j,g in enumerate(p.vs)if not g.is_empty]+[('clearing',j,G(u['outline']))for j,u in enumerate(holes(p))]
 cen=np.array([pt(g.representative_point())for k,i,g in fields])
 t=np.linspace(0,2*np.pi,24,endpoint=False)
 ring=(cen[:,None,None,:]+np.c_[np.sin(t),np.cos(t)][None,:,None,:]*np.array([.09,.15,.22])[None,None,:,None]).reshape(-1,2)
 def test(a):
  climb=app(a,ring).reshape(-1,24,3)-app(a,cen)[:,None,None]
  pct=np.max((climb>12).mean(axis=1),axis=1)
  return pct,np.hypot(*np.gradient(a,20))*100
 pct,s0=test(prior[0]);pc,s1=test(land)
 rows=[];areas=np.array([abs(r[1])for r in items]);perim=[]
 for j,(k,i,g)in enumerate(fields):
  line=g.minimum_rotated_rectangle.exterior
  q=np.vstack([cen[j],samp(line,.02)])
  perim.append(samp(g.boundary,.012));rows.append(q)
 def med(a,v,fn=np.median):
  u=app(a,np.vstack(v));return np.array([fn(h)for h in np.split(u,np.cumsum([len(g)for g in v])[:-1])])
 before=med(s0,rows);after=med(s1,rows)
 def wall(s):return med(s,perim,lambda h:(h>=40).mean())
 wa,wb=wall(s0),wall(s1)
 with open(out/'slopes.csv','w')as f:
  w=csv.writer(f);w.writerow('kind id x y m2 old_pct new_pct Puli_osm Puli_m2 Puli_pct old_bowl_fraction new_bowl_fraction old_wall_fraction new_wall_fraction'.split())
  for j,(k,i,g)in enumerate(fields):
   id,b,c=items[np.argmin(abs(areas-g.area))];w.writerow([k,i,*cen[j].round(4),round(g.area*1e6),round(before[j],2),round(after[j],2),id,round(b*1e6),round(c,2),*np.round([pct[j],pc[j],wa[j],wb[j]],3)])
 checks={}
 for x,y,id in [(1.74,4.41,3),(1.99,5.49,3),(-2.85,-4.49,17)]:
  g=p.st[id];t=g.project(P(x,y));pts=sh.get_coordinates(sh.line_interpolate_point(g,np.linspace(t-.28,t+.28,141)))
  def sample(a):
   h=app(a,pts);j=40+h[40:101].argmin();return np.round([h[:j].max(),h[j],h[j:].max()],1).tolist()
  checks[str(id)+'/'+str(y)]=[sample(z)for z in [prior[0],land]]
 stats=dict(total=len(fields),bowl75=[sum(x>=.75)for x in [pct,pc]],wall75=[sum(x>=.75)for x in [wa,wb]],slope=[q3(x)for x in [before,after]],realSlope=q3([t[2]for t in items]),samples=checks,maxSlope=after.max(),steep=sum(after>10))
 print(stats);print([(fields[j][:2],cen[j]) for j in np.where((pc>=.75)|(wb>=.75))[0][:10]])
 write(out/'landtest.json',stats)
if __name__=='__main__':census(np.load(cache/'bench63.npz')['land'])
