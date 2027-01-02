// Shared physical checks for inn, tea and watch routes. World X,Z points
// identify locations, never heights. The machine and the eye each have
// to follow the live geometry up and down without a reset at a doorway.
import {strict as assert} from 'node:assert';
import {roundTrip} from './civic-routes.mjs';

export const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const fmt=n=>n.toFixed(3);
export const points=(site,route=site.route)=>route.map(p=>site.at(...p));

export function access(scene,site,neighbours=[]){
  const {W,world:w}=scene,move=scene.cameraCollision(W);
  let passed=0,failed=0;
  // Bookmarks are checked separately and cannot serve as route origins.
  const shots=new Set([site,...neighbours].flatMap(f=>[...f.keys,...f.looks.map(s=>s.key)]));
  for(const key of shots){
    const shot=w.shotsExtra[key];
    if(!shot){failed++;console.error('Missing camera',key);continue;}
    const eye=[shot.x,shot.y,shot.z],shift=distance(eye,move(eye,eye));
    if(!(shift<=.025)){failed++;console.error(key,'camera correction',fmt(shift),'m');}
  }
  function test(label,route,{pad,from=pad?.y??site.y,to=site.y,maxRise=Infinity}={}){
    try{
      assert(route.length>=2 && route.every(p=>p.length===2 && p.every(Number.isFinite)),
        'Expected world X,Z waypoints');
      if(pad){
        assert(pad.machines.includes('prowl'),'Prowl not supported on '+pad.id);
        assert(distance(route[0],[pad.x,pad.z])<.001,'Start is off the pad centre');
      }
      const p=roundTrip(scene,site,route.map(q=>site.local(...q)),from);
      assert(p.rise<=maxRise,'Prowl climbed '+fmt(p.rise)+' m above the starting floor');
      assert(Math.abs(p.turnHeight-to)<.12,'Prowl missed floor '+fmt(to)+' at '+fmt(p.turnHeight));
      if(pad)assert(p.offset+scene.prowl.PROWL.radius<=pad.radius,'Prowl missed the return pad');
      let y=from,eye=[route[0][0],y+1.65,route[0][1]],length=0,step=0,shift=0;
      for(const [path,target] of [[route,to],[route.slice().reverse(),from]]){
        for(let j=1;j<path.length;j++){
          const a=path[j-1],b=path[j],d=distance(a,b),n=Math.ceil(d/.07);
          length+=d;
          for(let i=1;i<=n;i++){
            const [x,z]=a.map((v,k)=>v+(b[k]-v)*i/n),h=W.floor(x,z,y,.265);
            const want=[x,h+1.65,z];
            eye=move(eye,want);
            step=Math.max(step,Math.abs(h-y));
            shift=Math.max(shift,distance(eye,want));
            assert(step<=.245 && shift<=.06,'Eye obstructed near '+want.map(fmt).join(', ')+
              ' step '+fmt(step)+' m, correction '+fmt(shift)+' m');
            y=h;
          }
        }
        assert(Math.abs(y-target)<.12,'Eye missed floor '+fmt(target)+' at '+fmt(y));
      }
      console.log(label,fmt(length)+' m round trip in plan, rise',fmt(p.rise),
        'm, max step',fmt(step),'m, eye correction',fmt(shift),'m, return offset',fmt(p.offset),'m');
      passed++;
    }catch(e){failed++;console.error(label,e.message);}
  }
  function finish(){
    console.log({passed,failed,cameras:shots.size});
    if(failed || !passed)process.exitCode=1;
  }
  return {test,finish};
}
