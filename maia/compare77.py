"""Print the real picture-loop comparisons with the original camera framing."""
from pathlib import Path
import base64,subprocess,json
root=Path(__file__).resolve().parents[1]/'capital/chunk/shots/maia/B77'
trial=json.loads((root/'counts.json').read_text())['widths']
region=json.loads((root/'regional-widths.json').read_text())['widths']
examples=[('avenue','turn','avenue','Six traffic lanes, two parking strips, planted verges and 5 m walks'),
 ('collector','junction','hongdae','Four traffic lanes with parking, stalls and 4.6 m walks'),
 ('local','school','hill','Two traffic lanes, parking on both sides and 4.1 m walks'),
 ('lane','diner','lanterns','A shared 4.6 m way through the lane quarter')]
for index,(name,city,monument,rule) in enumerate(examples,1):
 def label(x,y,size,value,colour='#1C302E',weight='normal'):
  return f'<text x="{x}" y="{y}" font-family="Helvetica" font-size="{size}" fill="{colour}" font-weight="{weight}">{value}</text>'
 def frame(i,file,title):
  x=44+i%2*944;y=169+i//2*582
  data=base64.b64encode((root/(file+'.jpg')).read_bytes()).decode()
  return label(x,y,23,title,'#385951','bold')+f'<image x="{x}" y="{y+15}" width="912" height="513" xlink:href="data:image/jpeg;base64,{data}"/>'
 s='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1944" height="1344"><rect width="100%" height="100%" fill="#F8F6F1"/>'
 s+=label(44,65,44,name.capitalize(),weight='bold')+label(44,111,25,rule)
 s+=label(1428,56,21,f'MAIA    /    B77    /    0{index}    OF    04','#54736A','bold')
 a,b=[r[name]['wallMetresP10P50P90'][1]for r in [region,trial]]
 s+=label(1230,110,24,f'Median wall to wall     {a:.1f} m region     /     {b:.1f} m trial')
 s+=frame(0,'before/'+name,'Maia    /    Before')+frame(1,'after/'+name,'Maia    /    Same street after widening')
 s+=frame(2,'city/'+city,'City    /    '+city.capitalize())+frame(3,'monument/'+monument,'Monument    /    '+monument.capitalize())
 s+=label(44,1321,19,'Maia camera height, heading and field of view held constant. The two reference views below show street character at different locations.','#54736A')+'</svg>'
 subprocess.run(['rsvg-convert','-o',root/(name+'.png')],input=s.encode(),check=True)

