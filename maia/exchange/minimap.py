"""Pictures for the minimap, drawn from the finished 3D worlds. Writes minimap.json; run after build.py. Names come from names.py."""
import gzip,struct,json,sys,io,base64,numpy as np
from PIL import Image,ImageDraw
LAND,PARK,FIELD,WATER,ROAD,TRAM,SQUARE='#f5f4f6 #d3f8e2 #e6f6ea #90daee #c4d3df #93a9ba #fdf6e0'.split()
HOUSE,SHOP,PUBLIC=((230,231,234),(205,208,213)),((254,247,224),(232,218,176)),((218,222,228),(190,196,205)) # fill, outline
COL=[LAND]*64
for ids,c in(((0,3,19,39,40,41,42,44,45,53,54,59),FIELD),((38,43,46,55,56,60,61,62,63),PARK),((1,),WATER),((12,*range(20,30)),ROAD),((7,),TRAM),((48,),SQUARE)):
 for i in ids:COL[i]=c
def draw(path,box,px):
 x0,y0,x1,y1=box;raw=gzip.open(path,'rb').read();n=struct.unpack_from('<I',raw)[0];W=json.loads(raw[4:4+n]);pos=(7+n)&~3;L=[]
 for name,nv,ni,_ in W['meshes']:
  v=np.frombuffer(raw,'<f4',nv*6,pos).reshape(-1,6);pos+=nv*24;t=np.frombuffer(raw,'<u4',ni,pos);pos+=ni*4;k=name.split('_')[0]
  if k not in('ground','solid','city'):continue
  if v[:,0].max()<x0 or v[:,0].min()>x1 or -v[:,2].min()<y0 or -v[:,2].max()>y1:continue
  T=v[t].reshape(-1,3,6);up=np.cross(T[:,1,:3]-T[:,0,:3],T[:,2,:3]-T[:,0,:3]);T=T[up[:,1]>1e-3*np.linalg.norm(up,axis=1)+1e-4];T=T[T[:,0,0]==T[:,0,0]]
  L.append((np.full(len(T),('ground','solid','city').index(k)),T[:,:,1].max(1),T[:,0,3].astype(int),np.stack([(T[:,:,0]-x0)/px,(y1+T[:,:,2])/px],-1)))
 K,H,C,Q=[np.concatenate(z)for z in zip(*L)];big=np.ptp(Q,axis=1).max(1)>.9;o=np.lexsort((H,K));size=(int((x1-x0)/px),int((y1-y0)/px));im=Image.new('RGB',size,LAND);d=ImageDraw.Draw(im)
 col=[{ROAD:'#9db3c5',TRAM:'#8299ab'}.get(c,c)for c in COL]if px>2 else COL
 for i in o[K[o]<2]:
  if big[i]:d.polygon(Q[i].ravel().tolist(),fill=col[min(63,C[i])])
  else:d.point(tuple(Q[i,0]),fill=col[min(63,C[i])])
 # roofs: one number per roof height, so an outline falls only where the roof changes
 ids=Image.new('I',size,0);e=ImageDraw.Draw(ids);kind=np.select([C==32,(C==37)|(C==58)|(C==47)],[1,2],0)
 for i in o[K[o]==2]:
  n_=int(H[i]*5)*4+kind[i]+4
  if big[i]:e.polygon(Q[i].ravel().tolist(),fill=int(n_))
  else:e.point(tuple(Q[i,0]),fill=int(n_))
 A=np.array(ids);edge=np.zeros(A.shape,bool)
 if px<2:
  edge[1:]|=A[1:]!=A[:-1];edge[:-1]|=(A[1:]!=A[:-1])&(A[1:]==0);edge[:,1:]|=A[:,1:]!=A[:,:-1];edge[:,:-1]|=(A[:,1:]!=A[:,:-1])&(A[:,1:]==0)
 P=np.array(im)
 for k,(f,l)in enumerate((HOUSE,SHOP,PUBLIC)):
  m=(A>0)&(A%4==k);P[m&~edge]=f;P[m&edge]=l
 im=Image.fromarray(P)
 b=io.BytesIO();im.quantize(64).save(b,'PNG',optimize=True);print(path,size,len(o),len(b.getvalue())//1024,'KB');return im,dict(x=x0,n=y1,w=x1-x0,h=y1-y0,src='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode())
if __name__=='__main__':
 near=(350,-2100,3150,700);new,before='maia/exchange/world.bin.gz','maia/preview79/world.bin.gz';jobs=sys.argv[1].split(',')if len(sys.argv)>1 else('new','before','wide')
 for job in jobs:
  im,d=draw(*{'new':(new,near,.8),'before':(before,near,.8),'wide':(new,(-8050,-8050,8050,8050),7)}[job]);json.dump(d,open(f'maia/exchange/minimap-{job}.json','w'))
  if len(sys.argv)>2:im.save(f'{sys.argv[2]}/{job}.png')
