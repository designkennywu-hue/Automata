// Articulated scale figures. Bones carry elliptical cross sections in local
// coordinates, with independent stride, heading, shoulders and accessories.
export function people(g){
 const {tri,quad,pick,R,rand}=g
 function pedestrian(x,z,yaw,sz=1){
  let c=Math.cos(yaw),s=Math.sin(yaw),h=R(.88,1.06)*sz
  const p=(u,y,v)=>[x+h*(c*u+s*v),.022+y*h,z+h*(c*v-s*u)]
  let coat=pick([0x204150,0x304656,0xb49265,0xa43f22,0x724337,0xe5d6be,0x405353,0xbd5a25,0x35313a,0x282430,0xe8cca8,0x724546,0x355676])
  let pants=pick([0x263142,0x152232,0x454149,0x635847,0x453633,0x151e24]),hair=pick([0x271a13,0x392a21,0x17151a,0x54453b,0xb68348]),skin=pick([0xa25836,0xecac7b,0x91502d,0xc78350])
  let stride=R(-.21,.21),bag=rand()<.29,long=rand()<.24,cap=rand()<.17
  function form(t,rows,N=7){
   let prev
   for(let [y,X,Z,w,d] of rows){
    let r=[]
    for(let i=0;i<N;i++){
     let a=i*Math.PI*2/N
     r.push(p(X+Math.sin(a)*w,y,Z+Math.cos(a)*d))
    }
    if(prev)for(let i=0;i<N;i++)quad(prev[i],prev[(i+1)%N],r[(i+1)%N],r[i],t)
    prev=r
   }
  }
  for(let k of [-1,1]){
   let X=k*.095,Z=k*stride
   form(pants,[[.068,X,Z,.057,.064],[.29,X,Z*.73,.068,.076],[.49,X,Z*.49+.055,.059,.078],[.87,k*.082,0,.088,.107]],6)
   form(0x221f1c,[[.002,X,Z+.04,.059,.129],[.059,X,Z+.05,.062,.123],[.12,X,Z,.049,.064]],6)
   form(coat,[[.86,k*.237,-Z,.05,.052],[1.099,k*.22,-Z*.47-.04,.056,.062],[1.344,k*.174,0,.07,.074],[1.403,k*.157,.016,.023,.046]],6)
   form(skin,[[.739,k*.235,-Z,.017,.02],[.8,k*.237,-Z,.033,.042],[.893,k*.237,-Z,.037,.04]],5)
  }
  form(coat,[[long?.55:.786,0,0,long?.23:.172,long?.182:.122],[.945,0,0,.155,.109],[1.25,0,.012,.185,.114],[1.36,0,.018,.202,.108],[1.438,0,.021,.083,.077]],9)
  form(skin,[[1.41,0,.021,.062,.059],[1.493,0,.026,.064,.069],[1.514,0,.047,.078,.094],[1.626,0,.041,.101,.116],[1.69,0,.022,.082,.09]],8)
  form(hair,[[1.591,0,-.023,.091,.082],[1.659,0,.026,.109,.124],[1.73,0,.024,.076,.09],[1.754,0,.021,0,0]],8)
  if(cap)form(pick([0xa27c45,pants,coat]),[[1.658,0,.054,.137,.168],[1.673,0,.044,.139,.17],[1.678,0,.025,.114,.127],[1.747,0,.025,.089,.092],[1.768,0,.025,0,0]])
  if(bag){
   form(pick([0x633e26,0x3d3e47,0x23232e]),[[.955,0,-.145,.107,.055],[1.039,0,-.164,.149,.088],[1.292,0,-.153,.142,.076],[1.342,0,-.14,.074,.022]],8)
   for(let k of [-1,1])quad(p(.08*k,1.15,-.229),p(.115*k,1.15,-.217),p(.115*k,1.414,-.05),p(.077*k,1.422,-.05),0xb89767)
  }
 }
 const occupied=[]
 function place(x,z,a,h){occupied.push([x,z]);pedestrian(x,z,a,h)}
 place(-1.13,17.82,.2);place(-.55,18.5,-.39);place(.05,17.24,.32)
 for(let i=0;i<270;i++){
  let x=R(-8.6,9.21),z=R(16.65,25.36)
  if(x<-4.02&&z<23.65||x< -6.65||Math.abs(x)<.48||Math.abs(z-19.7)<.73&&Math.abs(x)>3.5||z<19.1&&Math.abs(x)<1.7)continue
  if(occupied.some(([X,Z])=>(X-x)**2+(Z-z)**2<.46))continue
  if(g.solids.some(([l,y,f,r,h,b])=>y<1.69&&h>.31&&x>l-.3&&x<r+.3&&z>f-.3&&z<b+.3))continue
  place(x,z,rand()<.4?R(2,4):R(-1.28,1.28),rand()<.08?.73:1)
 }
 for(let i=0;i<31;i++)place(R(-9,14),R(27.3,29.1),R(-3,3))
}
