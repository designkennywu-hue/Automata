// Foliage is made of branching stems, leaf sprays and individual hanging shoots.
// A separate seed keeps stalls, cladding and people fixed when density changes.
export function planting(tri,quad,bar,block,seed){
 let random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const R=(a,b)=>a+(b-a)*random(),pick=a=>a[Math.floor(random()*a.length)]
 const bark=0x544438,PI=Math.PI
 const shade=[0x16291e,0x24351d,0x203529,0x302d18,0x314027]
 const leaves=[0x466027,0x566727,0x384f24,0x687828,0x4a6822,0x768335]
 const sun=[0x869b2e,0x84962a,0x779133,0x879c42,0x939f32,0x899d29]
 // Elliptic twig clouds with a dark, porous core. Skyward edges catch direct light.
 function spray(x,y,z,w,h,count,tone){
  for(let i=0;i<count;i++){
   let a=i*2.39996,b=R(-.93,1),r=Math.sqrt(1-b*b)*R(.57,1.03),c=Math.cos(a),s=Math.sin(a)
   let X=x+w*r*c,Y=y+h*b,Z=z+w*r*s,L=w*R(.21,.52),A=a+R(-1.3,1.3)
   let u=Math.cos(A),v=Math.sin(A),t=R(.05,.62)*L
   let m=Y+t*.22,side=L*R(.23,.46),e=Y+t
   let hue=b+c*.39+tone+R(-.54,.47)
   const col=pick(hue<-.27?shade:hue<.53?leaves:sun)
   tri([X-L*u*.43-v*side,m,Z-L*v*.43+u*side],[X+u*L,e,Z+v*L],[X-L*u*.43+v*side,m,Z-L*v*.43-u*side],col)
   if(i%3===0){
    let size=L*.62
    tri([X-v*size,Y+t,Z+u*size],[X+u*size,Y-size,Z+v*size],[X+v*size,Y,Z-u*size],pick(hue<0?shade:leaves))
   }
  }
 }
 function vine(x,y,z,l){
  let a=R(0,6),p=[x,y,z]
  for(let d=0;d<l;d+=.135){
   let q=[x+.097*Math.sin(d*4+a),y-d,z+.063*Math.cos(d*3)]
   let w=.16*(1-.68*d/l),r=R(.6,1.4)*w
   for(let s of [-1,1]){
    tri([p[0],p[1]+.04,p[2]],[q[0]+s*r,q[1]-.12,q[2]-.073],[q[0]-s*.065,q[1]-.051,q[2]+.036],pick(random()<.3?shade:leaves))
   }
   p=q
  }
 }
 function bush(x,y,z,w=1){
  let detail=z<30?1.4:z>90?.43:1
  let n=Math.ceil(detail*10)
  for(let j=0;j<n;j++){
   let a=2.4*j,q=w*R(.22,.85),X=x+q*Math.cos(a),Y=y+w*R(.12,.64),Z=z+q*Math.sin(a)*.76
   spray(X,Y,Z,w*R(.32,.61),w*R(.23,.52),Math.floor(46*detail),R(-.34,.25))
   if(j%3===0&&detail>.5)vine(X,y+.22*w,Z-.31*w,w*R(.46,1.55))
  }
 }
 function tree(x,y,z,h,w){
  let lean=R(-.28,.28)*w,top=[x+lean,y+h*.84,z]
  bar([x,y,z],top,.056*h,bark)
  for(let j=0;j<10;j++){
   let a=j*2.4,q=(1-j*.073)*w,P=[x+lean*j*.072,y+h*(.23+j*.053),z]
   let mid=[x+lean+q*Math.cos(a)*.65,P[1]+.11*h,z+q*Math.sin(a)*.6]
   bar(P,mid,.031*h,bark)
   for(let k=0;k<3;k++){
    let A=a+R(-.77,.77),X=x+lean+Math.cos(A)*q,Y=y+h*(.56+j*.043+R(-.06,.07)),Z=z+Math.sin(A)*q*.79
    bar(mid,[X,Y,Z],.011*h,bark)
    spray(X,Y,Z,w*R(.26,.52),w*R(.16,.35),z>90?66:114,j*.055-.43)
    if(random()<.13)vine(X,Y,Z,R(.24,1.3))
   }
  }
 }
 function palm(x,z,h){
  let lean=x<0?.12*h:-.047*h
  let trunk=t=>[x+lean*t*t,h*t,z+.17*t]
  let [X,Y,Z]=trunk(1)
  for(let j=0;j<54;j++){
   let a=trunk(j/54),b=trunk((j+1)/54)
   let r=.094+.065*Math.pow(1-j/54,5)+.03*Math.pow(j/54,8)
   for(let i=0;i<7;i++){
    let p=(k,t,s)=>[t[0]+Math.cos(k*PI*2/7)*s,t[1],t[2]+Math.sin(k*PI*2/7)*s]
    quad(p(i,a,r),p(i,b,r+.014),p(i+1,b,r+.014),p(i+1,a,r),pick([0x5c3a24,0x78644a,0x826042,0x493428]))
   }
   if(j%6===0)block(a[0],a[1],a[2],.24,h/9,.25)
  }
  for(let j=0;j<40;j++){
   let a=j*2.4,L=R(1.06,1.64)*(j>32?.74:1),up=.11+j*.038,dx=Math.cos(a),dz=Math.sin(a),drop=R(.55,.93)
   let tone=j<8?shade:j<23?leaves:sun
   function pt(t,s=0,k=0){return [X+L*t*dx-dz*s,Y+L*(up*t-drop*t*t)-Math.abs(s)*k,Z+L*t*dz+dx*s]}
   for(let k=0;k<8;k++){
    let t=k/8
    quad(pt(t,-.013),pt(t+.125,-.009),pt(t+.125,.009),pt(t,.013),pick(tone))
   }
   for(let k=0;k<29;k++){
    let u=k/30,width=R(.16,.25)*Math.sin((u+.035)*PI)**.58
    for(let side of [-1,1]){
     let t=width*side,A=R(.42,1.06),f=R(.089,.174)
     quad(pt(u),pt(u+.038),pt(u+f+.013,t,A),pt(u+f,t,A+.26),pick(tone))
    }
   }
  }
 }
 return {bush,palm,tree,vine}
}
