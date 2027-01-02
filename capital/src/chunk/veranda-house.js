// Casa das Varandas, Mill Road. The section is measured from the top of
// the existing lioz doorstep. All perimeter cuts have real depth.
import {glazing} from './vale-glass.js';
import {wood,parquet,tile,plaster,stone,linen,brass,metal,honey,walnut,ink,bronze,paper,shade} from './room-kit.js';
import {MESH,lay} from '../meshes.js';
import {tube} from './under-base.js';

export const U=3.17,foot=-4.18,run=2.83,turn=foot-run,heel=.697;
const white=[.794,.731,.608],sky=[.471,.575,.632],blue=[.038,.088,.177],
  teal=[.048,.219,.204],oak=[.354,.174,.074],porch=[.592,.478,.329],ivory=[.805,.764,.687];

function walls(w,f,h,K){
  const {width:L,depth:D,openings}=h,R=L/2,b=K.b;
  const previous=w.atrialGlass;
  const target={plan:w.plan},glass=glazing(target,f);
  // The front's stone heads, shutters and projecting balcony irons stay
  // in the street builder. Only the inner jamb and seal are added here.
  for(const upper of [false,true]){
    const base=upper?U:0,cap=upper?6.257:U;
    let x=-R;
    const wall=(a,c,lo,hi)=>{
      if(c>a&&hi>lo)b((a+c)/2,lo,-.148,c-a,hi-lo,.104,white,plaster);
    };
    for(const o of openings.filter(o=>(o.y>=U)===upper).sort((a,b)=>a.x-b.x)){
      const l=o.x-o.w/2,r=o.x+o.w/2,t=o.Y-.043,y=o.y-.043;
      wall(x,l,base,cap);wall(l,r,base,y);wall(l,r,t,cap);x=r;
      if(o.entry)continue;
      glass.end(l,r,y,t,t,-.064,1);
      for(const a of [l+.027,r-.027])b(a,y,-.144,.053,t-y,.136,ivory);
      for(const q of [y,t-.047])b(o.x,q,-.145,o.w-.106,.047,.135,ivory);
      if(!o.french)b(o.x,y-.045,-.185,o.w+.097,.044,.181,porch,stone);
      else{
        for(const a of [-1,1]){
          b(o.x+a*.026,y,-.13,.049,t-y,.102,ivory);
          b(o.x+a*.026,base+.932,-.19,.043,.185,.021,bronze,brass);
        }
        b(o.x-.058,base+1.034,-.227,.218,.029,.049,bronze,brass);
      }
    }
    wall(x,R,base,cap);
  }
  // Centre window of the half landing crosses the nominal floor line.
  // A high vent serves the scullery and the upstairs wash room.
  function edge(sign,slots){
    const side=sign!==0;
    const part=(a,c,y,Y,offset,depth,col,m=plaster)=>{
      if(c-a<.001||Y-y<.001)return;
      const p=(a+c)/2;
      if(side)b(sign*(R-offset),y,p,depth,Y-y,c-a,col,m);
      else b(p,y,-D+offset,c-a,Y-y,depth,col,m);
    };
    function solid(a,c,y,Y){
      part(a,c,y,Y,.142,.116,white);
      part(a,c,y,Y,.042,.084,sky);
    }
    let cursor=side?.004-D:-R+.2;
    for(const [x,width,lights] of slots.sort((a,b)=>a[0]-b[0])){
      const l=x-width/2,r=x+width/2;
      solid(cursor,l,-.043,6.257);cursor=r;
      let level=-.043;
      for(const [y,t] of lights){
        solid(l,r,level,y);level=t;
        if(side)glass.side(sign*(R-.102),l,r,y,t,sign);
        else glass.end(l,r,y,t,t,-D+.102,-1);
        for(const a of [l,r-.059])part(a,a+.059,y,t,.105,.156,ivory,wood);
        if(width>.92)part(x-.024,x+.024,y,t,.096,.13,white,wood);
        for(const a of [y,t-.058,t-.336])part(l+.059,r-.059,a,a+.056,.122,.122,ivory,wood);
        part(l-.091,r+.091,y-.071,y-.001,-.021,.262,porch,stone);
        part(l-.082,r+.082,t,t+.081,-.021,.081,white,stone);
        if(width>1.12){
          const v=x-width*.5+.149;
          part(v,v+.142,y+.67,y+.693,.205,.045,bronze,brass);
          part(v,v+.035,y+.626,y+.752,.18,.041,bronze,brass);
        }
      }
      solid(l,r,level,6.257);
    }
    solid(cursor,side?-.003:R-.2,-.043,6.257);
    part(side?-D:-R,side?0:R,5.944,6.037,-.037,.082,ivory,stone);
    part(side?-D:-R,side?0:R,-.037,.318,-.017,.039,porch,stone);
  }
  const pair=(sill=.69,upper=.84)=>[[sill,2.36],[U+upper,U+2.36]];
  edge(-1,[[-.189*D,1.28,pair()],[-.637*D,1.28,pair()]]);
  edge(1,[[-.205*D,1.28,pair()],[-.524*D,.86,[[1.41,2.36]]],[-.783*D,1.04,[[U+1.51,U+2.36]]]]);
  edge(0,[[-.302*L,1.8,pair()],[0,1.63,[[2.293,4.834]]],[.302*L,1.8,pair(1.14,1.34)]]);
  // A privacy blind screens the neighbouring houses while leaving
  // a high strip of sky over the wash room.
  const wc=.302*L;
  b(wc,U+2.386,-D+.247,1.934,.067,.121,oak);
  b(wc,U+1.312,-D+.231,1.849,.754,.037,[.663,.613,.467],linen);
  for(let j=0;j<13;j++)b(wc,U+1.321+j*.058,-D+.254,1.838,.036,.018,ivory,linen);
  for(const q of [-1,1])b(wc+.782*q,U+1.332,-D+.269,.011,1.069,.013,porch,linen);
  glass.finish(-D/2);
  if(previous)(w.shopPanes??=[]).push(target.atrialGlass);
  else w.atrialGlass=target.atrialGlass;
}

