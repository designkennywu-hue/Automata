"""Paired street samples. Do not resize the real square to match a feature."""
from draw70 import *
batches=[
 ('work','Courts, mill lanes, docks and a weir',[18,3,8,7]),
 ('centre','The two markets and the hill',[0,1,9,2]),
 ('rail','Old roads beside water and rail',[4,5,6,10]),
 ('yards','Working yards and the southern terraces',[11,12,13,14]),
 ('edge','At the edge of the dense city',[15,16,17,19])]
def indexdata():return json.loads((out70/'inspection.json').read_text())
def pairs():
 a=indexdata()['districts']
 for num,(slug,heading,ids)in enumerate(batches):
  w=3860;h=2600;d=905
  s=header(w,'B70     /     STREET STUDIES     +     '+str(num+1)+' OF 5',heading,'Each square is 1 km across. Compare the rhythm of the streets, the way they turn and what happens at the larger sites. North up.')
  for j,i in enumerate(ids):
   n=names69[i];code,idea,comment=refs[i];q=source[code];t=a[n]['B70']['window']
   x=54+(j%2)*1915;y=277+(j//2)*1136
   for k,(name,p,b)in enumerate([(chr(65+order.index(i))+'    /    '+n,centres[i],t),(q['name'],(0,0),q)]):
    x0=x+(d+24)*k
    f=Frame(x0,y,d,d,*p,1)
    s+=label(x0,y-25,name,33,pine if not k else ink,1)+label(x0+d,y-26,['MAIA','OSM'][k],21,mut,1,'end')
    s+=f.border(real(f,vintage[code]) if k else plan(f,dots=False))+ruler69(f,100)
    text0=f"{b['blocks']} blocks     /     Median {b['blockM2'][1]:,.0f} m²     /     {b['endPct']}% ends"
    s+=label(x0,y+d+42,text0,26,mut)
   s+=label(x,y+d+91,comment+'.',29,ink,1)
  s+=legend62(60,h-112,k69,457,26)
  finishSheet(slug,w,h,s,'Closed street blocks of at least 500 m². Open edges excluded. The source register gives the centres.',True)
if __name__=='__main__':pairs()
