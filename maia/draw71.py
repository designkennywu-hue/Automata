"""Maia B71 pictures: region and streets as in B70, and one sheet of what changed."""
from plan71 import *
src=Path('maia/draw70.py').read_text().replace("V,H,book,walks,land70=load70('plan')","V,H,book,walks,land70=pickle.loads((cache/'plan71').read_bytes())").replace('out70/(name',"out71/(name").replace("'B70","'B71").replace('26.71','26.76').replace("0  blind();changes();","")
exec(compile(src.split("if __name__")[0],'draw71','exec'))
def fixes():
 o=load70('plan');w=3300;h=3330;d=775
 s=header(w,'B71    /    TWO FIXES','Dead ends and villages, before and after','Left of each pair is the last map, right is the new one. Every square is 1 km across. Main roads and land outside the villages are the same.')
 rows=[(0,'Exchange'),(9,'Central'),(11,'Scales'),(5,'Garden Town')]
 for k in range(8):
  x=54+(k%2)*1620;y=262+(k//2)*760
  if k<4:c,t=centres[rows[k][0]],rows[k][1]
  else:
   i,t=[(0,'Toll'),(5,'Weavers'),(7,'Grain'),(27,'Farm village on the hill road')][k-4];c=pair(o[4]['vs'][i].centroid)
  for j in(0,1):
   f=Frame(x+j*795,y,d,690,*c,1)
   s+=label(x+j*795,y-18,t if j==0 else 'New',27,ink if j==0 else pine,1)
   m.r,m.R,m.paths,m.E=(o[4],o[0],o[3],{})if j==0 else(land70,V,walks,{})
   s+=f.border(naked(f,m.R,True)if k<4 else m.land(f,False,False)+m.transit69(f,m.R))+ruler69(f,100)
 finishSheet('fixes',w,h,s,'North up')
if __name__=='__main__':{'regions':regions,'fixes':fixes}[sys.argv[1]]()
