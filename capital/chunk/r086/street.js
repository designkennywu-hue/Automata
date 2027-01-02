import {glow} from './geometry.js'
export function street(g,arch,sign){
 const {box:B,block,tri,quad,bar,pick,R,rand}=g
 const oak=0x925327,slate=0x36424a,dark=0x23202a,cream=0xe3d1ac,brass=0xca8337,lit=glow(0xffc068)
 // Turned surfaces for planters, fruit, lights and cloth. Each section is a real ring.
 function lathe(x,y,z,rings,col,n=8){
  let prev
  for(let [Y,r,s=r,u=0,v=0] of rings){
   let ring=[]
   for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n
    ring.push([x+u+r*Math.cos(a),y+Y,z+v+s*Math.sin(a)])
   }
   if(prev)for(let j=0;j<n;j++)quad(prev[j],ring[j],ring[(j+1)%n],prev[(j+1)%n],col)
   prev=ring
  }
 }
 function orb(x,y,z,r,t,n=6){lathe(x,y,z,[[-r,0],[0,r],[r,0]],t,n)}
 function stall(x,z,w,kind){
  const h=R(1.98,2.17),f=z-.58
  B(x,0,z,w*.81,.9,1,0x492d25,true)
  B(x,.827,z,w*.91,.102,1.18,oak)
  for(let j=0;j<14;j++){
   let a=x+w*.057*(j-6.5)
   B(a,.08,z-.511,w*.053,.74,.044,pick([0x80401b,0x63341b,0x965326,0x754320]))
  }
  for(let y of [.12,.77,.93])B(x,y,f,w*.89,.044,.054,y===.93?brass:slate)
  for(let s of [-1,1]){
   let X=x+s*w*.39
   B(X,0,z-.23,.054,h,.054,slate)
   bar([X,h-.39,z-.23],[X-s*.4,h+.056,z-.23],.041,brass)
   B(X,0,f,.082,.86,.066,dark)
   B(X,.65,f-.04,.04,.09,.045,lit)
  }
  // Sloping fabric gores with a dropped scalloped valance and metal ribs.
  let fabric=pick([0xe18d16,0xeab03b,0xd58222,0xf2b234,0xdc7011,0x418995])
  let a=w*.523,b=1.07
  for(let i=0;i<24;i++){
   let pt=(j,k,Y)=>[x+a*k*Math.cos(j*Math.PI/12),Y,z+b*k*Math.sin(j*Math.PI/12)]
   let l=pt(i,1,h),r=pt(i+1,1,h),t=pt(i,.42,h+.19),u=pt(i+1,.42,h+.19)
   let color=i%6<2?0xffd169:fabric
   tri([x,h+.33,z],u,t,color);quad(t,u,r,l,color)
   quad(l,r,pt(i+1,1,h-.094),pt(i,1,h-.094),color)
   tri(pt(i,1,h-.094),pt(i+1,1,h-.094),pt(i+.5,1,h-.144),color)
   if(i%3===0)bar([x,h+.31,z],l,.019,cream)
  }
  block(x,h-.1,z,w,.43,1.93)
  bar([x-a*.81,h-.152,z-.46],[x+a*.81,h-.152,z-.46],.027,dark)
  for(let j=-3;j<=3;j++){
   let X=x+j*w*.114,Y=h-R(.21,.34)
   B(X,Y,z-.46,.018,h-Y-.146,.02,slate)
   orb(X,Y,z-.46,j%2===0?.044:.071,lit)
  }
  for(let j=0;j<4;j++){
   let X=x+w*(j-1.5)*.182,t=pick([0xd33e1a,0xf49016,0xc9aa31,0x8eac39,0x642039,0x5e8024])
   B(X,.932,z,w*.17,.08,.71,dark)
   for(let s of [-1,1])B(X+s*w*.08,.937,z,.03,.21,.72,brass)
   B(X,.96,z-.35,w*.167,.12,.043,oak)
   B(X,1.02,z-.386,.158,.092,.018,cream)
   if(kind===1){
    for(let k=-1;k<=1;k++)lathe(X+k*.121,1,z,[[0,.054],[.2,.05],[.27,.024],[.32,.024],[.329,0]],pick([0x27433b,oak,0x88501e,slate]))
   }else{
    for(let k=-1;k<=1;k++)for(let n=-1;n<=1;n++)
     orb(X+k*.131,1.076+(1-Math.abs(k))*.067,z+n*.153,.084,t,5)
   }
  }
  if(kind!==2){
   let X=x+w*.32
   B(X,.94,f+.28,.057,.75,.07,slate)
   B(X,1.25,f+.23,.31,.45,.06,kind===1?0x863e20:slate)
   for(let j=0;j<5;j++)B(X,1.33+j*.073,f+.193,R(.09,.26),.022,.016,cream)
  }
 }
 for(let x of [-14,-10,-6,-2,2,6,10,14])stall(x,26,3.35,pick([0,1,2]))
 for(let x of [-4.87,5.02,8.22])stall(x,19.7,2.47,0)
 for(let x of [-12,-8,-4,0,15,19,23])stall(x,40,3.2,1)
 // A compact kiosk with steam hood, recessed glazing and a long bronze canopy.
 for(let [x,z,w] of [[-6.98,21.89,3.76],[10.65,23.54,4.64]]){
  let f=z-1.43
  B(x,0,z,w,2.82,2.6,0x682f19,true)
  for(let s of [-1,1]){
   let X=x+s*(w*.5+.018)
   B(X,.89,z,.058,1.48,2.16,dark)
   for(let j=0;j<7;j++){
    B(X+s*.054,.86,z-.95+j*.31,.047,1.53,.048,brass)
    B(X+s*.048,1.73,z-.83+j*.31,.042,.36,.184,j%2===0?lit:slate)
   }
   for(let y of [.19,.76,.95,1.72,2.17,2.41,2.57])B(X+s*.08,y,z,.084,.063,2.6,brass)
   B(X+s*.123,2.32,z,.19,.048,2.54,lit)
  }
  B(x,.62,f,w-.22,1.94,.32,dark)
  for(let i=0;i<5;i++){
   let X=x+(i-2)*w*.186
   B(X,.76,f-.174,w*.173,1.38,.062,i===3?0x925028:0x302323)
   for(let j=0;j<3;j++){
    B(X,.96+j*.411,f-.24,w*.17,.049,.149,brass)
    for(let k=-1;k<=1;k++)B(X+.171*k,1+j*.411,f-.253,.114,R(.083,.28),.096,pick([cream,oak,brass,slate]))
   }
  }
  B(x,0,f-.41,w-.34,.88,.59,oak,true);B(x,.86,f-.41,w-.24,.1,.82,brass)
  B(x,2.39,f-.39,w+.127,.212,.88,slate,true)
  B(x,2.31,f-.67,w-.14,.078,.12,lit)
  for(let s of [-1,1]){
   B(x+s*(w*.5-.117),0,f-.42,.18,2.4,.17,brass,true)
   B(x+s*(w*.5-.117),.22,f-.52,.058,2.17,.05,cream)
  }
  for(let k=-3;k<=3;k++){
   let X=x+k*w*.126
   lathe(X,1.93,f-.55,[[0,.065],[.09,.137],[.28,.11],[.37,.055]],k%2===0?glow(0xf24a13):lit,9)
   B(X,2.29,f-.55,.067,.14,.068,slate)
  }
  sign(x+(x<0?.65:0),2.43,f-.51,w*.79,x<0?'TEA':'EAST',lit)
  for(let j=0;j<4;j++)B(x,3.34+.074*j,f+.41,w+.57-j*.167,.071,2.5-j*.13,j===1?cream:slate,true)
 }
 // Paving courses, expansion joints, inset drains and cast access plates.
 for(let j=0;j<24;j++){
  let z=j*1.12+.554
  for(let i=-8;i<9;i++){
   let x=i*1.57+(j%2)*.785
   let tone=pick([0xb1a694,0xb9aa99,0xa99c8b,0xb7a89b,0xab9f91])
   quad([x-.78,.009,z-.555],[x-.78,.009,z+.555],[x+.78,.009,z+.555],[x+.78,.009,z-.555],tone)
  }
 }
 for(let s of [-1,1]){
  let x=s*3.26
  B(x,.012,15,.203,.011,23,slate)
  for(let j=0;j<220;j++)B(x,.024,j*.104+3.58,.186,.008,.042,0x867e70)
  for(let j=0;j<4;j++){
   let z=16+j*2.8
   lathe(x+s*.49,.016,z,[[0,.323],[.011,.317],[.011,0]],slate,22)
   for(let k=-3;k<=3;k++)B(x+s*.49,.03,z+k*.071,.52-.04*Math.abs(k),.011,.021,0x81766a)
  }
 }
}
