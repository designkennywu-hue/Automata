"""Checks one dressed region and lists what is wrong.  sh maia/preview80/run.sh maia/city/dress/check.py <region> [how many to list]
Or in a region's own script, straight after R.run():  import check;check.check(R)"""
import os,sys,json,pickle,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));CITY=os.path.dirname(HERE);sys.path[:0]=[HERE]
import shapely as sh
from collections import Counter
Q=128
def check(R,show=6):
 """R: a Region that has run. Returns {fault: [(piece, x, y, amount)]}."""
 import streets as S
 K=R.K;P=R.result['P'];F={};n=sorted(P);tot=sum(map(len,P.values()));put=np.concatenate([np.c_[np.full(len(P[k]),i),P[k]]for i,k in enumerate(n)])if n else np.zeros((0,10));nm=np.array(n);x,y,h=put[:,1],-put[:,3],put[:,2];kind=put[:,0].astype(int);tags=[set(K.P[k].get('tags',()))for k in n]
 wallish=np.array([bool(t&{'front','wall','corner','run','run-end','roof','letter','sign','arcade','porch','shop'})or K.P[k]['box'][2]>.2 for k,t in zip(n,tags)],bool);free=~wallish[kind] # things that stand on the ground on their own
 flatg=np.array(['ground'in t or 'wire'in t or'light'in t and k.startswith('string')for k,t in zip(n,tags)],bool)[kind];veh=np.array(['vehicle'in t for t in tags],bool)[kind]
 G=R.G(x[free],y[free]);d=h[free]-G;up=np.flatnonzero(free);rooftop=np.zeros(len(up),bool);B=[b['p']for b in R.box];T=sh.STRtree(B);pts=sh.points(x[free],y[free])
 a,b=T.query(pts,predicate='within');hi=np.array([q['hi']for q in R.box]);par=np.array([q['par']for q in R.box]);lo=np.array([q['lo']for q in R.box]);on=(h[free][a]>hi[b]-par[b]-.4)|(h[free][a]<lo[b]-1.);rooftop[a[h[free][a]>hi[b]-par[b]-.4]]=True
 inside=np.zeros(len(up),bool);inside[a[~on]]=True;name=lambda i:(str(n[kind[i]]),round(float(x[i]),1),round(float(y[i]),1))
 balc=~rooftop&~inside&(d>1.6) # pots on balconies and the like hang on a wall
 if len(up):
  w=np.zeros(len(up),bool);q=np.flatnonzero(balc);z=T.query(pts[q],predicate='dwithin',distance=2.6)[0];w[q[np.unique(z)]]=True;balc&=w
 F['inside a building']=[(*name(i),0)for i in up[inside&~flatg[free]]]
 off=~rooftop&~balc&~inside;F['floating over 0.3 m']=[(*name(up[j]),round(float(d[j]),2))for j in np.flatnonzero(off&(d>.3))];F['buried over 0.3 m']=[(*name(up[j]),round(float(d[j]),2))for j in np.flatnonzero(off&(d<-.3))]
 # in a driving lane: closer to the middle than the parked cars
 RT=sh.STRtree([r['line']for r in R.roads]);half=np.array([r['half']-(2.15 if max(r['pk'])and r['cls']not in S.LANES else 0)for r in R.roads]);g=up[off&~flatg[free]&~veh[free]];a,b=RT.query(sh.points(x[g],y[g]),predicate='dwithin',distance=11.);dd=sh.distance(sh.points(x[g],y[g])[a],np.array(R.roads and[r['line']for r in R.roads],dtype=object)[b]);pole=np.array(['Pole'in k for k in n],bool)[kind[g]];narrow=np.array([r['cls']=='lane'for r in R.roads],bool);m=dd<half[b]-np.where(pole[a]&narrow[b],.45,.15);F['in a driving lane']=[(*name(i),0)for i in np.unique(g[a[m]])]
 g=up[off&veh[free]];rad=.75;a,b=RT.query(sh.points(x[g],y[g]),predicate='dwithin',distance=11.);dd=sh.distance(sh.points(x[g],y[g])[a],np.array([r['line']for r in R.roads],dtype=object)[b]);m=dd<half[b]-rad-.3;F['car in a driving lane']=[(*name(i),0)for i in np.unique(g[a[m]])]
 # in front of a door
 if R.doors and len(up):
  from scipy.spatial import cKDTree
  D=np.array([q[:4]for q in R.doors]);r=np.array([.9 if q[5]<1.5 else .8 for q in R.doors]);g=up[off&~flatg[free]];t=cKDTree(np.c_[x[g],y[g]]);hit=t.query_ball_point(D[:,:2]+D[:,2:]*1.1,r);F['in front of a door']=[(*name(g[j]),0)for j in sorted({j for q in hit for j in q})if n[kind[g[j]]]!='aBoard'and not n[kind[g[j]]].startswith(('stair','gate'))]
 # bays past the corner of their wall
 fr=np.array(['front'in t and'corner'not in t for t in tags],bool)[kind]
 if fr.any():
  i=np.flatnonzero(fr);wd=np.array([K.tag(k,'w',1.)for k in n])[kind[i]]*put[i,5];c,s=np.cos(put[i,4]),np.sin(put[i,4]);dx=np.c_[c,s]*wd[:,None]/2;e=np.c_[x[i],y[i]];nn=np.c_[s,-c];bad=np.zeros(len(i),bool);walls=sh.linestrings(np.stack([e-dx*.995,e+dx*.995],1)-nn[:,None]*.03);a,b=T.query(walls,predicate='intersects');cov=np.zeros(len(i));BB=np.array(B,dtype=object);hh=h[i];ok=(hh[a]<hi[b]+.1)&(hh[a]>lo[b]-3.5);np.maximum.at(cov,a[ok],sh.length(sh.intersection(walls[a[ok]],BB[b[ok]])));over=wd*.995-cov;bad=over>.3;F['past a corner or off its wall']=[(*name(i[j]),round(float(over[j]),2))for j in np.flatnonzero(bad)]
  sx=put[:,5][fr];w_=np.array(['blank'not in k for k in n])[kind[fr]]&np.array([K.tag(k,'w',1.)>2 and not any(q in k for q in('parapet','cap','foot'))for k in n],bool)[kind[fr]];F['bays stretched over 15%']=[(*name(j),round(float(put[j,5]),2))for j in np.flatnonzero(fr)[w_&(abs(sx-1)>.15)]]
 F['missing in the kit']=[(k,0,0,v)for k,v in R.result['M'].items()if not k.startswith('FAILED')];F['failed']=[(k,0,0,v)for k,v in R.result['M'].items()if k.startswith('FAILED')]
 # counts by tile
 far=np.array([K.P[k]['lods'][-1]['to']>600 for k in n],bool)[kind]if n else np.zeros(0,bool);tri=np.array([K.P[k]['lods'][0]['count']/3 for k in n])[kind];key=np.floor(x/Q).astype(int)*10000+np.floor(y/Q).astype(int);C=Counter(key[~far].tolist());V=Counter()
 for t,_,_ in R.result['T']:
  c=np.asarray(t)[:,:,:3].mean(1);V.update((np.floor(c[:,0]/Q).astype(int)*10000+np.floor(-c[:,2]/Q).astype(int)).tolist())
 W=np.bincount(np.unique(key,return_inverse=True)[1],tri)if len(key)else np.zeros(1);lim=4000*Q*Q/1e4;F['over 4,000 pieces a hectare']=[(f'tile {k//10000 if k%10000<5000 else k//10000+1}',0,0,v)for k,v in C.items()if v>lim];F['over 60,000 special triangles']=[('tile',0,0,v)for k,v in V.items()if v>60000];F['alike next door']=[(a,0,0,b)for a,b,*_ in R.repeats()]
 print(f'{R.name}: {tot} pieces ({int(far.sum())} trees and other far things), {sum(V.values())} special triangles, {len(C)} tiles')
 print(f'  fullest tile {max(C.values(),default=0)} pieces, {max(V.values(),default=0)} special triangles; middle tile {int(np.median(list(C.values())or[0]))} pieces; triangles at full detail, fullest tile {W.max()/1e6:.1f} M')
 for k,v in F.items():print(f'  {k}: {len(v)}'+(f'  e.g. {v[:show]}'if v else''))
 return F
if __name__=='__main__':
 import region as RG
 a=sys.argv[1];R=RG.Region(a,**(RG.SAMPLE if a=='sample'else{}));R.run(save=a=='sample');check(R,int(sys.argv[2])if len(sys.argv)>2 else 6)
