"""Checks on the real drawn shapes: slopes, clear streets, access, floor space, tower views."""
from plan import *
def grade(l,U,win=12):
 d=np.arange(0,l.length-win,4);
 if len(d)<2:return np.zeros(1)
 a=sh.get_coordinates(sh.line_interpolate_point(l,d));b=sh.get_coordinates(sh.line_interpolate_point(l,d+win));z=lambda q:mc(M[1],[(q[:,1]+8050)/S_,(q[:,0]+8050)/S_],order=1)+(0 if U is None else mc(U,[(q[:,1]+8050)/S_,(q[:,0]+8050)/S_],order=3,prefilter=False))
 return abs(z(b)-z(a))/win*100
S_=B.S
print('NEW streets: name, length, width, grade median / worst')
for n,w,r,k,l in ST:g=grade(l,B.Uc);print(f'  {n:20s}{l.length:5.0f} m {w:5} m  {np.median(g):4.1f} /{g.max():5.1f} %  from {H(*l.coords[0])[0]:.0f} to {H(*l.coords[-1])[0]:.0f}')
near=sh.box(1200,-1300,2500,0)
for k in('avenue','collector','local','lane'):
 a=[];b=[];c=[]
 for kk,l in net:
  if kk==k and l.intersects(near):
   for q in sh.get_parts(l.intersection(near).difference(S.buffer(-3)if k in('local','lane')else Pt(0,0))):
    if q.geom_type=='LineString'and q.length>20:a+=list(grade(q,None));b+=list(grade(q,U0));c+=list(grade(q,B.Uc))
 print(f'KEPT {k:10s} worst before hills {max(a):.1f}, with market hill {max(b):.1f}, now {max(c):.1f};  99% {np.percentile(a,99):.1f} / {np.percentile(b,99):.1f} / {np.percentile(c,99):.1f}')
pp=[h['p']for h in houses]+[BASE,HALL];al=unary_union([l.buffer(w/2-.3,cap_style='flat')for _,w,_,_,l in ST]+[g.buffer(WALL[k]/2-.3)for k,g in main])
bad=[(round(q.centroid.x),round(q.centroid.y),round(q.intersection(al).area,1))for q in pp if q.intersection(al).area>1];print('buildings in a street',bad)
t=sh.STRtree(pp);ij=t.query(pp,predicate='intersects').T;ov=[(i,j)for i,j in ij if i<j and pp[i].intersection(pp[j]).area>1];print('overlaps',len(ov),[(round(pp[i].centroid.x),round(pp[i].centroid.y),round(pp[i].intersection(pp[j]).area))for i,j in ov[:8]])
pub=unary_union([al,COURT,STEPS,GARDEN,YARD,HALF]+[l.buffer(2.5)for l in PASS]);yards=unary_union([b.difference(unary_union(pp))for b in blocks]+[pub]).buffer(.05);comp=[c for c in sh.get_parts(yards)];big=max(comp,key=lambda c:c.area)
stuck=[q for q in pp if q.distance(pub)>.6 and big.buffer(.3).intersection(q.boundary).length<2];print('buildings without a way to a street',len(stuck),[(round(q.centroid.x),round(q.centroid.y))for q in stuck[:8]])
foot=[]
for h in houses:
 c=np.asarray(h['p'].exterior.coords);z=H(c[:,0],c[:,1]);foot.append(np.ptp(z))
foot=np.array(foot);print('ground drop under one building: median %.1f, over 3 m: %d, max %.1f'%(np.median(foot),(foot>3).sum(),foot.max()))
I=[i for i,q in enumerate(F)if S.contains(C[i])];fo=lambda i:F[i].area*rows[i]['floors'];new=sum(h['p'].area*round(h['h']/3.9)+(h['shaft'].area*round((h['top']-h['h'])/3.9)if'shaft'in h else 0)for h in houses)+SHAFT.area*49+BASE.area*4+HALL.area*2
print('buildings',len(I),'->',len(pp),'| floor space m2',round(sum(map(fo,I))),'->',round(new),'| over 100 m',sum(rows[i]['height']>100 for i in I),'->',sum(h.get('top',0)>100 for h in houses)+1)
open0=S.difference(unary_union([F[i]for i in I]));print('public squares ha',round(unary_union([COURT,STEPS,GARDEN,YARD,HALF]).area/1e4,2),'| built share of blocks',round(unary_union(pp).area/sum(b.area for b in blocks),2))
q=SHAFT.centroid;base=H(q.x,q.y)[0];print('tower at',round(q.x),round(q.y),'ground',round(base,1),'moved',round(q.distance(Pt(1703,-597))))
allp=[(F[i],rows[i]['base']+rows[i]['height'])for i in range(len(F))if not S.contains(C[i])]+[(h.get('shaft',h['p']),H(h['p'].centroid.x,h['p'].centroid.y)[0]+h.get('top',h['h']))for h in houses]+[(h['p'],H(h['p'].centroid.x,h['p'].centroid.y)[0]+h['h'])for h in houses if'shaft'in h]
T=sh.STRtree([a for a,_ in allp]);top=base+201
for v in[v for v in p['lookouts66']if v['target'].startswith('Exchange')]+[v for v in p['views66']if v['name']=='Exchange']+[dict(name='NEW foot of Climb Street',start=[1.796,-.185],eye=H(1796,-185)[0]+1.6)]+[dict(name='NEW foot of the Steps',start=[1.738,-.925],eye=H(1738,-925)[0]+1.6)]:
 a=np.array(v['start'])*1000;e=v['eye'];l=LS([a,q.coords[0]]);need=e
 for i in T.query(l,predicate='intersects'):
  g,z=allp[i]
  if g.contains(Pt(a)):continue
  d=Pt(a).distance(g.intersection(l));need=max(need,e+(z-e)*l.length/max(d,1))
 print('tower seen from',v['name'],'%.0f m away: top %.0f m of 201'%(l.length,min(201,max(0,top-need))),'(was %s)'%v.get('visibleM','-'))
