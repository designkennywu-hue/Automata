// Thirteen merchants around the sound hall. Fronts follow the surveyed
// tapered walls and retain the original seats and clear approach centres.
import {facade} from './campus-arcade-forms.mjs';
const glyph={
 A:'25755',B:'65656',C:'34443',D:'65556',E:'74747',F:'74744',G:'34553',H:'55755',
 I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'57555',O:'75557',P:'65644',
 Q:'75571',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247'
};
export function title(b,word,centre,d,y,size,mirror=false,col='rice'){
  const span=4*word.length-1;
  for(let i=0;i<word.length;i++)for(let j=0;j<5;j++){
    const bits=Number(glyph[word[i]][4-j]);
    if(word[i]==='N'){
      const offset=i*4;
      for(const v of [0,2.46,...(j>0&&j<4?[.54+.69*(3-j)]:[])]){
        const x=centre+((mirror?span-offset-v-.54:offset+v)-span*.5)*size;
        b(x,x+.54*size,d-.034,d,y+j*size,y+(j+1)*size,col,'letter');
      }
      continue;
    }
    for(let k=0;k<3;k++){
      if(!(bits&(4>>k)))continue;
      let l=k;
      while(l<2&&(bits&(4>>(l+1))))l++;
      const lo=4*i+k,hi=4*i+l+1;
      const x=centre+((mirror?span-hi:lo)-span*.5)*size;
      b(x,x+(hi-lo)*size,d-.034,d,y+j*size,y+(j+1)*size,col,'letter');k=l;
    }
  }
}
const list=[
 ['REED','wind repair','jade','pipes'],['KEY','key cutting','red','keys'],['BOW','string maker','blue','strings'],
 ['MISO','soup counter','brick','jars'],['RICE','rice cakes','tin','trays'],
 ['SPIN','vinyl exchange','red','sleeves'],['CUE','stylus bench','blue','needle'],
 ['ECHO','headphone booth','red','speaker'],['MIX','mixer repair','jade','desk'],['CORD','cable station','ink','coils'],
 ['TYPE','type foundry','blue','sorts'],['SCORE','sheet music','tin','folio'],['INK','print counter','brick','press']
];
function stock(box,id,mid,d,y,accent){
  const put=(l,r,a,b,h,H,t)=>box(mid+l,mid+r,d+a,d+b,y+h,y+H,t,id);
  if(id==='pipes'||id==='strings'){
    for(let i=0;i<7;i++){
      const a=-.61+.18*i,r=id==='pipes'?.082:.025;
      put(a,a+r,.04,.16,0,.34+i*.074,id==='pipes'?'bronze':'rice');
      put(a-.022,a+r+.022,.023,.177,.34+i*.074,.405+i*.074,'ink');
    }
  }else if(id==='jars'||id==='trays'){
    for(let i=0;i<4;i++){
      const x=-.54+.36*i,h=id==='jars'?.295+i*.049:.115;
      put(x-.142,x+.142,0,.31,0,h,i%2?'rice':accent);
      put(x-.157,x+.157,-.015,.325,h,h+.051,'oak');
      put(x-.075,x+.075,.095,.215,h+.051,h+.089,'ink');
    }
  }else if(id==='sleeves'||id==='folio'){
    put(-.69,.69,-.11,.36,0,.128,'ink');
    for(let i=0;i<11;i++){
      const x=-.64+.12*i;
      put(x,x+.074,-.02,.28,.128,.49+(i%3)*.065,['rice',accent,'jade','bronze'][i%4]);
    }
  }else if(id==='desk'||id==='keys'||id==='sorts'){
    put(-.65,.65,-.07,.36,0,.146,'tin');
    for(let i=0;i<(id==='keys'?7:11);i++){
      const x=-.612+i*(id==='keys'?.174:.113);
      put(x,x+.091,-.04,.26,.146,.203+(id==='sorts'?i%2*.062:0),i%3?'rice':accent);
    }
  }else if(id==='speaker'||id==='coils'){
    for(const x of [-.37,.37]){
      put(x-.294,x+.294,.02,.35,0,.739,'ink');
      put(x-.237,x+.237,-.004,.02,.047,.506,accent);
      put(x-.09,x+.09,-.021,-.004,.188,.364,'bronze');
      put(x-.164,x+.164,-.014,.02,.57,.636,'rice');
    }
  }else{
    put(-.59,.59,.03,.34,0,.127,'tin');
    put(.24,.47,.068,.301,.127,.63,accent);
    put(-.32,.49,.058,.32,.63,.74,'ink');
    put(-.287,-.149,.136,.249,.372,.63,'bronze');
  }
}
function blade(b,s,h,color,kind){
  const x=s;
  // Two shoes transfer load into a retained pier. A narrow luminous spine
  // separates each trade mark from its dark enamel rim.
  const bottom=h+.14,top=h+1.27;
  for(const y of [bottom+.12,top-.15])b(x-.055,x+.055,-.28,0,y,y+.069,'ink','arm');
  b(x-.101,x+.101,-1.35,-.28,bottom,top,color,'hanging blade');
  b(x-.105,x+.105,-1.4,-1.35,bottom,top,'lamp','lit edge');
  for(let i=0;i<3;i++){
    const z=-1.188+i*.263,H=bottom+.428+.157*((i+kind)%3);
    b(x-.139,x-.101,z,z+.132,bottom+.196,H,'rice','trade');
    b(x+.101,x+.139,z,z+.132,bottom+.196,H,'rice','trade');
  }
}
function screen(b,x,z,y,w,h,count,accent){
  b(x,x+w,z-.16,z,y,y+h,'ink','recess');
  for(const Y of [y-.092,y+h])b(x-.094,x+w+.094,z-.268,z,Y,Y+.092,accent,'sill');
  for(let i=0;i<=count;i++){
    const a=x+i*(w-.068)/count;
    b(a,a+.068,z-.256,z-.16,y,y+h,'tin','slat');
  }
}
export function fronts(K,site){
  let num=0;const bays=[];
  for(const [i,q] of site.buildings.entries()){
    const p=q.p,flip=i<3,e=facade(flip?[p[1],p[0],p[3],p[2]]:p);
    const width=[.49,.46,.51,.49,.46][i]*e.width,H=[3.85,3.50,3.18,4.08,3.75][i]-.36;
    const n=[3,2,2,3,3][i],span=e.length/n;
    for(let k=0;k<n;k++){
      const [word,trade,color,item]=list[num],b=K.station('10 '+word,e);
      const a=span*(k+.11),c=span*(k+.90),w=c-a,T=(a+c)/2;
      const west=k%2===0,mid=T+(west?1:-1)*.262*w;
      const l=mid-1.105,r=mid+1.105;
      const dir=flip?'west':'east';
      bays.push({word,trade,dir,mid:e.at(mid,width-1),height:H,door:e.at(T,0),width:w});
      // A working wall, fluted service counter, open threshold and a
      // ceiling raceway. The sky can still be seen between the two halls.
      const height=.87+.043*(num%3);
      b(l,r,width-.88,width-.087,0,height,color,'case');
      b(l-.098,r+.098,width-1.01,width-.087,height,height+.09,'oak','top');
      b(l+.09,r-.09,width-.92,width-.88,.073,.199,'ink','kick');
      for(let j=0;j<6+num%3;j++){
        const x=l+.132+j*.248;
        b(x,x+.059,width-.918,width-.88,.214,height-.075,num%2?'oak':'bronze','batten');
      }
      stock(b,item,mid,width-.65,height+.09,color);
      b(l-.097,r+.097,width-.087,width,0,H-.15,'slate','shop back');
      const s=west?l-.28:r+.18;
      b(s,s+.098,width-.104,width,0,H,'oak','upright');
      b(T-1.08,T+1.08,width-.77,width-.237,H-.153,H,'ink','tray');
      b(T-.96,T+.96,width-.657,width-.35,H-.187,H-.153,'lamp','lamp');
      b(l-.083,r+.083,width-.278,width-.087,2.03,2.126,'oak','rack');
      for(let j=0;j<3+(num%4);j++){
        const x=l+.125+j*.29;
        b(x,x+.18,width-.241,width-.097,2.126,2.29+.066*((num+j)%3),j%2?color:'rice','stock');
      }
      // A timber bench cap and a reed absorber on the existing music
      // stand. The case and the seat have contrasting working surfaces.
      const u0=west?a+.09*w:c-.34*w,u1=u0+.22*w;
      const edge=.134*e.width,back=width-.057*e.width;
      for(let j=0;j<5;j++){
        const z=edge+(back-edge)*j/5;
        b(u0+.031,u1-.031,z+.014,z+(back-edge)/5-.012,.54,.601,'oak','seat plank');
      }
      b(u0+.037,u1-.037,back-.084,back,.638,1.42,'ink','absorber');
      for(let j=0;j<6;j++){
        const x=u0+.124+j*(u1-u0-.184)/6;
        b(x,x+.086,back-.115,back-.084,.693,1.354,'oak','felt rib');
      }
      // A shallow pegboard above the seat and a run of narrow ceiling
      // baffles leave a pause along the centre of each cabin.
      b(u0,u1,width-.091,width,1.82,2.51,color,'pegboard');
      for(let j=0;j<3;j++){
        const x=u0+.155+j*(u1-u0-.27)/3;
        b(x,x+.196,width-.143,width-.091,1.93,2.14+.075*((j+num)%3),'rice','schedule');
      }
      const first=a+.38;
      for(let j=0;j<4;j++){
        const x=first+j*.282;
        b(x,x+.13,.413,width-1.28,H-.126,H,'oak','ceiling');
      }
      // Recessed brass pulls and two drains of light on the jambs.
      for(const x of [a,c-.146])
        b(x+.033,x+.112,-.124,-.084,.58,1.83,'bronze','pull');
      // Each opening has a load-bearing pair of jambs. The cabinet and
      // trial seat occupy opposite returns. Keep the centre completely open.
      for(const [u,v] of [[a,a+.146],[c-.146,c]]){
        b(u,v,.018,.306,0,H,'oak','jamb');
        b(u,v,-.143,.018,0,.306,'slate','foot');
        b(u,v,-.084,.018,.306,H-.57,color,'lining');
      }
      const step=west?.08:.29,x=a+step*w,spanX=Math.min(4.2,w*.595);
      const reach=.56+.146*(num%4);
      b(x,x+spanX,-reach,0,H-.064,H+.108,color,'hood');
      b(x-.045,x+spanX+.045,-reach-.077,-reach,H-.16,H+.129,'bronze','lip');
      for(const u of [x+.193,x+spanX-.31])b(u,u+.103,-reach+.055,0,H+.108,H+.244,'tin','bracket');
      const pitch=Math.min(.088,(spanX-.36)/(word.length*4)),high=H+.278;
      b(x+.04,x+spanX-.04,-.229,0,high,high+.63,'ink','board');
      title(b,word,x+spanX*.5,-.229,high+.09,pitch,flip,num%3===0?'lamp':'rice');
      // Place a shielded, down-facing source inside this bay and a second
      // under the projecting hood on the closest entrances.
      b(mid-.423,mid+.423,width-.903,width-.545,H-.127,H,'tin','bar');
      b(mid-.39,mid+.39,width-.881,width-.58,H-.158,H-.127,'lamp','bar lamp');
      b(x+.194,x+spanX-.194,-reach+.075,-.15,H-.106,H-.064,'lamp','hood strip');
      b.lamp(mid,width-.80,H-.194,5.5,9.7,num%4===1);
      b.lamp(x+spanX*.5,-reach+.09,H-.137,6.62,10.55,num%3===1);
      if(num===0||num===2||num===4||num===5||num===7||num===8||num===11){
        blade(b,a-.33,Math.min(H+.29,3.94),color,num);
      }
      if(num%3!==2){
        const T=span*k+.29;
        b(T,T+.126,-.08,0,.198,H-.39,'tin','downpipe');
        b(T-.077,T+.203,-.163,0,0,.198,'slate','shoe');
        b(T-.045,T+.168,-.136,0,H-.39,H-.082,'ink','head');
      }
      num++;
    }
    // Sun screens sit clear of the roof tie, never across a doorway.
    for(let j=0;j<n;j++){
      const x=span*(j+.13),w=span*(j%2?.41:.63),y=i===2?7.64:8.11;
      screen(K.station('10 '+q.label,e),x,0,y,w,i===2?1.36:2.23,j%2?5:9,i%2?'oak':'stone');
    }
    const cap=K.station('10 '+q.label,e);
    cap(.115,e.length-.115,-.29,0,q.h-.39,q.h-.18,'tin','coping');
    if(i===0||i===3){
      const edge=facade([p[0],p[3],p[2],p[1]]),wall=K.station('10 '+q.label+' end',edge);
      screen(wall,.54,0,1.23,2.57,1.66,8,'bronze');
      screen(wall,3.75,0,6.01,2.67,3.41,6,'stone');
      wall(.28,edge.length-.31,-.55,0,4.07,4.31,i?'red':'jade','rain ledge');
      wall(.24,edge.length-.26,-.65,0,4.31,4.42,'ink','flashing');
      wall(.49,2.89,-.15,0,7.03,9.18,i?'ink':'brick','screen wall');
      for(let j=0;j<5;j++)wall(.61,2.78,-.21,-.15,7.21+j*.414,7.28+j*.414,'rice','louvers');
    }
  }
  return bays;
}

