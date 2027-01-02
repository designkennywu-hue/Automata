"""A reason for every large street face. Each outline is the actual face in the audit."""
from pairs70 import *
causes=[
 ('Copper works west','The wooded stream bank and the west workshop floor meet the rail reserve. Freight access stays on the rim.'),
 ('Central platforms','The station fills both sides of the tracks. Public roads meet the entrances outside the platform strip.'),
 ('Kiln fork','Two railway lines hem in a loading yard above the pit. Stores face the outside roads at the fork.'),
 ('Freight Gate mall','The mall keeps its delivery floor intact. It has a new south gate and a loading street to the north.'),
 ('Hospital','The hospital occupies most of the block. The approach ends at the south entrance.'),
 ('Academy','The school site shares a block with the suburban approach. A short connection serves its south gate.'),
 ('West platforms','The narrow end of Central station sits inside the saved trial. The next crossing is on the avenue.'),
 ('Racecourse paddock','The curve encloses the old paddock. The lane on the inside serves the stable yards and leaves the middle together.'),
 ('Kiln sidings','The rail reserve crosses the loading area. Entry lanes reach the stores without cutting through the tracks.'),
 ('Branch stores','The tapered block leaves room for goods sheds by the branch line. Loads enter from the long sides.'),
 ('Freight approach','A delivery yard west of the mall serves the loading road. Short entries keep the turning area together.'),
 ('Weir yards','East of the mill channel, the long block leaves a service yard behind the mill. Access comes from the side lanes.')]
def blocksheet():
 w=3160;h=3115
 s=header(w,'B70     /     STREET BLOCKS','The twelve largest enclosures','Amber shows the whole block as the street check sees it. Railway, water and site land count towards the area. Each view fits its block.')
 q=indexdata();glist=sorted(rings(V),key=lambda g:-g.area)[:12]
 for i,((t,why),g) in enumerate(zip(causes,glist)):
  assert round(g.area*1e6)==q['largest'][i][0]
  x=54+(i%3)*1024;y=267+(i//3)*693
  a,b,X,Y=g.bounds;span=1.19*max(X-a,(Y-b)*980/495,.46)
  f=Frame(x,y,980,495,(a+X)/2,(b+Y)/2,span)
  z=plan(f,dots=False)+f.geom(g,'#f4aa22','#993e14',4,'fill-opacity=".25"')
  s+=label(x,y-21,f'{i+1:02d}    /    '+t,29,ink,1)+label(x+980,y-20,f'{100*g.area:.2f} ha',27,pine,1,'end')
  s+=f.border(z)+ruler69(f,100 if span<1.5 else 200)+paragraph(x,y+535,why,76,25,31,mut)
 finishSheet('large',w,h,s,'North up    /    Block areas include non-building land. Final building plots and vertical clearances are outside this street drawing.')
def four():
 w=2570;h=2460
 s=header(w,'B70     /     A CLOSER LOOK','Four different ways through a block','Each view is 450 m wide. Red follows the streets to look for. The faint lines are provisional plot boundaries.')
 for j,(t,p,labels,why)in enumerate([
  ('Ink Court',(-.682,-.50),['Bindery','Book arcade','Book steps','Compositor'],'The bindery has its own court between the avenue and mill.'),
  ('Paper Street',(-.664,-.308),['Mill race','Mill quay east'],'The mill lane bends behind the river yards.'),
  ('Lime Wharf',(3.193,.332),['Glass cargo','Barge steps'],'Two offset streets meet the freight road along the quays.'),
  ('East Weir',(1.903,.586),['Leat','Leat bypass'],'One fork follows the mill channel without doubling back.')]):
  x=54+j%2*1250;y=280+j//2*1080;f=Frame(x,y,1205,907,*p,.45)
  z=plan(f,False,True,dots=False)
  lines=[g for t0,c,g in book if any(t0.startswith(a) for a in labels)]
  z+=f.geom(lines,'none',snow,15)+f.geom(lines,'none','#bd462c',9.5)
  s+=label(x,y-27,t,35,ink,1)+f.border(z)+ruler69(f,50)+label(x,y+951,why,27,ink,1)
 finishSheet('four',w,h,s,'North up    /    See work.png for the same four areas alongside real places at 1 km scale.')
if __name__=='__main__':blocksheet();four()
