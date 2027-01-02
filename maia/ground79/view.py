import sys,json,gzip,numpy as np,shapely as sh
from shapely.geometry import shape
from scipy.ndimage import map_coordinates as mc
from PIL import Image,ImageDraw
D=sys.argv[1];p=json.load(gzip.open('maia/plan-77.json.gz'));L=np.load('maia/levels-64b.npz')['metres'].astype(float);Gn=np.load('maia/ground-79.npz')['metres'].astype(float)
nb=np.array([b for _,b in json.load(gzip.open('maia/bases-79.json.gz'))['bases']]);F=np.array([shape(s['geometry'])for s in p['shells']]);H=np.array([s['height']for s in p['shells']]);ob=np.array([s['base']for s in p['shells']]);C=sh.get_coordinates(sh.centroid(F))
W=dict(avenue=.0125,collector=.0095,local=.0055,lane=.0028);ST=[(k,shape(g))for k in W for g in p['network'][k]];tr=sh.STRtree([g for _,g in ST]);wat=shape(p['water'])
def at(G,q):return mc(G,((np.asarray(q)[...,::-1].reshape(-1,2)+8.05)/.023).T,order=1,mode='nearest')
def render(new,eye,look,hgt,reach,w=940,h=520,fov=62,absz=None,ss=2):
  T=(Gn if new else L);land,street=T[0],T[1];bs=nb if new else ob;w*=ss;h*=ss
  e=np.array(eye);z0=(at(street,[e])[0]if absz is None else absz)+hgt;f=np.array(look)-e;tz=at(street,[look])[0];dist=np.hypot(*f);yaw=f/dist;pit=(tz+(1.6 if hgt<20 else 0)-z0)/(dist*1000) if hgt>20 else 0.0
  fl=w/2/np.tan(np.radians(fov/2));c=np.hypot(1,pit);fw=np.array([yaw[0],yaw[1],pit])/c;rt=np.array([yaw[1],-yaw[0],0]);up=np.cross(rt,fw)
  im=Image.new('RGB',(w,h));dr=ImageDraw.Draw(im)
  for y in range(h):t=y/h;dr.line([(0,y),(w,y)],fill=(int(170+55*t),int(200+30*t),int(222+12*t)))
  polys=[]
  def add(P,col,bias=0):
    v=(np.asarray(P,float)-[e[0]*1000,e[1]*1000,z0]);d=v@fw
    if (d>.6).sum()<1:return
    if (d<.6).any():
      o=[];n=len(v)
      for i in range(n):
        a,b,da,db=v[i],v[(i+1)%n],d[i],d[(i+1)%n]
        if da>=.6:o.append(a)
        if (da>=.6)!=(db>=.6):o.append(a+(b-a)*(.6-da)/(db-da))
      if len(o)<3:return
      v=np.array(o);d=v@fw
    x=w/2+(v@rt)/d*fl;y=h/2-(v@up)/d*fl
    if x.max()<0 or x.min()>w or y.max()<0 or y.min()>h:return
    dd=np.linalg.norm(v,axis=1).mean()+bias;k=1-np.exp(-dd/(reach*1000)*1.1);cc=tuple(int(a*(1-k*.75)+b*k*.75)for a,b in zip(col,(205,220,228)));polys.append((dd,list(zip(x.tolist(),y.tolist())),cc))
  # ground first, far to near, then streets, then blocks; ridges hide through depth order
  step=.02 if reach<1.5 else .035;n=int(reach/step);gs=np.arange(-n,n+1)*step
  X,Y=np.meshgrid(np.round(e[0]/step)*step+gs,np.round(e[1]/step)*step+gs);Z=at(land,np.stack([X,Y],-1)).reshape(X.shape)-.25
  mid=np.stack([X+step/2,Y+step/2],-1)[:-1,:-1]-e;dm=np.hypot(*mid.transpose(2,0,1));ok=(dm<reach)&((mid@yaw)>-.03)&(abs(mid@np.array([yaw[1],-yaw[0]]))<(mid@yaw)*.75+.06)
  wt=sh.contains_xy(wat,X[:-1,:-1]+step/2,Y[:-1,:-1]+step/2);WL=L[3]
  for j,i in zip(*np.nonzero(ok)):
    q=[(j,i),(j,i+1),(j+1,i+1),(j+1,i)];P=[(X[a]*1000,Y[a]*1000,Z[a])for a in q];gx=(Z[j,i+1]-Z[j,i])/step/1000;gy=(Z[j+1,i]-Z[j,i])/step/1000;s=np.clip(1-(gx*.8-gy*.5)*3.2,.6,1.3)
    if wt[j,i]:P=[(a,b,at(WL,[[a/1000,b/1000]])[0])for a,b,_ in P];add(P,(92,146,190),8);continue
    add(P,tuple(min(255,v*s)for v in(158,180,138)),14)
  box=sh.box(e[0]-reach,e[1]-reach,e[0]+reach,e[1]+reach)
  for i in tr.query(box):
    k,g=ST[i]
    for part in sh.get_parts(sh.clip_by_rect(g,*box.bounds)):
      if part.geom_type!='LineString':continue
      m=max(1,int(part.length/.014));t=np.linspace(0,part.length,m+1);c0=sh.get_coordinates(sh.line_interpolate_point(part,t));dv=np.gradient(c0,axis=0);dv/=np.hypot(*dv.T)[:,None]+1e-12;nn=np.c_[-dv[:,1],dv[:,0]]
      for ww,col,lift in((W[k]+.0035,(206,202,192),.04),(W[k],(112,118,124),.1)):
        l=c0+nn*ww;r=c0-nn*ww;zz=at(street,c0)+lift
        for a in range(m):
          if (c0[a]-e)@yaw<-.03 or np.hypot(*(c0[a]-e))>reach:continue
          add([(*l[a]*1000,zz[a]),(*r[a]*1000,zz[a]),(*r[a+1]*1000,zz[a+1]),(*l[a+1]*1000,zz[a+1])],col,6 if lift<.1 else 4)
  rel=C-e;sel=np.flatnonzero((np.hypot(*rel.T)<reach)&(rel@yaw>-.03)&(abs(rel@np.array([yaw[1],-yaw[0]]))<(rel@yaw)*.8+.08))
  pal=[(222,214,200),(206,196,182),(214,206,200),(196,190,186),(226,220,210),(210,186,168)]
  for i in sel:
    q=sh.get_coordinates(sh.orient_polygons(F[i].exterior if 0 else F[i]))[:-1] if hasattr(sh,'orient_polygons') else sh.get_coordinates(F[i])[:-1]
    col=pal[i%6];z1=bs[i]+H[i];lo=min(at(land,q).min(),bs[i])-.4
    for a in range(len(q)):
      u,v=q[a],q[(a+1)%len(q)];n=np.array([v[1]-u[1],u[0]-v[0]]);mm=(u+v)/2
      if n@(e-mm)<=0:continue
      s=.72+.28*max(0,(n/np.hypot(*n))@np.array([.8,-.6]))
      add([(*u*1000,lo),(*v*1000,lo),(*v*1000,z1),(*u*1000,z1)],tuple(k*s for k in col))
    if z1<z0:add([(*u*1000,z1)for u in q],tuple(min(255,k*1.06)for k in col),-2)
  for _,P,c in sorted(polys,key=lambda a:-a[0]):dr.polygon(P,fill=c)
  return im.resize((w//ss,h//ss),Image.LANCZOS)
if __name__=='__main__':
  # steep, long straight climbs to look up, one per district
  best={}
  ctr={q['name']:np.array(q['focus'])for q in p['centres']}
  for nme,kinds,rad in(('Exchange',('avenue','collector'),.75),('Lantern Market',('local','collector'),.6),('North Steps',('local','collector'),.8)):
    for k,g in ST:
      if k not in kinds or g.length<.34 or g.distance(sh.Point(ctr[nme]))>rad:continue
      for a in np.arange(0,g.length-.33,.03):
        for s in(1,-1):
          A,B=[np.array(g.interpolate(v).coords[0])for v in((a,a+.33)if s>0 else(a+.33,a))]
          if np.hypot(*(B-A))<.31 or max(np.hypot(*(x-ctr[nme]))for x in(A,B))>rad:continue
          up=at(Gn[1],[B])[0]-at(Gn[1],[A])[0];near=(np.hypot(*(C-(A+B)/2).T)<.17).sum();sc=up*min(near,60)
          if sc>best.get(nme,(0,))[0]:best[nme]=(sc,A,B,up,k,near)
  for n,b in best.items():print(n,b)
  import multiprocessing as mp
  jobs=[(n,x,b[1],b[2],2.2,1.1,None)for n,b in best.items()for x in(0,1)]
  jobs+=[('air',x,[2.9,-1.35],[1.35,-.35],150,3.2,322)for x in(0,1)]
  def go(j):
    n,x,a,b,h,r,z=j;render(x,a,b,h,r,absz=z).save(D+f"/v-{n.replace(' ','')}-{x}.png")
  with mp.get_context('fork').Pool(4)as q:q.map(go,jobs)
  ims=[[Image.open(D+f"/v-{n.replace(' ','')}-{x}.png")for x in(0,1)]for n in[*best,'air']];o=Image.new('RGB',(1890,2090),'white')
  for r,a in enumerate(ims):o.paste(a[0],(0,r*523));o.paste(a[1],(950,r*523))
  o.save(D+'/views.png')
