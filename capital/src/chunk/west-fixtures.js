// Small repeated gallery profiles. All dimensions here are unit bounds.
// Like the stock meshes, caps hidden against a support are omitted.
import {lay,MESH} from '../meshes.js';
export function galleryProfiles(){
  if(MESH.inFolio)return;
  const quads=[];
  function face(a,b,c,d){
    const [x,y,z]=b.map((p,i)=>p-a[i]),[u,v,w]=c.map((p,i)=>p-a[i]);
    const n=[y*w-z*v,z*u-x*w,x*v-y*u],length=Math.hypot(...n);
    quads.push({P:[a,b,c,d],N:Array(4).fill(n.map(p=>p/length))});
  }
  function prism(outline){
    const back=outline.map(([x,y])=>[x,y,-.5]),front=outline.map(([x,y])=>[x,y,.5]);
    face(...front);face(...[...back].reverse());
    for(let i=1;i<4;i++){
      const j=(i+1)%4;
      face(front[i],back[i],back[j],front[j]);
    }
  }
  // 25 mm book on a 90 mm rack. The centre of the top is set back 65 mm.
  prism([[.22,0],[.5,0],[-.22,1],[-.5,1]]);
  lay('inFolio',quads.splice(0));
  prism([[-.5,0],[-.34,0],[.5,1],[.34,1]]);
  lay('inSawLeg',quads.splice(0));
  // Cast bisque fronts for a display base. Three vessels form one unit.
  // Only the exposed semicircle is modelled. The flat back meets the core.
  for(let i=0;i<3;i++){
    const arc=(k,r,y)=>[r*Math.sin(k*Math.PI/8)-.5,(i+y)/3,r*.5*Math.cos(k*Math.PI/8)];
    for(let k=0;k<8;k++){
      for(const [r,h,R,H] of [[.6,0,.97,.84],[.97,.84,1,.99],[1,.99,.6,1]]){
        face(arc(k,r,h),arc(k+1,r,h),arc(k+1,R,H),arc(k,R,H));
      }
    }
  }
  lay('inBisque',quads);
}
