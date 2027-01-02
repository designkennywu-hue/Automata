// T-059. Both hatches are working pass counters. Footprints and powered
// fittings are generated in the lease's local frame on a private copy.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,cpSync,existsSync,symlinkSync,mkdirSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {workshop} from './passage-kit-tools.mjs';
import {frame} from './passage-model.mjs';
import {lightEstimate} from './passage-wash.mjs';
const dir='/tmp/astra-b21/diner',base='/tmp/astra-b20/kit/after',out=dir+'/after',site=out+'/capital';
const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),save=(p,o)=>writeFileSync(p,JSON.stringify(o,null,2)+'\n');
assert(!readdirSync('../Plan/collab').some(k=>/^B\d+\.(ready|reviewing)$/.test(k)));
mkdirSync(out,{recursive:true});
for(const path of ['capital/src','capital/chunk','drone/src','drone/package.json','capital/package.json','views.json'])
 cpSync(base+'/'+path,out+'/'+path,{recursive:true});
for(const key of ['','/capital','/drone'])if(!existsSync(out+key+'/node_modules'))symlinkSync(base+key+'/node_modules',out+key+'/node_modules','dir');
const file=site+'/src/chunk/passage-city.json',e=json(file),g=json('/tmp/astra-b20/kit/changes.json');
const {host}=json('/tmp/astra-b20/link/trace.json').seen.B18.site;
const f=frame(1674),{group,report}=workshop(e,g,host),before=structuredClone(e);
const patch=(s,k,v)=>{assert.equal(s.split(k).length,2,k);return s.replace(k,()=>v)};
const old=lightEstimate(e,f);
const shader=site+'/src/chunk/finish-look.js';
const anchor='if(f==8197u && seed==-52.25){';
const faces=`
    if(f==8393u && seed==-59.25 && gn.y< -.62){
      let frame59=rot(o.w-vec3f(${f.at(f.mid,5.67)[0]},10.,${f.at(f.mid,5.67)[1]}),${-f.A});
      let seam59=abs(abs(frame59.x)-2.33);
      if(seam59<.074 && abs(frame59.z)<.79){
        let lit59=(1.-smoothstep(.049,.067,seam59))*(1.-smoothstep(.72,.78,abs(frame59.z)));
        n=gn; rough=.48; col=vec3f(.12);
        em=vec3f(.86,.62,.36)*lit59;
      }
    }
    // These warm panels and metal trims originally inherited mossy clay
    // tile. Leave the explicitly tagged paving and loose soil alone.
    if(f==8197u && seed==-59.75){
      col=I.c.rgb*(.948+.061*fine+.038*mid);
      rough=.47+.042*fine;
      n=gn; metal=.04; em=vec3f(0.);
    }else if(f==8393u && seed==-59.875){
      let tile59=o.l.zy/vec2f(.245,.123);
      let along59=abs(fract(tile59+.5)-.5)*vec2f(.245,.123);
      let edge59=min(along59.x,along59.y);
      let grout59=smoothstep(.001,.004,edge59);
      col=I.c.rgb*mix(.36,.96+.052*fine,grout59);
      rough=mix(.86,.34,grout59);
      n=gn; metal=0.; em=vec3f(0.);
    }
    `;
