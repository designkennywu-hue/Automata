// Town plaster only. Replace complete assemblies, keeping the surveyed
// footprint, instance seed and pane openings. +z points into the street.
import { metal, wood, ink } from './room-kit.js';
import { lay, MESH } from '../meshes.js';

// Build once per pattern. A section can lean (louvres), taper (consoles)
// or rotate in plan (shutter leaves). Compute normals after shaping.
function pattern(name, build) {
  if (MESH[name]) return;
  const faces=[];
  function block(x,y,z,w,h,d,shape=(x,y,z)=>[x,y,z]) {
    const p=Array.from({length:8},(_,i)=>shape(x+(i&1)*w,y+((i>>1)&1)*h,z+(i>>2)*d));
    for(const ids of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[2,6,7,3],[0,1,5,4]]){
      const P=ids.map(i=>p[i]),u=P[1].map((v,i)=>v-P[0][i]),v=P[3].map((v,i)=>v-P[0][i]);
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const length=Math.hypot(...n);
      faces.push({P,N:Array(4).fill(n.map(a=>a/length))});
    }
  }
  build(block);
  lay(name,faces);
}

// Moulded architrave and console-supported hood, after 50–52 Trafalgar
// Avenue (Historic England 1385990). The sill falls away from the wall.
function surround(bar,timber) {
  bar(-.49,.018,-.5,.98,.066,.93,(x,y,z)=>[x,y-.016*z,z]);
  bar(-.456,0,-.5,.912,.026,.61);
  for(const s of [-1,1]){
    const x=s*.409;
    bar(x-.043,.082,-.5,.086,.823,.54);
    bar(x-.016,.084,.04,.032,.82,.092);
    if(!timber)bar(x-.048,.798,-.34,.096,.107,.74,
      (x,y,z)=>[x,y,z-(.905-y)*(z+.34)*3.4]);
  }
  bar(-.464,.904,-.5,.928,.063,.68);
  bar(-.5,.967,-.5,1,.033,1);
  if(timber){
    bar(-.012,.082,-.43,.024,.822,.41);
    bar(-.366,.616,-.36,.732,.02,.37);
  }
}

function leaves(bar,folded) {
  for(const s of [-1,1]){
    // Hinge axes stay on the casing. Scale local blade thickness separately
    // from leaf width because the folded instance has a deeper envelope.
    const angle=folded?(s>0?1.92:.84):0,c=Math.cos(angle),a=Math.sin(angle);
    function piece(u,y,t,w,h,d,slope=0){
      bar(s>0?u:-u-w,y,t,w,h,d,(x,y,z)=>{
        const r=s*x,thick=z*(folded?.039:.058);
        return [s*(.34+r*c-thick*a),y-slope*z,
          folded?-.42+(r*a+thick*c)/.184:-.42+z*.89];
      });
    }
    if(folded)for(const y of [.04,.93])bar(s*.333-.019,y,-.5,.038,.038,.24);
    for(const u of [0,.134])piece(u,.015,0,.02,.97,.93);
    for(const y of [.015,.454,.925])piece(.02,y,0,.114,.06,1);
    // Solid kick panel below a bank of outward-draining slats.
    piece(.02,.075,.18,.114,.379,.34);
    for(let j=0;j<7;j++)piece(.02,.534+j*.057,.08,.114,.044,.76,.026);
  }
}

function guard(bar,paired) {
  for(const y of [.089,.938]){
    bar(-.5,y,.417,1,.062,.083);
    for(const x of [-.5,.47])bar(x,y,-.5,.03,.062,.917);
  }
  for(const x of [-.5,.47]){
    bar(x,0,.414,.03,.94,.082);
    for(const z of [-.368,-.11,.152])bar(x+.006,0,z,.018,.94,.047);
  }
  for(let i=1;i<12;i++){
    const x=(i/12-.5)*.97+(paired?(i%2?.017:-.017):0);
    bar(x-.007,.151,.437,.014,.787,.044);
    if(i%3===0)bar(x-.017,.69,.419,.034,.074,.08);
  }
  bar(-.47,.764,.43,.94,.034,.054);
}

export function townFacade(put,hash){
  pattern('townStone',bar=>surround(bar,false));
  pattern('townWood',bar=>surround(bar,true));
  pattern('townOpen',bar=>leaves(bar,false));
  pattern('townFold',bar=>leaves(bar,true));
  pattern('townRail',bar=>guard(bar,false));
  pattern('townPairs',bar=>guard(bar,true));
  const names={evWood:'townWood',evStone:'townStone',evShutter:'townOpen',
    evFold:'townFold',evRail:hash&32?'townPairs':'townRail'};
  return (mesh,...args)=>put(names[mesh]??mesh,...args);
}

// First-floor iron flower guards, Ivy House, Farnham (NHLE 1116718).
// Wall returns and underslung arms support a shallow tray beyond the sill.
function flowerGuard(bar){
  bar(-.5,.04,-.19,1,.085,.66);
  for(const x of [-.49,.45]){
    bar(x,0,-.5,.04,.05,.98);
    bar(x,.05,.41,.04,.88,.07);
    bar(x,.93,-.5,.04,.07,.98);
  }
  for(const y of [.19,.93])bar(-.5,y,.41,1,.07,.09);
  for(let i=0;i<5;i++){
    const x=(i-2)*.18;
    for(const side of [-1,1]){
      // Paired bowed pickets meet at a central collar.
      for(const y of [.26,.595])bar(x-.007,y,.425,.014,.335,.047,
        (u,v,z)=>[u+side*(.009+.15*Math.abs(v-.595)),v,z]);
    }
    bar(x-.023,.55,.412,.046,.09,.078);
  }
}

// Ivy-leaved pelargoniums flower in clusters at the ends of trailing stems.
function flowers(bar){
  for(let i=0;i<5;i++){
    const x=(i-2)*.2,y=.32+.42*Math.sin(i*2.7)**2,z=.29*Math.cos(i*4);
    bar(x-.044,y,z-.078,.088,.21,.156);
    bar(x-.026,y+.09,z-.109,.052,.17,.218);
  }
}

const petals=[[.54,.037,.028],[.73,.235,.18],[.76,.69,.53]];
const foliage=[[.053,.137,.039],[.104,.19,.047],[.045,.104,.043]];

export function townSills(){
  pattern('townGuard',flowerGuard);
  pattern('townBloom',flowers);
  const bays=[];
  function add({free,put},u,y,width,owner,hash,level){
    // Neighbours share ironwork, occupants choose what to grow.
    if(level===0||hash%5===0||owner%100>=(level===1?66:23))return;
    const w=Math.min(1.84,width*.81);
    if(!free(u,y-.025,w,.77,.55))return;
    bays.push({put,u,y,w,owner,hash,level});
  }
  function finish(left){
    // Use only spare slots after the ordinary survey. Keep complete sets.
    bays.sort((a,b)=>a.level*(a.owner>>>8)-b.level*(b.owner>>>8));
    for(const {put,u,y,w,owner,hash} of bays){
      if(left<1)break;
      put('townGuard',u,y-.025,w,.41,.48,hash&4?ink:[.062,.093,.085],metal);
      left--;
      if(left<2||(owner>>>9)%4===0)continue;
      const h=.36+(owner%13)*.012;
      put('evVerge',u,y+.045,w*.78,h,.46,foliage[(owner>>>5)%3],wood,.285);
      put('townBloom',u,y+.06,w*.83,h*.83,.41,petals[(owner>>>14)%3],wood,.34);
      left-=2;
    }
  }
  return {add,finish};
}