export function skylight(K,roof){
  const p=roof.p,frame=facade([p[0],p[3],p[2],p[1]]),W=frame.length,D=frame.width;
  const b=K.station('10 arcade',frame);
  // The existing cross frames carry the light tracks, including their
  // undersides and two hanging shoes at each end.
  b(.041,W-.041,-.24,0,5.337,7.041,'ink','north fascia');
  b(.019,W-.019,-.47,0,7.041,7.213,'tin','drip');
  b(.112,W-.112,-.339,-.24,5.423,5.516,'bronze','reveal');
  title(b,'SOUND',W/2,-.24,5.711,.196,true,'lamp');
  for(const side of [0,1])for(let i=0;i<4;i++){
    const s=.361+i*.422;
    const x=side?W-s-.13:s,z=side?i:3-i;
    b(x,x+.13,-.327,-.24,5.78,6.08+z*.219,'jade','reeds');
  }
  for(let i=0;i<6;i++){
    const a=D*i/6;
    b(.17,W-.17,a+.248,a+.503,5.037,5.3,'tin','cross rail');
    for(const x of [1.47,W*.5-.72,W-2.92]){
      b(x,x+1.44,a+.168,a+.595,4.94,5.037,'bronze','track');
      b(x+.088,x+1.347,a+.251,a+.499,4.87,4.94,'lamp','track lamp');
    }
    b.lamp(W*.5,a+.365,4.81,9.2,16.3,i%2===1);
  }
}
