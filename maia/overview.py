from edges import *
from tempfile import TemporaryDirectory
def overview():
 W,H=2620,2470
 s=head(W,'From the avenue to the fields','B60     /     Read down each regional pair. Then compare the eight edges, the last six kilometres and the four existing plans.','STUDY INDEX')
 with TemporaryDirectory()as d:
  def thumb(p,x,y,w,h):
   dst=Path(d)/'thumbnail.png'
   run(['sips','-Z',str(w),str(shots/(p+'.png')),'--out',str(dst)],check=True,capture_output=True)
   return box(x,y,w,h,snow,'#bdc7c0')+embed(dst,x+5,y+5,w-10,h-10)
  for i,(k,t) in enumerate(zip('JTIDS',['Tokyo · Kawagoe','Taichung · Puli','Milan · Vigevano','Nuremberg · Nördlingen','Gangnam · Han'])):
   x=48+i*508
   s+=label(x,232,k+'    /    '+t,28,teal,1)+thumb('routes/'+k,x,258,486,365)+thumb('zones/'+k,x,642,486,350)
  s+=stroke(48,1031,W-48,1031)+label(48,1088,'How one place becomes another',36,ink,1)
  for i,t in enumerate(topics):
   x=48+i%4*635;y=1149+i//4*463
   s+=label(x,y,('0'+str(i+1)if i<7 else '08')+'    /    '+t,25,teal,1)+thumb('edges/'+str(i+1)if i<7 else 'arrivals',x,y+19,612,392)
  for i,(k,n) in enumerate(zip(['arrivals','city','monument','town','oldtown'],['Four approaches','City','Monument','Town','Old Town'])):
   x=48+i*508
   s+=label(x,2093,('Seed 8    /    'if i else '')+n,25,teal,1)+thumb('stock/'+k if i else k,x,2113,486,270)
  temp=Path(d)/'index.png';render(temp,W,H,s+credit(W,H,'Terrain Tiles, ESA WorldCover 2021 and Commons photography   /   full links in references.md'))
  run(['sips','-s','format','jpeg','-s','formatOptions','93',str(temp),'--out',str(shots/'sheet.jpg')],capture_output=True,check=True)
if __name__=='__main__':overview()
