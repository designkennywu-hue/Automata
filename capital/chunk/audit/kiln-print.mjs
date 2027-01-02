// Installed once on the existing private page. The atlas gets three
// extra rows immediately before any directory, leaving the office and
// dwelling instruments and all 32 original shop signs unchanged.
export function kilnPrint(w,bank,base){
 const D=w.data,a=-3.0591533752787794,c=Math.cos(a),s=Math.sin(a);
 const start=w.interiors.some(f=>f.type==='office'&&f.volume)?2048:
   w.interiors.some(f=>f.type==='home')?1536:1024;
 if(start<1536)throw Error('No reserved instrument band');
 const entry=i=>D.subarray(i*12,i*12+12),cell=start/16;
 const brown=[.223,.061,.022],night=[.021,.052,.095],cream=[.68,.55,.354],green=[.023,.124,.096];
 const panels=w.rook={start,aspect:[],records:[],hits:0};
 const include=(id,tile,tint,turn=false,shorten=false)=>{
  const d=entry(id),b=d.slice();
  if(turn&&(b[7]!==8195||b[4]>.025))throw Error('Poster '+id);
  if(!turn&&b[7]!==71)throw Error('Mark '+id);
  const rotated=id===105574||id===105576||id===105578;
  // The B31 metal backing and the lettering for three slim headers
  // described the same physical rectangle in different local axes.
  const contact=w.solids.filter(q=>q[0]==='box'&&Math.abs(q[1]-b[0])<.001&&
    Math.abs(q[2]-b[1])<.001&&Math.abs(q[3]-b[2])<.001&&Math.abs(q[6]-b[5])<.001&&
    Math.abs(q[5]-(rotated?b[6]:b[4]))<.001&&Math.abs(q[7]-(rotated?b[4]:b[6]))<.001);
  if(contact.length!==(id===26804?0:1))throw Error('Backing '+id+' '+contact.length);
  if(turn){d[3]-=Math.PI/2;d[4]=b[6];d[6]=b[4]}
  if(shorten){
   const offset=36.48-((b[0]-196.959)*c-(b[2]-6805.432)*s);
   d[0]+=offset*c;d[2]-=offset*s;d[4]=b[5]*5/1.1;
   if(36.48+d[4]*.5>=38.51-.34)throw Error('Sign crosses flue');
  }
  d.set([71,...tint,cell+tile],7);
  if(d[4]<=d[6])throw Error('Incorrect print orientation');
  if(contact.length){
   const q=contact[0];
   for(let j=0;j<7;j++)q[j+1]=d[j];
   q[8]='shopSign';
  }
  const ratio=d[4]/d[5];
  if(panels.aspect[tile]&&Math.abs(panels.aspect[tile]-ratio)>.002)throw Error('Compressed type');
  panels.aspect[tile]=ratio;panels.records.push(id);
 };
 for(let j=0;j<5;j++){
  const body=[105566,105568,105573,105575,105577][j];
  include(body,j,[brown,cream,green,night,brown][j],j<2);
  include(body+1,5+j,[night,brown,brown,green,night][j],j<2);
 }
 include(26804,10,[.025,.072,.134]);
 include(14868,10,[.022,.107,.114],false,true);
 include(14869,11,brown);
 if(panels.aspect.length!==12||panels.records.length!==13)throw Error('Shop print count');
 // The room fitting stays beneath its suspended bar. Aim down at the
 // stock. A broad falloff admits indirect-looking light on the back wall.
 const f=entry(103546),x=.18,v=.34,h=1.34,n=Math.hypot(x,v,h);
 bank.set([f[0]+x*c,12.31,f[2]-x*s,7.85,56,39.76,24.08,5.8,(x*c+v*s)/n,-h/n,(v*c-x*s)/n,-.96],12*(base+4));
 // Keep the final head at the end of the old lens. Spread the reach
 // along the street and limit the intensity immediately below the post.
 const length=Math.hypot(3.3,2.15,8.1);
 bank.set([52,2600,2008,1452,720,(3.3*c+2.15*s)/length,-8.1/length,(2.15*c-3.3*s)/length,.355],12*(base+2)+3);
}

