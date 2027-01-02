from exports66 import *
import fix65, audit65
def section(p):
 z=p.z;r=z['large65'][0];k=G(r['geometry']);t=r['terraces'];a=z['transitions65'][0]
 w,h=3480,2170;s=page(w,'66    /    TERRACES','The Petitions Office and the five levels of High Court','Gold and green steps are level surfaces. Black is the cross stair, white the sloping walks and red the east entrance to building 6908. The two public approaches remain open.')
 f=Frame(49,259,1480,1570,*r['centre'],.219)
 b=window(p,f)
 for i,e in enumerate(t):
  q=G(e['shape']);b+=f.geom(q,['#efca80','#f0dba8','#f3e1b6','#bdd1b1','#92bfa4'][i],ink,2)
 for i in r['stepFree']:b+=line(f,G(i['line']),18,snow)+line(f,G(i['stair']),15,ink)
 b+=f.geom(vec(r['stalls']),rail)
 for q in r['entries']:b+=line(f,G(q['line']),6,teal)
 b+=f.geom(p.fp[6908],red)+line(f,G(a['access']),7,red)+f.geom(G(a['geometry']),yellow)
 for i,e in enumerate(t):b+=badge(*f.pos(*pt(G(e['shape']).centroid)),str(i+1),27)
 s+=f.border(b)+scale(f,50)+label(48,1902,'Teal    /    streets 2612 and 1260      •      plum    /    loggias for the queue',28,mut)
 x=1612;s+=label(x,292,'Section across the fall     /     71.1 m',36,ink,1)
 v=sh.get_coordinates(k);l=L([(v[0]+v[1])/2,(v[2]+v[3])/2]);u=samp(l,.00035);ht=app(p.lvl[0],u);yy=1024;gain=66
 for i,e in enumerate(t):
  y=yy-(e['metres']-309)*gain;s+=box(x+i*341,y,341,yy-y,'#b3c7a9',teal,2)+label(x+i*341+9,y-36,str(i+1)+'    '+str(e['metres'])+' m',26,ink,1)
 s+=path(points(np.c_[np.linspace(x,x+1705,len(u)),yy-(ht-309)*gain]),'none',red,5)+label(x,1096,'Red    /    unmodified ground. Vertical scale enlarged 2.75 times.',26,mut)
 for i,e in enumerate(r['stepFree']):
  s+=label(x,1254+i*84,f"{i+1} to {i+2}      /      {t[i]['metres']-t[i+1]['metres']:.2f} m fall      /      {G(e['line']).length*1000:.1f} m sloping walk     /     {e['slope']:.2f}%",29,teal,1)
 s+=paragraph(x,1715,'Keep the hearing office on the existing street front. Walk 18.2 m from inside the arcade to level 4, near the step down to level 5. The sloping walks alternate direction. Level landings meet where they turn.',89,29,46)
 finish('ground-1',w,h,s,'The other seven public rooms keep the heights and entrances in the B65 drawings. No street moves. Ramp drainage and detailed transitions remain unverified.',out)
def windows(p,data):
 w,h=3650,2690;s=page(w,'66    /    OUTLOOK','How far a seated resident can see','Three parallel rays per opening at 1.27 m above each floor. The short red tick is the eye. The closest roof high enough to interrupt any ray sets the distance. Each section cuts the centre ray and uses a 4 m margin beyond its first obstacle.')
 for i,d in enumerate(data):
  x=50+i*1193;y=233;r=d['plan'];q=p.fp[r['building']];f=Frame(x,y+38,1138,821,*pt(q.centroid),.135);s+=label(x,y,r['name'],30,ink,1)
  b=window(p,f)+f.geom(q,teal)
  for e in d['views']:b+=line(f,G(e['ray']),6,yellow)+circle(*f.pos(*e['start']),8,red)
  s+=f.border(b)+scale(f,20)
  for j,e in enumerate(d['views']):
   y=1180+j*269;l=G(e['ray']);s+=label(x,y,f"{e['room']}    /    {e['opening']:.1f} m    /    {e['faces']}    /    eye {e['eye']:.1f} m",25,ink,1)
   G0=L([e['start'],np.array(e['start'])+np.array(e['direction'])*(e['opening']+4)/1000])
   ground=app(p.lvl[0],samp(G0,.0005));s+=box(x,y+23,1138,172,'#e4ecea');gain=min(18,76/max(3,e['eye']-min(ground)));ey=y+110
   s+=path(points(np.c_[np.linspace(x,x+1138,len(ground)),ey-(ground-e['eye'])*gain])+f'L{x+1138} {y+195}H{x}Z','#b8c2a1')
   for idx in p.ft.query(G0,predicate='intersects'):
    if idx==r['building']:continue
    t=sh.line_locate_point(G0,sh.points(sh.get_coordinates(G0.intersection(p.fp[idx]))))/G0.length;yb=max(y+23,ey-(p.rows[idx]['base']+p.ht[idx]-e['eye'])*gain)
    s+=box(x+min(t)*1138,yb,1138*np.ptp(t),max(0,y+195-yb),ink)
   s+=stroke(x,ey,x+1138*l.length/G0.length,ey,red,4)
  if i==0:s+=paragraph(x,1613,'Windows in the first version faced narrow side gaps. Move the cooking and living spaces to the front and give the bedrooms the rear aspect. Ground entries stay on the original street. No new shells are required.',61,29,46,mut)
 finish('windows',w,h,s,'Distances consider walls at eye level. Plants and movable obstructions are omitted. Cleared roof heights, first physical neighbours and entry coordinates are in homes.json.',out)
def finish161():
 p=atlas();z=p.z;z['source65']=digest(home/'plan-65.json.gz');z['transitions65']=json.load(open(out/'transitions.json'));z['large65'][0]=json.load(open(out/'terrace.json'))
 data=json.load(open(out/'homes.json'));z['homes66']=data;z['barns66']=json.load(open(out/'barns.json'))
 for i,r in enumerate(data):z['interiors65'][1+i]=r['plan']
 e=data[0]['views'][0];q=P(np.array(e['start'])+np.array(e['direction'])*.0015).buffer(.0005)
 test=all(min(v['opening']for v in r['views'])>=7 for r in data)
 fault=rays(p,data[0]['plan'],q)[0]['opening'];print(test,fault);assert test and abs(fault-1)<.002
 write(out/'plant.json',dict(windowOneMetre=fault,lowestM=min(v['opening']for r in data for v in r['views'])))
 z['changes'].append('T-161. Refit the three homes against the street and rear. Move the passage to 6, the arch to 2767, and the arcade to 6908. Five terraces at High Court.')
 fix65.out=out;audit65.out=out;fix65.check(p,z);audit65.audit(p)
 storeplan(z,66);section(p);windows(p,data);walks(p,z['interiors65']);locate(p,z['spaces65'],z['large65'],z['interiors65'])
if __name__=='__main__':finish161()