writeFileSync(shader,patch(read(shader),anchor,faces+anchor));
const finish=[];
for(const [i,t] of g.names.entries()){
 const k=i*12;
 if(e.append[k+7]===8197&&e.append[k+11]>=0){
  finish.push([i,t.tag]);e.append[k+11]=-59.75;
 }
}
assert(finish.length===32&&[68,85].every(i=>finish.some(a=>a[0]===i)));
// 3.36 m from the diffuser to the paving. The old w² / (r² + .76)
// lost most of the output before reaching the bottom of the wall.
for(let j=0;j<3;j++){
 assert(g.fixtures[j].name==='hatch wash');
 const k=j*12;g.fixtures[j].r=e.lamps[k+3]=6.65;
 e.lamps.splice(k+4,3,44,33,21);
}
function light(name,u,v,y,r,power){
 const [x,z]=f.at(u,v),at=[x,y+10,z];
 g.fixtures.push({name,at,r,index:e.expected.lamps+e.lamps.length/12});
 e.lamps.push(...at,r,power,power*.745,power*.495,.68,0,-1,0,-.49);
}
for(const side of [-1,1])group(1674,side===-1?'hot pass':'tea pass',({box})=>{
 const edge=side<0?f.lo:f.hi,axis=a=>edge+a*side;
 const unit=(tag,l,r,v,z,y,t,col)=>box(tag,Math.min(axis(l),axis(r)),Math.max(axis(l),axis(r)),v,z,y,t,col);
 const mark=(...args)=>{unit(...args);e.append[e.append.length-1]=-59.875};
 // A serving bay against the inside faces of the two jambs. Even the
 // outermost backing leaves 0.91 m to the adjacent delivery centreline.
 const enamel=side<0?'vermilion':'jade';
 unit('stainless base',1.05,1.34,4.08,7.24,.26,1.08,'steel');
 unit('prep ledge',.99,1.34,4.08,7.24,1.08,1.142,'rice');
 mark('glazed back',1.274,1.34,4.08,7.24,1.142,2.90,'tile');
 for(const v of [4.12,7.04]){
   unit('anchor',.30,1.274,v,v+.09,2.692,2.824,'steel');
   unit('bracket',.93,1.274,v,v+.09,1.56,1.784,'steel');
 }
 unit('upper rail',.77,1.274,4.22,7.02,2.666,2.786,'steel');
 unit('work strip',.79,.904,4.47,6.87,2.631,2.666,'rice');
 e.append[e.append.length-5]=8199;e.append[e.append.length-1]=-59.5;
 unit('shelf',.986,1.274,4.08,7.24,1.784,1.832,'steel');
 unit('shelf lip',.97,.986,4.08,7.24,1.784,1.846,enamel);
 for(let j=0;j<5;j++){
  const a=4.38+j*.32,h=1.832+[.26,.31,.23,.29,.23][j];
  unit('tea tin',1.019,1.22,a,a+.202,1.832,h,j%2?'rice':enamel);
  unit('lid',1.011,1.228,a-.008,a+.21,h,h+.025,'ink');
  unit('paper label',1.017,1.019,a+.042,a+.16,1.909,1.966,j%2?enamel:'rice');
 }
 for(const a of [6.18,6.61])for(let i=0;i<(a<6.6?4:3);i++){
  const h=1.832+i*.053;
  unit('plate',1,1.255,a,a+.31,h,h+.047,'rice');
  unit('foot',1.037,1.218,a+.035,a+.275,h+.047,h+.053,'jade');
 }
 for(const a of [4.26,4.62,6.53]){
  unit('ingredient bin',1.01,1.24,a,a+.26,1.142,1.367,'jade');
  unit('bin cover',1.003,1.247,a-.008,a+.268,1.367,1.395,'rice');
 }
 // Recess the menu strip in the overhead slab. Its luminous face is
 // flush with the existing ceiling. No projection into the walk.
 light('task strip',axis(.85),5.67,2.59,2.87,7.8);
 light('menu strip',axis(-.67),5.67,3.581,3.66,6.7);
});
const details=report();
const survey=json(dir+'/survey.json'),bands=survey.rows.filter(t=>t.name==='cyl'&&t.row[7]===17);
assert.equal(bands.length,7);
const first=e.expected.copies+g.names.length;
for(const {i,row} of bands){
 const [x,y,z,a,w,h,d]=row;
 assert(i<e.expected.pool&&Math.abs(w-11.7)<.001&&w===d&&h===1.25);
 g.names.push({id:1677,tag:'soffit return',u:0,v:0,k:e.expected.copies+g.names.length,from:i});
 e.append.push(...row);
}
const [x,,z]=bands[0].row;
e.newDraws.push({first,count:bands.length,mesh:'drumSoffit',x,y:22,z,r:14});
const install=site+'/src/chunk/passage-city-install.mjs';
const returns=`import {lay,MESH} from '../meshes.js';
function returnBands(w,rows) {
 if(MESH.cyl.count!==28*9)throw Error('Unexpected original cylinder');
 for(const {i,row} of rows)if(!row.every((v,j)=>v===w.data[i*12+j]))throw Error('Unexpected tower');
 if(MESH.drumSoffit)return;
 // Same 28 outer vertices as the wall. At 0.39 of the 11.7 m
 // diameter the inner rim is wholly behind the 9.3 m drum.
 const pts=(i,r)=>[Math.sin(i/28*2*Math.PI)*r,0,Math.cos(i/28*2*Math.PI)*r],n=[0,-1,0];
 lay('drumSoffit',Array.from({length:28},(_,i)=>({
  P:[pts(i,.5),pts(i,.39),pts(i+1,.39),pts(i+1,.5)],N:[n,n,n,n]
 })));
}
`;
writeFileSync(install,returns+patch(read(install),'e=rebasePassages(w,e);','e=rebasePassages(w,e);returnBands(w,'+JSON.stringify(bands)+');'));
const next=lightEstimate(e,f);
for(const k of Object.keys(old))assert(next[k]>old[k]*2,k);
console.log('paired diffuse multipliers',old,next);
console.log('finish',finish.length,'boxes',details.added,'bands',bands.length,'lights',g.fixtures.length);
save(dir+'/changes.json',g);save(dir+'/kit.json',{details,bands,finish,old,next});
writeFileSync(file,JSON.stringify(e));
const run=args=>execFileSync(process.execPath,args,{cwd:site,env:{...process.env,GOMAXPROCS:'2'},stdio:'inherit'});
run(['chunk/build.mjs','city',out]);
run([process.cwd()+'/chunk/audit/check-study.mjs',out,'city']);