export function rookLettering(ctx,world,height){
 const plan=world?.rook;
 if(!plan)return;
 const {start,aspect}=plan;
 if(start+192+(world.interiors.some(f=>f.tenants?.length)?256:0)!==height)throw Error('Atlas height');
 function panel(i){
  const w=64*aspect[i],x=i%4*256,y=start+Math.floor(i/4)*64;
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,256,64);ctx.clip();
  ctx.fillStyle='#000';ctx.fillRect(0,0,256,64);
  ctx.scale(256/w,1);
  const mid=w/2;
  const rect=(x,y,b,h,ink='#fff')=>{ctx.fillStyle=ink;ctx.fillRect(x,y,b,h)};
  const oval=(x,y,a,b,rot=0,ink='#fff')=>{
   ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(x,y,a,b,rot,0,Math.PI*2);ctx.fill();
  };
  const poly=(p,ink='#fff')=>{
   ctx.fillStyle=ink;ctx.beginPath();p.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
  };
  const label=(str,y,size,serif=false,limit=w-9)=>{
   ctx.font='bold '+size+'px '+(serif?'Georgia,serif':'Helvetica,Arial,sans-serif');
   const width=ctx.measureText(str).width;
   if(width>limit)ctx.font='bold '+size*limit/width+'px '+(serif?'Georgia,serif':'Helvetica,Arial,sans-serif');
   ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,mid,y);
  };
  if(i<5){
   rect(4,3,w-8,1);rect(4,60,w-8,1);
   if(i===0){ // A scored loaf with a high ear
    oval(mid,20,24,10,-.2);
    for(const x of [-11,-3,5,13])oval(mid+x,17-x*.19,1.6,6,.57,'#000');
    rect(mid-26,32,52,1.5);
   }else if(i===1){ // Two stalks of rye
    for(const k of [-1,1]){
     rect(mid+k*9,10,1,22);
     for(let j=0;j<3;j++)for(let a of [-1,1])oval(mid+k*9+a*3,14+j*5,1.6,4,a*.75);
     oval(mid+k*9,9,1.6,3);
    }
   }else if(i===2){ // Potters' wheel and a footed bowl
    poly([[mid-22,13],[mid+22,13],[mid+13,25],[mid+6,28],[mid-6,28],[mid-13,25]]);
    oval(mid,13,22,5);oval(mid,13,19,3,0,'#000');rect(mid-6,28,12,2);rect(mid-21,32,42,1);
   }else if(i===3){ // Glaze test tiles with different dips
    for(let a=-1;a<=1;a++){
     const X=mid+a*15;
     rect(X-6,8,12,23);oval(X,11,1.35,1.35,0,'#000');
     rect(X-6,16+a*3,12,2,'#000');rect(X-6,22+a*3,12,1,'#000');
    }
   }else{ // A bottle and two handled cups
    oval(mid,22,9,11);rect(mid-3,8,6,14);rect(mid-4,7,8,3);
    for(let a of [-1,1]){
     oval(mid+a*23,24,4,4);oval(mid+a*23,24,2,2,0,'#000');rect(mid+a*17-5,19,10,13);
    }
   }
   label(['COUNTRY','MILL RYE','THROW','OXIDES','BOTTLES'][i],41,10,true);
   label(['DAILY  07.00','STONE GROUND','SAT  10 AM','TEST TILE  06','HAND MADE'][i],53,6.1);
  }else if(i<10){
   const t=['WILLOW   /   SOURDOUGH','BAKERY   /   DARK LOAF','ROOK CLAY   /   WORKSHOP','GLAZE   /   SEA GREEN','STUDIO   /   NEW WORK'];
   label(t[i-5],33,31,i<7,w-42);
  }else if(i===10){
   label('ROOK CLAY',33,40,true,w-27);
   rect(13,7,w-26,1.5);rect(13,56,w-26,1.5);
  }else{
   label('POTTERY     /     WORKSHOP',33,32,false,w-38);
  }
  ctx.restore();
 }
 for(let i=0;i<12;i++)panel(i);
}
