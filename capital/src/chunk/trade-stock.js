// Merchandise and equipment are authored at working scale. Reuse small
// meshes and limit the range of the smallest pieces independently of walls.
import {ink,metal,stone,wood,brass,linen,tile,paper,steel,walnut,bronze,shade} from './room-kit.js';
const {PI,min,max,round,floor,ceil}=Math;
const orange=[.746,.162,.024], amber=[.815,.52,.066], belt=[.021,.024,.025],
  kraft=[.431,.258,.117], blue=[.036,.088,.151], moss=[.097,.18,.073];
const packing=[kraft,[.612,.418,.22],paper,blue,moss,[.405,.065,.027],[.541,.545,.41]];

// The edge of the load faces either the transverse aisle or the receiving bay.
// Open forklift pockets are visible below the top deck.
function skid(K,x,y,z,w,d,front=false){
  const {b}=K;
  for(const q of [-1,0,1]){
    b(x+(front?q*(w/2-.09):0),y,z+(front?0:q*(d/2-.09)),front?.104:w,.091,front?d:.104,walnut,wood,0,.3,62);
  }
  b(x,y+.091,z,w,.037,d,kraft,wood,0,.12,148);
}

function aisle(K,x,z,n,C){
  K.b(x,4.2,z,1.81,.81,.11,C,metal);
  const glyph=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  const strokes=[[0,.27],[.142,.135],[.142,-.135],[0,-.27],[-.142,-.135],[-.142,.135],[0,0]];
  for(const [i,digit] of [...String(n).padStart(2,'0')].entries()){
    for(const mark of glyph[+digit]){
      const [u,v]=strokes[mark.charCodeAt(0)-97];
      K.b(x+(i-.5)*.469+u,4.606+v-(u?.115:.03),z+.066,u?.057:.295,u?.23:.061,.022,paper,metal,0,.16,148);
    }
  }
}

function pallets(K,u,v,w,l,high,boxes){
  const {b,roll,pick}=K;
  const tier=high?1.57:.49,levels=high?4:4,step=l/boxes;
  const post=high?blue:ink,rail=high?orange:steel;
  const top=tier*(levels-1)+.32;
  for(const q of [-1,1])for(let j=0;j<=boxes;j++){
    const z=v-l/2+step*j;
    b(u+q*(w/2-.045),0,z,.091,top,.107,post,metal);
    if(high)b(u+q*(w/2-.045),0,z,.14,.38,.168,amber,metal);
  }
  for(let i=0;i<levels;i++){
    const y=.175+i*tier;
    b(u,y-.086,v,w,.086,l,rail,metal);
    for(let j=0;j<boxes;j++){
      const z=v+(j+.5-boxes*.5)*step;
      const c=pick(packing);
      if(high){
        if(i>0 && roll()<.082)continue;
        skid(K,u,y,z,w-.23,step-.12);
        const h=(i===3?.53:.75)+roll()*.56, parts=i===0?3:2;
        for(const q of [-1,1]){
          const a=u+q*w*.193, pitch=(step-.236)/parts;
          for(let k=0;k<parts;k++){
            if(k===parts-1 && roll()<.17) continue;
            const col=roll()<.78?c:pick(packing);
            b(a,y+.128,z+(k+.5-parts/2)*pitch,w*.365,h*(roll()<.24?.54:1),pitch-.024,col,linen|2097152,0,roll(),148);
          }
        }
        for(const q of [-1,1]){
          b(u+q*(w*.5-.006),y-.089,z,.018,.09,.376,paper,metal,0,roll(),62);
        }
      }else{
        b(u,y,z,w-.24,.28+.128*roll(),step-.164,c,linen|2097152,0,roll(),148);
        for(const q of [-1,1]){
          const a=u+q*(w/2-.105);
          b(a,y,z,.093,.27+.13*roll(),step-.213,roll()<.36?pick(packing):c,linen|2097152,0,roll(),62);
        }
      }
    }
  }
}

