// T-080 private City join. No dependency on instance / lamp base numbers.
import assert from 'node:assert/strict';
import {realpathSync,writeFileSync,lstatSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
import {read,digest,replaceOnce,hold} from './idle-city-base.mjs';
export const linenSource='/tmp/astra-b24/linen-finish-launch/capital';
const approved={
  model:'60166cc65b87c080ce5368d5794f5bc15f8d14816d00e60e62315f72b7295353',
  approach:'d8a9767fcc709a21ba3753a5793afd13f842d9e847556423ada24eb31b0486d0',
  life:'041b2c1da8301ab219324434a6b7a380e2bbbef35d9881648ff969ec9827c4a1',
  rooms:'a2fbe8f4e082be46304a57fa0cbf433800cca22ab44aec5ecb324c1fe688432b'
};
export const linenFiles=Object.keys(approved).map(k=>'src/chunk/linen-finish-'+k+'.js');
const close=[
 ['Silver',5.523,8.663,1.586,6.046,9.849,1.64,56],
 ['Hem',2.49,5.39,1.168,1.111,5.776,.622,57],
 ['Soffit',3.157,13.002,1.709,1.836,11.668,3.162,70],
 ['Paint',1.302,17.57,-22.765,.546,15.144,-23.276,65]
];
export const linenClose=close.flatMap(([key])=>['day','night'].map(m=>'ln'+key+'-'+m));

// Match each of two existing street boxes by its complete placement, tint
// and material. They originate outside linenHome. Canvas masks can change
// the spacing between the two rows and the rest of the apartment.
const porch=`
 const painted=[
  [258.92679,10.18,6898.07813,-3.06389,1.24,2.42,.16,0,.35,.058,.024,.18307],
  [262.19159,10.13,6898.96729,-3.06389,.50,1.05,1.70,0,.05,.09,.15,.34997]
 ];
 const ids=[-1,-1],data=w.data;
 for(const d of w.draws)if(d.mesh==='box'){
  for(let i=d.first,end=d.first+d.count;i<end;i++){
   const off=i*12;
   if(Math.abs(data[off]-260.55)>2||Math.abs(data[off+2]-6898.5)>1)continue;
   for(const [j,record] of painted.entries())if(record.every((x,k)=>Math.abs(x-data[off+k])<.00003)){
    if(ids[j]!==-1)throw Error('Duplicated street fitting '+j);
    ids[j]=i;
   }
  }
 }
 if(ids.includes(-1))throw Error('Lost street fitting');
 h.streetPaint=ids;
 for(const i of ids)patch(i,7,[metal]);
 // Complete the soffit to the turn wall. End each suspension at the
 // underside of the new plaster. The bottoms and fixtures stay put.
 const rods=prior.added.filter(t=>t.name==='top suspension');
 if(rods.length!==4)throw Error('Unexpected hanging fittings');
 for(const t of rods){
  if(t.mesh!=='cyl'||Math.abs(t.Y+t.y-3.5)>.00001)throw Error('Hanger level');
  patch(t.id,5,[3.444-t.y]);
  h.renamed[t.id]='trimmed suspension';
 }
 b('upper stair limewash',.20,3.90,7.04,12.44,3.444,3.5,ivory,plaster);`;

// The mirror occupies the original 602 × 912 × 10 mm box. Use the
// existing enclosed-room, dimension-locked, custom polished finish.
// Two real bevels per edge return the view and the lamp at different
// angles. No duplicate scene, painted highlights or reflection shader.
const silver=`
 if(!K.MESH.lnSilver){
  const faces=[];
  const ring=(r,z)=>{
   const x=.5-r/.602,y=r/.912;
   return [[-x,y,z],[-x,1-y,z],[x,1-y,z],[x,y,z]];
  };
  const quad=P=>{
   const diff=p=>p.map((v,k)=>v-P[0][k]);
   const [a,b,c]=diff(P[1]),[x,y,z]=diff(P[3]),n=[b*z-c*y,c*x-a*z,a*y-b*x];
   faces.push({P,N:Array(4).fill(n.map(q=>q/Math.hypot(...n)))});
  };
  let r=ring(0,.5);
  quad(r.slice().reverse());
  for(const s of [ring(0,.28),ring(.006,-.14),ring(.032,-.5)]){
   for(let j=0;j<4;j++){const k=(j+1)%4;quad([r[j],r[k],s[k],s[j]]);}
   r=s;
  }
  quad(r);
  K.lay('lnSilver',faces);
 }
 // 512 reads metalness and roughness from seed, 2048 locks dimensions
 // without the 1024 spin bit. 16384 suppresses outdoor sky under cover.
 emit('mirror','lnSilver',6.054,9.853,1.28,.602,.010,.912,[.595,.607,.591],16384|2048|512,0,8.123);`;

export function refineLinen(root,{eyesOnly=false}={}){
 hold();
 assert(isAbsolute(root)&&realpathSync(root).startsWith(realpathSync('/tmp')+'/astra-b26/'),'private B26 copy only');
 const data={},paths={};
 for(const [i,key] of Object.keys(approved).entries()){
  const path=join(root,linenFiles[i]),file=lstatSync(path);
  assert(file.isFile()&&file.nlink===1&&realpathSync(path).startsWith(realpathSync(root)+'/'),'need independent files');
  assert.equal(digest(path),approved[key],'expected B24 '+key);
  paths[key]=path;data[key]=read(path);
 }
 const patch=(key,a,b)=>{data[key]=replaceOnce(data[key],a,b)};
 const run=' approach(K);rooms(K);daybook(K);';
 patch('model',run,run+'\n for(const pose of '+JSON.stringify(close)+')shot(...pose);');
 if(!eyesOnly){
  patch('life'," b('mirror',5.753,6.355,9.848,9.858,1.28,2.192,[.282,.434,.487],metal|128);",silver);
  const rim=" b('sky reveal',.20,.241,12.44,12.555,3.444,3.5,ivory,plaster);";
  patch('approach',rim,rim+porch);
  patch('rooms','const t=j/n,a=i-4,b=a/m,q=', 'const t=j/n,q=');
  patch('rooms','const loft=.017*crease+.011*sin(87*x+7*t)+.007*cos(71*t+4*x);',
    'const loft=.015*crease+.006*sin(28*x+7*t)+.007*cos(71*t+4*x);');
  patch('rooms','  const dart=abs((max(0,min(m,a))%8)-4)-2;','  // One nearly straight weft across each shared stripe boundary.');
  patch('rooms','t-.5+.0055*sin(24*x+t)+.015*dart*max(0,min(1,(j-13)/5,(28-j)/4))','t-.5+.0012*sin(7*x+t)');
 }
 const files={};
 for(const [k,text] of Object.entries(data)){
  if(text===read(paths[k]))continue;
  writeFileSync(paths[k],text);
  files[k]=digest(paths[k]);
 }
 return {eyesOnly,files,views:linenClose,additionalLights:0,netRows:+!eyesOnly,netDraws:+!eyesOnly,netTriangles:eyesOnly?0:28};
}
