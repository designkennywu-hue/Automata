// T-044 • B16, private Wall seed 8. Restrict changes to the fragments
// visible in the daytime Platform gap, using the B15 palette and box run.
import assert from 'node:assert/strict';

const machining='Machining -152.5 -939',gauge='Gauge repair';
const near='Machining -82.5 -990.5',side='Machining -82.5 -938.5';
// Group, ordinal, old material, B15 surface and number of B15 first hits
// under the 1920x1080 geometry pass. Include belts visible below the two caps.
export const targets=[
  [machining,4,'rust','galv',1832],[machining,3,'plinth','trim',40],[machining,0,'rust','cast',95],
  [gauge,8,'mark','trim',166],[gauge,7,'blue','jacket',583],
  [gauge,6,'plinth','trim',100],[gauge,5,'stone','cast',83],
  ['Over '+near,1,'plinth','grey',818],[near,4,'shade','louvre',26],
  ['Over '+side,1,'arch','trim',187],['Over '+side,0,'plinth','cast',518],
  [side,4,'rust','cast',143]
];
const pieces=s=>s.groups.gx07Finish.boxes;
const material=k=>'fx_'+k;
export function bank(old){
  const s=structuredClone(old);
  for(const [name,i,from,to] of targets){
    const b=s.groups[name].boxes[i];
    assert.equal(b.mat,from);
    b.mat=material(to);
  }
  const add=(x,X,v,V,y,h,t)=>pieces(s).push({x,X,v,V,y,h,mat:material(t)});
  const east=x=>(v,V,y,h,t,inner,outer)=>add(x+inner,x+outer,v,V,y,h,t);
  // High openings retain their own shade under the hood. The glass is
  // dull, unlike the illuminated platform and the active winch across it.
  function intake(x,a,b,low,high,steps,glass=false){
    const face=east(x);
    face(a,b,low,high,'tar',0,.104);
    face(a-.17,b+.17,high,high+.25,'fold',0,.86);
    face(a-.11,b+.11,low-.16,low,'louvre',0,.39);
    for(let k=0;k<steps;k++){
      if(glass){
        const u=a+k*(b-a)/steps,U=a+(k+1)*(b-a)/steps;
        face(u+.095,U-.095,low+.17,high-.068,k===2?'washed':'louvre',.104,.167);
      }else{
        const y=low+.1+k*(high-low-.2)/steps;
        face(a+.12,b-.12,y,y+.143,'trim',.104,.37);
      }
    }
  }
  // Machine hall. The upper 39 m wall is exposed across the tracks.
  // Six stiffeners hold five alternating glass and exhaust bays.
  const f=east(-137);
  for(let j=0;j<=5;j++){
    const v=-958.68+7.6*j;
    f(v,v+.31,17.68,27.32,'louvre',0,.283);
    f(v,v+.116,17.68,27.32,'galv',.283,.396);
    if(j<5)intake(-137,v+.94,v+7.01,j%2?23.5:24.06,26.42,j%2?6:4,j%2===0);
  }
  f(-958.95,-920.03,27.32,27.85,'trim',0,.61);
  // One twin extraction unit with a raised inspection cap. Both outlets
  // sit on a common skid and keep the machine-room skyline below the rail.
  add(-144.52,-137.93,-935.78,-927.21,28,28.48,'seal');
  add(-144.27,-138.24,-935.41,-927.52,28.48,29.7,'intake');
  for(const [v,h] of [[-934.94,33.16],[-931.06,31.45]]){
    add(-142.49,-139.1,v,v+2.63,29.7,h,'galv');
    add(-142.66,-138.93,v-.18,v+2.81,h,h+.44,'trim');
    add(-142.12,-139.47,v+.33,v+2.3,h+.44,h+.62,'pit');
  }
  // Gauge repair and the nearer roof rooms. Use narrower mixed bays.
  intake(-127,-953.87,-947.92,16.62,19.49,5);
  intake(-127,-946.45,-938.14,17.55,19.49,5,true);
  const shop=east(-127);
  shop(-954.96,-937.06,21.2,21.66,'galv',0,.54);
  for(const a of [-954.47,-947.37,-937.68])shop(a,a+.26,13.09,21.2,'trim',0,.37);
  intake(-69.8,-987.67,-980.29,14.57,17.47,6);
  east(-69.8)(-988.68,-977.04,18,18.55,'trim',0,.72);
  for(const a of [-948.92,-940.7,-932.48])
    intake(-69.8,a,a+5.57,13.24,15.35,4,true);
  return s;
}
export function check(old,s){
  const original=structuredClone(s),N=pieces(old).length;
  const fresh=pieces(original).splice(N);
  assert(fresh.length>0&&fresh.length<150);
  for(const b of fresh){
    const {x,X,v,V,y,h,mat}=b;
    assert(x>=-145&&X<=-68&&v>=-989&&V<=-917&&y>=13&&h<=34);
    assert(Math.min(X-x,V-v,h-y)>.028,'Too thin');
    assert(mat.startsWith('fx_')&&s.palette[mat]&&[16,65,193,194].includes(s.finishes[mat]));
  }
  for(const [name,i,from,to] of targets){
    const b=original.groups[name].boxes[i];
    assert.equal(b.mat,material(to));
    assert(s.palette[b.mat]&&[16,65,193,194].includes(s.finishes[b.mat]));
    b.mat=from;
  }
  assert.deepEqual(original,old,'Change outside platform gap');
  return {boxes:fresh.length,changes:targets.length,lights:s.workLights.length,old:N};
}
