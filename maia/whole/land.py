"""Heights for the whole map: natural ground with both hill quarters, every road given a smooth profile, bridges, highway decks and ramps.
Reads net.pkl, writes land.pkl. Ground is one 4 m height grid."""
import sys;sys.path[:0]=['maia/whole','maia/roads','maia/preview80','maia/exchange']
import pickle,time,gzip,struct,json,numpy as np,shapely as sh
from shapely.geometry import LineString as LS,Point as Pt
from shapely.ops import unary_union
from scipy.ndimage import map_coordinates as mc,spline_filter,gaussian_filter as gf,distance_transform_edt as edt
from scipy.spatial import cKDTree
import scipy.sparse as sp;from scipy.sparse.linalg import spsolve
t0=time.time();N=pickle.load(open('maia/whole/net.pkl','rb'))
import patch
lines=lambda g,a=.5:[q for q in sh.get_parts(g)if q.geom_type=='LineString'and q.length>a]
class Net(list): # the first piece asks the old net for its Dock Street and ring by number
 def __getitem__(s,i):return OLDN[i]
OLDN=patch.net;patch.net=Net([({'avenue':'avenue','street':'collector'}.get(k,'local'),g)for _,k,g in N['main']if k!='highway'])
import court as E # solves the raised ridges
B=E.B;M=patch.M
sm=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
GS=4.;GO=-8060.;GN=4031;ax=GO+np.arange(GN)*GS
if __name__=='__main__':
 Zc=spline_filter(M[0]+B.U,3)
 nat=lambda x,y:mc(Zc,[(np.atleast_1d(y)+8050.)/23,(np.atleast_1d(x)+8050.)/23],order=3,prefilter=False,mode='nearest')
 raw=gzip.open('maia/preview79/world.bin.gz','rb').read();n=struct.unpack_from('<I',raw)[0];W=json.loads(raw[4:4+n]);pos=(7+n)&~3;rt=[];wt=[]
 for nm,nv,ni,rg in W['meshes']:
  v=np.frombuffer(raw,'<f4',nv*6,pos).reshape(-1,6);pos+=nv*24;t=np.frombuffer(raw,'<u4',ni,pos);pos+=ni*4;s=0
  for a,q in rg:
   if a.startswith('rail')or a=='water':(rt if a!='water'else wt).append(v[t[s:s+q*3]].reshape(-1,3,6)[:,:,:3].mean(1))
   s+=q*3
 rt=np.concatenate(rt);wt=np.concatenate(wt);RT=cKDTree(np.c_[rt[:,0],-rt[:,2]]);WT=cKDTree(np.c_[wt[:,0],-wt[:,2]])
 railh=lambda q:(lambda d,i:np.median(rt[i,1],1))(*RT.query(q,k=6));wath=lambda q:wt[WT.query(q)[1],1]
 water=patch.m(patch.p['water']);rail=[patch.m(g)for g in patch.p['rail']];sh.prepare(water)
 # ---- lines
 HALF=dict(highway=13,avenue=10.25,street=6.75,hill=4,local=3.5,old=3)
 LIM=dict(highway=.045,avenue=.07,street=.085,hill=.12,local=.11,old=.16)
 L=[(k,g,n)for n,k,g in N['main']]+[(k,g,n)for n,k,g in N['old']];nm=len(N['main']);mt=sh.STRtree([g for _,g,_ in L[:nm]])
 loc=[]
 for st,b,l,e in N['pieces']:
  for g in l+e:
   c=[tuple(q)for q in g.coords]
   for end in(0,-1):
    a=Pt(c[end]);j=[j for j in mt.query(a,predicate='dwithin',distance=12.5)if L[j][0]!='highway'and L[j][1].distance(a)<HALF[L[j][0]]+2.2]
    if j:
     g2=min((L[i][1]for i in j),key=lambda q:q.distance(a));q=g2.interpolate(g2.project(a)).coords[0]
     if a.distance(Pt(q))>.3:c=[q]+c if end==0 else c+[q]
   loc.append(('local',LS(c),''))
 nl=len(L);L+=loc;G=[g for _,g,_ in L];T=sh.STRtree(G);print('lines',len(L),'%.0fs'%(time.time()-t0))
 cutat=[[]for _ in L];J=[];SEP=[];a,b=T.query(G,predicate='dwithin',distance=.9)
 for i,j in zip(a,b):
  if i>=j:continue
  g,h=G[i],G[j];ki,kj=L[i][0],L[j][0];pts=[]
  for e in(g.coords[0],g.coords[-1]):
   if h.distance(Pt(e))<.9:pts.append((Pt(e),1))
  for e in(h.coords[0],h.coords[-1]):
   if g.distance(Pt(e))<.9:pts.append((Pt(e),1))
  x=g.intersection(h)
  for q in sh.get_parts(x):
   if q.geom_type=='Point'and all(q.distance(o)>2 for o,_ in pts):pts.append((q,0))
  for q,end in pts:
   s,t=g.project(q),h.project(q);cutat[i].append(s);cutat[j].append(t)
   (SEP if not end and'highway'in(ki,kj)else J).append((i,s,j,t))
 st=[];first=[];n=0;P=[];K=[];Li=[];Sx=[]
 for i,(k,g,_)in enumerate(L):
  s=np.r_[np.linspace(0,g.length,max(2,int(np.ceil(g.length/10))+1)),cutat[i]];s=np.unique(np.round(np.clip(s,0,g.length),2));s=s[np.r_[True,np.diff(s)>.05]];st.append(s);first.append(n);n+=len(s);P.append(sh.get_coordinates(sh.line_interpolate_point(g,s)));Li+=[i]*len(s)
 P=np.vstack(P);Li=np.array(Li);S_=np.concatenate(st);idx=lambda i,s:first[i]+int(np.abs(st[i]-s).argmin())
 from scipy.sparse.csgraph import connected_components as cc
 pr=np.array([(idx(i,s),idx(j,t))for i,s,j,t in J]);nc,node=cc(sp.coo_matrix((np.ones(len(pr)),pr.T),(n,n)),directed=False)
 h0=nat(*P.T);kind=np.array([L[i][0]for i in Li]);wet=sh.contains_xy(water,P)|(sh.distance(water,sh.points(P))<2);railU=unary_union(rail);rd=sh.distance(railU,sh.points(P))
 # ---- bounds: over water, over or under the railway
 lo=np.full(n,-1e9);hi=np.full(n,1e9);wl=wath(P);river=sh.union_all([q for q in sh.get_parts(water)if q.area>3e5]);iswide=wet&(sh.distance(sh.union_all([q.buffer(-38)for q in sh.get_parts(water)]),sh.points(P))<60)
 lo[wet]=wl[wet]+np.where(iswide[wet],4.2,2.0);lo=np.maximum(lo,np.where(~wet&(sh.distance(water,sh.points(P))<30),wl+.7,-1e9))
 rh=railh(P);nr=0;ur=np.zeros(n,bool);un=0
 for i,(k,g,_)in enumerate(L):
  for q in sh.get_parts(g.intersection(railU)):
   if q.is_empty:continue
   c=np.array(q.centroid.coords[0]);r=float(railh(c[None])[0]);m=np.flatnonzero(Li==i);m=m[np.hypot(*(P[m]-c).T)<13+HALF[k]*.3];z=float(nat(*c)[0]);nr+=1
   if k!='highway'and z-(r-6)<r+6.9-z:hi[m]=np.minimum(hi[m],r-6);ur[m]=True;un+=1
   else:lo[m]=np.maximum(lo[m],r+(7.2 if k=='highway'else 6.9))
 ga=N['fort'];gp=np.array([442.871,681.689]);d=np.hypot(*(P-gp).T);gate=np.flatnonzero((kind=='avenue')&(d<22));lo[gate]=318.95;hi[gate]=319.1
 town=N['town'].buffer(250);sh.prepare(town);pairs=[]
 for i,s,j,t in SEP:
  u,v=(i,s),(j,t)
  if L[i][0]!='highway':u,v=v,u
  if L[v[0]][0]=='highway':up=u;dn=v
  else:
   over=town.contains(Pt(P[idx(*u)]))or nat(*P[idx(*u)])[0]>nat(*P[idx(*v)])[0]+2 or wet[idx(*v)]or rd[idx(*v)]<120;up,dn=(u,v)if over else(v,u)
  pairs.append((up,dn))
 PA=[(idx(*a),idx(*b),a,b)for a,b in pairs];print('crossings: highway',len(PA),'rail',nr,'under',un,'nodes',n,nc,'%.0fs'%(time.time()-t0))
 # a wide road needs the gap over the whole width of the other one
 gap=[]
 for i,j,a_,b_ in PA:
  ma=np.flatnonzero((Li==a_[0])&(np.abs(S_-a_[1])<HALF[L[b_[0]][0]]+6));mb=np.flatnonzero((Li==b_[0])&(np.abs(S_-b_[1])<HALF[L[a_[0]][0]]+4))
  gap+=[(x,j)for x in ma]+[(i,y)for y in mb]
 gap=np.array(gap)
 # ---- one solve for all roads together
 W0=dict(highway=.05,avenue=.35,street=.5,hill=.6,local=.8,old=3.);WC=dict(highway=4000.,avenue=260.,street=90.,hill=40.,local=16.,old=2.)
 w0=np.array([W0[k]for k in kind]);w0[wet]=1e-4;w0[gate]=1
 same=Li[1:]==Li[:-1];e0=np.flatnonzero(same);e1=e0+1;ds=S_[e1]-S_[e0];el=np.array([LIM[k]for k in kind[e0]])
 R_=[];C_=[];V_=[];mid=np.flatnonzero(same[1:]&same[:-1])+1;dl=S_[mid]-S_[mid-1];dr=S_[mid+1]-S_[mid];sc=np.sqrt(np.array([WC[k]for k in kind[mid]]))*10*np.sqrt((dl+dr)/20)
 r=np.arange(len(mid));A2=sp.coo_matrix((np.r_[sc*2/(dl*(dl+dr)),-sc*2/(dl*dr),sc*2/(dr*(dl+dr))],(np.r_[r,r,r],np.r_[node[mid-1],node[mid],node[mid+1]])),(len(mid),nc)).tocsr()
 D0=sp.coo_matrix((np.ones(n),(np.arange(n),node)),(n,nc)).tocsr();BASE=(A2.T@A2+D0.T@sp.diags(w0)@D0).tocsc();rhs0=D0.T@(w0*h0)
 De=sp.coo_matrix((np.r_[np.ones(len(e0)),-np.ones(len(e0))],(np.r_[np.arange(len(e0)),np.arange(len(e0))],np.r_[node[e1],node[e0]])),(len(e0),nc)).tocsr()
 Dg=sp.coo_matrix((np.r_[np.ones(len(gap)),-np.ones(len(gap))],(np.r_[np.arange(len(gap)),np.arange(len(gap))],np.r_[node[gap[:,0]],node[gap[:,1]]])),(len(gap),nc)).tocsr()
 x=spsolve(BASE,rhs0);K1=np.zeros(n);K2=np.zeros(len(e0));K3=np.zeros(len(gap))
 for it in range(26):
  h=x[node];K1=np.where((h<lo-.02)|(h>hi+.02),np.minimum(K1*2+40,4e4),K1*.97);tb=np.clip(h,lo,hi);tb=np.where(np.abs(lo-h)<np.abs(hi-h),np.maximum(lo,np.minimum(h,hi)),np.minimum(hi,np.maximum(h,lo)))
  g=(h[e1]-h[e0])/ds;K2=np.where(np.abs(g)>el*1.01,np.minimum(K2*1.7+4,900),K2*.95);tg=np.clip(g,-el,el)*ds
  q=h[gap[:,0]]-h[gap[:,1]];K3=np.where(q<6.75,np.minimum(K3*2+40,2e4),K3*.97);tq=np.maximum(q,6.8)
  A=BASE+D0.T@sp.diags(K1)@D0+De.T@sp.diags(K2)@De+Dg.T@sp.diags(K3)@Dg;x=spsolve(A.tocsc(),rhs0+D0.T@(K1*tb)+De.T@(K2*tg)+Dg.T@(K3*tq))
 h=x[node];g=np.abs(h[e1]-h[e0])/ds*100
 for k in HALF:
  m=(kind[e0]==k)&(ds>1);print(k,'km',round(ds[m].sum()/1000,1),'grade p50/95/99/max',np.percentile(g[m],[50,95,99,100]).round(1),'over limit m',round(ds[m&(g>LIM[k]*100+1.5)].sum()),'cut/fill p1/50/99',np.percentile((h-h0)[kind==k],[1,50,99]).round(1))
 q=h[gap[:,0]]-h[gap[:,1]];print('gaps min',q.min().round(1),'bound misses',int(((h<lo-.3)|(h>hi+.3)).sum()),[(P[i].round(0).tolist(),L[Li[i]][2],round(h[i]-np.clip(h[i],lo[i],hi[i]),1))for i in np.flatnonzero((h<lo-.3)|(h>hi+.3))[:12]]);print('%.0fs'%(time.time()-t0))
 # ---- which stretches stand on a deck instead of the ground
 deck=wet|((rd<15)&~ur&(h>rh+4));up=h-h0;lim=np.where(kind=='highway',2.6,np.where(kind=='avenue',4.6,4.2));deck|=up>lim
 for i,j,a_,b_ in PA:
  m=np.flatnonzero((Li==a_[0])&(np.abs(S_-a_[1])<HALF[L[b_[0]][0]]+9));deck[m]=True
 # short ground stretches between two decks join them; each deck reaches its bank
 D=deck.copy()
 for i in range(len(L)):
  a0=first[i];z=a0+len(st[i]);d_=D[a0:z];s=st[i]
  if not d_.any():continue
  k=np.flatnonzero(d_)
  for u,v in zip(k,k[1:]):
   if v-u>1 and s[v]-s[u]<(70 if L[i][0]=='highway'else 26):d_[u:v]=True
  f=d_.copy();f[1:]|=d_[:-1];f[:-1]|=d_[1:];d_[:]=f
 deck=D
 # ---- highway ramps: four at each crossing with an avenue
 RAMP=[];used=[]
 for i,j,a_,b_ in PA:
  hw,av=(a_,b_)if L[a_[0]][0]=='highway'else(b_,a_)
  if L[av[0]][0]!='avenue'or any(Pt(P[i]).distance(o)<900 for o in used):continue
  used.append(Pt(P[i]));gh,ga_=G[hw[0]],G[av[0]];c=np.array(gh.interpolate(hw[1]).coords[0]);e=np.array(gh.interpolate(hw[1]+5).coords[0])-c;e/=np.hypot(*e);f=np.array(ga_.interpolate(min(av[1]+5,ga_.length)).coords[0])-c;f/=np.hypot(*f)
  for s1 in(1,-1):
   for s2 in(1,-1): # s1 along the highway, s2 side along the avenue
    far=hw[1]+s1*330
    if not 20<far<gh.length-20 or not 90<av[1]+s2*95<ga_.length-10:continue
    nn=np.array([-e[1],e[0]]);nn=nn if nn@(f*s2)>0 else -nn;pt=lambda s,o:np.array(gh.interpolate(hw[1]+s1*s).coords[0])+nn*o
    sn=max(.35,abs(float(e@np.array([-f[1],f[0]]))));away=max(58,52/sn)
    if not 30<av[1]+s2*(away+36)<ga_.length-10:continue
    end=np.array(ga_.interpolate(av[1]+s2*away).coords[0]);side=e*s1;side=side-f*(side@f);side/=np.hypot(*side);foot=end+side*9.5
    q=np.array([pt(330,9.5),pt(290,11),pt(230,17.5),pt(150,26),pt(95,33),foot+side*34,foot]);from scipy.interpolate import PchipInterpolator as PI
    u=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];
    if (np.diff(u)<2).any():continue
    l=LS(PI(u,q)(np.linspace(0,u[-1],int(u[-1]/8))));
    hi_,hj=np.interp(hw[1]+s1*300,st[hw[0]],h[first[hw[0]]:first[hw[0]]+len(st[hw[0]])]),np.interp(av[1]+s2*away,st[av[0]],h[first[av[0]]:first[av[0]]+len(st[av[0]])])
    if any(water.intersects(l)for _ in[0])and water.intersection(l).length>60 or railU.distance(l)<16 or N['yard'].intersects(l):continue
    s=np.linspace(0,l.length,int(l.length/8)+1);hs=np.interp(hw[1]+s1*330*(1-s/60/5.5),st[hw[0]],h[first[hw[0]]:first[hw[0]]+len(st[hw[0]])])if 0 else hi_+(hj-hi_)*sm((s-40)/(l.length-52))
    st_=sh.get_coordinates(sh.line_interpolate_point(l,s));dh_=sh.distance(gh,sh.points(st_));far_=np.flatnonzero(dh_>17.6)
    if not len(far_)or(dh_[far_[0]:]<17).any():continue
    near=np.arange(len(s))<=far_[0];ph=np.array([gh.project(Pt(q))for q in st_]);hs=np.where(near,np.interp(ph,st[hw[0]],h[first[hw[0]]:first[hw[0]]+len(st[hw[0]])]),hs);hs[~near]=hs[near][-1]+(hj-hs[near][-1])*sm((s[~near]-s[near][-1])/(l.length-10-s[near][-1]))
    gr=np.abs(np.diff(hs)/np.diff(s)).max()
    if gr>.13 or(sh.distance(ga_,sh.points(st_[s<l.length-42]))<16).any()or any((sh.distance(G[z_],sh.points(st_[s<l.length-42]))<(17 if L[z_][0]=='avenue'else 14)).any()for z_ in range(len(L))if L[z_][0]in('avenue','street')and z_!=av[0]and G[z_].distance(l)<17):continue
    RAMP.append((st_,hs+.02,gr))
 print('ramps',len(RAMP),'steepest %.0f%%'%(max(r[2]for r in RAMP)*100))
 # ---- paint the height grid
 X,Y=np.meshgrid(ax,ax);H=nat(X,Y).astype(np.float32);HN=H.copy()
 smp=[];
 for i in range(len(L)):
  g=G[i];a0=first[i];s=np.arange(0,g.length+1.9,3.);s=np.minimum(s,g.length);q=sh.get_coordinates(sh.line_interpolate_point(g,s));z=np.interp(s,st[i],h[a0:a0+len(st[i])]);dk=np.interp(s,st[i],deck[a0:a0+len(st[i])].astype(float))>.5;k=L[i][0];smp.append(np.c_[q,z-(.4 if k=='highway'else 0),np.full(len(s),{'highway':14.5,'avenue':13,'street':9.5,'hill':5.2,'local':5.5,'old':4}[k]),dk])
 rs=np.concatenate([np.c_[sh.get_coordinates(sh.line_interpolate_point(g,np.arange(0,g.length,4)))]for g in rail]);rz=railh(rs)-1.3;rn=nat(*rs.T);under=P[ur];ok=(rz-rn<4)&(cKDTree(under).query(rs)[0]>17);yd=N['yard'].buffer(4);sh.prepare(yd);ok&=~sh.contains_xy(yd,rs)
 smp.append(np.c_[rs,rz,np.full(len(rs),6.),(~ok)]);
 for q,hs,_ in RAMP:z0=nat(*q.T);smp.append(np.c_[q,hs-.35,np.full(len(q),5.),(hs-z0>2.6)|sh.contains_xy(water,q)])
 smp=np.vstack(smp);A_=smp[smp[:,4]<.5];T_=cKDTree(A_[:,:2]);flat=np.c_[X.ravel(),Y.ravel()];d,i=T_.query(flat,k=1,distance_upper_bound=78,workers=-1);ok=np.isfinite(d);d=d[ok];i=i[ok];z0=nat(*A_[:,:2].T);off=(A_[:,2]-z0);w=A_[i,3]
 o=np.zeros(flat.shape[0],np.float32);o[ok]=off[i];wt_=ok.astype(np.float32);dd=np.full(len(flat),99.,np.float32);dd[ok]=d-w;o=o.reshape(X.shape);wt_=wt_.reshape(X.shape);dd=dd.reshape(X.shape)
 so=gf(o*wt_,3)/np.maximum(gf(wt_,3),1e-3);o=o+(so-o)*sm(dd/10);fall=1-sm((dd-3)/(16+4*np.minimum(np.abs(o),11)));H=HN+o*fall
 zr=np.full(len(flat),np.nan,np.float32);zr[ok]=A_[i,2];zr=zr.reshape(X.shape);H=np.where(dd<=0,zr,H).astype(np.float32);edge=(dd>0)&(dd<4);H[edge]=(zr+(H-zr)*sm(dd/4))[edge]
 # banks stay above the water, and the gate of the fort keeps its ground
 wm=np.zeros(X.shape,bool);wd=edt(~sh.contains_xy(water,X,Y))*GS;k=(wd<46)&(wd>0);H[k]=np.maximum(H[k],wath(np.c_[X[k],Y[k]])+.45)
 f0=edt(~sh.contains_xy(N['fort'],X,Y))*GS;k=f0<26;old=mc(M[0],[(Y[k]+8050)/23,(X[k]+8050)/23],order=1);H[k]+=(old-H[k])*(1-sm((f0[k]-3)/22))*(dd[k]>0)
 gy,gx=np.gradient(H,GS);s_=np.hypot(gx,gy);print('ground slope p50/90/99 %',np.percentile(s_[::5,::5]*100,[50,90,99]).round(1),'%.0fs'%(time.time()-t0))
 # the ground stays under every deck: highways, ramps and bridges
 pr=[];cv=[]
 for i in range(len(L)):
  g=G[i];hh=h[first[i]:first[i]+len(st[i])];dk=deck[first[i]:first[i]+len(st[i])];s=np.arange(0,g.length,2.);q=sh.get_coordinates(sh.line_interpolate_point(g,s));z=np.interp(s,st[i],hh);k=L[i][0]
  if k=='highway':cv.append(np.c_[q,z-.35,np.full(len(s),16.),np.full(len(s),i)])
  else:
   w=dict(avenue=13,street=9.5,hill=5.5,local=5.,old=4)[k];on=np.interp(s,st[i],dk.astype(float));
   deep=(on>.999);deep=np.array([deep[max(0,a-6):a+7].all()for a in range(len(deep))])if len(deep)else deep;cv.append(np.c_[q,z-.2,np.full(len(s),w+1.),np.full(len(s),i)][deep]);cv.append(np.c_[q,z-.02,np.full(len(s),w+.5),np.full(len(s),i)][(on>.5)&~deep]);pr.append(np.c_[q,np.full(len(s),w),np.full(len(s),i)][on<.5])
 for q,hs,_ in RAMP:
  l=LS(q);s=np.arange(0,l.length-22,2.);cv.append(np.c_[sh.get_coordinates(sh.line_interpolate_point(l,s)),np.interp(s,np.linspace(0,l.length,len(hs)),hs)-.3,np.full(len(s),6.),np.full(len(s),-1)])
 pr=np.vstack(pr);cv=np.vstack(cv);XY=np.c_[X.ravel(),Y.ravel()];HF=H.ravel().copy();pd_,pi=cKDTree(pr[:,:2]).query(XY,distance_upper_bound=16,workers=-1);ok_=np.isfinite(pd_);safe=np.zeros(len(XY),bool);safe[ok_]=pd_[ok_]<pr[pi[ok_],2]+1
 for w in np.unique(cv[:,3]):
  a=cv[cv[:,3]==w];dd_,ii=cKDTree(a[:,:2]).query(XY,distance_upper_bound=w+.5,workers=-1);me=np.zeros(len(XY),bool);fi=np.isfinite(dd_);me[fi]=(a[ii[fi],4]==pr[np.minimum(pi[fi],len(pr)-1),3])&(dd_[fi]<=pd_[fi]);k=fi&((~safe)|me|(w==16)&(HF>np.where(np.isfinite(dd_),a[np.minimum(ii,len(a)-1),2],0)-2));HF[k]=np.minimum(HF[k],a[ii[k],2]+np.where(safe[k]&(w==16)&(HF[k]>a[ii[k],2]-.6),.34,0))
 # a road that runs into a highway takes on the tilt of the highway at its mouth
 for i in range(nl):
  if L[i][0]not in('avenue','street','hill'):continue
  for e_ in(0,-1):
   c=G[i].coords[e_]
   for j in range(nl):
    if L[j][0]!='highway'or G[j].distance(Pt(c))>20:continue
    a=sh.get_coordinates(sh.line_interpolate_point(G[i],np.arange(0,70,3.)*(1 if e_==0 else 1)if e_==0 else np.maximum(0,G[i].length-np.arange(0,70,3.))));w={'avenue':13,'street':9.5,'hill':5.5}[L[i][0]];k=np.flatnonzero(abs(XY-np.array(c)).max(1)<80);k=k[cKDTree(a).query(XY[k])[0]<w+2];pt_=sh.points(XY[k]);d_=sh.distance(G[j],pt_);z=np.interp(sh.line_locate_point(G[j],pt_),st[j],h[first[j]:first[j]+len(st[j])])-.02
    if abs(np.interp(G[i].project(Pt(c)),st[i],h[first[i]:first[i]+len(st[i])])-np.median(z[d_<15]))>1.5:continue
    HF[k]=z+(HF[k]-z)*sm((d_-15)/35)
 H=HF.reshape(X.shape).astype(np.float32)
 ROADS=[dict(kind=L[i][0],name=L[i][2],g=G[i],s=st[i],h=h[first[i]:first[i]+len(st[i])],deck=deck[first[i]:first[i]+len(st[i])],local=i>=nl)for i in range(len(L))]
 pickle.dump(dict(H=H,roads=ROADS,ramps=RAMP,cross=[(P[i].tolist(),L[a_[0]][0],L[b_[0]][0],b_[0])for i,j,a_,b_ in PA],railh=(np.c_[rt[:,0],-rt[:,2]],rt[:,1])),open('maia/whole/land.pkl','wb'))
 print('deck km',{k:round(sum(float(np.diff(r['s'])[r['deck'][1:]&r['deck'][:-1]].sum())for r in ROADS if r['kind']==k)/1000,1)for k in HALF},'%.0fs'%(time.time()-t0))
