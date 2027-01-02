// Matching perspectives and measured layout for the Junction 63 study.
import {copyFileSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
const ink='#143e40',sub='#486463',red='#aa442b',white='#fcfaf4',orange='#e97439',green='#307670';
const fix=v=>+v.toFixed(2);
const xy=points=>points.map(p=>p.map(fix).join(',')).join(' ');
let buf='';
function add(str){buf+=str+'\n'}
function start(w,h){
  buf='';
  add('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">');
  rect(0,0,w,h,white);
}
function rect(x,y,w,h,color){add('<rect x="'+fix(x)+'" y="'+fix(y)+'" width="'+fix(w)+'" height="'+fix(h)+'" fill="'+color+'"/>')}
function line(points,c,width=1,dash='none'){
  add('<polyline points="'+xy(points)+'" fill="none" stroke="'+c+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'" stroke-linejoin="round"/>');
}
function label(x,y,s,size=20,c=ink,w=400,anchor='start'){
  const t=String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
  add('<text x="'+fix(x)+'" y="'+fix(y)+'" fill="'+c+'" font-family="Helvetica Neue, Arial, sans-serif" font-size="'+size+'" font-weight="'+w+'" text-anchor="'+anchor+'">'+t+'</text>');
}
function spot(x,y,r,c,outline='none'){
  add('<circle cx="'+fix(x)+'" cy="'+fix(y)+'" r="'+r+'" fill="'+c+'" stroke="'+outline+'" stroke-width="2"/>');
}
function svg(stem){
  add('</svg>');
  writeFileSync(stem+'.svg',buf);
  execFileSync('rsvg-convert',[stem+'.svg','-o',stem+'.png']);
}
function contact(study,from,folder,proof){
  const w=1936,wide=908,gap=24,l=48;
  start(w,3010);
  label(l,46,'CITY   /   08       •       T-028      /      JUNCTION 63',19,red,700);
  label(l,102,'The lantern workshop and its neighbours',49,ink,700);
  label(w-l,48,'B5   /   B6',23,ink,700,'end');
  label(w-l,91,'Matched lenses and positions',23,sub,400,'end');
  let y=145;
  const picture=(directory,key,x,width)=>{
    const src=readFileSync(join(directory,key+'.png')).toString('base64');
    add('<image x="'+fix(x)+'" y="'+fix(y)+'" width="'+fix(width)+'" height="'+fix(width*9/16)+'" xlink:href="data:image/png;base64,'+src+'"/>');
  };
  for(const [name,left,right] of [
    ['junction','Looking east from the rim road','The test frame holds a 5.12 m wide shade over the street'],
    ['terrace','A stair and an empty roof deck','Paper shades mark the entrance at the head of the stair'],
    ['trainWest','From the track, looking back over the rear plots','Storage, wash and repair yards frame the lantern'],
    ['streetAir','Above the cargo lane, looking towards the grove','Seven plots connect to the workshops and two lanes']
  ]){
    picture(from,name,l,wide);
    picture(folder,name,l+wide+gap,wide);
    y+=wide*9/16;
    label(l,y+31,'B5',20,sub,700);label(l+54,y+31,left,22);
    label(l+wide+gap,y+31,'B6',20,red,700);label(l+wide+gap+54,y+31,right,22);
    y+=67;
  }
  label(l,y+10,'B6     /     THREE STOPS ALONG THE STREET',18,red,700);
  y+=35;
  const small=(w-l*2-gap*2)/3;
  for(const [i,[key,caption]] of [['workbench','Hoops and paper on the upper deck'],['yard','Carts under the repair shelter'],['railRoad','Under the viaduct towards the scenery shed']].entries()){
    const x=l+i*(small+gap);
    picture(folder,key,x,small);label(x,y+small*9/16+32,caption,21);
  }
  y+=small*9/16+62;
  line([[l,y],[w-l,y]],'#bbcec7',2);
  label(l,y+34,Object.keys(study.tests.routes).length+' Prowl returns     /     25 thresholds     /     3,396 road samples',20,ink,700);
  label(w-l,y+34,'Offline render of the isolated trial geometry',20,sub,400,'end');
  const stem=join(folder,'sheet');svg(stem);
  execFileSync('sips',['-s','format','jpeg','-s','formatOptions','92',stem+'.png','--out',join(proof,'sheet.jpg')]);
}
function map(study,survey,file){
  const s=study,k=6.7,left=45,top=146,w=1980,H=1635;
  start(w,H);
  label(left,44,'CITY  /  08      •      T-028    /    B6      •      LOCAL STREET GRID',19,red,700);
  label(left,101,'Seven working yards between the shops and the viaduct',44,ink,700);
  const pt=([u,v])=>[left+k*(u+5),top+k*(v+80)];
  const tile=(b,c)=>rect(...pt([b.u,b.v]),(b.U-b.u)*k,(b.V-b.v)*k,c);
  const [X,Z]=s.origin,C=Math.cos(s.yaw),S=Math.sin(s.yaw);
  const rail=survey.existing.rail.map(([x,z])=>pt([C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)]));
  add('<defs><clipPath id="extent"><rect x="'+left+'" y="'+top+'" width="'+218*k+'" height="'+205*k+'"/></clipPath></defs><g clip-path="url(#extent)">');
  rect(left,top,218*k,205*k,'#dfe5d8');
  for(const [u,v,h,d] of s.trees)spot(...pt([u,v]),fix(d*k/2),'#abbfaa');
  for(const p of s.lanes)tile(p,'#eae5d7');
  tile({u:-5,U:14,v:-80,V:125},'#919d9a');
  tile({u:14,U:214,v:-6,V:6},'#f5f2e9');
  tile({u:14,U:214,v:-3,V:3},'#919d9a');
  for(const p of s.yards)tile(p,p.v<0?'#e7c28c':'#b5d6ce');
  for(const p of s.paths)tile(p,'#fffaf1');
  for(const b of s.boxes){
    if(b.id==='stock'&&b.y<=1.6)tile(b,'#b8956a');
    if(b.id==='fence'&&b.y<.5)tile(b,ink);
    if(b.id==='shed frame'&&b.y>4&&b.V-b.v>.5){
      const a=[b.u,b.v];line([a,[b.U,b.v],[b.U,b.V],[b.u,b.V],a].map(pt),sub,2.6,'8 4');
    }
  }
  for(const p of s.plots){
    tile(p,p.key==='B6'?red:p.key==='B3'?'#9db0ae':'#607f80');
    const [x,y]=pt([(p.u+p.U)/2,(p.v+p.V)/2]);
    label(x,y+6,p.key,17,white,700,'middle');
  }
  line(rail,'#a5b1b5',2*k*survey.existing.railHalf);
  line(rail,'#f7f7ed',2,'12 9');
  for(const name of ['bamboo','frames','wash','wheels','crates','hoops','paper']){
    const coords=s.routes[name].map(pt);
    line(coords,'#fffbee',6);line(coords,red,3);
    spot(...coords.at(-1),6,red,white);
  }
  const p=s.pendants.find(p=>p.id==='festival lantern');
  spot(...pt([p.u,p.v]),p.r*k,orange,white);
  const tags=[[86,-45],[116,-46],[117,-22],[94,50],[132,48],[136,87],[131,19]];
  for(const [i,pos] of tags.entries()){
    const [x,y]=pt(pos);spot(x,y,17,ink,white);label(x,y+6,i+1,18,white,700,'middle');
  }
  label(...pt([2,-4]),'63',22,white,700);
  label(...pt([143,1]),'EAST',16,white,700);
  add('</g>');
  const X0=1546;
  label(X0,top+27,'THE WORKSHOP',20,red,700);
  const lines=(y,texts,size=20)=>texts.forEach((s,i)=>label(X0,y+30*i,s,size));
  lines(top+72,['At B6, climb 32 steps to see the','hoop bench. Three paper shades','hang by the entrance. A gantry','reaches out over the carriageway.']);
  label(X0,top+235,'REAR PLOTS',20,red,700);
  for(const [i,yard] of s.yards.entries()){
    const y=top+282+i*88;
    spot(X0+17,y-4,17,ink);
    label(X0+17,y+2,i+1,18,white,700,'middle');
    label(X0+52,y+2,yard.name,22,ink,700);
    label(X0+52,y+32,(yard.U-yard.u)+' × '+(yard.V-yard.v)+' m     /     '+(yard.U-yard.u)*(yard.V-yard.v)+' m²',19,sub);
  }
  label(X0,top+938,'READING THE PLAN',20,red,700);
  lines(top+989,['Red lines trace the seven added','return trips. The orange dot marks','the full-size hanging lantern.','Dark lines mark fences. Dashed','outlines show open sheds.','The pale band at right marks the','existing rail deck.']);
  label(X0,top+1256,'7,452 m²',34,ink,700);
  lines(top+1292,['Total yard footprints, including','the shared corner of the work apron.'],19);
  const y=1575;
  for(let i=0;i<5;i++)rect(left+i*k*10,y-15,k*10,12,i%2?'#a7bcb4':ink);
  for(const i of [0,10,20,30,40,50])label(left+i*k,y+22,i===50?'50 m':i,18,sub,500,'middle');
  label(478,y+4,'Local east to the right    /    Junction 63 at the left    /    Same scale along both axes',21,sub);
  add('</svg>');
  writeFileSync(file+'.svg',buf);
  execFileSync('rsvg-convert',[file+'.svg','-o',file+'.png']);
}
export function evidence({repo,study,survey},folder){
  const base=join(repo,'chunk/shots/city'),proof=join(base,'B6-edge');
  mkdirSync(proof,{recursive:true});
  for(const name of ['junction','terrace','trainWest','streetAir','workbench','railRoad'])
    copyFileSync(join(folder,name+'.png'),join(proof,name+'.png'));
  contact(study,join(base,'B5-edge'),folder,proof);
  map(study,survey,join(repo,'research/edge-blocks-b6'));
}
