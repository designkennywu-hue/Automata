// Ground-level audience occupies 24 by 32 tiles, each 28 m across.
// Cross aisles meet the gaps between the ministry columns.
const front=-332, rear=564, half=336;
const lateral=[-179.5,-39.5,100.5,240.5,380.5,520.5];
const corridors=[[0,7],[-168,3.5],[168,3.5]];
export function inAisle(x,y,z){
  if(y!==0 || z<front || z>rear+1 || Math.abs(x)>half+1)return false;
  // Leave shoulder room at the edges without arranging people in ranks.
  const margin=.45+.32*(1+Math.sin(.7*x+.49*z));
  return corridors.some(([u,r])=>Math.abs(x-u)<r+margin)||
    lateral.some(v=>Math.abs(v-z)<4+margin);
}

export function assembly(box,light,wall){
  // Fixed seeds keep the rest of the city's random stream intact.
  const stone=[.29,.295,.285],sideStone=[.222,.226,.220],metal=[.043,.049,.054],lamp=[1,.72,.43];
  const part=(x,y,z,w,h,d,m,c,seed=.31)=>box(x,y,z,w,h,d,m,c,{seed});
  const lip=wall.z+wall.d/2+62;
  for(const side of [-1,1]){
    // Recess the line of lamps under coping stones. Keep the central stair open.
    for(let i=0;i<8;i++){
      const x=side*(73+26*i);
      part(x,15.4,lip+.33,25.75,1.23,.84,'plain',metal);
      part(x,16.63,lip+.42,25.78,.36,1.05,'stone',stone);
      part(x,16.07,lip+.79,24.6,.31,.12,'glow',lamp,1.12);
      part(x,4.97,lip+19.1,25.6,.16,.32,'plain',metal);
      if(i%2===0)light(x,14,lip+4,28,lamp,185,{soft:12});
    }
    for(const x of [62,267]){
      part(x*side,5,lip+.5,2.8,12,1.6,'stone',stone);
      part(x*side,6,lip+1.34,.4,9,.12,'glow',lamp,1.4);
    }
    light(side*12,22,lip+5,32,lamp,660,{soft:15});
  }
  // Flush jointed stone bands with inset wayfinding lights. No barriers.
  for(const [x,r] of corridors){
    part(x,-.06,(front+rear)/2,2*r,.075,rear-front,'paving',x===0?stone:sideStone);
    for(const q of [-1,1])for(let z=front+12;z<rear;z+=28)
      part(x+q*(r-.4),.018,z,.23,.018,2.8,'glow',lamp,.52);
  }
  for(const z of lateral){
    part(0,-.055,z,2*half+40,.085,8,'paving',sideStone);
    for(const q of [-1,1])for(let x=14;x<half;x+=28)
      part(q*x,.032,z,2.8,.015,.23,'glow',lamp,.38);
  }
}