function levels(K,L,D){
  const {b}=K,R=L/2;
  const slab=(x,X,z,Z,y,h,c,m)=>b((X+x)/2,y-h,(Z+z)/2,X-x,h,Z-z,c,m);
  slab(-R,R,-D,-.109,-.038,.139,porch,stone);
  for(const s of [-1,1]){
    const a=s<0?-R:1.47,A=s<0?-1.47:R;
    slab(a,A,-D,-.109,0,.038,s<0?[.465,.262,.122]:[.579,.513,.384],s<0?parquet:tile);
  }
  slab(-1.47,1.47,-D,-.109,0,.038,[.674,.593,.426],tile);
  const floor=(a,A,z,Z)=>{
    slab(a,A,z,Z,U-.047,.153,ivory,plaster);
    slab(a,A,z,Z,U,.047,[.439,.257,.125],parquet);
  };
  floor(-R,R,foot,-.11);
  floor(-R,-1.47,-D,foot);floor(1.47,R,-D,foot);
  slab(-R,R,-D,-.11,6.239,.189,ivory,plaster);
  for(const s of [-1,1]){
    const X=s*1.47;
    for(const [y,head,from,to] of [[0,2.97,-3.48,-1.2],[U,6.05,-3.527,-2.284]]){
      for(const [v,V] of [[.20-D,from],[to,-.2]]){
        b(X,y,(v+V)/2,.14,head-y,V-v,white,plaster);
        b(X,y+.001,(v+V)/2,.174,.12,V-v-.014,porch);
      }
      b(X,y+2.32,(from+to)/2,.14,head-y-2.32,to-from,white,plaster);
      for(const v of [from+.028,to-.028]){
        b(X,y,v,.216,2.33,.056,oak);
        b(X,y,v,.246,2.31,.019,honey);
      }
      b(X,y+2.305,(from+to)/2,.216,.078,to-from+.136,oak);
      b(X,head-.083,-D/2,.252,.082,D-.412,ivory);
    }
    b(s*1.47,2.97,(foot-D+.2)/2,.14,U-2.97,D+foot-.2,white,plaster);
  }
}

