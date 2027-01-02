"""B69 second round. From the orchard trial to individual suburbs and inner yards."""
from orchards69 import *
def drives(R,E,rec,r):
 D={n:g for n,c,g in rec};add=[]
 forbid=join([water.buffer(.009),tracks,freeway,*sites.values(),park,*grounds])
 def path69(name,start,t,end=None,use='front court',kind='local'):
  def road(n):return roads[n]if type(n)==int else D[n]if type(n)==str else n
  a=seq(t)
  if type(start)==str and start not in D:return
  if type(end)==str and end not in D:return
  for j,k in [(0,start),(-1,end)]:
   if k is not None:a[j]=pair(about(road(k),*a[j]))
  g=bend(a)if len(a)>2 else L(a)
  if g.intersects(forbid):
   print('barrier',name,[(i,round(g.intersection(v).length*1000))for i,v in enumerate([water,tracks,freeway,*sites.values(),*grounds])if g.intersects(v)])
   return
  if not end and end!=0 and P(g.coords[-1]).distance(sh.MultiLineString([v for c,v in surf(R)]))<.016:print('short',name);return
  D[name]=g;rec.append((name,kind,g));R[kind].append(g);add.append(g)
  if end is None:E[key(P(g.coords[-1]))]=use
 # College facing the exit. A through spine on the library side, short
 # courts on the opposite side and a service road behind the old hall.
 path69('College library',13,'1.389,-2.642 1.404,-2.761 1.385,-2.952 1.414,-3.083 1.528,-3.105',6)
 path69('Chapel','College library','1.394,-2.821 1.464,-2.858',use='chapel yard',kind='lane')
 path69('Seminar',6,'1.52,-2.717 1.638,-2.747 1.696,-2.827 1.639,-2.927 1.52,-2.937',6)
 path69('Dean','Seminar','1.639,-2.748 1.721,-2.687',use='lecture yard',kind='lane')
 path69('South hall','Dons','1.685,-3.794 1.731,-3.899 1.713,-4.024 1.61,-4.092',6)
 path69('Hall road','West wing','1.478,-3.972 1.481,-4.083 1.429,-4.146 1.357,-4.148',use='hall court')
 path69('Fellows','Dons','1.717,-3.544 1.721,-3.448 1.778,-3.41',use='faculty court')
 # Wool, houses follow the hollow. Three threads, only two ways in.
 path69('Fullers','Steam','-2.405,.927 -2.538,.845 -2.576,.68 -2.52,.572 -2.369,.561 -2.19,.674','Steam')
 path69('Rill','Fullers','-2.56,.788 -2.451,.749 -2.342,.699 -2.296,.604','Fullers')
 path69('Long loom','Fullers','-2.49,.55 -2.561,.506 -2.609,.545',use='garden court',kind='lane')
 path69('Spools','Rill','-2.452,.749 -2.485,.691 -2.457,.622',use='mill court',kind='lane')
 path69('Inn gardens','Steam','-2.38,.838 -2.223,.874 -2.128,.977 -2.126,1.034',use='inn court')
 # River steps to the weir and the mill island.
 path69('Leat','Weir','1.729,.796 1.712,.662 1.764,.53 1.851,.436 1.966,.37 2.081,.362',6)
 path69('Lock','Leat','1.708,.685 1.562,.69 1.395,.78 1.281,.852 1.14,1.082',4)
 path69('Slip lane','Leat','1.767,.527 1.627,.599 1.546,.69','Lock')
 path69('River steps','Lock','1.404,.774 1.404,.691 1.482,.636',use='weir steps',kind='lane')
 path69('Flood gate','Leat','1.821,.464 1.742,.466 1.654,.531',use='flood gate',kind='lane')
 path69('Mill pool','Leat','1.945,.402 1.927,.32 1.961,.25',use='landing',kind='lane')
 path69('Upper mill',5,'1.648,1.21 1.82,1.314 1.998,1.348 2.083,1.357',use='mill court')
 path69('Reeds','Upper mill','1.854,1.323 1.933,1.446 2.082,1.497 2.226,1.52',use='garden court')
 # Kiln and freight. Opposite banks keep separate service alleys.
 path69('Firing road',15,'3.318,-1.275 3.526,-1.26 3.636,-1.335 3.62,-1.488 3.513,-1.626 3.434,-1.692',15)
 path69('Canal locks','Firing road','3.625,-1.467 3.531,-1.423 3.414,-1.399 3.30,-1.431',15)
 path69('Kiln slope','Canal locks','3.57,-1.445 3.578,-1.509',use='kiln court',kind='lane')
 path69('Brick sheds','Clay','2.867,-1.413 2.798,-1.478 2.655,-1.483',use='goods yard')
 path69('Freight bank','Brick frontage','3.614,-.54 3.759,-.617 3.846,-.704 3.865,-.842 3.856,-1.028',use='freight works')
 path69('Boat store','Freight bank','3.785,-.806 3.71,-.787',use='boat store',kind='lane')
 # Mill halt and the older roadside strip. Some holdings keep a single
 # approach, others have a shared back road with a separate delivery side.
 path69('Cider press',3,'-1.853,3.464 -1.927,3.513 -1.957,3.593 -1.946,3.691 -1.83,3.73',3)
 path69('Malt yard','Cider','-1.704,3.469 -1.663,3.56 -1.666,3.648',use='malt yard')
 path69('Lower cider','Mill Row','-2.043,2.902 -2.028,2.743 -1.873,2.69',3)
 path69('Mill lane','Mill Row','-2.07,3.05 -1.989,3.032 -1.98,2.94',use='mill court',kind='lane')
 path69('Post yard',0,'-1.055,1.221 -1.035,1.377 -.953,1.47 -.892,1.43',use='timber yard')
 path69('Hamlet','Mill ford','-1.731,2.887 -1.8,2.873 -1.803,2.986',use='hamlet court')
 path69('Union',7,'2.362,-1.776 2.389,-1.996 2.464,-2.132 2.68,-2.238 2.796,-2.541',13)
 path69('Station gardens','Parcels','4.762,-1.544 4.853,-1.645 5.003,-1.717',use='garden court')
 path69('Nursery back',8,'-4.253,1.198 -4.017,1.146 -3.821,1.118 -3.639,1.152',2)
 path69('Copse',13,'.312,-2.851 .372,-2.978 .51,-3.005 .674,-2.954 .748,-2.748',13)
 path69('Christchurch',10,'-.956,-3.921 -.948,-4.042 -1.126,-4.084 -1.245,-4.169',use='parish court')
 return add
def survey2():
 R,E,paths,rec,r=reservoir()
 v=drives(R,E,rec,r)
 print('drives',len(v))
 (cache/'front69').write_bytes(pickle.dumps((R,E,paths,rec,r)))
def front():return pickle.loads((cache/'front69').read_bytes())
if __name__=='__main__':survey2()
