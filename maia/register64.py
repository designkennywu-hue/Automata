from designed64 import *
def register():
 data=z['edges64'];g=vec([e['line']for e in data]);ix=sh.STRtree(g);d0=np.where(sh.area(district)>0)[0]
 for j in range(0,len(d0),8):
  w,h=3340,2200;s=page(w,'64b    /    DISTRICT SHEET   '+str(j//8+1),'Whole plots and the edges between them','Dark boundaries meet a neighbour. Green is wood, mustard a field, blue water, purple rail, red a motorway, pale green open land. The wall is brown.')
  for n,i in enumerate(d0[j:j+8]):
   x=45+(n%4)*820;y=272+(n//4)*927;d=district[i];x1,y1,x2,y2=d.bounds
   f=Frame(x,y,775,740,(x1+x2)/2,(y1+y2)/2,max(x2-x1,(y2-y1)*1.048)*1.12)
   b=maps(f)+f.geom(d,'#faf2c5',ex='fill-opacity=".24"');k=0
   for t in ix.query(B(*f.b)):
    if i in data[t]['pair']:
     k+=1;b+=line(f,g[t],5,palette[data[t]['type']])
   s+=label(x,y-18,p.names[i],28,ink,1)+f.border(b)+scale(f,100 if f.p<2400 else 25)
   s+=label(x,y+790,f'{d.area*100:.2f} ha     /    {k} boundary pieces',25,mut)
  finish(f'border-{1+j//8:02}',w,h,s,'Each piece records both neighbours, exact length, nearest street and response in segments.json. Street ownership follows the cadastral layer.',out)
def previews():
 board(out,'Ten edges    /    Whole plots first',[(f'threshold-{i+1:02}',brief[i][5])for i in range(10)],'Height and plot contrast beside a real place. Current drawing in the second column. District sheet numbers follow the occupied district list.')
if __name__=='__main__':register()
