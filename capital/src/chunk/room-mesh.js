// Prototypes use metres after instancing. Build each profile once for all sites.
// The same triangles feed the renderer, the shadow pass and drone collision.
import { lay, MESH } from '../meshes.js';
const { sin, cos, PI, hypot }=Math;
function quad(out,a,b,c,d,n) {
  const x=b.map((v,i)=>v-a[i]), y=d.map((v,i)=>v-a[i]);
  const normal=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
  const size=hypot(...normal);
  if(size<1e-9)return;
  out.push({P:[a,b,c,d],N:n||Array(4).fill(normal.map(v=>v/size))});
}
function turn(name,profile,count=20) {
  const faces=[];
  for(let i=0;i<count;i++){
    const a=i*2*PI/count, b=(i+1)*2*PI/count;
    const at=([r,y],t)=>[r*sin(t),y,r*cos(t)];
    for(let j=1;j<profile.length;j++){
      const p=profile[j-1],q=profile[j],dx=q[0]-p[0],dy=q[1]-p[1],l=hypot(dx,dy);
      const n=t=>[dy*sin(t)/l,-dx/l,dy*cos(t)/l];
      quad(faces,at(p,a),at(p,b),at(q,b),at(q,a),[n(a),n(b),n(b),n(a)]);
    }
  }
  lay(name,faces);
  // Turned ware keeps the entire vertical profile. Only remove alternate
  // spokes. Each new edge stays inside the high-detail hull, and all original
  // creases, lid heights and glaze normals at retained spokes are preserved.
  if(count>=16&&count%2===0&&!name.endsWith('~')){
    turn(name+'~',profile,count/2);
    const radius=Math.max(...profile.map(p=>Math.abs(p[0])));
    MESH[name].radialError=radius*(1-Math.cos(2*PI/count));
  }
}
// Extruded, closed architrave. Change rise and exponent for rounded masonry,
// a flattened modern panel, or a pointed vault. Top and jambs meet at y=0.
function arch(name,n,power) {
  const F=[], at=(i,j,z)=>{
    const a=i*PI/n, s=sin(a), x=cos(a);
    return [x*(.5-j*.051), Math.pow(Math.max(0,s),power)*(1-j*.19),z];
  };
  for(let i=0;i<n;i++){
    const l=at(i,0,.5),r=at(i+1,0,.5),m=at(i,1,.5),h=at(i+1,1,.5);
    const a=at(i,0,-.5),b=at(i+1,0,-.5),c=at(i,1,-.5),d=at(i+1,1,-.5);
    quad(F,l,r,h,m); quad(F,b,a,c,d);
    quad(F,a,b,r,l); quad(F,m,h,d,c);
    if(i===0)quad(F,l,m,c,a);
    if(i===n-1)quad(F,h,r,b,d);
  }
  lay(name,F);
}
// Pleated and drooping leaf with a folded midrib. Separate faces for the underside.
function blade(name,curl) {
  const F=[];
  const point=(i,j)=>{
    const t=i/8, span=Math.pow(.017+sin(t*PI),.64);
    return [j*span*.5,t*(1+curl*(1-t))-.084*span*Math.abs(j),t-.5];
  };
  for(let i=0;i<8;i++)for(const j of [-1,0]){
    const p=point(i,j),q=point(i+1,j),r=point(i+1,j+1),s=point(i,j+1);
    quad(F,p,q,r,s); quad(F,s,r,q,p);
  }
  lay(name,F);
}
// A rolled fabric canopy. The fabric falls in a quarter ellipse from
// the wall to the rail then hangs in a short scallop over the pavement.
function awning(){
  const out=[];
  const sheet=(a,b,c,d)=>{quad(out,a,b,c,d);quad(out,d,c,b,a);};
  const point=(x,i)=>[x, .27+.73*cos(i*PI/24), sin(i*PI/24)-.5];
  for(let i=0;i<12;i++)sheet(point(-.5,i),point(-.5,i+1),point(.5,i+1),point(.5,i));
  const edge=x=>[x,.19*(1-cos(x*PI)),.5];
  for(let j=0;j<12;j++){
    const x=j/12-.5,y=(j+1)/12-.5;
    sheet(point(x,12),edge(x),edge(y),point(y,12));
  }
  lay('inAwning',out);
}
export function roomMeshes(){
  if(MESH.inPot)return;
  // Ground equipment uses the same continuous ramp triangles as the renderer.
  const slope=[];
  const a=[-.5,1,-.5],b=[.5,1,-.5],c=[.5,.054,.5],d=[-.5,.054,.5];
  const foot=p=>[p[0],0,p[2]];
  quad(slope,d,c,b,a);
  for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])quad(slope,p,q,foot(q),foot(p));
  quad(slope,foot(a),foot(b),foot(c),foot(d));
  lay('inRamp',slope);
  const saw=[];
  for(const q of [-1,1]){
    const z=q*.5, cap=[[-.5,0,z],[.5,0,z],[.5,.17,z],[-.5,1,z]];
    if(q<0)cap.reverse();
    quad(saw,...cap);
  }
  quad(saw,[-.5,1,.5],[.5,.17,.5],[.5,.17,-.5],[-.5,1,-.5]);
  quad(saw,[.5,0,.5],[.5,0,-.5],[.5,.17,-.5],[.5,.17,.5]);
  quad(saw,[-.5,0,-.5],[-.5,0,.5],[-.5,1,.5],[-.5,1,-.5]);
  lay('inSaw',saw);
  turn('inKiln',[[.5,0],[.455,.213],[.27,.66],[.23,.938],[.254,.94],[.254,1],[.162,1],[.162,.67],[.001,.652]],36);
  const panel=[];
  const cloth=(i,j)=>{
    const u=i/24,t=j/14,span=.063+.937*t;
    return [-.5+span*u,t,.43*sin(PI*u)*sin(PI*t)+.077*sin(PI*8*u)*(1-.64*t)];
  };
  for(let j=0;j<14;j++)for(let i=0;i<24;i++){
    const a=cloth(i,j),b=cloth(i+1,j),c=cloth(i+1,j+1),d=cloth(i,j+1);
    quad(panel,a,b,c,d);quad(panel,d,c,b,a);
  }
  lay('inSail',panel);
  awning();
  collar();
  loungeBar();
  upholstery('inPillow',.476,.026);
  upholstery('inSeat',.291,.053);
  turn('inHoop',[[.478,0],[.495,0],[.5,.22],[.5,.81],[.495,1],[.478,1],[.478,0]],48);
  turn('inVault',[[.001,.976],[.125,.938],[.25,.812],[.378,.577],[.464,.23],[.5,0],[.5,.055],[.476,.249],[.39,.598],[.267,.84],[.13,.97],[.001,1]],48);
  turn('inFruit',[[.001,.064],[.196,0],[.324,.081],[.462,.36],[.5,.681],[.437,.871],[.246,1],[.001,.892]],10);
  turn('inDish',[[.001,0],[.33,0],[.374,.23],[.498,.928],[.494,1],[.456,.959],[.35,.361],[.29,.27],[.001,.27]],24);
  turn('inCask',[[.001,0],[.42,0],[.46,.122],[.487,.298],[.5,.509],[.487,.72],[.453,.906],[.424,1],[.001,1]],24);
  turn('inLantern',[[.493,0],[.5,.064],[.473,.105],[.46,.136],[.423,.337],[.372,.493],[.277,.664],[.151,.78],[.112,.796],[.112,.846],[.062,.878],[.038,.99],[.001,1]],36);
  turn('inPot',[[.001,0],[.32,0],[.35,.04],[.36,.17],[.46,.85],[.5,.87],[.5,.98],[.486,1],[.431,1],[.408,.84],[.32,.19],[.001,.19]]);
  turn('inShade',[[.49,0],[.5,.05],[.495,.12],[.43,.45],[.32,.7],[.16,.84],[.11,.9],[.11,1],[.001,1],[.001,.85],[.16,.79],[.32,.64],[.445,.26],[.47,0],[.49,0]],28);
  turn('inJar',[[.001,0],[.26,0],[.42,.09],[.499,.32],[.49,.55],[.42,.68],[.27,.76],[.22,.9],[.264,.94],[.264,1],[.19,1],[.17,.85],[.29,.69],[.42,.49],[.385,.2],[.001,.13]]);
  turn('inCup',[[.001,0],[.24,0],[.242,.12],[.34,.16],[.45,.51],[.5,.96],[.48,1],[.45,.98],[.39,.52],[.23,.25],[.001,.25]],16);
  turn('inStool',[[.001,0],[.41,0],[.477,.11],[.5,.28],[.5,.7],[.46,.91],[.38,1],[.001,1]]);
  turn('inColumn',[[.001,0],[.5,0],[.5,.035],[.45,.04],[.45,.07],[.37,.09],[.344,.46],[.29,.9],[.38,.92],[.43,.96],[.5,.967],[.5,1],[.001,1]]);
  turn('inBread',[[.001,0],[.3,0],[.46,.12],[.5,.35],[.47,.64],[.36,.86],[.17,.98],[.001,1]],14);
  arch('inArch',24,1); arch('inLintel',20,.55);
  blade('inFrond',2.6); blade('inBlade',.73);
}

