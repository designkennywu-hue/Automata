import {arcade} from './arcade.js'
import {facades} from './facade.js'
import {market} from './market.js'
import {kit,glow} from './geometry.js'
export function station(seed=86,detail=true){
const g=kit(seed),arch=facades(g)
const {orientCrown,tri,quad,block,box:B,bar,bush,palm,rand,R,pick,finish}=g
const brass=0xbf7935,dark=0x263544,slate=0x465261,cream=0xe0d3ac,black=0x151c27,copper=0x875638,lit=glow(0xffcf77)
const glass=[0x30506a,0x425665,0x213647,0x416578,0x2c4248]
// Drive all four elevations from a shared bay pitch. Upper terraces step back from the parcel.
function shell(name,x,z,w,d,y,h,mat,level=1){
 B(x,y,z,w,h,d,mat,name)
 if(!detail)return
 for(let side=0;side<4;side++){
  let along=side%2?d:w,sign=side<2?-1:1
  function bay(u,v,a,width,height,dep,t){
   if(side%2)B(x+sign*(w/2+a),y+v,z+u,dep,height,width,t)
   else B(x+u,y+v,z+sign*(d/2+a),width,height,dep,t)
  }
  let floors=Math.max(1,Math.round(h/(level===2?5:3.55))),fh=h/floors
  let count=Math.max(2,Math.round(along/(level===2?4:2.45))),bw=along/count
  for(let j=0;j<count;j++){
   let u=-along/2+(j+.5)*bw
   if(j%4===0||j===count-1)bay(u-bw*.43,0,.16,.26,h+.2,.45,pick([cream,slate,copper,mat]))
   for(let i=0;i<floors;i++){
    let panel=pick(glass)
    if(rand()<.024)panel=pick([glow(0xffbd70),glow(0xf9dd99),0x94aebb])
    let a=bw*.79,b=fh*.86,v=i*fh+fh*.07
    quadPanel(u,v,a,b,panel)
    function quadPanel(u,v,a,b,t){let p=(e,q)=>side%2?[x+sign*(w/2+.025),y+q,z+e]:[x+e,y+q,z+sign*(d/2+.025)]
     quad(p(u-a/2,v),p(u+a/2,v),p(u+a/2,v+b),p(u-a/2,v+b),t)}
    if(level===0&&side!==2){bay(u,v+.35,.08,a,.065,.13,brass);bay(u,v,.085,.082,b,.17,dark)}
   }
  }
  for(let i=0;i<floors;i+=level===2?3:1){
   bay(0,i*fh,.12,along+.12,.22,.32,slate)
   if(i%3===0){bay(0,i*fh+.24,.26,along+.51,.16,.57,mat);bay(0,i*fh+.41,.46,along+.31,.055,.09,brass)}
  }
  bay(0,h-.4,.2,along+.6,.36,.6,slate)
  if(level<2)for(let e of [-1,1])for(let i=0;i<3;i++)bay(e*(along/2-.18-i*.22),0,.42,.12,h+.45,.18,i===1?brass:dark)
 }
 if(level<2){
  for(let i=0;i<w/2;i++){let x1=x+R(-w*.4,w*.4);B(x1,y+h,z+R(-d*.36,d*.36),R(.5,2),R(.6,2.8),1.7,slate)}
 }
}
function terrace(x,z,w,y,plants=true){
 B(x,y,z,w,.45,2.45,slate,true);B(x,y+.26,z-1.16,w,.21,.22,brass)
 if(!detail)return
 B(x,y+.45,z-.7,w,.46,.81,dark)
 for(let i=-w/2+.6;i<w/2;i+=1.12){
  B(x+i,y+.4,z-1,.06,1.1,.06,cream)
  if(plants&&rand()<.83)bush(x+i,y+.86,z-.67,R(.54,1.23))
 }
 B(x,y+1.48,z-1,w,.064,.09,cream)
}
function bridge(l,r,z,h,width){
 const w=r-l,x=(l+r)/2
 for(let s of [-1,1])for(let k=0;k<22;k++){
  let v=Math.abs(k/11-1)
  block(l+w*(k+.5)/22,h-1.7-5.4*v**2.4,z+s*width/2,w/22,3+5.4*v**2.4,.21)
 }
 B(x,h-1.25,z,w,1.25,width,slate,'Concourse bridge')
 for(let s of [-1,1]){
  let f=z+s*width/2
  for(let i=0;i<=w;i+=.98)B(l+i,h,f,.09,1.3,.09,brass)
  for(let y of [h+.5,h+1.24,h-.3,h-1.06])B(x,y,f,w,.095,.16,y===h-.3?lit:copper)
  for(let i=0;i<22;i++){
   let point=j=>[l+w*j/22,h-1.44-5.4*Math.pow(Math.abs(j/11-1),2.4),f]
   bar(point(i),point(i+1),.43,dark)
   let [a,b]=point(i);B(a,b,f,.13,h-b,.14,slate)
  }
 }
 for(let j=1;j<12;j++){
  let xx=l+j*w/12
  B(xx,h-1.51,z,.21,.29,width+.53,dark)
  for(let s of [-1,1]){
   let f=z+s*(width/2+.17)
   bar([xx,h-.98,f],[xx+w/12,h-.22,f],.1,brass)
   bar([xx,h-.22,f],[xx+w/12,h-.98,f],.085,copper)
   B(xx,h-.59,f,.104,1.72,.115,dark)
   if(j%3===1)B(xx,h+1.14,f,.084,.19,.084,lit)
  }
 }
 for(let xx of [l+.32,r-.32])B(xx,h-8,z,.58,7,width,slate)
}
// Frame the central station with a far civic shaft and separate eastern light slot.
arch.crown()
if(detail)for(let [x,y,z,h,w] of [[-1,232,129,12,6],[13,224,126,14,5],[18,188,131,14,7],[21,154,125,10,6],[-8,191,124,10,4],[20,88,136,12,5]])g.tree(x,y,z,h,w)
orientCrown()
for(let [x,z,w,h] of [[-32,118,14,109],[42,151,16,166],[55,120,15,164],[-57,152,26,180],[-43,181,32,135],[61,188,25,202]]){
 arch.volume('Outer offices',x,z,-.25,w,22,0,h-7,4,'far')
 arch.volume('Office roof',x,z,-.25,w-3,16,h-7,7,4,'far')
}
arch.station()
terrace(-3.6,51.4,11,8)
terrace(22,54,10,9)
bridge(2.98,16,56,22,5);bridge(-15,-10,59,23,4)
bridge(3,16,76,7,4)
for(let s of [-1,1]){
 shell('Food arcade',s<0?-11.7:13.6,3,10,13,0,s===-1?31:36,s===-1?0x986b48:slate,0)
 shell('Service lane',s<0?-16:21,19,16,15,0,19,copper)
 shell('Upper workshops',s<0?-16:21,20,15,13,19,10,slate)
 for(let j=0;j<4;j++)shell('Market row',s*(34+j*8),18,7.8,17,0,10+j*2,slate)
 for(let j=0;j<3;j++)shell('Exchange',s*(38+j*10),51,9.8,26,0,19+j*6,dark)
 shell('South entry',s*16,-17,21,14,0,17,slate)
}
B(0,-.4,51,128,.4,222,0xa29c8c,true)
B(0,.002,32,128,.015,9,0x525866)
if(detail){
 B(-8.82,36.6,55.4,2.2,.43,2.4,slate,true)
 for(let data of [
  [-6.7,50,54.4,4,2.3],[-3.6,50,54.2,2.7,1.65],[-8.82,37,55.4,1.94,1.23],[-1.6,50,55.3,3,1.84],
  [-5.3,30,52.8,3.4,2.28],[-6.7,23.44,51.6,4.6,2.8],[-2.6,23.4,51.4,3.3,2.17],[.74,23.49,51.2,2.45,1.33],
  [18.1,43,57,4,2.3],[22,44.5,57.5,4.5,2.62],[25,44,59,3.6,1.6],
  [20.2,27.5,54.7,3.22,2.54],[23,15.5,54.2,3.3,2.13],[18,9.54,53.9,3,1.76],
  [-18.2,19.47,51.9,3.7,2.05],[-17.3,40,54,2.7,1.71],
  [-6.95,8.9,16.5,2.3,1.37],[-6.88,8.82,13.6,2.45,1.08],[-6.93,20.4,16,3.8,1.8],[-6.82,15.9,17,1.9,1.31],[11.84,14.36,21.4,3,1.58],
  [11.4,3.83,19,2.6,1.95],[12.1,25.24,17.4,2.8,1.32],
  [-10.85,0,45,5.3,2.38],[15.6,0,47,7.4,2.5],[27,0,43,6.7,4.5],[-17,0,43,8,3.5]
 ])g.tree(...data)
 for(let [x,y,z,n] of [[-8.4,23.65,49.72,28],[16.4,27.55,53.42,23],[-6.6,49.8,52.3,14],[16.9,15.6,52.62,19]]){
  for(let i=0;i<n;i++)g.vine(x+i*.31,y,z+R(-.08,.09),R(.38,2.65))
 }
 arcade(g,arch);market({g,arch,tri,quad,block,B,bar,bush,palm,rand,R,pick,brass,dark,slate,cream,black,copper,lit})
}
return finish()
}
