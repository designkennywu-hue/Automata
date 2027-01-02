// Cloth panels, fold-out tables and clip-on trading lights.
// https://www.timeout.com/hong-kong/shopping/apliu-street
import {box,quad,tube} from './under-base.js';
const {PI,hypot,sin,cos,abs,floor}=Math;
const canvas=[[.726,.598,.382],[.057,.242,.208],[.65,.239,.036],[.349,.048,.047]];
const bright=[.81,.655,.435],steel=[.151,.163,.166],lacquer=[.398,.067,.046];

export function tableShapes(mk){
  // Metal stool frames. The old seat and table heights are retained.
  mk('umbpole',F=>{
    tube(F,[[0,0,0],[0,2.874,0]],.03,6);
    box(F,-.45,.68,-.45,.45,.73,.45);
    box(F,-.053,0,-.053,.053,.698,.053);
    for(const q of [-1,1]){
      const x=q*.75;
      box(F,x-.155,.38,-.155,x+.155,.43,.155);
      for(const dx of [-1,1])for(const dz of [-1,1])
        tube(F,[[x+.133*dx,0,.133*dz],[x+.098*dx,.392,.098*dz]],.021,4);
      box(F,-.364,0,q*.225-.036,.364,.032,q*.225+.036);
    }
    box(F,-.046,.008,-.271,.046,.051,.271);
  });
  // Three tailored forms share one pole diameter. Each roof and edge
  // treatment is one continuous strip at the valance seam.
  for(const [id,n,r,lip] of [[0,8,1.412,2.258],[1,4,1.595,2.397],[2,10,.358,1.222]]){
    const rim=(i,w,y)=>[r*w*sin(PI*2*i/n),y,r*w*cos(PI*2*i/n)];
    const lerp=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t);
    for(const trim of [false,true])mk('market'+id+(trim?'Trim':''),F=>{
      for(let i=0;i<n;i++){
        const a=rim(i,1,lip),b=rim(i+1,1,lip),p=rim(i,.045,2.851),q=rim(i+1,.045,2.851);
        const norm=rim(i+.5,1,id===2?.07:1.65);
        const panel=(F,A,B,X,Y,normal)=>{
          quad(F,[A,B,Y,X],normal);
          quad(F,[A,B,Y,X],normal.map(v=>-v));
        };
        if(trim){
          tube(F,[p,a],.012,4);
          if(id===2)continue;
          const edge=lerp(a,b,.5);
          tube(F,[edge,lerp(edge,[0,2.011,0],1)],.011,4);
        }
        if((i%2===1)===trim)panel(F,p,q,a,b,norm);
        if(id===2)continue;
        const down=(t,h)=>lerp(a,b,t).map((u,j)=>j===1?u-h:u);
        for(let k=0;k<4;k++){
          const t=k/4,T=(k+1)/4,hem=s=>.166-.035*cos(PI*4*s);
          panel(F,down(t,trim?hem(t):0),down(T,trim?hem(T):0),
            down(t,hem(t)+(trim?.029:0)),down(T,hem(T)+(trim?.029:0)),[norm[0],0,norm[2]]);
        }
      }
      if(trim){
        tube(F,[[0,2.816,0],[0,2.946,0]],.072,7);
        if(id===2)tube(F,[[0,1.953,0],[0,2.045,0]],.213,10);
      }
    });
  }
  // A caddy and two bowls are kept within the 900 mm table.
  mk('marketCondiments',F=>{
    box(F,-.169,.731,-.341,.148,.786,-.182);
    for(const x of [-.099,.006,.086])tube(F,[[x,.779,-.254],[x,.879,-.254],[x,.92,-.254]],t=>t===1?.019:.035,6);
    for(const x of [-.271,.271]){
      tube(F,[[x,.731,.116],[x,.809,.116],[x,.835,.116]],t=>.056+.059*t,9);
      for(let j=0;j<2;j++)tube(F,[[x-.122,.842,.069+j*.02],[x+.135,.842,.104+j*.02]],.006,4);
    }
  });
  mk('marketTray',F=>{
    for(const x of [-.271,.271]){
      box(F,x-.159,.729,-.083,x+.159,.737,.32);
      tube(F,[[x,.799,.116],[x,.82,.116]],.097,10);
      tube(F,[[x,.731,-.239],[x,.769,-.239],[x,.831,-.239]],.044,7);
    }
    box(F,-.075,.733,.259,.078,.817,.371);
  });
  mk('marketLight',F=>{
    for(const s of [-1,1])box(F,-.312,2.273,s*.336-.031,.312,2.317,s*.336+.031);
  });
}

export function courtTables(C,G,centre,cellAt){
  const tables=[];
  return (u,v,a,tint,roofSeed,poleSeed)=>{
    // Use the original two instance seeds, so later parcels and crowds
    // still consume the same random sequence. Keep the central aisle open.
    const safe=(x,z)=>abs(x-centre[0])>=6&&hypot(x-centre[0],z-centre[1])<22.87
      &&cellAt(x,z)===1&&tables.every(t=>hypot(x-t.x,z-t.z)>3.261);
    let x=u,z=v;
    if(!safe(x,z)){
      find:for(let j=0;j<10;j++)for(let k=0;k<12;k++){
        const t=PI*k/6+a,r=.6+j*.56;
        if(safe(u+r*cos(t),v+r*sin(t))){
          x=u+r*cos(t);z=v+r*sin(t);break find;
        }
      }
      if(!safe(x,z))return;
    }
    const id=[1,0,0,2,0,1,0,0,1,0,2][tables.length%11];
    const colour=canvas[(floor(a*9)+tables.length)%canvas.length];
    const rot=id===1?PI*.25+a*.057:a;
    const put=(mesh,c,seed,near,mat='plain')=>C.P('cx'+mesh,x,G,z,1,1,1,mat,c,{rot,seed,near});
    put('market'+id,id===2?tint:colour,roofSeed,480);
    put('market'+id+'Trim',id===2?steel:colour===canvas[0]?lacquer:bright,.36,480);
    // The paved strip belongs to the default occupied parcel. Support the
    // feet on a shallow plinth so they also meet asphalt elsewhere.
    put('umbpole',steel,poleSeed,480);
    if(id!==2){
      if(tables.length%3!==1||id===0){
        put('marketCondiments',bright,.56,57);
        put('marketTray',tables.length%2?steel:lacquer,.13,57);
      }
      put('marketLight',[1,.658,.297],2.21,115,'glow');
    }
    tables.push({x,z});
    return {x,z,rot};
  };
}
