import {skyline} from './skyline.js'
import {street} from './street.js'
import {people} from './people.js'
import {glow} from './geometry.js'
export function market({g,arch,tri,quad,block,B,bar,bush,palm,rand,R,pick,brass,dark,slate,cream,black,copper,lit}){
 // Tiled light boxes. Pixel artwork stays on the building as the viewer moves.
 function panel(x,y,z,w,h,theme){
  B(x,y-.2,z,w+.4,h+.4,.38,black,true)
  for(let s of [-1,1])B(x+s*(w/2+.14),y,z-.25,.14,h,.27,brass)
  for(let j=0;j<Math.ceil(h*4);j++){
   let row=R(-.13,.13)
   for(let i=0;i<Math.ceil(w*4);i++){
    let u=i/Math.ceil(w*4),v=j/Math.ceil(h*4)
    rand()
    if(u>.73+row||v<.09)rand()
    if(v>.12&&v<.28&&i%4<3)rand()
   }
  }
  let n=Math.ceil(w*9),m=Math.ceil(h*9)
  for(let s of [-1,1]){
   let X=x+s*w*.46
   for(let u of [.07,.85])B(X,y+h*u,z+1.92,.14,.17,3.95,dark)
   B(x+s*(w*.5+.06),y,z-.36,.031,h,.061,glow(theme?0xffbc5f:0x3697ee))
  }
  // Single continuous poster field with a sun disc, curving tidal lines and
  // floating islands. The tiny LED grid is generated in panel coordinates.
  for(let j=0;j<m;j++){
   let v=j/m,phase=.22*Math.sin(v*15)+.013*Math.sin(j*13)
   for(let i=0;i<n;i++){
    let u=i/n,q=Math.sin(i*33.24+j*4.33),wave=v+.13*Math.sin(6*u+v*4)+q*.009
    let r=Math.hypot(u-.42,(v-.56)*h/w)
    let hue=theme===0?[48,23,101]:theme===1?[226,68,46]:[28,54,116]
    let mix=(b,t)=>hue=hue.map((a,k)=>a+(b[k]-a)*Math.min(1,Math.max(0,t)))
    mix(theme===1?[255,197,86]:[214,38,169],v+.6*Math.sin(wave*10)**4)
    mix([55,196,225],(u+.19*phase+v*.34-.8)*4)
    mix([249,173,216],(1-r*2)*1.7)
    if(r<.284||Math.abs(r-.32)<.008)mix([255,229,179],.88+q*.12)
    if(wave<.41&&wave>.16)mix([47,17,92],Math.sin(wave*71+u*5)*.56+.48)
    if(v<.128)mix([19,35,80],.82)
    if(v<.094&&v>.056&&u<.57&&(i%4===0||j%3!==0))mix([73,215,234],.95)
    if(Math.abs(wave-.61)<.006||Math.abs(wave-.63)<.005)mix([255,245,211],.88)
    let t=hue.reduce((acc,val)=>acc*256+Math.min(255,Math.max(0,Math.floor(val*(j%3===1?.75:.94)+7*q))),0)
    let a=x-w/2+w*u,b=y+h*v,f=z-.21
    quad([a,b,f],[a+w/n,b,f],[a+w/n,b+h/m,f],[a,b+h/m,f],glow(t))
   }
  }
 }
 panel(-1.03,12.85,49.95,5.25,9.75,0)
 panel(-.55,32,52.9,2.95,5.4,1);panel(-.55,38,52.9,2.95,4.3,1)
 panel(14.9,23,53.25,1.35,3.6,1);panel(19,30,57,2,4,0);panel(22,33,57,2,3,2)
 panel(-15.4,32,51.52,2.5,5,1)
 for(let [x,y,z,w] of [[-3,23,51.25,11],[-4.7,29.5,53,8.7],[21,27,55,13],[-18,19,52,8.4],[20,15,54,10],[-4,49.4,54,9]]){
  B(x,y,z,w,.47,3,dark,true)
  for(let k=-w/2;k<w/2;k+=1.6)bush(x+k,y+.5,z-1,R(.85,1.9))
 }
 // Arcade frontage with paired pipes, projecting marquees, and balcony gardens.
 const glyph={P:'7557444',O:'7555557',R:'6557655',T:'7222222',E:'7447447',A:'2557555',S:'7447117',N:'5577755',M:'5777555',K:'5564655',I:'7222227'}
 function sign(x,y,z,w,label,color){
  B(x,y,z,w,.85,.32,copper,true);B(x,y+.07,z-.18,w-.13,.71,.08,black)
  for(let u of [-1,1]){
   B(x,y+.42+u*.39,z-.245,w+.083,.052,.08,brass)
   B(x+u*w*.49,y,z-.264,.058,.85,.048,cream)
   if(z===15.9||z===15.87)bar([x+u*w*.43,y+.8,z+.055],[-6.46,y+1.2,z+.81],.1,slate)
   if(z===48.8||z===53.1)B(x+u*w*.44,y+.41,z+1.85,.18,.16,3.7,slate)
  }
  let p=Math.min(.071,w/(label.length*4+2))
  for(let [j,ch] of [...label].entries())for(let a=0;a<7;a++)for(let b=0;b<3;b++)
   if(glyph[ch]?.[a]&(4>>b))B(x+(4*j+b-label.length*2+1)*p,y+.4+(3-a)*p,z-.24,p*.94,p,.046,color)
 }
 for(let s of [-1,1]){
  let x=s<0?-8:14
  for(let j=0;j<9;j++){
   let z=11.8+j*1.7
   B(x-s*.32,0,z,.32,18,.12,j%2?brass:copper)
   B(x-s*.25,.1,z,.2,3,1.5,black)
   if(s>0||z<13.6)B(x-s*.5,2.61,z,.14,.15,1.45,lit)
   for(let i=0;i<8;i++)B(x-s*.49,3.4+i*1.8,z,.3,.11,1.1,pick([slate,copper,brass,cream]))
  }
  for(let y of (s<0?[3.2,5.1,8.6,15.6,20.2,26]:[3.5,14.2,25])){
   let X=y>19?x+s*.5:x
   B(X-s*.82,y,18.8,1.84,.21,14.6,copper,true)
   for(let t of [.1,.38,.74])B(X-s*1.72,y+t,18.8,.12,.09,14.6,t===.1?cream:brass)
   for(let z=12;z<26;z+=.85){
    let e=X-s*1.68
    B(e,y-.13,z,.13,.16,.67,pick([brass,copper,cream]))
    B(e+s*.86,y-.148,z,1.58,.12,.102,slate)
    B(e+s*.11,y-.156,z,.064,.093,.55,rand()<.25?lit:dark)
    if(y>5&&z%2<.9)bar([e,y-.1,z],[X,y-1.21,z],.105,brass)
    B(X-s*1.7,y,z,.056,.84,.056,dark)
    if(y>8&&rand()<.62)bush(X-s*1.6,y+.56,z,R(.5,1.16))
   }
  }
 }
 for(let [x,z,y,w,h] of [[-6.8,12,16,1,5],[-6.94,15,16,2.6,4],[-6.87,19.5,9,.9,5.4],[-6.54,20,3.5,1.37,.61]]){
  B(x,y,z,w+.25,h+.25,.52,brass,true);B(x,y+.12,z-.29,w,h,.065,glow(0xffdf9b))
  for(let j of [-1,1]){
   B(x+j*w*.49,y,z-.36,.064,h,.11,cream)
   B(x+j*w*.55,y-.1,z-.36,.039,h+.36,.11,dark)
  }
  for(let i=.3;i<h-.2;i+=.19)B(x,y+i,z-.35,w*R(.1,.44),.05,.04,pick([lit,lit,glow(0xe7c672)]))
 }
 sign(-5.37,6.12,15.9,2.64,'PORT',lit);sign(-5.22,4.01,15.87,2.98,'MARKET',glow(0xf8ac86))
 sign(-3,4,48.8,6,'STATION',lit);sign(20,4,53.1,5,'TRAM',lit)
 for(let i=0;i<5;i++){
  let x=-8+i*2.4
  B(x,0,52.25,2.22,3.7,.45,black);B(x,3.35,51.9,2.24,.14,.36,lit)
  for(let q of [-1,1])B(x+q*.98,0,51.91,.12,3.5,.6,brass)
 }
 for(let p of [[-3.75,17,5.08],[-3.05,24,4.75],[6.4,21.6,4.21],[7.63,23.88,4.8],[6.8,11,8],[-9,42,7],[13,43,8]])palm(...p)
 street(g,arch,sign)
 for(let t of [3.86,4.98,5.65,7.16]){
  B(-5.89,t,16.44,3.3,.16,1.5,copper,true)
  for(let j=0;j<8;j++)B(-7.25+j*.38,t-.12,15.71,.27,.105,.12,j%3?brass:lit)
  B(-5.89,t+.08,15.67,3.42,.041,.1,cream)
 }
 B(-5.73,5.2,15.84,2.79,.45,.28,black)
 for(let j=0;j<7;j++)B(-6.94+j*.38,5.28,15.69,.28,.276,.08,[lit,slate,glow(0x308994),lit,dark,brass,cream][j])
 for(let [x,z,w,h] of [[-3.7,52,12,49],[22.8,55.2,12,44],[-8,11.15,11,25]]){
  for(let i=0;i<24;i++){
   let X=x+R(-.5,.5)*w
   if(x===-8&&X>-7.1||x===-3.7&&(X>-2.5||X< -7)||x===22.8&&(X<23.5||X>26))continue
   let y=R(1,h*.65),H=R(1,h-y);for(let k=0;k<=3;k++)B(X,y+H*k/3,z+1.65,.062,.105,3.3,dark)
   H=Math.min(h-y,H);B(X,y,z,.077,H,.15,pick([black,slate,copper,brass]))
   for(let j=0;j<H;j+=.82)B(X,y+j,z-.06,.134,.082,.17,brass)
  }
  for(let j=0;j<100;j++){
   let X=x+R(-.5,.5)*w,y=R(1,h)
   if(x===-8&&X>-7.1||x===-3.7&&(X>-2.5||X< -7)||x===22.8&&(X<23.5||X>26))continue
   B(X,y,z-.14,R(.09,.91),R(.034,.123),.17,pick([brass,slate,lit,black,cream]))
  }
 }
 for(let x of [-5.8,-4.7,-3.6,3.56,4.2,5.1])for(let z of [16,22]){
  B(x,0,z,.089,1.06,.089,black,true)
  B(x,.88,z,.106,.085,.106,lit)
 }
 people(g)
 for(let x of [-4,0,18,22,26]){
  B(x,0,94,3.9,5.9,5,slate,true)
  B(x,5.78,91,4,.5,1,brass)
  for(let i=-1;i<=1;i++){
   B(x+i,0,91.4,.82,4,.3,dark)
   B(x+i,3.6,91,.65,.22,.11,lit)
   bush(x+i,6.35,91.6,.8)
  }
 }
 skyline(g,arch)
 for(let [y,z,a] of [[19,28,3],[9,40,2],[14,45,4],[29,44,4]]){
  let pt=i=>[i,y+a*i*i/196,z+.3*i]
  for(let j=-14;j<14;j++)bar(pt(j),pt(j+1),.028,dark)
 }
}
