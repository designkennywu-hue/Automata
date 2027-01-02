"""Pair real street data and the new plan on one scale, with measured disagreements."""
from maps69 import *
words=[
 ('From the toll road to the platforms','A shop lane turns at the toll road. The two station streets reach different sides of the rail cut.','Shibuya packs more lanes between the approaches. Its station and motorways occupy the same square. Maia’s motorways stay outside.'),
 ('The wharf beneath the banks','The older dock street bends through long tower plots. The blue bank walk runs from the bridge to the avenue before the pumps.','Nantun puts tiny lanes inside much larger blocks. The river and expressways share a strip there. Maia keeps its bank open.'),
 ('A second road beside the highway','A slip road now meets the avenue clear of the track reserve. The parallel freight road takes the last small streets.','Daya has more ramp length and more crossings. The right panel includes part of a second highway and its side roads.'),
 ('Where the railway changes direction','The clay road follows the sidings, then crosses the railway. Freight lanes keep the direction of the older loading road.','In Concord the commercial streets change direction across the railway and Willow Pass. Many of the smaller lines are service roads.'),
 ('How to get into an estate','The orchard courts branch from return streets between the hill road and the creek. The eastern hollow has a separate way out.','The Elk Grove square is much more built up. The median gap between entrances is similar. More of our streets end in courts.'),
 ('Last houses on the dairy road','The railway cuts across the western holdings. The row breaks at the service road, then resumes at the rail sheds.','In Beitun, the stadium holds a large block beside Highway 74. A diagonal continues past smaller blocks, canals and yards.'),
 ('The long road and the short drive','The bridge road cuts diagonally across the dairy grid. Short drives reach a grain store and a stock gate. The grid gives way to bends on the slopes.','Jackson Road crosses a long, nearly square survey. The map shows road access. The boundaries between fields in Maia are proposals.'),
 ('Fields between the crossroads','The dyke and its crossroad give the eastern plain a second bearing. One service road reaches the packing shed. The rail stop keeps its own frontage.','North of Escalon the roads run much farther before another crossing. Maia fits a railway and highway into the same width. The extra length shows.')]
def fmt(x,d=0):return '—' if x is None else f'{x:,.{d}f}'
def panel(i):
 city,n,x,y,name=windows69[i];w=2496;h=1840;d=1176
 title,how,diff=words[i]
 v=a['study'][city]
 s=header(w,f'B69    /    {i+5:02}     +     STREET STUDY',title,'Two 2 × 2 km squares at one scale. North up. Street colours mean the same thing on both sides. Fine plot lines on the left show proposed holdings.')
 for j in range(2):
  xx=54+j*1212;f=Frame(xx,262,d,d,0 if j else x,0 if j else y,2)
  s+=label(xx,236,'Maia     /     '+city if not j else 'Real streets     /     '+{'Daya':'Daya, Taichung','Beitun':'Beitun, Taichung','Nantun':'Nantun, Taichung','Jackson':'Jackson Road, Mather','Escalon':'Escalon Bellota Road','Concord':'Concord, near Pacheco'}.get(n,n),32,ink,1)
  m=v['osm' if j else 'B69'];t=m['total']
  s+=label(xx+d,236,fmt(t,2)+' km / km²',26,teal,1,'end')
  s+=(f.border(real(f,OS[n]))if j else close(f))+ruler69(f)
  s+=paragraph(xx,1490,[how,diff][j],98,23,31,ink)
  for k,(text0,num)in enumerate([('Median block',fmt(m['blockM2'][1])+' m²'),('Ends',fmt(m['endPct'],1)+'%'),('T / four ways',f"{m['T']} / {m['X']}"),('Entry gap',fmt(m['gateM'][1])+' m'),('Cross / stop',f"{m['cross']} / {m['stop']}")]):
   u=xx+k*234;s+=label(u,1617,text0,20,mut,1)+label(u,1659,num,31,ink,1)
 s+=legend62(54,1731,k69,283,23)
 save(name,w,h,s+credit(w,h,'Cross and stop refer to motorway corridors. Entry gaps follow avenues and collectors. See metrics for sample sizes.'))
def repairs():
 w=2664;h=2095;d=828
 s=header(w,'B69    /    13     +     CROSSINGS','Where the slip roads land','Same 1 km width above and below. The red dots mark the two pairs of slip roads. The bank walk appears in blue. Purple dashes mark the railway.')
 for i,(n,x,y,t)in enumerate([('Exit 2',-2.985,-1.958,'The western roads meet on dry ground, 124 m and 267 m from water. The nearer ramp lands 81 m from water.'),('Exit 9',4,-1.23,'Shortening the western pair leaves 28 m from the railway reserve to the landing.'),('Exchange bank',1.968,.059,'The walk ends at the avenue, before the pumping station. It starts at the old bridge, west of this square.')]):
  xx=54+i*864;s+=label(xx,239,n,29,ink,1)
  for j in range(2):
   yy=264+j*847;f=Frame(xx,yy,d,818,x,y,1)
   s+=close(f,not j)+ruler69(f)
   if i!=2:
    m=[1,8][i]
    for e0 in [4*m,4*m+2]:
     g=(junctions if j else turns)[e0][-1]
     s+=circle(*f.pos(*g.coords[-1]),10,clay,snow,3)
   s+=box(xx+13,yy+12,148,40,snow)+label(xx+25,yy+41,['B68','B69'][j],23,ink,1)
  s+=paragraph(xx,1970,t,72,21,26)
 save('crossings',w,h,s+foot69(w,h,'Both slip pairs retain an entrance and an exit on each carriageway. Heights remain open.'))
def blind():
 w=3130;h=2912;d=586
 s=header(w,'B69    /    14     +     STREET TEST','Twenty districts without names','All squares are 900 m across. Read each street network before using the key in the notes. The order differs from the numbered map.')
 centres69=[(1.472,-.55),(.535,-.456),(.32,.88),(-.386,-.406),(-1.756,-.659),(-.42,2.172),(.825,1.74),(1.904,.787),(3.091,.555),(.67,-1.234),(-2.837,-1.18),(-1.652,-1.581),(-2.296,1.09),(2.953,-1.605),(.314,-2.078),(1.433,-1.967),(2.945,-.663),(-1.982,.414),(-.848,-.733),(2.802,1.284)]
 for i,k in enumerate(order69):
  x=54+607*(i%5);y=218+648*(i//5)
  f=Frame(x,y,d,d,*centres69[k],.9)
  s+=f.border(box(x,y,d,d,snow)+f.geom(water,'#cde6ea')+f.geom(tracks,'#ddd5e0')+street(f,R,True,True))
  s+=label(x,y+d+36,chr(65+i),28,ink,1)+bar(x+402,y+d+35,'100 m',65)
 save('districts',w,h,s+foot69(w,h,'Names, boundaries, plot shapes and street colours hidden. Water and railway land remain visible.'))
order69=[16,0,4,18,9,10,6,12,3,8,11,5,15,1,19,13,17,2,14,7]
if __name__=='__main__':
 for i in range(8):panel(i)
 repairs();blind()

