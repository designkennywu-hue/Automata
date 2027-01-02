// Isolated, camera-matched finish studies from the T-017 court, never the
// library renderer. Run neutral first, then paving, then street.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,cpSync,existsSync,symlinkSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {wallLighting,wallRuns} from './court-rain.mjs';
import {weather,nightRoute} from './court-weather.mjs';
import {varyPaving} from './court-paving.mjs';
const home=fileURLToPath(new URL('../../',import.meta.url));
const base=resolve(process.env.COURT_BASE||'/tmp/astra-b8/surfaces/after');
const mode=process.argv[2],next=['rain','white','street'].includes(mode);
const output=next?'/tmp/astra-b10/court':'/tmp/astra-b9/court';
assert(next||['neutral','paving','repair'].includes(mode));
const dir=join(output,mode),root=join(dir,'capital'),chunk=join(root,'src/chunk');
const read=p=>readFileSync(p,'utf8');
const survey=JSON.parse(read(join(home,'chunk/shots/city/B7/survey.json')));
const [X,Z]=survey.origin,A=survey.angle,c=Math.cos(A),s=Math.sin(A);
const point=(u,y,v)=>[X+c*u+s*v,10+y,Z-s*u+c*v];
const file=join(chunk,'trial.json'),finish=join(chunk,'finish-look.js');
mkdirSync(join(root,'chunk/audit'),{recursive:true});
for(const sub of ['src','chunk/library'])cpSync(join(base,'capital',sub),join(root,sub),{recursive:true});
for(const p of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','chunk/audit/shaders.mjs','package.json'])
  copyFileSync(join(base,'capital',p),join(root,p));
for(const d of [dir,root])if(!existsSync(join(d,'node_modules')))symlinkSync(join(home,'node_modules'),join(d,'node_modules'),'dir');
if(!existsSync(join(dir,'drone')))symlinkSync(join(base,'drone'),join(dir,'drone'),'dir');
const trial=JSON.parse(read(file)),stats={mode,base:trial.draws.length,groups:{},lamps:[],newItems:[]};
assert.equal(stats.base,3574);
const {views,draws,data,rails,lights}=trial;
for(const key of ['courtNorth','courtFirst','courtTurn','courtStair','courtRoof','courtSouth','courtBridge','courtLanding','diner','arcadeDesk','kitClose','kitMid','kitLong']){
  assert(views[key]);
  for(const mood of ['day','night'])views[key+'-'+mood]={...views[key],mood};
}
const kinds=['leaf','clay','soil','paint','wood','sign','lit','stone'];
function add({name,u,y,v,faces,color,kind}){
  const index=kinds.indexOf(kind);
  assert(index>=0&&faces.length&&color.length===3&&!rails[name],name);
  const first=data.length/12,[x,h,z]=point(u,y,v);
  assert([x,h,z,...color].every(Number.isFinite));
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(q=>-q);
  let radius=0;
  for(const {P,N} of faces){
    assert(P.length===4&&N.length===4);
    for(let i=0;i<4;i++){
      const p=P[i],n=N[i];
      assert(p.length===3&&p.every(Number.isFinite)&&Math.abs(Math.hypot(...n)-1)<.001,name);
      radius=Math.max(radius,Math.hypot(...p));
      for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j])}
    }
  }
  assert(radius>0);
  data.push(x,h,z,A,1,1,1,kind==='leaf'?10256:8208,...color,-8-index);
  draws.push({first,count:1,mesh:name,x,y:h,z,r:radius+.01});
  rails[name]=faces;
  stats.groups[kind]=(stats.groups[kind]||0)+2*faces.length;
  stats.newItems.push({name,u,y,v,kind,lo,hi,radius});
}
const neutral=`
    if((f&8192u)!=0u && seed!=-7.){
      col=vec3f(.68); em=vec3f(0.); n=gn; metal=0.; rough=.81;
    }
`;
const material=`
    if((f&8192u)!=0u && seed< -7.5){
      let item9=i32(round(-seed))-8;
      let grainJ=(fine-.5)*.14+(mid-.5)*.08;
      col=I.c.rgb*(1.+grainJ);
      n=gn; rough=.66; metal=0.; em=vec3f(0.);
      if(item9==0){
        rough=.54-.12*mid;
        let transJ=clamp(dot(-gn,g.sun.xyz),0.,1.);
        em=col*(vec3f(.041,.057,.047)+vec3f(.17,.215,.085)*g.sun.w*transJ);
      }else if(item9==1){
        rough=.82; col*=.92+.16*big;
      }else if(item9==2){
        rough=.95; col*=.63+.73*fine;
      }else if(item9==3){
        rough=.46+.18*mid; metal=.11;
      }else if(item9==4){
        let grainWood=textureSampleLevel(nt,ns,o.l*vec3f(.42,7.,1.6),0.).z;
        col*=.80+.38*grainWood; rough=.53;
      }else if(item9==5){
        rough=.57; col*=.90+.18*mid;
      }else if(item9==7){
        let speckJ=1.-smoothstep(.13,.19,fine);
        col*=vec3f(.91,.94,.97)*(.87+.17*mid+.09*big-.21*speckJ);
        let groundJ=(.12+.24*big)*(1.-smoothstep(.012,.166,o.w.y-10.));
        col*=1.-groundJ-.22*g.ship.w;
        rough=.72-.29*g.ship.w;
      }else{
        rough=.37; em=I.c.rgb*mix(1.58,.22,clamp(g.fwd.w,0.,1.));
      }
    }
`;
let source=read(finish);
const start=source.indexOf('if(seed<-.5 && (f&8192u)!=0u){');
assert(start>=0);
const end=source.indexOf('em=vec3f(0.);\n      }\n    }',start);
assert(end>start);
const tail=end+'em=vec3f(0.);\n      }\n    }'.length;
let materials=varyPaving(source.slice(start,tail));
if(mode!=='paving'){
  materials=weather(materials);
  stats.lamps=nightRoute(survey,point);
  for(const {light} of stats.lamps)lights.push(...light);
}
if(next){
  const rain=join(chunk,'rain-look.js');
  writeFileSync(rain,wallLighting(read(rain)));
  materials=wallRuns(materials);
}
if(mode==='neutral'||mode==='white')materials+=neutral;
if(mode==='street'){
  const {planting}=await import('./court-planting.mjs');
  const {signs}=await import('./court-signs.mjs');
  const {ground}=await import('./court-ground.mjs');
  for(const part of [...planting(survey),...signs(survey),...ground(survey)])add(part);
  materials=materials.replace('if(seed<-.5','if(seed> -7.5 && seed< -.5')+material;
}
source=source.slice(0,start)+materials+source.slice(tail);
writeFileSync(file,JSON.stringify(trial));
writeFileSync(finish,source);
const startTime=Date.now();
execFileSync(process.execPath,['chunk/build.mjs','city',dir],{cwd:root,stdio:'inherit'});
const page=statSync(join(dir,'city.html'));
assert(page.mtimeMs>=startTime-1);
execFileSync(process.execPath,[join(home,'chunk/audit/check-study.mjs'),dir,'court'],{stdio:'inherit'});
Object.assign(stats,{instances:data.length/12,lights:lights.length/12,bytes:page.size});
writeFileSync(join(dir,'stats.json'),JSON.stringify(stats,null,2)+'\n');
console.log(mode,stats.instances,stats.lights,stats.bytes,stats.groups);