function returningStair(K,f,D){
  const {b,cyl,emit}=K,n=10,r=U/(2*n),d=run/n;
  f.flights=[{x:-heel,y:0,z:foot,dir:-1,rise:U/2,n,run},{x:heel,y:U/2,z:turn,dir:1,rise:U/2,n,run}];
  for(const {x,y,z,dir} of f.flights){
    for(let j=0;j<n;j++){
      const Y=y+(j+1)*r,v=z+dir*(j+.5)*d;
      b(x,Y-.219,v,1.349,.176,d+.008,white,plaster);
      b(x,Y-.043,v,1.352,.043,d,oak);
      b(x,Y-.041,v-dir*(d/2+.009),1.353,.035,.018,honey);
      if(dir<0)b(x,.004,v,1.317,Math.max(.015,Y-.223),d,white,plaster);
      for(const l of [.245,.755]){
        const y0=y+(j+l)*r;
        cyl(dir*.057,Y-.012,z+dir*(j+l)*d,.026,.978+y0-Y,ink);
      }
    }
    for(const k of [0,1]){
      const a=dir*.057,t=y+k*U/2,v=z+dir*k*run;
      b(a,t,v,.075,.99,.075,blue);b(a,t+.974,v,.097,.034,.097,bronze,brass);
    }
  }
  // Fixed dimensions allow reusing a single pair of turned handrails.
  if(!MESH.inVerandaRails){
    const rails=[];
    for(const {x,y,z,dir} of f.flights){
      for(const a of [dir*.057,dir*1.326])
        tube(rails,[[a,y+.948,z],[a,y+.948+U/2,z+dir*run]],.038,10);
    }
    lay('inVerandaRails',rails);
  }
  emit('inVerandaRails',0,0,0,1,1,1,oak,wood,0,.42,90);
  // A rebated bearing under the first riser prevents millimetre cracks
  // when the GPU instance buffer rounds this far from the world origin.
  b(0,U/2-.2,(turn-D+.2)/2,2.8,.2,D+turn-.2,oak);
  b(heel,U/2-.106,turn,1.318,.103,.109,oak);
  b(-heel,U/2-.106,turn,1.318,.103,.109,oak);
  b(heel,U-.128,foot,1.318,.125,.124,oak);
  b(0,.004,turn-.133,2.76,U/2-.204,.248,white,plaster);
  // The landing needs a guard across the void over the lower flight.
  for(let j=1;j<=11;j++)b(-.056-j*.11,U,foot+.053,.024,.944,.027,blue,metal);
  b(-.708,U+.934,foot+.053,1.37,.065,.081,oak);
  b(-.705,U+.076,foot+.053,1.358,.042,.049,blue);
  // Recessed service cupboard beneath the return flight.
  b(.702,.003,foot-.254,1.342,2.7,.455,teal);
  for(const q of [-1,1]){
    b(.702+q*.313,.124,foot-.019,.615,2.376,.046,shade(teal,1.28));
    for(let j=0;j<12;j++)b(.702+q*(.048+j*.049),.171,foot+.007,.018,2.28,.012,teal);
    b(.702+q*.065,.936,foot+.043,.027,.283,.048,bronze,brass);
  }
  b(.706,2.675,foot-.26,1.372,.09,.509,oak);
  f.mark('service cupboard',.702,foot+.086,1.05);
}

function threshold(K,f){
  const {b,cyl,lit}=K;
  b(-.557,.012,-.68,.062,1.996,1.131,blue);
  for(const q of [-1,1]){
    for(let j=0;j<3;j++){
      const z=-.68+q*.254,y=.137+.596*j;
      b(-.519,y,z,.022,.519,.446,shade(blue,1.42));
      b(-.503,y+.041,z,.013,.436,.366,blue);
    }
  }
  b(-.474,.861,-1.103,.07,.169,.052,bronze,brass);
  b(-.416,.97,-1.028,.042,.041,.208,bronze,brass);
  for(const s of [-1,1])b(s*.575,.001,-.143,.045,2.045,.114,oak);
  b(0,.001,-.543,.943,.013,.592,[.271,.127,.053],linen);
  for(const s of [-1,1]){
    for(const dx of [0,.066])b(s*(1.298-dx),.001,-2.12,.039,.004,3.805,teal,tile);
    for(let i=0;i<7;i++)b(s*1.116,.001,-.487-i*.546,.11,.004,.11,blue,tile,Math.PI*.25);
  }
  // Small console under the stair light on the cross landing.
  for(const q of [-1,1])for(const j of [-1,1])cyl(.64*q,U,-.448+.163*j,.042,.775,walnut,wood);
  b(0,U+.759,-.448,1.453,.059,.437,oak);
  K.plant(.427,U+.818,-.466,.589,teal);
  for(let i=0;i<3;i++)b(-.358+i*.033,U+.818+i*.049,-.434,.326,.048,.223,[blue,paper,teal][i],linen,i*.07);
  b(.997,1.184,-.22,.173,.292,.045,ink,metal);
  lit(.997,1.299,-.246,.132,.125,.017,[.122,.747,.691],1.441);
  b(.997,1.207,-.247,.073,.034,.018,bronze,brass);
  K.pendant(0,2.312,-2.405,2.97,0);
  K.pendant(0,U+2.193,-2.162,6.05,1);
  for(let j=0;j<3;j++)K.pendant(-.534+.534*j,4.423+.257*j,-7.483,6.05,2);
}
export function house(w,f,h,K){
  walls(w,f,h,K);levels(K,h.width,h.depth);
  returningStair(K,f,h.depth);threshold(K,f);
}