// A ceiling with a circular aperture, outer square opening exactly ±.5.
// The roof builder uses the same cut after each step back in the cornice.
function collar(){
  const F=[], n=64;
  const ring=(i,y,out)=>{
    const x=sin(2*PI*i/n),z=cos(2*PI*i/n);
    const r=out?.5/Math.max(Math.abs(x),Math.abs(z)):.452;
    return [x*r,y,z*r];
  };
  for(let i=0;i<n;i++){
    const a=ring(i,0,true),b=ring(i+1,0,true),c=ring(i,1,true),d=ring(i+1,1,true);
    const e=ring(i,0),f=ring(i+1,0),g=ring(i,1),h=ring(i+1,1);
    quad(F,a,b,d,c);quad(F,f,e,g,h);quad(F,c,d,h,g);quad(F,b,a,e,f);
  }
  lay('inCollar',F);
}
// A soft rectangular pad. The control exponent rounds off the seams and
// compresses the centre very slightly under the sitter.
function upholstery(name,exponent,sag){
  const F=[],n=24,m=10;
  const p=(a,k)=>Math.sign(a)*Math.pow(Math.abs(a),k);
  function at(i,j){
    const u=2*PI*i/n,t=(j/m-.5)*(PI-.012),r=p(cos(t),exponent);
    const x=p(sin(u),exponent)*r,z=p(cos(u),exponent)*r;
    return [x*.5,.5+.5*p(sin(t),.566)-sag*(1-r)*Math.max(0,t*.64),z*.5];
  }
  const normal=(i,j)=>{
    const a=at(i-1,j),b=at(i+1,j),c=at(i,j-.29),d=at(i,j+.29);
    const x=b.map((v,k)=>v-a[k]),y=d.map((v,k)=>v-c[k]);
    const q=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
    const s=hypot(...q)||1;
    return q.map(v=>v/s);
  };
  for(let i=0;i<n;i++){
    for(let j=0;j<m;j++){
      quad(F,at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),
        [normal(i,j),normal(i+1,j),normal(i+1,j+1),normal(i,j+1)]);
    }
    for(const j of [0,m]){
      const c=[0,at(i,j)[1],0];
      const a=at(i,j),b=at(i+1,j);
      quad(F,c,j?a:b,j?b:a,j?b:a);
    }
  }
  lay(name,F);
}

// The bar has a continuous curved fascia, two returned ends and a deeper
// overhanging worktop. Each course shares its own radial cut lines, so the
// polished top stays continuous even from a grazing camera.
function loungeBar(){
  for(const [name,half] of [['inBarCase',.2545],['inBarTop',.373]]){
    const faces=[],steps=44;
    const at=(i,s,y)=>{
      const a=(i/steps-.5)*11*.227,r=1.333+s*half;
      return [1.333-r*cos(a),y,r*sin(a)];
    };
    for(let i=0;i<steps;i++){
      const a=at(i,1,0),b=at(i+1,1,0),c=at(i+1,1,1),d=at(i,1,1);
      const e=at(i,-1,0),f=at(i+1,-1,0),g=at(i+1,-1,1),h=at(i,-1,1);
      quad(faces,a,b,c,d);quad(faces,f,e,h,g);
      quad(faces,h,d,c,g);quad(faces,e,f,b,a);
      if(!i)quad(faces,e,a,d,h);
      if(i===steps-1)quad(faces,b,f,g,c);
    }
    lay(name,faces);
  }
}
