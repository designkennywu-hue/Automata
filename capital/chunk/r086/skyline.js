import {glow} from './geometry.js'
// Receding gallery tiers in the opening behind the station. Leave the pedestrian
// axis and the underpass clear up to the far concourse.
export function skyline(g,arch){
 const {box:B,bar,quad,tri,bush,tree}=g
 const ink=0x1b2938,steel=0x405468,rim=0xa89672,amber=glow(0xec9f4b)
 for(let [x,z,w,d,h] of [[1,83,9,11,14],[19,88,9,14,22],[21,106,13,13,38],[9,117,11,10,12],[25,147,12,18,35]]){
  arch.volume('Far concourse',x,z,.16,w,d,0,h,2,'pod')
  for(let i=-2;i<=2;i++)bush(x+i*1.52,h,z-d*.35,.82)
 }
 for(let [z,y,l,r] of [[85,10,4,16],[88,12.4,4,16],[105,16,5,19],[111,18,6,18]]){
  B((l+r)/2,y,z,r-l,.58,2.4,steel,true)
  for(let a of [.2,.8,1.22])B((l+r)/2,y+a,z-1.2,r-l,.066,.11,a===.2?rim:ink)
  for(let x=l;x<=r;x+=.78){
   B(x,y,z-1.2,.052,1.2,.052,steel)
   if(x<l+3||x>r-3)bar([x,y,z],[x<l+3?l:r,y-2,z],.13,steel)
  }
 }
 for(let [x,z,y,w] of [[3.8,78,0,7],[14,83,0,10],[16,60,12,5],[3.7,83,14,4.6]])tree(x,y,z,w,w*.46)
 // Glazed ribs run down the cantilever and return around the lift core.
 for(let i=0;i<11;i++){
  let X=8+i*1.45,Z=113+i*1.08
  bar([X,106-i*.48,Z],[X,45+i*.98,Z],.53,i%3===1?rim:steel)
  bar([X,45+i*.98,Z],[X-6,32+i*.85,Z+7],.52,steel)
  bar([X,32+i*.85,Z+7],[X,45+i*.98,Z],.21,ink)
  for(let j=0;j<6;j++)B(X,61+j*6.4,Z-.22,.98,.21,.65,rim)
 }
 // Maintenance skiffs. Build the hull from transverse tapered rings.
 for(let [x,y,z,w] of [[-6.05,40,22,1.58],[16.5,63,35,4.88],[17,30,34,1.87],[.72,33,49,1.85],[9.8,30,58,1.19]]){
  let p=(a,b,c)=>[x+w*(a-.21*c),y+w*(b-.091*a),z+w*(c+.21*a)]
  for(let side of [-1,0,1]){
   let prev
   for(let [X,R] of [[-.49,.01],[-.41,.074],[-.29,.105],[.18,.103],[.35,.082],[.41,.05],[.414,0]]){
    let ring=[]
    for(let j=0;j<10;j++){
     let angle=j*Math.PI/5
     ring.push(p(X*(side?.7:1)+side*.08,(side?.67:1)*R*Math.sin(angle),side*.158+R*.96*Math.cos(angle)))
    }
    if(prev)for(let j=0;j<10;j++)quad(prev[j],ring[j],ring[(j+1)%10],prev[(j+1)%10],j<4?steel:j===5?rim:ink)
    prev=ring
   }
   for(let i=-3;i<=2;i++)bar(p(i*.083,.019,side*.157-.092),p(i*.083+.048,.018,side*.157-.092),w*.019,i===1?amber:rim)
  }
  for(let j of [-1,1]){
   bar(p(.14*j,-.061,0),p(.24*j,-.176,0),w*.022,steel)
   bar(p(.24*j,-.176,0),p(.29*j,-.176,0),w*.036,amber)
   bar(p(.19*j,.031,-.19),p(.28*j,.026,.19),w*.071,steel)
  }
  bar(p(-.18,.081,0),p(.19,.081,0),w*.058,rim)
 }
}