function till(K,u,z,c){
  const {b,cyl,screen,lit}=K;
  b(u,0,z,.91,.875,2.21,c,metal);
  b(u,.875,z,.962,.055,2.265,steel,metal);
  b(u,.929,z-.36,.813,.03,1.415,belt,metal);
  for(const s of [-1,1])b(u+s*.46,.92,z,.044,.075,2.26,steel,metal);
  screen(u,.935,z+.635,.435);
  b(u-.27,.93,z+.352,.168,.157,.243,ink,metal);
  lit(u-.27,1.088,z+.352,.126,.01,.13,[.2,.61,.67],1.04);
  cyl(u+.36,.935,z+.919,.058,1.65,steel);
  b(u+.36,2.47,z+.919,.49,.44,.115,c,metal);
  lit(u+.36,2.921,z+.919,.37,.054,.076,[.26,.99,.53],1.53);
}
function produce(K,u,v,n){
  const {b,emit,pick,roll}=K;
  const colors=[[.58,.032,.021],[.283,.371,.048],[.699,.171,.013],[.13,.035,.059]];
  b(u,0,v,n*.68,.51,.95,walnut,wood);
  for(let k=0;k<n;k++){
    const a=u+(k+.5-n/2)*.68, c=pick(colors);
    for(let j=0;j<2;j++){
      const z=v+.242-j*.48,y=.59+j*.192;
      b(a,.505,z,.657,y-.377,.451,j%2?moss:shade(moss,1.4),metal);
      for(let i=0;i<12;i++)emit('inFruit',a+(i%4-1.5)*.139,y+.084,z+(floor(i/4)-1)*.128,
        .139,.127+.053*roll(),.134,shade(c,.66+.52*roll()),linen,roll(),roll(),32);
      b(a,y+.011,z+.237,.197,.104,.018,paper,metal,0,.1,62);
    }
  }
}

