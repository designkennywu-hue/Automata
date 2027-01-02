import {lay,MESH} from '../meshes.js';

// Singapore precedents, interpreted at the scale of the existing wings.
// Tapered fins part around planted transfer floors, as on CapitaSpring.
// https://www.capitaland.com/sg/en/lease/commercial-space-listing/capitaspring.html
// Shallow setbacks, dark glazing and contrasting deep gallery edges at
// Parkroyal on Pickering. https://buy.line.me/u/article/144936
const silver=[.539,.548,.53], concrete=[.385,.376,.339], frame=[.07,.082,.086],
      olive=[.093,.169,.04], bronze=[.338,.209,.108], amber=[.97,.63,.32];

// Front elevation in metres, with the stone face at depth zero. Each return
// is tied to its host volume, not to the broader tower's footprint.
function elevation(put,part,X,Y,Z,turn){
  const [,x,,z,a,w,,d]=part,rot=a+turn,c=Math.cos(rot),s=Math.sin(rot);
  const offset=Math.abs(turn)===Math.PI?d/2:w/2;
  let state=5017;
  return (u,y,span,h,back,front,col,mat='plain',mesh='box',near='')=>{
    const v=offset+(back+front)/2;
    const seed=mat==='glow'?1.21:(state=state*16807%2147483647)/2147483647;
    put(mesh,X+x+u*c+v*s,Y+y,Z+z+v*c-u*s,span,h,front-back,mat,col,{rot,near,seed});
  };
}

// A bundle of three aluminium extrusions at each side of a 22 m bay.
// The two inner blades fan towards the spine over and below the garden.
// Build one continuous skin so there are no seams across the curves.
function fins(id,start,end,decks){
  if(MESH[id])return;
  const faces=[];
  function face(a,b,c,d){
    const u=b.map((x,i)=>x-a[i]),v=d.map((x,i)=>x-a[i]);
    const n=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-v[(i+1)%3]*u[(i+2)%3]);
    const l=Math.hypot(...n);
    faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(x=>x/l))});
  }
  const levels=[[start,0]];
  for(const deck of decks){
    for(const [y,t] of [[-18,0],[-12,.16],[-5,.64],[1,.96],[6,1],[11,.96],[17,.64],[24,.16],[30,0]])
      levels.push([deck+y,t]);
  }
  levels.push([end,0]);
  for(const bay of [-22,0,22])for(const sign of [-1,1])for(let k=0;k<3;k++){
    let prev;
    for(const [y,blend] of levels){
      const q=bay+sign*(2.23+k*3.62+blend*(5.05-2.53*k));
      const b=(.39+.085*k)/68,cy=(y-start)/(end-start),r=q/68;
      const tip=.5-k*.104,back=-.5;
      const row=[[r-b,cy,tip],[r+b,cy,tip],[r+b,cy,back],[r-b,cy,back]];
      if(prev){
        for(const j of [0,1,3])face(prev[j],prev[(j+1)%4],row[(j+1)%4],row[j]);
      }else face(...row.slice().reverse());
      prev=row;
    }
    face(...prev);
  }
  lay(id,faces);
}

function gardens(P,low,high,decks,id){
  const rise=high-low;
  P(0,low,69.6,rise,-.24,.53,[.071,.121,.137],'office');
  P(0,low+.45,73,rise-.9,-.165,.19,frame);
  for(const sign of [-1,1]){
    P(sign*35.53,low-.79,2.25,rise+1.58,-.21,3.73,concrete,'raw');
    P(sign*33.95,low+.1,.99,rise-.2,.23,4.27,silver);
    P(sign*11,low+.6,.89,rise-1.2,.31,3.74,frame);
  }
  fins(id,low+.12,high-.12,decks);
  P(0,low+.12,68,rise-.24,-.06,3.34,silver,'plain',id);
  for(const y of [low,high]){
    P(0,y-.82,71.8,1.64,-.22,4.63,frame);
    P(0,y-.58,72.3,.95,4.44,4.89,silver);
  }

  for(const [j,y] of decks.entries()){
    // Three distinct garden pockets share a transfer slab. The thick outer
    // edge carries the planting troughs above an amber-lit shadow reveal.
    P(0,y-1.79,71.42,2.14,-.18,8.42,frame);
    P(0,y-1.48,71.82,1.68,8.2,8.88,concrete,'raw');
    P(0,y-2.48,66,.72,-.08,7.04,bronze);
    P(0,y+11.9,71.33,1.11,-.14,7.64,frame);
    P(0,y+12.13,71.61,.75,7.4,7.92,silver);
    for(const sign of [-1,1]){
      P(sign*35.19,y+.21,.84,11.9,2.88,8.19,silver);
      P(sign*11,y+.19,.68,11.92,3.26,7.21,bronze);
      P(sign*34.98,y+.27,.38,1.17,3.45,8.33,frame);
    }
    P(0,y+.24,70.29,1.33,6.2,8.37,concrete,'raw');
    for(const [i,bay] of [-22,0,22].entries()){
      P(bay,y-2.32,14.7,.33,6.87,7.18,amber,'glow','box',2200);
      P(bay,y+.22,14.1,1.49,5.27,8.26,frame);
      const tall=(i+2*j)%3;
      for(let k=0;k<3;k++){
        const h=k===tall?7.5+j*.47:3+(i+k*2)%4;
        const middle=6.35+.25*(k%2);
        P(bay+4.4*(k-1),y+1.49,5.55,h,middle-2.3,middle+2.3,
          k===tall?[.045,.109,.047]:olive,'leaf','leaf',2600);
      }
      P(bay,y+1.24,20.3,.98,6.42,8.68,[.071,.131,.041],'leaf','box',2600);
      P(bay,y+11.49,15,.52,.15,6.83,bronze);
      P(bay,y+11.56,13.38,.23,6.71,6.99,amber,'glow','box',1900);
    }
  }
}

