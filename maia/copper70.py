"""First T-147 test. Tie the older workshop roads together in place of the curl."""
from layout70 import *
def testCopper(v,n):
 def add(t,coords):
  a=seq(coords)
  for j in [0,-1]:a[j]=pair(near([g for c,g in surf(v)],P(a[j])))
  g=L(a);assert g.disjoint(prohibit)
  v['local'].append(g);n.append((t,'local',g))
 add('Press shop','-2.414,-.848 -2.411,-.922')
 add('Workshop passage','-2.419,-.774 -2.263,-.781 -2.062,-.787')
 add('Rolling mill','-2.317,-.693 -2.316,-.782 -2.309,-.914')
 add('Press yard','-2.209,-.695 -2.225,-.784 -2.225,-.906')
 add('Store gates','-2.136,-.783 -2.138,-.905')
if __name__=='__main__':
 v,n,lost=choose();fingers(v,n);testCopper(v,n)
 old=pickle.loads((cache/'round-one70/plan70').read_bytes())[0]
 w,h=2660,1215;s=header(w,'B70     /     FIRST EDGE STUDY','Copper Row     /     Lanes down to the works','Three views, each 600 m wide. The old workshop approach continues to Copper Street. Side lanes share a passage behind the avenue.')
 for j,t in enumerate(['First drawing','Workshop streets','Itabashi']):
  x=54+j*859;f=Frame(x,268,833,799,*([(-2.334,-.844)]*2+[(0,0)])[j],.6)
  z=real(f,samples70()['J3']) if j==2 else land(f)+street(f,[old,v][j])
  s+=label(x,244,t,30,ink,1)+f.border(z)+ruler69(f,100)
 render(out70/'copper.png',w,h,s+credit(w,h,'Trial before filling the other edges. North up.'))

