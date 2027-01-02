// T-052, after the live 02:50 and 03:02 reviews. Private seed-8 copy only.
// Reproduce the checks with passage-link.mjs then passage-return.mjs --build.
import {readFileSync,writeFileSync,cpSync,existsSync,symlinkSync,mkdirSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {area,intersect} from './campus-west-mesh.mjs';
const src=fileURLToPath(new URL('../../',import.meta.url)),base='/tmp/astra-b19/passages';
const folder='/tmp/astra-b20/link',out=folder+'/after',site=out+'/capital',prefix='/capital/src/chunk/';
const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),save=(p,o)=>writeFileSync(p,JSON.stringify(o,null,2)+'\n');
const proof=json(folder+'/trace.json'),{host,ground}=proof.seen.B18.site;
assert.deepEqual(proof.bridge.occupied.map(t=>t.plot),[1732,1741]);
assert(ground.slice(0,8).every(q=>q.cols.every(([u,f,t,m,solid])=>Math.abs(f-10.19)<.001&&Math.abs(f-t)<.001&&!solid)));
const e=json(base+prefix+'passage-city.json'),g=json('/tmp/astra-b18/passages/changes.json');
const [x,,z,a,b,,width]=host,A=a-Math.PI/2,c=Math.cos(A),s=Math.sin(A),y=10.19;
const at=(u,r)=>[x+c*u-s*(r+b/2),z-s*u-c*(r+b/2)];
const palette={
 iron:[8196,.038,.061,.062,.58],gold:[8201,.96,.532,.075,.28],
 teal:[8201,.016,.204,.235,.42],brick:[8201,.69,.108,.047,.58],
 stone:[8393,.52,.463,.374,.62],metal:[8196,.256,.267,.257,.24],
 glow:[7,1,.663,.313,.658],light:[7,1,.832,.572,.658],wood:[8192,.361,.187,.076,.47]
};
const start=e.expected.copies+e.append.length/12,boxes=[];
function part(tag,l,r,p,q,f,t,col){
 assert(l<r&&p<q&&f<t&&l>=-width/2&&r<=width/2&&p>=0&&q<=3.05,tag);
 for(const v of boxes)assert(Math.min(r,v.r)-Math.max(l,v.l)<.00001||
   Math.min(q,v.q)-Math.max(p,v.p)<.00001||Math.min(t,v.t)-Math.max(f,v.f)<.00001,'Overlap '+tag+' '+v.tag);
 const u=(l+r)/2,v=(p+q)/2,[X,Z]=at(u,v),k=e.expected.copies+e.append.length/12;
 boxes.push({tag,k,l,r,p,q,f,t,col});
 e.append.push(X,y+f,Z,A,r-l,t-f,q-p,...palette[col]);
 g.names.push({tag:'south court '+tag,k,u,v,id:1736,from:null});
}
// A shared delivery vestibule. No opening is cut into the existing solid.
// The collection counter is usable from the pavement even with the doors shut.
part('concrete frame',-3.64,3.64,.004,.18,0,3.66,'stone');
part('dark vestibule',-.87,3.1,.18,.29,0,3.13,'iron');
for(const [j,l] of [-.72,1.13].entries()){
 part('sliding leaf '+j,l,l+1.78,.29,.35,.03,2.61,'teal');
 part('light through glass '+j,l+.11,l+1.67,.35,.372,.78,2.43,'glow');
 part('kick plate '+j,l+.11,l+1.67,.35,.38,.13,.66,'metal');
 part('pull '+j,l+(j?.16:1.51),l+(j?.22:1.57),.38,.44,.87,1.6,'iron');
}
part('transom',-.72,2.91,.29,.36,2.72,3.03,'light');
part('side return',3.1,3.53,.18,2.57,0,3.47,'teal');
part('end trim',3.1,3.53,2.57,2.62,0,3.47,'gold');
part('parcel booth',-3.51,-.87,.18,1.55,0,3.47,'teal');
part('service hatch',-3.34,-1.04,1.55,1.59,.99,2.45,'iron');
part('service lamp',-3.23,-1.15,1.59,1.61,1.51,2.35,'glow');
part('service counter',-3.5,-.88,1.55,2.15,.84,.99,'wood');
part('drop slot',-2.93,-1.45,1.55,1.62,.26,.71,'brick');
part('blade',-3.66,-3.51,.18,2.75,0,3.47,'brick');
part('canopy',-3.82,3.82,.18,2.99,3.47,3.95,'gold');
part('roof edge',-3.82,3.82,.18,2.99,3.95,4.05,'iron');
part('brow',-3.82,3.82,2.99,3.04,3.47,3.58,'brick');
part('soffit',-3.12,2.83,2.22,2.52,3.39,3.47,'light');
for(let j=0;j<3;j++)part('address tick '+j,-3.42+.31*j,-3.26+.31*j,2.99,3.05,3.63,3.9,'iron');
const [X,Z]=at(0,1.52);
e.newDraws.push({mesh:'box',first:start,count:boxes.length,x:X,y:y+2.025,z:Z,r:4.96});
const [lx,lz]=at(1.02,2.37),lamp=[lx,y+3.36,lz,8.25,16.2,10.6,5.6,.76,0,-1,0,-.5];
g.fixtures.push({name:'south entry',at:lamp.slice(0,3),r:lamp[3],index:e.expected.lamps+e.lamps.length/12});
e.lamps.push(...lamp);
const foot=[at(-3.82,0),at(3.82,0),at(3.82,3.05),at(-3.82,3.05)];
const corner=(X,Z,ang,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
 [X+Math.cos(ang)*i*w/2+Math.sin(ang)*j*d/2,Z-Math.sin(ang)*i*w/2+Math.cos(ang)*j*d/2]);
const overlaps=[];
for(const {source:[X,Y,Z,ang,w,h,d],m,i} of json('/tmp/astra-b18/passages/vicinity.json')){
 if(m!=='box'||Y+h<y+.01||Y>=y+4.05||Math.hypot(X-x,Z-z)>8+Math.hypot(w,d)/2)continue;
 const common=intersect(corner(X,Z,ang,w,d),foot);
 if(common.length&&area(common)>.0002)overlaps.push([i,area(common)]);
}
assert.deepEqual(overlaps,[]);
const details={host:202298,start,boxes,overlaps,foot,lamp};
console.log('Pieces',boxes.length,'apron',foot,'light',lamp);
if(!process.argv.includes('--build'))process.exit();
mkdirSync(out,{recursive:true});
for(const p of ['capital/src','capital/chunk','drone/src','drone/package.json','capital/package.json','views.json'])
 cpSync(base+'/'+p,out+'/'+p,{recursive:true});
for(const k of ['','/capital','/drone']){
 const t=out+k+'/node_modules';if(!existsSync(t))symlinkSync(base+k+'/node_modules',t,'dir');
}
const {restoreStone}=await import('./passage-stone.mjs');
details.stone=await restoreStone(site,e,g);
assert.deepEqual(e.remove,json(base+prefix+'passage-city.json').remove);
assert.equal(e.append.length/12,g.names.length);
save(folder+'/entry.json',details);save(folder+'/changes.json',g);
writeFileSync(out+prefix+'passage-city.json',JSON.stringify(e));
const run=args=>execFileSync(process.execPath,args,{cwd:site,stdio:'inherit'});
run(['chunk/build.mjs','city',out]);
run([src+'chunk/audit/check-study.mjs',out,'city']);
assert(statSync(out+'/city.html').mtimeMs>=statSync(out+prefix+'passage-city.json').mtimeMs);