function galleries(P,span,low,floors,phase){
  const pitch=4.12,high=low+pitch*floors;
  P(0,low,span,high-low,-.2,.61,[.105,.149,.155],'ribbon');
  for(const side of [-1,1]){
    P(side*(span/2-.14),low-.27,1.36,high-low+.54,-.13,2.92,concrete,'raw');
    P(side*(span/2-1.6),low+.3,.49,high-low-.6,.24,3.41,bronze);
  }
  // Service spine and bronze sun baffles. A deeper access gallery switches
  // sides at each transfer, leaving the adjacent glazing unshaded.
  const spine=phase*span*.096;
  P(spine,low+.16,2.66,high-low-.32,.22,2.72,frame,'ribs');
  P(spine+.42,low+.19,.6,high-low-.38,.42,3.19,bronze);
  // Set the secondary mullions behind the projecting gallery guards.
  for(const sign of [-1,1]){
    const length=span/2-sign*spine;
    const count=Math.ceil(length/4.8);
    for(let j=1;j<count;j++)
      P(spine+sign*length*j/count,low+.083,.21,high-low-.166,.296,.824,frame,'plain','box',1550);
  }
  for(let j=1;j<floors;j+=2)
    P(0,low+j*pitch-.15,span-1.62,.343,.362,.924,frame,'plain','box',1550);
  for(let i=0;i<=floors;i+=2){
    const y=low+i*pitch;
    if(i%10===0||i===floors){
      const half=i%20?1:-1,sign=half*phase;
      const left=sign<0?-span/2+.56:spine-.39,right=sign<0?spine+.39:span/2-.56;
      const width=right-left,x=(left+right)/2;
      P(0,y-.68,span+.93,1.11,-.19,3.62,frame);
      P(0,y-.32,span+1.18,.54,3.49,3.93,bronze);
      if(i===floors)continue;
      P(x,y-.77,width,.94,.09,5.92,concrete,'raw');
      P(x,y+.09,width-.33,1.19,5.46,5.86,frame);
      P(x,y+1.22,width+.18,.22,5.37,6.02,bronze);
      for(const end of [-1,1]){
        P(x+end*(width/2-.27),y+.12,.42,1.21,2.58,5.76,bronze);
        P(x+end*(width/2-1.61),y-.41,.52,8.92,2.14,5.33,bronze);
      }
      P(x,y+7.81,width+.27,.72,.13,5.63,frame);
      P(x,y+7.92,width-.13,.4,5.46,5.84,bronze);
      P(x,y+7.48,width*.59,.41,.24,4.73,concrete);
      P(x,y+7.55,width*.46,.22,4.66,4.91,amber,'glow','box',1750);
    }else{
      P(0,y-.16,span-.54,.63,.31,3.46,bronze);
      P(0,y-.46,span-.82,.36,.15,2.32,frame);
    }
  }
}

export function towerReturns(put,parts,X,Y,Z){
  // Wing 307 and wing 410 are the corridor-facing returns seen from the
  // Level 80 apartment. Keep original massing, station decks and skyways.
  const west=elevation(put,parts[307],X,Y,Z,-Math.PI/2);
  gardens(west,48,383,[119,222,302],'cloudWestBlades');
  gardens(west,512,689,[574],'cloudCrownBlades');
  // Skyway 738 enters the north face at 341–379 m. The side also steps
  // in at the 321 m belt and the 401 m projecting mechanical rooms.
  const north=elevation(put,parts[410],X,Y,Z,Math.PI);
  const east=elevation(put,parts[410],X,Y,Z,Math.PI/2);
  galleries(north,55,47,68,-1);
  galleries(north,55,388,24,1);
  galleries(east,47,55.24,62,1);
}
