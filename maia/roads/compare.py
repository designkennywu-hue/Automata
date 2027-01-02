"""Old and new main roads side by side, in the minimap's colours."""
import sys;sys.path[:0]=['maia/roads'];from under import *
from draw import R,roads,COL
old=[('', 'highway',motor[0]),('','highway',motor[2])]+[('','avenue'if k=='avenue'else'street',g)for k,g in net if k in('avenue','collector')]
PL=[('Old Town',-4.9,3.5,24),('Exchange',1.75,-.55,24),('Central',1.0,-1.95,18),('North Steps',1.25,2.25,18),('High Court',1.25,1.33,15),('Garden Town',-.28,1.45,15),('East Weir',2.0,1.3,15),('East Halt',3.5,1.45,15),('Lime Wharf',3.6,.32,15),('Lantern Market',1.1,-.98,15),('West Mill',-1.9,-.72,15),('Copper Row',-2.0,-1.85,15),('Spindle',-2.55,.75,15),('South Common',.25,-2.5,15),('Glasshouse',1.75,-2.5,15),('Kiln Yards',3.45,-1.85,15)]
def side(L,box,px,f,title,lab=1.,hw=0):
 s=Sheet(box,px*2,True)
 for g in rail:s.line(g,'#ffffff',int(9*f));s.line(g,'#9c8f86',max(2,int(3.2*f)))
 s.line(LAY['wall'].exterior,'#b58fb0',int(5*f));roads(s,L,2*f)
 if hw:
  for n,k,g,*_ in L:
   if k=='highway':
    for u in(.3,.72):
     q=g.interpolate(u,normalized=True)
     if box[0]+300<q.x<box[2]-300 and box[1]+300<q.y<box[3]-300:s.text((q.x,q.y),n,'#3c4f78',int(30*lab))
 for n,x,y,z in PL:
  if box[0]<x*1000<box[2]and box[1]<y*1000<box[3]:s.text((x*1000,y*1000),n,'#33363b',int(z*2*lab))
 im=s.im.resize((s.im.width//2,s.im.height//2),Image.LANCZOS);o=Image.new('RGB',(im.width,im.height+64),'white');o.paste(im,(0,64));ImageDraw.Draw(o).text((22,32),title,fill='#1c1e22',font=FONT(34),anchor='lm');return o
def pair(box,px,f,out,lab=1.,hw=0):
 a,b=side(old,box,px,f,'Before',lab),side(R,box,px,f,'New',lab,hw);o=Image.new('RGB',(a.width*2+24,a.height),'white');o.paste(a,(0,0));o.paste(b,(a.width+24,0));o.save(out);print(o.size)
pair((-7000,-7000,7000,7000),.1,1.1,'maia/roads/before-after.png',.8,1)
pair((-3600,-3900,4900,3600),.165,2.,'maia/roads/before-after-city.png',1.)
