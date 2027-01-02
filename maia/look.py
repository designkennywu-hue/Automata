from sight import *
from tempfile import TemporaryDirectory
def make():
 W,H=2990,1465
 s=label(48,52,'M A I A     /     EARLY LOOK     00',20,teal,1)+label(46,126,'Three ways out of the city',62,ink,1)
 s+=label(W-51,118,'8 × 8 km each     /     north up     /     same scale',25,mut,1,'end')+stroke(48,166,W-48,166)
 for j,k in enumerate('ABC'):
  r=getplan(k);x=48+975*j
  s+=badge(x+26,228,k,25,wine if k=='C' else teal)+label(x+73,240,titles[k],38,ink,1)
  f=Frame(x,280,940,940,0,0,8)
  h=background(f,r)+paths(f,r)
  for p,n,c in [(centre[k],'M',ink),(r['centres'][0],'F',wine),(old[k],'O',teal)]:
   h+=circlemark(f,p,n,c,18)
  s+=f.border(h)+bar(x+24,1194,'1 km',f.p)
  t=['Orchard strips and mountain passes','Canal streets and a wooded river','A hill fort above rail yards'][j]
  s+=label(x,1277,t,29,ink,1)+label(x,1325,f"{r['chord'].length:.2f} km to Old Town    /    {r['open'].length:.2f} km across fields",24,mut)
 s+=stroke(48,1368,W-48,1368)+label(48,1424,'M    City market          F    Financial centre          O    Old Town          Red   old road          Purple   rail          Double line   highway          Orange   main street',25,ink,1)
 s+=label(W-52,1424,'30 DEC   /   2026',19,teal,1,'end')
 render(out/'choice.png',W,H,s)
 W,H=2690,2670
 s=head(W,'Three routes to Old Town','Read down a column. Region and real ground, growth and sections, three edges, then network and long views. See also land.png and choice.png.','B61   /   REVIEW INDEX')
 with TemporaryDirectory()as d:
  tmp=Path(d)/'tile.png'
  for j,k in enumerate('ABC'):
   x=48+j*874;s+=label(x,234,k+'    /    '+titles[k],32,teal,1)
   for i,n in enumerate(['region','sections','edges','network']):
    p=out/k/(n+'.png');y=266+i*582
    run(['sips','-Z','835',str(p),'--out',str(tmp)],capture_output=True,check=True)
    s+=box(x,y,839,562,paper,'#becac4',1)+embed(tmp,x+3,y+2,833,558)
  s+=credit(W,H,'Plan comparisons   /   all source links in capital/research/maia/references.md')
  render(tmp,W,H,s)
  run(['sips','-s','format','jpeg','-s','formatOptions','92',str(tmp),'--out',str(out/'sheet.jpg')],capture_output=True,check=True)
if __name__=='__main__':make()
