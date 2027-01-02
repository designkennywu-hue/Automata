"""Short visual index for Claude and Kenny."""
from blocksheets70 import *
def preview():
 a=indexdata()['builtReach']
 w=2500;h=3906
 s=header(w,'B70    /    REVIEW','Maia     /     Small streets','Start with the region, then compare the old streets with the new. The final five sheets pair all twenty districts with their sources.')
 files=['region','before-after','streets-only','edges','copper','six','districts','four','grounds','joins','large','trial-70']+[q[0]for q in batches]
 titles=['The region','The city in two drawings','Only roads','Eight edges','Copper Row and Itabashi','Six street patterns','Blind district test','Four local street patterns','Six grounds','Three connections','Large blocks','Claude’s starting square']+[q[1]for q in batches]
 for i,(n,t) in enumerate(zip(files,titles)):
  x=54+(i%3)*808;y=217+(i//3)*598
  thumb=cache/('plate70-'+n+'.jpg')
  run(['sips','-s','format','jpeg','-s','formatOptions','94','-Z','840',str(out70/(n+'.png')),'--out',str(thumb)],check=True,capture_output=True)
  s+=box(x,y,772,506,'#e9e9de')+embed(thumb,x+5,y+5,762,496)+label(x,y+547,t,23,ink,1)+label(x+770,y+547,n+'.png',18,pine,1,'end')
 x=54+2*808;y=217+5*598
 s+=box(x,y,772,506,ink)
 for i,(a,b) in enumerate([('21  →  0','Rows of neighbouring short dead ends'),(f"{a['B69']['beyond60']}%  →  {a['B70']['beyond60']}%",'City land over 60 m from a street'),('0 m','Street change inside the trial square')]):
  s+=label(x+47,y+79+151*i,a,48,snow,1)+label(x+47,y+122+151*i,b,26,'#c5e8dc')
 s+=label(x,y+547,'Street measurements and the blind key',23,ink,1)+label(x+770,y+547,'metrics.md',18,pine,1,'end')
 fn=cache/'sheet70.png'
 render(fn,w,h,s+credit(w,h,'2D only    /    Regional study. See the field register for each source.'))
 run(['sips','-s','format','jpeg','-s','formatOptions','94',str(fn),'--out',str(out70/'sheet.jpg')],check=True,capture_output=True)
if __name__=='__main__':preview()
