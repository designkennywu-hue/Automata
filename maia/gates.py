from arrivals import *
story={
'J':('Kawagoe','Bypass to merchant street','Trade on the Shingashi and the old road junction explain the storehouses. Fields briefly dominate on the bypass. The approach then bends through the built town before Ichibangai.','Keep the turn and the meeting of wider roads at Fudanotsuji. Shorten the suburban run. The last fields in this corridor do not meet the storehouses.'),
'T':('Puli','Two bridges and a basin','An enclosed settlement occupied the basin. The earthwork of 1877 had four gates. Earthquakes and replanning removed that enclosure by 1917. The original site choice is uncertain.','Nancun and Ailan bridges lead to Zhongshan Road. Let the former gate survive as a junction. Keep orchards at the basin edge. The map has too few roofs to locate the last house.'),
'I':('Vigevano','Woodland, river and court','Water steered mills, defence and agriculture. The SS494 crosses a wooded river belt before the last mapped strip of farms. Corso Milano feeds the approach to Piazza Ducale.','Use the turn through Via Santa Croce to reveal a square with three arcaded sides. Keep the river crossing apart from the palace. A missing field tag in the woods proves little.'),
'D':('Nördlingen','Two roads into a walled market','Two trade routes met here. The first wall dates from 1215. The northern entry passes from B 466 to Nürnberger Straße and Löpsinger Straße, then Eisengasse and the market.','Use this approach for the town as a whole. On the southwest side compare E08, where the fields, cemetery and approach road precede Berger Tor. The two entries differ.')}
def build():
 W,H=2600,2090
 title=head(W,'The last six kilometres','Four approaches at the same map scale. Each strip follows the red road from left to right. A gold dot marks the end of the final farm sample.','ARRIVALS   /   01')
 md=['# What comes before the gate','', '[Four maps and profiles](../../chunk/shots/maia/B60/arrivals.png) · [History and sources](references.md) · [Two measured rural approaches](../../chunk/shots/maia/B60/edges/4.png)','', 'Follow the last 6 km of each connected study road. Divide it into 60 lengths of 100 m and measure the union of each cover class within 100 m on either side of each length, with flat ends. Independent classes can overlap. At bends the strips may overlap too. A working threshold of 10% mapped agricultural land keeps tiny clipped slivers from defining the edge. Changing the threshold tests the result below. It is a distance to the chosen study endpoint, never proof of a farm boundary or the end of development. Names come from mapped roads sharing more than 20 m of a 1 m band.','']
 rows=[];src=[]
 for i,(k,(n,who,hist,detail)) in enumerate(story.items()):
  q=json.loads((cache/(k+'.arrival')).read_text())
  seen=set();links=[]
  for d,name,id in q['roads']:
   if name in seen or name=='–':continue
   seen.add(name);links.append(f'[{name}]({link(id)})')
  tests=[next((j*100 for j,v in enumerate(q['field'][::-1]) if v>=threshold),None) for threshold in [5,10,20]]
  src.append(f"| {n} · arrival | {' → '.join(links)} | Final 6 km • {tests[1]} m from last ≥10% agricultural sample to centre | {k}7 approach | {detail} |")
  md+=['## '+n+' · '+who,'',hist+' '+detail,'',' → '.join(links),'',f'At 5%, 10% and 20% the last qualifying sample ends {tests[0]}, {tests[1]} and {tests[2]} m before the endpoint. Peak mapped agricultural cover is {max(q["field"])}%.','']
  rows.append(q)
 md+=['## Two places where fields come nearer','', 'At [Morimondo](sections.md#e07--morimondo-abbey), a Cistercian foundation of 1134 settled here in 1136. Agricultural reclamation helps explain the working edge. Along E07, 355 m separates the final crop sample from the abbey. Channels, a change of level and trees mediate between farmland and the public precinct. Give the farm a working entry of its own.','', 'At [Berger Tor](sections.md#e08--berger-tor-approach), the gate of 1362 points towards Ulm. The cut crosses a second farm patch beyond the first buildings. The measured 248 m ends at Ulmer Straße, still outside the gate. Let a lane collect those plots before the final pinch. Keep heavy through movement out of the entrance.','', 'For Maia use an independent market with a reason for its position. A rail stop may sit outside the old entry. Keep full plots between the houses and working fields. The intervening development on the approaches to larger towns is the distance that can be left out.']
 (notes/'old-towns.md').write_text('\n'.join(md)+'\n')
 (cache/'extra-arrivals.md').write_text('\n'.join(src)+'\n');ref()
 s=title
 for i,(k,(n,who,hist,detail)) in enumerate(story.items()):
  q=rows[i];a=Atlas(k);route=sh.from_geojson(json.loads((cache/(k+'.trace')).read_text())['line']);line=substring(route,route.length-6000,route.length)
  X=48+1273*(i%2);Y=235+(i//2)*873
  b=line.bounds
  f=Frame(X,Y+43,636,636,(b[0]+b[2])/2,(b[1]+b[3])/2,6600)
  s+=label(X,Y,n,35,ink,1)+label(X+655,Y,who,25,teal,1)+f.map(a,'medium')
  s+=f.geom(line,'none',snow,8)+f.geom(line,'none',red,4)+circle(*f.pos(*line.coords[0]),8,ink)+badge(*f.pos(*line.coords[-1]),k+'7',21,teal)+circle(*f.pos(*line.interpolate(6000-q['last']).coords[0]),9,yellow,ink,2)
  s+=bar(X+20,Y+653,'1 km',1000*f.p)
  s+=label(X+670,Y+102,f"{q['last']/1000:.1f} km",44,red,1)+label(X+670,Y+148,'from the last farm sample to the centre',22,mut)
  s+=paragraph(X+670,Y+213,hist,48,23,30)+paragraph(X+670,Y+474,detail,48,23,30,teal)
  for j,(key,color) in enumerate([('field','#daab42'),('roof',charcoal),('green','#74a177'),('water','#4a9eb5')]):
   if k=='T' and key=='roof':continue
   for z,v in enumerate(q[key]):
    if v:s+=box(X+20*z+5*j,Y+799-v,5,v,color)
  s+=stroke(X,Y+799,X+1200,Y+799)+stroke(X+(60-q['last']/100)*20,Y+699,X+(60-q['last']/100)*20,Y+799,red,2)
  for j in range(7):s+=label(X+200*j,Y+828,str(6-j)+' km',18,mut,0,'middle' if j in range(1,6) else 'start' if j==0 else 'end')
  del a
 for i,(c,l) in enumerate([('#daab42','Farms'),(charcoal,'Roofs'),('#74a177','Green'),('#4a9eb5','Water')]):
  s+=box(48+160*i,1970,20,20,c)+label(79+160*i,1988,l,21,mut)
 s+=label(735,1988,'Bars show 0–100% cover in 100 m steps, 100 m each side. The final farm sample has at least 10% mapped agricultural land.',22,mut)
 render(shots/'arrivals.png',W,H,s+credit(W,H,'Roads, threshold test and history in old-towns.md'))
if __name__=='__main__':build()
