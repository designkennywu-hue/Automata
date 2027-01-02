// The front is +z. Keep joinery in the same [0,1] vertical convention as
// box. Solid projection geometry can catch light at a raking angle without
// replacing a single pane of the renderer’s deep windows.
import { lay, MESH } from '../meshes.js';

function prototype(name, build, bend) {
  if (MESH[name]) return;
  const faces = [];
  function quad(a,b,c,d) {
    if(bend){
      const triangle=c===d;
      a=bend(a); b=bend(b); c=bend(c); d=triangle?c:bend(d);
    }
    const u=b.map((x,i)=>x-a[i]),v=d.map((x,i)=>x-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const length=Math.hypot(...n);
    if(length<1e-8) return;
    faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(x=>x/length))});
  }
  function extrusion(axis, x0, x1, path) {
    const p=(x,i)=>axis===0?[x,...path[i]]:[path[i][1],x,path[i][0]];
    for(let i=0;i<path.length;i++){
      const j=(i+1)%path.length;
      quad(p(x0,i),p(x0,j),p(x1,j),p(x1,i));
      if(i>0&&j!==0){
        const a=p(x1,j),b=p(x0,i);
        quad(p(x1,0),p(x1,i),a,a);
        quad(p(x0,0),p(x0,j),b,b);
      }
    }
  }
  const rail=(x0,x1,path)=>extrusion(0,x0,x1,path);
  const bar=(x0,y0,z0,x1,y1,z1)=>rail(x0,x1,[[y0,z0],[y1,z0],[y1,z1],[y0,z1]]);
  build(bar,rail,(y0,y1,path)=>extrusion(1,y0,y1,path),quad);
  lay(name,faces);
}
export function parts() {
  // Stepped cast-stone fascia, throated drip edge and two jambs.
  prototype('evStone',(bar,rail)=>{
    rail(-.5,.5,[[.898,-.5],[1,-.5],[1,.48],[.966,.5],[.93,.29],[.898,.16]]);
    rail(-.493,.493,[[0,-.5],[.09,-.5],[.077,.48],[.024,.5],[0,.27]]);
    for(const s of [-1,1]){
      const x=s*.414;
      bar(x-.045,.09,-.5,x+.045,.898,.031);
      bar(x-.062,.833,-.498,x+.062,.91,.183);
    }
  });
  // Exposed timber frame. The recessed center stays open to the window.
  prototype('evWood',(bar,rail)=>{
    bar(-.458,.048,-.5,-.405,.973,.149);
    bar(.405,.048,-.5,.458,.973,.149);
    rail(-.5,.5,[[.936,-.5],[1,-.5],[.974,.5],[.936,.476]]);
    bar(-.482,0,-.5,.482,.066,.377);
    bar(-.012,.066,-.351,.012,.936,-.062);
  });
  // A pair of panelled shutters or a perforated metal sun screen.
  function shutters(bar,rail){
    for(const s of [-1,1]){
      const x=s*.43;
      bar(x-.06,.02,-.5,x+.06,.98,-.025);
      for(const q of [-1,1])bar(x+.058*q-.012,.012,-.5,x+.058*q+.012,.988,.391);
      for(const y of [.009,.465,.928])bar(x-.049,y,-.45,x+.049,y+.065,.433);
      for(let j=0;j<6;j++){
        const y=(j<3?.133:.562)+j%3*.128;
        rail(x-.047,x+.047,[[y,-.261],[y+.059,-.261],[y+.007,.399],[y-.018,.399]]);
      }
    }
  }
  prototype('evShutter',shutters);
  // Two leaves turned on separate hinges. Apply the rotation to each rail
  // and stile before deriving its face normal, keeping actual blade thickness.
  prototype('evFold',shutters,([x,y,z])=>{
    const side=Math.sign(x),a=side>0?1.97:.745;
    const u=Math.abs(x)-.36, v=z+.5;
    return [side*(.36+u*Math.cos(a)-v*.043*Math.sin(a)),y,
      -.47+u*5.43*Math.sin(a)+v*.236*Math.cos(a)];
  });
  // Open balcony with a turned rail that returns to the wall. The two
  // seats of the brackets carry a stone floor modeled in a separate finish.
  prototype('evRail',bar=>{
    for(const y of [.065,.912]){
      bar(-.5,y,.409,.5,y+.073,.5);
      for(const x of [-.484,.484])bar(x-.016,y,-.5,x+.016,y+.073,.412);
    }
    for(let j=0;j<=9;j++){
      const x=(j/9-.5)*.954;
      bar(x-.009,0,.426,x+.009,.928,.48);
    }
    for(const x of [-.486,.486])for(const z of [-.36,.018])
      bar(x-.012,0,z-.03,x+.012,.938,z+.03);
  });
  prototype('evCorbel',(bar,rail)=>{
    bar(-.5,.68,-.5,.5,1,.5);
    for(const x of [-.342,.342])
      rail(x-.052,x+.052,[[0,-.5],[.68,-.5],[.68,.366],[.51,.296],[.33,-.115],[0,-.398]]);
  });
  prototype('evFin',(bar,rail,post)=>{
    post(0,1,[[-.5,-.5],[.408,-.25],[.5,.178],[.438,.361],[-.5,.5]]);
  });
  prototype('evTransom',(bar,rail)=>{
    for(const x of [-.46,.46])bar(x-.039,.064,-.5,x+.039,.928,.238);
    for(const x of [-.21,0,.21])bar(x-.012,.064,-.32,x+.012,.928,.104);
    bar(-.489,.69,-.327,.489,.732,.139);
    bar(-.5,0,-.5,.5,.078,.437);
    rail(-.5,.5,[[.91,-.5],[1,-.5],[.968,.5],[.91,.413]]);
  });
  prototype('evLouvre',(bar,rail)=>{
    for(const x of [-.409,.409])bar(x-.019,0,-.5,x+.019,1,.306);
    for(let i=0;i<5;i++){
      const y=.109+.206*i;
      rail(-.5,.5,[[y,-.5],[y+.067,-.5],[y-.014,.5],[y-.082,.5]]);
    }
  });
  prototype('evShade',(bar,rail)=>{
    // Sloped glasshouse brise soleil with diagonal ties back to the spandrel.
    for(let j=0;j<5;j++){
      const q=j*.193-.484;
      rail(-.5,.5,[[.112,q],[.18,q],[.094,q+.155],[.031,q+.155]]);
    }
    for(const x of [-.418,.418]){
      bar(x-.012,.022,-.5,x+.012,.084,.483);
      rail(x-.009,x+.009,[[.919,-.5],[1,-.5],[.103,.42],[.039,.42]]);
    }
    bar(-.5,0,.43,.5,.144,.5);
  });
  prototype('evTrough',(bar,rail)=>{
    rail(-.5,.5,[[.42,-.5],[.94,-.5],[.94,.45],[.42,.32]]);
    bar(-.5,.923,-.5,.5,1,.5);
    for(const x of [-.374,.374])
      rail(x-.037,x+.037,[[0,-.5],[.423,-.5],[.423,.24],[0,-.37]]);
  });
  prototype('evVerge',(bar,rail,post,quad)=>{
    // Folded leaves grow from the planting bed and trail over the parapet.
    for(let i=0;i<47;i++){
      const a=i*2.39996, c=Math.cos(a), s=Math.sin(a);
      const x=.38*Math.sin(i*7.329), z=.157*Math.cos(i*8.552);
      const height=.36+.58*Math.abs(Math.sin(i*2.016)), length=.181+.061*c;
      const p=(t,f)=>[x+length*c*t-f*s*.038,height*(1.7*t-.92*t*t+.10*Math.abs(f)),
        z+length*s*t+f*c*.089];
      for(let j=0;j<2;j++){
        const a=j*.5, b=a+.5, w=j===0?.052:1, v=j===0?1:.04;
        const leaf=[p(a,-w),p(a,w),p(b,v),p(b,-v)];
        quad(...leaf);quad(...leaf.reverse());
      }
    }
  });
  prototype('evCornice',(bar,rail)=>{
    rail(-.5,.5,[[0,-.5],[.54,-.5],[.54,.338],[.39,.291],[.222,.011],[.169,-.049],[0,-.23]]);
    bar(-.5,.54,-.5,.5,.701,.057);
    rail(-.5,.5,[[.701,-.5],[1,-.5],[.944,.5],[.71,.49]]);
  });
}

// The clothes rack is viewed end-on from the pavement. Share one creased,
// tapered section over the different coat lengths instead of posing boxes.
export function drapery() {
  prototype('shopCoat',(bar,rail)=>{
    rail(-.36,.36,[[0,-.39],[.875,-.385],[.985,-.144],[1,.119],[.896,.39],[.011,.425]]);
    for (const s of [-1,1]) {
      const cuff=[[.23,s*.375],[.27,s*.494],[.876,s*.438],[.924,s*.265]];
      rail(-.46,.46,s>0?cuff.reverse():cuff);
    }
    rail(.281,.486,[[.04,-.185],[.90,-.132],[.987,.026],[.91,.142],[.005,.098]]);
    bar(-.37,.954,-.106,.38,1,.098);
  });
  prototype('shopHanger',(bar,rail)=>{
    bar(-.14,.69,-.047,.14,1,.047);
    rail(-.42,.42,[[.01,-.5],[.162,-.5],[.736,0],[.516,0]]);
    rail(-.42,.42,[[.516,0],[.736,0],[.162,.5],[.01,.5]]);
  });
}
