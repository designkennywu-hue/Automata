from folio63 import *
import base64
old=cache/'second63'
z=loadplan(63)
for key,k in [('heights','levels'),('anchors','anchors'),('passes','roadtest'),('railWorks','railtest'),('railProfiles','smooth')]:z[key]=json.load(open(out/(k+'.json')))
z['levelGrid']['b64npz']=base64.b64encode((home/'levels-63.npz').read_bytes()).decode()
changes='B63 third survey. Restored six ridge systems, lengthened the orchard back and replaced rail crossing bumps by parabolas.'
if changes not in z['changes']:z['changes'].append(changes)
storeplan(z,63)
w,h=3670,4620;s=page(w,'63b    /    BEFORE AND AFTER','One plan, two sets of heights','At left the second submission. At right the corrected ground, retaining every line in the approved network.')
for j,k in enumerate(['terrain','water','sections','grades','spur','rail']):
 y=230+j*712
 for i,p0 in enumerate([old,out]):
  x=44+1810*i
  s+=box(x,y,1762,688,'#e6e9e1')+label(x+33,y+64,k.title(),29,ink,1)+label(x+33,y+114,['Second','Current'][i],25,mut)
  thumb=cache/f'{k}-proof-{i}.jpg'
  run(['sips','-s','format','jpeg','-Z','1424',str(p0/(k+'.png')),'--out',str(thumb)],capture_output=True,check=True)
  s+=embed(thumb,x+210,y+9,1490,670)
finish('changes',w,h,s,'Individual full-size plates in this folder. Second submission in capital/old/stage-sources/B60-study/second63.')
board(out,'Maia    /    The open passes',[('pilot','East crown beside Puli'),('horizons','Central and Old Town'),('spine','Mill divide into the orchard'),('shoulder','Farms 12 and 13 with Puli'),('passes','Main climbs and overlooks'),('rail','Rail at Central and Works'),('spur','Bridge face and orchard back'),('changes','Second submission beside the revision'),*pictures[1:]],'Third survey. New ridge sections and parabolic rail transitions. All B71 lines held.')