function groceries(f,K,C,bulk){
  const {b,roll,pick,lit}=K, x=f.w*.5, rear=3.6-f.d;
  const length=f.d-(bulk?12.24:10.03), step=bulk?5.36:3.82;
  const width=bulk?1.84:1.05, front=bulk?-3.87:-2.45;
  const n=floor((x-1)/step);
  for(const s of [-1,1]){
    for(let i=0;i<n;i++){
      const u=s*(step*(i+.5)+.61);
      pallets(K,u,front-length/2,width,length,bulk,max(2,round(length/(bulk?2.47:1.88))));
      if(i===0)f.mark('stock',u,front,1);
      if(bulk){
        skid(K,u,0,front+.49,1.58,.884,true);
        const rows=3+floor(roll()*2), per=3+floor(roll()*2), pitch=1.53/per;
        for(let j=0;j<rows;j++){
          const c=pick(packing);
          for(let k=0;k<per;k++){
            if(j===rows-1 && roll()<.36)continue;
            b(u+(k+.5-per/2)*pitch,.128+.356*j,front+.49,pitch-.016,.356,.81,
              shade(c,.85+roll()*.26),linen|2097152,0,roll(),85);
          }
        }
        aisle(K,u,front+.059,s<0?n-i:n+i+1,C);
      }else{
        b(u,.1,front+.079,1.14,1.62,.138,walnut,wood);
        for(let j=0;j<4;j++){
          const y=.13+.38*j, count=4+floor(roll()*4), pitch=1.04/count;
          const c=pick(packing), alt=pick(packing), h=.22+.116*roll();
          const gap=roll()<.29?floor(roll()*count):-1;
          for(let k=0;k<count;k++){
            if(k===gap)continue;
            const second=k>=count*.6 && j%2===0;
            b(u+(k+.5-count/2)*pitch,y,front+.266,pitch-.012,h*(second?.85:1),.205,
              shade(second?alt:c,.87+.21*roll()),linen|2097152,0,roll(),62);
          }
          b(u,y-.043,front+.27,1.14,.043,.275,steel,metal,0,.5,90);
          b(u-.216,y-.063,front+.416,.172,.071,.021,j===2?amber:paper,metal,0,.1,37);
        }
      }
    }
    // Chilled goods along the perimeter. Continuous light inside dark frames.
    const m=round((x-1.82)/1.46);
    for(let j=0;j<m;j++){
      const u=s*(1.21+j*(x-1.91)/m);
      b(u,0,rear+.72,1.41,2.5,.81,ink,metal);
      b(u,.22,rear+1.13,1.3,1.98,.066,[.079,.133,.155],brass);
      for(let r=0;r<4;r++){
        const y=.25+r*.47;
        const n=4+floor(roll()*3), pitch=1.21/n, c=pick(packing), h=.23+.159*roll();
        const gap=roll()<.46?floor(roll()*n):-1;
        for(let k=0;k<n;k++){
          if(k===gap)continue;
          const face=k<n*.67?c:packing[(r+j)%packing.length];
          b(u+(k+.5-n/2)*pitch,y,rear+1.258,pitch-.017,h*(k<n*.67?1:.82),.181,
            shade(face,.82+.27*roll()),linen|2097152,0,roll(),62);
        }
        b(u,y-.042,rear+1.265,1.3,.042,.239,steel,metal);
        b(u-.32,y-.058,rear+1.397,.202,.074,.023,r%3?paper:amber,metal,0,.18,36);
        b(u-.344,y-.034,rear+1.411,.092,.018,.009,ink,metal,0,.11,32);
      }
      lit(u,2.24,rear+1.16,1.276,.082,.07,[.872,.985,1],1.2);
      b(u,2.312,rear+1.127,1.43,.18,.087,C,metal);
    }
    for(let j=0;j<(bulk?3:2);j++)till(K,s*(3.84+j*2.74),1.49,C);
  }
  produce(K,-x+.24*f.w,bulk?-1.46:-.75,bulk?6:4);
  // Nested carts with wire baskets on the covered apron.
  for(let j=0;j<6;j++){
    const u=5.52+.319*j;
    b(u,.19,4.91,.88,.067,.524,steel,metal);
    b(u-.4,.21,4.91,.069,.75,.541,steel,metal);
    b(u,.51,4.91,.879,.031,.552,steel,metal);
    for(const s of [-1,1]){
      for(const y of [.63,.74,.85])b(u,y,4.91+.273*s,.878,.018,.026,steel,metal,0,.18,62);
      for(const t of [-1,1])b(u+.41*t,.51,4.91+.276*s,.024,.36,.032,steel,metal);
      b(u-.3,.002,4.91+.216*s,.122,.199,.099,ink,metal);
    }
    b(u-.46,.949,4.91,.084,.064,.61,C,metal);
  }
  f.mark('checkout',3.84,1.49,.95);
  f.mark('chiller',-1.21,rear+1.2,1.25);
}
function dispatch(f,K,C){
  const {b,roll,pick,screen,lit}=K, rear=3.6-f.d;
  // The receiving bay terminates the crosswalk. Keep the door flush and
  // use elevated glazing so the sort lanes read from across the building.
  b(0,.006,rear+.324,4.74,3.59,.126,ink,metal);
  b(0,.01,rear+.403,4.44,3.41,.081,steel,metal);
  for(let i=1;i<14;i++)b(0,i*.24,rear+.454,4.43,.025,.035,ink,metal,0,.5,85);
  b(0,3.582,rear+.548,4.87,.348,.53,C,metal);
  for(const s of [-1,1]){
    b(s*2.34,.018,rear+.496,.186,1.15,.32,amber,metal);
    b(s*2.34,.84,rear+.498,.197,.174,.342,ink,metal);
    for(let j=0;j<3;j++){
      const u=s*(3.94+j*6.15);
      b(u,4.2,rear+.33,5.69,.927,.15,ink,metal);
      for(let k=-2;k<=2;k++){
        b(u+k*1.114,4.268,rear+.418,1.043,.793,.063,
          k===j-1?[.184,.265,.282]:[.095,.151,.167],brass);
      }
      b(u,4.128,rear+.49,5.81,.082,.46,steel,metal);
    }
  }
  for(const s of [-1,1]){
    const L=f.w/2-4.53;
    for(let j=0;j<2;j++){
      const u=s*(3+L*.5),v=-1.08-3.78*j;
      b(u,.731,v,L,.113,1.16,belt,metal);
      for(const q of [-1,1])b(u,.724,v+q*.579,L,.24,.07,steel,metal);
      for(let k=0;k<L;k+=2.15)for(const q of [-1,1])b(s*(3.19+k),0,v+q*.48,.11,.752,.131,C,metal);
      for(let k=0;k<L-.78;k+=1.56){
        const a=s*(3.51+k);
        b(a,.846,v,.43+.46*roll(),.18+.48*roll(),.36+.32*roll(),pick(packing.slice(0,3)),linen|2097152,roll()*.21,roll(),148);
      }
      for(const q of [-1,1])b(s*5.21,.84,v+q*.57,.182,1.784,.17,amber,metal);
      b(s*5.21,2.48,v,.24,.197,1.25,amber,metal);
      lit(s*5.21,2.447,v,.121,.031,1,[.19,.74,1],3.1);
    }
    // Painted dispatch square between the belts, beside the scan portal.
    const a=4.38*s, v=-2.97;
    for(const q of [-1,1]){
      b(a+q*1.02,.004,v,.089,.009,1.89,amber,metal);
      b(a,.004,v+q*.91,1.99,.009,.072,amber,metal);
    }
    skid(K,a,0,v,1.32,1.07,true);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      if(j===2 && (i===1 || s<0 && i===2))continue;
      b(a+(i%2-.5)*.626,.128+.369*j,v+(floor(i/2)-.5)*.505,
        .609,.369,.488,pick(packing.slice(0,3)),linen|2097152,0,roll(),85);
    }
    K.counter(4.04*s,1.81,3.47,1.06,1.02,C,steel);
    screen(3.03*s,1.02,1.68,.456);
    for(let j=0;j<4;j++){
      const u=s*(3.82+j*3.42);
      if(Math.abs(u)>f.w/2-1.8)continue;
      pallets(K,u,rear+1.48,1.62,1.82,false,1);
    }
  }
  f.mark('intake',-4.04,1.81,1.02);
  f.mark('scanner',5.21,-1.08,1.54);
}

