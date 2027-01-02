// One measured drawing. The numbers on the roofs index the schedule.
export function draw({plan,A,lots,metrics,shade,roads,sun,site}){
 const W=2800,H=2030,margin=62,left=margin,top=242,width=1934,height=1585;
 const S=6.35, X=x=>left+(x-17)*S,Y=z=>top+(z-7548)*S,map=p=>p.map(([x,z])=>[X(x),Y(z)]);
 const ink='#163345',quiet='#4b6371',teal='#0d6d6c',paper='#fcfaf3',white='#ffffff',faint='#e7e9e3',
 gray='#d3d4ca',line='#a3aaa7',road='#e7ece9',dark='#35515f',tree='#c1d9be',
 tone={4:'#267d70',5:'#185970',6:'#293f6f',7:'#4d2b64'},amber='#f79e42',red='#b74526',violet='#ad9bcd';
 const a=[],add=s=>a.push(s),num=x=>+x.toFixed(2),pts=p=>p.map(q=>q.map(num).join(',')).join(' ');
 const rect=(x,y,w,h,c,b='none',sw=1,r=0)=>add('<rect x="'+num(x)+'" y="'+num(y)+'" width="'+num(w)+'" height="'+num(h)+'" rx="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+sw+'"/>');
 const dot=(x,y,r,c,b='none',s=1)=>add('<circle cx="'+num(x)+'" cy="'+num(y)+'" r="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+s+'"/>');
 const path=(p,c,w=1,d='none')=>add('<polyline points="'+pts(p)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>');
 const poly=(p,c,s='none',w=1)=>add('<polygon points="'+pts(p)+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>');
 const txt=(x,y,t,size=22,c=ink,w=400,k='start',q='')=>add('<text x="'+num(x)+'" y="'+num(y)+'" fill="'+c+'" font-size="'+size+'" font-weight="'+w+'" text-anchor="'+k+'" '+q+'>'+String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>');
 const centre=(x,y,t,size,c,w)=>txt(x,y,t,size,c,w,'middle');
 const cap=(x,y,t,c=teal)=>txt(x,y,t,20,c,700,'start','letter-spacing="1.7"');
 const tag=(x,z,t,l,tone=ink)=>{rect(X(x)-l/2,Y(z)-15,l,30,paper,'none',1,3);centre(X(x),Y(z)+6,t,17.5,tone,650)};
 const mm=x=>x.toLocaleString('en-US',{maximumFractionDigits:0});
 const panel=[...lots.filter(p=>p.kind==='house'),...lots.filter(p=>p.kind==='shutter')];
 add('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" font-family="Helvetica Neue, Arial, sans-serif" stroke-linejoin="round"><title>School district, proposed height steps</title>');
 add('<defs><clipPath id="site"><rect x="'+left+'" y="'+top+'" width="'+width+'" height="'+height+'"/></clipPath><pattern id="core" patternUnits="userSpaceOnUse" width="6" height="6"><path d="M0 6L6 0M-1 1L1 -1M5 7L7 5" stroke="white" stroke-opacity=".52" stroke-width="1.2"/></pattern></defs>');
 rect(0,0,W,H,paper);rect(0,0,W,11,teal);
 cap(left,60,'CITY   /   SEED 8      •      CELL 33      •      T-064');
 txt(left,133,'Thirty taller fronts around East Court',67,ink,700);
 txt(left,181,'Keep the corner tower, all 36 shops and the practice yard. Raise the front buildings in 13 groups. Keep the five lower rear wings.',28,quiet);
 txt(W-margin,68,'OPTION A    /    FLAT STUDY',23,teal,700,'end');
 txt(W-margin,127,'+'+(metrics.floors-metrics.old)+' floor plates',44,ink,700,'end');
 txt(W-margin,166,'About '+mm(metrics.gain)+' m² gross before stairs and walls',23,quiet,450,'end');
 path([[left,207],[W-margin,207]],line,1.4);
 add('<g clip-path="url(#site)">');
 rect(left,top,width,height,road);
 poly(map(plan.cell.kerb),'#f7f6ee',line,1.7);poly(map(plan.cell.lot),road,line,.95);
 for(const b of plan.lots)poly(map(b.p),[3,11,12].includes(b.i)?'#e1ebd9':'#f9f7ed','#a5b1af',1.12);
 const c=plan.cell.collector;
 for(const z of c.crossings.map(d=>c.z+d))for(let i=-2;i<=2;i++)rect(X(c.x-2.75),Y(z+i*.62-.15),5.5*S,.30*S,white);
 for(const [x,z] of plan.trees)if(x<165&&z<7660)dot(X(x),Y(z),10,tree,'#a9c7a7',1.1);
 for(const r of roads.filter((r,i)=>[0,1,2].includes(i))){
  path(map([r.a,r.b]),'#77999b',2.7,'12 7');
 }
 const yard=A.yards[0].p;
 poly(map(yard),'#d5e4d2','#6e9380',2.2);
 const ids=new Set(lots.map(q=>q.id));
 for(const t of plan.plots){
  if(t.id===3650||ids.has(t.id))continue;
  const p=map(t.p);
  if(t.id===3651){
   poly(p,'#adbcc1',dark,2);
  }else poly(p,t.id>=3647&&t.id<=3649?'#b3bfc2':gray,line,1.25);
 }
 for(const t of [...A.facilities,...A.tops.filter(t=>t.host===3649)])poly(map(t.p),t.use==='club hall'?'#cca97a':'#9eb6b4','#6d8587',1.5);
 // Draw a single scanline shape to avoid alpha seams between rows.
 add('<path d="'+sun.runs.map(([x,z,w])=>'M'+num(X(x))+' '+num(Y(z))+'h'+num(w*S)+'v'+num(S*.25+.04)+'h-'+num(w*S)+'z').join('')+'" fill="'+violet+'" fill-opacity=".85"/>');
 for(const q of lots){
  if(q.retainedRear)poly(map(q.retainedRear.p),'#cbd4cc','#789993',1.4);
  poly(map(q.p),tone[q.floors],paper,1.4);
  poly(map(q.stair.p),'url(#core)',white,1.12);
 }
 for(const s of site.shops){
  const p=map(s.route),[x,z]=p.at(-2);
  path(p,red,3.2);
  dot(x,z,5.2,amber,'#773c23',1.7);
 }
 for(const q of lots){
  const p=map(q.p),t=q.door;
  const [x,z]=[0,1].map(i=>p.reduce((s,a)=>s+a[i]/p.length,0));
  const a=map(t.route),k=a.at(-1);
  path(a,t.probe.bend?red:dark,t.probe.bend?4.2:2.3);
  dot(...k,3.4,t.probe.bend?red:white,dark,.9);
  dot(x,z,11.6,tone[q.floors]);
  centre(x,z+6.4,String(q.num).padStart(2,'0'),17.6,white,720);
 }
 tag(250.5,7573.1,'80 m tower',125);tag(235.9,7630.5,'Hall',69);tag(262,7634,'Yard',67);
 tag(238,7652,'East Court',132);tag(71.6,7705,'West',56);tag(71.6,7709.9,'court',55);
 tag(50,7632,'Green',76,'#336345');
 tag(169.4,7555.4,'Collector',104);tag(242,7555.4,'Ribbon Grove to north',242);
 tag(179.8,7792,'South edge',135);
 // Metric scale and north in the quiet corners of the drawing.
 rect(left+17,top+15,67,100,paper,'none',1,4);
 centre(left+50,top+40,'N',22,ink,750);
 poly([[left+50,top+48],[left+64,top+98],[left+50,top+89],[left+36,top+98]],ink);
 const base=top+height-28;
 rect(left+16,base-39,52*S+34,57,paper,'none',1,3);
 for(let i=0;i<5;i++)rect(left+35+i*10*S,base-5,10*S,10,i%2?paper:ink,ink,1);
 for(const i of [0,1,2,5])centre(left+35+i*10*S,base-14,i===5?'50 m':i*10,16,ink,650);
 add('</g>');
 rect(left,top,width,height,'none','#8ca19f',1.5);
 const x=2040,w=W-margin-x;
 const groupNames=['Tower row','Music rooms','West row','Produce row','Radio','Espresso','Fruit','Tile','Counter','Bakery','Park shoulder','Collector side','Yard shoulder'];
 cap(x,264,'PLOT SCHEDULE');
 txt(x+w,264,'Old → new storeys',21,quiet,520,'end');
 const cols=[22,85,174,264,351,463,615];
 for(const [k,s] of ['Key','Set','Plot','Old','New','Top¹','Entry'].entries())centre(x+cols[k],308,s,20,quiet,600);
 let y=327;
 for(const [i,q] of lots.entries()){
  const newGroup=!i||q.group!==lots[i-1].group;
  if(newGroup){if(i)y+=7;path([[x,y],[x+w,y]],'#a7b9b5',1.5)}
  if(q.group%2===0)rect(x,y+1,w,44,faint);
  const anchors=cols.map(c=>x+c),z=y+30;
  rect(x+1,y+5.25,42,34,tone[q.floors],'none',.2,4);
  centre(anchors[0],z,String(q.num).padStart(2,'0'),21,white,700);
  if(newGroup)centre(anchors[1],z,String.fromCharCode(q.group+64),22,teal,700);
  centre(anchors[2],z,q.id,24,ink,550);
  centre(anchors[3],z,q.old,23,quiet,500);
  centre((anchors[3]+anchors[4])/2,z,'→',22,quiet,500);
  centre(anchors[4],z,q.floors,25,tone[q.floors],750);
  centre(anchors[5],z,q.height.toFixed(1)+' m',22,ink,550);
  const label=q.door.probe.bend?'Bend':q.kind==='shutter'?'Shared':q.kind==='loft'?'Cut':'Keep';
  centre(anchors[6],z,label+(q.stair.cross?' *':''),22,label==='Bend'?red:quiet,label==='Bend'?700:500);
  y+=45;
 }
 path([[x,y+3],[x+w,y+3]],'#a7b9b5',1.5);
 txt(x,y+39,'¹ Roof height above y 10.00 m. * Stair across the front.',21,quiet);
 // Bottom reading guide.
 const y0=1877;
 let xx=left;
 for(const f of [4,5,6,7]){rect(xx,y0-21,27,27,tone[f]);txt(xx+38,y0+1,f+' floors',22,ink,550);xx+=141}
 dot(xx+12,y0-8,8,amber,red,2);txt(xx+34,y0,'Shop door',22,ink,550);xx+=199;
 rect(xx,y0-21,27,27,ink);rect(xx,y0-21,27,27,'url(#core)');
 txt(xx+37,y0,'Stair reserve',22,ink,550);xx+=221;
 rect(xx,y0-21,27,27,violet);txt(xx+38,y0,'Added daytime shade',22,ink,550);xx+=304;
 path([[xx,y0-8],[xx+36,y0-8]],red,4);txt(xx+45,y0,'Bent approach',22,ink,550);xx+=245;
 path([[xx,y0-8],[xx+48,y0-8]],'#77999b',3,'11 6');txt(xx+58,y0,'Street sight line',22,ink,550);
 const b=sun.result[0],p=sun.result[1];
 txt(left,1945,'Day shadow rises from '+b.before.toFixed(1)+'% to '+b.after.toFixed(1)+'% of open ground. The practice yard stays sunny.',26,ink,650);
 txt(left,1986,'Measured walls on a 0.25 m grid, with sun 34° high. Trees, traffic and changes in roof equipment are outside the estimate.',22,quiet);
 txt(x,1880,'Keep or bend at existing doors. Cut seven loft entries.',22,ink,600);
 txt(x,1920,'Share the two closed shop doors with a private lobby.',22,quiet);
 txt(x,1960,'Each stair needs 2.90 × 6.29 m within the street wing.',22,quiet);
 txt(x,1995,'Closed fronts still need openings and a walk test.',22,quiet);
 add('</svg>');
 return a.join('');
}