function coolingRack(K,u,v){
  const {b,emit,roll}=K;
  for(const s of [-1,1])for(const q of [-1,1]){
    const x=u+s*.373,z=v+q*.422;
    b(x,.007,z,.106,.149,.15,ink,metal);
    b(x,.139,z,.043,1.68,.043,steel,metal);
  }
  for(let i=0;i<9;i++){
    const y=.178+i*.201;
    for(const q of [-1,1])b(u+q*.354,y,v,.054,.035,.883,steel,metal,0,.3,62);
    if(i===2||i===6||i===7)continue;
    b(u,y+.036,v,.734,.038,.898,steel,metal);
    if(i===8)continue;
    for(let j=0;j<3;j++)emit('inBread',u+(j-1)*.207,y+.074,v,.174,.111,.666,
      shade([.648,.305,.101],.77+roll()*.45),linen,0,roll(),62);
  }
}

function bake(f,K,C){
  const {b,cyl,emit,lit,roll,screen}=K, rear=3.6-f.d;
  for(const s of [-1,1]){
    K.counter(s*5.39,-1.94,6.77,1.19,.94,walnut,paper);
    screen(s*2.64,.94,-2.15,.47);
    for(let j=0;j<3;j++){
      const u=s*(3.74+j*1.71);
      K.pendant(u,-1.82,2.49,5.1,0);
      b(u,.94,-1.96,1.55,.056,.881,ink,metal);
      const [n,rows,w,h,d]=[[4,2,.296,.204,.302],[5,1,.202,.146,.715],[3,2,.41,.174,.322]][j];
      for(let k=0;k<n*rows;k++)emit('inBread',u+(k%n+.5-n/2)*1.443/n,1,-1.96+(floor(k/n)+.5-rows/2)*.394,
        w,h*(.83+.27*roll()),d,shade([.62,.269,.072],.63+.57*roll()),linen,(roll()-.5)*.152,roll(),62);
    }
    for(let j=0;j<2;j++){
      const u=s*(3.69+3.97*j);
      b(u,0,rear+1.27,3.66,3.43,1.91,steel,metal);
      for(let r=0;r<3;r++){
        b(u,.52+.82*r,rear+2.24,3.21,.683,.14,ink,metal);
        lit(u,.71+.82*r,rear+2.33,2.88,.367,.029,[1,.426,.126],.69);
        b(u,1.13+.82*r,rear+2.36,3.08,.054,.152,paper,metal);
      }
      b(u,3.42,rear+1.42,3.88,.25,2.48,ink,metal);
      cyl(u,3.66,rear+1.23,.67,1.44,steel,metal);
    }
    coolingRack(K,s*(s<0?5.63:2.92),rear+3.29);
    for(let j=0;j<3;j++){
      const u=s*(4+j*3.22);
      K.table(u,1.27,.75,1.29);
      for(const q of [-1,1])K.stool(u+.99*q,1.27,.513,.465);
    }
  }
  f.mark('counter',3.6,-1.94,1.12);
  f.mark('oven',-3.69,rear+2.34,1.43);
}
export function stockHall(f,K,H,C){
  if(f.format==='depot')dispatch(f,K,C);
  else if(f.format==='bakery')bake(f,K,C);
  else groceries(f,K,C,f.format==='warehouse');
  const warm=f.format==='bakery',rear=3.6-f.d;
  for(const v of [1.01,rear+4.21])for(const s of [-1,1])
    K.point(s*f.w*.154,v,H-.92,min(18,f.w*.45),warm?[1,.665,.374]:[1,.928,.819],warm?32:56);
}
